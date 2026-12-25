import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
// 스크립트 안에는 화면에 그리지 않은 데이터도 들어 있어 뺀다.
const readHome = () => read('.next/server/app/index.html').replace(/<script\b.*?<\/script>/gs, '');
const VOID_TAGS = new Set(['img', 'input', 'br', 'source', 'link', 'meta', 'hr', 'path']);

// 퇴장 규칙은 [data-landing-page] 의 직접 자식 section 만 걷어낸다. 구간을 다른 상자로 감싸면 앱으로 넘어갈 때 그 구간만 남는다.
test('every home section is a direct child of the landing root, in the agreed order', () => {
    const html = readHome();
    const children = [];
    let depth = 0;
    for (const [, close, tag, attributes] of html.slice(html.lastIndexOf('<', html.indexOf('data-landing-page'))).matchAll(/<(\/?)([a-z][a-z0-9]*)\b([^>]*)>/gi)) {
        if (close) {
            if (VOID_TAGS.has(tag)) continue;
            depth -= 1;
            if (depth === 0) break;
            continue;
        }
        if (depth === 1) children.push(/ id="([^"]+)"/.exec(attributes)?.[1] ?? / aria-label(?:ledby)?="([^"]+)"/.exec(attributes)?.[1] ?? / (data-[a-z-]+)/.exec(attributes)?.[1]);
        if (!VOID_TAGS.has(tag) && !attributes.endsWith('/')) depth += 1;
    }
    assert.deepEqual(children, [
        'data-orb-root', 'data-aurora-root',
        'home', 'how-it-works', '함께한 기관', 'features', 'cuts-title', 'thumbnails-title', 'testimonials-title', 'pricing', 'faq', 'contact',
    ]);
});

test('leaving the landing uses the same orb opacity as the app', () => {
    assert.match(read('src/app/globals.css'), /html\[data-handoff="leaving"\] \[data-orb-root\]\s*\{\s*opacity:\s*calc\(var\(--wl-app-orb-opacity\) \* \.75\) !important;/);
});

test('the page draws exactly the files in public/landing', () => {
    const drawn = new Set(Array.from(readHome().matchAll(/<img\b[^>]* src="\/landing\/([^"]+)"/g), ([, path]) => path));
    const files = readdirSync(new URL('public/landing/', root), { recursive: true }).filter((path) => /\/[^.][^/]*\.\w+$/.test(path));
    assert.deepEqual([...drawn].sort(), files.sort());
});

// 글꼴 파일에는 KS X 1001 한글 2,350자만 들어 있다. 그 밖의 글자를 쓰면 그 글자만 다른 글꼴로 나온다.
test('every Hangul syllable on the site is in the trimmed Pretendard file', () => {
    const decoder = new TextDecoder('euc-kr');
    const inFont = new Set();
    for (let lead = 0xb0; lead <= 0xc8; lead += 1) {
        for (let trail = 0xa1; trail <= 0xfe; trail += 1) inFont.add(decoder.decode(Uint8Array.of(lead, trail)));
    }
    assert.equal(inFont.size, 2350);
    for (const folder of ['src/', 'content/']) {
        for (const path of readdirSync(new URL(folder, root), { recursive: true }).filter((name) => /\.(tsx?|json|md)$/.test(name))) {
            const missing = Array.from(read(folder + path)).filter((char) => /[가-힣]/.test(char) && !inFont.has(char));
            assert.deepEqual(missing, [], folder + path);
        }
    }
});
