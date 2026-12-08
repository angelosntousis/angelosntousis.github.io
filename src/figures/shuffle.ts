import { box, clamp, dot, ease } from "./draw";
import { stage, type Scene } from "./stage";

const LOOP = 10;
const PER = 12; // rows in each input partition

// Each row has a customer (0, 1 or 2) or is filtered out (-1).
const rows = [
  [0, 1, 2, -1, 1, 0, 2, 2, -1, 0, 1, 0],
  [2, -1, 0, 1, 1, 2, 0, -1, 1, 2, 0, 1],
  [1, 2, 0, 0, -1, 2, 1, 0, 2, -1, 2, 1],
].flatMap((keys, partition) => keys.map((key, i) => ({ key, partition, i })));

// Where each surviving row ends up within its customer's partition.
const rank = rows.map((row, at) => rows.slice(0, at).filter((other) => other.key === row.key).length);

export const shuffle = (figure: HTMLElement) => {
  let time = 0;

  const scene: Scene = {
    reset: () => {
      time = 0;
    },
    finish: () => {
      time = 6.5;
    },
    tick: (seconds) => {
      time = (time + seconds) % LOOP;
      return true;
    },
    draw: (ctx, width, height, colors) => {
      const palette = [colors.accent, colors.number, colors.string];
      const gap = 10;
      const each = (width - 2 * gap - 2) / 3;
      const tall = 70;
      const top = 30;
      const bottom = height - tall - 24;
      const left = (partition: number) => 1 + partition * (each + gap);

      const filtered = clamp((time - 1.2) / 1);
      const moved = clamp((time - 3) / 2.4);
      const summed = clamp((time - 6.8) / 1);

      ctx.textAlign = "center";
      for (let p = 0; p < 3; p++) {
        box(ctx, left(p), top, each, tall, colors.rule);
        box(ctx, left(p), bottom, each, tall, moved === 1 ? palette[p] : colors.rule);
        ctx.fillStyle = colors.muted;
        ctx.fillText(`partition ${p + 1}`, left(p) + each / 2, top - 8);
        ctx.fillStyle = moved > 0 ? palette[p] : colors.muted;
        ctx.fillText(`customer ${"ABC"[p]}`, left(p) + each / 2, height - 6);
      }

      const cell = (partition: number, y: number, i: number, columns: number, spacing: number) => ({
        x: left(partition) + each / 2 + ((i % columns) - (columns - 1) / 2) * spacing,
        y: y + 16 + Math.floor(i / columns) * 19,
      });
      const spacing = Math.min(18, (each - 12) / 6);

      rows.forEach((row, at) => {
        const from = cell(row.partition, top, row.i, PER / 2, spacing);
        if (row.key < 0) {
          ctx.globalAlpha = 1 - filtered;
          dot(ctx, from.x, from.y + 10, 5, colors.muted);
          ctx.globalAlpha = 1;
          return;
        }
        const to = cell(row.key, bottom, rank[at], 6, spacing);
        // Rows leave a little after one another, which reads as traffic.
        const t = ease(clamp(moved * 1.6 - (at / rows.length) * 0.6));
        let x = from.x + (to.x - from.x) * t;
        let y = from.y + 10 + (to.y - from.y - 6) * t;
        if (summed > 0) {
          x += (left(row.key) + each / 2 - x) * ease(summed);
          y += (bottom + tall / 2 - y) * ease(summed);
        }
        dot(ctx, x, y, Math.min(5, spacing / 2.4), palette[row.key]);
      });

      if (summed === 1) {
        for (let p = 0; p < 3; p++) {
          dot(ctx, left(p) + each / 2, bottom + tall / 2, 17, palette[p]);
          ctx.fillStyle = colors.paper;
          ctx.fillText("Σ", left(p) + each / 2, bottom + tall / 2 + 4);
        }
      }

      const step =
        time < 1.2 ? "rows start wherever they were read"
        : time < 3 ? "filter: each partition works alone"
        : time < 6.8 ? "shuffle: rows cross the network"
        : "sum: one total per customer";
      ctx.fillStyle = colors.ink;
      ctx.fillText(step, width / 2, (top + tall + bottom) / 2 + 4);
    },
  };

  stage(figure, scene);
};
