import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import { bio, links, papers, researchIntro, site } from "./content/site";
import { posts, type Post } from "./content/posts";
import { Figure } from "./figures/Figure";

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(date));

const sections = [
  { path: "/research/", label: "Research" },
  { path: "/writing/", label: "Writing" },
];

const ThemeToggle = () => (
  <button className="theme-toggle" type="button" aria-label="Switch colour theme" title="Switch colour theme">
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" />
    </svg>
  </button>
);

const Layout = ({ path, children }: { path: string; children: ReactNode }) => (
  <div className="wrap">
    <header className="top">
      {path !== "/" && <a className="home-link" href="/">{site.name}</a>}
      <nav aria-label="Main">
        {sections.map((section) => (
          <a key={section.path} href={section.path} aria-current={path === section.path ? "page" : undefined}>{section.label}</a>
        ))}
        <ThemeToggle />
      </nav>
    </header>
    <main>{children}</main>
    <footer>© {new Date().getFullYear()} {site.name}</footer>
  </div>
);

const Home = () => (
  <section className="intro" aria-labelledby="name">
    <div className="intro-copy">
      <p className="eyebrow">{site.tagline}</p>
      <h1 id="name">{site.name}</h1>
      <div className="bio"><ReactMarkdown>{bio}</ReactMarkdown></div>
      <ul className="profiles" aria-label="Profiles">
        {links.map((link) => <li key={link.label}><a href={link.href}>{link.label}</a></li>)}
      </ul>
    </div>
    <figure className="portrait">
      <img src="/images/portrait.webp" alt={`Portrait of ${site.name}`} width="640" height="640" />
      <figcaption lang="el">{site.greekName}</figcaption>
    </figure>
  </section>
);

const Research = () => (
  <div className="column">
    <div className="page-heading">
      <h1>Research</h1>
      <p>{researchIntro}</p>
    </div>
    {papers.map((paper) => (
      <article className="entry" key={paper.href}>
        <p className="entry-meta">arXiv · {paper.year}</p>
        <h2><a href={paper.href}>{paper.title}</a></h2>
        <p className="authors">
          {paper.authors.map((author, i) => (
            <span key={author}>{i > 0 && ", "}{author === site.name ? <strong>{author}</strong> : author}</span>
          ))}
        </p>
        <p>{paper.summary}</p>
        <p className="entry-links">
          <a href={paper.href}>Paper ↗</a>
          <a href={`/blog/${paper.post}/`}>Short version →</a>
        </p>
      </article>
    ))}
  </div>
);

const Writing = () => (
  <div className="column">
    <div className="page-heading">
      <h1>Writing</h1>
    </div>
    {posts.map((post) => (
      <article className="entry" key={post.slug}>
        <p className="entry-meta"><time dateTime={post.date}>{formatDate(post.date)}</time></p>
        <h2><a href={`/blog/${post.slug}/`}>{post.title}</a></h2>
        <p>{post.summary}</p>
      </article>
    ))}
  </div>
);

const Article = ({ post }: { post: Post }) => (
  <article className="column">
    <div className="page-heading">
      <p className="entry-meta"><time dateTime={post.date}>{formatDate(post.date)}</time></p>
      <h1>{post.title}</h1>
      <p>{post.summary}</p>
    </div>
    <div className="prose">
      {/* A line reading ::figure name:: places an animation; odd parts are those names. */}
      {post.content.split(/^::figure (\w+)::$/m).map((part, i) =>
        i % 2 ? (
          <Figure key={i} name={part} />
        ) : (
          <ReactMarkdown key={i} remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex, rehypeHighlight]}>
            {part}
          </ReactMarkdown>
        ),
      )}
    </div>
  </article>
);

const NotFound = () => (
  <div className="column page-heading">
    <h1>404</h1>
    <p>This page is not in the support of the distribution.</p>
    <p><a href="/">← Back home</a></p>
  </div>
);

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Runs before first paint so a saved dark theme does not flash light.
const themeScript = `<script>(function(){var t;try{t=localStorage.getItem("theme")}catch(e){}document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")})()</script>`;

// Links from the first versions of the site looked like /#/writing/slug.
const legacyRedirect = `<script>(function(h){if(h.indexOf("#/")!==0)return;var p=h.slice(2).split("/");if((p[0]==="blog"||p[0]==="writing")&&p[1])location.replace("/blog/"+p[1]+"/");else if(p[0]==="blog"||p[0]==="writing")location.replace("/writing/");else if(p[0]==="research")location.replace("/research/");else location.replace("/")})(location.hash)</script>`;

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
    themeScript,
  ].join("\n    ");

export const paths = ["/", ...sections.map((section) => section.path), ...posts.map((post) => `/blog/${post.slug}/`)];

const page = (path: string, headHtml: string, children: ReactNode, status = 200) => ({
  status,
  head: headHtml,
  body: renderToStaticMarkup(<Layout path={path}>{children}</Layout>),
});

// Articles that were merged; their old addresses forward to the new one.
const moved: Record<string, string> = {
  "/blog/apache-airflow-from-first-principles/": "/blog/airflow-and-spark/",
  "/blog/apache-spark-from-first-principles/": "/blog/airflow-and-spark/",
};
export const redirects = Object.keys(moved);

export const render = (url: string) => {
  const path = url.replace(/index\.html$/, "").replace(/\/?$/, "/");
  if (path === "/") return page(path, `${head(site.name, site.description, path)}\n    ${legacyRedirect}`, <Home />);
  if (path === "/research/") return page(path, head(`Research · ${site.name}`, researchIntro, path), <Research />);
  if (path === "/writing/") return page(path, head(`Writing · ${site.name}`, `Writing by ${site.name}.`, path), <Writing />);

  const target = moved[path];
  if (target) {
    const forward = `<title>Moved · ${site.name}</title>\n    <meta http-equiv="refresh" content="0; url=${target}" />\n    <link rel="canonical" href="${site.url}${target}" />\n    ${themeScript}`;
    return page(path, forward, <div className="column"><p>This article has <a href={target}>moved</a>.</p></div>);
  }

  const post = posts.find((item) => path === `/blog/${item.slug}/`);
  if (post) return page(path, head(`${post.title} · ${site.name}`, post.summary, path, "article"), <Article post={post} />);

  return page(path, `<title>Not found · ${site.name}</title>\n    <meta name="robots" content="noindex" />\n    ${themeScript}`, <NotFound />, 404);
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
