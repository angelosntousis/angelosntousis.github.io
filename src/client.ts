import "@fontsource-variable/newsreader";
import "@fontsource-variable/dm-sans";
import "katex/dist/katex.min.css";
import "./styles.css";

const root = document.documentElement;

const figures = document.querySelectorAll<HTMLElement>("[data-figure]");
if (figures.length) import("./figures").then(({ mount }) => figures.forEach(mount));

document.querySelector(".theme-toggle")?.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("theme", root.dataset.theme);
  } catch {
    // Storage can be blocked; the choice then lasts for this page only.
  }
});
