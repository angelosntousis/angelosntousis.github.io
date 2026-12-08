import { drift, tamedDrift } from "./schemes";
import { stage, type Scene } from "./stage";

const X = 3.2;
const Y = 18;
const LOW = Math.log(0.005);
const HIGH = Math.log(0.5);

export const taming = (figure: HTMLElement) => {
  const slider = figure.querySelector("input")!;
  const output = figure.querySelector("output")!;
  let step = 0.05;
  let time = 0;
  let manual = false;

  const set = (value: number) => {
    step = value;
    output.textContent = value.toFixed(3);
    slider.value = String((Math.log(value) - LOW) / (HIGH - LOW));
  };

  const scene: Scene = {
    reset: () => {
      time = 0;
    },
    finish: () => {
      manual = true;
    },
    // Sweeps λ back and forth until the reader takes the slider.
    tick: (seconds) => {
      if (manual) return false;
      time += seconds;
      const middle = (LOW + HIGH) / 2;
      set(Math.exp(middle + ((HIGH - LOW) / 2) * Math.sin(time * 0.55 + 0.4)));
      return true;
    },
    draw: (ctx, width, height, colors) => {
      const left = (x: number) => ((x + X) / (2 * X)) * width;
      const rise = (y: number) => height / 2 - (y / Y) * (height / 2 - 6);
      const edge = step ** (-1 / 6); // λ|x|⁶ = 1

      ctx.fillStyle = colors.tint;
      ctx.fillRect(left(-edge), 0, left(edge) - left(-edge), height);

      ctx.strokeStyle = colors.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, rise(0));
      ctx.lineTo(width, rise(0));
      ctx.moveTo(left(0), 0);
      ctx.lineTo(left(0), height);
      ctx.stroke();

      const curve = (f: (x: number) => number, color: string, thickness: number, dash: number[]) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = thickness;
        ctx.setLineDash(dash);
        ctx.beginPath();
        for (let i = 0; i <= 500; i++) {
          const x = -X + (2 * X * i) / 500;
          ctx[i ? "lineTo" : "moveTo"](left(x), rise(f(x)));
        }
        ctx.stroke();
        ctx.setLineDash([]);
      };
      curve(drift, colors.number, 1.8, []);
      curve((x) => tamedDrift(x, step, false), colors.muted, 1.6, [5, 5]);
      curve((x) => tamedDrift(x, step), colors.accent, 2.6, []);

      ctx.textAlign = "left";
      [
        ["original h", colors.number],
        ["kTULA (always tamed)", colors.muted],
        ["adTULA", colors.accent],
      ].forEach(([label, color], row) => {
        ctx.fillStyle = color;
        ctx.fillRect(10, 13 + row * 18, 14, 3);
        ctx.fillText(label, 30, 18 + row * 18);
      });

      ctx.fillStyle = colors.muted;
      ctx.textAlign = "center";
      ctx.fillText("untouched: hλ = h", left(0), height - 10);
      for (const x of [-3, 3]) ctx.fillText(String(x), left(x), rise(0) + (x < 0 ? -8 : 16));
    },
  };

  const view = stage(figure, scene);
  set(step);
  slider.addEventListener("input", () => {
    manual = true;
    set(Math.exp(LOW + Number(slider.value) * (HIGH - LOW)));
    view.paint();
  });
};
