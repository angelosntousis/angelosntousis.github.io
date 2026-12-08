import { stage, type Scene } from "./stage";

// A hand-drawn schematic of the shifted-composition argument, not a simulation.
const scheme = [0.82, 0.74, 0.69, 0.73, 0.66, 0.7, 0.64];
const exact = [0.14, 0.22, 0.27, 0.23, 0.31, 0.28, 0.33];
const shifts = [0.16, 0.2, 0.24, 0.3, 0.45, 1];
const N = shifts.length;

const auxiliary = [exact[0]];
const shifted: number[] = [];
shifts.forEach((eta, n) => {
  shifted.push(auxiliary[n] + eta * (scheme[n] - auxiliary[n]));
  // Every step but the last follows the diffusion; the last follows the algorithm.
  auxiliary.push(n === N - 1 ? scheme[N] : shifted[n] + (exact[n + 1] - exact[n]));
});

const PHASES = 2 * N;
const PACE = 0.6;

export const shift = (figure: HTMLElement) => {
  let time = 0;

  const scene: Scene = {
    reset: () => {
      time = 0;
    },
    finish: () => {
      time = PHASES;
    },
    tick: (seconds) => {
      time = Math.min(PHASES, time + seconds / PACE);
      return time < PHASES;
    },
    draw: (ctx, width, height, colors) => {
      const left = (n: number) => 22 + (n / N) * (width - 44);
      const rise = (v: number) => height - 28 - v * (height - 82);

      const dot = (x: number, y: number, color: string, hollow = false) => {
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, 2 * Math.PI);
        ctx.fillStyle = hollow ? colors.paper : color;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.fill();
        ctx.stroke();
      };
      const line = (x1: number, y1: number, x2: number, y2: number, color: string, dash: number[] = [], thickness = 1.5) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = thickness;
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.setLineDash([]);
      };

      for (const [values, color] of [[scheme, colors.number], [exact, colors.muted]] as const) {
        values.forEach((v, n) => {
          if (n) line(left(n - 1), rise(values[n - 1]), left(n), rise(v), color);
          dot(left(n), rise(v), color);
        });
      }

      for (let n = 0; n < N; n++) {
        const jump = Math.min(1, Math.max(0, time - 2 * n));
        const flow = Math.min(1, Math.max(0, time - 2 * n - 1));
        if (time < 2 * n) break;
        const from = rise(auxiliary[n]);
        const to = rise(shifted[n]);
        line(left(n), from, left(n), from + (to - from) * jump, colors.accent, [3, 4]);
        if (jump === 1) dot(left(n), to, colors.accent, true);
        if (flow > 0) {
          const end = rise(auxiliary[n + 1]);
          line(left(n), to, left(n + flow), to + (end - to) * flow, n === N - 1 ? colors.number : colors.accent, [], 2.6);
        }
      }
      auxiliary.forEach((v, n) => {
        if (time >= 2 * n) dot(left(n), rise(v), colors.accent);
      });

      ctx.textAlign = "left";
      [
        ["algorithm, started at μ", colors.number],
        ["auxiliary process", colors.accent],
        ["exact diffusion, started at ν", colors.muted],
      ].forEach(([label, color], row) => {
        ctx.fillStyle = color;
        ctx.fillRect(10, 11 + row * 17, 14, 3);
        ctx.fillText(label, 30, 16 + row * 17);
      });

      ctx.fillStyle = colors.muted;
      ctx.textAlign = "center";
      ctx.fillText("0", left(0), height - 6);
      ctx.fillText("step n", width / 2, height - 6);
      ctx.fillText("N", left(N), height - 6);
    },
  };

  const view = stage(figure, scene);
  figure.querySelector("button[data-replay]")?.addEventListener("click", view.restart);
};
