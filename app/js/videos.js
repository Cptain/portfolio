const videoMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

const loadVideoMetadata = (video) => {
    if (video.dataset.metadataLoaded === 'true') return;
    video.preload = 'metadata';
    video.load();
    video.dataset.metadataLoaded = 'true';
};

document.querySelectorAll('video').forEach((video) => {
    video.muted = true;
    video.playsInline = true;
    video.preload = 'none';
});

document.querySelectorAll('.media__item').forEach((container) => {
    const videos = container.querySelectorAll('video');
    if (videos.length === 0) return;

    videos.forEach((video) => {
        // Wrap just the <video> so the overlay doesn't stretch over the caption span
        const media = document.createElement('div');
        media.className = 'media__content media__content--video';
        video.parentNode.insertBefore(media, video);
        media.appendChild(video);

        const overlay = document.createElement('button');
        overlay.type = 'button';
        overlay.className = 'play-overlay visible';
        overlay.setAttribute('aria-label', 'Play video');
        media.appendChild(overlay);

        video.muted = true;
        video.playsInline = true;

        const playVideo = () => {
            video.play().catch((error) => {
                if (error.name === 'AbortError') return;
                if (video.paused) overlay.classList.add('visible');
                console.warn('Video playback could not start:', error);
            });
        };

        video.addEventListener('playing', () => {
            // Delay poster disappearing by 0.5s to avoid abrupt flash
            setTimeout(() => {
                if (!video.paused) overlay.classList.remove('visible');
            }, 500);
        });
        video.addEventListener('pause', () => overlay.classList.add('visible'));
        overlay.addEventListener('click', () => {
            loadVideoMetadata(video);
            playVideo();
        });

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) loadVideoMetadata(video);

                if (!videoMotionPreference.matches && entry.isIntersecting && entry.intersectionRatio >= 0.999) {
                    playVideo();
                } else {
                    video.pause();
                }
            },
            { threshold: [0, 0.999, 1] }
        );

        observer.observe(video);
    });
});

videoMotionPreference.addEventListener('change', (event) => {
    if (event.matches) {
        document.querySelectorAll('video').forEach((video) => video.pause());
    }
});

/* BROWSER TAB SWITCHING */

document.querySelectorAll('.browser').forEach((browser) => {
    const tabs = browser.querySelector('.browser__tabs');
    if (!tabs) return;

    const tabButtons = Array.from(tabs.querySelectorAll('.browser__tab'));
    const videos = Array.from(browser.querySelectorAll('video'));
    const images = Array.from(browser.querySelectorAll('.browser__img-container img, .browser > img'));
    const imageContainers = Array.from(browser.querySelectorAll('.browser__img-container'));
    const urlContainer = browser.querySelector('.browser__url-container');
    const openVideoLink = browser.querySelector('[data-browser-open-video]');

    const selectTab = (index, focus = false) => {
        tabButtons.forEach((button, buttonIndex) => {
            const isActive = buttonIndex === index;
            button.classList.toggle('browser__tab--active', isActive);
            button.setAttribute('aria-pressed', String(isActive));
            button.tabIndex = 0;
        });

        urlContainer?.classList.toggle('browser__url-container--collapsed', index !== 0);

        videos.forEach((video, videoIndex) => {
            const isActive = videoIndex === index;
            video.hidden = !isActive;
            video.classList.toggle('browser__video--hidden', !isActive);
            video.setAttribute('aria-hidden', String(!isActive));
            const wrapper = video.closest('.media__content--video');
            if (wrapper) {
                wrapper.hidden = !isActive;
                wrapper.classList.toggle('media__content--hidden', !isActive);
            }
            if (!isActive) video.pause();
        });

        images.forEach((image, imageIndex) => {
            const isActive = index === videos.length + imageIndex;
            image.hidden = !isActive;
            const imageContainer = image.closest('.browser__img-container');
            if (imageContainer) imageContainer.hidden = !isActive;
        });

        imageContainers.forEach((container) => {
            if (!container.querySelector('img')) container.hidden = true;
        });

        if (index < videos.length) {
            const activeVideo = videos[index];
            if (!activeVideo.hidden && !activeVideo.closest('[hidden]')) {
                loadVideoMetadata(activeVideo);
            }
            if (openVideoLink && activeVideo.dataset.browserVideoUrl) {
                openVideoLink.href = activeVideo.dataset.browserVideoUrl;
            }
        }

        if (focus) tabButtons[index]?.focus();
    };

    selectTab(Math.max(0, tabButtons.findIndex((button) => button.classList.contains('browser__tab--active'))));

    tabButtons.forEach((button, index) => {
        button.addEventListener('click', () => selectTab(index));
        button.addEventListener('keydown', (event) => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault();

            let nextIndex = index;
            if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabButtons.length;
            if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
            if (event.key === 'Home') nextIndex = 0;
            if (event.key === 'End') nextIndex = tabButtons.length - 1;
            selectTab(nextIndex, true);
        });
    });
});