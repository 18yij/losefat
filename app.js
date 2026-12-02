
'use strict';

/* =========================================
   小日子 FitLife V4.0
   米色 × 寶寶粉色 × 會員雲端同步
   完整核心程式
========================================= */


/* =========================================
   01. 共用工具
========================================= */

const $ = s => document.querySelector(s);

const esc = s => String(s ?? '').replace(
    /[&<>"']/g,
    c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c])
);

const today = () => new Date(
    Date.now() -
    new Date().getTimezoneOffset() * 60000
).toISOString().slice(0, 10);

const id = () =>
    globalThis.crypto?.randomUUID?.() ||
    Date.now() + '-' + Math.random();

const fmt = n =>
    Math.round(Number(n) * 10) / 10;

const num = v =>
    v !== '' &&
    v !== null &&
    Number.isFinite(Number(v))
        ? Number(v)
        : null;

const val = name =>
    document.getElementById(name)?.value ?? '';

const positive = x =>
    x !== null &&
    Number.isFinite(x) &&
    x > 0;

function invalid(message) {
    alert(message);
    return false;
}


/* =========================================
   02. 初始食物資料庫
========================================= */

const seed = [

    ['白飯（熟）', 130],
    ['雞胸肉（熟）', 165],
    ['雞蛋', 155],
    ['花椰菜', 35],
    ['玉米粒', 96],
    ['芝麻醬', 500],
    ['食用油', 900],
    ['吐司', 265],
    ['起司', 350],
    ['美乃滋', 680],
    ['雞腿肉（熟）', 209],
    ['高麗菜', 25],
    ['豆腐', 80],
    ['地瓜', 90],
    ['香蕉', 89],
    ['鮮奶', 63],
    ['無糖豆漿', 33],
    ['珍珠', 160],
    ['砂糖', 400],
    ['紅茶（無糖）', 1],
    ['麵條（熟）', 138],
    ['豬肉（熟）', 240],
    ['生菜', 15],
    ['鮭魚（熟）', 206],
    ['蘋果', 52],
    ['燕麥乾片', 380],
    ['番茄', 18],
    ['醬油', 53],
    ['原味優格', 63],
    ['馬鈴薯（熟）', 87],
    ['酪梨', 160],
    ['草莓', 32],
    ['藍莓', 57],
    ['橘子', 47],
    ['葡萄', 69],
    ['奇異果', 61],
    ['南瓜', 26],
    ['小黃瓜', 15],
    ['洋蔥', 40],
    ['胡蘿蔔', 41],
    ['香菇', 34],
    ['蝦仁（熟）', 99],
    ['牛肉（熟）', 250],
    ['培根（熟）', 540],
    ['火腿', 145],
    ['花生醬', 588],
    ['番茄醬', 112],
    ['蜂蜜', 304],
    ['奶油', 717],
    ['義大利麵（熟）', 158]

].map(([name, k], i) => ({

    id: 'f' + i,
    name,
    k,
    source: '示範估算，非官方驗證'

}));


/* =========================================
   03. 預設常用餐點
========================================= */

function createMeal(mealId, name, ingredients) {

    return {

        id: mealId,
        name,

        parts: ingredients.map(([i, g]) => ({
            food: 'f' + i,
            g
        }))

    };

}

const initial = {

    foods: seed,

    meals: [

        createMeal('m1', '雞胸健康餐盒', [

            [0, 150],
            [1, 120],
            [2, 50],
            [3, 80],
            [4, 40],
            [5, 20],
            [6, 5]

        ]),

        createMeal('m2', '早餐店起司蛋吐司', [

            [7, 60],
            [2, 50],
            [8, 20],
            [9, 10],
            [6, 5]

        ]),

        createMeal('m3', '雞腿便當', [

            [0, 180],
            [10, 130],
            [11, 80],
            [12, 50],
            [6, 10]

        ]),

        createMeal('m4', '珍珠鮮奶茶', [

            [15, 200],
            [17, 60],
            [18, 25],
            [19, 200]

        ]),

        createMeal('m5', '火腿蛋吐司', [

            [7, 60],
            [2, 50],
            [44, 30],
            [9, 10],
            [6, 5]

        ]),

        createMeal('m6', '鮭魚健康餐盒', [

            [0, 150],
            [23, 120],
            [3, 80],
            [13, 100],
            [6, 5]

        ]),

        createMeal('m7', '香蕉燕麥優格', [

            [14, 100],
            [25, 40],
            [28, 150],
            [47, 10]

        ]),

        createMeal('m8', '雞胸生菜沙拉', [

            [1, 120],
            [22, 100],
            [26, 50],
            [4, 40],
            [2, 50],
            [5, 20]

        ])

    ],

    food: [],
    body: [],
    exercise: [],
    steps: [],
    sleep: [],
    sizes: [],

    profile: {

        name: '',
        goal: '健康維持',
        metabolism: {}

    }

};


/* =========================================
   04. 系統狀態
========================================= */

let db = structuredClone(initial);

let cloudUser = null;

let saveQueue = Promise.resolve();

let page = 'home';

let date = today();

let parts = [];

let selectedMeal = '';

let sessionVersion = 0;


/* =========================================
   05. Supabase 雲端儲存
========================================= */

function syncStatus(message) {

    const element = $('#syncStatus');

    if (element) {

        element.textContent = message;

    }

}


function save() {

    if (!cloudUser || !window.fitClient) {

        return Promise.reject(
            new Error('尚未登入會員')
        );

    }

    const snapshot = structuredClone(db);

    const uid = cloudUser.id;

    const version = sessionVersion;

    syncStatus('正在儲存…');

    saveQueue = saveQueue

        .catch(() => {})

        .then(async () => {

            if (

                !cloudUser ||

                cloudUser.id !== uid ||

                sessionVersion !== version

            ) {

                throw new Error(
                    '會員登入狀態已變更'
                );

            }

            const { error } =
                await window.fitClient

                .from('fitlife_records')

                .upsert({

                    user_id: uid,

                    data: snapshot

                });

            if (error) {

                throw error;

            }

            if (

                cloudUser?.id === uid &&

                sessionVersion === version

            ) {

                syncStatus('♡ 已儲存至雲端');

            }

        })

        .catch(error => {

            if (

                cloudUser?.id === uid &&

                sessionVersion === version

            ) {

                syncStatus(
                    '儲存失敗，請按重試儲存'
                );

            }

            console.error(error);

            throw error;

        });

    saveQueue.catch(() => {});

    return saveQueue;

}


/* =========================================
   06. 會員登入後載入資料
========================================= */

window.fitOpen = async function(user) {

    const version = ++sessionVersion;

    const { data, error } =
        await window.fitClient

        .from('fitlife_records')

        .select('data')

        .eq('user_id', user.id)

        .maybeSingle();

    if (error) {

        throw error;

    }

    if (version !== sessionVersion) {

        return;

    }

    const defaults =
        structuredClone(initial);

    const saved = data?.data || {};

    db = {

        ...defaults,

        ...saved,

        profile: {

            ...defaults.profile,

            ...(saved.profile || {})

        }

    };

    const arrayKeys = [

        'foods',

        'meals',

        'food',

        'body',

        'exercise',

        'steps',

        'sleep',

        'sizes'

    ];

    arrayKeys.forEach(key => {

        if (!Array.isArray(db[key])) {

            db[key] = defaults[key];

        }

    });

    if (!db.foods.length) {

        db.foods = structuredClone(seed);

    }

    cloudUser = user;

    saveQueue = Promise.resolve();

    page = 'home';

    date = today();

    parts = [];

    selectedMeal = '';

    syncStatus('♡ 雲端資料已載入');

    render();

};


/* =========================================
   07. 會員登出
========================================= */

window.fitClose = function() {

    sessionVersion++;

    cloudUser = null;

    db = structuredClone(initial);

    parts = [];

    selectedMeal = '';

    page = 'home';

    date = today();

    if ($('#view')) {

        $('#view').innerHTML = '';

    }

    syncStatus('');

};


window.fitFlush = function() {

    return saveQueue;

};


window.fitRetry = function() {

    return save();

};


/* =========================================
   08. 導覽頁面
========================================= */

const pages = {

    home: '🏡 首頁',

    food: '🍓 飲食紀錄',

    library: '📚 食物資料庫',

    body: '🌷 身體紀錄',

    activity: '👟 運動與步數',

    sleep: '🌙 睡眠紀錄',

    size: '🎀 服裝尺寸',

    trend: '📈 歷史趨勢',

    settings: '⚙️ 個人設定'

};


/* =========================================
   09. 身體測量欄位
========================================= */

const fields = [

    ['height', '身高 cm'],

    ['weight', '體重 kg'],

    ['shoulder', '肩寬 cm'],

    ['chest', '胸圍 cm'],

    ['underbust', '下胸圍 cm'],

    ['arm', '上臂圍 cm'],

    ['waist', '腰圍 cm'],

    ['lowWaist', '下腰圍 cm'],

    ['hip', '臀圍 cm'],

    ['thigh', '大腿圍 cm'],

    ['calf', '小腿圍 cm'],

    ['ankle', '腳踝圍 cm'],

    ['inseam', '腿內長 cm'],

    ['footLength', '腳長 cm'],

    ['footWidth', '腳寬 cm'],

    ['fat', '體脂率 %']

];


/* =========================================
   10. 運動種類及 MET 參考值
========================================= */

const activities = [

    ['散步', 3],

    ['快走', 4.8],

    ['慢跑', 7],

    ['自行車', 6],

    ['重量訓練', 3.5],

    ['瑜珈', 2.5],

    ['游泳', 6],

    ['跳舞', 5],

    ['皮拉提斯', 3],

    ['羽球', 5.5],

    ['登山健行', 6]

];


/* =========================================
   11. 共用計算功能
========================================= */

const foodBy = i =>

    db.foods.find(f => f.id === i);


const calc = p =>

    fmt(

        (foodBy(p.food)?.k || 0) *

        Number(p.g || 0) / 100

    );


const sum = (array, key) =>

    array.reduce(

        (total, item) =>

            total + Number(item[key] || 0),

        0

    );


const daily = key =>

    (db[key] || []).filter(

        x => x.date === date

    );


const latest = key =>

    [...(db[key] || [])]

        .filter(x => x.date <= date)

        .sort((a, b) =>

            b.date.localeCompare(a.date)

        )[0];


function latestBody() {

    const result = {};

    const records = [...db.body]

        .filter(x => x.date <= date)

        .sort((a, b) =>

            a.date.localeCompare(b.date)

        );

    records.forEach(record => {

        fields.forEach(([key]) => {

            if (

                record[key] !== null &&

                record[key] !== undefined &&

                record[key] !== ''

            ) {

                result[key] = record[key];

            }

        });

    });

    return result;

}


/* =========================================
   12. 共用介面元件
========================================= */

function formField(

    key,

    label,

    value = '',

    type = 'number',

    extra = ''

) {

    return `

        <label>

            ${esc(label)}

            <input

                id="${key}"

                type="${type}"

                value="${esc(value)}"

                ${type === 'number'

                    ? 'min="0" step="any"'

                    : ''}

                ${extra}>

        </label>

    `;

}


function card(title, content) {

    return `

        <section class="card">

            <h2>${title}</h2>

            ${content}

        </section>

    `;

}


function remove(key, recordId) {

    if (!cloudUser) return;

    const allowed = [

        'food',

        'body',

        'exercise',

        'steps',

        'sleep',

        'sizes',

        'meals'

    ];

    if (!allowed.includes(key)) return;

    if (!confirm('確定刪除這筆紀錄嗎？')) {

        return;

    }

    db[key] = db[key].filter(

        x => x.id !== recordId

    );

    save();

    render();

}


function add(key, object) {

    if (!cloudUser) return;

    db[key].push({

        id: id(),

        date,

        ...object

    });

    save();

    render();

}


function rows(key, array, format) {

    if (!array.length) {

        return `

            <p class="muted">

                🎀 目前還沒有紀錄喔！

            </p>

        `;

    }

    return array.map(x => `

        <div class="entry">

            <div>

                ${format(x)}

            </div>

            <button

                type="button"

                class="danger"

                data-del="${key}"

                data-id="${esc(x.id)}">

                刪除

            </button>

        </div>

    `).join('');

}


/* =========================================
   13. 原創卡通兔兔
========================================= */

function mascot() {

    return `

        <svg

            class="mascot"

            viewBox="0 0 220 200"

            role="img"

            aria-label="抱著粉色愛心的奶油兔兔">

            <ellipse

                cx="110" cy="184"

                rx="85" ry="10"

                fill="#EED4D5"/>

            <ellipse

                cx="75" cy="43"

                rx="18" ry="37"

                transform="rotate(-15 75 43)"

                fill="#FFF8EC"

                stroke="#B9978D"

                stroke-width="3"/>

            <ellipse

                cx="75" cy="43"

                rx="9" ry="26"

                transform="rotate(-15 75 43)"

                fill="#F5C5D5"/>

            <ellipse

                cx="125" cy="40"

                rx="18" ry="37"

                transform="rotate(13 125 40)"

                fill="#FFF8EC"

                stroke="#B9978D"

                stroke-width="3"/>

            <ellipse

                cx="125" cy="40"

                rx="9" ry="26"

                transform="rotate(13 125 40)"

                fill="#F5C5D5"/>

            <ellipse

                cx="100" cy="145"

                rx="44" ry="38"

                fill="#FFF8EC"

                stroke="#B9978D"

                stroke-width="3"/>

            <ellipse

                cx="100" cy="100"

                rx="59" ry="45"

                fill="#FFF8EC"

                stroke="#B9978D"

                stroke-width="3"/>

            <circle

                cx="81" cy="97"

                r="4"

                fill="#68544F"/>

            <circle

                cx="119" cy="97"

                r="4"

                fill="#68544F"/>

            <ellipse

                cx="62" cy="111"

                rx="11" ry="6"

                fill="#F5BACA"/>

            <ellipse

                cx="138" cy="111"

                rx="11" ry="6"

                fill="#F5BACA"/>

            <ellipse

                cx="100" cy="105"

                rx="4" ry="3"

                fill="#B98986"/>

            <path

                d="M100 108 Q94 117 89 110
                   M100 108 Q106 117 111 110"

                fill="none"

                stroke="#94716A"

                stroke-width="2"

                stroke-linecap="round"/>

            <path

                d="M100 173
                   C88 160 62 147 67 133
                   C72 119 89 123 100 136
                   C111 123 128 119 133 133
                   C138 147 112 160 100 173Z"

                fill="#F4B8CC"

                stroke="#D99BB1"

                stroke-width="2"/>

            <ellipse

                cx="69" cy="145"

                rx="10" ry="13"

                fill="#FFF8EC"

                stroke="#B9978D"

                stroke-width="2"/>

            <ellipse

                cx="131" cy="145"

                rx="10" ry="13"

                fill="#FFF8EC"

                stroke="#B9978D"

                stroke-width="2"/>

            <path

                d="M184 62
                   C173 50 162 60 184 78
                   C206 60 195 50 184 62Z"

                fill="#E9A8BF"/>

            <path

                d="M30 70
                   C22 61 14 69 30 82
                   C46 69 38 61 30 70Z"

                fill="#F5C5D5"/>

            <path

                d="M183 100 L187 110
                   L197 114 L187 118
                   L183 128 L179 118
                   L169 114 L179 110Z"

                fill="#F5D8AA"/>

        </svg>

    `;

}


/* =========================================
   14. 首頁 Dashboard
========================================= */

function home() {

    const lastSleep = latest('sleep');

    const cards = [

        [

            '🍓 當日飲食',

            fmt(sum(daily('food'), 'kcal')) +

                ' kcal',

            'food'

        ],

        [

            '👟 當日步數',

            sum(daily('steps'), 'count')

                .toLocaleString() + ' 步',

            'activity'

        ],

        [

            '🧸 運動期間消耗',

            Math.round(

                sum(daily('exercise'), 'kcal')

            ) + ' kcal',

            'activity'

        ],

        [

            '🌙 最近睡眠',

            lastSleep

                ? fmt(lastSleep.hours) + ' 小時'

                : '尚未紀錄',

            'sleep'

        ]

    ];

    return `

        <section class="hero">

            <div>

                <span class="pill">

                    HELLO,

                    ${esc(

                        db.profile.name ||

                        '今天的你'

                    )} ♡

                </span>

                <h2>

                    今天也要好好照顧自己！

                </h2>

                <p>

                    吃得舒服、動得開心、

                    好好休息。

                </p>

                <small>

                    MY LITTLE WELLNESS JOURNAL

                </small>

            </div>

            ${mascot()}

        </section>

        <div class="grid">

            ${cards.map(

                ([title, value, target]) => `

                    <section class="card">

                        <div>${title}</div>

                        <div class="metric">

                            ${value}

                        </div>

                        <button

                            class="secondary"

                            data-page="${target}">

                            查看紀錄

                        </button>

                    </section>

                `

            ).join('')}

        </div>

        ${card(

            '🍰 當日飲食日記',

            rows(

                'food',

                daily('food'),

                x => `

                    <b>${esc(x.name)}</b>

                    <br>

                    <small>

                        ${esc(x.meal)}

                        · ${fmt(x.kcal)} kcal

                    </small>

                `

            )

        )}

        ${card(

            '🌷 小日子的提醒',

            `

                <p>

                    熱量只是營養資訊的一部分。

                    規律吃飯、均衡飲食、

                    適量活動及充分睡眠同樣重要。

                </p>

                <p>

                    不需要用運動抵銷食物，

                    每天照顧自己就是很棒的進步。

                </p>

            `

        )}

    `;

}


/* =========================================
   15. 飲食紀錄
========================================= */

function foodOptions(selected = '') {

    return db.foods.map(f => `

        <option

            value="${esc(f.id)}"

            ${f.id === selected

                ? 'selected'

                : ''}>

            ${esc(f.name)}

            · ${esc(f.k)} kcal/100g

        </option>

    `).join('');

}


function foodPage() {

    return card(

        '🍓 客製化餐點熱量',

        `

            <label>

                選擇餐點

                <select id="mealSelect">

                    <option value="">

                        自訂餐點

                    </option>

                    ${db.meals.map(m => `

                        <option

                            value="${esc(m.id)}"

                            ${m.id === selectedMeal

                                ? 'selected'

                                : ''}>

                            ${esc(m.name)}

                        </option>

                    `).join('')}

                </select>

            </label>

            <div id="parts"></div>

            <div class="actions">

                <button

                    id="partAdd"

                    class="secondary">

                    ＋ 加入食材

                </button>

            </div>

            <div

                class="total"

                id="foodTotal">

            </div>

            <div class="formgrid">

                ${formField(

                    'mealName',

                    '餐點名稱',

                    db.meals.find(

                        m => m.id === selectedMeal

                    )?.name || '',

                    'text'

                )}

                <label>

                    餐別

                    <select id="mealType">

                        <option>早餐</option>

                        <option>午餐</option>

                        <option>晚餐</option>

                        <option>點心</option>

                        <option>飲料</option>

                    </select>

                </label>

            </div>

            <div class="actions">

                <button id="logMeal">

                    儲存飲食紀錄

                </button>

                <button

                    id="saveMeal"

                    class="secondary">

                    另存為常用餐點

                </button>

            </div>

            <p class="muted">

                可以取消勾選不吃的配料，

                例如美乃滋、起司或醬料。

                系統會重新計算估計熱量。

                外食份量及烹調用油可能不同。

            </p>

        `

    ) + card(

        '🍴 當日飲食紀錄',

        rows(

            'food',

            daily('food'),

            x => `

                <b>${esc(x.name)}</b>

                · ${fmt(x.kcal)} kcal

                <br>

                <small>

                    ${esc(x.meal)}

                    ${x.source

                        ? '｜' + esc(x.source)

                        : ''}

                </small>

                ${(x.parts || []).length

                    ? `

                        <p class="muted">

                            ${(x.parts || [])

                                .map(p =>

                                    esc(p.name) +

                                    ' ' +

                                    esc(p.g ?? '') +

                                    'g'

                                ).join('、')}

                        </p>

                    `

                    : ''}

                ${x.note

                    ? `

                        <small>

                            備註：${esc(x.note)}

                        </small>

                    `

                    : ''}

            `

        )

    );

}


/* =========================================
   16. 食材選擇與即時計算
========================================= */

function drawParts() {

    const element = $('#parts');

    if (!element) return;

    element.innerHTML = parts.map(

        (p, i) => `

            <div class="ingredient">

                <label>

                    <input

                        type="checkbox"

                        data-check="${i}"

                        ${p.on ? 'checked' : ''}>

                    包含

                    <select

                        aria-label="食材"

                        data-food="${i}">

                        ${foodOptions(p.food)}

                    </select>

                </label>

                <label>

                    克數

                    <input

                        type="number"

                        min="0"

                        step="any"

                        data-grams="${i}"

                        value="${esc(p.g)}">

                </label>

                <div>

                    <small id="p${i}">

                        ${p.on ? calc(p) : 0}

                        kcal

                    </small>

                    <br>

                    <button

                        class="danger"

                        data-partdel="${i}">

                        移除

                    </button>

                </div>

            </div>

        `

    ).join('');

    updateTotal();

}


function updateTotal() {

    parts.forEach((p, i) => {

        const label = $('#p' + i);

        if (label) {

            label.textContent =

                (p.on ? calc(p) : 0) +

                ' kcal';

        }

    });

    const total = fmt(

        parts

            .filter(p => p.on)

            .reduce(

                (total, p) =>

                    total + calc(p),

                0

            )

    );

    if ($('#foodTotal')) {

        $('#foodTotal').textContent =

            '🍓 估計餐點熱量：' +

            total +

            ' kcal';

    }

}


/* =========================================
   17. 食物資料庫
========================================= */

function library() {

    return card(

        '🍎 新增食材',

        `

            <div class="formgrid">

                ${formField(

                    'fname',

                    '食材名稱',

                    '',

                    'text'

                )}

                ${formField(

                    'fk',

                    '每 100g 大卡'

                )}

                ${formField(

                    'fsource',

                    '資料來源',

                    '',

                    'text'

                )}

            </div>

            <div class="actions">

                <button id="addFood">

                    ＋ 新增食材

                </button>

            </div>

            <p class="muted">

                可以根據食品包裝、

                餐廳官方營養資訊或政府資料新增。

                初始資料僅供估算。

            </p>

            <a

                href="https://data.gov.tw/dataset/8543"

                target="_blank"

                rel="noopener noreferrer">

                食藥署食品營養成分資料集 ↗

            </a>

        `

    ) + card(

        '📖 食材清單',

        `

            <input

                id="searchFood"

                placeholder="搜尋食物，例如雞胸肉…">

            <div id="foodList"></div>

        `

    ) + card(

        '🍱 常用餐點',

        rows(

            'meals',

            db.meals,

            m => `

                <b>${esc(m.name)}</b>

                <br>

                <small>

                    ${fmt(

                        (m.parts || []).reduce(

                            (total, p) =>

                                total + calc(p),

                            0

                        )

                    )} kcal（預設份量）

                </small>

            `

        )

    );

}


function listFoods(query = '') {

    if (!$('#foodList')) return;

    const filtered = db.foods.filter(

        f => String(f.name)

            .toLowerCase()

            .includes(query.toLowerCase())

    );

    $('#foodList').innerHTML = `

        <p class="muted">

            共 ${filtered.length} 項食材

        </p>

        <div class="tablewrap">

            <table>

                <thead>

                    <tr>

                        <th>名稱</th>

                        <th>每100g熱量</th>

                        <th>資料來源</th>

                    </tr>

                </thead>

                <tbody>

                    ${filtered.map(f => `

                        <tr>

                            <td>

                                ${esc(f.name)}

                            </td>

                            <td>

                                ${esc(f.k)} kcal

                            </td>

                            <td>

                                ${esc(f.source)}

                            </td>

                        </tr>

                    `).join('')}

                </tbody>

            </table>

        </div>

    `;

}


/* =========================================
   18. 身體紀錄
========================================= */

function body() {

    const r = latestBody();

    return card(

        '🌷 我的身體紀錄',

        `

            <p class="muted">

                依需要記錄身體數據。

                服裝測量資料主要用於選購衣服。

                不同身形沒有統一的理想圍度。

            </p>

            <div class="formgrid">

                ${fields.map(

                    ([key, label]) =>

                        formField(

                            key,

                            label,

                            r[key] ?? ''

                        )

                ).join('')}

            </div>

            <div class="actions">

                <button id="saveBody">

                    ♡ 儲存身體紀錄

                </button>

            </div>

        `

    ) + card(

        '📖 歷史身體紀錄',

        rows(

            'body',

            [...db.body].sort(

                (a, b) =>

                    b.date.localeCompare(a.date)

            ),

            x => `

                <b>${esc(x.date)}</b>

                <br>

                <small>

                    ${fields

                        .filter(

                            ([key]) =>

                                x[key] != null

                        )

                        .map(

                            ([key, label]) =>

                                esc(label) +

                                '：' +

                                esc(x[key])

                        )

                        .join('｜')}

                </small>

            `

        )

    );

}


/* =========================================
   19. 運動及步數
========================================= */

function activity() {

    const currentBody = latestBody();

    const currentSteps =

        daily('steps')[0] || {};

    return card(

        '👟 運動紀錄',

        `

            <div class="formgrid">

                <label>

                    運動種類

                    <select id="act">

                        ${activities.map(

                            ([name, met]) => `

                                <option

                                    value="${met}">

                                    ${esc(name)}

                                </option>

                            `

                        ).join('')}

                    </select>

                </label>

                ${formField(

                    'minutes',

                    '運動分鐘',

                    30

                )}

                ${formField(

                    'aw',

                    '體重 kg（估算用）',

                    currentBody.weight || ''

                )}

            </div>

            <div class="actions">

                <button id="saveAct">

                    儲存運動紀錄

                </button>

            </div>

            <p class="muted">

                MET × 體重 × 小時，

                為運動期間總消耗的粗略估算，

                包含靜息代謝。

            </p>

        `

    ) + card(

        '🌷 當日步數',

        `

            <div class="formgrid">

                ${formField(

                    'stepCount',

                    '步數',

                    currentSteps.count ?? ''

                )}

                ${formField(

                    'stepDistance',

                    '距離 km（選填）',

                    currentSteps.distance ?? ''

                )}

                ${formField(

                    'stepWeight',

                    '體重 kg（選填）',

                    currentBody.weight || ''

                )}

            </div>

            <div class="actions">

                <button id="saveSteps">

                    儲存步數

                </button>

            </div>

            <p class="muted">

                步行能量消耗為粗估。

                不直接與運動紀錄加總，

                避免重複計算。

            </p>

            ${rows(

                'steps',

                daily('steps'),

                x => `

                    <b>

                        ${esc(x.count)} 步

                    </b>

                    ${x.kcal != null

                        ? `

                            <br>

                            <small>

                                約 ${esc(x.kcal)}

                                kcal 活動消耗

                            </small>

                        `

                        : ''}

                `

            )}

        `

    ) + card(

        '🧸 運動紀錄',

        rows(

            'exercise',

            daily('exercise'),

            x => `

                <b>${esc(x.name)}</b>

                · ${esc(x.minutes)} 分鐘

                <br>

                <small>

                    約 ${esc(x.kcal)}

                    kcal（運動期間總消耗）

                </small>

            `

        )

    );

}


/* =========================================
   20. 睡眠紀錄
========================================= */

function sleepAdvice(hours) {

    if (hours < 7) {

        return '睡眠時間可能不足，記得留意白天精神與休息需求。';

    }

    if (hours <= 9) {

        return '睡眠時間符合多數成人的參考範圍。';

    }

    return '睡眠時間較長，可以搭配睡眠品質及白天精神評估。';

}


function sleep() {

    const record = daily('sleep')[0] || {};

    return card(

        '🌙 昨晚睡得好嗎？',

        `

            <div class="formgrid">

                ${formField(

                    'bed',

                    '入睡時間',

                    record.bed || '23:00',

                    'time'

                )}

                ${formField(

                    'wake',

                    '起床時間',

                    record.wake || '07:00',

                    'time'

                )}

                ${formField(

                    'awake',

                    '夜間清醒分鐘',

                    record.awake ?? 0

                )}

                <label>

                    睡眠品質

                    <select id="quality">

                        ${['良好', '普通', '不佳']

                            .map(q => `

                                <option

                                    ${record.quality === q

                                        ? 'selected'

                                        : ''}>

                                    ${q}

                                </option>

                            `).join('')}

                    </select>

                </label>

            </div>

            <div class="actions">

                <button id="saveSleep">

                    ♡ 儲存睡眠紀錄

                </button>

            </div>

            <p class="muted">

                日期以起床日為準。

                成人通常可參考每日7–9小時睡眠。

            </p>

        `

    ) + card(

        '🌙 當日睡眠紀錄',

        rows(

            'sleep',

            daily('sleep'),

            x => `

                <b>

                    ${esc(x.bed)}

                    –

                    ${esc(x.wake)}

                </b>

                <div class="metric">

                    ${fmt(x.hours)} 小時

                </div>

                <p>

                    ${sleepAdvice(x.hours)}

                </p>

                <small>

                    品質：${esc(x.quality)}

                </small>

            `

        )

    );

}


/* =========================================
   21. 服裝尺寸
   保留原有自訂品牌尺寸功能
========================================= */

function sizes() {

    const r = latestBody();

    return card(

        '🎀 找到適合自己的衣服',

        `

            <p>

                根據品牌的裸身尺寸表，

                比較適合自己的服裝尺碼。

                不同商品可能有不同版型。

            </p>

            <div class="formgrid">

                ${formField(

                    'sw',

                    '腰圍 cm',

                    r.waist ?? ''

                )}

                ${formField(

                    'sh',

                    '臀圍 cm',

                    r.hip ?? ''

                )}

            </div>

            <div class="actions">

                <button id="matchSize">

                    比對自訂品牌尺寸

                </button>

            </div>

            <div id="matchResult"></div>

        `

    ) + card(

        '👗 新增自訂品牌尺寸',

        `

            <div class="formgrid">

                ${formField(

                    'brand',

                    '品牌／商品',

                    '',

                    'text'

                )}

                ${formField(

                    'sizeLabel',

                    '尺寸名稱',

                    '',

                    'text'

                )}

                ${formField(

                    'wmin',

                    '腰圍下限 cm'

                )}

                ${formField(

                    'wmax',

                    '腰圍上限 cm'

                )}

                ${formField(

                    'hmin',

                    '臀圍下限 cm'

                )}

                ${formField(

                    'hmax',

                    '臀圍上限 cm'

                )}

                ${formField(

                    'sizeSource',

                    '官方來源網址或說明',

                    '',

                    'text'

                )}

            </div>

            <div class="actions">

                <button id="addSize">

                    新增尺寸資料

                </button>

            </div>

            ${rows(

                'sizes',

                db.sizes,

                x => `

                    <b>

                        ${esc(x.brand)}

                        ${esc(x.label)}

                    </b>

                    <br>

                    <small>

                        腰圍：

                        ${esc(x.wmin)}

                        –

                        ${esc(x.wmax)} cm

                        <br>

                        臀圍：

                        ${esc(x.hmin)}

                        –

                        ${esc(x.hmax)} cm

                        <br>

                        來源：${esc(x.source)}

                    </small>

                `

            )}

        `

    );

}


/* =========================================
   22. 歷史趨勢
========================================= */

function trend() {

    return card(

        '📈 最近七日生活紀錄',

        `

            <label>

                查看項目

                <select id="trendType">

                    <option value="steps">

                        步數

                    </option>

                    <option value="sleep">

                        睡眠小時

                    </option>

                    <option value="food">

                        飲食熱量

                    </option>

                    <option value="exercise">

                        運動分鐘

                    </option>

                    <option value="weight">

                        體重紀錄

                    </option>

                </select>

            </label>

            <div id="trendGraph"></div>

        `

    ) + card(

        '🌷 身體數據歷史',

        `

            <div class="tablewrap">

                <table>

                    <thead>

                        <tr>

                            <th>日期</th>

                            ${fields.map(

                                ([key, label]) =>

                                    `<th>${esc(label)}</th>`

                            ).join('')}

                        </tr>

                    </thead>

                    <tbody>

                        ${[...db.body]

                            .sort(

                                (a, b) =>

                                    b.date.localeCompare(a.date)

                            )

                            .map(x => `

                                <tr>

                                    <td>

                                        ${esc(x.date)}

                                    </td>

                                    ${fields.map(

                                        ([key]) => `

                                            <td>

                                                ${esc(

                                                    x[key] ?? '—'

                                                )}

                                            </td>

                                        `

                                    ).join('')}

                                </tr>

                            `).join('')}

                    </tbody>

                </table>

            </div>

        `

    );

}


function graph() {

    if (!$('#trendGraph')) return;

    const type = val('trendType');

    const key = {

        steps: 'count',

        sleep: 'hours',

        food: 'kcal',

        exercise: 'minutes',

        weight: 'weight'

    }[type];

    const source =

        type === 'weight'

            ? 'body'

            : type;

    const records = Array.from(

        { length: 7 },

        (_, i) => {

            const d = new Date(

                date + 'T12:00:00'

            );

            d.setDate(

                d.getDate() - 6 + i

            );

            const day = new Date(

                d.getTime() -

                d.getTimezoneOffset() * 60000

            ).toISOString().slice(0, 10);

            const list = (db[source] || [])

                .filter(

                    x =>

                        x.date === day &&

                        x[key] != null

                );

            let value = null;

            if (list.length) {

                value = type === 'weight'

                    ? fmt(list[list.length - 1].weight)

                    : fmt(sum(list, key));

            }

            return {

                day,

                value

            };

        }

    );

    const max = Math.max(

        1,

        ...records.map(

            x => x.value || 0

        )

    );

    $('#trendGraph').innerHTML = `

        <div class="chart">

            ${records.map(x => `

                <div class="barcol">

                    ${x.value ?? '—'}

                    <div

                        class="bar"

                        style="

                            height:

                            ${(x.value || 0) / max * 105}px;

                        ">

                    </div>

                    ${x.day.slice(5)}

                </div>

            `).join('')}

        </div>

        <small>

            — 代表當天未紀錄，

            不代表數值為零。

        </small>

    `;

}


/* =========================================
   23. 個人設定
========================================= */

function settings() {

    return card(

        '⚙️ 個人設定',

        `

            ${formField(

                'nickname',

                '暱稱',

                db.profile.name || '',

                'text'

            )}

            <label>

                健康目標

                <select id="goal">

                    ${[

                        '健康維持',

                        '肌力與線條',

                        '體能提升',

                        '姿勢與穿搭舒適'

                    ].map(g => `

                        <option

                            ${g === db.profile.goal

                                ? 'selected'

                                : ''}>

                            ${g}

                        </option>

                    `).join('')}

                </select>

            </label>

            <p class="muted">

                設定個人健康目標，

                不會自動產生限制性飲食計畫。

            </p>

            <button id="saveProfile">

                ♡ 儲存個人設定

            </button>

        `

    ) + card(

        '☁️ 會員與雲端資料',

        `

            <p>

                目前登入帳號：

                <b>

                    ${esc(

                        cloudUser?.email || ''

                    )}

                </b>

            </p>

            <p class="muted">

                個人資料儲存至 Supabase。

                請使用自己的帳號登入。

            </p>

            <div class="actions">

                <button

                    id="export"

                    class="secondary">

                    匯出 JSON 備份

                </button>

            </div>

        `

    ) + card(

        '資料管理',

        `

            <p class="muted">

                清除資料會重設目前帳號的紀錄，

                包含自訂食物及餐點。

                建議先匯出備份。

            </p>

            <button

                id="reset"

                class="danger">

                清除個人紀錄

            </button>

        `

    );

}


/* =========================================
   24. 頁面渲染
========================================= */

function render() {

    if (!cloudUser) return;

    const nav = $('#nav');

    const heading = $('#heading');

    const view = $('#view');

    const dateInput = $('#date');

    if (!nav || !heading || !view) {

        return;

    }

    nav.innerHTML = Object.entries(

        pages

    ).map(([key, label]) => `

        <button

            type="button"

            data-page="${key}"

            class="${page === key

                ? 'active'

                : ''}">

            ${label}

        </button>

    `).join('');

    heading.textContent =

        page === 'home'

            ? '今天的小日子 ♡'

            : pages[page] || '小日子 FitLife';

    if (dateInput) {

        dateInput.value = date;

    }

    const renderers = {

        home,

        food: foodPage,

        library,

        body,

        activity,

        sleep,

        size: sizes,

        trend,

        settings

    };

    view.innerHTML =

        (renderers[page] || home)();

    if (page === 'food') {

        if (!parts.length && db.foods.length) {

            parts = [

                {

                    food: db.foods[0].id,

                    g: 100,

                    on: true

                }

            ];

        }

        drawParts();

    }

    if (page === 'library') {

        listFoods();

    }

    if (page === 'trend') {

        graph();

    }

}


/* =========================================
   25. 日期選擇
========================================= */

$('#date')?.addEventListener(

    'change',

    event => {

        if (!cloudUser) return;

        date = event.target.value || today();

        render();

    }

);


/* =========================================
   26. 即時輸入事件
========================================= */

document.addEventListener(

    'input',

    event => {

        if (!cloudUser) return;

        const target = event.target;

        if (target.id === 'searchFood') {

            listFoods(target.value);

        }

        if (

            target.dataset.grams !== undefined

        ) {

            const index =

                Number(target.dataset.grams);

            if (!parts[index]) return;

            const grams = Number(target.value);

            parts[index].g =

                Number.isFinite(grams)

                    ? Math.max(0, grams)

                    : 0;

            updateTotal();

        }

    }

);


/* =========================================
   27. 選擇及勾選事件
========================================= */

document.addEventListener(

    'change',

    event => {

        if (!cloudUser) return;

        const target = event.target;

        if (target.id === 'mealSelect') {

            selectedMeal = target.value;

            const meal = db.meals.find(

                m => m.id === selectedMeal

            );

            const defaults = db.foods.length

                ? [

                    {

                        food: db.foods[0].id,

                        g: 100

                    }

                ]

                : [];

            parts = (

                meal?.parts || defaults

            ).map(p => ({

                ...p,

                on: true

            }));

            if ($('#mealName')) {

                $('#mealName').value =

                    meal?.name || '';

            }

            drawParts();

        }

        if (

            target.dataset.food !== undefined

        ) {

            const index =

                Number(target.dataset.food);

            if (parts[index]) {

                parts[index].food = target.value;

                updateTotal();

            }

        }

        if (

            target.dataset.check !== undefined

        ) {

            const index =

                Number(target.dataset.check);

            if (parts[index]) {

                parts[index].on = target.checked;

                updateTotal();

            }

        }

        if (target.id === 'trendType') {

            graph();

        }

    }

);


/* =========================================
   28. 按鈕操作
========================================= */

document.addEventListener(

    'click',

    event => {

        if (!cloudUser) return;

        const target =

            event.target.closest('button');

        if (!target) return;


/* -----------------------------------------
   切換頁面
----------------------------------------- */

        if (target.dataset.page) {

            const next = target.dataset.page;

            if (!pages[next]) return;

            page = next;

            render();

            return;

        }


/* -----------------------------------------
   刪除紀錄
----------------------------------------- */

        if (target.dataset.del) {

            remove(

                target.dataset.del,

                target.dataset.id

            );

            return;

        }


/* -----------------------------------------
   移除餐點食材
----------------------------------------- */

        if (

            target.dataset.partdel !== undefined

        ) {

            parts.splice(

                Number(target.dataset.partdel),

                1

            );

            drawParts();

            return;

        }


        switch (target.id) {


/* =========================================
   29. 加入食材
========================================= */

            case 'partAdd': {

                if (!db.foods.length) {

                    return invalid(

                        '請先新增食物資料'

                    );

                }

                parts.push({

                    food: db.foods[0].id,

                    g: 100,

                    on: true

                });

                drawParts();

                break;

            }


/* =========================================
   30. 儲存飲食及常用餐點
========================================= */

            case 'logMeal':

            case 'saveMeal': {

                const name =

                    val('mealName').trim();

                const selected = parts.filter(

                    p =>

                        p.on &&

                        positive(Number(p.g)) &&

                        foodBy(p.food)

                );

                if (!name || !selected.length) {

                    return invalid(

                        '請填寫餐點名稱並加入食材'

                    );

                }

                if (target.id === 'saveMeal') {

                    db.meals.push({

                        id: id(),

                        name,

                        parts: selected.map(

                            ({ food, g }) => ({

                                food,

                                g

                            })

                        )

                    });

                    save();

                    alert('已新增常用餐點');

                    render();

                } else {

                    const snapshot =

                        selected.map(p => ({

                            name: foodBy(p.food).name,

                            g: Number(p.g),

                            kcal: calc(p)

                        }));

                    const total = fmt(

                        sum(snapshot, 'kcal')

                    );

                    add('food', {

                        name,

                        meal: val('mealType'),

                        parts: snapshot,

                        kcal: total,

                        source: '食材資料庫估算'

                    });

                }

                break;

            }


/* =========================================
   31. 新增食物資料
========================================= */

            case 'addFood': {

                const name =

                    val('fname').trim();

                const k = num(val('fk'));

                const source =

                    val('fsource').trim();

                if (

                    !name ||

                    k === null ||

                    k < 0 ||

                    k > 900 ||

                    !source

                ) {

                    return invalid(

                        '請輸入食材名稱、有效熱量及資料來源'

                    );

                }

                db.foods.push({

                    id: id(),

                    name,

                    k,

                    source

                });

                save();

                render();

                break;

            }


/* =========================================
   32. 儲存身體數據

   合併既有紀錄，
   不覆蓋其他已儲存欄位。
========================================= */

            case 'saveBody': {

                const record = {};

                for (

                    const [key, label] of fields

                ) {

                    const raw = val(key);

                    if (raw === '') continue;

                    const value = num(raw);

                    if (

                        !positive(value) ||

                        (key === 'fat' && value > 100)

                    ) {

                        return invalid(

                            '請確認' +

                            label +

                            '的數值'

                        );

                    }

                    record[key] = value;

                }

                if (!Object.keys(record).length) {

                    return invalid(

                        '請至少輸入一項身體數據'

                    );

                }

                const existingBody =

                    db.body.find(

                        x => x.date === date

                    );

                if (existingBody) {

                    Object.assign(

                        existingBody,

                        record

                    );

                } else {

                    db.body.push({

                        id: id(),

                        date,

                        ...record

                    });

                }

                save();

                render();

                break;

            }


/* =========================================
   33. 儲存運動紀錄
========================================= */

            case 'saveAct': {

                const minutes =

                    num(val('minutes'));

                const weight =

                    num(val('aw'));

                const met =

                    num(val('act'));

                if (

                    !positive(minutes) ||

                    minutes > 1440 ||

                    !positive(weight) ||

                    !positive(met)

                ) {

                    return invalid(

                        '請填寫有效的運動時間及體重'

                    );

                }

                const name =

                    $('#act')

                        .selectedOptions[0]

                        .textContent.trim();

                const kcal = Math.round(

                    met * weight * minutes / 60

                );

                add('exercise', {

                    name,

                    minutes,

                    weight,

                    kcal

                });

                break;

            }


/* =========================================
   34. 儲存步數
========================================= */

            case 'saveSteps': {

                const count =

                    num(val('stepCount'));

                const distance =

                    num(val('stepDistance'));

                const weight =

                    num(val('stepWeight'));

                if (

                    count === null ||

                    count < 0 ||

                    !Number.isInteger(count) ||

                    (distance !== null && distance < 0) ||

                    (weight !== null && weight <= 0)

                ) {

                    return invalid(

                        '請輸入有效步數、距離及體重'

                    );

                }

                const kcal =

                    positive(distance) &&

                    positive(weight)

                        ? Math.round(

                            0.5 * distance * weight

                        )

                        : null;

                db.steps = db.steps.filter(

                    x => x.date !== date

                );

                add('steps', {

                    count,

                    distance,

                    weight,

                    kcal

                });

                break;

            }


/* =========================================
   35. 儲存睡眠
========================================= */

            case 'saveSleep': {

                const bed = val('bed');

                const wake = val('wake');

                const awake =

                    num(val('awake'));

                if (

                    !bed ||

                    !wake ||

                    awake === null ||

                    awake < 0

                ) {

                    return invalid(

                        '請確認睡眠時間'

                    );

                }

                const minutes = time =>

                    time.split(':')

                        .reduce(

                            (h, n) => h * 60 + Number(n),

                            0

                        );

                const duration = (

                    minutes(wake) -

                    minutes(bed) +

                    1440

                ) % 1440;

                if (duration <= awake) {

                    return invalid(

                        '睡眠長度必須大於清醒時間'

                    );

                }

                db.sleep = db.sleep.filter(

                    x => x.date !== date

                );

                add('sleep', {

                    bed,

                    wake,

                    awake,

                    hours:

                        (duration - awake) / 60,

                    quality: val('quality')

                });

                break;

            }


/* =========================================
   36. 新增自訂服裝尺寸
========================================= */

            case 'addSize': {

                const brand =

                    val('brand').trim();

                const label =

                    val('sizeLabel').trim();

                const source =

                    val('sizeSource').trim();

                const [

                    wmin,

                    wmax,

                    hmin,

                    hmax

                ] = [

                    'wmin',

                    'wmax',

                    'hmin',

                    'hmax'

                ].map(key => num(val(key)));

                if (

                    !brand ||

                    !label ||

                    !source ||

                    ![

                        wmin,

                        wmax,

                        hmin,

                        hmax

                    ].every(positive) ||

                    wmin > wmax ||

                    hmin > hmax

                ) {

                    return invalid(

                        '請填寫有效尺寸及資料來源'

                    );

                }

                add('sizes', {

                    brand,

                    label,

                    source,

                    wmin,

                    wmax,

                    hmin,

                    hmax

                });

                break;

            }


/* =========================================
   37. 比對自訂尺寸
========================================= */

            case 'matchSize': {

                const waist =

                    num(val('sw'));

                const hip =

                    num(val('sh'));

                if (

                    !positive(waist) ||

                    !positive(hip)

                ) {

                    return invalid(

                        '請輸入有效腰圍及臀圍'

                    );

                }

                const matches = db.sizes.filter(

                    item =>

                        waist >= item.wmin &&

                        waist <= item.wmax &&

                        hip >= item.hmin &&

                        hip <= item.hmax

                );

                $('#matchResult').innerHTML =

                    matches.length

                        ? matches.map(item => `

                            <p class="pill">

                                ${esc(item.brand)}

                                ${esc(item.label)}

                            </p>

                        `).join('')

                        : `

                            <p>

                                目前沒有完全符合的自訂尺寸。

                                建議參考其他商品版型

                                或實際試穿。

                            </p>

                        `;

                break;

            }


/* =========================================
   38. 儲存個人設定

   保留 metabolism 等其他欄位。
========================================= */

            case 'saveProfile': {

                db.profile = {

                    ...db.profile,

                    name:

                        val('nickname').trim(),

                    goal:

                        val('goal')

                };

                save();

                render();

                break;

            }


/* =========================================
   39. 匯出資料備份
========================================= */

            case 'export': {

                const blob = new Blob(

                    [

                        JSON.stringify(

                            db,

                            null,

                            2

                        )

                    ],

                    {

                        type: 'application/json'

                    }

                );

                const url =

                    URL.createObjectURL(blob);

                const anchor =

                    document.createElement('a');

                anchor.href = url;

                anchor.download =

                    'fitlife-backup-' +

                    today() +

                    '.json';

                anchor.click();

                setTimeout(

                    () => URL.revokeObjectURL(url),

                    1000

                );

                break;

            }


/* =========================================
   40. 清除個人資料
========================================= */

            case 'reset': {

                if (!confirm(

                    '確定清除目前帳號的所有個人紀錄？'

                )) {

                    break;

                }

                if (!confirm(

                    '此操作無法復原，確定繼續？'

                )) {

                    break;

                }

                db = structuredClone(initial);

                parts = [];

                selectedMeal = '';

                page = 'home';

                date = today();

                save();

                render();

                break;

            }

        }

    }

);


/* =========================================
   41. 系統載入確認
========================================= */

window.mascot = mascot;

console.log(

    '♡ FitLife V4.0 核心程式載入完成'

);

console.log(

    'fitOpen:',

    typeof window.fitOpen

);

console.log(

    'mascot:',

    typeof window.mascot

);

/* =========================================
   app.js END
========================================= */
