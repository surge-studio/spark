import { mountFold } from './bolt.js';
import { artwork, font, panelMarkup } from './generated/artwork.js';
import type { ProjectId } from './projects.js';

export type { ProjectId } from './projects.js';

export interface SurgeMenuOptions {
  /** Override the project inferred from the page's exact hostname. */
  current?: ProjectId;
  /** Defaults to the nine-dot grid. `dots` adds an ellipsis to the studio symbol. */
  trigger?: 'grid' | 'symbol' | 'dots' | 'fold' | 'wordmark';
  /** Logo presets omit the chevron in a footer by default. */
  chevron?: boolean;
  align?: 'start' | 'center' | 'end';
  label?: string;
  /** Apply a scoped theme to the panel mounted under document.body. */
  panelClassName?: string;
}

export interface SurgeMenuController {
  open: () => void;
  close: () => void;
  destroy: () => void;
}

export function triggerArtwork(
  trigger: SurgeMenuOptions['trigger'] = 'grid',
  chevron = true
) {
  const preset = trigger === 'fold' || trigger === 'dots' ? 'symbol' : trigger;
  const indicators = {
    symbol: artwork.reveal,
    wordmark: artwork.caret,
    dots: artwork.dots,
    fold: '',
    grid: '',
  };
  const indicator = chevron ? indicators[trigger] : '';
  return `<span data-surge-trigger aria-hidden="true" style="display:inline-flex;align-items:center;gap:4px;vertical-align:middle">${indicator ? artwork.triggerStyles : ''}${artwork[preset]}${indicator}</span>`;
}

function position(
  button: HTMLButtonElement,
  panel: HTMLDialogElement,
  align?: SurgeMenuOptions['align']
) {
  const view = button.ownerDocument.defaultView!;
  if (view.matchMedia('(max-width: 579px)').matches) {
    // On phones the software keyboard can cover part of the layout viewport.
    const viewport = view.visualViewport;
    if (viewport && viewport.scale === 1) {
      const bottom = view.innerHeight - viewport.height - viewport.offsetTop;
      panel.style.setProperty('--bottom', `${Math.max(0, bottom)}px`);
      panel.style.setProperty('--available', `${viewport.height}px`);
    }
    return;
  }
  const edge = 12;
  const rect = button.getBoundingClientRect();
  const width = button.ownerDocument.documentElement.clientWidth;
  const height = view.innerHeight;
  const above = rect.top - edge;
  const below = height - rect.bottom - edge;
  const up = below < panel.offsetHeight + edge && above > below;
  const center = rect.left + rect.width / 2;
  const centered = align
    ? align === 'center'
    : Math.abs(center - width / 2) < width * 0.1;
  const left = align ? align === 'start' : center < width / 2;
  let x = left ? rect.left : rect.right - panel.offsetWidth;
  if (centered) {
    x = center - panel.offsetWidth / 2;
  }
  let y = up ? above - panel.offsetHeight : rect.bottom + edge;
  if (Math.max(above, below) < panel.offsetHeight + edge) {
    const space = left ? width - rect.right : rect.left;
    if (space >= panel.offsetWidth + 2 * edge) {
      x = left ? rect.right + edge : rect.left - panel.offsetWidth - edge;
      y = up ? rect.bottom - panel.offsetHeight : rect.top;
    }
  }
  const clamp = (value: number, max: number) =>
    Math.max(edge, Math.min(value, max - edge));
  panel.style.setProperty('--x', `${clamp(x, width - panel.offsetWidth)}px`);
  panel.style.setProperty('--y', `${clamp(y, height - panel.offsetHeight)}px`);
  panel.style.setProperty(
    '--origin',
    [`${clamp(center - x, panel.offsetWidth)}px`, up ? 'bottom' : 'top'].join(
      ' '
    )
  );
}

function setupSearch(panel: HTMLDialogElement, nav: HTMLElement) {
  const input = panel.querySelector('input')!;
  const clear = panel.querySelector<HTMLButtonElement>('.clear')!;
  const status = panel.querySelector<HTMLElement>('[role="status"]')!;
  const projects = [...nav.querySelectorAll('li')].map((row) => ({
    row,
    action: row.querySelector<HTMLElement>('.project')!,
    words: `${row.dataset.keywords} ${row.textContent}`
      .toLowerCase()
      .split(/[\s,-]+/u),
  }));
  let matches = projects;

  function filter() {
    const query = input.value.trim().toLowerCase();
    const terms = query.split(/[\s-]+/u);
    if (query && !nav.classList.contains('filtered')) {
      nav.style.setProperty('--list-height', `${nav.offsetHeight}px`);
    }
    matches = projects.filter(({ row, words }) => {
      const match = terms.every((term) =>
        words.some((word) => word.startsWith(term))
      );
      row.hidden = !match;
      return match;
    });
    nav.classList.toggle('filtered', Boolean(query));
    nav.scrollTop = 0;
    clear.hidden = !input.value;
    status.classList.toggle('empty', !matches.length);
    const count =
      matches.length === 1 ? '1 project' : `${matches.length} projects`;
    status.textContent = query ? `${count} found` : '';
    if (!matches.length) {
      status.textContent = 'No projects found';
    }
  }
  function resetSearch() {
    input.value = '';
    filter();
  }
  function clearSearch() {
    resetSearch();
    input.focus();
  }
  input.addEventListener('input', filter);
  clear.addEventListener('click', clearSearch);
  panel.addEventListener('cancel', (event) => {
    if (input.value) {
      event.preventDefault();
      clearSearch();
    }
  });
  panel.addEventListener('keydown', (event) => {
    // Keep editor shortcuts away from the search field inside the shadow root.
    event.stopPropagation();
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const { key, target } = event;
    if (target === input && key === 'Enter' && input.value.trim()) {
      event.preventDefault();
      matches[0]?.action.click();
      return;
    }
    if (key !== 'ArrowDown' && key !== 'ArrowUp') {
      return;
    }
    const index = matches.findIndex(({ action }) => action === target);
    if (index === -1 && target !== input && target !== nav) {
      return;
    }
    event.preventDefault();
    const previous = index === -1 ? matches.length - 1 : index - 1;
    const next = key === 'ArrowDown' ? index + 1 : previous;
    (matches[next]?.action ?? input).focus();
  });
  return () => {
    if (input.value) {
      resetSearch();
    }
    // Leave the software keyboard closed until a touch user requests search.
    nav.autofocus = panel.ownerDocument.defaultView!.matchMedia(
      '(pointer: coarse), (max-width: 579px)'
    ).matches;
    input.autofocus = !nav.autofocus;
  };
}

// An empty button gets the nine-dot grid by default.
// Custom buttons keep their original DOM and event handlers.
export function createSurgeMenu(
  button: HTMLButtonElement,
  options: SurgeMenuOptions = {}
): SurgeMenuController {
  const doc = button.ownerDocument;
  const view = doc.defaultView!;
  const original = new Map(
    ['aria-expanded', 'aria-haspopup', 'aria-label', 'type'].map((key) => [
      key,
      button.getAttribute(key),
    ])
  );
  const empty = !button.childElementCount && !button.textContent?.trim();
  const contents = empty ? [...button.childNodes] : null;
  const chevron =
    options.chevron ?? !button.closest('footer, [role="contentinfo"]');
  // Check for an existing label before injecting the presets' inline styles.
  if (
    options.label ||
    !(
      button.hasAttribute('aria-label') ||
      button.hasAttribute('aria-labelledby') ||
      button.textContent?.trim()
    )
  ) {
    button.setAttribute('aria-label', options.label || 'Surge projects');
  }
  if (empty) {
    button.innerHTML = triggerArtwork(options.trigger, chevron);
  }
  button.type = 'button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-expanded', 'false');
  const caret = button.querySelector<HTMLElement>(
    '[data-surge-trigger] > [data-surge-caret]'
  );
  const symbol = button.querySelector<SVGSVGElement>(
    '[data-surge-trigger] > svg.symbol'
  );
  const fold =
    symbol && chevron && options.trigger === 'fold' ? mountFold(symbol) : null;
  // React may have rendered the logo before the footer was available.
  if (caret && !chevron) {
    caret.hidden = true;
  }

  // The top layer avoids clipping in sticky headers and overflow containers.
  const host = doc.createElement('div');
  host.dataset.surgeMenu = '';
  if (options.panelClassName) {
    host.className = options.panelClassName;
  }
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = panelMarkup;
  const panel = root.querySelector('dialog')!;
  const nav = root.querySelector('nav')!;
  // The current project returns to the open editor, even on a modified click.
  const item = [
    ...root.querySelectorAll<HTMLAnchorElement>('a[data-project]'),
  ].find((link) =>
    options.current
      ? link.dataset.project === options.current
      : link.hostname === doc.location.hostname
  );
  if (item) {
    const back = doc.createElement('button');
    back.type = 'button';
    back.className = item.className;
    back.dataset.project = item.dataset.project;
    back.setAttribute('aria-current', 'location');
    const name = item.querySelector('.name')?.textContent ?? 'Surge Studio';
    back.setAttribute('aria-label', `Return to ${name}`);
    item
      .querySelector('.lucide-arrow-up-right')!
      .replaceWith(root.querySelector('template')!.content);
    back.append(...item.childNodes);
    item.replaceWith(back);
  }
  const prepareSearch = setupSearch(panel, nav);
  doc.body.append(host);

  let active: AbortController | undefined = undefined;
  let disposed = false;
  function reset() {
    if (disposed) {
      return;
    }
    active?.abort();
    button.setAttribute('aria-expanded', 'false');
    fold?.setOpen(false);
  }
  function close() {
    if (panel.open) {
      panel.close();
    }
    reset();
  }
  function open() {
    if (
      !host.isConnected ||
      panel.open ||
      !button.isConnected ||
      button.disabled
    ) {
      return;
    }
    if (![...doc.fonts].some((face) => face.family === 'SurgeMenuInter')) {
      const face = new view.FontFace('SurgeMenuInter', font, {
        weight: '100 900',
        display: 'swap',
      });
      doc.fonts.add(face);
    }
    // Give the dialog a stable focus target to restore on dismissal in Safari.
    button.focus({ preventScroll: true });
    prepareSearch();
    panel.showModal();
    nav.scrollTop = 0;
    button.setAttribute('aria-expanded', 'true');
    fold?.setOpen(true);
    active?.abort();
    active = new view.AbortController();
    const { signal } = active;
    const reposition = () => position(button, panel, options.align);
    reposition();
    // Search changes the panel height, including when opening above a footer.
    const resize = new view.ResizeObserver(reposition);
    resize.observe(panel);
    signal.addEventListener('abort', () => resize.disconnect(), { once: true });
    view.visualViewport?.addEventListener('resize', reposition, { signal });
    view.visualViewport?.addEventListener('scroll', reposition, { signal });
    view.addEventListener('resize', reposition, { signal });
    view.addEventListener('scroll', reposition, {
      capture: true,
      passive: true,
      signal,
    });
  }
  function destroy() {
    if (disposed) {
      return;
    }
    close();
    disposed = true;
    fold?.destroy();
    button.removeEventListener('click', open);
    host.remove();
    if (caret && !chevron) {
      caret.hidden = false;
    }
    if (contents) {
      button.replaceChildren(...contents);
    }
    for (const [attr, value] of original) {
      if (value === null) {
        button.removeAttribute(attr);
      } else {
        button.setAttribute(attr, value);
      }
    }
  }
  panel.addEventListener('close', () => {
    if (!panel.open) {
      reset();
    }
  });
  panel.addEventListener('click', (event) => {
    if (
      event.target === panel ||
      (event.target as Element).closest('[data-project], .close')
    ) {
      close();
    }
  });
  button.addEventListener('click', open);
  return { open, close, destroy };
}
