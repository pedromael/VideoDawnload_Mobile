import React, { createContext, useContext, useReducer, useEffect, useCallback, useState } from 'react';
import { defaultSettings } from '../models';
import { storageService } from '../services/storageService';
import { downloadManager } from '../download/downloadManager';

const SettingsContext = createContext(null);

function settingsReducer(state, action) {
  switch (action.type) {
    case 'RESTORE': {
      return { ...state, ...action.payload };
    }
    case 'UPDATE': {
      return { ...state, ...action.payload };
    }
    case 'RESET': {
      return { ...defaultSettings };
    }
    default:
      return state;
  }
}

export function SettingsProvider({ children }) {
  const [settings, dispatch] = useReducer(settingsReducer, defaultSettings);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    storageService.settings.load().then((saved) => {
      if (saved) {
        dispatch({ type: 'RESTORE', payload: saved });
      }
      setHasLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (hasLoaded) storageService.settings.save(settings);
  }, [hasLoaded, settings]);

  useEffect(() => {
    downloadManager.setMaxSimultaneous(settings.maxSimultaneousDownloads);
  }, [settings.maxSimultaneousDownloads]);

  const updateSettings = useCallback((updates) => {
    dispatch({ type: 'UPDATE', payload: updates });
  }, []);

  const resetSettings = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
};
