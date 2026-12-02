
'use strict';

/* =====================================
   小日子 FitLife V4.0
   服裝品牌尺寸資料庫

   所有身體尺寸統一使用 cm
   不將服裝尺寸視為健康標準
===================================== */

(() => {

    const inch = value =>
        Math.round(value * 2.54 * 100) / 100;


    /* =====================================
       品牌資料建立工具
    ===================================== */

    function brand(
        id,
        name,
        region,
        description,
        website,
        sizeGuide,
        charts = []
    ) {

        return {

            id,
            name,
            region,
            description,
            website,
            sizeGuide,
            charts

        };

    }


    function bodyChart(
        name,
        source,
        rows,
        unit = 'cm'
    ) {

        return {

            name,

            category: '女裝下身',

            type: 'body',

            source,

            rows: rows.map(row => ({

                size: String(row[0]),

                waistMin:
                    unit === 'inch'
                        ? inch(row[1])
                        : row[1],

                waistMax:
                    unit === 'inch'
                        ? inch(row[2])
                        : row[2],

                hipMin:
                    unit === 'inch'
                        ? inch(row[3])
                        : row[3],

                hipMax:
                    unit === 'inch'
                        ? inch(row[4])
                        : row[4]

            }))

        };

    }


    /* =====================================
       01. 日系平價品牌
    ===================================== */

    const brands = [

        brand(

            'uniqlo',

            'UNIQLO',

            '日本',

            '日常基本款、牛仔褲、休閒服',

            'https://www.uniqlo.com/tw/',

            'https://faq-tw.uniqlo.com/pkb_Home_UQ_TW?id=kA0Ie000000TOJq',

            [

                {

                    name: '腰圍數字尺寸換算',

                    category: '女裝下身',

                    type: 'waist-label',

                    source:
                        'https://faq-tw.uniqlo.com/pkb_Home_UQ_TW?id=kA0Ie000000TOJq',

                    units: ['inch', 'cm'],

                    note:
                        '僅換算裸身腰圍對應的數字尺寸，' +
                        '實際販售尺寸及臀圍需依商品確認。'

                }

            ]

        ),


        brand(

            'gu',

            'GU',

            '日本',

            '流行平價服飾、裙裝、寬褲',

            'https://www.gu-global.com/tw/zh_TW/',

            'https://www.gu-global.com/tw/zh_TW/feature_sizechart_women.html',

            [

                {

                    name: '腰圍數字尺寸換算',

                    category: '女裝下身',

                    type: 'waist-label',

                    source:
                        'https://www.gu-global.com/tw/zh_TW/feature_sizechart_women.html',

                    units: ['inch', 'cm'],

                    note:
                        '依照商品標示的裸身腰圍選購，' +
                        'XS、S、M、L 仍需確認個別商品。'

                }

            ]

        ),


        brand(

            'muji',

            '無印良品 MUJI',

            '日本',

            '基本款、舒適休閒服',

            'https://www.muji.com/tw/',

            null

        ),


        brand(

            'shimamura',

            '思夢樂',

            '日本',

            '平價服飾與日常穿搭',

            'https://www.shimamura.com.tw/',

            null

        ),


        /* =====================================
           02. 台灣平價服飾
        ===================================== */

        brand(

            'net',

            'NET',

            '台灣',

            '基本款、牛仔褲、上衣、裙裝',

            'https://www.net-fashion.net/',

            null

        ),


        brand(

            'lativ',

            'lativ',

            '台灣',

            '日常基本款、休閒服、運動服',

            'https://www.lativ.com.tw/',

            null

        ),


        brand(

            'pazzo',

            'PAZZO',

            '台灣',

            '流行女裝、牛仔褲、西裝褲',

            'https://www.pazzo.com.tw/',

            'https://www.pazzo.com.tw/zh-tw/market/n/21396',

            [

                {

                    name: '小直筒彈性牛仔九分褲',

                    category: '牛仔褲',

                    type: 'garment-flat',

                    productId: '21396',

                    source:
                        'https://www.pazzo.com.tw/zh-tw/market/n/21396',

                    rows: [

                        {

                            size: 'L',

                            waistFlat: 36,

                            hipFlat: 46,

                            length: 97

                        }

                    ],

                    complete: false,

                    note:
                        '目前僅確認部分商品尺寸。' +
                        '不可直接推論其他尺碼或款式。'

                }

            ]

        ),


        brand(

            'queenshop',

            'QUEEN SHOP',

            '台灣',

            '休閒女裝、寬褲、短裙',

            'https://www.queenshop.com.tw/',

            'https://photo.queenshop.com.tw/04100796/04100796.html'

        ),


        brand(

            'meierq',

            'MEIER.Q',

            '台灣',

            '簡約女裝、上衣、西裝褲',

            'https://www.meierq.com/',

            null

        ),


        brand(

            'airspace',

            'AIR SPACE',

            '台灣',

            '流行女裝、洋裝、牛仔褲',

            'https://www.airspace.com.tw/',

            null

        ),


        brand(

            'ob',

            'OB嚴選',

            '台灣',

            '多尺碼女裝及日常服飾',

            'https://www.obdesign.com.tw/',

            null

        ),


        brand(

            'sonice',

            'SO NICE',

            '台灣',

            '女裝、上衣、裙裝',

            'https://www.sonice.com.tw/',

            null

        ),


        brand(

            'iroo',

            'iROO',

            '台灣',

            '流行女裝與通勤服飾',

            'https://www.iroo.com/',

            null

        ),


        brand(

            'mercci22',

            'Mercci22',

            '台灣',

            '流行女裝與日常穿搭',

            'https://www.mercci22.com/',

            null

        ),


        brand(

            'tokyo',

            '東京著衣',

            '台灣',

            '平價流行女裝',

            null,

            null

        ),


        brand(

            'daf',

            'D+AF',

            '台灣',

            '女鞋、靴子與鞋款尺寸',

            'https://www.daf-shoes.com/',

            null

        ),


        /* =====================================
           03. 國際服飾品牌
        ===================================== */

        brand(

            'hm',

            'H&M',

            '瑞典',

            '平價上衣、牛仔褲、裙裝',

            'https://www.hm.com/',

            'https://id.hm.com/en/pages/size-guide-ladies-lower-body-garments',

            [

                bodyChart(

                    '印尼站女裝下身 EU 尺寸',

                    'https://id.hm.com/en/pages/size-guide-ladies-lower-body-garments',

                    [

                        ['EU 32', 22.75, 24.5, 31, 32.75],

                        ['EU 34', 24.5, 26, 32.75, 34.25],

                        ['EU 36', 26, 27.5, 34.25, 35.75],

                        ['EU 38', 27.5, 29, 35.75, 37.25],

                        ['EU 40', 29, 30.75, 37.25, 38.5],

                        ['EU 42', 30.75, 32.5, 38.5, 39.5],

                        ['EU 44', 32.5, 34.5, 39.5, 40.75],

                        ['EU 46', 34.5, 36.5, 40.75, 42.25],

                        ['EU 48', 36.5, 39, 42.25, 44.25],

                        ['EU 50', 39, 41.25, 44.25, 46.25],

                        ['EU 52', 41.25, 43.75, 46.25, 48.25],

                        ['EU 54', 43.75, 46.25, 48.25, 50.5],

                        ['EU 56', 46.25, 49, 50.5, 52.75],

                        ['EU 58', 49, 51.75, 52.75, 55]

                    ],

                    'inch'

                )

            ]

        ),


        brand(

            'zara',

            'ZARA',

            '西班牙',

            '流行服飾、通勤服、牛仔褲',

            'https://www.zara.com/tw/',

            null

        ),


        brand(

            'mango',

            'MANGO',

            '西班牙',

            '通勤女裝、洋裝及西裝褲',

            'https://shop.mango.com/',

            'https://shop.mango.com/cn/en/size-guide'

        ),


        brand(

            'gap',

            'GAP',

            '美國',

            '基本款、休閒服及牛仔褲',

            'https://www.gap.com/',

            null

        ),


        brand(

            'levis',

            "Levi's",

            '美國',

            '牛仔褲與丹寧服飾',

            'https://www.levi.com/',

            'https://levi.com.sg/pages/women-sizechart-bottoms'

        ),


        /* =====================================
           04. 運動服飾品牌
        ===================================== */

        brand(

            'nike',

            'Nike',

            '美國',

            '運動服、內搭褲、運動短褲',

            'https://www.nike.com/tw/',

            'https://www.nike.com/tw/size-fit/womens-bottoms-asian-alpha',

            [

                bodyChart(

                    '女款亞洲尺寸下身',

                    'https://www.nike.com/tw/size-fit/womens-bottoms-asian-alpha',

                    [

                        ['XXS', 24.5, 26, 33, 34],

                        ['XS', 26, 27, 34, 35],

                        ['S', 27, 28, 35, 36.5],

                        ['M', 28, 29.5, 36.5, 38],

                        ['L', 29.5, 31.5, 38, 40],

                        ['XL', 31.5, 33.5, 40, 42],

                        ['XXL', 33.5, 35.5, 42, 44]

                    ],

                    'inch'

                )

            ]

        ),


        brand(

            'adidas',

            'adidas',

            '德國',

            '運動服、運動長褲及短褲',

            'https://www.adidas.com.tw/',

            'https://www.adidas.co.uk/help/size_charts/women-pants_shorts',

            [

                bodyChart(

                    '英國站女裝下身尺寸',

                    'https://www.adidas.co.uk/help/size_charts/women-pants_shorts',

                    [

                        ['2XS', 22, 23.5, 31.5, 33],

                        ['XS', 24, 26, 33.5, 35.5],

                        ['S', 26.5, 28.5, 36, 38],

                        ['M', 29, 31, 38.5, 40.5],

                        ['L', 31.5, 33.5, 41, 43],

                        ['XL', 34, 37, 43.5, 46],

                        ['2XL', 37.5, 41, 46.5, 49]

                    ],

                    'inch'

                )

            ]

        ),


        brand(

            'decathlon',

            '迪卡儂 DECATHLON',

            '法國',

            '平價運動服及機能服飾',

            'https://www.decathlon.tw/',

            null

        ),


        brand(

            'lululemon',

            'lululemon',

            '加拿大',

            '瑜珈服、運動內搭褲',

            'https://www.lululemon.com.hk/en-tw/',

            'https://www.lululemon.com.hk/en-tw/content/global-size-guide/global-all-size-guide.html'

        )

    ];


    /* =====================================
       05. 品牌搜尋
    ===================================== */

    function searchBrands(keyword = '') {

        const query = String(keyword)
            .trim()
            .toLowerCase();

        return brands.filter(item =>

            [

                item.id,

                item.name,

                item.region,

                item.description

            ]

            .join(' ')

            .toLowerCase()

            .includes(query)

        );

    }


    /* =====================================
       06. 裸身尺寸比對
    ===================================== */

    function matchBody(chart, measurements) {

        const waist =
            Number(measurements.waist);

        const hip =
            Number(measurements.hip);

        if (

            !Number.isFinite(waist) ||

            !Number.isFinite(hip) ||

            waist <= 0 ||

            hip <= 0 ||

            chart.type !== 'body'

        ) {

            return {

                status: 'missing',

                matches: []

            };

        }

        const matches = chart.rows.filter(row =>

            waist >= row.waistMin &&

            waist <= row.waistMax &&

            hip >= row.hipMin &&

            hip <= row.hipMax

        );

        return {

            status:
                matches.length
                    ? 'matched'
                    : 'check-fit',

            matches,

            waistMatches:
                chart.rows.filter(row =>

                    waist >= row.waistMin &&

                    waist <= row.waistMax

                ),

            hipMatches:
                chart.rows.filter(row =>

                    hip >= row.hipMin &&

                    hip <= row.hipMax

                )

        };

    }


    /* =====================================
       07. 腰圍數字尺寸換算
    ===================================== */

    function waistLabel(waist) {

        const value = Number(waist);

        if (

            !Number.isFinite(value) ||

            value <= 0

        ) {

            return null;

        }

        return {

            cm: Math.round(value * 10) / 10,

            inch:
                Math.round(value / 2.54 * 10) / 10,

            note:
                '僅為單位換算，並非保證適穿的商品尺寸。'

        };

    }


    /* =====================================
       08. 商品平量尺寸比較
    ===================================== */

    function compareGarment(
        garment,
        measurements
    ) {

        const waist = Number(
            measurements.waist
        );

        const hip = Number(
            measurements.hip
        );

        if (

            !Number.isFinite(waist) ||

            !Number.isFinite(hip) ||

            waist <= 0 ||

            hip <= 0 ||

            !Number.isFinite(garment.waistFlat) ||

            !Number.isFinite(garment.hipFlat)

        ) {

            return null;

        }

        const garmentWaist =
            garment.waistFlat * 2;

        const garmentHip =
            garment.hipFlat * 2;

        return {

            size: garment.size,

            garmentWaist,

            garmentHip,

            waistDifference:
                Math.round(
                    (garmentWaist - waist) * 10
                ) / 10,

            hipDifference:
                Math.round(
                    (garmentHip - hip) * 10
                ) / 10,

            note:
                '商品平量與裸身圍度的差異，' +
                '需搭配布料彈性、腰線位置、' +
                '版型及穿著舒適度判斷。'

        };

    }


    /* =====================================
       09. 對外提供品牌資料庫
    ===================================== */

    window.FIT_BRANDS = {

        version: '1.0',

        checkedAt: '2026-12-02',

        brands,

        searchBrands,

        matchBody,

        waistLabel,

        compareGarment

    };

    console.log(

        'FitLife Brands Database Loaded:',

        brands.length + ' brands'

    );

})();
