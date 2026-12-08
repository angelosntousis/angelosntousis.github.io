import { advance, BETA, initial, type Scheme } from "./sampler-math";

const COUNT = 4000;
const STEPS = 240;
const BINS = 60;
const RANGE = 3;

const density = (() => {
  const raw = (x: number) => Math.exp(-BETA * (x ** 4 / 4 - x ** 2 / 2));
  let mass = 0;
  for (let x = -5; x < 5; x += 0.001) mass += raw(x) * 0.001;
  return (x: number) => raw(x) / mass;
})();

export const startSampler = (figure: HTMLElement) => {
  figure.hidden = false;
  const canvas = figure.querySelector("canvas")!;
  const output = figure.querySelector("output")!;
  const buttons = figure.querySelectorAll<HTMLButtonElement>("button");
  const context = canvas.getContext("2d")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let scheme: Scheme = "tamed";
  let particles = initial(COUNT);
  let step = 0;
  let frame = 0;

  const draw = () => {
    const { width, height } = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.scale(ratio, ratio);

    const binWidth = (2 * RANGE) / BINS;
    const bins = new Array<number>(BINS).fill(0);
    let diverged = 0;
    for (const x of particles) {
      if (Number.isNaN(x)) diverged++;
      else if (Math.abs(x) < RANGE) bins[Math.floor((x + RANGE) / binWidth)]++;
    }

    const top = density(1) * 1.35;
    const y = (value: number) => height - 1 - Math.min(value / top, 1) * (height - 8);

    context.fillStyle = "#c9c9c2";
    bins.forEach((n, i) => {
      const value = n / (COUNT * binWidth);
      context.fillRect((i / BINS) * width + 0.5, y(value), width / BINS - 1, height - 1 - y(value));
    });

    context.strokeStyle = "#1036ff";
    context.lineWidth = 1.5;
    context.beginPath();
    for (let px = 0; px <= width; px++) {
      const value = density((px / width) * 2 * RANGE - RANGE);
      if (px === 0) context.moveTo(px, y(value));
      else context.lineTo(px, y(value));
    }
    context.stroke();

    context.fillStyle = "#11110f";
    context.fillRect(0, height - 1, width, 1);
    output.textContent = `step ${step} · ${diverged} diverged`;
  };

  const tick = () => {
    advance(particles, scheme);
    advance(particles, scheme);
    step += 2;
    draw();
    if (step < STEPS) frame = requestAnimationFrame(tick);
  };

  const run = () => {
    cancelAnimationFrame(frame);
    particles = initial(COUNT);
    step = 0;
    if (still) {
      for (; step < STEPS; step++) advance(particles, scheme);
      draw();
    } else {
      draw();
      frame = requestAnimationFrame(tick);
    }
  };

  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      scheme = button.dataset.scheme as Scheme;
      buttons.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
      run();
    }),
  );
  window.addEventListener("resize", draw);

  draw();
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    run();
  }, { threshold: 0.4 });
  observer.observe(canvas);
};
