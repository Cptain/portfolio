const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

const canvas = document.getElementById("canvas");
const c = canvas.getContext("2d");

let w;
let h;

const setCanvasExtents = () => {
    w = document.documentElement.clientWidth;
    h = document.documentElement.clientHeight;
    canvas.width = w;
    canvas.height = h;
};

setCanvasExtents();

const makeStars = count => {
    const out = [];
    for (let i = 0; i < count; i++) {
        const s = {
            x: Math.random() * 1600 - 800,
            y: Math.random() * 900 - 450,
            z: Math.random() * 1000
        };
        out.push(s);
    }
    return out;
};

// Keep the starfield's character while limiting per-frame work on every page.
let stars = makeStars(3000);
let myGradient = c.createLinearGradient(0, 2000, 0, -600);
myGradient.addColorStop(0, '#000508');
myGradient.addColorStop(1, '#001428');

const clear = () => {
    c.fillStyle = myGradient;
    c.fillRect(0, 0, canvas.width, canvas.height);
};

const putPixel = (x, y, brightness) => {
    const intensity = brightness * 100;
    const rgb = "rgb(" + intensity + "," + intensity + "," + intensity + ")";
    c.fillStyle = rgb;
    c.fillRect(x, y, 1, 1);
};

const moveStars = distance => {
    const count = stars.length;
    for (var i = 0; i < count; i++) {
        const s = stars[i];
        s.z -= distance;
        while (s.z <= 1) {
            s.z += 500;
        }
    }
};

const drawStars = () => {
    clear();

    const cx = w / 2;
    const cy = h / 2;

    const count = stars.length;
    for (var i = 0; i < count; i++) {
        const star = stars[i];

        const x = cx + star.x / (star.z * 0.001);
        const y = cy + star.y / (star.z * 0.001);

        if (x < 0 || x >= w || y < 0 || y >= h) {
            continue;
        }

        const d = star.z / 1000.0;
        const b = 1 - d * d;

        putPixel(x, y, b);
    }

};

let prevTime;
let lastDrawTime = 0;
let animationFrame = null;

const tick = time => {
    animationFrame = null;
    if (document.hidden || motionPreference.matches) return;
    if (time - lastDrawTime < 1000 / 30) {
        animationFrame = requestAnimationFrame(tick);
        return;
    }

    const elapsed = prevTime === undefined ? 0 : time - prevTime;
    prevTime = time;
    lastDrawTime = time;
    moveStars(elapsed * 0.05);
    drawStars();
    animationFrame = requestAnimationFrame(tick);
};

const updateMotion = () => {
    if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
    }

    prevTime = undefined;
    lastDrawTime = 0;
    if (document.hidden) return;

    if (motionPreference.matches) {
        drawStars();
        return;
    }

    animationFrame = requestAnimationFrame(tick);
};

window.addEventListener('resize', () => {
    setCanvasExtents();
    if (motionPreference.matches) drawStars();
});
document.addEventListener('visibilitychange', updateMotion);
motionPreference.addEventListener('change', updateMotion);
updateMotion();