#!/usr/bin/env node
/*
 * Builds "paste-ready" versions of every template in templates/ for LMS
 * rich-content editors that strip <style> and <link> tags (e.g. Canvas).
 *
 *   npm run build:inline
 *
 * Output: inline/<name>.html  — a full preview page
 *         inline/<name>.snippet.html — only the course markup, ready to
 *                                      paste into the LMS's HTML editor
 *
 * Steps: 1) replace CSS custom properties (var(--x)) with their values
 *        2) inline every rule into style="" attributes with juice
 *        3) strip classes so the LMS does not complain about unknown ones
 *
 * Note: :hover, :focus, ::before and @media rules cannot be inlined, so
 * the inline versions lose hover effects, checklist boxes, timeline dots
 * and print/mobile tweaks. Everything else looks the same.
 */
const fs = require("fs");
const path = require("path");
const juice = require("juice");
const cheerio = require("cheerio");

const root = path.resolve(__dirname, "..");
const srcDir = path.join(root, "templates");
const outDir = path.join(root, "inline");
const cssPath = path.join(root, "css", "course.css");

// --- 1. Resolve CSS custom properties -----------------------------------
let css = fs.readFileSync(cssPath, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const vars = {};
const rootBlock = css.match(/:root\s*{([^}]*)}/);
if (rootBlock) {
  for (const m of rootBlock[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    vars[m[1]] = m[2].trim();
  }
  css = css.replace(rootBlock[0], "");
}
const resolve = (value) =>
  value.replace(/var\((--[\w-]+)\)/g, (_, name) => {
    if (!(name in vars)) throw new Error(`Unknown CSS variable ${name}`);
    return resolve(vars[name]);
  });
css = resolve(css);
// calc() with plain values is fine in inline styles; keep as-is.

// --- 2/3. Inline each template ------------------------------------------
fs.mkdirSync(outDir, { recursive: true });

for (const file of fs.readdirSync(srcDir).filter((f) => f.endsWith(".html"))) {
  const html = fs.readFileSync(path.join(srcDir, file), "utf8")
    .replace(/<link[^>]+course\.css[^>]*>/, "");

  const inlined = juice.inlineContent(html, css, {
    applyStyleTags: false,
    removeStyleTags: true,
    preserveMediaQueries: false,
    preserveImportant: true,
    applyWidthAttributes: false,
    applyHeightAttributes: false,
  });

  const $ = cheerio.load(inlined, { decodeEntities: false });
  // ::before content can't be inlined — put the checkbox into the text.
  $(".checklist > li").each((_, li) => { $(li).prepend("&#9744;&nbsp; "); $(li).css("padding-left", "0"); });
  // Some LMS sanitisers drop HTML5 sectioning tags; use plain <div>s.
  $(".course header, .course nav").each((_, el) => { el.tagName = "div"; el.name = "div"; });
  $(".course").find("*").addBack().removeAttr("class");
  // Comments are often stripped by LMS editors anyway; drop them.
  $("*").contents().filter((_, n) => n.type === "comment").remove();

  const snippet = $("body").children().first().toString().trim();
  const base = file.replace(/\.html$/, "");

  fs.writeFileSync(path.join(outDir, `${base}.snippet.html`), snippet + "\n");
  fs.writeFileSync(
    path.join(outDir, `${base}.html`),
    `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n` +
      `<meta name="viewport" content="width=device-width, initial-scale=1">\n` +
      `<title>${$("title").text()} (inline styles)</title>\n</head>\n<body>\n${snippet}\n</body>\n</html>\n`
  );
  console.log(`✓ ${base}`);
}
console.log(`\nWrote inline versions to ${path.relative(process.cwd(), outDir) || "."}/`);
