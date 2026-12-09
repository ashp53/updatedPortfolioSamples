# LMS Course Templates (HTML + CSS)

Accessible, responsive page templates for an online course. They work in
Canvas, Moodle, Blackboard, Brightspace (D2L) and similar platforms, and need no JavaScript.

## What's included

| File | Use it for |
|------|-----------|
| `templates/00-component-library.html` | Every building block (callouts, cards, tables, accordions…) to copy from |
| `templates/01-course-home.html` | Course front page: banner, welcome, module cards, instructor, quick links |
| `templates/02-syllabus.html` | Outcomes, materials, grading tables, schedule, policies |
| `templates/03-module-overview.html` | Module intro, objectives, to-do checklist, assessments due |
| `templates/04-lesson-page.html` | Content page: objectives, sections, video, figure, tips, self-check, summary |
| `templates/05-assignment.html` | Instructions, requirements, rubric table, submission steps |
| `templates/06-knowledge-check.html` | Ungraded self-check questions with reveal-the-answer accordions |
| `templates/07-discussion.html` | Discussion prompt, post/reply expectations, grading criteria |
| `css/course.css` | The shared stylesheet. All styles are scoped under `.course` |
| `inline/` | Generated copies with styles inlined, for editors that strip CSS |

Replace every `[bracketed placeholder]` with your content.

## Which version should I use?

LMS editors differ in what HTML they accept:

| Platform | What it keeps | Use |
|----------|---------------|-----|
| **Canvas** (Pages, Assignments, Discussions) | Inline `style=""` only; `<style>` and `<link>` are removed | `inline/*.snippet.html`: paste into the **HTML Editor** (`</>`) |
| **Moodle** (Page / Label / Book) | Usually inline styles; some themes allow custom CSS | `inline/*.snippet.html`, or add `course.css` to the theme's *Raw SCSS* |
| **Brightspace / D2L** (Content → HTML file) | Full HTML files with linked CSS | `templates/` + upload `css/course.css` to Manage Files |
| **Blackboard Ultra / Learn** | Inline styles in the editor; full files when uploaded | Snippets in the editor, full files as uploaded items |
| **SCORM / IMS packages, or files you host yourself** | Everything | `templates/` + `css/` |

### Pasting into Canvas (example)
1. Open `inline/04-lesson-page.snippet.html` in a text editor and copy all of it.
2. In Canvas, create or edit a Page, then select the **`</>` HTML Editor** button.
3. Paste the code, replace the placeholders, and save.

## Rebranding

Edit the variables at the top of `css/course.css`:

```css
--brand:  #1f4e79;   /* headings, buttons, links */
--accent: #c2571a;   /* module numbers, quote bar */
--font-head: Georgia, serif;
```

Then regenerate the inline versions:

```bash
npm install
npm run build:inline
```

The inline build cannot carry hover effects, focus rings, timeline dots or mobile/print
media queries, because those can't be written as inline styles. Checklist boxes are
added to the text instead. Everything else looks the same.

## Accessibility built in
- Colour contrast meets WCAG 2.1 AA, and colour is never the only way information is shown.
- Real heading order, table `<caption>`/`scope`, and `alt` placeholders on every image.
- Video embeds have `title`s and caption/transcript links.
- Accordions use native `<details>`/`<summary>`, which work with a keyboard and a screen reader.
- Prefers-reduced-motion and print styles are included.

Remember to write meaningful `alt` text and link text when you fill in the templates.
