import { site } from "@/content/site";

/** Temporary. Stage 9 in docs/PORTFOLIO-PLAN.md builds the real home page. */
export default function Home() {
  return (
    <main id="main">
      <h1>{site.name}</h1>
      <p>The new portfolio is being built.</p>
      <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
    </main>
  );
}
