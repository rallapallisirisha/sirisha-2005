import { RESTRICTED_PREFIXES } from './constants.js';

export function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function extractHostname(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname.toLowerCase();
  } catch {
    return null;
  }
}

export function isRestrictedUrl(url) {
  if (!url) return true;
  for (const prefix of RESTRICTED_PREFIXES) {
    if (url.startsWith(prefix)) return true;
  }
  return false;
}

export function isTrackableUrl(url) {
  if (isRestrictedUrl(url)) return false;
  const hostname = extractHostname(url);
  if (!hostname) return false;
  if (hostname === '' || hostname === 'localhost') return false;
  return true;
}

export function formatTime(totalSeconds) {
  if (totalSeconds == null || isNaN(totalSeconds) || totalSeconds < 0) {
    return '0m';
  }
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

export function formatTimeDetailed(totalSeconds) {
  if (totalSeconds == null || isNaN(totalSeconds) || totalSeconds < 0) {
    return '0s';
  }
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);
  return parts.join(' ');
}

export function formatPercentage(value) {
  if (value == null || isNaN(value)) return '0%';
  return `${Math.round(value)}%`;
}

export function normalizeDomain(domain) {
  if (!domain) return '';
  let d = domain.toLowerCase().trim();
  d = d.replace(/^www\./, '');
  return d;
}

export function isValidDomain(domain) {
  if (!domain || typeof domain !== 'string') return false;
  const d = domain.trim();
  if (d.length === 0 || d.length > 253) return false;
  const hostnameRegex = /^(?!-)[A-Za-z0-9-]{1,63}(?<!-)(\.[A-Za-z0-9-]{1,63})*\.[A-Za-z]{2,}$/;
  return hostnameRegex.test(d);
}

export function getPercentage(part, total) {
  if (!total || total === 0) return 0;
  return (part / total) * 100;
}
