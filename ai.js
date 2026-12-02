
'use strict';

(() => {

    let imageData = '';
    let ingredients = [];
    let mealName = '';
    let busy = false;

    const get = id =>
        document.getElementById(id);

    const escape = value =>
        String(value ?? '').replace(
            /[&<>"']/g,
            c => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[c])
        );


    /* =========================
       01. AI 圖片辨識介面
    ========================= */

    function mountAI() {

        const view = get('view');

        if (!view || page !== 'food') {
            return;
        }

        if (get('aiFoodCard')) {
            return;
        }

        const section =
            document.createElement('section');

        section.id = 'aiFoodCard';
        section.className = 'card ai-card';

        section.innerHTML = `

            <div class="ai-heading">

                <div>

                    <span class="ai-badge">
                        ✦ SMART AI
                    </span>

                    <h2>
                        📸 AI 智慧飲食辨識
                    </h2>

                    <p>
                        拍下今天吃的食物，
                        讓兔兔幫你分析 ♡
                    </p>

                </div>

                <div class="ai-bunny">
                    🐰
                </div>

            </div>

            <div class="ai-upload">

                <div class="ai-camera">
                    📷
                </div>

                <h3>上傳餐點照片</h3>

                <p class="muted">
                    支援 JPG、PNG、WEBP
                </p>

                <input
                    type="file"
                    id="aiGallery"
                    accept="image/jpeg,image/png,image/webp"
                    hidden>

                <input
                    type="file"
                    id="aiCamera"
                    accept="image/*"
                    capture="environment"
                    hidden>

                <div class="ai-buttons">

                    <button
                        type="button"
                        id="openCamera">

                        📷 拍攝照片

                    </button>

                    <button
                        type="button"
                        id="openGallery"
                        class="secondary">

                        🌷 從相簿選擇

                    </button>

                </div>

                <img
                    id="aiPreview"
                    class="ai-preview"
                    alt="餐點預覽"
                    hidden>

            </div>

            <label>

                補充說明（選填）

                <textarea
                    id="aiNote"
                    maxlength="500"
                    rows="3"
                    placeholder="例如：雞腿便當，沒有加醬料，白飯吃了一半。"
                ></textarea>

            </label>

            <label class="ai-consent">

                <input
                    type="checkbox"
                    id="aiConsent">

                我同意將餐點照片及補充說明傳送至
                Google Gemini 進行辨識。
                照片不應包含私人資料。

            </label>

            <button
                type="button"
                id="analyzeFood"
                class="ai-analyze">

                ✨ 開始 AI 辨識

            </button>

            <p
                id="aiStatus"
                class="ai-status"
                role="status"
                aria-live="polite">
            </p>

            <div id="aiResult"></div>

            <p class="muted">

                AI 無法從照片得知精確重量，
                所有辨識結果均為初步估算，
                請確認實際份量與烹調方式。

            </p>

        `;

        view.prepend(section);

        get('openGallery').onclick = () =>
            get('aiGallery').click();

        get('openCamera').onclick = () =>
            get('aiCamera').click();

        get('aiGallery').onchange = selectImage;

        get('aiCamera').onchange = selectImage;

        get('analyzeFood').onclick = analyze;

    }


    /* =========================
       02. 圖片壓縮與預覽
    ========================= */

    async function selectImage(event) {

        if (busy) return;

        const file = event.target.files?.[0];

        if (!file) return;

        imageData = '';
        ingredients = [];

        get('aiResult').innerHTML = '';

        get('aiPreview').hidden = true;

        if (![
            'image/jpeg',
            'image/png',
            'image/webp'
        ].includes(file.type)) {

            status(
                '請選擇 JPG、PNG 或 WEBP 圖片'
            );

            return;

        }

        if (file.size > 15 * 1024 * 1024) {

            status('圖片不可超過 15 MB');

            return;

        }

        try {

            status('正在準備圖片…');

            const compressed =
                await compressImage(file);

            if (!get('aiPreview')) return;

            imageData = compressed
                .split(',')[1];

            get('aiPreview').src = compressed;

            get('aiPreview').hidden = false;

            status('照片已準備完成 ♡');

        } catch (error) {

            status(
                '圖片讀取失敗，請重新選擇。'
            );

        } finally {

            event.target.value = '';

        }

    }


    function compressImage(file) {

        return new Promise((resolve, reject) => {

            const image = new Image();

            const url =
                URL.createObjectURL(file);

            image.onload = () => {

                try {

                    const maxSize = 1000;

                    const ratio = Math.min(
                        1,
                        maxSize / Math.max(
                            image.width,
                            image.height
                        )
                    );

                    const canvas =
                        document.createElement('canvas');

                    canvas.width = Math.round(
                        image.width * ratio
                    );

                    canvas.height = Math.round(
                        image.height * ratio
                    );

                    const ctx =
                        canvas.getContext('2d');

                    ctx.fillStyle = '#FFFFFF';

                    ctx.fillRect(
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );

                    ctx.drawImage(
                        image,
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );

                    resolve(
                        canvas.toDataURL(
                            'image/jpeg',
                            0.8
                        )
                    );

                } catch (error) {

                    reject(error);

                } finally {

                    URL.revokeObjectURL(url);

                }

            };

            image.onerror = () => {

                URL.revokeObjectURL(url);

                reject(
                    new Error('圖片讀取失敗')
                );

            };

            image.src = url;

        });

    }


    /* =========================
       03. 狀態提示
    ========================= */

    function status(message) {

        const element = get('aiStatus');

        if (element) {

            element.textContent = message;

        }

    }


    /* =========================
       04. 呼叫 Gemini AI
    ========================= */

    async function analyze() {

        if (busy) return;

        if (!imageData) {

            status('請先拍攝或上傳餐點照片');

            return;

        }

        if (!get('aiConsent').checked) {

            status('請先確認並同意圖片傳送說明');

            return;

        }

        if (!window.fitClient || !cloudUser) {

            status('請先登入會員帳號');

            return;

        }

        const owner = cloudUser.id;

        const originalCard = get('aiFoodCard');

        const originalDate = date;

        const button = get('analyzeFood');

        const note = get('aiNote').value.trim();

        busy = true;

        button.disabled = true;

        button.textContent = '🐰 AI 辨識中…';

        get('aiResult').innerHTML = '';

        status('正在分析餐點與食材…');

        const sameView = () =>

            cloudUser?.id === owner &&

            date === originalDate &&

            get('aiFoodCard') === originalCard;

        try {

            const {
                data: sessionData,
                error: sessionError
            } = await window.fitClient.auth
                .getSession();

            if (sessionError) {
                throw sessionError;
            }

            const session = sessionData.session;

            if (
                !session ||
                session.user.id !== owner
            ) {

                throw new Error(
                    '登入已失效，請重新登入'
                );

            }

            const { data, error } =
                await window.fitClient.functions
                    .invoke('analyze-food', {

                        headers: {

                            Authorization:
                                'Bearer ' +
                                session.access_token

                        },

                        body: {

                            image: imageData,

                            mimeType: 'image/jpeg',

                            note

                        }

                    });

            if (error) {

                let message = error.message;

                try {

                    const detail =
                        await error.context.json();

                    message =
                        detail.error ||
                        detail.message ||
                        message;

                    if (detail.providerStatus) {

                        message +=
                            '（Gemini HTTP ' +
                            detail.providerStatus +
                            '）';

                    }

                } catch {}

                throw new Error(message);

            }

            if (!sameView()) return;

            if (data?.error) {

                throw new Error(data.error);

            }

            if (data?.isFood !== true) {

                status(
                    data?.message ||
                    '這張照片可能不是食物'
                );

                return;

            }

            mealName =
                data.mealName || 'AI 辨識餐點';

            ingredients = (
                Array.isArray(data.ingredients)
                    ? data.ingredients
                    : []
            ).map(item => ({

                name: String(item.name),

                grams: Number(item.grams),

                kcalPer100g:
                    Number(item.kcalPer100g),

                included: true

            })).filter(item =>

                Number.isFinite(item.grams) &&

                item.grams > 0 &&

                Number.isFinite(
                    item.kcalPer100g
                ) &&

                item.kcalPer100g >= 0 &&

                item.kcalPer100g <= 900

            );

            if (!ingredients.length) {

                throw new Error(
                    '沒有取得有效的食材辨識結果'
                );

            }

            displayResult(data);

            status('辨識完成！請確認下方食材 ♡');

        } catch (error) {

            if (sameView()) {

                status(
                    '辨識失敗：' +
                    error.message
                );

            }

            console.error('AI request failed');

        } finally {

            busy = false;

            button.disabled = false;

            button.textContent =
                '✨ 開始 AI 辨識';

        }

    }


    /* =========================
       05. 顯示 AI 辨識結果
    ========================= */

    function displayResult(data) {

        const container = get('aiResult');

        if (!container) return;

        container.innerHTML = `

            <div class="ai-result">

                <span class="ai-badge">

                    ♡ AI 辨識結果

                </span>

                <label>

                    餐點名稱

                    <input
                        id="aiMealName"
                        type="text"
                        value="${escape(mealName)}">

                </label>

                <p class="muted">

                    烹調方式：
                    ${escape(data.cookingMethod)}

                </p>

                <p class="muted">

                    AI 自評可信度：
                    ${escape(data.confidence)}

                </p>

                <h3>

                    🍓 辨識出的食材

                </h3>

                <div id="aiIngredientList"></div>

                <button
                    type="button"
                    id="aiAddIngredient"
                    class="secondary">

                    ＋ 新增其他食材

                </button>

                <div class="ai-total">

                    <small>
                        調整後的估計總熱量
                    </small>

                    <div id="aiTotal">

                        0 kcal

                    </div>

                </div>

                <label>

                    餐別

                    <select id="aiMealType">

                        <option>早餐</option>
                        <option>午餐</option>
                        <option>晚餐</option>
                        <option>點心</option>
                        <option>飲料</option>

                    </select>

                </label>

                <div class="ai-notes">

                    <b>🌷 AI 小提醒</b>

                    ${(data.notes || [])
                        .map(note => `
                            <p>
                                ${escape(note)}
                            </p>
                        `).join('')}

                    <p>

                        以上熱量及份量均為估算，
                        並非實測營養數據。

                    </p>

                </div>

                <div class="ai-buttons">

                    <button
                        type="button"
                        id="saveAIMeal">

                        ♡ 儲存飲食紀錄

                    </button>

                    <button
                        type="button"
                        class="secondary"
                        id="saveAITemplate">

                        收藏為常用餐點

                    </button>

                </div>

            </div>

        `;

        get('aiAddIngredient').onclick = () => {

            ingredients.push({

                name: '',

                grams: 100,

                kcalPer100g: 0,

                included: true

            });

            drawIngredients();

        };

        get('saveAIMeal').onclick = () =>
            saveResult(false);

        get('saveAITemplate').onclick = () =>
            saveResult(true);

        drawIngredients();

    }


    /* =========================
       06. 修改食材及重量
    ========================= */

    function drawIngredients() {

        const list = get('aiIngredientList');

        if (!list) return;

        list.innerHTML = ingredients.map(
            (item, index) => `

            <div class="ai-ingredient">

                <label class="ai-check">

                    <input
                        type="checkbox"
                        data-ai-check="${index}"
                        ${item.included
                            ? 'checked'
                            : ''}>

                    包含此食材

                </label>

                <label>

                    食材名稱

                    <input
                        type="text"
                        data-ai-name="${index}"
                        value="${escape(item.name)}">

                </label>

                <div class="ai-ingredient-grid">

                    <label>

                        重量 g

                        <input
                            type="number"
                            min="0"
                            max="3000"
                            step="any"
                            data-ai-grams="${index}"
                            value="${item.grams}">

                    </label>

                    <label>

                        kcal / 100g

                        <input
                            type="number"
                            min="0"
                            max="900"
                            step="any"
                            data-ai-kcal="${index}"
                            value="${item.kcalPer100g}">

                    </label>

                </div>

                <div class="ai-item-footer">

                    <b id="aiItemKcal${index}">

                        0 kcal

                    </b>

                    <button
                        type="button"
                        class="danger"
                        data-ai-delete="${index}">

                        移除

                    </button>

                </div>

            </div>

        `).join('');

        list.oninput = event => {

            const target = event.target;

            const data = target.dataset;

            if (data.aiName !== undefined) {

                ingredients[+data.aiName].name =
                    target.value;

            }

            if (data.aiGrams !== undefined) {

                ingredients[+data.aiGrams].grams =
                    Math.max(
                        0,
                        Math.min(
                            3000,
                            Number(target.value) || 0
                        )
                    );

            }

            if (data.aiKcal !== undefined) {

                ingredients[+data.aiKcal]
                    .kcalPer100g = Math.max(
                        0,
                        Math.min(
                            900,
                            Number(target.value) || 0
                        )
                    );

            }

            updateTotal();

        };

        list.onchange = event => {

            const target = event.target;

            if (
                target.dataset.aiCheck !== undefined
            ) {

                ingredients[
                    +target.dataset.aiCheck
                ].included = target.checked;

                updateTotal();

            }

        };

        list.onclick = event => {

            const button =
                event.target.closest(
                    '[data-ai-delete]'
                );

            if (!button) return;

            ingredients.splice(
                +button.dataset.aiDelete,
                1
            );

            drawIngredients();

        };

        updateTotal();

    }


    function itemCalories(item) {

        return item.grams *
            item.kcalPer100g / 100;

    }


    function updateTotal() {

        let total = 0;

        ingredients.forEach((item, index) => {

            const kcal = item.included
                ? itemCalories(item)
                : 0;

            total += kcal;

            const label =
                get('aiItemKcal' + index);

            if (label) {

                label.textContent =
                    Math.round(kcal) + ' kcal';

            }

        });

        if (get('aiTotal')) {

            get('aiTotal').textContent =
                Math.round(total) + ' kcal';

        }

    }


    /* =========================
       07. 儲存至個人飲食紀錄
    ========================= */

    async function saveResult(asTemplate) {

        if (!cloudUser || busy) return;

        const name =
            get('aiMealName').value.trim();

        const selected = ingredients.filter(
            item => item.included
        );

        if (

            !name ||

            !selected.length ||

            selected.some(item =>

                !item.name.trim() ||

                !Number.isFinite(item.grams) ||

                item.grams <= 0 ||

                item.grams > 3000 ||

                !Number.isFinite(
                    item.kcalPer100g
                ) ||

                item.kcalPer100g < 0 ||

                item.kcalPer100g > 900

            )

        ) {

            status(
                '請確認餐點名稱、食材及重量'
            );

            return;

        }

        const recordDate = date;

        const owner = cloudUser.id;

        const mealType = get('aiMealType').value;

        const saveButton = get('saveAIMeal');

        const templateButton = get('saveAITemplate');

        const recordId = id();

        busy = true;

        saveButton.disabled = true;

        templateButton.disabled = true;

        try {

            if (asTemplate) {

                const mealParts =
                    selected.map(item => {

                        let food = db.foods.find(f =>

                            f.name === item.name.trim() &&

                            Number(f.k) ===
                                item.kcalPer100g

                        );

                        if (!food) {

                            food = {

                                id: id(),

                                name: item.name.trim(),

                                k: item.kcalPer100g,

                                source:
                                    'AI 估算，使用者確認'

                            };

                            db.foods.push(food);

                        }

                        return {

                            food: food.id,

                            g: item.grams

                        };

                    });

                db.meals.push({

                    id: recordId,

                    name,

                    parts: mealParts

                });

            } else {

                const snapshot =
                    selected.map(item => ({

                        name: item.name.trim(),

                        g: item.grams,

                        kcal: itemCalories(item)

                    }));

                const total = snapshot.reduce(

                    (sum, item) =>
                        sum + item.kcal,

                    0

                );

                db.food.push({

                    id: recordId,

                    date: recordDate,

                    name,

                    meal: mealType,

                    parts: snapshot,

                    kcal:
                        Math.round(total * 10) / 10,

                    source:
                        'AI 圖片辨識，使用者確認'

                });

            }

            await save();

            if (cloudUser?.id !== owner) return;

            imageData = '';
            ingredients = [];

            render();

            mountAI();

            status(
                asTemplate
                    ? '♡ 已收藏至常用餐點'
                    : '♡ 已儲存至今日飲食紀錄'
            );

        } catch (error) {

            if (cloudUser?.id === owner) {

                imageData = '';
                ingredients = [];

                render();
                mountAI();

                status(
                    '紀錄已加入，但雲端同步失敗。' +
                    '請使用頁面上方的重試儲存。'
                );

            }

        } finally {

            busy = false;

            saveButton.disabled = false;

            templateButton.disabled = false;

        }

    }


    /* =========================
       08. 與原本 app.js 整合
    ========================= */

    const view = get('view');

    if (view) {

        const observer =
            new MutationObserver(() => {

                if (
                    typeof page !== 'undefined' &&
                    page === 'food' &&
                    typeof cloudUser !== 'undefined' &&
                    cloudUser
                ) {

                    mountAI();

                } else {

                    imageData = '';

                    ingredients = [];

                    mealName = '';

                }

            });

        observer.observe(view, {

            childList: true

        });

    }

    console.log('FitLife AI module loaded');

})();
