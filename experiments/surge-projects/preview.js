/* global screenshots, createSurgeMenu */
const frame = document.querySelector('iframe');

const triggers = {
  grid: 'Grid',
  symbol: 'Reveal',
  dots: 'Dots',
  fold: 'Fold',
  footer: 'Footer symbol',
  wordmark: 'Wordmark',
  custom: 'Custom',
};

const sites = Object.fromEntries(
  Object.entries(screenshots).map(([id, item]) => [id, item.name])
);

const parameters = new URLSearchParams(location.search);

const choice = {
  site: parameters.get('site') || 'temploid',
  trigger: parameters.get('trigger') || 'grid',
};

let menu = null;

function pressed(key, value) {
  for (const button of document.querySelectorAll(`[data-${key}]`)) {
    button.setAttribute('aria-pressed', String(button.dataset[key] === value));
  }
}

function preview(
  show = !['grid', 'symbol', 'dots', 'fold'].includes(choice.trigger)
) {
  const view = frame.contentDocument;
  const { site, trigger } = choice;
  const item = screenshots[site];
  menu?.destroy();
  const footer = ['footer', 'wordmark', 'custom'].includes(trigger);
  view.body.className = `${site} ${footer ? 'footer' : 'header'}`;
  const [desktop, mobile] = footer && item.footer ? item.footer : item.header;
  view.querySelector('source').srcset = mobile;
  view.querySelector('img').src = desktop;
  const button = view.querySelector('button');
  button.dataset.kind = trigger;
  button.textContent = trigger === 'custom' ? 'More from Surge' : '';
  const preset = ['footer', 'custom'].includes(trigger) ? 'symbol' : trigger;
  menu = createSurgeMenu(button, {
    current: site,
    trigger: preset,
    chevron: !footer,
  });
  const panel = view.querySelector('[data-surge-menu]').shadowRoot;
  // Only the preview intercepts links with local scenes.
  panel.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-project]');

    if (
      !link ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    if (Object.hasOwn(screenshots, link.dataset.project)) {
      event.preventDefault();
      choice.site = link.dataset.project;
      preview(false);
      button.focus({ preventScroll: true });
    }
  });

  for (const [key, value] of Object.entries(choice)) {
    pressed(key, value);
    document.querySelector(`select[name="${key}"]`).value = value;
  }

  if (show) {
    menu.open();
  }
}

function isOpen() {
  return (
    frame.contentDocument
      .querySelector('button')
      .getAttribute('aria-expanded') === 'true'
  );
}

function controls(key, items, container) {
  if (!Object.hasOwn(items, choice[key])) {
    choice[key] = Object.keys(items)[0];
  }

  const select = document.querySelector(`select[name="${key}"]`);

  const set = (value, control) => {
    choice[key] = value;
    // Keep the menu open or closed when comparing the same trigger across sites.
    preview(key === 'site' ? isOpen() : undefined);

    if (!isOpen()) {
      control.focus({ preventScroll: true });
    }
  };

  for (const [id, title] of Object.entries(items)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = title;
    button.dataset[key] = id;
    button.addEventListener('click', () => set(id, button));
    document.querySelector(container).append(button);
    select.add(new Option(title, id));
  }

  select.addEventListener('change', () => set(select.value, select));
}

frame.addEventListener(
  'load',
  () => {
    controls('site', sites, '.sites');
    controls('trigger', triggers, '.variants');

    for (const button of document.querySelectorAll('[data-device]')) {
      button.addEventListener('click', () => {
        const { device } = button.dataset;
        document.body.classList.toggle('phone', device === 'phone');
        pressed('device', device);
        const show = isOpen();
        requestAnimationFrame(() => preview(show));
      });
    }

    preview();
  },
  { once: true }
);

frame.srcdoc = `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SurgeMenu</title>${document.querySelector('#font').outerHTML}${document.querySelector('#scene').innerHTML}</html>`;
