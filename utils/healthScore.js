// utils/healthScore.js
// The health score describes the plant. The AI confidence only says how sure the answer is.

const toScore = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const score = Number(value);
  return Number.isFinite(score) ? Math.min(100, Math.max(0, score)) : null;
};

export const getHealthScore = (result) => {
  const score = toScore(result?.health_score) ?? toScore(result?.health_percentage);
  if (score !== null) return score;

  // Results saved before the health score existed only have a severity
  const severity = String(result?.severity || '').toLowerCase();
  if (severity.includes('severe') || severity.includes('high')) return 20;
  if (severity.includes('moderate') || severity.includes('medium')) return 45;
  if (severity.includes('mild') || severity.includes('low')) return 70;
  if (severity === 'none') return 95;
  return null;
};
