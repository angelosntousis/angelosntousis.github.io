import { escape } from "./escape";
import { mixing } from "./mixing";
import { shift } from "./shift";
import { taming } from "./taming";

const figures: Record<string, (figure: HTMLElement) => void> = { escape, taming, mixing, shift };

export const mount = (figure: HTMLElement) => figures[figure.dataset.figure!]?.(figure);
