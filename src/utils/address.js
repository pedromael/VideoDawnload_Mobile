import { SEARCH_ENGINE } from '../core/constants';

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
  if (!isValidHttpUrl(candidate)) return false;

  const hostname = new URL(candidate).hostname.toLowerCase();
  if (hostname === 'localhost' || hostname.includes(':')) return true;
  if (!hostname.includes('.')) return false;

  return hostname
    .split('.')
    .every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label));
};

export const normalizeAddress = (raw) => {
  const value = String(raw || '').trim();
  if (!value) return null;
  if (isLikelyUrl(value)) {
    if (/^https?:\/\//i.test(value)) return value;
    return `https://${value}`;
  }
  return `${SEARCH_ENGINE}${encodeURIComponent(value)}`;
};

export const extractDomain = (url) => {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return url;
  }
};
