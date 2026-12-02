
'use strict';

/* =====================================
   小日子 FitLife V4.0
   個人基礎代謝與每日營養需求
===================================== */

(() => {

    const get = id =>
        document.getElementById(id);

    let busy = false;

    const activityLevels = [

        {
            value: 1.2,
            label: '久坐：平常較少運動'
        },

        {
            value: 1.375,
            label: '輕度活動：每週運動 1–3 天'
        },

        {
            value: 1.55,
            label: '中度活動：每週運動 3–5 天'
        },

        {
            value: 1.725,
            label: '高度活動：每週運動 6–7 天'
        },

        {
            value: 1.9,
            label: '非常高度活動：高強度訓練或勞動'
        }

    ];


    /* =====================================
       01. 取得個人設定及身體數據
    ===================================== */

    function getProfile() {

        const profile =
            db.profile.metabolism || {};

        const bodyRecord =
            latest('body') || {};

        return {

            age: profile.age ?? '',

            sex: profile.sex ?? '',

            height:
                bodyRecord.height ??
                profile.height ??
                '',

            weight:
                bodyRecord.weight ??
                profile.weight ??
                '',

            activity:
                profile.activity ?? 1.2

        };

    }


    /* =====================================
       02. 基礎代謝與每日需求計算
       Mifflin–St Jeor
    ===================================== */

    function calculate(profile) {

        const age = Number(profile.age);

        const height = Number(profile.height);

        const weight = Number(profile.weight);

        const activity =
            Number(profile.activity);

        const sex = profile.sex;

        if (

            !Number.isFinite(age) ||

            !Number.isFinite(height) ||

            !Number.isFinite(weight) ||

            age < 18 ||

            age > 120 ||

            height <= 0 ||

            weight <= 0 ||

            !['female', 'male'].includes(sex) ||

            !activityLevels.some(
                item => item.value === activity
            )

        ) {

            return null;

        }

        const bmr =

            10 * weight +

            6.25 * height -

            5 * age +

            (sex === 'female' ? -161 : 5);

        if (bmr <= 0) return null;

        const tdee = bmr * activity;

        const records = daily('food');

        const eaten = records.reduce(

            (total, item) =>

                total + Number(item.kcal || 0),

            0

        );

        return {

            bmr: Math.round(bmr),

            tdee: Math.round(tdee),

            eaten: Math.round(eaten),

            difference:
                Math.round(tdee - eaten),

            count: records.length

        };

    }


    /* =====================================
       03. 建立首頁與飲食紀錄分析卡片
    ===================================== */

    function mountMetabolism() {

        if (

            typeof page === 'undefined' ||

            typeof cloudUser === 'undefined' ||

            !cloudUser

        ) {

            return;

        }

        if (
            page !== 'home' &&
            page !== 'food'
        ) {

            return;

        }

        const view = get('view');

        if (
            !view ||
            get('metabolismCard')
        ) {

            return;

        }

        const profile = getProfile();

        const result = calculate(profile);

        const section =
            document.createElement('section');

        section.id = 'metabolismCard';

        section.className = 'card';

        section.style.order = '-5';

        section.innerHTML = `

            <div style="
                background: linear-gradient(
                    120deg,
                    #FCE4EC,
                    #FFF2E5
                );
                padding: 22px;
                border-radius: 24px;
                margin-bottom: 18px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
            ">

                <div>

                    <span class="pill">

                        ♡ DAILY WELLNESS

                    </span>

                    <h2 style="
                        color: #A96F84;
                        margin: 10px 0;
                    ">

                        🍓 今日營養小手帳

                    </h2>

                    <p class="muted">

                        了解身體每天需要的能量。

                    </p>

                </div>

                <div style="
                    font-size: 52px;
                ">

                    🐰

                </div>

            </div>


            <div id="metabolismResult">
            </div>


            <details style="
                margin-top: 20px;
                background: #FFF8F5;
                padding: 16px;
                border-radius: 18px;
            " ${result ? '' : 'open'}>

                <summary style="
                    cursor: pointer;
                    color: #A96F84;
                    font-weight: 700;
                ">

                    ⚙️ 設定個人代謝資料

                </summary>

                <p class="muted">

                    首次使用請填寫基本資料，
                    系統會自動記住設定。

                </p>

                <div class="formgrid">

                    <label>

                        年齡

                        <input
                            id="metaAge"
                            type="number"
                            min="18"
                            max="120"
                            value="${esc(profile.age)}"
                            placeholder="例如：25">

                    </label>


                    <label>

                        代謝公式參數

                        <select id="metaSex">

                            <option value="">
                                請選擇
                            </option>

                            <option
                                value="female"
                                ${profile.sex === 'female'
                                    ? 'selected'
                                    : ''}>

                                女性

                            </option>

                            <option
                                value="male"
                                ${profile.sex === 'male'
                                    ? 'selected'
                                    : ''}>

                                男性

                            </option>

                        </select>

                    </label>


                    <label>

                        身高 cm

                        <input
                            id="metaHeight"
                            type="number"
                            min="1"
                            step="any"
                            value="${esc(profile.height)}">

                    </label>


                    <label>

                        體重 kg

                        <input
                            id="metaWeight"
                            type="number"
                            min="1"
                            step="any"
                            value="${esc(profile.weight)}">

                    </label>

                </div>


                <label style="
                    margin-top: 16px;
                ">

                    平常活動程度

                    <select id="metaActivity">

                        ${activityLevels.map(level => `

                            <option

                                value="${level.value}"

                                ${Number(profile.activity)
                                    === level.value
                                    ? 'selected'
                                    : ''}>

                                ${level.label}

                            </option>

                        `).join('')}

                    </select>

                </label>


                <div class="actions">

                    <button
                        type="button"
                        id="saveMetabolism">

                        ♡ 儲存並計算

                    </button>

                </div>

                <p
                    id="metaStatus"
                    role="status"
                    class="muted">
                </p>

                <p class="muted">

                    若已有身體紀錄，
                    系統優先使用最近一次的
                    身高與體重。

                </p>

            </details>


            <p class="muted">

                BMR 與 TDEE 均為成人代謝估算值，
                實際能量需求因人而異。

                每日維持熱量不是進食上限，
                也不需要用運動抵銷飲食。

                本公式不適用於未成年人，
                懷孕、哺乳或特殊健康狀況者
                應由專業人員評估。

            </p>

        `;

        if (
            page === 'home' &&
            view.querySelector('.hero')
        ) {

            view.querySelector('.hero')
                .after(section);

            section.style.order = '0';

        } else {

            view.prepend(section);

        }

        drawResult(result);

        get('saveMetabolism').onclick =
            saveMetabolism;

    }


    /* =====================================
       04. 顯示代謝分析結果
    ===================================== */

    function metric(title, value, unit, note) {

        return `

            <div style="
                background: #FFFDF9;
                border: 1px solid #EEDDD9;
                padding: 18px;
                border-radius: 20px;
            ">

                <small>

                    ${title}

                </small>

                <div style="
                    font-size: 28px;
                    font-weight: 850;
                    color: #B87991;
                    margin: 5px 0;
                ">

                    ${value}

                    <small>
                        ${unit}
                    </small>

                </div>

                <small>

                    ${note}

                </small>

            </div>

        `;

    }


    function drawResult(result) {

        const container =
            get('metabolismResult');

        if (!container) return;

        if (!result) {

            container.innerHTML = `

                <div style="
                    background: #FCE4EC;
                    padding: 18px;
                    border-radius: 18px;
                    color: #A96F84;
                ">

                    🌷 請先完成下方個人資料，
                    就能查看基礎代謝及每日營養需求。

                </div>

            `;

            return;

        }

        const percentage = Math.max(

            0,

            Math.min(
                100,
                result.eaten / result.tdee * 100
            )

        );

        const differenceText =

            result.difference >= 0

                ? result.difference.toLocaleString()

                : Math.abs(
                    result.difference
                ).toLocaleString();


        const message =

            result.count === 0

                ? '今天尚未記錄飲食。'

                : result.difference >= 0

                    ? '目前紀錄低於估計維持需求。'

                    : '目前紀錄高於估計維持需求，單日差異屬正常波動。';


        container.innerHTML = `

            <div class="grid">

                ${metric(
                    '🌷 基礎代謝 BMR',
                    result.bmr.toLocaleString(),
                    'kcal',
                    '身體休息時的能量需求估算'
                )}

                ${metric(
                    '🧸 每日維持需求 TDEE',
                    result.tdee.toLocaleString(),
                    'kcal',
                    '包含日常活動的能量需求'
                )}

                ${metric(
                    '🍓 今日已紀錄熱量',
                    result.eaten.toLocaleString(),
                    'kcal',
                    '共 ' + result.count + ' 筆飲食紀錄'
                )}

                ${metric(
                    '🎀 與維持需求的差額',
                    result.count === 0
                        ? '—'
                        : differenceText,
                    result.count === 0
                        ? ''
                        : 'kcal',
                    result.count === 0
                        ? '尚未記錄飲食'
                        : result.difference >= 0
                            ? '低於維持需求的估計差額'
                            : '高於維持需求的估計差額'
                )}

            </div>


            <div style="
                background: #FFF8F5;
                border-radius: 20px;
                padding: 18px;
                margin-top: 16px;
            ">

                <div style="
                    display: flex;
                    justify-content: space-between;
                    flex-wrap: wrap;
                    gap: 8px;
                ">

                    <b>

                        今日飲食紀錄

                    </b>

                    <span style="
                        color: #A96F84;
                    ">

                        ${result.eaten.toLocaleString()}

                        /

                        ${result.tdee.toLocaleString()}

                        kcal

                    </span>

                </div>


                <div style="
                    height: 12px;
                    background: #F2E5E2;
                    border-radius: 20px;
                    overflow: hidden;
                    margin: 12px 0;
                ">

                    <div style="
                        height: 100%;
                        width: ${percentage}%;
                        background: #E5ADC2;
                        border-radius: 20px;
                        transition: width 0.3s;
                    ">

                    </div>

                </div>

                <p class="muted">

                    ${message}

                </p>

                <small>

                    維持需求是估算參考，
                    並非限制每天進食的額度。

                </small>

            </div>


            <div style="
                background: #FCE4EC;
                border-radius: 18px;
                padding: 16px;
                margin-top: 16px;
            ">

                <b style="
                    color: #A96F84;
                ">

                    🐰 兔兔的小提醒

                </b>

                <p>

                    記得規律吃三餐，
                    攝取足夠的蛋白質、
                    碳水化合物、脂肪及蔬菜，
                    也別忘了補充水分。

                </p>

            </div>

        `;

    }


    /* =====================================
       05. 儲存個人代謝設定
    ===================================== */

    async function saveMetabolism() {

        if (busy || !cloudUser) return;

        const status = get('metaStatus');

        const button = get('saveMetabolism');

        const profile = {

            age: Number(
                get('metaAge').value
            ),

            sex:
                get('metaSex').value,

            height: Number(
                get('metaHeight').value
            ),

            weight: Number(
                get('metaWeight').value
            ),

            activity: Number(
                get('metaActivity').value
            )

        };

        const result = calculate(profile);

        if (!result) {

            status.textContent =

                '請確認年齡、身高、體重及代謝公式參數。';

            return;

        }

        const owner = cloudUser.id;

        busy = true;

        button.disabled = true;

        button.textContent = '正在儲存…';

        db.profile.metabolism = profile;

        // 同步更新當日身高及體重，
        // 保留原本其他身體圍度資料。

        const existing = db.body.find(

            item => item.date === date

        );

        if (existing) {

            existing.height = profile.height;

            existing.weight = profile.weight;

        } else {

            db.body.push({

                id: id(),

                date,

                height: profile.height,

                weight: profile.weight

            });

        }

        drawResult(result);

        try {

            await save();

            if (cloudUser?.id !== owner) {

                return;

            }

            status.textContent =

                '♡ 個人代謝資料已儲存至雲端';

        } catch (error) {

            if (cloudUser?.id === owner) {

                status.textContent =

                    '資料已更新，但雲端同步失敗，' +

                    '請點擊重試儲存。';

            }

        } finally {

            busy = false;

            button.disabled = false;

            button.textContent =

                '♡ 儲存並計算';

        }

    }


    /* =====================================
       06. 自動整合至原本網站
    ===================================== */

    const view = get('view');

    if (view) {

        const observer = new MutationObserver(

            () => mountMetabolism()

        );

        observer.observe(view, {

            childList: true

        });

        mountMetabolism();

    }

    console.log(

        'FitLife Metabolism Module Loaded'

    );

})();
