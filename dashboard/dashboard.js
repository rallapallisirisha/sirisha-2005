import { formatTime, formatPercentage, getPercentage } from '../utils/helpers.js';

let currentDateOffset = 0;

document.addEventListener('DOMContentLoaded', initDashboard);

function initDashboard() {
  updateDateDisplay();
  loadDashboardData();
  document.getElementById('prevDay').addEventListener('click', () => changeDate(-1));
  document.getElementById('nextDay').addEventListener('click', () => changeDate(1));
}

function changeDate(offset) {
  currentDateOffset += offset;
  if (currentDateOffset > 0) currentDateOffset = 0;
  updateDateDisplay();
  loadDashboardData();
}

function updateDateDisplay() {
  const now = new Date();
  now.setDate(now.getDate() + currentDateOffset);
  const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
  document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', options);
}

function getDateKey() {
  const now = new Date();
  now.setDate(now.getDate() + currentDateOffset);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function loadDashboardData() {
  try {
    const dateKey = getDateKey();
    const response = await sendMessage({ type: 'GET_DASHBOARD_DATA', date: dateKey });
    if (!response || response.error) {
      console.error('FocusGuard: Failed to load dashboard data:', response?.error);
      return;
    }
    renderDashboard(response);
  } catch (error) {
    console.error('FocusGuard: Dashboard error:', error);
  }
}

function renderDashboard(data) {
  const { stats, insights } = data;

  renderSummaryCards(stats);
  renderScoreCircle(stats.score);
  renderBreakdown(stats);
  renderWebsiteTable(stats.websiteDetails, stats.totalSeconds);
  renderInsights(insights);
}

function renderSummaryCards(stats) {
  document.getElementById('totalTime').textContent = formatTime(stats.totalSeconds);
  document.getElementById('productiveTime').textContent = formatTime(stats.productiveSeconds);
  document.getElementById('distractingTime').textContent = formatTime(stats.distractingSeconds);
  document.getElementById('neutralTime').textContent = formatTime(stats.neutralSeconds);
}

function renderScoreCircle(score) {
  const scoreRing = document.getElementById('scoreRing');
  const scoreNumber = document.getElementById('scoreNumber');
  const scoreStatus = document.getElementById('scoreStatus');
  const circumference = 2 * Math.PI * 52;

  if (score === null || score === undefined) {
    scoreRing.style.strokeDashoffset = circumference;
    scoreRing.style.stroke = '#d1d5db';
    scoreNumber.textContent = '—';
    scoreStatus.textContent = 'No productivity data yet';
    return;
  }

  const roundedScore = Math.round(score);
  const offset = circumference - (roundedScore / 100) * circumference;
  scoreRing.style.strokeDashoffset = offset;

  if (roundedScore >= 60) {
    scoreRing.style.stroke = '#059669';
  } else if (roundedScore >= 35) {
    scoreRing.style.stroke = '#d97706';
  } else {
    scoreRing.style.stroke = '#dc2626';
  }

  scoreNumber.textContent = roundedScore;

  if (roundedScore >= 70) {
    scoreStatus.textContent = 'Great productivity!';
  } else if (roundedScore >= 40) {
    scoreStatus.textContent = 'Moderate productivity';
  } else {
    scoreStatus.textContent = 'Low productivity';
  }
}

function renderBreakdown(stats) {
  const total = stats.totalSeconds;
  const prodPct = getPercentage(stats.productiveSeconds, total);
  const distPct = getPercentage(stats.distractingSeconds, total);
  const neutPct = getPercentage(stats.neutralSeconds, total);

  document.getElementById('productiveBar').style.width = `${prodPct}%`;
  document.getElementById('distractingBar').style.width = `${distPct}%`;
  document.getElementById('neutralBar').style.width = `${neutPct}%`;

  document.getElementById('productivePercent').textContent = formatPercentage(prodPct);
  document.getElementById('distractingPercent').textContent = formatPercentage(distPct);
  document.getElementById('neutralPercent').textContent = formatPercentage(neutPct);
}

function renderWebsiteTable(websiteDetails, totalSeconds) {
  const tbody = document.getElementById('usageTableBody');
  const emptyState = document.getElementById('emptyState');
  const table = document.getElementById('usageTable');

  tbody.innerHTML = '';

  if (!websiteDetails || websiteDetails.length === 0) {
    table.style.display = 'none';
    emptyState.style.display = 'block';
    return;
  }

  table.style.display = '';
  emptyState.style.display = 'none';

  for (const site of websiteDetails) {
    const tr = document.createElement('tr');

    const tdDomain = document.createElement('td');
    tdDomain.className = 'domain-cell';
    tdDomain.textContent = site.domain;

    const tdCategory = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `category-badge ${site.category}`;
    badge.textContent = site.category;
    tdCategory.appendChild(badge);

    const tdTime = document.createElement('td');
    tdTime.className = 'time-cell';
    tdTime.textContent = formatTime(site.time);

    const tdPercent = document.createElement('td');
    tdPercent.className = 'percent-cell';
    tdPercent.textContent = formatPercentage(getPercentage(site.time, totalSeconds));

    tr.appendChild(tdDomain);
    tr.appendChild(tdCategory);
    tr.appendChild(tdTime);
    tr.appendChild(tdPercent);

    tbody.appendChild(tr);
  }
}

function renderInsights(insights) {
  const container = document.getElementById('insightsList');
  container.innerHTML = '';

  if (!insights || insights.length === 0) {
    const p = document.createElement('p');
    p.className = 'empty-state';
    p.textContent = 'No insights available yet.';
    container.appendChild(p);
    return;
  }

  for (const text of insights) {
    const item = document.createElement('div');
    item.className = 'insight-item';

    const icon = document.createElement('span');
    icon.className = 'insight-icon';
    icon.textContent = 'i';
    icon.setAttribute('aria-hidden', 'true');

    const content = document.createElement('span');
    content.textContent = text;

    item.appendChild(icon);
    item.appendChild(content);
    container.appendChild(item);
  }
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
