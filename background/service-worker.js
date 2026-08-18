import { restoreTrackingState, handleTabActivated, handleTabUpdated, handleWindowFocusChanged, handleSessionIdle, stopTracking, getCurrentTracking } from './tracker.js';
import { getTodayUsage, getUsageData, getSettings, getCustomCategories, clearTodayData, clearAllData, setTrackingEnabled, saveSettings } from './storage.js';
import { computeDayStats, generateInsights } from '../utils/scoring.js';
import { getTodayKey, extractHostname, isTrackableUrl } from '../utils/helpers.js';
import { getCategoryForDomain, removeCustomCategory, setCustomCategory } from '../utils/categories.js';

chrome.runtime.onInstalled.addListener(async () => {
  await restoreTrackingState();
  await startInitialTracking();
});

chrome.runtime.onStartup.addListener(async () => {
  await restoreTrackingState();
  await startInitialTracking();
});

async function startInitialTracking() {
  const settings = await getSettings();
  if (!settings.trackingEnabled) return;
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs && tabs[0] && tabs[0].url) {
      await handleTabActivated(tabs[0].id);
    }
  } catch (error) {
    console.error('FocusGuard: Error during initial tracking:', error);
  }
}

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const settings = await getSettings();
  if (!settings.trackingEnabled) return;
  await handleTabActivated(activeInfo.tabId);
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  const settings = await getSettings();
  if (!settings.trackingEnabled) return;
  await handleTabUpdated(tabId, changeInfo, tab);
});

chrome.windows.onFocusChanged.addListener(async (windowId) => {
  const settings = await getSettings();
  if (!settings.trackingEnabled) return;
  await handleWindowFocusChanged(windowId);
});

chrome.idle.onStateChanged.addListener(async (newState) => {
  if (newState === 'idle' || newState === 'locked') {
    await handleSessionIdle();
  } else if (newState === 'active') {
    const settings = await getSettings();
    if (!settings.trackingEnabled) return;
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs && tabs[0] && tabs[0].url) {
        await handleTabActivated(tabs[0].id);
      }
    } catch (error) {
      console.error('FocusGuard: Error resuming tracking after idle:', error);
    }
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || !message.type) {
    sendResponse({ error: 'Invalid message' });
    return true;
  }

  handleRequest(message).then(sendResponse).catch((error) => {
    console.error('FocusGuard: Message handler error:', error);
    sendResponse({ error: error.message || 'Unknown error' });
  });

  return true;
});

async function handleRequest(message) {
  switch (message.type) {
    case 'GET_POPUP_DATA':
      return await getPopupData();
    case 'GET_DASHBOARD_DATA':
      return await getDashboardData(message.date);
    case 'GET_SETTINGS':
      return await getSettingsData();
    case 'TOGGLE_TRACKING':
      return await toggleTracking(message.enabled);
    case 'SET_CATEGORY':
      return await setCategory(message.domain, message.category);
    case 'REMOVE_CATEGORY':
      return await removeCategory(message.domain);
    case 'CLEAR_TODAY':
      return await handleClearToday();
    case 'CLEAR_ALL':
      return await handleClearAll();
    case 'GET_CURRENT_TRACKING':
      return getCurrentTracking();
    default:
      return { error: 'Unknown message type: ' + message.type };
  }
}

async function getPopupData() {
  const todayUsage = await getTodayUsage();
  const customCategories = await getCustomCategories();
  const settings = await getSettings();
  const stats = computeDayStats(todayUsage, customCategories);

  let currentDomain = null;
  let currentCategory = null;
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs && tabs[0] && tabs[0].url) {
      if (isTrackableUrl(tabs[0].url)) {
        currentDomain = extractHostname(tabs[0].url);
        currentCategory = getCategoryForDomain(currentDomain, customCategories);
      }
    }
  } catch (error) {
    console.error('FocusGuard: Error getting current tab:', error);
  }

  return {
    stats,
    currentDomain,
    currentCategory,
    trackingEnabled: settings.trackingEnabled
  };
}

async function getDashboardData(dateKey) {
  const customCategories = await getCustomCategories();
  const settings = await getSettings();

  const date = dateKey || getTodayKey();

  const allUsage = await getUsageData();
  const dayUsage = allUsage[date] || {};
  const stats = computeDayStats(dayUsage, customCategories);
  const insights = generateInsights(stats);

  return {
    date,
    stats,
    insights,
    trackingEnabled: settings.trackingEnabled
  };
}

async function getSettingsData() {
  const settings = await getSettings();
  const customCategories = settings.customCategories || {};
  const entries = Object.entries(customCategories).map(([domain, cat]) => ({ domain, category: cat }));
  entries.sort((a, b) => a.domain.localeCompare(b.domain));

  return {
    trackingEnabled: settings.trackingEnabled !== false,
    customCategories: entries
  };
}

async function toggleTracking(enabled) {
  await setTrackingEnabled(enabled);
  if (!enabled) {
    await stopTracking();
  } else {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs && tabs[0] && tabs[0].url) {
        await handleTabActivated(tabs[0].id);
      }
    } catch (error) {
      console.error('FocusGuard: Error starting tracking after toggle:', error);
    }
  }
  return { success: true, trackingEnabled: enabled };
}

async function setCategory(domain, category) {
  const settings = await getSettings();
  const updated = setCustomCategory(domain, category, settings.customCategories || {});
  settings.customCategories = updated;
  await saveSettings(settings);
  return { success: true };
}

async function removeCategory(domain) {
  const settings = await getSettings();
  const updated = removeCustomCategory(domain, settings.customCategories || {});
  settings.customCategories = updated;
  await saveSettings(settings);
  return { success: true };
}

async function handleClearToday() {
  await clearTodayData();
  return { success: true };
}

async function handleClearAll() {
  await clearAllData();
  return { success: true };
}
