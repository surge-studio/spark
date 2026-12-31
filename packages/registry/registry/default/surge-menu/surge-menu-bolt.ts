// Centre lines of the four diagonals in Surge's 93.2 × 116.6 symbol.
// Matching point counts let each stroke fold without fading out the mark.
const bolt = [
  [61.6, 18.3, 21.3, 58.4, 45, 58.4, 8, 95.4],
  [92, 1.3, 41.5, 51.6, 65.1, 51.6, 1.3, 115.3],
  [88.4, 18.3, 55, 51.6],
  [65, 65.2, 34.7, 95.4],
];

const folded = [
  [46.6, 23, 9, 60.6, 9, 60.6, 9, 60.6],
  [46.6, 53, 9, 90.6, 9, 90.6, 9, 90.6],
  [84.2, 60.6, 46.6, 23],
  [84.2, 90.6, 46.6, 53],
];

export function mountFold(svg: SVGSVGElement) {
  const doc = svg.ownerDocument;
  const view = doc.defaultView!;
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
  const original = [...svg.childNodes];
  const group = doc.createElementNS('http://www.w3.org/2000/svg', 'g');
  group.setAttribute('fill', 'none');
  group.setAttribute('stroke', 'currentColor');
  group.setAttribute('stroke-linecap', 'round');
  group.setAttribute('stroke-linejoin', 'round');

  const strokes = bolt.map((points) => {
    const path = doc.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    path.setAttribute('points', points.join(' '));
    group.append(path);

    return path;
  });

  let progress = 0;
  let expanded = false;
  let frame = 0;

  function render(value: number) {
    progress = value;

    // Restore the original vector, including its exact stroke weight, at rest.
    if (value === 0) {
      svg.replaceChildren(...original);

      return;
    }

    if (group.parentNode !== svg) {
      svg.replaceChildren(group);
    }

    group.setAttribute('stroke-width', String(2.5 + 2.1 * value));

    for (const [i, points] of bolt.entries()) {
      const next = points.map((p, j) => p + (folded[i][j] - p) * value);
      strokes[i].setAttribute('points', next.join(' '));
    }
  }

  function setOpen(open: boolean) {
    if (open === expanded) {
      return;
    }

    expanded = open;
    view.cancelAnimationFrame(frame);
    const target = open ? 1 : 0;
    const from = progress;

    if (target === from || reduced.matches) {
      render(target);

      return;
    }

    const began = view.performance.now();
    const duration = 250;

    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - began) / duration));
      render(from + (target - from) * (1 - (1 - t) ** 3));

      if (t < 1) {
        frame = view.requestAnimationFrame(tick);
      }
    }

    frame = view.requestAnimationFrame(tick);
  }

  return {
    setOpen,
    destroy() {
      view.cancelAnimationFrame(frame);
      svg.replaceChildren(...original);
    },
  };
}
