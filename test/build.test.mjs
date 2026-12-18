import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { html, raw, jsonForScript } from '../lib/html.mjs';
import { validateContent, ContentError, loadContent } from '../lib/content.mjs';
import { imageSize } from '../lib/image-size.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('html`` escapes interpolated text but keeps trusted markup', () => {
  const evil = '<img src=x onerror=alert(1)>"\'&';
  const out = html`<p title="${evil}">${evil}${raw('<b>ok</b>')}</p>`.toString();
  assert.equal(out, '<p title="&lt;img src=x onerror=alert(1)&gt;&quot;&#39;&amp;">&lt;img src=x onerror=alert(1)&gt;&quot;&#39;&amp;<b>ok</b></p>');
});

test('html`` flattens lists and skips empty values', () => {
  const out = html`<ul>${['a', 'b'].map((x) => html`<li>${x}</li>`)}${false}${null}</ul>`.toString();
  assert.equal(out, '<ul><li>a</li><li>b</li></ul>');
});

test('JSON-LD cannot break out of its script tag', () => {
  const out = jsonForScript({ name: '</script><script>alert(1)</script>' }).toString();
  assert.doesNotMatch(out, /<\/script>/i);
  assert.deepEqual(JSON.parse(out), { name: '</script><script>alert(1)</script>' });
});

test('the real content passes validation', async () => {
  const content = await loadContent(path.join(ROOT, 'content'));
  assert.equal(validateContent(content), true);
});

test('validation reports every problem with a clear location', async () => {
  const { site, projects } = await loadContent(path.join(ROOT, 'content'));
  const broken = structuredClone(projects);
  broken[0].tagline = 'x'.repeat(200);
  broken[1].slug = 'Not A Slug';
  broken[2].links = [{ label: 'Bad', url: 'javascript:alert(1)' }];
  delete broken[3].did;
  assert.throws(
    () => validateContent({ site, projects: broken }),
    (err) => {
      assert.ok(err instanceof ContentError);
      assert.equal(err.problems.length, 4);
      assert.match(err.message, /tagline/);
      assert.match(err.message, /slug/);
      assert.match(err.message, /https/);
      assert.match(err.message, /"did"/);
      return true;
    },
  );
});

test('the "Who I am" collage needs six different, known pictures', async () => {
  const { site, projects } = await loadContent(path.join(ROOT, 'content'));
  const short = structuredClone(site);
  short.about.collage.pop();
  assert.throws(() => validateContent({ site: short, projects }), /exactly 6 pictures/);

  const unknown = structuredClone(site);
  unknown.about.collage[0].art = 'pizza';
  assert.throws(() => validateContent({ site: unknown, projects }), /unknown picture "pizza"/);

  const twice = structuredClone(site);
  twice.about.collage[1].art = twice.about.collage[0].art;
  assert.throws(() => validateContent({ site: twice, projects }), /used twice/);
});

test('reads image dimensions from JPEG and PNG headers', async () => {
  const jpg = await readFile(path.join(ROOT, 'src/assets/screenshots/goalbuilder.jpg'));
  assert.deepEqual(imageSize(jpg), { width: 1280, height: 720 });
  const png = Buffer.alloc(24);
  png.writeUInt32BE(0x89504e47, 0);
  png.writeUInt32BE(640, 16);
  png.writeUInt32BE(480, 20);
  assert.deepEqual(imageSize(png), { width: 640, height: 480 });
  assert.equal(imageSize(Buffer.from('not an image')), null);
});
