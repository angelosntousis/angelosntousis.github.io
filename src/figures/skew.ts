import { clamp } from "./draw";
import { stage, type Scene } from "./stage";

// How long each of six tasks runs; both lists add up to about the same work.
const durations = { skewed: [1, 1.2, 0.9, 8, 1.1, 1], salted: [2.3, 2.4, 2.2, 2.3, 2.4, 2.2] };
const AXIS = 8.4;
const SPEED = 1.5; // time units per second

export const skew = (figure: HTMLElement) => {
  let mode: keyof typeof durations = "skewed";
  let time = 0;
  const end = () => Math.max(...durations[mode]);

  const scene: Scene = {
    reset: () => {
      time = 0;
    },
    finish: () => {
      time = end();
    },
    tick: (seconds) => {
      time = Math.min(end(), time + seconds * SPEED);
      return time < end();
    },
    draw: (ctx, width, height, colors) => {
      const start = 52;
      const length = (value: number) => (value / AXIS) * (width - start - 8);
      const row = (height - 50) / 6;

      durations[mode].forEach((duration, i) => {
        const y = 22 + i * row;
        const finished = time >= duration;
        const hot = mode === "skewed" && duration === end();
        ctx.textAlign = "left";
        ctx.fillStyle = colors.muted;
        ctx.fillText(`task ${i + 1}`, 2, y + row / 2);
        ctx.fillStyle = colors.tint;
        ctx.fillRect(start, y + 5, width - start - 8, row - 12);
        ctx.fillStyle = hot ? colors.number : finished ? colors.string : colors.accent;
        ctx.fillRect(start, y + 5, length(duration) * clamp(time / duration), row - 12);
      });

      const slowest = start + length(end());
      if (time >= end()) {
        ctx.strokeStyle = colors.ink;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(slowest, 18);
        ctx.lineTo(slowest, height - 26);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.fillStyle = colors.ink;
      ctx.textAlign = "left";
      ctx.fillText(time >= end() ? `stage finished at ${end().toFixed(1)}` : `time ${time.toFixed(1)}`, start, height - 8);
      ctx.fillStyle = colors.muted;
      ctx.textAlign = "right";
      ctx.fillText(mode === "skewed" ? "task 4 has the hot key" : "hot key split up", width - 8, height - 8);
    },
  };

  const view = stage(figure, scene);
  figure.querySelectorAll<HTMLButtonElement>("button[data-mode]").forEach((button, _, all) => {
    button.addEventListener("click", () => {
      mode = button.dataset.mode as keyof typeof durations;
      all.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
      view.restart();
    });
  });
};
