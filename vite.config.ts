import { defineConfig, type Plugin } from "vite";

// In development, render each page on request with the same code the build uses.
const renderPages = (): Plugin => ({
  name: "render-pages",
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const url = (req.url ?? "/").split("?")[0];
      // Files such as /og.png are served by Vite itself.
      if (!req.headers.accept?.includes("text/html") || /\.(?!html$)\w+$/.test(url)) return next();
      try {
        const { readFile } = await import("node:fs/promises");
        const { render } = await server.ssrLoadModule("/src/site.tsx");
        const page = render(url);
        const template = await server.transformIndexHtml(url, await readFile("index.html", "utf8"));
        res.statusCode = page.status;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(template.replace("<!--head-->", () => page.head).replace("<!--body-->", () => page.body));
      } catch (error) {
        next(error);
      }
    });
  },
});

export default defineConfig({
  appType: "mpa",
  plugins: [renderPages()],
  server: { port: 8080 },
});
