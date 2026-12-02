
(async () => {

    const response = await fetch(
        'https://raw.githubusercontent.com/18yij/losefat/main/app.js',
        { cache: 'no-store' }
    );

    if (!response.ok) {
        throw new Error('無法取得原始 app.js');
    }

    let code = await response.text();

    function replaceOnce(pattern, replacement) {

        if (!pattern.test(code)) {
            throw new Error(
                '找不到需要修改的原始程式碼，已停止更新。'
            );
        }

        code = code.replace(pattern, replacement);

    }

    // 01. 擴充身體測量欄位

    replaceOnce(
        /const fields\s*=\s*\[[\s\S]*?\];/,
        `const fields = [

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

];`
    );


    // 02. 修正身體數據被覆蓋的問題

    replaceOnce(
        /db\.body\s*=\s*db\.body\.filter\(\s*x\s*=>\s*x\.date\s*!==\s*date\s*\);\s*add\('body',\s*record\);/,
        `const existingBody = db.body.find(
                x => x.date === date
            );

            if (existingBody) {

                Object.assign(existingBody, record);

            } else {

                db.body.push({

                    id: id(),

                    date,

                    ...record

                });

            }

            save();

            render();`
    );


    // 03. 保留個人基礎代謝設定

    replaceOnce(
        /db\.profile\s*=\s*\{\s*name:\s*val\('nickname'\)\.trim\(\),\s*goal:\s*val\('goal'\)\s*\};/,
        `db.profile = {

                ...db.profile,

                name: val('nickname').trim(),

                goal: val('goal')

            };`
    );


    // 04. 更新版本名稱

    code = code.replace(
        '小日子 FitLife V2.0',
        '小日子 FitLife V4.0'
    );


    // 05. 檢查 JavaScript 語法

    new Function(code);


    // 06. 顯示並複製完整程式碼

    console.log(code);

    copy(code);

    console.log(
        '完整新版 app.js 已複製至剪貼簿'
    );

    console.log(
        '總行數：' + code.split('\n').length
    );

})();
