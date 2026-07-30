export const isLikelyUrl = (value) => {
  if (!value || value.includes(' ')) return false;
  if (/^https?:\/\//i.test(value)) return true;
  if (/^localhost(?::\d+)?(\/.*)?$/i.test(value)) return true;
  if (/^\d{1,3}(\.\d{1,3}){3}(?::\d+)?(\/.*)?$/.test(value)) return true;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(?::\d+)?(\/.*)?$/i.test(value)) return true;
  return false;
};

export const normalizeAddress = (raw) => {
  const value = raw.trim();
  if (!value) return null;
  if (isLikelyUrl(value)) {
    if (/^https?:\/\//i.test(value)) return value;
    return `https://${value}`;
  }
  return `https://www.google.com/search?q=${encodeURIComponent(value)}`;
};

export const extractDomain = (url) => {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return url;
  }
};
