import { advance, BETA, potential, random, STEP, type Scheme } from "./schemes";
import { stage, type Scene } from "./stage";

const LIMIT = 8;
const BINS = 96;
const WIDTH = (2 * LIMIT) / BINS;
const PARTICLES = 4000;
const STEPS = 240;
const PACE = 24; // steps per second
const TOP = 0.66; // largest density on the vertical axis

const weight = (x: number) => Math.exp(-BETA * potential(x));
const centres = Array.from({ length: BINS }, (_, i) => -LIMIT + (i + 0.5) * WIDTH);
const total = centres.reduce((sum, x) => sum + weight(x) * WIDTH, 0);
const target = centres.map((x) => weight(x) / total);

export const mixing = (figure: HTMLElement) => {
  let scheme: Scheme = "euler";
  let rng = random(3);
  let particles = new Float64Array(PARTICLES);
  let steps = 0;
  let owed = 0;

  const reset = () => {
    rng = random(3);
    particles = Float64Array.from({ length: PARTICLES }, () => -LIMIT + 2 * LIMIT * rng.uniform());
    steps = 0;
    owed = 0;
  };

  const move = () => {
    for (let i = 0; i < PARTICLES; i++) {
      // A particle this far out has blown up and is dropped for good.
      if (Math.abs(particles[i]) < 1e3) particles[i] = advance(scheme, particles[i], rng);
    }
    steps++;
  };

  const scene: Scene = {
    reset,
    finish: () => {
      while (steps < STEPS) move();
    },
    tick: (seconds) => {
      // Slower at the start, where most of the action is.
      owed += seconds * (steps < 30 ? PACE / 4 : PACE);
      while (owed >= 1 && steps < STEPS) {
        move();
        owed--;
      }
      return steps < STEPS;
    },
    draw: (ctx, width, height, colors) => {
      const floor = height - 22;
      const top = 48;
      const left = (x: number) => ((x + LIMIT) / (2 * LIMIT)) * width;
      const rise = (density: number) => floor - (Math.min(density, TOP) / TOP) * (floor - top);

      const counts = new Array<number>(BINS).fill(0);
      let lost = 0;
      let outside = 0;
      for (const x of particles) {
        if (!(Math.abs(x) < 1e3)) lost++;
        const bin = Math.floor((x + LIMIT) / WIDTH);
        if (bin >= 0 && bin < BINS) counts[bin]++;
        else outside++;
      }
      let distance = outside / PARTICLES;
      const color = { euler: colors.number, adtula: colors.accent, adtrlmc: colors.string }[scheme];

      ctx.fillStyle = color;
      ctx.globalAlpha = 0.45;
      counts.forEach((count, i) => {
        const density = count / PARTICLES / WIDTH;
        distance += Math.abs(density - target[i]) * WIDTH;
        ctx.fillRect(left(centres[i] - WIDTH / 2) + 0.5, rise(density), left(WIDTH - LIMIT) - 1, floor - rise(density));
      });
      ctx.globalAlpha = 1;

      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i <= 500; i++) {
        const x = -LIMIT + (2 * LIMIT * i) / 500;
        ctx[i ? "lineTo" : "moveTo"](left(x), rise(weight(x) / total));
      }
      ctx.stroke();

      ctx.strokeStyle = colors.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, floor);
      ctx.lineTo(width, floor);
      ctx.stroke();

      ctx.fillStyle = colors.muted;
      ctx.textAlign = "center";
      for (const x of [-6, -3, 0, 3, 6]) ctx.fillText(String(x), left(x), height - 6);
      ctx.textAlign = "left";
      ctx.fillText(`t = ${(steps * STEP).toFixed(1)}`, 8, 18);
      ctx.fillText("line: target π", 8, 36);
      ctx.textAlign = "right";
      ctx.fillStyle = colors.ink;
      ctx.fillText(`distance to π (binned TV)  ${(distance / 2).toFixed(2)}`, width - 8, 18);
      ctx.fillStyle = lost ? colors.number : colors.muted;
      ctx.fillText(`blown up  ${((100 * lost) / PARTICLES).toFixed(0)}%`, width - 8, 36);
    },
  };

  reset();
  const view = stage(figure, scene);
  figure.querySelectorAll<HTMLButtonElement>("button[data-scheme]").forEach((button, _, all) => {
    button.addEventListener("click", () => {
      scheme = button.dataset.scheme as Scheme;
      all.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
      view.restart();
    });
  });
};
