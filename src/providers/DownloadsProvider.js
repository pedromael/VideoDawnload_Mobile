import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef, useState } from 'react';
import { createDownload } from '../models';
import { storageService } from '../services/storageService';
import { downloadManager } from '../download/downloadManager';
import { fetchDownloadLink } from '../services/apiService';

const DownloadsContext = createContext(null);

const initialState = {
  downloads: [],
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
        downloads: state.downloads.filter((d) => d.status !== 'completed'),
      };
    }
    default:
      return state;
  }
}

export function DownloadsProvider({ children }) {
  const [state, dispatch] = useReducer(downloadsReducer, initialState);
  const [hasLoaded, setHasLoaded] = useState(false);
  const pendingRequests = useRef(new Map());

  useEffect(() => {
    storageService.downloads.load().then((saved) => {
      const restored = (saved || []).map((download) =>
        ['downloading', 'pending', 'queued'].includes(download.status)
          ? {
              ...download,
              status: 'error',
              error: 'Download interrompido ao fechar a aplicação. Tente novamente.',
            }
          : download
      );
      dispatch({ type: 'RESTORE', payload: restored });
      setHasLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (hasLoaded) storageService.downloads.save(state.downloads);
  }, [hasLoaded, state.downloads]);

  useEffect(() => {
    downloadManager.setOnUpdate((download) => {
      dispatch({
        type: 'UPDATE_DOWNLOAD',
        payload: { id: download.id, updates: download },
      });
    });
    return () => downloadManager.setOnUpdate(null);
  }, []);

  const addDownload = useCallback(async (videoInfo, selectedFormat) => {
    const existing = state.downloads.find(
      (download) =>
        download.url === videoInfo.url &&
        download.formatId === selectedFormat.formatId &&
        download.status !== 'error'
    );
    if (existing) return existing;

    const requestKey = `${videoInfo.url}\u0000${selectedFormat.formatId}`;
    const pending = pendingRequests.current.get(requestKey);
    if (pending) return pending;

    const request = (async () => {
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
        try {
          downloadManager.startDownload(download);
        } catch (error) {
          dispatch({
            type: 'UPDATE_DOWNLOAD',
            payload: { id: download.id, updates: { status: 'error', error: error.message } },
          });
        }
        return download;
      } catch (error) {
        const download = createDownload({
          url: videoInfo.url,
          title: videoInfo.title,
          thumbnail: videoInfo.thumbnail,
          platform: videoInfo.platform,
          format: selectedFormat.ext,
          resolution: selectedFormat.resolution,
          quality: selectedFormat.formatNote || `${selectedFormat.height}p`,
          formatId: selectedFormat.formatId,
          size: selectedFormat.filesize || 0,
        });
        download.status = 'error';
        download.error = error.message;
        dispatch({ type: 'ADD_DOWNLOAD', payload: download });
        return download;
      }
    })();
    pendingRequests.current.set(requestKey, request);
    try {
      return await request;
    } finally {
      pendingRequests.current.delete(requestKey);
    }
  }, [state.downloads]);

  const retryDownload = useCallback(async (download) => {
    dispatch({
      type: 'UPDATE_DOWNLOAD',
      payload: {
        id: download.id,
        updates: { status: 'pending', progress: 0, error: null, librarySaveError: null },
      },
    });
    try {
      const linkResult = await fetchDownloadLink(download.url, download.formatId);
      const retry = {
        ...download,
        downloadUrl: linkResult.downloadUrl,
        status: 'pending',
        progress: 0,
        error: null,
        librarySaveError: null,
      };
      dispatch({
        type: 'UPDATE_DOWNLOAD',
        payload: { id: download.id, updates: retry },
      });
      downloadManager.startDownload(retry);
    } catch (error) {
      dispatch({
        type: 'UPDATE_DOWNLOAD',
        payload: {
          id: download.id,
          updates: { status: 'error', error: error.message },
        },
      });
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

  const removeDownload = useCallback(async (id) => {
    const download = state.downloads.find((item) => item.id === id);
    if (download) await downloadManager.removeDownload(download);
    else await downloadManager.cancelDownload(id);
    dispatch({ type: 'REMOVE_DOWNLOAD', payload: id });
  }, [state.downloads]);

  const clearCompleted = useCallback(() => {
    dispatch({ type: 'CLEAR_COMPLETED' });
  }, []);

  return (
    <DownloadsContext.Provider
      value={{
        downloads: state.downloads,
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
