
'use strict';

/* =====================================
   小日子 FitLife V4.0
   個人衣櫃與品牌尺寸比對
===================================== */

(() => {

    const get = id =>
        document.getElementById(id);

    let busy = false;

    const measurementFields = [

        ['height', '身高'],

        ['shoulder', '肩寬'],

        ['chest', '胸圍'],

        ['underbust', '下胸圍'],

        ['waist', '腰圍'],

        ['lowWaist', '下腰圍'],

        ['hip', '臀圍'],

        ['thigh', '大腿圍'],

        ['calf', '小腿圍'],

        ['ankle', '腳踝圍'],

        ['inseam', '腿內長'],

        ['footLength', '腳長'],

        ['footWidth', '腳寬']

    ];


    /* =====================================
       01. 讀取個人身體數據
    ===================================== */

    function getMeasurements() {

        const records = [...db.body]

            .filter(item => item.date <= date)

            .sort((a, b) =>
                b.date.localeCompare(a.date)
            );

        const measurements = {};

        measurementFields.forEach(([key]) => {

            const record = records.find(item =>

                item[key] != null &&

                Number(item[key]) > 0

            );

            measurements[key] =
                record?.[key] ?? '';

        });

        return measurements;

    }


    /* =====================================
       02. 建立衣櫃介面
    ===================================== */

    function mountClothing() {

        if (

            typeof page === 'undefined' ||

            typeof cloudUser === 'undefined' ||

            !cloudUser ||

            page !== 'size' ||

            !window.FIT_BRANDS

        ) {

            return;

        }

        const view = get('view');

        if (
            !view ||
            get('clothingCard')
        ) {

            return;

        }

        const measurements =
            getMeasurements();

        const section =
            document.createElement('section');

        section.id = 'clothingCard';

        section.className = 'card';

        section.style.order = '-5';

        section.innerHTML = `

            <div style="
                background: linear-gradient(
                    120deg,
                    #FCE4EC,
                    #FFF2E5
                );
                padding: 24px;
                border-radius: 26px;
                margin-bottom: 20px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
            ">

                <div>

                    <span class="pill">

                        ♡ MY LITTLE WARDROBE

                    </span>

                    <h2 style="
                        color: #A96F84;
                        margin: 10px 0;
                    ">

                        🎀 兔兔的小衣櫃

                    </h2>

                    <p class="muted">

                        找到適合自己的品牌，
                        穿得舒服又開心。

                    </p>

                </div>

                <div style="
                    font-size: 55px;
                ">

                    👗

                </div>

            </div>


            <h2>

                🌷 我的身體尺寸

            </h2>

            <div class="grid">

                ${summaryMetric(
                    '胸圍',
                    measurements.chest
                )}

                ${summaryMetric(
                    '腰圍',
                    measurements.waist
                )}

                ${summaryMetric(
                    '臀圍',
                    measurements.hip
                )}

                ${summaryMetric(
                    '肩寬',
                    measurements.shoulder
                )}

            </div>


            <details style="
                background: #FFF8F5;
                border-radius: 20px;
                padding: 18px;
                margin: 20px 0;
            ">

                <summary style="
                    cursor: pointer;
                    color: #A96F84;
                    font-weight: 700;
                ">

                    ✏️ 更新我的服裝測量資料

                </summary>

                <p class="muted">

                    系統會自動帶入最近的身體紀錄。
                    也可以在這裡補充服裝需要的尺寸。

                </p>

                <div class="formgrid">

                    ${measurementFields.map(
                        ([key, label]) => `

                        <label>

                            ${label}（cm）

                            <input

                                id="clothing_${key}"

                                type="number"

                                min="0"

                                step="any"

                                value="${
                                    esc(measurements[key])
                                }">

                        </label>

                    `).join('')}

                </div>

                <div class="actions">

                    <button
                        type="button"
                        id="saveClothingMeasurements">

                        ♡ 儲存身體尺寸

                    </button>

                </div>

                <p
                    id="clothingStatus"
                    class="muted"
                    role="status">
                </p>

            </details>


            <h2>

                🛍️ 品牌尺寸查詢

            </h2>

            <p class="muted">

                目前收錄
                ${window.FIT_BRANDS.brands.length}
                個服飾品牌。

                有完整官方尺寸表的品牌，
                可以自動比對適穿尺寸。

            </p>


            <div class="formgrid">

                <label>

                    搜尋品牌

                    <input
                        id="brandSearch"
                        placeholder="例如：GU、PAZZO、NET">

                </label>

                <label>

                    品牌地區

                    <select id="brandRegion">

                        <option value="all">

                            全部品牌

                        </option>

                        <option value="日本">

                            日本品牌

                        </option>

                        <option value="台灣">

                            台灣品牌

                        </option>

                        <option value="international">

                            其他國際品牌

                        </option>

                    </select>

                </label>

            </div>


            <label style="
                margin: 15px 0;
            ">

                <input
                    type="checkbox"
                    id="onlyAvailableBrands">

                只顯示具有裸身尺寸表的品牌

            </label>


            <div id="brandResults"></div>


            <p class="muted">

                品牌尺寸可能因地區、商品、
                材質及版型不同而改變。

                比對結果僅供選購及試穿參考，
                不代表身體是否健康。

            </p>

        `;

        view.prepend(section);

        get('brandSearch').oninput =
            drawBrands;

        get('brandRegion').onchange =
            drawBrands;

        get('onlyAvailableBrands').onchange =
            drawBrands;

        get('saveClothingMeasurements').onclick =
            saveMeasurements;

        drawBrands();

        mountProductComparison();

    }


    /* =====================================
       03. 身體尺寸摘要
    ===================================== */

    function summaryMetric(label, value) {

        return `

            <div style="
                background: #FFF7F5;
                border: 1px solid #EEDDD9;
                border-radius: 20px;
                padding: 16px;
                text-align: center;
            ">

                <small>

                    ${esc(label)}

                </small>

                <div style="
                    font-size: 26px;
                    color: #A96F84;
                    font-weight: 800;
                ">

                    ${value
                        ? esc(value)
                        : '—'}

                </div>

                <small>cm</small>

            </div>

        `;

    }


    /* =====================================
       04. 顯示品牌列表
    ===================================== */

    function drawBrands() {

        const container =
            get('brandResults');

        if (!container) return;

        const query =
            get('brandSearch').value;

        const region =
            get('brandRegion').value;

        const availableOnly =
            get('onlyAvailableBrands').checked;

        let brands =
            window.FIT_BRANDS.searchBrands(query);

        if (region !== 'all') {

            brands = brands.filter(brand =>

                region === 'international'

                    ? !['日本', '台灣']
                        .includes(brand.region)

                    : brand.region === region

            );

        }

        if (availableOnly) {

            brands = brands.filter(brand =>

                brand.charts.some(chart =>

                    chart.type === 'body'

                )

            );

        }

        const measurements =
            getMeasurements();

        container.innerHTML = `

            <p class="muted">

                共找到 ${brands.length} 個品牌

            </p>

            ${brands.length

                ? brands.map(brand =>

                    brandCard(
                        brand,
                        measurements
                    )

                ).join('')

                : '<p>目前沒有符合條件的品牌。</p>'

            }

        `;

    }


    /* =====================================
       05. 品牌尺寸卡片
    ===================================== */

    function brandCard(
        brand,
        measurements
    ) {

        return `

            <section style="
                border: 1px solid #EEDDD9;
                background: #FFFDF9;
                border-radius: 22px;
                padding: 20px;
                margin: 14px 0;
            ">

                <div style="
                    display: flex;
                    align-items: center;
                    gap: 15px;
                ">

                    <div style="
                        width: 65px;
                        height: 65px;
                        background: #FCE4EC;
                        color: #A96F84;
                        font-size: 21px;
                        font-weight: 900;
                        border-radius: 18px;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        flex-shrink: 0;
                    ">

                        ${esc(
                            brand.name.slice(0, 2)
                        )}

                    </div>

                    <div style="flex: 1;">

                        <h3 style="
                            margin: 0;
                            color: #68544F;
                        ">

                            ${esc(brand.name)}

                        </h3>

                        <small>

                            ${esc(brand.region)}
                            ｜
                            ${esc(brand.description)}

                        </small>

                    </div>

                </div>


                <div style="
                    margin-top: 18px;
                ">

                    ${brand.charts.length

                        ? brand.charts.map(chart =>

                            chartResult(
                                chart,
                                measurements
                            )

                        ).join('')

                        : `

                            <div style="
                                background: #FFF2E5;
                                padding: 14px;
                                border-radius: 15px;
                            ">

                                <b>

                                    👗 依個別商品尺寸比對

                                </b>

                                <p class="muted">

                                    此品牌尚無完整的裸身
                                    尺寸資料。

                                    可以使用下方的商品
                                    平量尺寸比較功能。

                                </p>

                            </div>

                        `

                    }

                </div>


                <div class="actions">

                    ${brand.website

                        ? `

                            <a

                                href="${esc(brand.website)}"

                                target="_blank"

                                rel="noopener noreferrer">

                                品牌官網 ↗

                            </a>

                        `

                        : ''

                    }


                    ${brand.sizeGuide

                        ? `

                            <a

                                href="${esc(brand.sizeGuide)}"

                                target="_blank"

                                rel="noopener noreferrer">

                                尺寸資料來源 ↗

                            </a>

                        `

                        : ''

                    }

                </div>

            </section>

        `;

    }


    /* =====================================
       06. 不同尺寸表的比對方式
    ===================================== */

    function chartResult(
        chart,
        measurements
    ) {

        if (chart.type === 'body') {

            return bodyChartResult(
                chart,
                measurements
            );

        }

        if (chart.type === 'waist-label') {

            return waistChartResult(
                chart,
                measurements
            );

        }

        if (chart.type === 'garment-flat') {

            return garmentChartResult(
                chart,
                measurements
            );

        }

        return '';

    }


    /* =====================================
       07. 官方裸身尺寸表
    ===================================== */

    function bodyChartResult(
        chart,
        measurements
    ) {

        const result =
            window.FIT_BRANDS.matchBody(
                chart,
                measurements
            );

        let content = '';

        if (result.status === 'missing') {

            content = `

                <p>

                    請先記錄腰圍及臀圍，
                    系統才能進行尺寸比對。

                </p>

            `;

        } else if (
            result.status === 'matched'
        ) {

            content = `

                <small>

                    🎀 建議試穿尺寸

                </small>

                <div style="
                    font-size: 30px;
                    color: #A96F84;
                    font-weight: 900;
                ">

                    ${result.matches.map(row =>

                        esc(row.size)

                    ).join(' / ')}

                </div>

                <p class="muted">

                    腰圍與臀圍均符合
                    此尺寸表的參考範圍。

                </p>

            `;

        } else {

            const waistSizes =
                result.waistMatches.map(
                    row => row.size
                ).join(' / ');

            const hipSizes =
                result.hipMatches.map(
                    row => row.size
                ).join(' / ');

            content = `

                <b>

                    建議確認其他尺碼或版型

                </b>

                <p>

                    腰圍對應：

                    ${esc(waistSizes || '表外')}

                </p>

                <p>

                    臀圍對應：

                    ${esc(hipSizes || '表外')}

                </p>

                <small>

                    不同部位可能對應不同尺寸。
                    建議依商品版型、彈性及試穿結果選擇。

                </small>

            `;

        }

        return `

            <div style="
                background: #FCE4EC;
                border-radius: 18px;
                padding: 16px;
                margin-bottom: 12px;
            ">

                <b>

                    ${esc(chart.name)}

                </b>

                ${content}

            </div>


            <details style="
                margin: 12px 0;
            ">

                <summary style="
                    cursor: pointer;
                    color: #A96F84;
                ">

                    查看完整官方尺寸表

                </summary>

                <div class="tablewrap">

                    <table>

                        <thead>

                            <tr>

                                <th>尺寸</th>

                                <th>腰圍 cm</th>

                                <th>臀圍 cm</th>

                            </tr>

                        </thead>

                        <tbody>

                            ${chart.rows.map(row => `

                                <tr>

                                    <td>

                                        ${esc(row.size)}

                                    </td>

                                    <td>

                                        ${fmt(row.waistMin)}

                                        –

                                        ${fmt(row.waistMax)}

                                    </td>

                                    <td>

                                        ${fmt(row.hipMin)}

                                        –

                                        ${fmt(row.hipMax)}

                                    </td>

                                </tr>

                            `).join('')}

                        </tbody>

                    </table>

                </div>

                <a

                    href="${esc(chart.source)}"

                    target="_blank"

                    rel="noopener noreferrer">

                    查看原始尺寸表 ↗

                </a>

            </details>

        `;

    }


    /* =====================================
       08. UNIQLO、GU 腰圍換算
    ===================================== */

    function waistChartResult(
        chart,
        measurements
    ) {

        const result =
            window.FIT_BRANDS.waistLabel(
                measurements.waist
            );

        return `

            <div style="
                background: #FFF2E5;
                border-radius: 18px;
                padding: 16px;
                margin-bottom: 12px;
            ">

                <small>

                    腰圍數字尺寸換算

                </small>

                ${result

                    ? `

                        <div style="
                            font-size: 26px;
                            font-weight: 800;
                            color: #A96F84;
                        ">

                            ${result.inch} 吋

                        </div>

                        <p>

                            約 ${result.cm} cm

                        </p>

                    `

                    : '<p>請先輸入腰圍。</p>'

                }

                <small>

                    ${esc(chart.note)}

                </small>

            </div>

        `;

    }


    /* =====================================
       09. PAZZO 等商品平量資料
    ===================================== */

    function garmentChartResult(
        chart,
        measurements
    ) {

        return `

            <div style="
                background: #FFF5F6;
                border-radius: 18px;
                padding: 16px;
                margin-bottom: 12px;
            ">

                <b>

                    ${esc(chart.name)}

                </b>

                <p class="muted">

                    個別商品資料，
                    不代表整個品牌的通用尺寸。

                </p>

                ${chart.rows.map(row => {

                    const result =
                        window.FIT_BRANDS
                            .compareGarment(
                                row,
                                measurements
                            );

                    return `

                        <div class="entry">

                            <div>

                                <b>

                                    ${esc(row.size)}

                                </b>

                                <br>

                                商品腰圍約
                                ${row.waistFlat * 2} cm

                                <br>

                                商品臀圍約
                                ${row.hipFlat * 2} cm

                                ${result ? `

                                    <p class="muted">

                                        商品與裸身腰圍差：

                                        ${signed(
                                            result.waistDifference
                                        )} cm

                                        <br>

                                        商品與裸身臀圍差：

                                        ${signed(
                                            result.hipDifference
                                        )} cm

                                    </p>

                                ` : ''}

                            </div>

                        </div>

                    `;

                }).join('')}

                <small>

                    ${esc(chart.note || '')}

                </small>

            </div>

        `;

    }


    function signed(value) {

        return value > 0
            ? '+' + fmt(value)
            : String(fmt(value));

    }


    /* =====================================
       10. 自訂商品平量尺寸比對
    ===================================== */

    function mountProductComparison() {

        if (get('productComparisonCard')) {

            return;

        }

        const section =
            document.createElement('section');

        section.id =
            'productComparisonCard';

        section.className = 'card';

        section.innerHTML = `

            <h2>

                👖 網拍商品尺寸比較

            </h2>

            <p class="muted">

                PAZZO、QUEEN SHOP、MEIER.Q、
                NET 等品牌，經常需要查看個別
                商品的尺寸表。

                將官網的商品平量尺寸輸入這裡，
                就可以與自己的身體圍度比較。

            </p>


            <div class="formgrid">

                <label>

                    品牌

                    <select id="compareBrand">

                        ${window.FIT_BRANDS.brands.map(
                            brand => `

                            <option
                                value="${esc(brand.id)}">

                                ${esc(brand.name)}

                            </option>

                        `).join('')}

                    </select>

                </label>

                <label>

                    商品名稱

                    <input
                        id="compareProduct"
                        type="text"
                        maxlength="150"
                        placeholder="例如：高腰直筒牛仔褲">

                </label>

                <label>

                    商品尺寸

                    <input
                        id="compareSize"
                        type="text"
                        maxlength="30"
                        placeholder="例如：M 或 27">

                </label>

                <label>

                    商品平量腰寬 cm

                    <input
                        id="compareWaist"
                        type="number"
                        min="0"
                        step="any"
                        placeholder="例如：36">

                </label>

                <label>

                    商品平量臀寬 cm

                    <input
                        id="compareHip"
                        type="number"
                        min="0"
                        step="any"
                        placeholder="例如：48">

                </label>

            </div>


            <div class="actions">

                <button
                    type="button"
                    id="compareProductButton">

                    🎀 比對商品尺寸

                </button>

            </div>

            <div id="productCompareResult"></div>


            <p class="muted">

                請確認輸入的是衣服平放後的寬度，
                而不是完整一圈的圍度。

                商品平量寬度 × 2，
                才能與身體圍度比較。

            </p>

        `;

        get('clothingCard').after(section);

        get('compareProductButton').onclick =
            compareProduct;

    }


    function compareProduct() {

        const measurements =
            getMeasurements();

        const container =
            get('productCompareResult');

        const brand =
            window.FIT_BRANDS.brands.find(

                item => item.id ===
                    get('compareBrand').value

            );

        const product =
            get('compareProduct').value.trim();

        const size =
            get('compareSize').value.trim();

        const waistFlat =
            Number(get('compareWaist').value);

        const hipFlat =
            Number(get('compareHip').value);

        if (

            !size ||

            !Number.isFinite(waistFlat) ||

            !Number.isFinite(hipFlat) ||

            waistFlat <= 0 ||

            hipFlat <= 0

        ) {

            container.textContent =

                '請填寫商品尺寸及有效的平量腰寬、臀寬。';

            return;

        }

        const result =
            window.FIT_BRANDS.compareGarment(

                {

                    size,

                    waistFlat,

                    hipFlat

                },

                measurements

            );

        if (!result) {

            container.textContent =

                '請先完成自己的腰圍及臀圍紀錄。';

            return;

        }

        container.innerHTML = `

            <div style="
                background: #FCE4EC;
                border-radius: 20px;
                padding: 20px;
                margin-top: 18px;
            ">

                <h3>

                    ${esc(brand?.name || '')}

                    ${esc(product)}

                    ｜ ${esc(size)}

                </h3>

                <div class="tablewrap">

                    <table>

                        <thead>

                            <tr>

                                <th>項目</th>

                                <th>裸身尺寸</th>

                                <th>商品尺寸</th>

                                <th>差異</th>

                            </tr>

                        </thead>

                        <tbody>

                            <tr>

                                <td>腰圍</td>

                                <td>

                                    ${esc(
                                        measurements.waist
                                    )} cm

                                </td>

                                <td>

                                    ${fmt(
                                        result.garmentWaist
                                    )} cm

                                </td>

                                <td>

                                    ${signed(
                                        result.waistDifference
                                    )} cm

                                </td>

                            </tr>

                            <tr>

                                <td>臀圍</td>

                                <td>

                                    ${esc(
                                        measurements.hip
                                    )} cm

                                </td>

                                <td>

                                    ${fmt(
                                        result.garmentHip
                                    )} cm

                                </td>

                                <td>

                                    ${signed(
                                        result.hipDifference
                                    )} cm

                                </td>

                            </tr>

                        </tbody>

                    </table>

                </div>

                <p>

                    正數表示商品圍度大於裸身圍度，
                    負數表示商品圍度較小。

                    是否適穿仍需要考慮彈性、
                    腰線、活動空間及布料。

                </p>

                <small>

                    尺寸差異是服裝選購資訊，
                    不是身體需要改變的數值。

                </small>

            </div>

        `;

    }


    /* =====================================
       11. 儲存個人身體尺寸
    ===================================== */

    async function saveMeasurements() {

        if (busy || !cloudUser) return;

        const button =
            get('saveClothingMeasurements');

        const status =
            get('clothingStatus');

        const updates = {};

        for (
            const [key, label]
            of measurementFields
        ) {

            const raw =
                get('clothing_' + key)
                    .value.trim();

            if (raw === '') continue;

            const value = Number(raw);

            if (

                !Number.isFinite(value) ||

                value <= 0

            ) {

                status.textContent =

                    '請確認' + label + '的數值。';

                return;

            }

            updates[key] = value;

        }

        if (!Object.keys(updates).length) {

            status.textContent =

                '請至少輸入一項身體尺寸。';

            return;

        }

        const owner = cloudUser.id;

        busy = true;

        button.disabled = true;

        button.textContent =

            '正在儲存…';

        const existing = db.body.find(

            item => item.date === date

        );

        if (existing) {

            Object.assign(
                existing,
                updates
            );

        } else {

            db.body.push({

                id: id(),

                date,

                ...updates

            });

        }

        try {

            await save();

            if (cloudUser?.id !== owner) {

                return;

            }

            render();

            mountClothing();

            if (get('clothingStatus')) {

                get('clothingStatus')
                    .textContent =

                    '♡ 身體尺寸已成功儲存';

            }

        } catch (error) {

            if (cloudUser?.id === owner) {

                status.textContent =

                    '雲端儲存失敗，' +

                    '請使用頁面上方的重試儲存。';

            }

        } finally {

            busy = false;

            button.disabled = false;

            button.textContent =

                '♡ 儲存身體尺寸';

        }

    }


    /* =====================================
       12. 自動整合至原本服裝尺寸頁面
    ===================================== */

    const view = get('view');

    if (view) {

        const observer =
            new MutationObserver(() => {

                mountClothing();

            });

        observer.observe(view, {

            childList: true

        });

        mountClothing();

    }

    console.log(

        'FitLife Clothing Module Loaded'

    );

})();
