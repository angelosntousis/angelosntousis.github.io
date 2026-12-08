import "@fontsource-variable/eb-garamond";
import "@fontsource-variable/eb-garamond/wght-italic.css";
import "katex/dist/katex.min.css";
import "./styles.css";
import { startSampler } from "./sampler";

const figure = document.querySelector<HTMLElement>(".sampler");
if (figure) startSampler(figure);
