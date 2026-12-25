import { CopyEmail } from "@/components/CopyEmail";
import { Header } from "@/components/Header";
import { Links } from "@/components/Links";
import { MotionInvite, MotionSwitch } from "@/components/Motion";
import { Mug } from "@/components/Mug";
import { Picture, sources } from "@/components/Picture";
import { Portrait } from "@/components/Portrait";
import { history, portrait, portraitSizes, skills, work } from "@/content/home";
import { site } from "@/content/site";
import "./home.scss";

/** The text takes turns on each side, and `data-mug` moves the mug to the other one. */
const side = (index: number, first: "left" | "right") => {
  const text = (index % 2 === 0) === (first === "left") ? "left" : "right";
  return { text, mug: text === "left" ? "right" : "left" };
};

const about = [
  "I studied computer science, then went into design.",
  "I design in Figma, and I build in React and Next.js.",
  "I check my work with the people who use it. After one launch, I went to the shops and asked the staff.",
];

// On the still page the portrait is the largest thing on screen, so it is asked for at once. The moving page never needs this picture.
const askForPortrait = `if (document.body.classList.contains("still")) document.head.append(Object.assign(document.createElement("link"), ${JSON.stringify({ rel: "preload", as: "image", fetchPriority: "high", imageSrcset: sources(portrait), imageSizes: portraitSizes })}))`;

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: askForPortrait }} />
      <Header />
      <MotionInvite />
      <main id="main" className="home">
        <div className="hero wrap">
          <Portrait />
          <h1>Hey, I’m Mahide, and I love cappuccin<span className="bean">o</span>.</h1>
          <p>So let’s make a cappuccino, shall we? On the way, I’ll show you my work as a UI/UX engineer.</p>
          <div className="actions">
            <a className="button main" href="#projects">See my work</a>
            <a className="button" href={site.cv}>Download CV</a>
          </div>
        </div>

        <div className="journey">
          <Mug />
          <div className="story wrap">
            <div className="rise" />

            <section id="coffee">
              <div className="beat" data-mug="coffee"><h2 className="left">A little about me.</h2></div>
              <div id="about">
                {about.map((text, i) => (
                  <div key={text} className={side(i, "right").text} data-mug={side(i, "right").mug}><p>{text}</p></div>
                ))}
              </div>
            </section>

            <section id="work">
              <div className="beat" data-mug="milk"><h2 className="right">Here’s some of my work.</h2></div>
              <div id="projects">
                {work.map(({ title, role, figure, text, note, link }, i) => (
                  <article key={title} className={`project ${side(i, "right").text} ${link ? "" : "small"}`} data-mug={side(i, "right").mug}>
                    <Picture figure={figure} sizes="(max-width: 48rem) 92vw, 24rem" />
                    <h3>{title}</h3>
                    <p className="soft">{role}</p>
                    {text && <p>{text}</p>}
                    {note && <p className="soft note">{note}</p>}
                    {link && <a href={link.href}>{link.label}</a>}
                  </article>
                ))}
              </div>
            </section>

            <section id="experience">
              <div className="beat" data-mug="centre"><h2 className="left">Where I’ve worked.</h2></div>
              <div id="jobs">
                {history.map(({ place, title, when, text }, i) => (
                  <div key={when} className={`job ${side(i, "left").text}`} data-mug={side(i, "left").mug}>
                    <h3>{place}</h3>
                    <p className="soft">{title}<br />{when}</p>
                    {text && <p>{text}</p>}
                  </div>
                ))}
              </div>
            </section>

            <section id="skills" data-mug="centre">
              <div className="around">
                <h2>What I can do.</h2>
                {skills.map(({ name, text }) => (
                  <div key={name} className="skill"><h3>{name}</h3><p className="soft">{text}</p></div>
                ))}
              </div>
            </section>

            <section id="contact" className="left" data-mug="finish">
              <h2>Let’s talk over a cappuccino.</h2>
              <a className="mail" href={`mailto:${site.email}`}>{site.email}</a>
              <CopyEmail email={site.email} />
              <Links />
              <MotionSwitch />
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
