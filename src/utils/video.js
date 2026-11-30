import { isValidHttpUrl } from './address';

export const formatBytes = (bytes) => {
  if (!bytes || Number.isNaN(bytes) || bytes <= 0) return 'Tamanho desconhecido';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 100 ? 0 : value >= 10 ? 1 : 2)} ${units[unit]}`;
};

export const detectQuality = (url, index) => {
  const lower = url.toLowerCase();
  const match = lower.match(/(\d{3,4})p/);
  if (match?.[1]) {
    return `${match[1]}p`;
  }
  if (lower.includes('.m3u8')) {
    return 'HLS Stream';
  }
  return `Opção ${index + 1}`;
};

export const detectQualityFromMeta = (entry, index) => {
  if (entry?.qualityHint) {
    return String(entry.qualityHint);
  }
  if (entry?.height && Number.isFinite(Number(entry.height))) {
    return `${Math.round(Number(entry.height))}p`;
  }
  return detectQuality(entry?.url || '', index);
};

export const isUnsupportedDownloadUrl = (url) => {
  if (!isValidHttpUrl(String(url || ''))) return true;
  const pathname = new URL(url).pathname.toLowerCase();
  return /\.(m3u8|mpd)$/.test(pathname);
};

export const getFileNameFromUrl = (url) => {
  try {
    const parsed = new URL(url);
    const lastPart = decodeURIComponent(parsed.pathname.split('/').pop() || '');
    const safeName = lastPart
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/^\.+/, '')
      .replace(/\.{2,}/g, '_')
      .slice(-120);
    return safeName || `download-${Date.now()}`;
  } catch {
    return `download-${Date.now()}`;
  }
};

export const formatDuration = (seconds) => {
  if (!seconds || seconds <= 0) return '';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
};

export const detectPlatform = (url) => {
  const lower = String(url || '').toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'YouTube';
  if (lower.includes('vimeo.com')) return 'Vimeo';
  if (lower.includes('dailymotion.com')) return 'Dailymotion';
  if (lower.includes('twitch.tv')) return 'Twitch';
  if (lower.includes('facebook.com') || lower.includes('fb.watch')) return 'Facebook';
  if (lower.includes('instagram.com')) return 'Instagram';
  if (lower.includes('tiktok.com')) return 'TikTok';
  if (lower.includes('twitter.com') || lower.includes('x.com')) return 'X';
  return 'Direct';
};

export const formatSpeed = (bytesPerSecond) => {
  if (!bytesPerSecond || bytesPerSecond <= 0) return '';
  return `${formatBytes(bytesPerSecond)}/s`;
};
