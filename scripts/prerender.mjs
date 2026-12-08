// Writes one static HTML file per page, plus 404.html, sitemap.xml and rss.xml.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { paths, redirects, render, rss, sitemap } from "../.ssr/site.js";

const template = await readFile("dist/index.html", "utf8");
const page = (path) => {
  const { head, body } = render(path);
  return template.replace("<!--head-->", () => head).replace("<!--body-->", () => body);
};

for (const path of [...paths, ...redirects]) {
  await mkdir(`dist${path}`, { recursive: true });
  await writeFile(`dist${path}index.html`, page(path));
}
await writeFile("dist/404.html", page("/404/"));
await writeFile("dist/sitemap.xml", sitemap());
await writeFile("dist/rss.xml", rss());
await rm(".ssr", { recursive: true });
console.log(`Prerendered ${paths.length} pages.`);
