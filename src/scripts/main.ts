import { initPortfolio } from './portfolio';
import { retroAudio } from './retroAudio';
import { initKonamiCode, initLogoOverclock, initDevToolsApi, initFooterMascot } from './easterEggs';

// Developer Console Easter Egg Welcome Banner (immediate execution on script load)
if (typeof window !== 'undefined' && !(window as any).__consoleBannerPrinted) {
    (window as any).__consoleBannerPrinted = true;
    console.log(
        "%c  ___ _   _____  ____  _______    __   ___ ___ _  _ \n /   \\ \\ / / _ \\/  _ \\/ __/\\ \\  / /  / _ \\ _ ) || |\n/ /_\\ \\ V / ___/  / // _\\   \\ \\/ /  | // / _ \\_  _|\n/_/   \\_\\_/_/   \\____/___/    \\__/    \\___|___/ |_| \n\n%c🕹️ AVP-DEV CYBERNETIC WEB & AI SYSTEMS // 198X\n%c⚡ Press [ ~ ] or click CLI button to open interactive Terminal.\n⭐ Type %cavp.help()%c in console for secret developer commands & cheats!",
        "color: #ff007f; font-weight: bold; font-family: monospace; font-size: 11px;",
        "color: #00f0ff; font-weight: bold; font-size: 12px;",
        "color: #ffe600; font-family: monospace; font-size: 11px;",
        "color: #00ff88; font-weight: bold; font-family: monospace; font-size: 12px; text-decoration: underline;",
        "color: #ffe600; font-family: monospace; font-size: 11px;"
    );
    initDevToolsApi();
}

// Делегирование событий мобильного меню.
// Вешаем один раз на document — работает при View Transitions (DOM пересоздаётся),
// а повторные вызовы initializePage() не создают дубликатов обработчиков.
let mobileMenuReady = false;
function setupMobileMenu() {
    if (mobileMenuReady) return;
    mobileMenuReady = true;

    const toggleMenu = (open?: boolean) => {
        const mobileNav = document.querySelector('.mobile-nav');
        const mobileOverlay = document.querySelector('.mobile-nav-overlay');
        if (!mobileNav || !mobileOverlay) return;

        const isOpen = open ?? !mobileNav.classList.contains('open');
        mobileNav.classList.toggle('open', isOpen);
        document.querySelectorAll('.burger-menu').forEach(b => {
            b.classList.toggle('open', isOpen);
            b.setAttribute('aria-expanded', String(isOpen));
        });
        mobileOverlay.classList.toggle('visible', isOpen);
        document.body.classList.toggle('modal-open', isOpen);
    };

    document.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;

        // Бургер: открыть/закрыть меню
        if (target.closest('.burger-menu')) {
            e.stopPropagation();
            toggleMenu();
            return;
        }

        // Оверлей или явная кнопка закрытия (bottom sheet) — закрыть
        if (target.closest('.mobile-nav-overlay') || target.closest('[data-close-menu]')) {
            toggleMenu(false);
            return;
        }

        // Ссылка в мобильном меню: закрыть после перехода
        const mobileNav = document.querySelector('.mobile-nav');
        if (mobileNav?.classList.contains('open') && mobileNav.contains(target)) {
            const link = target.closest('a, [data-open-terminal], [data-open-arcade]');
            if (link && !target.closest('.mobile-accordion-trigger')) {
                toggleMenu(false);
            }
        }
    });

    // Esc — закрыть мобильное меню и вернуть фокус на бургер
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const mobileNav = document.querySelector('.mobile-nav');
            if (mobileNav?.classList.contains('open')) {
                toggleMenu(false);
                (document.querySelector('.burger-menu') as HTMLElement | null)?.focus();
            }
        }
    });

    // Focus trap — удержание Tab внутри открытого мобильного меню
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        const mobileNav = document.querySelector('.mobile-nav.open') as HTMLElement | null;
        if (!mobileNav) return;
        const focusables = mobileNav.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (e.shiftKey) {
            if (active === first) {
                e.preventDefault();
                last.focus();
            }
        } else {
            if (active === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });

    // --- DESKTOP NAV DROPDOWN: hover на мыши, тап/клавиатура на тач-устройствах ---
    const dropdownWraps = Array.from(document.querySelectorAll<HTMLElement>('.site-header__dropdown-wrap'));
    const dropdownLink = (wrap: HTMLElement) => wrap.querySelector<HTMLAnchorElement>('.site-header__link--dropdown');
    const closeDropdowns = (except?: HTMLElement) => {
        dropdownWraps.forEach((wrap) => {
            if (wrap === except) return;
            wrap.classList.remove('open');
            dropdownLink(wrap)?.setAttribute('aria-expanded', 'false');
        });
    };
    const coarsePointer = () => window.matchMedia('(hover: none), (pointer: coarse)').matches;

    dropdownWraps.forEach((wrap) => {
        const link = dropdownLink(wrap);
        if (!link) return;
        link.setAttribute('aria-expanded', 'false');
        link.addEventListener('click', (event) => {
            // На устройствах без hover меню не раскрывается само: первый тап
            // открывает список, повторный тап по пункту ведёт на страницу.
            if (!coarsePointer()) return;
            if (wrap.classList.contains('open')) return;
            event.preventDefault();
            closeDropdowns(wrap);
            wrap.classList.add('open');
            link.setAttribute('aria-expanded', 'true');
        });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        const openWrap = document.querySelector<HTMLElement>('.site-header__dropdown-wrap.open');
        if (!openWrap) return;
        openWrap.classList.remove('open');
        const link = dropdownLink(openWrap);
        link?.setAttribute('aria-expanded', 'false');
        link?.blur();
    });

    document.addEventListener('click', (event) => {
        if ((event.target as HTMLElement).closest('.site-header__dropdown-wrap')) return;
        closeDropdowns();
    });

    // --- MOBILE ACCORDION (делегирование) ---
    document.addEventListener('click', (e) => {
        const toggle = (e.target as HTMLElement).closest('.mobile-accordion-toggle');
        if (!toggle) return;
        e.stopPropagation();
        e.preventDefault();
        const item = toggle.closest('.mobile-accordion-item');
        const isActive = item ? item.classList.toggle('active') : toggle.classList.toggle('active');
        toggle.setAttribute('aria-expanded', isActive.toString());
    });
}

function initializePage() {
    if ((document as any).__avpInitDone) return;
    (document as any).__avpInitDone = true;

    // --- THEME & RETRO MODE SWITCHER ---
    let currentTheme = localStorage.getItem('theme') || 'dark-theme';
    let currentMode = localStorage.getItem('theme_mode') || 'modern';

    function updateModeSwitcherButtons(isRetro: boolean) {
        const isRu = document.documentElement.lang === 'ru';
        document.querySelectorAll('.mode-switcher').forEach(btn => {
            const labelDefault = btn.querySelector('.label-default') as HTMLElement | null;
            const labelEl = btn.querySelector('.mode-toggle-label') as HTMLElement | null;
            const iconEl = btn.querySelector('i');
            const targetText = isRetro 
                ? (isRu ? 'ОБЫЧНЫЙ' : 'MODERN') 
                : (isRu ? 'РЕТРО' : 'RETRO');

            if (labelDefault) {
                labelDefault.textContent = targetText;
            } else if (labelEl) {
                labelEl.textContent = targetText;
            }

            if (iconEl) {
                iconEl.className = isRetro 
                    ? 'fa-solid fa-cube' 
                    : 'fa-solid fa-gamepad';
            }
        });
    }

    function loadRetroFonts() {
        if ((window as any).__retroFontsLoaded) return;
        (window as any).__retroFontsLoaded = true;
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Press+Start+2P&display=swap';
        document.head.appendChild(link);
    }

    function applyThemeClasses(theme: string, isRetro: boolean) {
        if (isRetro) {
            loadRetroFonts();
            document.documentElement.classList.add('retro-mode', 'dark-theme');
            document.documentElement.classList.remove('light-theme');
            document.documentElement.style.colorScheme = 'dark';
        } else {
            document.documentElement.classList.remove('retro-mode');
            if (theme === 'dark-theme') {
                document.documentElement.classList.add('dark-theme');
                document.documentElement.classList.remove('light-theme');
                document.documentElement.style.colorScheme = 'dark';
            } else {
                document.documentElement.classList.add('light-theme');
                document.documentElement.classList.remove('dark-theme');
                document.documentElement.style.colorScheme = 'light';
            }
        }

        // Иконки переключателя не пересоздаются: показ управляется темой через CSS.
        document.querySelectorAll<HTMLElement>('.theme-switcher').forEach(switcher => {
            const isLight = theme === 'light-theme';
            switcher.dataset.activeTheme = isLight ? 'light' : 'dark';
            switcher.setAttribute('aria-pressed', String(isLight));
            const state = switcher.querySelector<HTMLElement>('[data-theme-state]');
            if (state) state.textContent = isLight ? 'light' : 'dark';
        });

        updateModeSwitcherButtons(isRetro);
    }

    applyThemeClasses(currentTheme, currentMode === 'retro');

    if (!(document as any).__themeListenerReady) {
        (document as any).__themeListenerReady = true;

        // Modern Light / Dark Theme Switcher
        document.addEventListener('click', (e) => {
            if (!(e.target as HTMLElement).closest('.theme-switcher')) return;
            const newTheme = document.documentElement.classList.contains('dark-theme') ? 'light-theme' : 'dark-theme';
            const isRetro = document.documentElement.classList.contains('retro-mode');

            document.body.classList.add('theme-transitioning');
            localStorage.setItem('theme', newTheme);
            applyThemeClasses(newTheme, isRetro);
            document.dispatchEvent(new CustomEvent('theme:changed', { detail: { theme: newTheme } }));

            setTimeout(() => {
                document.body.classList.remove('theme-transitioning');
            }, 400);
        });

        // Сегментированный переключатель темы (мобильное меню): явный выбор
        document.addEventListener('click', (e) => {
            const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-theme-set]');
            if (!btn) return;
            const newTheme = btn.dataset.themeSet === 'light' ? 'light-theme' : 'dark-theme';
            const isRetro = document.documentElement.classList.contains('retro-mode');
            localStorage.setItem('theme', newTheme);
            document.body.classList.add('theme-transitioning');
            applyThemeClasses(newTheme, isRetro);
            document.dispatchEvent(new CustomEvent('theme:changed', { detail: { theme: newTheme } }));
            setTimeout(() => {
                document.body.classList.remove('theme-transitioning');
            }, 400);
        });

        // Retro Mode Switcher (with tactile press, CRT Glitch / Flash effect & SFX)
        document.addEventListener('click', (e) => {
            const btn = (e.target as HTMLElement).closest('.mode-switcher') as HTMLElement | null;
            if (!btn) return;
            const isCurrentlyRetro = document.documentElement.classList.contains('retro-mode');
            const targetRetro = !isCurrentlyRetro;
            const savedTheme = localStorage.getItem('theme') || 'dark-theme';

            // Tactile Inset Press effect (120ms)
            btn.classList.add('is-pressed');
            setTimeout(() => btn.classList.remove('is-pressed'), 140);

            // Add CRT screen glitch / flash transition & SFX
            document.documentElement.classList.add('crt-mode-transition');
            if (targetRetro) {
                retroAudio.playCoinInsert();
            } else {
                retroAudio.playWarp();
            }

            localStorage.setItem('theme_mode', targetRetro ? 'retro' : 'modern');
            applyThemeClasses(savedTheme, targetRetro);
            updateRetroTitle(targetRetro);
            updateRetroFavicon(targetRetro);
            document.dispatchEvent(new CustomEvent('theme:mode-changed', { detail: { isRetro: targetRetro } }));

            setTimeout(() => {
                document.documentElement.classList.remove('crt-mode-transition');
            }, 350);
        });

        // Dynamic 8-Bit Pixel Favicon Switcher
        const defaultFavicon = document.querySelector("link[rel~='icon']")?.getAttribute('href') || '/favicon.svg';
        const retroFavicon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' fill='%23080612' rx='3'/%3E%3Cpath fill='%23ff007f' d='M3 2h2v2H3zm8 0h2v2h-2zM4 4h8v2H4zM2 6h12v4H2zm2 4h2v2H4zm6 0h2v2h-2zM3 12h3v2H3zm7 0h3v2h-3z'/%3E%3Cpath fill='%2300f0ff' d='M5 7h2v2H5zm4 0h2v2H9z'/%3E%3C/svg%3E";

        function updateRetroFavicon(isRetro: boolean) {
            let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
            if (!link) {
                link = document.createElement('link');
                link.rel = 'icon';
                document.head.appendChild(link);
            }
            link.href = isRetro ? retroFavicon : defaultFavicon;
        }

        // Dynamic Retro Browser Tab Title Ticker
        let titleInterval: number | null = null;
        let originalTitle = document.title;

        function updateRetroTitle(isRetro: boolean) {
            if (titleInterval) {
                clearInterval(titleInterval);
                titleInterval = null;
            }

            if (!isRetro) {
                if (originalTitle) document.title = originalTitle;
                return;
            }

            if (!originalTitle) originalTitle = document.title;
            const isRu = document.documentElement.lang === 'ru';
            const titles = isRu
                ? [
                    '🕹️ AVP-DEV // [ 1P: ГОТОВ ]',
                    '⚡ AVP-DEV // [ 999,990 ОЧКОВ ]',
                    '👾 AVP-DEV // [ КИБЕР-ИНЖЕНЕРИЯ ]',
                    '🚀 AVP-DEV // [ ВСТАВЬТЕ МОНЕТУ ]'
                ]
                : [
                    '🕹️ AVP-DEV // [ 1P: READY ]',
                    '⚡ AVP-DEV // [ 999,990 PTS ]',
                    '👾 AVP-DEV // [ CYBER ENGINEERING ]',
                    '🚀 AVP-DEV // [ INSERT COIN ]'
                ];

            let tIndex = 0;
            document.title = titles[0];
            titleInterval = window.setInterval(() => {
                if (!document.documentElement.classList.contains('retro-mode')) {
                    if (titleInterval) clearInterval(titleInterval);
                    document.title = originalTitle;
                    return;
                }
                if (document.hidden) {
                    document.title = isRu ? '👾 AVP-DEV // [ ВЕРНИТЕСЬ В ИГРУ ]' : '👾 AVP-DEV // [ RESUME GAME ]';
                    return;
                }
                tIndex = (tIndex + 1) % titles.length;
                document.title = titles[tIndex];
            }, 2600);
        }

        // Developer Console Easter Egg Welcome Banner
        function printConsoleBanner() {
            if ((window as any).__consoleBannerPrinted) return;
            (window as any).__consoleBannerPrinted = true;
            console.log(
                "%c  ___ _   _____  ____  _______    __   ___ ___ _  _ \n /   \\ \\ / / _ \\/  _ \\/ __/\\ \\  / /  / _ \\ _ ) || |\n/ /_\\ \\ V / ___/  / // _\\   \\ \\/ /  | // / _ \\_  _|\n/_/   \\_\\_/_/   \\____/___/    \\__/    \\___|___/ |_| \n\n%c🕹️ AVP-DEV CYBERNETIC WEB & AI SYSTEMS // 198X\n%c⚡ Press [ ~ ] or click CLI button to open interactive Terminal.\n⭐ Try commands: hire, quote, matrix, godmode, skills",
                "color: #ff007f; font-weight: bold; font-family: monospace; font-size: 11px;",
                "color: #00f0ff; font-weight: bold; font-size: 12px;",
                "color: #ffe600; font-family: monospace; font-size: 11px;"
            );
        }
        printConsoleBanner();

        // Hotkey: `~` (Tilde / Backquote) to open/toggle Retro Terminal Modal across all layouts
        document.addEventListener('keydown', (e) => {
            const isTilde = e.code === 'Backquote' || 
                            e.keyCode === 192 || 
                            (e as any).which === 192 || 
                            e.key === '`' || 
                            e.key === '~' || 
                            e.key === 'ё' || 
                            e.key === 'Ё' || 
                            e.key === '§' || 
                            e.key === 'Dead';

            if (isTilde) {
                const target = e.target as HTMLElement;
                if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
                    return;
                }
                e.preventDefault();
                document.dispatchEvent(new CustomEvent('open-retro-terminal'));
            }
        });

        // Initialize on start if already in retro mode
        if (currentMode === 'retro') {
            updateRetroTitle(true);
            updateRetroFavicon(true);
        }

        document.addEventListener('visibilitychange', () => {
            if (document.documentElement.classList.contains('retro-mode')) {
                const isRu = document.documentElement.lang === 'ru';
                if (document.hidden) {
                    document.title = isRu ? '👾 AVP-DEV // [ ВЕРНИТЕСЬ В ИГРУ ]' : '👾 AVP-DEV // [ RESUME GAME ]';
                }
            }
        });
    }

    // --- MOBILE MENU (event delegation: устойчив к View Transitions и двойной инициализации) ---
    setupMobileMenu();

    // --- MODALS ---
    function setupModals() {
        const modals = document.querySelectorAll('.feedback-modal-overlay');

        const openModal = (modalId: string) => {
            const modal = document.getElementById(modalId);
            if (!modal) return;
            document.body.classList.add('modal-open');
            modal.classList.add('visible');
        };

        const closeModal = (modal: HTMLElement) => {
            document.body.classList.remove('modal-open');
            modal.classList.remove('visible');
        };

        document.addEventListener('modal:open', (e) => {
            if (e.detail && e.detail.modalId) {
                openModal(e.detail.modalId);
            }
        });

        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                const target = e.target as HTMLElement;
                if (target === modal || target.closest('.close-modal-btn') || target.closest('.cta-button')) {
                    closeModal(modal as HTMLElement);
                }
            });
        });
    }
    setupModals();

    // --- FADE IN ANIMATION ---
    // Fallback: если observer не сработает (гонка с module-скриптом), показываем всё сразу
    document.querySelectorAll('.fade-in').forEach(el => el.classList.add('visible'));
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

    // --- PORTFOLIO ---
    initPortfolio();

    // --- COOKIE BANNER ---
    const cookieBanner = document.getElementById('cookie-banner');
    const acceptBtn = document.getElementById('cookie-accept-btn');

    if (cookieBanner && acceptBtn) {
        const setCookie = (name: string, value: string, days: number) => {
            let expires = "";
            if (days) {
                const date = new Date();
                date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
                expires = "; expires=" + date.toUTCString();
            }
            document.cookie = name + "=" + (value || "") + expires + "; path=/; SameSite=Lax; Secure";
        };

        const getCookie = (name: string) => {
            const nameEQ = name + "=";
            const ca = document.cookie.split(';');
            for (let i = 0; i < ca.length; i++) {
                let c = ca[i];
                while (c.charAt(0) === ' ') c = c.substring(1, c.length);
                if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
            }
            return null;
        };

        if (!getCookie('cookie_consent')) {
            setTimeout(() => {
                cookieBanner.classList.add('show');
            }, 1500);
        }

        acceptBtn.addEventListener('click', () => {
            setCookie('cookie_consent', 'true', 365);
            cookieBanner.classList.remove('show');
        });
    }

    // --- SCROLL TO TOP ---
    const scrollToTopBtn = document.querySelector('.scroll-to-top') as HTMLElement | null;
    if (scrollToTopBtn) {
        window.addEventListener('scroll', () => {
            const shouldBeVisible = window.scrollY > window.innerHeight;
            scrollToTopBtn.classList.toggle('visible', shouldBeVisible);
        }, { passive: true });
    }

    // --- HEADER SCROLL ---
    const header = document.querySelector('header');
    if (header) {
        window.addEventListener('scroll', () => {
            header.classList.toggle('scrolled', window.scrollY > 20);
        }, { passive: true });
    }

    // --- FOOTER YEAR ---
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear().toString();
    }

    // --- FAQ EXCLUSIVE ACCORDION ---
    const faqs = document.querySelectorAll('.faq-item') as NodeListOf<HTMLDetailsElement>;
    faqs.forEach(faq => {
        faq.addEventListener('toggle', () => {
            if (faq.open) {
                faqs.forEach(otherFaq => {
                    if (otherFaq !== faq && otherFaq.open) {
                        otherFaq.open = false;
                    }
                });
            }
        });
    });
    // --- LIGHTBOX ---
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img') as HTMLImageElement;
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.querySelector('.lightbox-close');

    if (lightbox && lightboxImg && lightboxClose) {
        const openLightbox = (src: string, captionText: string) => {
            lightbox.classList.add('loading');
            lightboxImg.style.opacity = '0';

            lightboxImg.onload = () => {
                lightbox.classList.remove('loading');
                lightboxImg.style.opacity = '1';
            };

            lightboxImg.src = src;
            if (lightboxCaption) {
                // Use textContent to prevent XSS via figcaption content
                lightboxCaption.textContent = captionText;
            }
            lightbox.classList.add('visible');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.classList.add('modal-open');
        };

        const closeLightbox = () => {
            lightbox.classList.remove('visible');
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('modal-open');
            setTimeout(() => { lightboxImg.src = ''; }, 300);
        };

        const triggers = document.querySelectorAll('.lightbox-trigger');
        triggers.forEach(trigger => {
            trigger.addEventListener('click', () => {
                const img = trigger as HTMLImageElement;
                const src = trigger.getAttribute('data-lightbox') || img.src;
                const figure = trigger.closest('figure');
                // Use textContent to prevent XSS via innerHTML
                const caption = figure ? figure.querySelector('figcaption')?.textContent : '';
                openLightbox(src, caption || '');
            });
        });

        lightboxClose.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.classList.contains('visible')) {
                closeLightbox();
            }
        });
    }

    // --- CYBERNETIC EASTER EGGS SUITE ---
    initKonamiCode();
    initLogoOverclock();
    initFooterMascot();

    // --- EXTERNAL LINKS: OPEN IN NEW TAB ---
    updateExternalLinks();
    setupExternalLinksDelegation();
}

let externalLinksDelegated = false;
function setupExternalLinksDelegation() {
    if (externalLinksDelegated) return;
    externalLinksDelegated = true;

    document.addEventListener('click', (e) => {
        const target = (e.target as HTMLElement)?.closest('a');
        if (!target) return;
        const href = target.getAttribute('href');
        if (href && (href.startsWith('http://') || href.startsWith('https://'))) {
            try {
                const url = new URL(href, window.location.origin);
                if (url.hostname && url.hostname !== window.location.hostname) {
                    target.setAttribute('target', '_blank');
                    target.setAttribute('rel', 'noopener noreferrer');
                }
            } catch (_) {}
        }
    }, { capture: true });
}

function updateExternalLinks() {
    const links = document.querySelectorAll<HTMLAnchorElement>('a[href^="http://"], a[href^="https://"]');
    links.forEach(link => {
        try {
            const url = new URL(link.href, window.location.origin);
            if (url.hostname && url.hostname !== window.location.hostname) {
                link.setAttribute('target', '_blank');
                link.setAttribute('rel', 'noopener noreferrer');
            }
        } catch (_) {}
    });
}

let arcadeSignalInterval: any = null;
let arcadeSignalInitialTimeout: any = null;

function triggerArcadeSignal() {
    const isRetro = document.documentElement.classList.contains('retro-mode');
    if (isRetro || document.hidden) return;

    document.querySelectorAll('.retro-mode-toggle').forEach(btn => {
        if (btn.matches(':hover') || btn.classList.contains('is-pressed')) return;
        btn.classList.add('arcade-signal-active');
        setTimeout(() => {
            btn.classList.remove('arcade-signal-active');
        }, 1800);
    });
}

function setupArcadeButtonSignal() {
    // Disabled periodic signal flashing in modern mode
    if (arcadeSignalInterval) clearInterval(arcadeSignalInterval);
    if (arcadeSignalInitialTimeout) clearTimeout(arcadeSignalInitialTimeout);
}

function run() {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initializePage();
        }, { once: true });
    } else {
        initializePage();
    }
}

document.addEventListener("astro:page-load", () => {
    (document as any).__avpInitDone = false;
    initializePage();
    setupArcadeButtonSignal();
});
run();