const heroMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!heroMotionPreference.matches && typeof gsap !== 'undefined') {
    gsap.timeline().fromTo(
        '.stagger',
        { opacity: 0, y: 20 },
        { opacity: 1, duration: 0.75, y: 0, ease: 'power1.out', stagger: 0.2 }
    );
}