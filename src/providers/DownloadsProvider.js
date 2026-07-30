import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { createDownload } from '../models';
import { storageService } from '../services/storageService';
import { downloadManager } from '../download/downloadManager';
import { fetchDownloadLink } from '../services/apiService';

const DownloadsContext = createContext(null);

const initialState = {
  downloads: [],
  activeCount: 0,
};

function downloadsReducer(state, action) {
  switch (action.type) {
    case 'RESTORE': {
      return { ...state, downloads: action.payload };
    }
    case 'ADD_DOWNLOAD': {
      return { ...state, downloads: [action.payload, ...state.downloads] };
    }
    case 'UPDATE_DOWNLOAD': {
      const { id, updates } = action.payload;
      return {
        ...state,
        downloads: state.downloads.map((d) =>
          d.id === id ? { ...d, ...updates } : d
        ),
      };
    }
    case 'REMOVE_DOWNLOAD': {
      return {
        ...state,
        downloads: state.downloads.filter((d) => d.id !== action.payload),
      };
    }
    case 'CLEAR_COMPLETED': {
      return {
        ...state,
        downloads: state.downloads.filter(
          (d) => d.status !== 'completed' && d.status !== 'error'
        ),
      };
    }
    default:
      return state;
  }
}

export function DownloadsProvider({ children }) {
  const [state, dispatch] = useReducer(downloadsReducer, initialState);

  useEffect(() => {
    storageService.downloads.load().then((saved) => {
      if (saved?.length > 0) {
        dispatch({ type: 'RESTORE', payload: saved });
      }
    });
  }, []);

  useEffect(() => {
    if (state.downloads.length > 0) {
      storageService.downloads.save(state.downloads);
    }
  }, [state.downloads]);

  const addDownload = useCallback(async (videoInfo, selectedFormat) => {
    try {
      const linkResult = await fetchDownloadLink(videoInfo.url, selectedFormat.formatId);
      const download = createDownload({
        url: videoInfo.url,
        title: videoInfo.title,
        thumbnail: videoInfo.thumbnail,
        platform: videoInfo.platform,
        format: selectedFormat.ext,
        resolution: selectedFormat.resolution,
        quality: selectedFormat.formatNote || `${selectedFormat.height}p`,
        formatId: selectedFormat.formatId,
        downloadUrl: linkResult.downloadUrl,
        size: selectedFormat.filesize || 0,
      });
      dispatch({ type: 'ADD_DOWNLOAD', payload: download });
      downloadManager.startDownload(download);
      return download;
    } catch (error) {
      const download = createDownload({
        url: videoInfo.url,
        title: videoInfo.title,
        thumbnail: videoInfo.thumbnail,
        platform: videoInfo.platform,
      });
      download.status = 'error';
      download.error = error.message;
      dispatch({ type: 'ADD_DOWNLOAD', payload: download });
      return download;
    }
  }, []);

  const addExternalDownload = useCallback((downloadData) => {
    const download = createDownload(downloadData);
    dispatch({ type: 'ADD_DOWNLOAD', payload: download });
    return download;
  }, []);

  const updateDownload = useCallback((id, updates) => {
    dispatch({ type: 'UPDATE_DOWNLOAD', payload: { id, updates } });
  }, []);

  const removeDownload = useCallback((id) => {
    downloadManager.cancelDownload(id);
    dispatch({ type: 'REMOVE_DOWNLOAD', payload: id });
  }, []);

  const clearCompleted = useCallback(() => {
    dispatch({ type: 'CLEAR_COMPLETED' });
  }, []);

  return (
    <DownloadsContext.Provider
      value={{
        downloads: state.downloads,
        activeCount: state.activeCount,
        addDownload,
        addExternalDownload,
        updateDownload,
        removeDownload,
        clearCompleted,
      }}
    >
      {children}
    </DownloadsContext.Provider>
  );
}

export const useDownloads = () => {
  const ctx = useContext(DownloadsContext);
  if (!ctx) throw new Error('useDownloads must be used within DownloadsProvider');
  return ctx;
};
