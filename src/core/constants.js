export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:5000';
export const API_ENDPOINTS = {
  HEALTH: '/api/health',
  INFO: '/api/info',
  DOWNLOAD: '/api/download',
};
export const HOME_PAGE = 'https://www.google.com';
export const SEARCH_ENGINE = 'https://www.google.com/search?q=';
export const DEFAULT_TAB_URL = 'https://www.google.com';
export const MAX_HISTORY_ITEMS = 500;
export const MAX_SIMULTANEOUS_DOWNLOADS = 3;
export const AUTO_CLEAN_HISTORY_DAYS = 30;
export const DOWNLOAD_STATUS = {
  PENDING: 'pending',
  DOWNLOADING: 'downloading',
  PAUSED: 'paused',
  COMPLETED: 'completed',
  ERROR: 'error',
  QUEUED: 'queued',
};
export const HISTORY_TYPES = {
  PAGE: 'page',
  SEARCH: 'search',
  VIDEO: 'video',
  DOWNLOAD: 'download',
};
export const MEDIA_TYPES = {
  VIDEO: 'video',
  AUDIO: 'audio',
  PLAYLIST: 'playlist',
  UNKNOWN: 'unknown',
};
export const STORAGE_KEYS = {
  TABS: '@tabs',
  DOWNLOADS: '@downloads',
  HISTORY: '@history',
  SETTINGS: '@settings',
  BOOKMARKS: '@bookmarks',
  LIBRARY: '@library',
};
