import { advance, potential, random, type Scheme } from "./schemes";
import { stage, type Palette, type Scene } from "./stage";

const LIMIT = 9;
const STEPS = 36;
// Seconds per step: slow while Euler is blowing up, quicker afterwards.
const pace = (step: number) => (step < 3 ? 1.3 : 0.4);

const paths = (start: number) =>
  (["euler", "adtula"] as Scheme[]).map((scheme) => {
    const rng = random(11); // the same noise for both
    const xs = [start];
    for (let n = 0; n < STEPS; n++) xs.push(advance(scheme, xs[n], rng));
    return xs;
  });

const number = (x: number) =>
  !Number.isFinite(x) || Math.abs(x) > 1e6 ? "diverged" : `x = ${Math.abs(x) >= 100 ? x.toFixed(0) : x.toFixed(2)}`;

export const escape = (figure: HTMLElement) => {
  let start = 6.6;
  let [euler, tamed] = paths(start);
  let time = 0;

  const scene: Scene = {
    reset: () => {
      [euler, tamed] = paths(start);
      time = 0;
    },
    finish: () => {
      time = STEPS;
    },
    tick: (seconds) => {
      time = Math.min(STEPS, time + seconds / pace(time));
      return time < STEPS;
    },
    draw: (ctx, width, height, colors: Palette) => {
      const floor = height - 26;
      const top = 66;
      const left = (x: number) => 8 + ((x + LIMIT) / (2 * LIMIT)) * (width - 16);
      // A log scale keeps both wells visible next to the steep walls.
      const log = (x: number) => Math.log1p(20 * potential(x));
      const rise = (x: number) => floor - (log(x) / log(LIMIT)) * (floor - top);

      ctx.strokeStyle = colors.muted;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i <= 400; i++) {
        const x = -LIMIT + (2 * LIMIT * i) / 400;
        ctx[i ? "lineTo" : "moveTo"](left(x), rise(x));
      }
      ctx.stroke();

      ctx.fillStyle = colors.muted;
      ctx.textAlign = "center";
      for (const x of [-6, -1, 1, 6]) ctx.fillText(String(x), left(x), height - 6);

      const whole = Math.floor(time);
      const part = time - whole;
      const walkers = [
        { xs: euler, color: colors.number, name: "plain Euler" },
        { xs: tamed, color: colors.accent, name: "adTULA" },
      ];

      walkers.forEach(({ xs, color, name }, row) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, width, floor + 8);
        ctx.clip();
        ctx.strokeStyle = ctx.fillStyle = color;

        const hop = (n: number, upTo: number) => {
          const from = xs[n];
          const to = xs[n + 1];
          if (![from, to].every((x) => Math.abs(x) < 1e4)) return null;
          const at = (s: number) => {
            const x = from + (to - from) * s;
            const lift = Math.min(52, Math.abs(to - from) * 9) * 4 * s * (1 - s);
            const ends = rise(from) + (rise(to) - rise(from)) * s;
            return [left(x), ends - lift - 6] as const;
          };
          ctx.beginPath();
          for (let i = 0; i <= 24; i++) ctx[i ? "lineTo" : "moveTo"](...at((upTo * i) / 24));
          ctx.stroke();
          return at(upTo);
        };

        ctx.lineWidth = 1.4;
        // Once a walker has left the picture, keep the jumps that took it there.
        const escaped = !(Math.abs(xs[whole]) <= LIMIT);
        for (let n = escaped ? 0 : Math.max(0, whole - 5); n < whole; n++) {
          ctx.globalAlpha = escaped ? 0.45 : 0.5 - (whole - n) * 0.08;
          hop(n, 1);
        }
        ctx.globalAlpha = 0.8;
        let dot: readonly [number, number] | null = null;
        if (whole < STEPS) dot = hop(whole, part);
        else if (Math.abs(xs[STEPS]) <= LIMIT) dot = [left(xs[STEPS]), rise(xs[STEPS]) - 6];
        ctx.globalAlpha = 1;
        if (dot) {
          ctx.beginPath();
          ctx.arc(dot[0], dot[1], 6, 0, 2 * Math.PI);
          ctx.fill();
        }
        ctx.restore();

        const now = xs[whole];
        ctx.fillStyle = color;
        ctx.textAlign = "left";
        ctx.beginPath();
        ctx.arc(12, 14 + row * 20, 4, 0, 2 * Math.PI);
        ctx.fill();
        const gone = !(Math.abs(now) <= LIMIT);
        const label = `${name}   ${number(now)}${gone ? "  (off the picture)" : ""}`;
        // A halo keeps the text readable where Euler's jumps pass behind it.
        ctx.strokeStyle = colors.paper;
        ctx.lineWidth = 5;
        ctx.strokeText(label, 22, 18 + row * 20);
        ctx.fillText(label, 22, 18 + row * 20);
      });

      ctx.fillStyle = colors.muted;
      ctx.textAlign = "right";
      ctx.fillText(`step ${whole}`, width - 8, height - 6);
    },
  };

  const view = stage(figure, scene);
  figure.querySelectorAll<HTMLButtonElement>("button[data-start]").forEach((button, _, all) => {
    button.addEventListener("click", () => {
      start = Number(button.dataset.start);
      all.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
      view.restart();
    });
  });
};
