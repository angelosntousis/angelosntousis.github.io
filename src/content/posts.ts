export type Post = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  content: string;
};

const files = import.meta.glob<string>("./posts/*.md", { eager: true, query: "?raw", import: "default" });

const parse = (path: string, source: string): Post => {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`${path} is missing its front matter.`);

  const meta: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const at = line.indexOf(":");
    meta[line.slice(0, at).trim()] = line.slice(at + 1).trim().replace(/^["']|["']$/g, "");
  }
  for (const key of ["title", "date", "summary"]) {
    if (!meta[key]) throw new Error(`${path} is missing "${key}".`);
  }

  return {
    slug: path.split("/").pop()!.replace(/\.md$/, ""),
    title: meta.title,
    date: meta.date,
    summary: meta.summary,
    // A one-line $$…$$ would otherwise be typeset as inline math.
    content: match[2].trim().replace(/^\$\$(.+)\$\$[ \t]*$/gm, (_, tex) => `$$\n${tex}\n$$`),
  };
};

export const posts: Post[] = Object.entries(files)
  .map(([path, source]) => parse(path, source))
  .sort((a, b) => b.date.localeCompare(a.date));
