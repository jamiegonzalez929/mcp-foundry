import { deepClone } from './utils.js';

function isObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

export function diffStates(before, after, basePath = '') {
  if (JSON.stringify(before) === JSON.stringify(after)) {
    return [];
  }

  if (!isObject(before) || !isObject(after)) {
    return [{ path: basePath || '$', before: deepClone(before), after: deepClone(after) }];
  }

  const keys = new Set([...Object.keys(before || {}), ...Object.keys(after || {})]);
  const changes = [];

  for (const key of [...keys].sort()) {
    const childPath = basePath ? `${basePath}.${key}` : key;
    const left = before?.[key];
    const right = after?.[key];

    if (JSON.stringify(left) === JSON.stringify(right)) continue;

    if (Array.isArray(left) || Array.isArray(right)) {
      changes.push({ path: childPath, before: deepClone(left), after: deepClone(right) });
      continue;
    }

    if (isObject(left) && isObject(right)) {
      changes.push(...diffStates(left, right, childPath));
      continue;
    }

    changes.push({ path: childPath, before: deepClone(left), after: deepClone(right) });
  }

  return changes;
}
