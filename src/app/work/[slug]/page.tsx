import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Links } from "@/components/Links";
import { Picture } from "@/components/Picture";
import { PosDemo } from "@/components/PosDemo";
import { cases, getCase, type Figure } from "@/content/cases";
import { site } from "@/content/site";
import styles from "./story.module.scss";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => cases.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const study = getCase((await params).slug);
  if (!study) return {};
  const url = `/work/${study.slug}/`, title = `${study.client}: ${study.title}`;
  return {
    title,
    description: study.summary,
    alternates: { canonical: url },
    openGraph: { type: "article", url, siteName: site.name, title, description: study.summary, images: [site.preview] },
  };
}

function Shot({ figure, eager }: { figure: Figure; eager?: boolean }) {
  return (
    <figure className={figure.narrow ? styles.narrow : undefined}>
      <Picture figure={figure} eager={eager} sizes={figure.narrow ? "24rem" : "(max-width: 82rem) 94vw, 80rem"} />
      <figcaption>{figure.caption}</figcaption>
    </figure>
  );
}

export default async function Story({ params }: Props) {
  const study = getCase((await params).slug);
  if (!study) notFound();
  const next = cases[(cases.indexOf(study) + 1) % cases.length]!;

  return (
    <>
      <Header />
      <main id="main" className={`wrap ${styles.story}`}>
        <h1>{study.title}</h1>
        <p className={styles.lede}>{study.summary}</p>
        <dl className={styles.facts}>
          {study.facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        {study.note && <p className={styles.note}>{study.note}</p>}
        {study.link && (
          <a className="button" href={study.link.href}>{study.link.label} <ArrowUpRightIcon size={18} weight="bold" aria-hidden="true" /></a>
        )}
        {study.hero && <Shot figure={study.hero} eager />}

        {study.sections.map(({ heading, body, points, aside, figures, compare }) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <div className={styles.text}>
              {body?.map((text) => <p key={text}>{text}</p>)}
              {points && <dl>{points.map(({ title, text }) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>}
              {aside && <Shot figure={aside} />}
            </div>
            {figures && (
              <div className={compare ? `${styles.pair} ${styles.compare}` : figures.length > 1 ? styles.pair : styles.single}>
                {figures.map((figure) => <Shot key={figure.src} figure={figure} />)}
              </div>
            )}
          </section>
        ))}

        {study.demo && (
          <section>
            <h2>Try it</h2>
            <div className={styles.text}><p>{study.demo}</p></div>
            <div className={styles.single}><PosDemo /></div>
          </section>
        )}

        {study.results.length > 0 && (
          <section>
            <h2>The result</h2>
            <dl className={styles.results}>
              {study.results.map(({ value, label }) => <div key={label}><dt>{value}</dt><dd>{label}</dd></div>)}
            </dl>
          </section>
        )}

        <div className={styles.next}>
          <p className="soft">Next story</p>
          <a href={`/work/${next.slug}/`}>{next.title}</a>
        </div>
      </main>
      <footer className={styles.footer}>
        <div className="wrap">
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <Links />
        </div>
      </footer>
    </>
  );
}
