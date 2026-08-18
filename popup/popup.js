import { formatTime, formatPercentage } from '../utils/helpers.js';

document.addEventListener('DOMContentLoaded', initPopup);

async function initPopup() {
  await loadPopupData();
  setupEventListeners();
}

function setupEventListeners() {
  document.getElementById('trackingToggle').addEventListener('click', toggleTracking);
  document.getElementById('dashboardBtn').addEventListener('click', openDashboard);
  document.getElementById('settingsBtn').addEventListener('click', openSettings);
}

async function loadPopupData() {
  try {
    const response = await sendMessage({ type: 'GET_POPUP_DATA' });
    if (!response || response.error) {
      console.error('FocusGuard: Failed to load popup data:', response?.error);
      return;
    }
    updateUI(response);
  } catch (error) {
    console.error('FocusGuard: Popup error:', error);
  }
}

function updateUI(data) {
  const { stats, currentDomain, currentCategory, trackingEnabled } = data;

  updateTrackingToggle(trackingEnabled);
  updateCurrentSite(currentDomain, currentCategory);
  updateStats(stats);
  updateScore(stats.score);
}

function updateTrackingToggle(enabled) {
  const trackEl = document.getElementById('trackingToggle');
  const trackSpan = trackEl.querySelector('.toggle-track');
  if (enabled) {
    trackSpan.classList.add('active');
  } else {
    trackSpan.classList.remove('active');
  }
  trackEl.setAttribute('aria-label', enabled ? 'Tracking enabled. Click to disable.' : 'Tracking disabled. Click to enable.');
}

function updateCurrentSite(domain, category) {
  const domainEl = document.getElementById('currentDomain');
  const categoryEl = document.getElementById('currentCategory');

  if (domain) {
    domainEl.textContent = domain;
  } else {
    domainEl.textContent = 'No active website';
  }

  categoryEl.textContent = category || '—';
  categoryEl.className = 'category-badge';
  if (category) {
    categoryEl.classList.add(category);
  }
}

function updateStats(stats) {
  document.getElementById('totalTime').textContent = formatTime(stats.totalSeconds);
  document.getElementById('productiveTime').textContent = formatTime(stats.productiveSeconds);
  document.getElementById('distractingTime').textContent = formatTime(stats.distractingSeconds);
  document.getElementById('neutralTime').textContent = formatTime(stats.neutralSeconds);
}

function updateScore(score) {
  const scoreValue = document.getElementById('scoreValue');
  const scoreBar = document.getElementById('scoreBar');

  if (score === null || score === undefined) {
    scoreValue.textContent = '—';
    scoreBar.style.width = '0%';
    return;
  }

  scoreValue.textContent = formatPercentage(score);
  scoreBar.style.width = `${Math.round(score)}%`;

  if (score >= 60) {
    scoreBar.style.background = 'linear-gradient(90deg, #059669, #10b981)';
  } else if (score >= 35) {
    scoreBar.style.background = 'linear-gradient(90deg, #d97706, #f59e0b)';
  } else {
    scoreBar.style.background = 'linear-gradient(90deg, #dc2626, #ef4444)';
  }
}

async function toggleTracking() {
  try {
    const trackEl = document.getElementById('trackingToggle');
    const trackSpan = trackEl.querySelector('.toggle-track');
    const currentlyEnabled = trackSpan.classList.contains('active');
    const newEnabled = !currentlyEnabled;

    updateTrackingToggle(newEnabled);

    await sendMessage({ type: 'TOGGLE_TRACKING', enabled: newEnabled });

    setTimeout(() => loadPopupData(), 200);
  } catch (error) {
    console.error('FocusGuard: Toggle error:', error);
    loadPopupData();
  }
}

function openDashboard() {
  chrome.tabs.create({ url: chrome.runtime.getURL('dashboard/dashboard.html') });
}

function openSettings() {
  chrome.tabs.create({ url: chrome.runtime.getURL('settings/settings.html') });
}

function sendMessage(message) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(response);
      }
    });
  });
}
