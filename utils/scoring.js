import { CATEGORY } from './constants.js';
import { getCategoryForDomain } from './categories.js';

export function calculateProductivityScore(productiveSeconds, distractingSeconds) {
  const total = productiveSeconds + distractingSeconds;
  if (total === 0) return null;
  return (productiveSeconds / total) * 100;
}

export function computeDayStats(usageDay, customCategories) {
  const websites = Object.keys(usageDay || {});
  let totalSeconds = 0;
  let productiveSeconds = 0;
  let distractingSeconds = 0;
  let neutralSeconds = 0;

  const websiteDetails = [];

  for (const domain of websites) {
    const entry = usageDay[domain];
    const time = entry.time || 0;
    const cat = entry.category || getCategoryForDomain(domain, customCategories);

    totalSeconds += time;

    if (cat === CATEGORY.PRODUCTIVE) {
      productiveSeconds += time;
    } else if (cat === CATEGORY.DISTRACTING) {
      distractingSeconds += time;
    } else {
      neutralSeconds += time;
    }

    websiteDetails.push({
      domain,
      time,
      category: cat
    });
  }

  websiteDetails.sort((a, b) => b.time - a.time);

  const score = calculateProductivityScore(productiveSeconds, distractingSeconds);

  return {
    totalSeconds,
    productiveSeconds,
    distractingSeconds,
    neutralSeconds,
    score,
    websiteCount: websites.length,
    websiteDetails
  };
}

export function generateInsights(stats) {
  const insights = [];

  if (stats.websiteCount === 0) {
    insights.push('No browsing data recorded yet. Start browsing to see insights.');
    return insights;
  }

  insights.push(`You visited ${stats.websiteCount} website${stats.websiteCount === 1 ? '' : 's'} today.`);

  if (stats.totalSeconds > 0) {
    insights.push(`Total browsing time: ${formatInsightTime(stats.totalSeconds)}.`);
  }

  if (stats.productiveSeconds > 0) {
    insights.push(`You spent ${formatInsightTime(stats.productiveSeconds)} on productive websites.`);
  }

  if (stats.distractingSeconds > 0) {
    insights.push(`You spent ${formatInsightTime(stats.distractingSeconds)} on distracting websites.`);
  }

  const productiveSites = stats.websiteDetails.filter(w => w.category === CATEGORY.PRODUCTIVE);
  if (productiveSites.length > 0) {
    const top = productiveSites[0];
    insights.push(`Your most productive website was ${top.domain} (${formatInsightTime(top.time)}).`);
  }

  const distractingSites = stats.websiteDetails.filter(w => w.category === CATEGORY.DISTRACTING);
  if (distractingSites.length > 0) {
    const top = distractingSites[0];
    insights.push(`Your most time-consuming distracting website was ${top.domain} (${formatInsightTime(top.time)}).`);
  }

  if (stats.score !== null) {
    if (stats.score >= 70) {
      insights.push('Great job! You are staying productive today.');
    } else if (stats.score >= 40) {
      insights.push('Your productivity is moderate. Consider reducing time on distracting sites.');
    } else if (stats.score < 40) {
      insights.push('Most of your time is spent on distracting websites. Try to focus on productive tasks.');
    }
  }

  return insights;
}

function formatInsightTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return `${seconds}s`;
}
