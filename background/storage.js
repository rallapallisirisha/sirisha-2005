import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../utils/constants.js';
import { getTodayKey, normalizeDomain } from '../utils/helpers.js';
import { getCategoryForDomain } from '../utils/categories.js';

export async function getUsageData() {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.USAGE);
    return result[STORAGE_KEYS.USAGE] || {};
  } catch (error) {
    console.error('FocusGuard: Failed to get usage data:', error);
    return {};
  }
}

export async function saveUsageData(usageData) {
  try {
    await chrome.storage.local.set({ [STORAGE_KEYS.USAGE]: usageData });
  } catch (error) {
    console.error('FocusGuard: Failed to save usage data:', error);
  }
}

export async function getTodayUsage() {
  const all = await getUsageData();
  return all[getTodayKey()] || {};
}

export async function recordWebsiteTime(domain, seconds, customCategories) {
  if (!domain || !seconds || seconds <= 0) return;

  const usage = await getUsageData();
  const today = getTodayKey();

  if (!usage[today]) {
    usage[today] = {};
  }

  const normalized = normalizeDomain(domain);
  const existingEntry = usage[today][normalized];

  if (existingEntry) {
    existingEntry.time += seconds;
    if (!existingEntry.category) {
      existingEntry.category = getCategoryForDomain(normalized, customCategories);
    }
  } else {
    usage[today][normalized] = {
      time: seconds,
      category: getCategoryForDomain(normalized, customCategories)
    };
  }

  await saveUsageData(usage);
}

export async function getSettings() {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.SETTINGS);
    return { ...DEFAULT_SETTINGS, ...(result[STORAGE_KEYS.SETTINGS] || {}) };
  } catch (error) {
    console.error('FocusGuard: Failed to get settings:', error);
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings) {
  try {
    await chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: settings });
  } catch (error) {
    console.error('FocusGuard: Failed to save settings:', error);
  }
}

export async function getCustomCategories() {
  const settings = await getSettings();
  return settings.customCategories || {};
}

export async function saveCustomCategories(customCategories) {
  const settings = await getSettings();
  settings.customCategories = customCategories;
  await saveSettings(settings);
}

export async function isTrackingEnabled() {
  const settings = await getSettings();
  return settings.trackingEnabled !== false;
}

export async function setTrackingEnabled(enabled) {
  const settings = await getSettings();
  settings.trackingEnabled = enabled;
  await saveSettings(settings);
}

export async function clearTodayData() {
  const usage = await getUsageData();
  const today = getTodayKey();
  delete usage[today];
  await saveUsageData(usage);
}

export async function clearAllData() {
  try {
    await chrome.storage.local.remove([STORAGE_KEYS.USAGE, STORAGE_KEYS.SETTINGS, STORAGE_KEYS.TRACKING_STATE]);
  } catch (error) {
    console.error('FocusGuard: Failed to clear all data:', error);
  }
}

export async function getTrackingState() {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.TRACKING_STATE);
    return result[STORAGE_KEYS.TRACKING_STATE] || null;
  } catch (error) {
    console.error('FocusGuard: Failed to get tracking state:', error);
    return null;
  }
}

export async function saveTrackingState(state) {
  try {
    await chrome.storage.local.set({ [STORAGE_KEYS.TRACKING_STATE]: state });
  } catch (error) {
    console.error('FocusGuard: Failed to save tracking state:', error);
  }
}

export async function clearTrackingState() {
  try {
    await chrome.storage.local.remove(STORAGE_KEYS.TRACKING_STATE);
  } catch (error) {
    console.error('FocusGuard: Failed to clear tracking state:', error);
  }
}
