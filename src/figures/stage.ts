export type Palette = Record<"paper" | "ink" | "muted" | "rule" | "accent" | "tint" | "number" | "string", string>;

export type Scene = {
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number, colors: Palette) => void;
  /** Moves time forward; returns false once there is nothing left to animate. */
  tick: (seconds: number) => boolean;
  reset: () => void;
  /** Jumps to a representative frame, for readers who prefer no motion. */
  finish: () => void;
};

const names = ["paper", "ink", "muted", "rule", "accent", "tint", "number", "string"] as const;

const palette = () => {
  const style = getComputedStyle(document.documentElement);
  return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(`--${name}`).trim()])) as Palette;
};

export const stage = (figure: HTMLElement, scene: Scene) => {
  const canvas = figure.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let colors = palette();
  let visible = false;
  let running = !still;
  let frame = 0;
  let last = 0;

  const paint = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width) return;
    const ratio = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.font = '12px "DM Sans Variable", system-ui, sans-serif';
    ctx.lineJoin = ctx.lineCap = "round";
    scene.draw(ctx, width, height, colors);
  };

  const loop = (now: number) => {
    const seconds = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    running = scene.tick(seconds);
    paint();
    frame = running && visible ? requestAnimationFrame(loop) : 0;
  };

  const wake = () => {
    if (!frame && running && visible) {
      last = 0;
      frame = requestAnimationFrame(loop);
    }
  };

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  }, { threshold: 0.35 }).observe(canvas);
  new ResizeObserver(paint).observe(canvas);
  new MutationObserver(() => {
    colors = palette();
    paint();
  }).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  document.fonts.ready.then(paint);

  if (still) scene.finish();

  return {
    paint,
    /** Starts the scene over; used by the controls. */
    restart: () => {
      scene.reset();
      running = true;
      wake();
      paint();
    },
  };
};
