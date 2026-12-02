
'use strict';

(() => {

    const auth = document.querySelector('#auth');
    const main = document.querySelector('main');
    const aside = document.querySelector('aside');
    const msg = document.querySelector('#authMsg');
    const form = document.querySelector('#authForm');
    const submit = document.querySelector('#authSubmit');

    document.querySelector('#authArt').innerHTML =
        mascot() +
        '<h2>每天一點點，照顧自己 ♡</h2>' +
        '<p>你的私人健康生活手帳 🌷</p>';

    let signup = false;
    let busy = false;
    let active = null;

    function show(text) {
        msg.textContent = text;
    }

    function screen(logged) {
        auth.hidden = logged;
        main.hidden = !logged;
        aside.hidden = !logged;
    }

    screen(false);

    // 切換註冊與登入

    document.querySelector('#authToggle').onclick = () => {

        signup = !signup;

        document.querySelector('#authTitle').textContent =
            signup
            ? '建立你的小日子 🌷'
            : '歡迎回家 ♡';

        submit.textContent =
            signup ? '建立帳號' : '登入';

        document.querySelector('#authToggle').textContent =
            signup
            ? '已有帳號？登入'
            : '還沒有帳號？註冊';

        document.querySelector('#password').autocomplete =
            signup
            ? 'new-password'
            : 'current-password';

        show('');

    };

    // 連接 Supabase

    const c = window.FIT_CONFIG;

    if (
        !window.supabase ||
        !c?.url?.startsWith('https://') ||
        !c.key ||
        c.key.startsWith('YOUR_')
    ) {
        show('尚未完成 Supabase 設定，請檢查 config.js。');
        submit.disabled = true;
        return;
    }

    const client = window.fitClient =
        window.supabase.createClient(c.url, c.key);

    // 載入會員資料

    async function enter(session) {

        if (!session) {

            active = null;
            window.fitClose();
            screen(false);
            return;

        }

        if (active === session.user.id) {
            return;
        }

        screen(false);
        show('正在載入你的小日子…');

        try {

            await window.fitOpen(session.user);

            active = session.user.id;

            form.reset();
            show('');
            screen(true);

            document.querySelector('#syncStatus')
                .textContent = '♡ 雲端帳號已登入';

        } catch (e) {

            show('無法載入資料：' + e.message);

        }

    }

    let chain = Promise.resolve();

    function schedule(session) {

        chain = chain
            .catch(() => {})
            .then(() => enter(session));

        return chain;

    }

    client.auth.onAuthStateChange((event, session) => {

        setTimeout(() => schedule(session), 0);

    });

    // 註冊與登入功能

    form.onsubmit = async e => {

        e.preventDefault();

        if (busy) return;

        busy = true;
        submit.disabled = true;

        show('處理中，請稍候…');

        try {

            const credentials = {

                email: document
                    .querySelector('#email')
                    .value.trim(),

                password: document
                    .querySelector('#password')
                    .value

            };

            const result = signup

                ? await client.auth.signUp({

                    ...credentials,

                    options: {

                        emailRedirectTo:
                            location.origin +
                            location.pathname

                    }

                })

                : await client.auth.signInWithPassword(
                    credentials
                );

            if (result.error) {
                throw result.error;
            }

            if (result.data.session) {

                await schedule(result.data.session);

            } else {

                show(
                    '註冊申請已送出 ♡ 請到電子信箱完成驗證，再回來登入。'
                );

            }

        } catch (e) {

            show('操作未成功：' + e.message);

        } finally {

            busy = false;
            submit.disabled = false;

        }

    };

    // 重新儲存資料

    document.querySelector('#retrySave').onclick =
        async () => {

            try {

                await window.fitRetry();

                document.querySelector('#syncStatus')
                    .textContent = '♡ 已儲存至雲端';

            } catch {

                alert(
                    '無法儲存，請檢查網路或資料庫設定。'
                );

            }

        };

    // 登出功能

    document.querySelector('#logout').onclick =
        async () => {

            try {

                await window.fitFlush();

                const { error } =
                    await client.auth.signOut();

                if (error) throw error;

                await schedule(null);

            } catch (e) {

                alert('登出未完成：' + e.message);

            }

        };

})();
