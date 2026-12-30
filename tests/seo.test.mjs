import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const siteUrl = 'https://www.wearless.kr';
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const documents = JSON.parse(read('content/legal/manifest.json'));

const readBuild = (path) => {
    const file = new URL(`../.next/${path}`, import.meta.url);
    assert.ok(existsSync(file), `Missing .next/${path}. Run NEXT_TELEMETRY_DISABLED=1 pnpm build first.`);
    return readFileSync(file, 'utf8');
};

const readPage = (path) => readBuild(`server/app/${path === '/' ? 'index' : path.slice(1)}.html`);

const readJsonLd = (html) => Array.from(
    html.matchAll(/<script\b[^>]*\btype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
    ([, json]) => JSON.parse(json),
);

test('robots allows all crawlers and advertises the www sitemap', () => {
    const robots = readBuild('server/app/robots.txt.body');

    assert.ok(robots.split(/\r?\n/).includes(`Sitemap: ${siteUrl}/sitemap.xml`));
    assert.match(robots, /^User-Agent: \*$/im);
    assert.match(robots, /^Allow: \/$/m);
    assert.doesNotMatch(robots, /^Disallow: \S/m);
});

// 시행일은 본문 수정일과 다를 수 있어 lastmod로 쓰지 않는다(정확하지 않은 lastmod는 크롤러가 무시한다).
test('sitemap lists the home and the prerendered legal documents without guessed dates', () => {
    const sitemap = readBuild('server/app/sitemap.xml.body');
    const { routes } = JSON.parse(readBuild('prerender-manifest.json'));
    const legalPaths = Object.keys(routes).filter((path) => routes[path].srcRoute === '/[legalPath]');
    assert.deepEqual(legalPaths.sort(), documents.map(({ path }) => path).sort());

    const entries = Array.from(sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g), ([, entry]) => ({
        url: entry.match(/<loc>([^<]+)<\/loc>/)?.[1],
        lastModified: entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1],
    }));
    assert.deepEqual(entries, [
        { url: siteUrl, lastModified: undefined },
        ...documents.map(({ path }) => ({
            url: `${siteUrl}${path}`,
            lastModified: undefined,
        })),
    ]);
    assert.doesNotMatch(sitemap, /<(?:priority|changefreq)>/);
});

test('each page declares its www canonical and Open Graph URL', () => {
    for (const path of ['/', ...documents.map((document) => document.path)]) {
        const html = readPage(path);
        const url = path === '/' ? siteUrl : `${siteUrl}${path}`;
        const canonicals = Array.from(html.matchAll(/<link rel="canonical" href="([^"]+)"/g), ([, href]) => href);
        const ogUrls = Array.from(html.matchAll(/<meta property="og:url" content="([^"]+)"/g), ([, content]) => content);

        assert.deepEqual(canonicals, [url], path);
        assert.deepEqual(ogUrls, [url], path);
    }
});

test('only the spare Vercel host permanently redirects to www with the same path', () => {
    const { redirects } = JSON.parse(readBuild('routes-manifest.json'));
    const hostRedirects = redirects.filter((redirect) => redirect.has?.some(({ type }) => type === 'host'));

    assert.equal(hostRedirects.length, 1);
    assert.deepEqual(hostRedirects[0].has, [{ type: 'host', value: 'landing-page-fasho.vercel.app' }]);
    assert.equal(hostRedirects[0].source, '/:path*');
    assert.equal(hostRedirects[0].destination, `${siteUrl}/:path*`);
    assert.equal(hostRedirects[0].statusCode, 308);
});

test('verification meta tags are omitted for empty codes', () => {
    const site = read('src/lib/site.ts');
    for (const [constant, name] of [
        ['GOOGLE_SITE_VERIFICATION', 'google-site-verification'],
        ['NAVER_SITE_VERIFICATION', 'naver-site-verification'],
    ]) {
        const assignment = site.match(new RegExp(`\\b${constant}\\s*=\\s*['"]([^'"]*)['"]`));
        assert.ok(assignment, `${constant} must be a string constant`);
        const code = assignment[1];

        for (const path of ['/', ...documents.map((document) => document.path)]) {
            const tags = Array.from(
                readPage(path).matchAll(new RegExp(`<meta\\b[^>]*\\bname="${name}"[^>]*>`, 'g')),
                ([tag]) => tag.match(/\bcontent="([^"]*)"/)?.[1],
            );
            assert.deepEqual(tags, code ? [code] : [], `${path} ${name}`);
        }
    }
});

test('the static pages include each applicable JSON-LD block exactly once', () => {
    for (const path of ['/', ...documents.map((document) => document.path)]) {
        const types = readJsonLd(readPage(path)).map((block) => block['@type']).sort();
        assert.deepEqual(types, path === '/' ? ['FAQPage', 'Organization', 'WebSite'] : ['Organization', 'WebSite'], path);
    }
});

test('home FAQPage questions match the rendered FAQ in count and text', () => {
    const home = readPage('/');
    const faq = home.match(/<section\b[^>]*\bid="faq"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    const schema = readJsonLd(home).find((block) => block['@type'] === 'FAQPage');
    assert.ok(faq, 'Missing rendered FAQ');
    assert.ok(schema, 'Missing FAQPage JSON-LD');

    const questions = Array.from(faq.matchAll(/<button\b[^>]*>\s*<span[^>]*>([^<]+)<\/span>/g), ([, question]) => (
        question.replaceAll('\u00a0', ' ')
    ));
    assert.ok(questions.length > 0);
    assert.deepEqual(schema.mainEntity.map((item) => item.name), questions);
    for (const item of schema.mainEntity) {
        assert.equal(item['@type'], 'Question');
        assert.equal(item.acceptedAnswer['@type'], 'Answer');
        assert.ok(item.acceptedAnswer.text.length > 0);
        assert.doesNotMatch(item.acceptedAnswer.text, /\u00a0/);
    }
});
