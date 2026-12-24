import type { Figure } from "@/content/cases";

type Props = { figure: Omit<Figure, "caption">; sizes: string; eager?: boolean; className?: string };

/** Static export has no image server, so sizes are generated ahead of time. */
export function Picture({ figure, sizes, eager, className }: Props) {
  const url = (width: number) => `/images/${figure.src}-${width}.webp`;
  return (
    <img
      className={className}
      src={url(figure.widths.at(-1)!)}
      srcSet={figure.widths.map((width) => `${url(width)} ${width}w`).join(", ")}
      sizes={sizes}
      width={figure.width}
      height={figure.height}
      alt={figure.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
