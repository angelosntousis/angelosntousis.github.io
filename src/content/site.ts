export const site = {
  url: "https://angelosntousis.github.io",
  name: "Angelos Ntousis",
  greekName: "Άγγελος Ντούσης",
  tagline: "Sampling & Optimization",
  description: "MSc student in Artificial Intelligence at the University of Amsterdam, working on sampling, optimization and probability.",
  email: "angelos.ntousis@student.uva.nl",
};

export const links = [
  { label: "Email", href: `mailto:${site.email}` },
  { label: "Google Scholar", href: "https://scholar.google.com/citations?user=krsoRTMAAAAJ" },
  { label: "GitHub", href: "https://github.com/angelosntousis" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/angelosntousis/" },
  { label: "X", href: "https://x.com/angelosntousis" },
];

// The home page bio, in Markdown.
export const bio = `
I’m doing my master’s in Artificial Intelligence at the University of Amsterdam, after a BSc in Mathematics at the National and Kapodistrian University of Athens. I’m interested in the part of machine learning where there are theorems: sampling, optimization and probability.

As a research intern at the Archimedes Research Unit, I worked on sampling and optimization beyond global smoothness, which led to [a paper on tamed Langevin schemes](/research/) with Iosif Lytras. Before that I did satellite image segmentation at Demokritos, supervised by Basileios G. Gatos, and I spent summer 2026 on ML infrastructure at Optasia.
`;

export const researchIntro =
  "I study how to sample from and optimize over distributions that fall outside the comfortable setting: non-log-concave targets, and gradients that grow faster than linearly.";

export const papers = [
  {
    year: "2026",
    title:
      "Error estimates for tamed Euler and Randomized Euler schemes for SDEs with locally Lipschitz drift with applications to non-logconcave sampling and optimization",
    authors: ["Iosif Lytras", "Angelos Ntousis"],
    href: "https://arxiv.org/abs/2605.24937",
    summary:
      "Plain Langevin sampling can blow up when the gradient grows faster than linearly. We analyse two tamed schemes that stay stable, and prove non-asymptotic error bounds for them.",
    post: "sampling-mixing-and-taming",
  },
];
