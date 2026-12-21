export const createTab = (url = 'https://www.google.com') => ({
  id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  url,
  sourceUrl: url,
  title: 'Nova aba',
  loading: false,
  canGoBack: false,
  canGoForward: false,
  videoLinks: [],
  detectedVideoUrl: null,
  scrollPosition: 0,
  createdAt: Date.now(),
});

export const createDownload = ({
  url,
  title = '',
  thumbnail = '',
  platform = '',
  format = '',
  resolution = '',
  quality = '',
  formatId = '',
  downloadUrl = '',
  size = 0,
}) => ({
  id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  url,
  title,
  thumbnail,
  platform,
  format,
  resolution,
  quality,
  formatId,
  downloadUrl,
  size,
  sizeText: '',
  status: 'pending',
  progress: 0,
  speed: '',
  timeRemaining: '',
  fileName: '',
  localUri: null,
  createdAt: new Date().toISOString(),
  mediaType: 'video',
});

export const createHistoryItem = ({
  type = 'page',
  url = '',
  title = '',
  metadata = null,
}) => ({
  id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  type,
  url,
  title,
  timestamp: new Date().toISOString(),
  metadata,
  favorite: false,
});

export const createBookmark = ({ url = '', title = '', favicon = '' }) => ({
  id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  url,
  title,
  favicon,
  createdAt: new Date().toISOString(),
});

export const defaultSettings = {
  downloadPath: 'VideoDownloader',
  defaultQuality: 'highest',
  defaultFormat: 'mp4',
  wifiOnly: false,
  maxSimultaneousDownloads: 3,
  language: 'pt-BR',
  theme: 'dark',
  autoCleanCache: false,
  autoCleanHistory: false,
  autoCleanHistoryDays: 30,
};
