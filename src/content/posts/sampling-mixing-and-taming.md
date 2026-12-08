---
title: "Sampling, Mixing, and Taming"
date: "2026-07-18"
summary: "Why Euler steps break when the drift grows too fast, how to tame them only when needed, and what we can prove about it."
---

Many machine learning problems can be viewed as sampling from a probability distribution rather than simply optimizing an objective.

Langevin algorithms provide an elegant connection between probability, optimization, and stochastic differential equations. Their behavior, however, changes dramatically once we leave the comfort of convexity and global smoothness.

## The setting

Suppose the target distribution is

$$
\pi_\beta(x) \propto e^{-\beta u(x)}.
$$

The corresponding Langevin diffusion is

$$
dX_t=-h(X_t)\,dt+\sqrt{\frac{2}{\beta}}\,dW_t, \qquad h=\nabla u,
$$

whose invariant distribution is $\pi_\beta$. The inverse temperature $\beta$ decides how sharply $\pi_\beta$ concentrates around the minimizers of $u$.

The simplest numerical approximation is the Unadjusted Langevin Algorithm

$$
X_{n+1}=X_n-\lambda h(X_n)+\sqrt{\frac{2\lambda}{\beta}}\,\xi_{n+1},
$$

with step size $\lambda$ and standard Gaussian noise $\xi_{n+1}$.

## When Euler breaks

When $h$ is globally Lipschitz, the discretization error can be controlled with classical arguments. When the drift is only locally Lipschitz and grows super-linearly, the same Euler step may become unstable. Far from the origin the drift is so large that one step jumps past the minimum and lands even farther out, where the drift is larger still.

::figure escape::

## Taming, only when needed

Taming replaces the original drift $h$ by a step-size-dependent approximation $h_\lambda$ that grows at most linearly while satisfying $h_\lambda(x)\to h(x)$ as $\lambda\to0$. In our work, we use

$$
h_\lambda(x)=ax+\frac{h(x)-ax}{\sqrt{1+g\big(\lambda\|x\|^{2(\ell+1)}\big)}},
$$

where $\ell$ measures how fast the drift grows, $a>0$ comes from a dissipativity condition, and $g$ is a smooth switch:

$$
g(t)=\begin{cases}0, & t<1,\\ 5(t-1)^2-3(t-1)^3, & 1\le t<2,\\ t, & t\ge 2.\end{cases}
$$

The switch is the point. A usual taming takes $g(t)=t$, which perturbs the drift everywhere, including the places where nothing was wrong. With our $g$, the drift is left exactly as it is in the moderate region, and taming starts only where super-linear growth could destabilize the step.

::figure taming::

## Two schemes

The first is adTULA, an explicit Euler step with the adaptive drift:

$$
X_{n+1}=X_n-\lambda h_\lambda(X_n)+\sqrt{\frac{2\lambda}{\beta}}\,\xi_{n+1}.
$$

The second, adTRLMC, adds randomness to the integrator itself. It draws a uniform time $\tau\in(0,1)$, takes a partial step to that time, and uses the drift found there for the full step:

$$
\begin{aligned}
Y^{\tau}_{n+1}&=Y_n-\lambda\tau\, h_\lambda(Y_n)+\sqrt{2/\beta}\,\Delta W^{\tau}_{n+1},\\
Y_{n+1}&=Y_n-\lambda\, h_\lambda\big(Y^{\tau}_{n+1}\big)+\sqrt{2/\beta}\,\Delta W_{n+1}.
\end{aligned}
$$

Here $\Delta W^{\tau}_{n+1}$ and $\Delta W_{n+1}$ are increments of the same Brownian motion over the times $\lambda\tau$ and $\lambda$.

::figure mixing::

## How close is close?

To measure convergence, we consider several complementary notions of distance between probability distributions. The Kullback–Leibler divergence is

$$
\mathrm{KL}(\mu\|\nu)=\int \log\!\left(\frac{d\mu}{d\nu}\right)d\mu,
$$

total variation (TV) measures the largest difference in probability assigned to the same event, and the Wasserstein distance $W_2$ measures the minimal quadratic transportation cost between two distributions.

The target distribution is assumed to satisfy a logarithmic Sobolev inequality (LSI)

$$
\mathrm{KL}(\mu\|\pi_\beta)\leq\frac{1}{2C_{\mathrm{LSI}}}I_{\pi_\beta}(\mu),
$$

where $I_{\pi_\beta}(\mu)$ is the relative Fisher information. This does not require log-concavity: a double well satisfies it too. The LSI converts entropy dissipation of the continuous Langevin diffusion into exponential convergence toward $\pi_\beta$. It also implies a transportation inequality of the form

$$
W_2(\mu,\pi_\beta)^2\leq\frac{2}{C_{\mathrm{LSI}}}\mathrm{KL}(\mu\|\pi_\beta).
$$

## What we prove

Our analysis separates two sources of error: the mixing error of the continuous diffusion and the discretization error introduced by the numerical scheme. For adTULA this gives, after $n$ steps,

$$
\begin{aligned}
\mathrm{KL}\big(\mathrm{Law}(X_n)\,\|\,\pi_\beta\big)\le{}& \underbrace{C\big((n\lambda)\vee\log n\big)\lambda^2}_{\text{discretization}}\\
&+\underbrace{C'e^{-cn\lambda}}_{\text{mixing}}.
\end{aligned}
$$

For adTRLMC we work in total variation, and in $W_2$ we obtain

$$
W_2\big(\mathrm{Law}(Y_n),\pi_\beta\big)\le C\big(\lambda+e^{-c_0 n\lambda}\big).
$$

Up to logarithmic factors, the number of steps needed to reach accuracy $\varepsilon$ is:

$$
\begin{array}{l|ccc}
 & \mathrm{KL} & \mathrm{TV} & W_2\\ \hline
\text{adTULA} & \varepsilon^{-1/2} & \varepsilon^{-1} & \varepsilon^{-1}\\
\text{adTRLMC} & \text{—} & \varepsilon^{-1} & \varepsilon^{-1}
\end{array}
$$

The KL rate for adTULA improves on the $\varepsilon^{-2/3}$ previously known in this setting. For adTRLMC, the total variation guarantee is, to our knowledge, the first for a randomized scheme when the drift grows super-linearly. It also needs less smoothness than adTULA, with no condition on how the Hessian of $u$ varies.

Underneath both are error estimates between the scheme and the diffusion that hold for general drifts $h$, whether or not they are gradients.

## The idea behind the proof

The algorithm and the diffusion move by different rules, so comparing them directly mixes up two effects: the error made by discretizing, and the way the diffusion forgets where it started. We follow the shifted composition method of Altschuler and Chewi, which introduces a third process that interpolates between the two.

::figure shift::

What is new in our setting is that the cost of coupling two trajectories depends on where they are, because the drift is not globally Lipschitz. Controlling the moments of the auxiliary process takes care of it.

## In experiments

We first sample from a 100-dimensional distribution with a double well in one direction and stiff Gaussian directions in the others, starting far out at $x_1=200$. The unadjusted Langevin algorithm becomes non-finite within a few iterations in every one of 30 runs, while the tamed schemes stay stable. In the double-well direction, adTULA is more accurate than always-on taming at the two larger step sizes; at the smallest one the differences are within Monte Carlo noise. In the Gaussian directions it is more accurate at every step size tested, and adTRLMC is far more accurate still.

We also train a small neural network with a sixth-order regularizer. SGD with momentum diverges in all five runs. Adam, RMSProp, AMSGrad and our two schemes all stay finite, and ours reach the smallest training objective.

## Back to optimization

Since $\pi_\beta$ concentrates near the minimizers of $u$ as $\beta$ grows, a sampler is also an optimizer. The expected excess risk is bounded by the sampling error plus a term of order $\log\beta/\beta$, so our guarantees carry over to non-convex optimization.

The main point is that taming preserves stability without discarding the original Langevin dynamics, and that it only has to act where the danger is. This makes it possible to obtain non-asymptotic sampling guarantees even when the drift grows super-linearly and the target distribution is non-log-concave.

---

*Joint work with Iosif Lytras. The [code for the experiments](https://github.com/angelosntousis/tamed-langevin) is on GitHub, and an [earlier version of the paper](https://arxiv.org/abs/2605.24937) is on arXiv. This note was updated in December 2026 to follow the current version.*
