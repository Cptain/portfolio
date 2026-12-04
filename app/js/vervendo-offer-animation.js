(() => {
    const animation = document.querySelector('[data-vervendo-animation]');
    const panelHost = animation?.querySelector('[data-animation-panels]');
    if (!animation || !panelHost) return;
    const gsapAvailable = typeof gsap !== 'undefined';
    const replayButton = document.querySelector('[data-animation-replay]');

    const panelFiles = [
        'vervendo_success-panel.xml',
        'vervendo_request-panel.xml',
        'vervendo_wait-panel.xml',
        'vervendo_offer-panel.xml',
        'vervendo_browse-panel.xml'
    ];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const verticalLayout = window.matchMedia('(max-width: 991px)');
    const panelSources = new Map();
    let timeline;
    let observer;
    let renderVersion = 0;

    const loadPanels = async (vertical) => {
        const parser = new DOMParser();
        const files = vertical
            ? ['success_panel.svg', 'request_panel.svg', 'email_panel.svg', 'offer_panel.svg', 'browse_panel.svg'].map(file => `vertical/${file}`)
            : panelFiles;
        const sources = await Promise.all(files.map(file => {
            if (!panelSources.has(file)) {
                panelSources.set(file, fetch(`img/project/vervendo/offer-animation/${file}`).then(async response => {
                    if (!response.ok) throw new Error(`Could not load ${file}`);
                    const source = parser.parseFromString(await response.text(), 'image/svg+xml');
                    if (source.querySelector('parsererror')) throw new Error(`Invalid SVG: ${file}`);
                    return source;
                }));
            }
            return panelSources.get(file);
        }));
        return sources;
    };

    const renderAnimation = async () => {
        const version = ++renderVersion;
        const vertical = verticalLayout.matches;
        const sources = await loadPanels(vertical);
        if (version !== renderVersion) return;

        observer?.disconnect();
        timeline?.kill();
        panelHost.replaceChildren();

        sources.forEach((source, index) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'vervendo-ui-animation__panel';
            wrapper.append(document.importNode(source.documentElement, true));
            wrapper.setAttribute('aria-hidden', 'true');
            wrapper.dataset.panel = panelFiles[index].replace('vervendo_', '').replace('-panel.xml', '');
            panelHost.append(wrapper);
        });

        if (reducedMotion || !gsapAvailable) {
            if (replayButton) replayButton.hidden = true;
            return;
        }

        timeline = gsap.timeline({ paused: true }).timeScale(1.5);
        const panelEntrance = vertical ? { scale: 1, transformOrigin: '50% 0%' } : { scale: 1 };
        const detailDuration = vertical ? 0.5 : 0.2;
        timeline.fromTo('#success_panel', { scale: 0 }, panelEntrance);
        timeline.fromTo('#success_illustration', { y: -350 }, { y: 0, opacity: 1, ...(vertical ? { duration: 1 } : {}), ease: 'elastic.out(1, 0.7)' });
        timeline.fromTo('#success_screen', { opacity: 0 }, { opacity: 1, duration: detailDuration });
        timeline.fromTo('#success_circle', { opacity: 0 }, { opacity: 1, duration: detailDuration });
        timeline.fromTo('#success_checkmark', { opacity: 0 }, { opacity: 1, duration: detailDuration });
        timeline.fromTo('#success_title', { opacity: 0, y: 100 }, { opacity: 1, y: 0, ease: 'elastic.out(1, 0.8)' });
        timeline.fromTo('#success_desc', { opacity: 0, y: 100 }, { opacity: 1, y: 0, ease: 'elastic.out(1, 0.8)' });

        timeline.fromTo('#request_panel', { scale: 0 }, panelEntrance);
        for (let step = 1; step <= 7; step++) {
            timeline.fromTo(`#request_${step}`, { opacity: 0 }, {
                opacity: 1,
                scale: 1.1,
                duration: detailDuration,
                transformOrigin: '50% 50%',
                ease: 'power4.out',
                ...(!vertical && step === 1 ? { delay: 0.5 } : {})
            });
        }
        timeline.fromTo('#request_title', { opacity: 0, y: 100 }, { opacity: 1, y: 0, ease: 'elastic.out(1, 0.8)' });
        timeline.fromTo('#request_desc', { opacity: 0, y: 100 }, { opacity: 1, y: 0, ease: 'elastic.out(1, 0.8)' });

        if (vertical) {
            timeline.fromTo('#email_panel', { scale: 0 }, panelEntrance);
            timeline.fromTo('#email', { x: -450 }, { x: 0, duration: 1, opacity: 1, ease: 'elastic.out(1, 0.7)' });
            timeline.fromTo('#alert', { x: 450 }, { x: 0, duration: 1, opacity: 1, ease: 'elastic.out(1, 0.9)' });
            timeline.fromTo('#text-wrapper', { y: 250 }, { y: 0, duration: 1, opacity: 1, ease: 'elastic.out(1, 0.9)' });
            timeline.fromTo('#browse-button', { y: 250 }, { y: 0, duration: 1, opacity: 1, ease: 'elastic.out(1, 0.9)' });
        } else {
            timeline.fromTo('#wait_panel', { scale: 0 }, panelEntrance);
            timeline.fromTo('.email', { x: -650 }, { x: 0, opacity: 1, ease: 'elastic.out(1, 0.7)' });
            timeline.fromTo('.alert', { x: 650 }, { x: 0, opacity: 1, ease: 'elastic.out(1, 0.7)' });
            timeline.fromTo('#wait_title', { opacity: 0, y: 100 }, { opacity: 1, y: 0, ease: 'elastic.out(1, 0.8)' });
            timeline.fromTo('#wait_desc', { opacity: 0, y: 100 }, { opacity: 1, y: 0, ease: 'elastic.out(1, 0.8)' });
            timeline.fromTo('#catalog_button', { opacity: 0, y: 100 }, { opacity: 1, y: 0, ease: 'elastic.out(1, 0.8)' });
        }

        timeline.fromTo('#offer_panel', { scale: 0 }, panelEntrance);
        timeline.fromTo('#offer_desk', { x: -350 }, { x: 0, opacity: 1, ...(vertical ? { duration: 1 } : {}), ease: 'elastic.out(1, 0.7)' });
        timeline.fromTo('#offer_hotelier', { x: vertical ? 350 : -350 }, { x: 0, opacity: 1, ...(vertical ? { duration: 1 } : {}), ease: 'elastic.out(1, 0.7)' });
        if (vertical) {
            for (const effect of ['lines', 'stars', 'rays', 'circles']) {
                timeline.fromTo(`#offer_${effect}`, { y: -350, opacity: 0 }, { y: 0, duration: 0.1, opacity: 1, ease: 'elastic.out(1, 0.7)' });
            }
        } else {
            timeline.fromTo('#offer_lines', { y: 50, opacity: 0 }, { y: 0, duration: 0.3, opacity: 1, ease: 'expo' });
            timeline.fromTo('#offer_stars', { y: 50, opacity: 0 }, { y: 0, duration: 0.3, opacity: 1, ease: 'expo' }, '-=0.3');
            timeline.fromTo('#offer_rays', { y: 50, opacity: 0 }, { y: 0, duration: 0.3, opacity: 1, ease: 'expo' });
            timeline.fromTo('#offer_circles', { y: 50, opacity: 0 }, { y: 0, duration: 0.3, opacity: 1, ease: 'expo' }, '-=0.3');
        }
        timeline.fromTo('#offer_title', { opacity: 0, y: 100 }, { opacity: 1, y: 0, ease: 'elastic.out(1, 0.8)' });
        timeline.fromTo('#offer_desc', { opacity: 0, y: 100 }, { opacity: 1, y: 0, ease: 'elastic.out(1, 0.8)' });

        timeline.fromTo('#browse_panel', { scale: 0 }, panelEntrance);
        timeline.fromTo('#browse_phone', { y: -350 }, { y: 0, opacity: 1, ...(vertical ? { duration: 1 } : {}), ease: 'elastic.out(1, 0.7)' });
        timeline.fromTo(vertical ? '#browse_options' : '#browse_panel .browse-cls-15', { y: vertical ? 50 : 350, opacity: 0 }, { y: 0, opacity: 1, ...(vertical ? { duration: 1 } : {}), ease: 'elastic.out(1, 0.7)' });
        timeline.fromTo('#browse_button', { opacity: 0, y: 350 }, { y: 0, opacity: 1, ...(vertical ? { duration: 1 } : {}), ease: 'elastic.out(0.8, 0.5)' });
        timeline.fromTo(vertical ? '#browse_text' : '#browse_desc', { opacity: 0, y: 350 }, { y: 0, opacity: 1, ...(vertical ? { duration: 1 } : {}), ease: 'elastic.out(0.8, 0.5)' });

        if (replayButton) {
            replayButton.hidden = false;
        }

        if ('IntersectionObserver' in window) {
            observer = new IntersectionObserver(entries => {
                if (entries[0].isIntersecting) timeline.resume();
                else timeline.pause();
            }, { threshold: 0.1 });
            observer.observe(animation);
        } else {
            timeline.play();
        }
    };

    const updateAnimation = () => renderAnimation().catch(error => {
        console.error('Vervendo animation could not be initialized:', error);
        animation.classList.add('vervendo-ui-animation--unavailable');
    });
    replayButton?.addEventListener('click', () => timeline?.restart());
    verticalLayout.addEventListener('change', updateAnimation);
    updateAnimation();
})();