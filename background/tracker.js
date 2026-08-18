import { MAX_TRACKING_GAP_SECONDS } from '../utils/constants.js';
import { extractHostname, isTrackableUrl } from '../utils/helpers.js';
import { recordWebsiteTime, getTrackingState, saveTrackingState, clearTrackingState, getCustomCategories } from './storage.js';

let currentDomain = null;
let startTime = null;

export function getCurrentTracking() {
  return { domain: currentDomain, startTime };
}

export async function restoreTrackingState() {
  const state = await getTrackingState();
  if (state && state.domain && state.startTime) {
    const now = Date.now();
    const elapsed = Math.floor((now - state.startTime) / 1000);
    if (elapsed <= MAX_TRACKING_GAP_SECONDS) {
      currentDomain = state.domain;
      startTime = state.startTime;
    } else {
      const customCategories = await getCustomCategories();
      await recordWebsiteTime(state.domain, MAX_TRACKING_GAP_SECONDS, customCategories);
      await clearTrackingState();
    }
  }
}

export async function startTracking(url) {
  if (!url || !isTrackableUrl(url)) {
    return;
  }

  const domain = extractHostname(url);
  if (!domain) return;

  if (currentDomain === domain && startTime) {
    return;
  }

  await saveTimeIfNeeded();

  currentDomain = domain;
  startTime = Date.now();

  await saveTrackingState({
    domain: currentDomain,
    startTime: startTime
  });
}

export async function stopTracking() {
  await saveTimeIfNeeded();
  currentDomain = null;
  startTime = null;
  await clearTrackingState();
}

async function saveTimeIfNeeded() {
  if (!currentDomain || !startTime) return;

  const now = Date.now();
  const elapsedMs = now - startTime;
  const elapsedSeconds = Math.floor(elapsedMs / 1000);

  if (elapsedSeconds <= 0) return;

  const cappedSeconds = Math.min(elapsedSeconds, MAX_TRACKING_GAP_SECONDS);
  const customCategories = await getCustomCategories();
  await recordWebsiteTime(currentDomain, cappedSeconds, customCategories);
}

export async function handleTabActivated(tabId) {
  try {
    const tab = await chrome.tabs.get(tabId);
    if (tab.url) {
      await startTracking(tab.url);
    }
  } catch (error) {
    console.error('FocusGuard: Error in handleTabActivated:', error);
  }
}

export async function handleTabUpdated(tabId, changeInfo, tab) {
  if (tab.active && changeInfo.url) {
    await startTracking(changeInfo.url);
  }
}

export async function handleWindowFocusChanged(windowId) {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    await stopTracking();
  } else {
    try {
      const tabs = await chrome.tabs.query({ active: true, windowId });
      if (tabs && tabs[0] && tabs[0].url) {
        await startTracking(tabs[0].url);
      }
    } catch (error) {
      console.error('FocusGuard: Error getting active tab on window focus:', error);
    }
  }
}

export async function handleSessionIdle() {
  await stopTracking();
}
