import { CATEGORY, DEFAULT_PRODUCTIVE, DEFAULT_DISTRACTING, DEFAULT_NEUTRAL } from './constants.js';
import { normalizeDomain } from './helpers.js';

function buildDefaultMap() {
  const map = {};
  for (const d of DEFAULT_PRODUCTIVE) {
    map[normalizeDomain(d)] = CATEGORY.PRODUCTIVE;
  }
  for (const d of DEFAULT_DISTRACTING) {
    map[normalizeDomain(d)] = CATEGORY.DISTRACTING;
  }
  for (const d of DEFAULT_NEUTRAL) {
    map[normalizeDomain(d)] = CATEGORY.NEUTRAL;
  }
  return map;
}

let cachedMap = null;

function getCachedDefaultMap() {
  if (!cachedMap) {
    cachedMap = buildDefaultMap();
  }
  return cachedMap;
}

export function getCategoryForDomain(domain, customCategories) {
  if (!domain) return CATEGORY.NEUTRAL;
  const normalized = normalizeDomain(domain);
  if (customCategories && customCategories[normalized]) {
    return customCategories[normalized];
  }
  const defaults = getCachedDefaultMap();
  if (defaults[normalized]) {
    return defaults[normalized];
  }
  return CATEGORY.NEUTRAL;
}

export function getAllCategories(customCategories) {
  const defaults = getCachedDefaultMap();
  const merged = { ...defaults };
  if (customCategories) {
    for (const [key, value] of Object.entries(customCategories)) {
      merged[normalizeDomain(key)] = value;
    }
  }
  return merged;
}

export function getWebsitesByCategory(category, customCategories) {
  const all = getAllCategories(customCategories);
  const result = [];
  for (const [domain, cat] of Object.entries(all)) {
    if (cat === category) {
      result.push(domain);
    }
  }
  return result.sort();
}

export function removeCustomCategory(domain, customCategories) {
  if (!customCategories) return {};
  const updated = { ...customCategories };
  const normalized = normalizeDomain(domain);
  delete updated[normalized];
  return updated;
}

export function setCustomCategory(domain, category, customCategories) {
  const updated = { ...(customCategories || {}) };
  const normalized = normalizeDomain(domain);
  updated[normalized] = category;
  return updated;
}
