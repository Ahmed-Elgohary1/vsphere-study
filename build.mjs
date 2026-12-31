// Turns lessons/NN.md + lessons/NN.quiz.json into static pages in docs/ (served by GitHub Pages).
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, cpSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { marked } from 'marked';
import { drawing } from './src/draw.mjs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const here = (p) => new URL(p, import.meta.url);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const course = JSON.parse(read('lessons/course.json'));
const videos = course.flatMap((g) => g.videos);
const hasLesson = (n) => existsSync(here(`lessons/${n}.md`));
const nameOf = (v) => v.title ?? `محاضرة ${v.n}`;

// "24 GB" and "10 ÷ 2 = 5" would flip inside Arabic text, so they are wrapped in invisible left-to-right marks.
const ltr = (s) => s.replace(/(?<![\w.])\d+(?:\.\d+)? ?(?:[KMGT]B|[MG]Hz|[MG]bps|ms)\b|\(?\d[\d() −]* ÷ \d+(?: = \d+%?)?/g, '\u2066$&\u2069');
const ltrText = (html) => html.replace(/<code>[\s\S]*?<\/code>|<[^>]*>|[^<]+/g, (part) => (part[0] === '<' ? part : ltr(part)));

// The address changes whenever the file does, so a phone never pairs a new page with an old cached stylesheet or script.
const fresh = (f) => `${f}?v=${createHash('sha256').update(read(`src/${f}`)).digest('hex').slice(0, 8)}`;

mkdirSync(here('docs/'), { recursive: true });

const page = (title, body, scripts = '') => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@300;400;600;700&display=swap">
<link rel="stylesheet" href="${fresh('style.css')}">
</head>
<body>
${body}
${scripts}
</body>
</html>
`;

// [[2:15]] becomes a link that opens the video at that second.
const stamps = (md, id) =>
  md.replace(/\[\[(\d+):(\d\d)\]\]/g, (_, m, s) =>
    `<a class="stamp" href="https://www.youtube.com/watch?v=${id}&t=${+m * 60 + +s}s" target="_blank" rel="noopener">▶ ${m}:${s}</a>`);

// The text a new Claude chat starts with. English keeps the link short; the reply is asked for in Egyptian Arabic.
const chatPrompt = (v) => `I'm studying VMware vSphere 7 for an exam and have a question about lesson ${v.n}: ${nameOf(v)}.
Be my tutor: answer in simple Egyptian Arabic (Arabic letters, address me as female), keep technical terms in English, use a real-life example, and end with one short question to check I understood. If something differs between vSphere versions or you aren't sure, say so.

Lesson page: https://ahmed-elgohary1.github.io/vsphere-study/${v.n}.html
${read(`lessons/${v.n}.context.txt`).trim()}

سؤالي: `;

for (const v of videos.filter((v) => hasLesson(v.n))) {
  const quiz = JSON.parse(read(`lessons/${v.n}.quiz.json`));
  const toc = [];
  let html = marked.parse(stamps(read(`lessons/${v.n}.md`), v.id));
  html = html.replace(/<h2>(.*?)<\/h2>/g, (_, t) => {
    toc.push(t);
    return `<h2 id="s${toc.length}">${t}</h2>`;
  });
  // English-only emphasis reads left to right even when it starts with a digit ("7.0 Update 1c").
  // Closing punctuation belongs to the Arabic sentence around it, so it moves outside.
  html = html.replace(/<(strong|em)>([^<\u0600-\u06FF]+?)([\s:.]*)<\/\1>/g, '<$1 dir="ltr">$2</$1>$3');
  html = html.replace(/<table>/g, '<div class="scroll"><table>').replace(/<\/table>/g, '</table></div>');
  html = html.replace(/<p>(<img src="([^"]+)"[^>]*)><\/p>/g, '<a class="shot" href="$2" target="_blank">$1 loading="lazy"></a>');
  html = ltrText(html);
  // The opening story, drawn: where [[draw:66a]] says, or else just before the one-sentence summary.
  if (/\[\[draw:/.test(html)) html = html.replace(/<p>\[\[draw:(\w+)\]\]<\/p>/g, (_, name) => drawing(name));
  else html = html.replace('<div class="note key">', (key) => drawing(v.n) + key);
  const next = videos.find((x) => x.n === v.n + 1);
  const nextHtml = next
    ? hasLesson(next.n)
      ? `<a class="btn" href="${next.n}.html">الدرس الجاي: ${esc(nameOf(next))}</a>`
      : `<p class="muted">الدرس الجاي: ${esc(nameOf(next))} (لسه بيتجهز)</p>`
    : '';
  const prompt = chatPrompt(v);
  const body = `<header class="top"><a href="index.html">كل الدروس</a><a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">الفيديو على YouTube (${v.duration})</a></header>
<main data-lesson="${v.n}">
<p class="num">فيديو ${v.n}</p>
<h1>${esc(nameOf(v))}</h1>
<nav class="toc" aria-label="محتويات الدرس"><ol>${toc.map((t, i) => `<li><a href="#s${i + 1}">${t}</a></li>`).join('')}</ol></nav>
${html}
<footer class="end"><button class="btn" id="done" type="button">خلصت الدرس ده</button>${nextHtml}</footer>
</main>
<div class="ask"><p id="ask-note" role="status" hidden>لو الشات فتح فاضي، اعملي Paste. الكلام اتنسخ خلاص.</p>
<a class="btn" id="ask" href="https://claude.ai/new?q=${encodeURIComponent(prompt)}" data-prompt="${esc(prompt)}" target="_blank" rel="noopener">اسألي Claude عن الدرس</a></div>`;
  const wizardFile = `lessons/${v.n}.wizard.json`;
  const json = (id, value) => `<script type="application/json" id="${id}">${ltr(JSON.stringify(value)).replace(/</g, '\\u003c')}</script>\n`;
  writeFileSync(here(`docs/${v.n}.html`), page(`${v.n} - ${nameOf(v)}`, body,
    json('quiz-data', quiz) + (existsSync(here(wizardFile)) ? json('wizard-data', JSON.parse(read(wizardFile))) : '') + `<script src="${fresh('app.js')}"></script>`));
}

const list = course.map((g) => `<section class="group"><h2>${esc(g.title)}</h2><ul>${g.videos.map((v) => {
  const inner = `<span class="n">${v.n}</span><span class="t">${esc(nameOf(v))}</span>`;
  return hasLesson(v.n)
    ? `<li class="ready" data-n="${v.n}"><a href="${v.n}.html">${inner}<span class="state">ابدئي</span></a></li>`
    : `<li><a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">${inner}<span class="state">الفيديو بس (${v.duration})</span></a></li>`;
}).join('')}</ul></section>`).join('\n');
writeFileSync(here('docs/index.html'), page('مذاكرة VMware vSphere 7', `<main class="home">
<h1>مذاكرة VMware vSphere 7</h1>
<p class="lead">شرح مبسط لكورس المهندس إبراهيم الدسوقي، من فيديو 65 لحد 127. كل درس فيه شرح ورسومات وتجربة عملية وأسئلة.</p>
<p id="progress" class="muted"></p>
${list}
</main>`, `<script src="${fresh('app.js')}"></script>`));

for (const f of ['style.css', 'app.js']) copyFileSync(here(`src/${f}`), here(`docs/${f}`));
cpSync(here('lessons/img/'), here('docs/img/'), { recursive: true });
writeFileSync(here('docs/.nojekyll'), '');
console.log(`Built ${videos.filter((v) => hasLesson(v.n)).length} lesson(s), ${videos.length} videos listed.`);
