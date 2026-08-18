import { normalizeDomain, isValidDomain } from '../utils/helpers.js';

document.addEventListener('DOMContentLoaded', initSettings);

function initSettings() {
  loadSettings();
  setupEventListeners();
}

function setupEventListeners() {
  document.getElementById('trackingToggle').addEventListener('click', toggleTracking);
  document.getElementById('addCategoryBtn').addEventListener('click', addCategory);
  document.getElementById('domainInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addCategory();
  });
  document.getElementById('clearTodayBtn').addEventListener('click', clearToday);
  document.getElementById('clearAllBtn').addEventListener('click', clearAll);
  document.getElementById('modalCancel').addEventListener('click', hideModal);
}

async function loadSettings() {
  try {
    const response = await sendMessage({ type: 'GET_SETTINGS' });
    if (!response || response.error) {
      console.error('FocusGuard: Failed to load settings:', response?.error);
      return;
    }
    renderTrackingToggle(response.trackingEnabled);
    renderCategoryTable(response.customCategories);
  } catch (error) {
    console.error('FocusGuard: Settings load error:', error);
  }
}

function renderTrackingToggle(enabled) {
  const trackEl = document.getElementById('trackingToggle');
  const trackSpan = trackEl.querySelector('.toggle-track');
  if (enabled) {
    trackSpan.classList.add('active');
  } else {
    trackSpan.classList.remove('active');
  }
}

function renderCategoryTable(categories) {
  const tbody = document.getElementById('categoryTableBody');
  const table = document.getElementById('categoryTable');
  const emptyState = document.getElementById('emptyState');

  tbody.innerHTML = '';

  if (!categories || categories.length === 0) {
    table.style.display = 'none';
    emptyState.style.display = 'block';
    return;
  }

  table.style.display = '';
  emptyState.style.display = 'none';

  for (const entry of categories) {
    const tr = document.createElement('tr');

    const tdDomain = document.createElement('td');
    tdDomain.textContent = entry.domain;
    tdDomain.style.fontWeight = '600';

    const tdCategory = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `category-badge ${entry.category}`;
    badge.textContent = entry.category;
    tdCategory.appendChild(badge);

    const tdActions = document.createElement('td');
    const btnGroup = document.createElement('div');
    btnGroup.className = 'btn-group';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn-edit';
    editBtn.textContent = 'Edit';
    editBtn.setAttribute('aria-label', `Change category for ${entry.domain}`);
    editBtn.addEventListener('click', () => editCategory(entry.domain, entry.category));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn btn-delete';
    deleteBtn.textContent = 'Remove';
    deleteBtn.setAttribute('aria-label', `Remove custom category for ${entry.domain}`);
    deleteBtn.addEventListener('click', () => removeCategory(entry.domain));

    btnGroup.appendChild(editBtn);
    btnGroup.appendChild(deleteBtn);
    tdActions.appendChild(btnGroup);

    tr.appendChild(tdDomain);
    tr.appendChild(tdCategory);
    tr.appendChild(tdActions);

    tbody.appendChild(tr);
  }
}

async function toggleTracking() {
  const trackEl = document.getElementById('trackingToggle');
  const trackSpan = trackEl.querySelector('.toggle-track');
  const currentlyEnabled = trackSpan.classList.contains('active');
  const newEnabled = !currentlyEnabled;

  renderTrackingToggle(newEnabled);

  try {
    await sendMessage({ type: 'TOGGLE_TRACKING', enabled: newEnabled });
    showToast(newEnabled ? 'Tracking enabled' : 'Tracking paused');
  } catch (error) {
    console.error('FocusGuard: Toggle error:', error);
    renderTrackingToggle(!newEnabled);
  }
}

async function addCategory() {
  const domainInput = document.getElementById('domainInput');
  const categorySelect = document.getElementById('categorySelect');

  const rawDomain = domainInput.value.trim();

  if (!rawDomain) {
    showToast('Please enter a domain name');
    return;
  }

  if (!isValidDomain(rawDomain)) {
    showToast('Please enter a valid domain (e.g., example.com)');
    return;
  }

  const domain = normalizeDomain(rawDomain);
  const category = categorySelect.value;

  try {
    await sendMessage({ type: 'SET_CATEGORY', domain, category });
    domainInput.value = '';
    showToast(`Added ${domain} as ${category}`);
    await loadSettings();
  } catch (error) {
    console.error('FocusGuard: Add category error:', error);
    showToast('Failed to add category');
  }
}

async function editCategory(domain, currentCategory) {
  const categories = ['productive', 'distracting', 'neutral'];
  const currentIndex = categories.indexOf(currentCategory);
  const nextIndex = (currentIndex + 1) % categories.length;
  const newCategory = categories[nextIndex];

  try {
    await sendMessage({ type: 'SET_CATEGORY', domain, category: newCategory });
    showToast(`Changed ${domain} to ${newCategory}`);
    await loadSettings();
  } catch (error) {
    console.error('FocusGuard: Edit category error:', error);
    showToast('Failed to update category');
  }
}

async function removeCategory(domain) {
  showConfirmModal(
    'Remove Category',
    `Remove custom category for ${domain}? It will revert to its default category.`,
    async () => {
      try {
        await sendMessage({ type: 'REMOVE_CATEGORY', domain });
        showToast(`Removed ${domain} from custom categories`);
        await loadSettings();
      } catch (error) {
        console.error('FocusGuard: Remove category error:', error);
        showToast('Failed to remove category');
      }
    }
  );
}

async function clearToday() {
  showConfirmModal(
    "Reset Today's Data",
    'This will permanently delete all browsing data recorded today. This action cannot be undone.',
    async () => {
      try {
        await sendMessage({ type: 'CLEAR_TODAY' });
        showToast("Today's data has been cleared");
      } catch (error) {
        console.error('FocusGuard: Clear today error:', error);
        showToast('Failed to clear data');
      }
    }
  );
}

async function clearAll() {
  showConfirmModal(
    'Clear All Data',
    'This will permanently delete ALL browsing data and settings. This action cannot be undone.',
    async () => {
      try {
        await sendMessage({ type: 'CLEAR_ALL' });
        showToast('All data has been cleared');
        await loadSettings();
      } catch (error) {
        console.error('FocusGuard: Clear all error:', error);
        showToast('Failed to clear data');
      }
    }
  );
}

function showConfirmModal(title, message, onConfirm) {
  const overlay = document.getElementById('confirmModal');
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalMessage').textContent = message;
  overlay.hidden = false;

  const confirmBtn = document.getElementById('modalConfirm');
  const newConfirmBtn = confirmBtn.cloneNode(true);
  confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
  newConfirmBtn.addEventListener('click', () => {
    hideModal();
    onConfirm();
  });
}

function hideModal() {
  document.getElementById('confirmModal').hidden = true;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('visible');
  setTimeout(() => {
    toast.classList.remove('visible');
  }, 2500);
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
