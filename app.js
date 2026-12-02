
'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10), id=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random();
const seed=[['白飯（熟）',130],['雞胸肉（熟）',165],['雞蛋',155],['花椰菜',35],['玉米粒',96],['芝麻醬',500],['食用油',900],['吐司',265],['起司',350],['美乃滋',680],['雞腿肉（熟）',209],['高麗菜',25],['豆腐',80],['地瓜',90],['香蕉',89],['鮮奶',63],['無糖豆漿',33],['珍珠',160],['砂糖',400],['紅茶（無糖）',1],['麵條（熟）',138],['豬肉（熟）',240],['生菜',15],['鮭魚（熟）',206],['蘋果',52],['燕麥乾片',380],['番茄',18],['醬油',53],['原味優格',63],['馬鈴薯（熟）',87]].map(([name,k],i)=>({id:'f'+i,name,k,source:'示範估算，非官方驗證'}));
const initial={foods:seed,meals:[{id:'m1',name:'雞胸健康餐盒',parts:[[0,150],[1,120],[2,50],[3,80],[4,40],[5,20],[6,5]].map(([i,g])=>({food:'f'+i,g}))},{id:'m2',name:'早餐店起司蛋吐司',parts:[[7,60],[2,50],[8,20],[9,10],[6,5]].map(([i,g])=>({food:'f'+i,g}))},{id:'m3',name:'雞腿便當',parts:[[0,180],[10,130],[11,80],[12,50],[6,10]].map(([i,g])=>({food:'f'+i,g}))},{id:'m4',name:'珍珠鮮奶茶',parts:[[15,200],[17,60],[18,25],[19,200]].map(([i,g])=>({food:'f'+i,g}))}],food:[],body:[],exercise:[],steps:[],sleep:[],profile:{goal:'健康維持',name:''},sizes:[]};
let db;try{db=JSON.parse(localStorage.getItem('fitlife-v1'))||structuredClone(initial)}catch{db=structuredClone(initial)}  function save(){try{localStorage.setItem('fitlife-v1',JSON.stringify(db))}catch{alert('儲存失敗，請確認瀏覽器空間或隱私設定。')}}try{db=JSON.parse(localStorage.getItem('fitlife-v1'))||structuredClone(initial)}catch{db=structuredClone(initial)}
function save(){try{localStorage.setItem('fitlife-v1',JSON.stringify(db))}catch{alert('儲存失敗，請確認瀏覽器空間或隱私設定。')}}
let page='home', date=today(), parts=[], selectedMeal='';const pages={home:'🏡 首頁',food:'🍙 飲食',library:'📚 食物資料庫',body:'🌷 身體紀錄',activity:'👟 運動步數',sleep:'🌙 睡眠',size:'👕 服裝尺寸',trend:'📈 歷史趨勢',settings:'⚙️ 個人設定'};
const fields=[['height','身高 cm'],['weight','體重 kg'],['chest','胸圍 cm'],['arm','上臂圍 cm'],['waist','腰圍 cm'],['hip','臀圍 cm'],['thigh','大腿圍 cm'],['calf','小腿圍 cm'],['ankle','腳踝圍 cm'],['fat','體脂率 %']];
const activities=[['散步',3],['快走',4.8],['慢跑',7],['自行車',6],['重量訓練',3.5],['瑜珈',2.5],['游泳',6],['跳舞',5]];
const foodBy=i=>db.foods.find(f=>f.id===i);const calc=p=>Math.round((foodBy(p.food)?.k||0)*p.g/100*10)/10;const sum=(a,key)=>a.reduce((s,x)=>s+Number(x[key]||0),0);const daily=k=>db[k].filter(x=>x.date===date);const latest=(k)=>db[k].filter(x=>x.date<=date).sort((a,b)=>b.date.localeCompare(a.date))[0];const num=v=>Number.isFinite(+v)&&v!==''?+v:null;const val=(name)=>$('#'+name).value;const fmt=n=>Math.round(n*10)/10;
function formField(key,label,value='',type='number',extra=''){return `<label>${esc(label)}<input id="${key}" type="${type}" value="${esc(value)}" ${type==='number'?'min="0" step="any"':''} ${extra}></label>`}
function card(title,body){return `<section class="card"><h2>${title}</h2>${body}</section>`}function remove(k,i){db[k]=db[k].filter(x=>x.id!==i);save();render()}function add(k,obj){db[k].push({id:id(),date,...obj});save();render()}function rows(k,arr,format){return arr.length?arr.map(x=>`<div class="entry"><div>${format(x)}</div><button class="danger" data-del="${k}" data-id="${esc(x.id)}">刪除</button></div>`).join(''):'<p class="muted">尚無紀錄 🌱</p>'}

/* ========================================
   小日子 FitLife V2.0
   米色 × 寶寶粉色 × 會員雲端同步
======================================== */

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
    Date.now() - new Date().getTimezoneOffset() * 60000
).toISOString().slice(0, 10);

const id = () =>
    globalThis.crypto?.randomUUID?.() ||
    Date.now() + '-' + Math.random();

const fmt = n => Math.round(n * 10) / 10;

const num = v =>
    Number.isFinite(+v) && v !== '' ? +v : null;

const val = name => $('#' + name).value;

const positive = x =>
    x !== null && x > 0 && Number.isFinite(x);

function invalid(message) {
    alert(message);
    return false;
}


/* ========================================
   01. 基礎食物資料庫
   每 100 克熱量，初始資料為估算值
======================================== */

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


/* ========================================
   02. 初始餐點資料
======================================== */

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
        goal: '健康維持'
    }

};


/* ========================================
   03. Supabase 會員資料管理
======================================== */

let db = structuredClone(initial);

let cloudUser = null;

let saveQueue = Promise.resolve();

let page = 'home';

let date = today();

let parts = [];

let selectedMeal = '';

function syncStatus(message) {

    const element = $('#syncStatus');

    if (element) {
        element.textContent = message;
    }

}

function save() {

    if (!cloudUser) {
        return;
    }

    const snapshot = structuredClone(db);

    const uid = cloudUser.id;

    syncStatus('正在儲存…');

    saveQueue = saveQueue

        .catch(() => {})

        .then(async () => {

            if (!cloudUser || cloudUser.id !== uid) {
                throw new Error('會員登入狀態已變更');
            }

            const { error } = await window.fitClient
                .from('fitlife_records')
                .upsert({
                    user_id: uid,
                    data: snapshot
                });

            if (error) {
                throw error;
            }

            syncStatus('♡ 已儲存至雲端');

        })

        .catch(error => {

            syncStatus('儲存失敗，請按重試儲存');

            console.error(error);

            throw error;

        });

    saveQueue.catch(() => {});

    return saveQueue;

}


/* 登入後載入個人資料 */

window.fitOpen = async function(user) {

    const { data, error } = await window.fitClient
        .from('fitlife_records')
        .select('data')
        .eq('user_id', user.id)
        .maybeSingle();

    if (error) {
        throw error;
    }

    const defaults = structuredClone(initial);

    db = data
        ? {
            ...defaults,
            ...data.data,
            profile: {
                ...defaults.profile,
                ...(data.data?.profile || {})
            }
        }
        : defaults;

    cloudUser = user;

    saveQueue = Promise.resolve();

    page = 'home';

    date = today();

    parts = [];

    selectedMeal = '';

    render();

};


/* 登出後清除記憶體中的私人資料 */

window.fitClose = function() {

    cloudUser = null;

    db = structuredClone(initial);

    parts = [];

    selectedMeal = '';

    if ($('#view')) {
        $('#view').innerHTML = '';
    }

    syncStatus('');

};


/* 等待儲存完成 */

window.fitFlush = function() {

    return saveQueue;

};


/* 重新儲存 */

window.fitRetry = function() {

    return save();

};


/* ========================================
   04. 網站頁面設定
======================================== */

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

const fields = [

    ['height', '身高 cm'],

    ['weight', '體重 kg'],

    ['chest', '胸圍 cm'],

    ['arm', '上臂圍 cm'],

    ['waist', '腰圍 cm'],

    ['hip', '臀圍 cm'],

    ['thigh', '大腿圍 cm'],

    ['calf', '小腿圍 cm'],

    ['ankle', '腳踝圍 cm'],

    ['fat', '體脂率 %']

];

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


/* ========================================
   05. 共用計算功能
======================================== */

const foodBy = i =>
    db.foods.find(f => f.id === i);

const calc = p =>
    fmt((foodBy(p.food)?.k || 0) * p.g / 100);

const sum = (array, key) =>
    array.reduce(
        (total, item) => total + Number(item[key] || 0),
        0
    );

const daily = key =>
    db[key].filter(x => x.date === date);

const latest = key =>
    db[key]
        .filter(x => x.date <= date)
        .sort((a, b) => b.date.localeCompare(a.date))[0];


/* ========================================
   06. 共用頁面元件
======================================== */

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
                ${extra}
            >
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
        'food', 'body', 'exercise',
        'steps', 'sleep', 'sizes', 'meals'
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

            <div>${format(x)}</div>

            <button
                class="danger"
                data-del="${key}"
                data-id="${esc(x.id)}">

                刪除

            </button>

        </div>

    `).join('');

}


/* ========================================
   07. 原創卡通兔兔
======================================== */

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
            r="4" fill="#68544F"/>

        <circle
            cx="119" cy="97"
            r="4" fill="#68544F"/>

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


/* ========================================
   08. 首頁 Dashboard
======================================== */

function home() {

    const lastSleep = latest('sleep');

    const cards = [

        [
            '🍓 今日飲食',
            fmt(sum(daily('food'), 'kcal')) + ' kcal',
            'food'
        ],

        [
            '👟 今日步數',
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
    <svg class="mascot"
         viewBox="0 0 220 200"
         role="img"
         aria-label="抱著粉紅色愛心的奶油兔兔">

        <!-- 地面陰影 -->
        <ellipse cx="110" cy="184"
                 rx="85" ry="10"
                 fill="#EED4D5"/>

        <!-- 左耳 -->
        <ellipse cx="75" cy="43"
                 rx="18" ry="37"
                 transform="rotate(-15 75 43)"
                 fill="#FFF8EC"
                 stroke="#B9978D"
                 stroke-width="3"/>

        <!-- 左耳內側 -->
        <ellipse cx="75" cy="43"
                 rx="9" ry="26"
                 transform="rotate(-15 75 43)"
                 fill="#F5C5D5"/>

        <!-- 右耳 -->
        <ellipse cx="125" cy="40"
                 rx="18" ry="37"
                 transform="rotate(13 125 40)"
                 fill="#FFF8EC"
                 stroke="#B9978D"
                 stroke-width="3"/>

        <!-- 右耳內側 -->
        <ellipse cx="125" cy="40"
                 rx="9" ry="26"
                 transform="rotate(13 125 40)"
                 fill="#F5C5D5"/>

        <!-- 身體 -->
        <ellipse cx="100" cy="145"
                 rx="44" ry="38"
                 fill="#FFF8EC"
                 stroke="#B9978D"
                 stroke-width="3"/>

        <!-- 頭部 -->
        <ellipse cx="100" cy="100"
                 rx="59" ry="45"
                 fill="#FFF8EC"
                 stroke="#B9978D"
                 stroke-width="3"/>

        <!-- 眼睛 -->
        <circle cx="81" cy="97" r="4"
                fill="#68544F"/>

        <circle cx="119" cy="97" r="4"
                fill="#68544F"/>

        <!-- 腮紅 -->
        <ellipse cx="62" cy="111"
                 rx="11" ry="6"
                 fill="#F5BACA"/>

        <ellipse cx="138" cy="111"
                 rx="11" ry="6"
                 fill="#F5BACA"/>

        <!-- 鼻子及嘴巴 -->
        <ellipse cx="100" cy="105"
                 rx="4" ry="3"
                 fill="#B98986"/>

        <path d="M100 108
                 Q94 117 89 110
                 M100 108
                 Q106 117 111 110"
              fill="none"
              stroke="#94716A"
              stroke-width="2"
              stroke-linecap="round"/>

        <!-- 愛心 -->
        <path d="M100 173
                 C88 160 62 147 67 133
                 C72 119 89 123 100 136
                 C111 123 128 119 133 133
                 C138 147 112 160 100 173Z"
              fill="#F4B8CC"
              stroke="#D99BB1"
              stroke-width="2"/>

        <!-- 兔兔的手 -->
        <ellipse cx="69" cy="145"
                 rx="10" ry="13"
                 fill="#FFF8EC"
                 stroke="#B9978D"
                 stroke-width="2"/>

        <ellipse cx="131" cy="145"
                 rx="10" ry="13"
                 fill="#FFF8EC"
                 stroke="#B9978D"
                 stroke-width="2"/>

        <!-- 裝飾小愛心 -->
        <path d="M184 62
                 C173 50 162 60 184 78
                 C206 60 195 50 184 62Z"
              fill="#E9A8BF"/>

        <path d="M30 70
                 C22 61 14 69 30 82
                 C46 69 38 61 30 70Z"
              fill="#F5C5D5"/>

        <!-- 星星 -->
        <path d="M183 100
                 L187 110
                 L197 114
                 L187 118
                 L183 128
                 L179 118
                 L169 114
                 L179 110Z"
              fill="#F5D8AA"/>

    </svg>`;
}
{return `<svg class="mascot" viewBox="0 0 180 150" role="img" aria-label="可愛兔兔與植物"><ellipse cx="90" cy="139" rx="76" ry="9" fill="#b9cba9"/><path d="M54 52Q33 8 53 9Q72 9 74 52M83 51Q87 3 103 13Q116 20 101 58" fill="#fffaf0" stroke="#718c70" stroke-width="3"/><ellipse cx="78" cy="86" rx="48" ry="40" fill="#fffaf0" stroke="#718c70" stroke-width="3"/><circle cx="61" cy="80" r="3" fill="#465349"/><circle cx="93" cy="80" r="3" fill="#465349"/><path d="M72 90q6 7 12 0" fill="none" stroke="#465349" stroke-width="2" stroke-linecap="round"/><ellipse cx="50" cy="92" rx="8" ry="5" fill="#f5c6bc"/><ellipse cx="104" cy="92" rx="8" ry="5" fill="#f5c6bc"/><path d="M130 105h35l-7 28h-21z" fill="#e6a98c"/><path d="M148 105V65Q124 55 128 82Q135 92 148 93Q174 85 170 70Q155 65 148 88" fill="#91b58a" stroke="#718c70" stroke-width="2"/></svg>`}
function home(){let sleep=latest('sleep');return `<section class="hero"><div><span class="pill">HELLO, ${esc(db.profile.name||'今天的你')}</span><h2>慢慢來，也是一種進步。</h2><p>吃得舒服、動得開心、好好休息。</p></div>${mascot()}</section><div class="grid">${[['🍙 今日飲食',fmt(sum(daily('food'),'kcal'))+' kcal','food'],['👟 今日步數',sum(daily('steps'),'count').toLocaleString()+' 步','activity'],['🌿 運動期間消耗',Math.round(sum(daily('exercise'),'kcal'))+' kcal','activity'],['🌙 最近睡眠',sleep?fmt(sleep.hours)+' 小時':'尚未紀錄','sleep']].map(([t,v,p])=>`<section class="card"><div>${t}</div><div class="metric">${v}</div><button class="secondary" data-page="${p}">查看紀錄</button></section>`).join('')}</div>${card('今日飲食日記',rows('food',daily('food'),x=>`<b>${esc(x.name)}</b><br><small>${esc(x.meal)} · ${fmt(x.kcal)} kcal</small>`))}${card('💌 小日子的提醒','<p>熱量只是營養資訊的一部分。規律吃飯、適量活動、充分睡眠同樣重要；不需要用運動抵銷食物。</p>')}`}
function foodOptions(selected=''){return db.foods.map(f=>`<option value="${esc(f.id)}" ${f.id===selected?'selected':''}>${esc(f.name)} · ${f.k} kcal/100g</option>`).join('')}
function foodPage(){return card('🍙 客製化餐點',`<label>選擇餐點<select id="mealSelect"><option value="">自訂餐點</option>${db.meals.map(m=>`<option value="${esc(m.id)}" ${m.id===selectedMeal?'selected':''}>${esc(m.name)}</option>`).join('')}</select></label><div id="parts"></div><div class="actions"><button id="partAdd" class="secondary">＋ 加入食材</button></div><div class="total" id="foodTotal"></div><div class="formgrid">${formField('mealName','餐點名稱',db.meals.find(m=>m.id===selectedMeal)?.name||'','text')}<label>餐別<select id="mealType"><option>早餐</option><option>午餐</option><option>晚餐</option><option>點心</option></select></label></div><div class="actions"><button id="logMeal">儲存飲食紀錄</button><button id="saveMeal" class="secondary">另存為常用餐點</button></div><p class="muted">可取消勾選醬料、調整克數。外食份量與用油不同，結果為估算。</p>`)+card('當日飲食',rows('food',daily('food'),x=>`<b>${esc(x.name)}</b> · ${fmt(x.kcal)} kcal<br><small>${esc(x.meal)}｜${(x.parts||[]).map(p=>esc(p.name)+' '+p.g+'g').join('、')}</small>`))}
function drawParts(){const el=$('#parts');if(!el)return;el.innerHTML=parts.map((p,i)=>`<div class="ingredient"><label><input type="checkbox" data-check="${i}" ${p.on?'checked':''}> 包含 <select aria-label="食材" data-food="${i}">${foodOptions(p.food)}</select></label><label>克數<input type="number" min="0" step="any" data-grams="${i}" value="${p.g}"></label><div><small id="p${i}">${p.on?calc(p):0} kcal</small><br><button class="danger" data-partdel="${i}">移除</button></div></div>`).join('');updateTotal()}
function updateTotal(){parts.forEach((p,i)=>{if($('#p'+i))$('#p'+i).textContent=(p.on?calc(p):0)+' kcal'});$('#foodTotal').textContent='估計餐點熱量：'+fmt(parts.filter(p=>p.on).reduce((s,p)=>s+calc(p),0))+' kcal'}
function library(){return card('新增食材',`<div class="formgrid">${formField('fname','食材名稱','','text')}${formField('fk','每 100g 大卡')}${formField('fsource','資料來源','','text')}</div><div class="actions"><button id="addFood">新增食材</button></div><p class="muted">建議依實際營養標示新增；初始食材僅為示範估算。</p><a href="https://data.gov.tw/dataset/8543" target="_blank" rel="noopener">食藥署食品營養成分資料集</a>`)+card('食材清單',`<input id="searchFood" placeholder="搜尋食物…"><div id="foodList"></div>`)+card('常用外食餐點',db.meals.map(m=>`<div class="entry"><div><b>${esc(m.name)}</b><br><small>${fmt(m.parts.reduce((s,p)=>s+calc(p),0))} kcal（預設份量）</small></div><button class="danger" data-del="meals" data-id="${esc(m.id)}">刪除</button></div>`).join(''))}
function listFoods(q=''){$('#foodList').innerHTML=`<div class="tablewrap"><table><thead><tr><th>名稱</th><th>每100g kcal</th><th>來源</th></tr></thead><tbody>${db.foods.filter(f=>f.name.includes(q)).map(f=>`<tr><td>${esc(f.name)}</td><td>${f.k}</td><td>${esc(f.source)}</td></tr>`).join('')}</tbody></table></div>`}
function body(){const r=latest('body')||{};return card('🌷 身體紀錄',`<p class="muted">依需要記錄，建議每週或每兩週量測，沒有通用的理想腿圍或腳踝圍。</p><div class="formgrid">${fields.map(([k,l])=>formField(k,l,r[k]??'')).join('')}</div><div class="actions"><button id="saveBody">儲存身體紀錄</button></div>`)+card('歷史紀錄',rows('body',[...db.body].reverse(),x=>`<b>${esc(x.date)}</b><br><small>${fields.filter(([k])=>x[k]!=null).map(([k,l])=>esc(l)+': '+x[k]).join('｜')}</small>`))}
function activity(){return card('👟 運動紀錄',`<div class="formgrid"><label>運動<select id="act">${activities.map(([a,m])=>`<option value="${m}">${a}</option>`).join('')}</select></label>${formField('minutes','分鐘',30)}${formField('aw','體重 kg（估算用）',latest('body')?.weight||'')}</div><div class="actions"><button id="saveAct">紀錄運動</button></div><p class="muted">MET × 體重 × 小時，為運動期間總消耗估算，包含靜息代謝。</p>`)+card('今日步數',`<div class="formgrid">${formField('stepCount','步數',daily('steps')[0]?.count||'')}${formField('stepDistance','距離 km（選填）',daily('steps')[0]?.distance??'')}${formField('stepWeight','體重 kg（選填）',latest('body')?.weight||'')}</div><div class="actions"><button id="saveSteps">儲存步數</button></div><p class="muted">有距離與體重時，提供步行活動消耗粗估；不與運動紀錄加總，避免重複計算。</p>${rows('steps',daily('steps'),x=>`${x.count} 步 ${x.kcal==null?'':`｜約 ${x.kcal} kcal 活動消耗`}`)}`)+card('運動紀錄',rows('exercise',daily('exercise'),x=>`<b>${esc(x.name)}</b> · ${x.minutes} 分鐘<br><small>約 ${x.kcal} kcal（總消耗）</small>`))}
function sleep(){return card('🌙 昨晚睡得好嗎？',`<div class="formgrid">${formField('bed','入睡時間','23:00','time')}${formField('wake','起床時間','07:00','time')}${formField('awake','夜間清醒分鐘',0)}<label>睡眠品質<select id="quality"><option>良好</option><option>普通</option><option>不佳</option></select></label></div><div class="actions"><button id="saveSleep">儲存睡眠</button></div><p class="muted">日期以起床日為準。成人一般可參考 7–9 小時，規律性也很重要。</p>`)+card('睡眠紀錄',rows('sleep',daily('sleep'),x=>`<b>${esc(x.bed)} – ${esc(x.wake)} · ${fmt(x.hours)} 小時</b><p>${x.hours<7?'睡眠可能不足，可能影響注意力、食慾調節及恢復。':x.hours<=9?'睡眠時間符合多數成人參考範圍，可同時觀察白天精神。':'睡眠較長，請搭配精神與睡眠品質評估。'}</p><small>品質：${esc(x.quality)}</small>`))}
function sizes(){const r=latest('body')||{};return card('👕 找到適合自己的衣服',`<p>依照品牌官方身體尺寸表比對，不將尺寸作為健康或減重成就。</p><div class="formgrid">${formField('sw','腰圍 cm',r.waist??'')}${formField('sh','臀圍 cm',r.hip??'')}</div><button id="matchSize" style="margin-top:12px">比對已建立的尺寸表</button><div id="matchResult"></div>`)+card('新增品牌尺寸',`<div class="formgrid">${formField('brand','品牌／商品','','text')}${formField('sizeLabel','尺寸名稱','','text')}${formField('wmin','腰圍下限')}${formField('wmax','腰圍上限')}${formField('hmin','臀圍下限')}${formField('hmax','臀圍上限')}${formField('sizeSource','官方來源網址或說明','','text')}</div><div class="actions"><button id="addSize">新增尺寸</button></div>${rows('sizes',db.sizes,x=>`${esc(x.brand)} ${esc(x.label)}｜腰 ${x.wmin}–${x.wmax} cm｜臀 ${x.hmin}–${x.hmax} cm<br><small>${esc(x.source)}</small>`)}`)}
function trend(){return card('最近七日生活紀錄',`<label>查看項目<select id="trendType"><option value="steps">步數</option><option value="sleep">睡眠小時</option><option value="food">飲食熱量</option><option value="exercise">運動分鐘</option></select></label><div id="trendGraph"></div>`)+card('身體數據歷史',`<div class="tablewrap"><table><thead><tr><th>日期</th>${fields.map(([k,l])=>`<th>${l}</th>`).join('')}</tr></thead><tbody>${[...db.body].sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<tr><td>${esc(x.date)}</td>${fields.map(([k])=>`<td>${x[k]??'—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)}
function graph(){const k=val('trendType'), key={steps:'count',sleep:'hours',food:'kcal',exercise:'minutes'}[k];const a=Array.from({length:7},(_,i)=>{let d=new Date(date+'T12:00:00');d.setDate(d.getDate()-6+i);let day=new Date(d-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10),list=db[k].filter(x=>x.date===day);return {day,v:list.length?fmt(sum(list,key)):null}});let max=Math.max(1,...a.map(x=>x.v||0));$('#trendGraph').innerHTML=`<div class="chart">${a.map(x=>`<div class="barcol">${x.v??'—'}<div class="bar" style="height:${(x.v||0)/max*105}px"></div>${x.day.slice(5)}</div>`).join('')}</div><small>— 代表未紀錄，不代表零。</small>`}
function settings(){return card('個人偏好',`${formField('nickname','暱稱',db.profile.name,'text')}<label>健康目標<select id="goal">${['健康維持','肌力與線條','體能提升','姿勢與穿搭舒適'].map(g=>`<option ${g===db.profile.goal?'selected':''}>${g}</option>`).join('')}</select></label><p class="muted">目標不會自動產生限制性飲食或標準身材數值。</p><button id="saveProfile">儲存設定</button>`)+card('資料備份與隱私','<p>此版本資料只儲存在目前瀏覽器，沒有帳號或雲端同步。共用裝置請留意隱私。</p><div class="actions"><button id="export">匯出 JSON 備份</button><button class="danger" id="reset">清除所有個人資料</button></div>')}
function render(){ $('#nav').innerHTML=Object.entries(pages).map(([k,v])=>`<button data-page="${k}" class="${page===k?'active':''}">${v}</button>`).join('');$('#heading').textContent=page==='home'?'今天的小日子':pages[page].slice(3);$('#date').value=date;$('#view').innerHTML=({home,food:foodPage,library,body,activity,sleep,size:sizes,trend,settings}[page])();if(page==='food'){if(!parts.length)parts=[{food:db.foods[0].id,g:100,on:true}];drawParts()}if(page==='library')listFoods();if(page==='trend')graph()}
function invalid(msg){alert(msg);return false}function positive(x){return x!==null&&x>0&&Number.isFinite(x)}
$('#date').addEventListener('change',e=>{date=e.target.value||today();render()});document.addEventListener('input',e=>{let t=e.target;if(t.id==='searchFood')listFoods(t.value);if(t.dataset.grams!==undefined){parts[+t.dataset.grams].g=Math.max(0,+t.value||0);updateTotal()}});document.addEventListener('change',e=>{let t=e.target;if(t.id==='mealSelect'){selectedMeal=t.value;parts=(db.meals.find(m=>m.id===selectedMeal)?.parts||[{food:db.foods[0].id,g:100}]).map(p=>({...p,on:true}));$('#mealName').value=db.meals.find(m=>m.id===selectedMeal)?.name||'';drawParts()}if(t.dataset.food!==undefined){parts[+t.dataset.food].food=t.value;updateTotal()}if(t.dataset.check!==undefined){parts[+t.dataset.check].on=t.checked;updateTotal()}if(t.id==='trendType')graph()});
document.addEventListener('click',e=>{let t=e.target.closest('button');if(!t)return;if(t.dataset.page){page=t.dataset.page;render();return}if(t.dataset.del){remove(t.dataset.del,t.dataset.id);return}if(t.dataset.partdel!==undefined){parts.splice(+t.dataset.partdel,1);drawParts();return}switch(t.id){case 'partAdd':parts.push({food:db.foods[0].id,g:100,on:true});drawParts();break;case 'logMeal':case 'saveMeal':{let name=val('mealName').trim(),p=parts.filter(p=>p.on&&p.g>0);if(!name||!p.length)return invalid('請填寫餐點名稱並加入食材');if(t.id==='saveMeal'){db.meals.push({id:id(),name,parts:p.map(({food,g})=>({food,g}))});save();alert('已新增常用餐點');render()}else{let snapshot=p.map(x=>({name:foodBy(x.food).name,g:x.g,kcal:calc(x)}));add('food',{name,meal:val('mealType'),parts:snapshot,kcal:fmt(sum(snapshot,'kcal'))})}break}case 'addFood':{let name=val('fname').trim(),k=num(val('fk')),source=val('fsource').trim();if(!name||k===null||k<0||k>900||!source)return invalid('請輸入名稱、0–900 kcal/100g 與來源');db.foods.push({id:id(),name,k,source});save();render();break}case 'saveBody':{let r={};for(let [k] of fields){let n=num(val(k));if(n!==null){if(!positive(n)||(k==='fat'&&n>100))return invalid('請確認數值合理');r[k]=n}}if(!Object.keys(r).length)return invalid('至少輸入一項');db.body=db.body.filter(x=>x.date!==date);add('body',r);break}case 'saveAct':{let minutes=num(val('minutes')),w=num(val('aw')),met=+val('act');if(!positive(minutes)||minutes>1440||!positive(w))return invalid('請填寫有效時間與體重');add('exercise',{name:$('#act').selectedOptions[0].textContent,minutes,weight:w,kcal:Math.round(met*w*minutes/60)});break}case 'saveSteps':{let count=num(val('stepCount')),distance=num(val('stepDistance')),w=num(val('stepWeight'));if(count===null||count<0||!Number.isInteger(count)||distance<0||w<0)return invalid('請輸入有效步數、距離與體重');db.steps=db.steps.filter(x=>x.date!==date);add('steps',{count,distance,kcal:positive(distance)&&positive(w)?Math.round(.5*distance*w):null});break}case 'saveSleep':{let b=val('bed'),w=val('wake'),a=num(val('awake'));if(!b||!w||a===null||a<0)return invalid('請確認時間');let m=s=>s.split(':').reduce((h,n)=>h*60+ +n,0),duration=(m(w)-m(b)+1440)%1440;if(duration<=a)return invalid('睡眠長度必須大於清醒時間');db.sleep=db.sleep.filter(x=>x.date!==date);add('sleep',{bed:b,wake:w,hours:(duration-a)/60,quality:val('quality')});break}case 'addSize':{let brand=val('brand').trim(),label=val('sizeLabel').trim(),source=val('sizeSource').trim(),[wmin,wmax,hmin,hmax]=['wmin','wmax','hmin','hmax'].map(k=>num(val(k)));if(!brand||!label||!source||![wmin,wmax,hmin,hmax].every(positive)||wmin>wmax||hmin>hmax)return invalid('請填寫有效尺寸及來源');add('sizes',{brand,label,source,wmin,wmax,hmin,hmax});break}case 'matchSize':{let w=num(val('sw')),h=num(val('sh'));if(!positive(w)||!positive(h))return invalid('請輸入腰臀圍');let a=db.sizes.filter(s=>w>=s.wmin&&w<=s.wmax&&h>=s.hmin&&h<=s.hmax);$('#matchResult').innerHTML=a.length?a.map(s=>`<p class="pill">${esc(s.brand)} ${esc(s.label)}</p>`).join(''):'<p>目前沒有完全符合的已建尺寸表；可參考其他版型或實際試穿。</p>';break}case 'saveProfile':db.profile={name:val('nickname').trim(),goal:val('goal')};save();alert('已儲存');render();break;case 'export':{let a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.href=u;a.download='fitlife-backup-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);break}case 'reset':if(confirm('確定清除所有個人紀錄與自訂資料？此操作無法復原。')){db=structuredClone(initial);parts=[];selectedMeal='';save();page='home';render()}break}});render();

        <section class="hero">

            <div>

                <span class="pill">

                    HELLO,
                    ${esc(db.profile.name || '今天的你')} ♡

                </span>

                <h2>
                    今天也要好好照顧自己！
                </h2>

                <p>
                    吃得舒服、動得開心、好好休息。
                </p>

                <small>
                    MY LITTLE WELLNESS JOURNAL
                </small>

            </div>

            ${mascot()}

        </section>

        <div class="grid">

            ${cards.map(([title, value, target]) => `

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

            `).join('')}

        </div>

        ${card(
            '🍰 今日飲食日記',
            rows(
                'food',
                daily('food'),
                x => `
                    <b>${esc(x.name)}</b><br>
                    <small>
                        ${esc(x.meal)}
                        · ${fmt(x.kcal)} kcal
                    </small>
                `
            )
        )}

        ${card(
            '🌷 小日子的溫柔提醒',
            `
                <p>
                    熱量只是營養資訊的一部分。
                    規律吃飯、均衡飲食、適量活動及
                    充分睡眠同樣重要。
                </p>

                <p>
                    不需要用運動抵銷食物，
                    每天照顧自己就是很棒的進步。
                </p>
            `
        )}

    `;

}


/* ========================================
   09. 飲食與熱量計算
======================================== */

function foodOptions(selected = '') {

    return db.foods.map(f => `

        <option
            value="${esc(f.id)}"
            ${f.id === selected ? 'selected' : ''}>

            ${esc(f.name)} · ${f.k} kcal/100g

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
            例如美乃滋、起司或醬料，
            系統會自動重新計算。

            外食份量與烹調用油可能不同，
            熱量為估算值。

        </p>

        `

    ) + card(

        '🍴 當日飲食紀錄',

        rows('food', daily('food'), x => `

            <b>${esc(x.name)}</b>

            · ${fmt(x.kcal)} kcal

            <br>

            <small>

                ${esc(x.meal)}｜

                ${(x.parts || []).map(
                    p => esc(p.name) + ' ' + p.g + 'g'
                ).join('、')}

            </small>

        `)

    );

}

function drawParts() {

    const element = $('#parts');

    if (!element) return;

    element.innerHTML = parts.map((p, i) => `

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
                    value="${p.g}">

            </label>

            <div>

                <small id="p${i}">

                    ${p.on ? calc(p) : 0} kcal

                </small>

                <br>

                <button
                    class="danger"
                    data-partdel="${i}">

                    移除

                </button>

            </div>

        </div>

    `).join('');

    updateTotal();

}

function updateTotal() {

    parts.forEach((p, i) => {

        if ($('#p' + i)) {

            $('#p' + i).textContent =
                (p.on ? calc(p) : 0) + ' kcal';

        }

    });

    const total = fmt(

        parts

            .filter(p => p.on)

            .reduce((total, p) => total + calc(p), 0)

    );

    if ($('#foodTotal')) {

        $('#foodTotal').textContent =
            '🍓 估計餐點熱量：' + total + ' kcal';

    }

}


/* ========================================
   10. 食物資料庫
======================================== */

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

            可以根據食品包裝、餐廳官方營養資訊
            或政府食品營養成分資料新增食材。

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

        '🍱 常用外食餐點',

        db.meals.map(m => `

            <div class="entry">

                <div>

                    <b>${esc(m.name)}</b>

                    <br>

                    <small>

                        ${fmt(
                            m.parts.reduce(
                                (total, p) =>
                                    total + calc(p),
                                0
                            )
                        )} kcal（預設份量）

                    </small>

                </div>

                <button
                    class="danger"
                    data-del="meals"
                    data-id="${esc(m.id)}">

                    刪除

                </button>

            </div>

        `).join('')

    );

}

function listFoods(query = '') {

    if (!$('#foodList')) return;

    const filtered = db.foods.filter(
        f => f.name.toLowerCase()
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

                        <th>每 100g 熱量</th>

                        <th>資料來源</th>

                    </tr>

                </thead>

                <tbody>

                    ${filtered.map(f => `

                        <tr>

                            <td>${esc(f.name)}</td>

                            <td>${f.k} kcal</td>

                            <td>${esc(f.source)}</td>

                        </tr>

                    `).join('')}

                </tbody>

            </table>

        </div>

    `;

}


/* ========================================
   11. 身體數據紀錄
======================================== */

function body() {

    const record = latest('body') || {};

    return card(

        '🌷 我的小小身體手帳',

        `

        <p class="muted">

            身體數據可以依照個人需要記錄，
            建議每週或每兩週量測即可。

            骨架、肌肉及身體組成因人而異，
            沒有適用所有人的理想腿圍或腳踝圍。

        </p>

        <div class="formgrid">

            ${fields.map(([key, label]) =>

                formField(
                    key,
                    label,
                    record[key] ?? ''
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

        '📒 身體歷史紀錄',

        rows(

            'body',

            [...db.body].sort(
                (a, b) => b.date.localeCompare(a.date)
            ),

            x => `

                <b>${esc(x.date)}</b>

                <br>

                <small>

                    ${fields

                        .filter(([key]) =>
                            x[key] != null
                        )

                        .map(([key, label]) =>
                            esc(label) + '：' + x[key]
                        )

                        .join('｜')}

                </small>

            `

        )

    );

}


/* ========================================
   12. 運動與步數
======================================== */

function activity() {

    return card(

        '👟 今天動一動',

        `

        <div class="formgrid">

            <label>

                運動種類

                <select id="act">

                    ${activities.map(([name, met]) => `

                        <option value="${met}">

                            ${name}

                        </option>

                    `).join('')}

                </select>

            </label>

            ${formField(
                'minutes',
                '運動時間（分鐘）',
                30
            )}

            ${formField(
                'aw',
                '體重 kg（估算用）',
                latest('body')?.weight || ''
            )}

        </div>

        <div class="actions">

            <button id="saveAct">

                ♡ 紀錄運動

            </button>

        </div>

        <p class="muted">

            MET × 體重 × 運動小時數。

            為運動期間總消耗估算，
            包含靜息代謝消耗。

        </p>

        `

    ) + card(

        '🐾 今日步數',

        `

        <div class="formgrid">

            ${formField(
                'stepCount',
                '今天走了幾步',
                daily('steps')[0]?.count ?? ''
            )}

            ${formField(
                'stepDistance',
                '步行距離 km（選填）',
                daily('steps')[0]?.distance ?? ''
            )}

            ${formField(
                'stepWeight',
                '體重 kg（選填）',
                latest('body')?.weight || ''
            )}

        </div>

        <div class="actions">

            <button id="saveSteps">

                儲存步數

            </button>

        </div>

        <p class="muted">

            有步行距離與體重時，
            系統可提供粗略活動消耗估算。

            不會與其他運動紀錄加總，
            避免重複計算。

        </p>

        ${rows(
            'steps',
            daily('steps'),
            x => `

                <b>${x.count.toLocaleString()} 步</b>

                ${x.kcal == null
                    ? ''
                    : `｜約 ${x.kcal} kcal 活動消耗`}

            `
        )}

        `

    ) + card(

        '🎀 運動紀錄',

        rows(

            'exercise',

            daily('exercise'),

            x => `

                <b>${esc(x.name)}</b>

                · ${x.minutes} 分鐘

                <br>

                <small>

                    約 ${x.kcal} kcal（總消耗）

                </small>

            `

        )

    );

}


/* ========================================
   13. 睡眠紀錄與分析
======================================== */

function sleepAdvice(hours) {

    if (hours < 7) {

        return `
            睡眠時間可能不足。
            長期睡眠不足可能影響注意力、
            情緒、食慾調節及運動恢復。
        `;

    }

    if (hours <= 9) {

        return `
            睡眠時間符合多數成人的參考範圍。
            也可以持續觀察睡眠品質與作息規律性。
        `;

    }

    return `
        睡眠時間較長。
        建議搭配白天精神狀況及睡眠品質一起觀察。
    `;

}

function sleep() {

    return card(

        '🌙 昨晚睡得好嗎？',

        `

        <div class="formgrid">

            ${formField(
                'bed',
                '入睡時間',
                '23:00',
                'time'
            )}

            ${formField(
                'wake',
                '起床時間',
                '07:00',
                'time'
            )}

            ${formField(
                'awake',
                '夜間清醒分鐘',
                0
            )}

            <label>

                睡眠品質

                <select id="quality">

                    <option>良好</option>

                    <option>普通</option>

                    <option>不佳</option>

                </select>

            </label>

        </div>

        <div class="actions">

            <button id="saveSleep">

                ♡ 儲存睡眠紀錄

            </button>

        </div>

        <p class="muted">

            睡眠紀錄日期以起床日為準。

            成人一般可以參考每天 7–9 小時睡眠。

            睡得晚不一定代表不健康，
            睡眠長度、品質與規律性都很重要。

        </p>

        `

    ) + card(

        '🧸 睡眠小日記',

        rows(

            'sleep',

            daily('sleep'),

            x => `

                <b>

                    ${esc(x.bed)} –

                    ${esc(x.wake)}

                    · ${fmt(x.hours)} 小時

                </b>

                <p>${sleepAdvice(x.hours)}</p>

                <small>

                    睡眠品質：${esc(x.quality)}

                </small>

            `

        )

    );

}


/* ========================================
   14. 服裝尺寸比對
======================================== */

function sizes() {

    const record = latest('body') || {};

    return card(

        '🎀 找到適合自己的衣服',

        `

        <p>

            根據品牌官方尺寸表及身體圍度，
            尋找適合自己的衣服。

            不同品牌的尺寸不一定相同。

        </p>

        <div class="formgrid">

            ${formField(
                'sw',
                '腰圍 cm',
                record.waist ?? ''
            )}

            ${formField(
                'sh',
                '臀圍 cm',
                record.hip ?? ''
            )}

        </div>

        <div class="actions">

            <button id="matchSize">

                查詢適合尺寸

            </button>

        </div>

        <div id="matchResult"></div>

        `

    ) + card(

        '👗 新增品牌尺寸資料',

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
                '尺寸（XS / S / M / L）',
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
                '官方尺寸資料來源',
                '',
                'text'
            )}

        </div>

        <div class="actions">

            <button id="addSize">

                ＋ 新增尺寸

            </button>

        </div>

        <p class="muted">

            尺寸僅供穿搭參考，
            不代表健康程度或身材好壞。

        </p>

        ${rows(

            'sizes',

            db.sizes,

            x => `

                <b>
                    ${esc(x.brand)}
                    ${esc(x.label)}
                </b>

                <br>

                腰圍 ${x.wmin}–${x.wmax} cm

                <br>

                臀圍 ${x.hmin}–${x.hmax} cm

                <br>

                <small>
                    ${esc(x.source)}
                </small>

            `

        )}

        `

    );

}


/* ========================================
   15. 歷史趨勢圖表
======================================== */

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

                        ${fields.map(([key, label]) =>

                            `<th>${label}</th>`

                        ).join('')}

                    </tr>

                </thead>

                <tbody>

                    ${[...db.body]

                        .sort((a, b) =>
                            b.date.localeCompare(a.date)
                        )

                        .map(x => `

                            <tr>

                                <td>
                                    ${esc(x.date)}
                                </td>

                                ${fields.map(([key]) => `

                                    <td>
                                        ${x[key] ?? '—'}
                                    </td>

                                `).join('')}

                            </tr>

                        `).join('')}

                </tbody>

            </table>

        </div>

        `

    );

}

function graph() {

    const key = val('trendType');

    const metric = {

        steps: 'count',

        sleep: 'hours',

        food: 'kcal',

        exercise: 'minutes'

    }[key];

    const records = Array.from(

        { length: 7 },

        (_, i) => {

            const d = new Date(date + 'T12:00:00');

            d.setDate(d.getDate() - 6 + i);

            const day = new Date(
                d.getTime() -
                d.getTimezoneOffset() * 60000
            ).toISOString().slice(0, 10);

            const list = db[key].filter(
                x => x.date === day
            );

            return {

                day,

                value: list.length
                    ? fmt(sum(list, metric))
                    : null

            };

        }

    );

    const max = Math.max(

        1,

        ...records.map(x => x.value || 0)

    );

    $('#trendGraph').innerHTML = `

        <div class="chart">

            ${records.map(x => `

                <div class="barcol">

                    ${x.value ?? '—'}

                    <div
                        class="bar"
                        style="height:${
                            (x.value || 0) / max * 105
                        }px">

                    </div>

                    ${x.day.slice(5)}

                </div>

            `).join('')}

        </div>

        <small>

            — 代表未紀錄，不代表數值為零。

        </small>

    `;

}


/* ========================================
   16. 個人設定
======================================== */

function settings() {

    const goals = [

        '健康維持',

        '肌力與線條',

        '體能提升',

        '姿勢與穿搭舒適',

        '改善睡眠',

        '建立規律飲食習慣'

    ];

    return card(

        '🎀 我的小日子設定',

        `

        ${formField(
            'nickname',
            '暱稱',
            db.profile.name,
            'text'
        )}

        <label>

            個人健康目標

            <select id="goal">

                ${goals.map(g => `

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

            依照個人的生活需求設定目標，
            不以固定體重、衣服尺寸或圍度
            作為所有人的健康標準。

        </p>

        <div class="actions">

            <button id="saveProfile">

                儲存個人設定

            </button>

        </div>

        `

    ) + card(

        '🔐 帳號與隱私',

        `

        <p>

            登入帳號：

            <b>
                ${esc(cloudUser?.email || '')}
            </b>

        </p>

        <p>

            你的健康資料儲存在私人雲端帳號中。

            共用裝置使用完畢後，請記得登出。

        </p>

        <div class="actions">

            <button id="export">

                匯出 JSON 資料備份

            </button>

            <button
                class="danger"
                id="reset">

                清除所有個人紀錄

            </button>

        </div>

        <p class="muted">

            備份包含私人健康資料，
            請妥善保存。

        </p>

        `

    );

}


/* ========================================
   17. 頁面渲染
======================================== */

function render() {

    if (!cloudUser) return;

    $('#nav').innerHTML = Object.entries(pages)

        .map(([key, name]) => `

            <button
                data-page="${key}"
                class="${page === key ? 'active' : ''}">

                ${name}

            </button>

        `).join('');

    $('#heading').textContent =
        page === 'home'
            ? '今天的小日子 ♡'
            : pages[page];

    $('#date').value = date;

    const renderer = {

        home,

        food: foodPage,

        library,

        body,

        activity,

        sleep,

        size: sizes,

        trend,

        settings

    }[page];

    $('#view').innerHTML = renderer();

    if (page === 'food') {

        if (!parts.length && db.foods.length) {

            parts = [{

                food: db.foods[0].id,

                g: 100,

                on: true

            }];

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


/* ========================================
   18. 日期與輸入事件
======================================== */

$('#date').addEventListener(

    'change',

    event => {

        if (!cloudUser) return;

        date = event.target.value || today();

        render();

    }

);

document.addEventListener('input', event => {

    if (!cloudUser) return;

    const target = event.target;

    if (target.id === 'searchFood') {

        listFoods(target.value);

    }

    if (target.dataset.grams !== undefined) {

        const index = +target.dataset.grams;

        if (!parts[index]) return;

        parts[index].g = Math.max(

            0,

            +target.value || 0

        );

        updateTotal();

    }

});


/* ========================================
   19. 選單與食材調整事件
======================================== */

document.addEventListener('change', event => {

    if (!cloudUser) return;

    const target = event.target;

    if (target.id === 'mealSelect') {

        selectedMeal = target.value;

        const meal = db.meals.find(
            m => m.id === selectedMeal
        );

        parts = (

            meal?.parts || [

                {

                    food: db.foods[0].id,

                    g: 100

                }

            ]

        ).map(p => ({

            ...p,

            on: true

        }));

        $('#mealName').value = meal?.name || '';

        drawParts();

    }

    if (target.dataset.food !== undefined) {

        const index = +target.dataset.food;

        if (!parts[index]) return;

        parts[index].food = target.value;

        updateTotal();

    }

    if (target.dataset.check !== undefined) {

        const index = +target.dataset.check;

        if (!parts[index]) return;

        parts[index].on = target.checked;

        updateTotal();

    }

    if (target.id === 'trendType') {

        graph();

    }

});


/* ========================================
   20. 所有按鈕功能
======================================== */

document.addEventListener('click', event => {

    if (!cloudUser) return;

    const target = event.target.closest('button');

    if (!target) return;


    /* 頁面切換 */

    if (target.dataset.page) {

        if (!Object.hasOwn(pages, target.dataset.page)) {
            return;
        }

        page = target.dataset.page;

        render();

        return;

    }


    /* 刪除紀錄 */

    if (target.dataset.del) {

        remove(

            target.dataset.del,

            target.dataset.id

        );

        return;

    }


    /* 移除餐點配料 */

    if (target.dataset.partdel !== undefined) {

        parts.splice(

            +target.dataset.partdel,

            1

        );

        drawParts();

        return;

    }


    switch (target.id) {


        /* 新增配料 */

        case 'partAdd':

            parts.push({

                food: db.foods[0].id,

                g: 100,

                on: true

            });

            drawParts();

            break;


        /* 儲存飲食或常用餐點 */

        case 'logMeal':

        case 'saveMeal': {

            const name = val('mealName').trim();

            const selected = parts.filter(

                p => p.on &&
                     p.g > 0 &&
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

                render();

            } else {

                const snapshot = selected.map(p => ({

                    name: foodBy(p.food).name,

                    g: p.g,

                    kcal: calc(p)

                }));

                add('food', {

                    name,

                    meal: val('mealType'),

                    parts: snapshot,

                    kcal: fmt(sum(snapshot, 'kcal'))

                });

            }

            break;

        }


        /* 新增食材 */

        case 'addFood': {

            const name = val('fname').trim();

            const k = num(val('fk'));

            const source = val('fsource').trim();

            if (

                !name ||

                k === null ||

                k < 0 ||

                k > 900 ||

                !source

            ) {

                return invalid(

                    '請輸入食材名稱、' +

                    '0–900 kcal/100g 及資料來源'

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


        /* 儲存身體數據 */

        case 'saveBody': {

            const record = {};

            for (const [key] of fields) {

                const n = num(val(key));

                if (n !== null) {

                    if (

                        !positive(n) ||

                        (key === 'fat' && n > 100)

                    ) {

                        return invalid(
                            '請確認輸入數值'
                        );

                    }

                    record[key] = n;

                }

            }

            if (!Object.keys(record).length) {

                return invalid(
                    '請至少輸入一項身體數據'
                );

            }

            db.body = db.body.filter(

                x => x.date !== date

            );

            add('body', record);

            break;

        }


        /* 儲存運動 */

        case 'saveAct': {

            const minutes = num(val('minutes'));

            const weight = num(val('aw'));

            const met = +val('act');

            if (

                !positive(minutes) ||

                minutes > 1440 ||

                !positive(weight)

            ) {

                return invalid(
                    '請填寫有效運動時間及體重'
                );

            }

            add('exercise', {

                name: $('#act')
                    .selectedOptions[0]
                    .textContent.trim(),

                minutes,

                weight,

                kcal: Math.round(
                    met * weight * minutes / 60
                )

            });

            break;

        }


        /* 儲存步數 */

        case 'saveSteps': {

            const count = num(val('stepCount'));

            const distance = num(val('stepDistance'));

            const weight = num(val('stepWeight'));

            if (

                count === null ||

                count < 0 ||

                !Number.isInteger(count) ||

                distance < 0 ||

                weight < 0

            ) {

                return invalid(
                    '請輸入有效步數、距離及體重'
                );

            }

            db.steps = db.steps.filter(

                x => x.date !== date

            );

            add('steps', {

                count,

                distance,

                kcal:

                    positive(distance) && positive(weight)

                    ? Math.round(
                        0.5 * distance * weight
                    )

                    : null

            });

            break;

        }


        /* 儲存睡眠 */

        case 'saveSleep': {

            const bed = val('bed');

            const wake = val('wake');

            const awake = num(val('awake'));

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

                time.split(':').reduce(

                    (total, n) => total * 60 + +n,

                    0

                );

            const duration = (

                minutes(wake) -

                minutes(bed) +

                1440

            ) % 1440;

            if (duration <= awake) {

                return invalid(
                    '睡眠時間必須大於清醒時間'
                );

            }

            db.sleep = db.sleep.filter(

                x => x.date !== date

            );

            add('sleep', {

                bed,

                wake,

                hours: (duration - awake) / 60,

                quality: val('quality')

            });

            break;

        }


        /* 新增服裝尺寸 */

        case 'addSize': {

            const brand = val('brand').trim();

            const label = val('sizeLabel').trim();

            const source = val('sizeSource').trim();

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

                ![wmin, wmax, hmin, hmax]
                    .every(positive) ||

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


        /* 比對衣服尺寸 */

        case 'matchSize': {

            const waist = num(val('sw'));

            const hip = num(val('sh'));

            if (

                !positive(waist) ||

                !positive(hip)

            ) {

                return invalid(
                    '請輸入腰圍及臀圍'
                );

            }

            const matches = db.sizes.filter(

                s => waist >= s.wmin &&

                     waist <= s.wmax &&

                     hip >= s.hmin &&

                     hip <= s.hmax

            );

            $('#matchResult').innerHTML =

                matches.length

                    ? matches.map(s => `

                        <p class="pill">

                            🎀 ${esc(s.brand)}

                            ${esc(s.label)}

                        </p>

                    `).join('')

                    : `

                        <p class="muted">

                            目前沒有完全符合的已建尺寸表。

                            建議參考其他版型或實際試穿。

                        </p>

                    `;

            break;

        }


        /* 儲存個人偏好 */

        case 'saveProfile':

            db.profile = {

                name: val('nickname').trim(),

                goal: val('goal')

            };

            save();

            render();

            break;


        /* 匯出個人資料 */

        case 'export': {

            const blob = new Blob(

                [JSON.stringify(db, null, 2)],

                { type: 'application/json' }

            );

            const url = URL.createObjectURL(blob);

            const link = document.createElement('a');

            link.href = url;

            link.download =
                'fitlife-backup-' + today() + '.json';

            link.click();

            setTimeout(

                () => URL.revokeObjectURL(url),

                1000

            );

            break;

        }


        /* 清除會員健康紀錄 */

        case 'reset':

            if (confirm(

                '確定清除所有個人健康紀錄與自訂資料？' +

                '此操作無法復原。'

            )) {

                db = structuredClone(initial);

                parts = [];

                selectedMeal = '';

                save();

                page = 'home';

                render();

            }

            break;

    }

});


/* ========================================
   不在此處執行 render()

   等待 auth.js 完成會員登入，
   再透過 window.fitOpen() 載入資料。
======================================== */
