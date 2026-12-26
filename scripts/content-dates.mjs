#!/usr/bin/env node
/**
 * Bring sitemap.xml <lastmod> and each page's JSON-LD dateModified up to the day its visible text last changed.
 * Pages where only markup, styles or images changed keep their date, and a date never moves backwards.
 *   node scripts/content-dates.mjs           list what is out of date (exit 1 if anything is)
 *   node scripts/content-dates.mjs --write   fix it
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ORIGIN = 'https://ofcoptimizer.com/';
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });

export const visibleText = html => html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date());

const textAt = (rev, file) => {
    try { return visibleText(git('show', `${rev}:${file}`)); } catch { return null; }
};

/** Day the visible text of a page last changed: today if it differs from HEAD, else the commit that changed it. */
export function textChangedOn(file) {
    if (visibleText(readFileSync(ROOT + file, 'utf8')) !== textAt('HEAD', file)) return today();
    const commits = git('log', '--format=%H %cs', '--', file).trim().split('\n').map(line => line.split(' '));
    for (const [hash, day] of commits) if (textAt(hash, file) !== textAt(`${hash}~1`, file)) return day;
    return commits.at(-1)[1];
}

export const later = (a, b) => (a > b ? a : b);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const write = process.argv.includes('--write');
    let stale = 0;
    const sitemap = readFileSync(ROOT + 'sitemap.xml', 'utf8').replace(/<url>[\s\S]*?<\/url>/g, entry => {
        const path = entry.match(/<loc>([^<]*)<\/loc>/)[1].replace(ORIGIN, '');
        const file = path === '' || path.endsWith('/') ? `${path}index.html` : path;
        const day = textChangedOn(file);
        const html = readFileSync(ROOT + file, 'utf8');
        const nextHtml = html.replace(/("dateModified":\s*")([\d-]{10})/g, (_, key, old) => key + later(old, day));
        const nextEntry = entry.replace(/(<lastmod>)([\d-]{10})/, (_, tag, old) => tag + later(old, day));
        if (nextHtml === html && nextEntry === entry) return entry;
        stale++;
        console.log(`${file} -> ${day}`);
        if (write && nextHtml !== html) writeFileSync(ROOT + file, nextHtml);
        return nextEntry;
    });
    if (write) writeFileSync(ROOT + 'sitemap.xml', sitemap);
    console.log(`${stale} page(s) ${write ? 'updated' : 'out of date'}`);
    if (stale && !write) process.exitCode = 1;
}
