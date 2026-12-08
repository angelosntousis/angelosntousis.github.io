import { box, clamp, dot, ease } from "./draw";
import { stage, type Scene } from "./stage";

const LOOP = 9;

export const roles = (figure: HTMLElement) => {
  let time = 0;

  const scene: Scene = {
    reset: () => {
      time = 0;
    },
    finish: () => {
      time = 4.5;
    },
    tick: (seconds) => {
      time = (time + seconds) % LOOP;
      return true;
    },
    draw: (ctx, width, height, colors) => {
      const middle = width / 2;
      const wide = Math.min(width - 16, 340);
      const gap = 10;
      const each = Math.min((width - 16 - 2 * gap) / 3, 150);
      const executors = [-1, 0, 1].map((i) => middle + i * (each + gap));
      const airflow = 10;
      const driver = 112;
      const bottom = height - 78;

      const link = (x1: number, y1: number, x2: number, y2: number) => {
        ctx.strokeStyle = colors.rule;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      };
      const travel = (x1: number, y1: number, x2: number, y2: number, from: number, color: string) => {
        const t = (time - from) / 1.2;
        if (t > 0 && t < 1) dot(ctx, x1 + (x2 - x1) * ease(t), y1 + (y2 - y1) * ease(t), 5, color);
      };
      const title = (text: string, note: string, y: number, color: string) => {
        ctx.textAlign = "center";
        ctx.fillStyle = color;
        ctx.fillText(text, middle, y + 20);
        ctx.fillStyle = colors.muted;
        ctx.fillText(note, middle, y + 38);
      };

      const done = time > 6.8;
      link(middle, airflow + 50, middle, driver);
      executors.forEach((x) => link(middle, driver + 50, x, bottom));

      box(ctx, middle - wide / 2, airflow, wide, 50, colors.accent, colors.paper);
      title("Airflow", done ? "task succeeded ✓" : time > 1.2 ? "waiting for the job" : "it is time to run", airflow, colors.accent);
      box(ctx, middle - wide / 2, driver, wide, 50, colors.number, colors.paper);
      title("Spark driver", time < 1.2 ? "idle" : done ? "job finished" : "plans the work, sends tasks", driver, colors.number);

      const progress = clamp((time - 2.6) / 2.8);
      executors.forEach((x, i) => {
        box(ctx, x - each / 2, bottom, each, 52, colors.number, colors.paper);
        ctx.fillStyle = colors.tint;
        ctx.fillRect(x - each / 2 + 10, bottom + 32, each - 20, 8);
        ctx.fillStyle = progress === 1 ? colors.string : colors.number;
        ctx.fillRect(x - each / 2 + 10, bottom + 32, (each - 20) * progress, 8);
        ctx.fillStyle = colors.ink;
        ctx.textAlign = "center";
        ctx.fillText(each < 100 ? `exec. ${i + 1}` : `executor ${i + 1}`, x, bottom + 20);

        travel(middle, driver + 50, x, bottom, 1.4, colors.number);
        travel(x, bottom, middle, driver + 50, 5.4, colors.string);
      });
      travel(middle, airflow + 50, middle, driver, 0.2, colors.accent);
      travel(middle, driver, middle, airflow + 50, 6.6, colors.string);

      ctx.fillStyle = colors.muted;
      ctx.textAlign = "center";
      ctx.fillText("the data is read and written here, never in Airflow", middle, height - 6);
    },
  };

  stage(figure, scene);
};
