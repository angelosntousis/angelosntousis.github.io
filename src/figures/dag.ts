import { clamp, dot } from "./draw";
import { stage, type Palette, type Scene } from "./stage";

type Task = { name: string; x: number; y: number; after: string[]; takes: number };

const tasks: Task[] = [
  { name: "extract", x: 0.08, y: 0.5, after: [], takes: 1.2 },
  { name: "check", x: 0.3, y: 0.5, after: ["extract"], takes: 0.9 },
  { name: "users", x: 0.52, y: 0.2, after: ["check"], takes: 1.6 },
  { name: "orders", x: 0.52, y: 0.8, after: ["check"], takes: 2 },
  { name: "train", x: 0.72, y: 0.5, after: ["users", "orders"], takes: 1.8 },
  { name: "publish", x: 0.92, y: 0.5, after: ["train"], takes: 0.8 },
];

const WAIT = 1.4; // pause before a retry
const FLAKY = "orders";

// When each task starts and ends, optionally with one failed first attempt.
const schedule = (fail: boolean) => {
  const plan = new Map<string, { start: number; failed?: number; retry?: number; end: number }>();
  for (const task of tasks) {
    const start = Math.max(0.4, ...task.after.map((name) => plan.get(name)!.end + 0.3));
    if (fail && task.name === FLAKY) {
      const failed = start + task.takes * 0.6;
      plan.set(task.name, { start, failed, retry: failed + WAIT, end: failed + WAIT + task.takes });
    } else plan.set(task.name, { start, end: start + task.takes });
  }
  return plan;
};

export const dag = (figure: HTMLElement) => {
  let fail = false;
  let plan = schedule(fail);
  let time = 0;
  const total = () => plan.get("publish")!.end;

  const state = (name: string, colors: Palette) => {
    const { start, failed, retry, end } = plan.get(name)!;
    if (time >= end) return { color: colors.string, label: "done", progress: 1 };
    if (time < start) return { color: colors.muted, label: "waiting", progress: 0 };
    if (failed && time >= failed && time < retry!) return { color: colors.number, label: "retry soon", progress: 0 };
    const from = retry && time >= retry ? retry : start;
    return { color: colors.accent, label: "running", progress: clamp((time - from) / (end - from)) };
  };

  const scene: Scene = {
    reset: () => {
      plan = schedule(fail);
      time = 0;
    },
    finish: () => {
      time = total();
    },
    tick: (seconds) => {
      time = Math.min(total(), time + seconds);
      return time < total();
    },
    draw: (ctx, width, height, colors) => {
      const radius = width < 480 ? 17 : 24;
      const left = (x: number) => x * width;
      const rise = (y: number) => 34 + y * (height - 80);
      const find = (name: string) => tasks.find((task) => task.name === name)!;

      for (const task of tasks) {
        for (const name of task.after) {
          const from = find(name);
          const [x1, y1, x2, y2] = [left(from.x), rise(from.y), left(task.x), rise(task.y)];
          const length = Math.hypot(x2 - x1, y2 - y1);
          const [dx, dy] = [(x2 - x1) / length, (y2 - y1) / length];
          const [ex, ey] = [x2 - dx * (radius + 4), y2 - dy * (radius + 4)];
          ctx.strokeStyle = time >= plan.get(name)!.end ? colors.string : colors.rule;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x1 + dx * (radius + 2), y1 + dy * (radius + 2));
          ctx.lineTo(ex, ey);
          ctx.moveTo(ex - dx * 7 - dy * 4, ey - dy * 7 + dx * 4);
          ctx.lineTo(ex, ey);
          ctx.lineTo(ex - dx * 7 + dy * 4, ey - dy * 7 - dx * 4);
          ctx.stroke();
        }
      }

      ctx.textAlign = "center";
      for (const task of tasks) {
        const [x, y] = [left(task.x), rise(task.y)];
        const { color, label, progress } = state(task.name, colors);
        dot(ctx, x, y, radius, label === "done" ? color : colors.paper);
        ctx.lineWidth = 3;
        ctx.strokeStyle = label === "waiting" ? colors.rule : color;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
        ctx.stroke();
        if (label === "running") {
          ctx.globalAlpha = 0.25;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.arc(x, y, radius - 3, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * progress);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        if (label === "done" || label === "retry soon") {
          ctx.fillStyle = label === "done" ? colors.paper : color;
          ctx.fillText(label === "done" ? "✓" : "✕", x, y + 4);
        }
        ctx.fillStyle = colors.ink;
        ctx.fillText(task.name, x, y + radius + 17);
        if (label === "retry soon") {
          ctx.fillStyle = color;
          ctx.fillText("failed, will retry", x, y - radius - 9);
        }
      }

      ctx.fillStyle = colors.muted;
      ctx.textAlign = "left";
      ctx.fillText(time >= total() ? "run succeeded" : "run in progress", 4, 14);
    },
  };

  const view = stage(figure, scene);
  figure.querySelectorAll<HTMLButtonElement>("button[data-mode]").forEach((button, _, all) => {
    button.addEventListener("click", () => {
      fail = button.dataset.mode === "fail";
      all.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
      view.restart();
    });
  });
};
