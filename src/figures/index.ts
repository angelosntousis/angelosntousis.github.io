import { dag } from "./dag";
import { escape } from "./escape";
import { mixing } from "./mixing";
import { roles } from "./roles";
import { shift } from "./shift";
import { shuffle } from "./shuffle";
import { skew } from "./skew";
import { taming } from "./taming";

const figures: Record<string, (figure: HTMLElement) => void> = { escape, taming, mixing, shift, roles, dag, shuffle, skew };

export const mount = (figure: HTMLElement) => figures[figure.dataset.figure!]?.(figure);
