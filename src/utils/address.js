export const isValidHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      !!url.hostname &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
};

export const isLikelyUrl = (value) => {
  if (!value || /\s/.test(value)) return false;
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  return isValidHttpUrl(candidate);
};

export const normalizeAddress = (raw) => {
  const value = String(raw || '').trim();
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
