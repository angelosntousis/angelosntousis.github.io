import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import { education, experience, intro, links, papers, projects, site } from "./content/site";
import { posts, type Post } from "./content/posts";

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(date));

const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section id={id} aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`}>{title}</h2>
    {children}
  </section>
);

const Footer = () => (
  <footer>
    <nav aria-label="Contact">
      {links.map((link) => <a key={link.label} href={link.href}>{link.label}</a>)}
    </nav>
  </footer>
);

const Home = () => (
  <>
    <main>
      <header className="hero">
        <img src="/images/orca.webp" alt="Pencil drawing of an orca" width="900" height="414" />
        <h1>{site.name}</h1>
        <p className="greek" lang="el">{site.greekName}</p>
        {intro.map((line) => <p key={line}>{line}</p>)}
        <nav aria-label="Contact">
          {links.map((link) => <a key={link.label} href={link.href}>{link.label}</a>)}
        </nav>
      </header>

      <Section id="research" title="Research">
        {papers.map((paper) => (
          <article key={paper.href}>
            <h3><a href={paper.href}>{paper.title}</a></h3>
            <p className="meta">
              {paper.authors.map((author, i) => (
                <span key={author}>{i > 0 && ", "}{author === site.name ? <strong>{author}</strong> : author}</span>
              ))}
              {" · "}arXiv, {paper.year}
            </p>
            <p>{paper.summary} <a href={`/blog/${paper.post}/`}>Read the short version →</a></p>
          </article>
        ))}
        <figure className="sampler" hidden>
          <canvas role="img" aria-label="Histogram of sampled particles settling onto a two-peaked target density" />
          <div className="controls">
            <button type="button" data-scheme="tamed" aria-pressed="true">tamed</button>
            <button type="button" data-scheme="euler" aria-pressed="false">plain Euler</button>
            <output />
          </div>
          <figcaption>
            A toy version. 4,000 particles start anywhere in [−8, 8] and try to sample π ∝ e<sup>−5u</sup>, where
            u(x) = x⁴/4 − x²/2. Plain Euler throws the far ones off to infinity; the tamed step brings them home.
          </figcaption>
        </figure>
      </Section>

      <Section id="writing" title="Writing">
        <ul className="list">
          {posts.map((post) => (
            <li key={post.slug}>
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <div>
                <h3><a href={`/blog/${post.slug}/`}>{post.title}</a></h3>
                <p>{post.summary}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {projects.length > 0 && (
        <Section id="projects" title="Projects">
          {projects.map((project) => (
            <article key={project.href}>
              <h3><a href={project.href}>{project.title}</a></h3>
              <p>{project.description}</p>
            </article>
          ))}
        </Section>
      )}

      <Section id="education" title="Education">
        <ul className="list">
          {education.map((item) => (
            <li key={item.title}>
              <span className="when">{item.date}</span>
              <div>
                <h3>{item.title}, {item.place}</h3>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="experience" title="Experience">
        <ul className="list">
          {experience.map((item) => (
            <li key={item.place}>
              <span className="when">{item.date}</span>
              <div>
                <h3>{item.title}, {item.place}</h3>
                <p>{item.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </main>
    <Footer />
  </>
);

const Article = ({ post }: { post: Post }) => (
  <>
    <a className="back" href="/">← {site.name}</a>
    <main>
      <article>
        <header className="article-header">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <h1>{post.title}</h1>
          <p>{post.summary}</p>
        </header>
        <div className="prose">
          <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex, rehypeHighlight]}>
            {post.content}
          </ReactMarkdown>
        </div>
      </article>
    </main>
    <Footer />
  </>
);

const NotFound = () => (
  <main className="not-found">
    <h1>404</h1>
    <p>This page is not in the support of the distribution.</p>
    <p><a href="/">← back home</a></p>
  </main>
);

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Links from the previous versions of the site looked like /#/writing/slug.
const legacyRedirect = `<script>(function(h){if(h.indexOf("#/")!==0)return;var p=h.slice(2).split("/");if((p[0]==="blog"||p[0]==="writing")&&p[1])location.replace("/blog/"+p[1]+"/");else location.replace("/"+(p[0]==="blog"?"#writing":p[0]==="research"?"#research":""))})(location.hash)</script>`;

const head = (title: string, description: string, path: string, type = "website") =>
  [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<link rel="canonical" href="${site.url}${path}" />`,
    `<link rel="alternate" type="application/rss+xml" title="${site.name}" href="/rss.xml" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${site.url}${path}" />`,
    `<meta property="og:image" content="${site.url}/og.png" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ");

export const paths = ["/", ...posts.map((post) => `/blog/${post.slug}/`)];

export const render = (path: string) => {
  const clean = path.replace(/index\.html$/, "").replace(/\/?$/, "/");
  if (clean === "/") {
    return {
      status: 200,
      head: `${head(site.name, site.description, "/")}\n    ${legacyRedirect}`,
      body: renderToStaticMarkup(<Home />),
    };
  }
  const post = posts.find((item) => clean === `/blog/${item.slug}/`);
  if (post) {
    return {
      status: 200,
      head: head(`${post.title} · ${site.name}`, post.summary, clean, "article"),
      body: renderToStaticMarkup(<Article post={post} />),
    };
  }
  return {
    status: 404,
    head: `<title>Not found · ${site.name}</title>\n    <meta name="robots" content="noindex" />`,
    body: renderToStaticMarkup(<NotFound />),
  };
};

export const sitemap = () =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((path) => `  <url><loc>${site.url}${path}</loc></url>`)
    .join("\n")}\n</urlset>\n`;

export const rss = () =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>\n<title>${site.name}</title>\n<link>${site.url}/</link>\n<description>${escape(site.description)}</description>\n${posts
    .map(
      (post) =>
        `<item><title>${escape(post.title)}</title><link>${site.url}/blog/${post.slug}/</link><guid>${site.url}/blog/${post.slug}/</guid><pubDate>${new Date(post.date).toUTCString()}</pubDate><description>${escape(post.summary)}</description></item>`,
    )
    .join("\n")}\n</channel></rss>\n`;
