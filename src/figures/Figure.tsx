import type { ReactNode } from "react";

type Content = { label: string; controls?: ReactNode; caption: string };

const choice = (name: "data-start" | "data-scheme" | "data-mode", value: string, label: string, pressed = false) => (
  <button type="button" {...{ [name]: value }} aria-pressed={pressed}>{label}</button>
);

const content: Record<string, Content> = {
  roles: {
    label: "Airflow starts a job, the Spark driver hands tasks to executors, and success is reported back",
    caption: "Airflow says when. The driver says how. The executors do the work.",
  },
  dag: {
    label: "A pipeline graph whose tasks run once the tasks before them have succeeded",
    controls: (
      <>
        {choice("data-mode", "ok", "All goes well", true)}
        {choice("data-mode", "fail", "One task fails")}
      </>
    ),
    caption: "A task starts only when everything pointing into it has succeeded. A failed task is retried on its own; finished work is not repeated.",
  },
  shuffle: {
    label: "Rows are filtered inside their partitions, then moved so that each customer's rows are together",
    caption: "Filtering stays inside a partition. Grouping by customer forces rows to move.",
  },
  skew: {
    label: "Six tasks running side by side, with one far slower than the rest until its key is split",
    controls: (
      <>
        {choice("data-mode", "skewed", "One hot key", true)}
        {choice("data-mode", "salted", "Split the key")}
      </>
    ),
    caption: "About the same total work both times. Only the balance changes. The timings are illustrative.",
  },
  escape: {
    label: "Plain Euler and adTULA walking on a double-well potential from the same start with the same noise",
    controls: (
      <>
        {choice("data-start", "6.6", "Start at 6.6", true)}
        {choice("data-start", "5", "Start at 5")}
      </>
    ),
    caption:
      "A double well, u(x) = (x² − 1)² / 4, with step size 0.05. Both walkers get the same noise. From 6.6 each Euler step overshoots further than the last. From 5 it survives, which is what makes the problem easy to miss.",
  },
  taming: {
    label: "The original drift, the always-tamed drift and the adaptive tamed drift as the step size changes",
    controls: (
      <label>
        step size λ <input type="range" min="0" max="1" step="any" /> <output>0.050</output>
      </label>
    ),
    caption:
      "Inside the shaded region, λ|x|⁶ < 1, the adaptive drift is exactly the original one. Just outside, it dips while the switch turns on, then follows the usual tamed drift, which grows at most linearly. A smaller step size widens the region.",
  },
  mixing: {
    label: "Histogram of 4000 particles moving towards the target distribution under three schemes",
    controls: (
      <>
        {choice("data-scheme", "euler", "Plain Euler", true)}
        {choice("data-scheme", "adtula", "adTULA")}
        {choice("data-scheme", "adtrlmc", "adTRLMC")}
      </>
    ),
    caption:
      "4000 particles start spread evenly over [−8, 8] and run at β = 5, λ = 0.05. This is a one-dimensional illustration, not one of the experiments in the paper.",
  },
  shift: {
    label: "Schematic of an auxiliary process that moves from the exact diffusion to the algorithm",
    controls: <button type="button" data-replay="">Replay</button>,
    caption:
      "The auxiliary process starts with the exact diffusion. At each step it is nudged part of the way towards the algorithm (dashed) and then follows the exact dynamics. At the last step it jumps all the way and takes one step of the algorithm.",
  },
};

export const Figure = ({ name }: { name: string }) => {
  const figure = content[name];
  if (!figure) throw new Error(`Unknown figure "${name}".`);
  return (
    <figure className="figure" data-figure={name}>
      <canvas role="img" aria-label={figure.label} />
      {figure.controls && <div className="controls">{figure.controls}</div>}
      <figcaption>{figure.caption}</figcaption>
    </figure>
  );
};
