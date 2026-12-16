import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';

describe('file:// protocol & GitHub Pages relative asset verification', () => {
  it('index.html has zero ES module scripts, uses relative ./ paths, and boots cleanly offline', async () => {
    const rootDir = process.cwd();
    const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');

    // No ES modules anywhere in index.html
    expect(html).not.toMatch(/type\s*=\s*["']module["']/i);

    const dom = new JSDOM(html, {
      url: 'file:///C:/Users/dimia/Desktop/ER_advisor/index.html',
      runScripts: 'dangerously',
    });

    const doc = dom.window.document;

    const stripQuery = (ref) => ref.split('?')[0];

    // Verify favicon & stylesheet use relative ./ paths with cache-busting ?v=4 and exist on disk
    const iconLink = doc.querySelector('link[rel="icon"]');
    expect(iconLink?.getAttribute('href')).toBe('./favicon.svg?v=4');
    expect(fs.existsSync(path.join(rootDir, stripQuery(iconLink.getAttribute('href')).slice(2)))).toBe(true);

    const cssLink = doc.querySelector('link[rel="stylesheet"][href^="./"]');
    expect(cssLink?.getAttribute('href')).toBe('./assets/app.css?v=4');
    const cssPath = path.join(rootDir, stripQuery(cssLink.getAttribute('href')).slice(2));
    expect(fs.existsSync(cssPath)).toBe(true);

    // Verify compiled static CSS contains sticky header, spinner removal, overflow clip, and pointer cursors
    const builtCss = fs.readFileSync(cssPath, 'utf8');
    expect(builtCss).toContain('overflow-x:clip');
    expect(builtCss).toContain('z-index:1000');
    expect(builtCss).toContain('-webkit-inner-spin-button');
    expect(builtCss).toContain('appearance:textfield');
    expect(builtCss).toContain('cursor:pointer');
    expect(builtCss).toContain('cursor:not-allowed');

    // Verify all scripts use relative ./ paths with ?v=4 in exact load order and exist on disk
    const scripts = Array.from(doc.querySelectorAll('script[src]')).map((s) =>
      s.getAttribute('src')
    );
    expect(scripts).toEqual([
      './data/fanapi-bundle.js?v=4',
      './data/app-data.js?v=4',
      './assets/app.js?v=4',
    ]);

    for (const relSrc of scripts) {
      expect(relSrc?.startsWith('./')).toBe(true);
      expect(fs.existsSync(path.join(rootDir, stripQuery(relSrc).slice(2)))).toBe(true);
    }

    // Verify static map referenced in APP_DATA exists on disk
    expect(fs.existsSync(path.join(rootDir, 'maps', 'lands-between-map.svg'))).toBe(true);

    // Block fetch() completely (simulating offline file:// CORS restrictions) and spy on console.error
    const consoleErrorSpy = vi.fn();
    dom.window.console.error = consoleErrorSpy;
    dom.window.scrollTo = vi.fn();
    dom.window.fetch = vi.fn(() => {
      throw new Error('Network/file fetch blocked in file:// test');
    });

    // Execute the 3 classic <script> files sequentially in the JSDOM window (ignoring query string like file:// browsers)
    for (const relSrc of scripts) {
      const code = fs.readFileSync(path.join(rootDir, stripQuery(relSrc).slice(2)), 'utf8');
      dom.window.eval(code);
    }

    // Give React root a tick to commit initial render
    await new Promise((r) => setTimeout(r, 120));

    expect(dom.window.FAN_API_DATA).toBeDefined();
    expect(dom.window.APP_DATA).toBeDefined();
    expect(doc.getElementById('root')?.textContent).toContain('Gracebound');
    expect(doc.getElementById('root')?.textContent).toContain('Wiki Search');
    expect(doc.getElementById('root')?.textContent).toContain('Battle Advisor');
    expect(doc.getElementById('root')?.textContent).toContain('Build Rater');
    expect(doc.getElementById('root')?.textContent).toContain('Uchigatana');
    expect(consoleErrorSpy).not.toHaveBeenCalled();

    dom.window.close();
  });
});
