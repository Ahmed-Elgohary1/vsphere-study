import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const files = readdirSync(new URL('lessons/', root));
const lessons = files.filter((f) => /^\d+\.md$/.test(f)).map((f) => parseInt(f));
const videos = JSON.parse(read('lessons/course.json')).flatMap((g) => g.videos);

test('app.js parses', () => { new Function(read('src/app.js')); });

test('course lists videos 65 to 127 once each', () => {
  assert.deepEqual(videos.map((v) => v.n), Array.from({ length: 63 }, (_, i) => i + 65));
  assert.equal(new Set(videos.map((v) => v.id)).size, 63);
});

for (const n of lessons) {
  test(`lesson ${n}: quiz is well formed`, () => {
    const quiz = JSON.parse(read(`lessons/${n}.quiz.json`));
    assert.ok(quiz.length >= 8);
    for (const q of quiz) {
      assert.ok(q.q && q.why, q.q);
      assert.equal(new Set(q.options).size, q.options.length, `duplicate option: ${q.q}`);
      assert.ok(Number.isInteger(q.answer) && q.options[q.answer], `bad answer: ${q.q}`);
    }
  });

  test(`lesson ${n}: practice wizard is well formed`, { skip: !existsSync(new URL(`lessons/${n}.wizard.json`, root)) }, () => {
    const w = JSON.parse(read(`lessons/${n}.wizard.json`));
    assert.ok(w.title && w.done && w.summary.length);
    for (const s of w.steps) assert.ok(s.ask && s.options[s.ok] && s.options.every((o) => o.length === 2), s.name);
  });

  test(`lesson ${n}: timestamps fall inside the video`, () => {
    const [m, s] = videos.find((v) => v.n === n).duration.split(':').map(Number);
    for (const [, a, b] of read(`lessons/${n}.md`).matchAll(/\[\[(\d+):(\d\d)\]\]/g)) assert.ok(+a * 60 + +b < m * 60 + s, `${a}:${b}`);
  });

  test(`lesson ${n}: page is built and linked`, () => {
    const html = read(`docs/${n}.html`);
    assert.ok(!/\[\[\d+:/.test(html), 'unprocessed timestamp');
    assert.ok(!html.includes('[[draw:'), 'unprocessed drawing');
    assert.equal(html.match(/class="draw"/g)?.length, read(`lessons/${n}.md`).match(/\[\[draw:/g)?.length, 'missing drawing');
    assert.match(html, /<svg class="draw"[^>]+aria-label="[^"]+"/, 'the opening story needs a drawing in src/draw.mjs');
    for (const [, id] of html.matchAll(/href="#(s\d+)"/g)) assert.ok(html.includes(`id="${id}"`));
    for (const [, alt, src] of read(`lessons/${n}.md`).matchAll(/!\[(.*?)\]\((.+?)\)/g)) {
      assert.ok(alt, `missing description: ${src}`);
      assert.ok(existsSync(new URL(`docs/${src}`, root)), src);
      assert.ok(html.includes(`class="shot" href="${src}"`), src);
    }
    assert.ok(read('docs/index.html').includes(`href="${n}.html"`));
  });
}

for (const n of lessons) {
  test(`lesson ${n}: Claude link carries the lesson context`, () => {
    const href = read(`docs/${n}.html`).match(/id="ask" href="([^"]+)"/)[1];
    const url = new URL(href);
    assert.equal(url.origin + url.pathname, 'https://claude.ai/new');
    assert.ok(url.searchParams.get('q').includes(read(`lessons/${n}.context.txt`).trim()));
    assert.ok(href.length < 6000, `link too long: ${href.length}`);
  });
}

test('sizes keep their order inside Arabic text', () => {
  for (const n of lessons) {
    const text = readFileSync(new URL(`docs/${n}.html`, root), 'utf8').replace(/<code>[\s\S]*?<\/code>|<[^>]*>/g, ' ');
    assert.deepEqual(text.match(/(?<![\w.\u2066])\d+(\.\d+)? ?(GB|MB|TB|Gb|Mb|MHz|GHz)\b/g), null, `lesson ${n}`);
  }
});

test('site assets exist', () => {
  for (const f of ['style.css', 'app.js', '.nojekyll']) assert.ok(existsSync(new URL(`docs/${f}`, root)), f);
});

test('every page asks for the current stylesheet and script, not a cached old one', () => {
  for (const page of ['index', ...lessons]) {
    const html = read(`docs/${page}.html`);
    for (const f of ['style.css', 'app.js']) {
      const hash = createHash('sha256').update(read(`docs/${f}`)).digest('hex').slice(0, 8);
      assert.ok(html.includes(`"${f}?v=${hash}"`), `${page}: ${f}`);
    }
  }
});
