// Toy Langevin sampler for u(x) = x⁴/4 − x²/2, whose gradient grows super-linearly.
export const BETA = 5;
export const STEP = 0.05;

export type Scheme = "tamed" | "euler";

const gradient = (x: number) => x * x * x - x;

// h_λ(x) = a·x + (h(x) − a·x) / sqrt(1 + λ|x|^(2(ℓ+1))), with a = 1 and ℓ = 2.
const tamedGradient = (x: number) => x + (gradient(x) - x) / Math.sqrt(1 + STEP * x ** 6);

const gaussian = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

export const initial = (count: number) => Float64Array.from({ length: count }, () => 16 * Math.random() - 8);

export const advance = (particles: Float64Array, scheme: Scheme) => {
  const drift = scheme === "tamed" ? tamedGradient : gradient;
  const noise = Math.sqrt((2 * STEP) / BETA);
  for (let i = 0; i < particles.length; i++) {
    const x = particles[i];
    if (Number.isNaN(x)) continue;
    const next = x - STEP * drift(x) + noise * gaussian();
    particles[i] = Math.abs(next) > 1e6 ? NaN : next; // NaN marks a diverged particle
  }
};
