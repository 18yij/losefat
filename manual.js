
'use strict';

/* =====================================
   小日子 FitLife
   快速手動熱量紀錄功能
===================================== */

(() => {

    const get = id =>
        document.getElementById(id);

    let busy = false;

    function mountManual() {

        const view = get('view');

        if (
            !view ||
            typeof page === 'undefined' ||
            page !== 'food' ||
            !cloudUser
        ) {
            return;
        }

        // 避免重複建立

        if (get('manualFoodCard')) {
            return;
        }

        const section =
            document.createElement('section');

        section.id = 'manualFoodCard';

        section.className = 'card';

        section.innerHTML = `

            <div style="
                background: linear-gradient(
                    120deg,
                    #FCE4EC,
                    #FFF2E5
                );
                padding: 20px;
                border-radius: 22px;
                margin-bottom: 20px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
            ">

                <div>

                    <span class="pill">
                        ♡ QUICK RECORD
                    </span>

                    <h2 style="
                        color: #A96F84;
                        margin-top: 10px;
                    ">

                        ✏️ 快速熱量紀錄

                    </h2>

                    <p class="muted">

                        已經知道熱量了嗎？
                        直接記下來吧！

                    </p>

                </div>

                <div style="font-size: 48px;">
                    🧸
                </div>

            </div>

            <div class="formgrid">

                <label>

                    餐點／食物名稱

                    <input
                        type="text"
                        id="manualName"
                        maxlength="100"
                        placeholder="例如：御飯糰">

                </label>

                <label>

                    自行輸入總熱量（kcal）

                    <input
                        type="number"
                        id="manualKcal"
                        min="0"
                        step="any"
                        placeholder="例如：185">

                </label>

                <label>

                    餐別

                    <select id="manualMeal">

                        <option>早餐</option>
                        <option>午餐</option>
                        <option>晚餐</option>
                        <option>點心</option>
                        <option>飲料</option>

                    </select>

                </label>

            </div>

            <label style="margin-top: 15px;">

                食物重量 g（選填）

                <input
                    type="number"
                    id="manualWeight"
                    min="0"
                    step="any"
                    placeholder="例如：120">

            </label>

            <label style="margin-top: 15px;">

                備註（選填）

                <textarea
                    id="manualNote"
                    rows="2"
                    maxlength="500"
                    placeholder="例如：依照食品包裝營養標示填寫"
                ></textarea>

            </label>

            <div class="total">

                <small>
                    本次紀錄熱量
                </small>

                <div
                    id="manualTotal"
                    style="
                        font-size: 30px;
                        font-weight: 800;
                    ">

                    0 kcal

                </div>

            </div>

            <div class="actions">

                <button
                    type="button"
                    id="manualSave"
                    style="width: 100%;">

                    ♡ 儲存飲食紀錄

                </button>

            </div>

            <p
                id="manualStatus"
                role="status"
                aria-live="polite"
                style="
                    color: #A96F84;
                    text-align: center;
                    font-size: 14px;
                ">
            </p>

            <p class="muted">

                此功能不需要使用 AI，
                也不需要選擇資料庫中的食材。

                輸入的熱量為整份實際食用量的總熱量，
                不會再乘以食物重量。

            </p>

        `;

        view.prepend(section);

        // 即時更新熱量顯示

        get('manualKcal').addEventListener(

            'input',

            () => {

                const kcal = Number(
                    get('manualKcal').value
                );

                get('manualTotal').textContent =

                    (
                        Number.isFinite(kcal)
                            ? Math.max(0, kcal)
                            : 0
                    ) + ' kcal';

            }

        );

        // 儲存按鈕

        get('manualSave').addEventListener(

            'click',

            saveManual

        );

    }


    /* =====================================
       儲存手動輸入的飲食紀錄
    ===================================== */

    async function saveManual() {

        if (busy || !cloudUser) {
            return;
        }

        const name =
            get('manualName').value.trim();

        const rawKcal =
            get('manualKcal').value.trim();

        const kcal =
            Number(rawKcal);

        const meal =
            get('manualMeal').value;

        const rawWeight =
            get('manualWeight').value.trim();

        const weight =
            rawWeight === ''
                ? null
                : Number(rawWeight);

        const note =
            get('manualNote').value.trim();

        const status =
            get('manualStatus');

        const button =
            get('manualSave');

        // 確認輸入資料

        if (!name) {

            status.textContent =
                '請輸入餐點或食物名稱';

            return;

        }

        if (
            rawKcal === '' ||
            !Number.isFinite(kcal) ||
            kcal < 0
        ) {

            status.textContent =
                '請輸入有效的熱量數值';

            return;

        }

        if (
            weight !== null &&
            (
                !Number.isFinite(weight) ||
                weight <= 0
            )
        ) {

            status.textContent =
                '請確認食物重量';

            return;

        }

        const owner = cloudUser.id;

        const recordDate = date;

        const recordId = id();

        busy = true;

        button.disabled = true;

        button.textContent = '正在儲存…';

        // 建立飲食資料

        const record = {

            id: recordId,

            date: recordDate,

            name: name,

            meal: meal,

            kcal: Math.round(kcal * 10) / 10,

            weight: weight,

            note: note,

            parts: weight === null
                ? []
                : [
                    {
                        name: name,
                        g: weight,
                        kcal: kcal
                    }
                ],

            source: '使用者自行輸入'

        };

        db.food.push(record);

        try {

            await save();

            if (cloudUser?.id !== owner) {
                return;
            }

            render();

            mountManual();

            if (get('manualStatus')) {

                get('manualStatus').textContent =
                    '♡ 已成功儲存飲食紀錄';

            }

        } catch (error) {

            if (cloudUser?.id === owner) {

                render();

                mountManual();

                if (get('manualStatus')) {

                    get('manualStatus').textContent =

                        '紀錄已加入，但雲端同步失敗。' +

                        '請使用頁面上方的重試儲存。';

                }

            }

        } finally {

            busy = false;

            button.disabled = false;

            button.textContent =
                '♡ 儲存飲食紀錄';

        }

    }


    /* =====================================
       自動加入飲食紀錄頁面
    ===================================== */

    const view = get('view');

    if (view) {

        const observer = new MutationObserver(() => {

            mountManual();

        });

        observer.observe(view, {

            childList: true

        });

        mountManual();

    }

    console.log(
        'FitLife Manual Food Module Loaded'
    );

})();
