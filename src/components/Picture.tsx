import type { Figure } from "@/content/cases";

type Props = { figure: Omit<Figure, "caption">; sizes: string; eager?: boolean; className?: string };

const file = (src: string, width: number) => `/images/${src}-${width}.webp`;
export const sources = ({ src, widths }: Pick<Figure, "src" | "widths">) => widths.map((width) => `${file(src, width)} ${width}w`).join(", ");

/** Static export has no image server, so sizes are generated ahead of time. */
export function Picture({ figure, sizes, eager, className }: Props) {
  return (
    <img
      className={className}
      src={file(figure.src, figure.widths.at(-1)!)}
      srcSet={sources(figure)}
      sizes={sizes}
      width={figure.width}
      height={figure.height}
      alt={figure.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
