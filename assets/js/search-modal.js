// 搜索弹窗控制器. 搜索引擎只在用户首次打开弹窗时加载.
const modal = document.getElementById('search-modal');
const openBtn = document.getElementById('search-btn');
const closeBtn = document.getElementById('search-close');
const input = document.getElementById('searchInput');

if (modal && input) {
    let enginePromise;

    const loadSearchEngine = () => {
        if (enginePromise) return enginePromise;

        enginePromise = new Promise((resolve, reject) => {
            // 先重写主题搜索脚本使用的相对索引地址, 再加载脚本.
            const indexUrl = modal.dataset.index;
            const nativeFetch = window.fetch.bind(window);
            window.fetch = (resource, options) => {
                const url = typeof resource === 'string' ? resource : resource?.url;
                if (typeof url === 'string' && /(^|\/)index\.json$/.test(url) && !url.includes('://')) {
                    return nativeFetch(indexUrl, options);
                }
                return nativeFetch(resource, options);
            };

            const script = document.createElement('script');
            script.src = modal.dataset.engine;
            script.onload = resolve;
            script.onerror = () => {
                enginePromise = null;
                reject(new Error('搜索组件加载失败'));
            };
            document.head.append(script);
        });

        return enginePromise;
    };

    const lastFocus = { el: null };
    const open = () => {
        lastFocus.el = document.activeElement;
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        input.focus();
        loadSearchEngine().catch((error) => console.error(error));
    };

    const close = () => {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        lastFocus.el?.focus?.();
    };

    const isOpen = () => modal.classList.contains('open');

    openBtn?.addEventListener('click', open);
    closeBtn?.addEventListener('click', close);
    modal.addEventListener('click', (event) => {
        if (event.target === modal) close();
    });

    document.getElementById('searchResults')?.addEventListener('click', (event) => {
        if (event.target.closest('a')) close();
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) {
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) return;
            event.preventDefault();
            open();
            return;
        }

        if (event.key === 'Escape' && isOpen()) {
            event.preventDefault();
            close();
        }
    });
}
