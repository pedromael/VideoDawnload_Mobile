import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../core/constants';

const save = async (key, data) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Storage save error [${key}]:`, error);
  }
};

const load = async (key, defaultValue = null) => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch (error) {
    console.error(`Storage load error [${key}]:`, error);
    return defaultValue;
  }
};

const remove = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error(`Storage remove error [${key}]:`, error);
  }
};

export const storageService = {
  tabs: {
    save: (tabs) => save(STORAGE_KEYS.TABS, tabs),
    load: () => load(STORAGE_KEYS.TABS, []),
  },
  downloads: {
    save: (downloads) => save(STORAGE_KEYS.DOWNLOADS, downloads),
    load: () => load(STORAGE_KEYS.DOWNLOADS, []),
  },
  history: {
    save: (history) => save(STORAGE_KEYS.HISTORY, history),
    load: () => load(STORAGE_KEYS.HISTORY, []),
  },
  settings: {
    save: (settings) => save(STORAGE_KEYS.SETTINGS, settings),
    load: () => load(STORAGE_KEYS.SETTINGS, null),
  },
  bookmarks: {
    save: (bookmarks) => save(STORAGE_KEYS.BOOKMARKS, bookmarks),
    load: () => load(STORAGE_KEYS.BOOKMARKS, []),
  },
  library: {
    save: (library) => save(STORAGE_KEYS.LIBRARY, library),
    load: () => load(STORAGE_KEYS.LIBRARY, []),
  },
  clear: () => {
    Object.values(STORAGE_KEYS).forEach((key) => remove(key));
  },
};
