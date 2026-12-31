import type { Finish, Material } from './materials';

export type Edit =
  | { type: 'preview' | 'commit'; values: Partial<Finish> }
  | { type: 'undo' | 'redo' | 'reset' };

export function identical(a: Finish, b: Finish) {
  // SAFETY: Both snapshots come from plain material presets and edits keyed by Finish.
  const keys = Object.keys(a) as (keyof Finish)[];

  return keys.every((key) => a[key] === b[key]);
}

interface EditHistory {
  original: Finish;
  saved: Finish;
  live: Finish;
  past: Finish[];
  future: Finish[];
}

export function initialHistory(material: Material): EditHistory {
  return {
    original: material.finish,
    saved: material.finish,
    live: material.finish,
    past: [],
    future: [],
  };
}

export function edit(history: EditHistory, action: Edit) {
  const { saved, past, future, original, live } = history;
  let next = original;

  switch (action.type) {
    case 'preview': {
      const preview = { ...live, ...action.values };

      return { ...history, live: identical(preview, saved) ? saved : preview };
    }

    case 'commit': {
      next = { ...live, ...action.values };
      break;
    }

    case 'reset': {
      break;
    }

    case 'undo': {
      const previous = past.at(-1);

      if (!previous) {
        return history;
      }

      return {
        original,
        saved: previous,
        live: previous,
        past: past.slice(0, -1),
        future: [saved, ...future],
      };
    }

    case 'redo': {
      const following = future[0];

      if (!following) {
        return history;
      }

      return {
        original,
        saved: following,
        live: following,
        past: [...past, saved],
        future: future.slice(1),
      };
    }
  }

  if (identical(next, saved)) {
    return { ...history, live: saved };
  }

  return {
    original,
    saved: next,
    live: next,
    past: [...past.slice(-99), saved],
    future: [],
  };
}
