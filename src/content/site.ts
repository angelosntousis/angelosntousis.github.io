export const site = {
  url: "https://angelosntousis.github.io",
  name: "Angelos Ntousis",
  greekName: "Άγγελος Ντούσης",
  description: "Mathematician studying AI. Sampling, optimization and probability.",
  email: "angelos.ntousis@student.uva.nl",
};

export const links = [
  { label: "email", href: `mailto:${site.email}` },
  { label: "scholar", href: "https://scholar.google.com/citations?user=krsoRTMAAAAJ" },
  { label: "github", href: "https://github.com/angelosntousis" },
  { label: "linkedin", href: "https://www.linkedin.com/in/angelosntousis/" },
  { label: "x", href: "https://x.com/angelosntousis" },
];

export const intro = [
  "I studied mathematics and I’m now doing a master’s in AI at the University of Amsterdam.",
  "I like the part of machine learning where there are theorems: sampling, optimization and probability. I also like making models run.",
];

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

// Add entries here and a "Projects" section appears on the home page.
export const projects: { title: string; description: string; href: string }[] = [];

export const education = [
  { date: "2026–now", title: "MSc Artificial Intelligence", place: "University of Amsterdam" },
  { date: "2020–2025", title: "BSc Mathematics", place: "National and Kapodistrian University of Athens" },
];

export const experience = [
  { date: "summer 2026", title: "ML Infrastructure Engineer", place: "Optasia", description: "Model serving and ML infrastructure." },
  { date: "summer 2025 – Feb 2026", title: "AI Research Intern", place: "Archimedes Research Unit", description: "Sampling and optimization beyond global smoothness." },
  { date: "2024–2025", title: "Research", place: "Computational Intelligence Laboratory, Demokritos", description: "Satellite image segmentation, supervised by Basileios G. Gatos." },
];
