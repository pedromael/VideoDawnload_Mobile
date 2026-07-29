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
  const lower = String(url || '').toLowerCase();
  return (
    lower.startsWith('blob:') ||
    lower.startsWith('data:') ||
    lower.includes('.m3u8') ||
    lower.includes('.mpd')
  );
};

export const getFileNameFromUrl = (url) => {
  try {
    const parsed = new URL(url);
    const pathname = parsed.pathname || '';
    const lastPart = pathname.split('/').pop();
    if (lastPart && lastPart.includes('.')) {
      return lastPart;
    }
    return `video-${Date.now()}.mp4`;
  } catch {
    return `video-${Date.now()}.mp4`;
  }
};

export const getRemoteSize = async (url) => {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    const sizeHeader = response.headers.get('content-length');
    if (!sizeHeader) return null;
    const parsed = Number(sizeHeader);
    return Number.isNaN(parsed) ? null : parsed;
  } catch {
    try {
      const rangeResponse = await fetch(url, {
        method: 'GET',
        headers: { Range: 'bytes=0-0' },
      });
      const contentRange = rangeResponse.headers.get('content-range');
      if (!contentRange) return null;
      const total = Number((contentRange.split('/')[1] || '').trim());
      return Number.isNaN(total) ? null : total;
    } catch {
      return null;
    }
  }
};
