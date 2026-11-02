const CHEVRON_LEFT = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>';
const CHEVRON_RIGHT = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>';
const CLOSE_ICON = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" /></svg>';

document.querySelectorAll('[data-slideshow]').forEach((slideshow) => {
    const slides = [...slideshow.querySelectorAll('[data-slideshow-slides] li')].map((li) => li.textContent.trim());
    if (slides.length === 0) return;

    const label = slideshow.dataset.slideshowLabel || 'Slide';
    const image = slideshow.querySelector('[data-slideshow-image]');
    const current = slideshow.querySelector('[data-slideshow-current]');
    const total = slideshow.querySelector('[data-slideshow-total]');
    const pad = (n) => String(n).padStart(2, '0');
    let index = 0;

    // Lightbox is built once per slideshow and reuses the same index
    const lightbox = document.createElement('dialog');
    lightbox.className = 'lightbox';
    lightbox.setAttribute('aria-label', 'Slide viewer');
    lightbox.innerHTML = `
        <button type="button" class="lightbox__close" aria-label="Close lightbox">${CLOSE_ICON}</button>
        <button type="button" class="slideshow__nav lightbox__nav lightbox__nav--prev" aria-label="Previous slide">${CHEVRON_LEFT}</button>
        <img class="lightbox__image" alt="">
        <button type="button" class="slideshow__nav lightbox__nav lightbox__nav--next" aria-label="Next slide">${CHEVRON_RIGHT}</button>
        <p class="slideshow__counter lightbox__counter"></p>
    `;
    document.body.appendChild(lightbox);

    const lightboxImage = lightbox.querySelector('.lightbox__image');
    const lightboxCounter = lightbox.querySelector('.lightbox__counter');

    const preload = (i) => {
        const img = new Image();
        img.src = slides[(i + slides.length) % slides.length];
    };

    function show(i) {
        index = (i + slides.length) % slides.length;
        image.src = slides[index];
        image.alt = `${label} ${index + 1}`;
        current.textContent = pad(index + 1);
        lightboxImage.src = slides[index];
        lightboxImage.alt = image.alt;
        lightboxCounter.textContent = `${pad(index + 1)} / ${pad(slides.length)}`;
        preload(index + 1);
        preload(index - 1);
    }

    total.textContent = pad(slides.length);
    show(0);

    slideshow.querySelector('[data-slideshow-prev]').addEventListener('click', () => show(index - 1));
    slideshow.querySelector('[data-slideshow-next]').addEventListener('click', () => show(index + 1));
    slideshow.querySelector('[data-slideshow-open]').addEventListener('click', () => lightbox.showModal());

    lightbox.querySelector('.lightbox__nav--prev').addEventListener('click', () => show(index - 1));
    lightbox.querySelector('.lightbox__nav--next').addEventListener('click', () => show(index + 1));
    lightbox.querySelector('.lightbox__close').addEventListener('click', () => lightbox.close());

    // Clicking the backdrop (the dialog itself, not its children) closes it
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) lightbox.close();
    });

    document.addEventListener('keydown', (e) => {
        const inLightbox = lightbox.open;
        const inView = slideshow.contains(document.activeElement);
        if (!inLightbox && !inView) return;
        if (e.key === 'ArrowLeft') show(index - 1);
        else if (e.key === 'ArrowRight') show(index + 1);
    });
});
