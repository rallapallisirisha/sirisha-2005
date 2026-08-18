export const STORAGE_KEYS = {
  USAGE: 'usage',
  SETTINGS: 'settings',
  TRACKING_STATE: 'trackingState'
};

export const CATEGORY = {
  PRODUCTIVE: 'productive',
  DISTRACTING: 'distracting',
  NEUTRAL: 'neutral'
};

export const DEFAULT_PRODUCTIVE = [
  'github.com',
  'stackoverflow.com',
  'developer.mozilla.org',
  'docs.google.com',
  'linkedin.com',
  'coursera.org',
  'udemy.com',
  'leetcode.com',
  'hackerrank.com',
  'codepen.io',
  'npmjs.com',
  'npmjs.org',
  'gitlab.com',
  'bitbucket.org',
  'medium.com',
  'dev.to',
  'freecodecamp.org',
  'khanacademy.org',
  'edx.org',
  'classroom.google.com',
  'notion.so'
];

export const DEFAULT_DISTRACTING = [
  'youtube.com',
  'www.youtube.com',
  'instagram.com',
  'www.instagram.com',
  'facebook.com',
  'www.facebook.com',
  'reddit.com',
  'www.reddit.com',
  'netflix.com',
  'www.netflix.com',
  'twitch.tv',
  'www.twitch.tv',
  'twitter.com',
  'www.twitter.com',
  'x.com',
  'www.x.com',
  'tiktok.com',
  'www.tiktok.com',
  'pinterest.com',
  'www.pinterest.com'
];

export const DEFAULT_NEUTRAL = [
  'google.com',
  'www.google.com',
  'wikipedia.org',
  'www.wikipedia.org',
  'amazon.com',
  'www.amazon.com'
];

export const RESTRICTED_PREFIXES = [
  'chrome://',
  'edge://',
  'about:',
  'file://',
  'chrome-extension://',
  'edge-extension://',
  'https://chrome.google.com/webstore'
];

export const DEFAULT_SETTINGS = {
  trackingEnabled: true,
  customCategories: {}
};

export const MAX_TRACKING_GAP_SECONDS = 300;
