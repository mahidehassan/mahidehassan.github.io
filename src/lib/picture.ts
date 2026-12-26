import type { Figure } from "@/content/cases";

type Files = Pick<Figure, "src" | "widths">;

const file = (src: string, width: number) => `/images/${src}-${width}.webp`;
export const largest = ({ src, widths }: Files) => file(src, widths.at(-1)!);
export const sources = ({ src, widths }: Files) => widths.map((width) => `${file(src, width)} ${width}w`).join(", ");

/** How wide a picture is shown in a story. */
export const shotSizes = ({ narrow }: Pick<Figure, "narrow">) => (narrow ? "24rem" : "(max-width: 82rem) 94vw, 80rem");
