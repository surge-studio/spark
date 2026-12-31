import { artwork, font, panelMarkup } from './surge-menu-artwork';
import { mountFold } from './surge-menu-bolt';
import type { ProjectId } from './surge-menu-projects';

export type { ProjectId } from './surge-menu-projects';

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

// Follow the visible rows and columns even when the directory becomes a sheet.
// Tab still follows the native link order and Enter uses the focused action.
function navigateProjects(nav: HTMLElement, event: KeyboardEvent) {
  const { key, target: current } = event;
  const TargetElement = nav.ownerDocument.defaultView?.Element ?? Element;

  if (
    !(current instanceof TargetElement) ||
    event.isComposing ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    ![
      'ArrowDown',
      'ArrowUp',
      'ArrowLeft',
      'ArrowRight',
      'Home',
      'End',
    ].includes(key)
  ) {
    return;
  }

  event.preventDefault();
  const projects = nav.querySelectorAll<HTMLElement>('.project');
  const reverse = key === 'ArrowUp' || key === 'ArrowLeft';

  if (current === nav || key === 'Home' || key === 'End') {
    projects[reverse || key === 'End' ? projects.length - 1 : 0]?.focus();

    return;
  }

  const from = current.getBoundingClientRect();
  const vertical = key === 'ArrowUp' || key === 'ArrowDown';
  const start = vertical ? 'top' : 'left';
  const end = vertical ? 'bottom' : 'right';
  let closest: HTMLElement | undefined = undefined;
  let distance = Infinity;

  for (const project of projects) {
    const rect = project.getBoundingClientRect();

    const inDirection = reverse
      ? rect[end] <= from[start]
      : rect[start] >= from[end];

    const gap = Math.hypot(
      rect.left + rect.width / 2 - (from.left + from.width / 2),
      rect.top + rect.height / 2 - (from.top + from.height / 2)
    );

    if (inDirection && gap < distance) {
      closest = project;
      distance = gap;
    }
  }

  closest?.focus();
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
    const visit = item.querySelector('.visit');

    if (visit) {
      visit.textContent = 'Back to studio';
    }

    back.append(...item.childNodes);
    item.replaceWith(back);
  }

  nav.addEventListener('keydown', (event) => navigateProjects(nav, event));
  // Keep the host editor's shortcuts inactive while the dialog has focus.
  panel.addEventListener('keydown', (event) => event.stopPropagation());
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
    panel.showModal();
    nav.scrollTop = 0;
    button.setAttribute('aria-expanded', 'true');
    fold?.setOpen(true);
    active?.abort();
    active = new view.AbortController();
    const { signal } = active;
    const reposition = () => position(button, panel, options.align);
    reposition();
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
      (event.target instanceof view.Element &&
        event.target.closest('[data-project], .close'))
    ) {
      close();
    }
  });
  button.addEventListener('click', open);

  return { open, close, destroy };
}
