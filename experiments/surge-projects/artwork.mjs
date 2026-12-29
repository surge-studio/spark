import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

import { groups, projects, studio } from './projects.ts';

const source = import.meta.dirname;
const require = createRequire(
  join(source, '../../packages/registry/package.json')
);
const { createElement } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const icons = require('lucide-react');
const file = (name) => readFileSync(join(source, name), 'utf8');
const glyph = (name, props) =>
  renderToStaticMarkup(createElement(icons[name], props));

// Use the exact vector paths from Spark. Only the built SVGs reach the browser.
const logoSource = file(
  '../../packages/registry/registry/default/surge-logo/surge-logo.tsx'
);
function logo(variant) {
  const body = logoSource.split(`const ${variant}:`)[1].split('</svg>')[0];
  const box = body.match(/viewBox="[^"]+"/)[0];
  const size =
    variant === 'Symbol' ? 'width="23" height="29"' : 'width="104" height="13"';
  return `<svg class="${variant.toLowerCase()}" aria-hidden="true" fill="currentColor" ${size} ${box}>${body.match(/<path [^>]+>/g).join('')}</svg>`;
}
const symbol = logo('Symbol');
const wordmark = logo('Wordmark');
const caret = glyph('ChevronDown', { size: 18, strokeWidth: 1.65 });
const dots = glyph('Ellipsis', {
  size: 18,
  strokeWidth: 1.35,
  fill: 'currentColor',
});
function indicator(mode) {
  return `<span data-surge-caret="${mode}">${mode === 'dots' ? dots : ''}${caret}</span>`;
}
const artwork = {
  symbol,
  wordmark,
  triggerStyles: `<style>${file('trigger.css')}</style>`,
  reveal: indicator('reveal'),
  dots: indicator('dots'),
  caret: indicator('wordmark'),
  grid: glyph('Grip', { fill: 'currentColor', strokeWidth: 1.6 }),
};
function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function project(id, group) {
  const { name, icon, url, summary, showSummary, keywords = '' } = projects[id];
  if (!url?.startsWith('https://')) {
    throw new Error(`Missing public URL for ${id}`);
  }
  return `<li data-keywords="${escapeHtml(`${group} ${keywords}`.trim())}"><a class="project" data-project="${id}" href="${escapeHtml(url)}" target="_blank" rel="noopener" aria-labelledby="name-${id}" aria-describedby="detail-${id} external">
    ${glyph(icon, { className: 'project-icon', 'aria-hidden': true, fill: id === 'spark' ? 'currentColor' : 'none' })}
    <span class="text"><span class="name" id="name-${id}">${escapeHtml(name)}</span>
    <span class="detail" id="detail-${id}"${showSummary ? '' : ' hidden'}>${escapeHtml(summary)}</span></span>
    ${glyph('ArrowUpRight', { 'aria-hidden': true })}
  </a></li>`;
}

const sections = Object.entries(groups).map(
  ([name, ids]) =>
    `<section><h2>${escapeHtml(name)}</h2><ul role="list">${ids.map((id) => project(id, name)).join('')}</ul></section>`
);
const panelMarkup = `<style>${file('switcher.css')}</style>
  <dialog aria-label="Surge projects" closedby="any">
    <span hidden id="external">Opens in a new tab.</span>
    <div class="toolbar">
      <div class="search">
        ${glyph('Search', { 'aria-hidden': true })}
        <input type="text" role="searchbox" aria-label="Search projects" placeholder="Search projects" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-controls="projects">
        <button type="button" class="clear" aria-label="Clear search" hidden>${glyph('CircleX')}</button>
      </div>
      <a class="studio" data-project="${studio.id}" href="${escapeHtml(studio.url)}" target="_blank" rel="noopener" aria-label="Visit ${escapeHtml(studio.name)}" aria-describedby="external">
        ${wordmark} ${glyph('ArrowUpRight', { 'aria-hidden': true })}
      </a>
      <button type="button" class="close" aria-label="Close projects">${glyph('X')}</button>
    </div>
    <nav id="projects" aria-label="Projects" tabindex="-1">
      ${sections.join('')}
      <div role="status"></div>
    </nav>
    <template>${glyph('Check', { 'aria-hidden': true })}</template>
  </dialog>`;
const font = `url(data:font/woff2;base64,${readFileSync(join(source, 'art/inter.woff2')).toString('base64')}) format("woff2")`;
const license = `/*!\n${file('art/LICENSE-Lucide.txt')}\n${file('art/OFL-Inter.txt')}*/`;

export const artworkSource = `${license}
export const artwork: Record<'symbol' | 'wordmark' | 'grid' | 'triggerStyles' | 'reveal' | 'dots' | 'caret', string> = ${JSON.stringify(artwork)};
export const font: string = ${JSON.stringify(font)};
export const panelMarkup: string = ${JSON.stringify(panelMarkup)};
`;
export { font, symbol, glyph };
