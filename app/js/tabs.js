const tabs = document.querySelectorAll('.navbar__toggle-item[role="tab"]');
const panels = document.querySelectorAll('[role="tabpanel"]');
let designsLoaded = false;
let activePanel = document.querySelector('[role="tabpanel"]:not([hidden])') || panels[0];

const subnavStack = document.querySelector('.subnav-stack');
const subnavs = document.querySelectorAll('.subnav-stack .subnav'); // [0] = Overview list, [1] = Designs list
const toggleIndicator = document.querySelector('.navbar__toggle-indicator');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function moveIndicatorTo(tab) {
    if (!toggleIndicator) return;
    toggleIndicator.style.width = tab.offsetWidth + 'px';
    toggleIndicator.style.transform = `translateX(${tab.offsetLeft}px)`;
}

// Keep --nav-h in sync with the navbar's real rendered height, since it's
// no longer a fixed value — it changes with font-size, zoom, wrapping, etc.
const navbar = document.querySelector('.navbar');
const main = document.querySelector('main');
const syncNavHeight = () => {
    document.documentElement.style.setProperty('--nav-h', navbar.getBoundingClientRect().height + 'px');
};
syncNavHeight(); // set it immediately, don't wait for the first resize event
new ResizeObserver(syncNavHeight).observe(navbar);

if (toggleIndicator) {
    // set the pill's starting position instantly, with no transition, before the first paint
    toggleIndicator.style.transition = 'none';
    moveIndicatorTo(document.querySelector('.navbar__toggle-item--active'));
    toggleIndicator.offsetWidth; // force reflow so the transition-less position is registered
    toggleIndicator.style.transition = '';

    // keep the pill aligned with the active tab if sizes change (font-size breakpoints, zoom, etc.)
    new ResizeObserver(() => moveIndicatorTo(document.querySelector('.navbar__toggle-item--active'))).observe(navbar);
}

function scrollToTop() {
    // Both panels start at the same position (right after the shared logo),
    // so we always scroll to the top of <main> rather than to a specific panel —
    // that keeps the logo visible instead of jumping past it every time.
    const navHeight = navbar.getBoundingClientRect().height;
    const targetY = window.scrollY + main.getBoundingClientRect().top - navHeight;
    window.scrollTo({
        top: Math.max(targetY, 0),
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
}

function animateSubnavWidth(isOverview) {
    // FIRST: measure current width before anything changes
    const startWidth = subnavStack.getBoundingClientRect().width;

    // swap which list is in the layout
    subnavs[0].classList.toggle('subnav--show', isOverview);
    subnavs[0].classList.toggle('subnav--hidden', !isOverview);
    subnavs[1].classList.toggle('subnav--show', !isOverview);
    subnavs[1].classList.toggle('subnav--hidden', isOverview);

    // LAST: measure the new natural width now that the content changed
    const endWidth = subnavStack.getBoundingClientRect().width;

    if (prefersReducedMotion || startWidth === endWidth) return;

    // INVERT: pin the box back to its old width...
    subnavStack.style.width = startWidth + 'px';
    subnavStack.offsetWidth; // force a reflow so the browser registers the start value

    // PLAY: transition to the new width
    subnavStack.style.transition = 'width .18s ease';
    subnavStack.style.width = endWidth + 'px';

    subnavStack.addEventListener('transitionend', function onDone(e) {
        if (e.propertyName !== 'width') return;
        // release the inline width so the box stays responsive to content/viewport changes
        subnavStack.style.width = '';
        subnavStack.style.transition = '';
        subnavStack.removeEventListener('transitionend', onDone);
    });
}

// Keep exactly one panel exposed to the accessibility tree at a time.
function switchPanel(oldPanel, newPanel) {
    if (oldPanel === newPanel) return;

    oldPanel.classList.remove('project__overview--entering', 'project__designs--entering');
    oldPanel.hidden = true;
    newPanel.hidden = false;
    const enteringClass = newPanel.id === 'panel-overview'
        ? 'project__overview--entering'
        : 'project__designs--entering';
    newPanel.classList.add(enteringClass);
}

function activate(tab) {
    const isOverview = tab.id === 'tab-overview';

    tabs.forEach(t => {
        const selected = t === tab;
        t.setAttribute('aria-selected', selected);
        t.tabIndex = selected ? 0 : -1;
        t.classList.toggle('navbar__toggle-item--active', selected);
    });

    moveIndicatorTo(tab);
    animateSubnavWidth(isOverview);

    const newPanel = document.getElementById(tab.getAttribute('aria-controls'));
    switchPanel(activePanel, newPanel);
    activePanel = newPanel;

    // Lazily hydrate media the first time the Designs tab is opened
    if (tab.id === 'tab-designs' && !designsLoaded) {
        document.querySelectorAll('#panel-designs [data-src]').forEach(el => {
            el.src = el.dataset.src;
            el.removeAttribute('data-src');
        });
        designsLoaded = true;
    }

    // Bring the active panel into view — needed because the nav is sticky
    // and the user may have scrolled well past the panels themselves.
    scrollToTop();
}

tabs.forEach(tab => tab.addEventListener('click', () => activate(tab)));

// Use automatic tab activation with the standard arrow and boundary keys.
document.querySelector('.navbar__toggle-buttons').addEventListener('keydown', e => {
    if (!e.target.matches('.navbar__toggle-item')) return;
    const list = Array.from(tabs);
    const i = list.indexOf(document.activeElement);
    let nextIndex = i;

    if (e.key === 'ArrowRight') nextIndex = (i + 1) % list.length;
    else if (e.key === 'ArrowLeft') nextIndex = (i - 1 + list.length) % list.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = list.length - 1;
    else return;

    e.preventDefault();
    list[nextIndex].focus();
    activate(list[nextIndex]);
});

// Add scroll listener to update navbar toggle buttons styles
const toggleButtons = document.querySelector('.navbar__toggle-buttons');
let lastScrollY = 0;
window.addEventListener('scroll', () => {
    if (toggleButtons) {
        const currentScrollY = window.scrollY;
        const isScrollingDown = currentScrollY > lastScrollY;
        
        const atBottom = window.innerHeight + currentScrollY >= document.documentElement.scrollHeight - 2;

        if (currentScrollY === 0 || atBottom) {
            toggleButtons.classList.remove('navbar__toggle-buttons--scrolled');
        } else if (isScrollingDown) {
            toggleButtons.classList.add('navbar__toggle-buttons--scrolled');
        } else {
            toggleButtons.classList.remove('navbar__toggle-buttons--scrolled');
        }
        
        lastScrollY = currentScrollY;
    }
});