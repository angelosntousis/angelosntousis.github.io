// The one-dimensional double well used by the figures: u(x) = (x² − 1)² / 4.
export const BETA = 5;
export const STEP = 0.05;
const A = 0.05;

export type Scheme = "euler" | "adtula" | "adtrlmc";

export const potential = (x: number) => (x * x - 1) ** 2 / 4;
export const drift = (x: number) => x * x * x - x;

// The switch g of the paper: no taming below 1, the usual taming above 2.
const gate = (t: number) => (t < 1 ? 0 : t < 2 ? 5 * (t - 1) ** 2 - 3 * (t - 1) ** 3 : t);

// ℓ = 2, so the switch looks at λ|x|⁶. `adaptive: false` gives the kTULA baseline.
export const tamedDrift = (x: number, step: number, adaptive = true) => {
  const t = step * x ** 6;
  return A * x + (drift(x) - A * x) / Math.sqrt(1 + (adaptive ? gate(t) : t));
};

export const random = (seed: number) => {
  let state = seed >>> 0;
  const uniform = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const normal = () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform());
  return { uniform, normal };
};

export const advance = (scheme: Scheme, x: number, rng: ReturnType<typeof random>) => {
  const noise = Math.sqrt(2 / BETA);
  if (scheme === "adtrlmc") {
    const tau = rng.uniform();
    const first = Math.sqrt(tau * STEP) * rng.normal();
    const rest = Math.sqrt((1 - tau) * STEP) * rng.normal();
    const middle = x - STEP * tau * tamedDrift(x, STEP) + noise * first;
    return x - STEP * tamedDrift(middle, STEP) + noise * (first + rest);
  }
  const force = scheme === "euler" ? drift(x) : tamedDrift(x, STEP);
  return x - STEP * force + noise * Math.sqrt(STEP) * rng.normal();
};
