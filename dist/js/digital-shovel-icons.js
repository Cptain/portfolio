const animationIcons = {
    scan: document.querySelector('#animations .icon__scan'),
    update: document.querySelector('#animations .icon__update'),
    locate: document.querySelector('#animations .icon__locate'),
    filter: document.querySelector('#animations .icon__filter'),
    density: document.querySelector('#animations .icon__density'),
    columns: document.querySelector('#animations .icon__columns'),
    export: document.querySelector('#animations .icon__export')
};

const reduceIconMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function bindIconAnimation(element, start, stop) {
    if (!element || typeof gsap === 'undefined') return;
    const item = element.closest('.animation-icons__item') || element;

    const on = () => {
        if (!reduceIconMotion) start();
    };
    const off = () => {
        if (!item.matches(':hover, :focus-within')) stop();
    };

    item.addEventListener('mouseenter', on);
    item.addEventListener('focusin', on);
    item.addEventListener('mouseleave', off);
    item.addEventListener('focusout', off);
}

function createScanAnimation(element) {
    const line = element.querySelector('.icon__scan--line');
    const overlay = element.querySelector('.icon__scan--overlay');
    let lineAnimation = gsap.timeline();
    let overlayAnimation = gsap.timeline();

    bindIconAnimation(element, () => {
        lineAnimation.kill();
        lineAnimation = gsap.timeline()
            .to(line, { y: -7 })
            .to(line, { y: 7, repeat: -1, yoyo: true, ease: 'power1.inOut', duration: 0.75 });
        overlayAnimation.kill();
        overlayAnimation = gsap.timeline()
            .to(overlay, { y: 0 })
            .to(overlay, { y: 14, repeat: -1, yoyo: true, ease: 'power1.inOut', duration: 0.75 });
    }, () => {
        lineAnimation.kill();
        lineAnimation = gsap.to(line, { y: 0 });
        overlayAnimation.kill();
        overlayAnimation = gsap.to(overlay, { y: 7 });
    });
}

function createUpdateAnimation(element) {
    let animation = gsap.timeline();

    bindIconAnimation(element, () => {
        animation.kill();
        animation = gsap.timeline().to(element, { rotate: -360, repeat: -1, ease: 'linear', duration: 1.5 });
    }, () => {
        animation.kill();
        animation = gsap.to(element, { rotate: 0, ease: 'linear' });
    });
}

function createLocateAnimation(element) {
    const shadow = element.querySelector('.icon__locate--shadow');
    const pin = element.querySelector('.icon__locate--pin');
    let shadowAnimation = gsap.timeline();
    let pinAnimation = gsap.timeline();

    bindIconAnimation(element, () => {
        shadowAnimation.kill();
        shadowAnimation = gsap.timeline()
            .to(shadow, { scale: 0.5, transformOrigin: '50% 100%' })
            .to(shadow, { scale: 1, repeat: -1, yoyo: true, ease: 'power1.inOut' });
        pinAnimation.kill();
        pinAnimation = gsap.timeline()
            .to(pin, { y: -2 })
            .to(pin, { y: 0, repeat: -1, yoyo: true, ease: 'power1.inOut' });
    }, () => {
        shadowAnimation.kill();
        pinAnimation.kill();
        shadowAnimation = gsap.to(shadow, { scale: 1 });
        pinAnimation = gsap.to(pin, { y: 0 });
    });
}

function createFilterAnimation(element) {
    const dots = [1, 2, 3].map(index => element.querySelector(`.icon__filter--dot-${index}`));
    const offsets = [[1, -2], [-1, 2], [2, -1]];
    let animations = dots.map(() => gsap.timeline());

    bindIconAnimation(element, () => {
        animations.forEach((animation, index) => {
            animation.kill();
            animations[index] = gsap.timeline()
                .to(dots[index], { x: offsets[index][0] })
                .to(dots[index], { x: offsets[index][1], repeat: -1, yoyo: true, ease: 'power1.inOut', duration: 0.75 });
        });
    }, () => {
        animations.forEach((animation, index) => {
            animation.kill();
            animations[index] = gsap.to(dots[index], { x: 0 });
        });
    });
}

function createDensityAnimation(element) {
    const outerRects = [
        element.querySelector('.icon__density--rect-1'),
        element.querySelector('.icon__density--rect-3')
    ];
    const offsets = [[-2, 1], [2, -1]];
    let animations = outerRects.map(() => gsap.timeline());

    bindIconAnimation(element, () => {
        animations.forEach((animation, index) => {
            animation.kill();
            animations[index] = gsap.timeline()
                .to(outerRects[index], { y: offsets[index][0] })
                .to(outerRects[index], { y: offsets[index][1], repeat: -1, yoyo: true, ease: 'power1.inOut', duration: 0.75 });
        });
    }, () => {
        animations.forEach((animation, index) => {
            animation.kill();
            animations[index] = gsap.to(outerRects[index], { y: 0 });
        });
    });
}

function createColumnsAnimation(element) {
    const columns = [1, 2, 3].map(index => element.querySelector(`.icon__columns--col-${index}`));
    const offsets = [[-7, 0], [-5, 0], [-5, 0]];
    let animations = columns.map(() => gsap.timeline());

    bindIconAnimation(element, () => {
        animations.forEach((animation, index) => {
            animation.kill();
            const tween = { x: offsets[index][0] };
            const reset = { x: offsets[index][1], repeat: -1, yoyo: true, ease: 'power1.inOut', duration: 0.75 };
            if (index === 2) {
                tween.fill = '#2A7DE1';
                reset.fill = '#CCE3FF';
            }
            animations[index] = gsap.timeline().to(columns[index], tween).to(columns[index], reset);
        });
    }, () => {
        animations.forEach((animation, index) => {
            animation.kill();
            const reset = { x: 0 };
            if (index === 2) reset.fill = '#CCE3FF';
            animations[index] = gsap.to(columns[index], reset);
        });
    });
}

function createExportAnimation(element) {
    const arrow = element.querySelector('.icon__export--arrow');
    let animation = gsap.timeline();

    bindIconAnimation(element, () => {
        animation.kill();
        animation = gsap.timeline()
            .to(arrow, { y: -1 })
            .to(arrow, { y: 2, repeat: -1, yoyo: true, ease: 'power1.inOut', duration: 0.75 });
    }, () => {
        animation.kill();
        animation = gsap.to(arrow, { y: 0 });
    });
}

if (typeof gsap !== 'undefined') {
    if (animationIcons.scan) createScanAnimation(animationIcons.scan);
    if (animationIcons.update) createUpdateAnimation(animationIcons.update);
    if (animationIcons.locate) createLocateAnimation(animationIcons.locate);
    if (animationIcons.filter) createFilterAnimation(animationIcons.filter);
    if (animationIcons.density) createDensityAnimation(animationIcons.density);
    if (animationIcons.columns) createColumnsAnimation(animationIcons.columns);
    if (animationIcons.export) createExportAnimation(animationIcons.export);
}
