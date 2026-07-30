import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { formatBytes, formatSpeed, getFileNameFromUrl } from '../utils/video';

class DownloadManager {
  constructor() {
    this.activeDownloads = new Map();
    this.queue = [];
    this.maxSimultaneous = 3;
    this.onUpdate = null;
  }

  setMaxSimultaneous(count) {
    this.maxSimultaneous = Math.max(1, count);
  }

  setOnUpdate(callback) {
    this.onUpdate = callback;
  }

  _notify(downloads) {
    if (this.onUpdate) {
      this.onUpdate(downloads);
    }
  }

  async startDownload(download, mediaType = 'video') {
    if (this.activeDownloads.size >= this.maxSimultaneous) {
      this.queue.push({ download, mediaType });
      return { ...download, status: 'queued' };
    }

    const fileName = getFileNameFromUrl(download.downloadUrl || download.url);
    const localUri = `${FileSystem.documentDirectory}${fileName}`;

    const updated = {
      ...download,
      fileName,
      localUri,
      status: 'downloading',
      progress: 0,
      speed: '',
      timeRemaining: '',
    };

    this.activeDownloads.set(download.id, updated);
    this._notify(this.getAllDownloads());

    try {
      const startTime = Date.now();
      let lastBytes = 0;

      const downloadResumable = FileSystem.createDownloadResumable(
        download.downloadUrl || download.url,
        localUri,
        {},
        (progressEvent) => {
          const { totalBytesWritten, totalBytesExpectedToWrite } = progressEvent;
          const elapsed = (Date.now() - startTime) / 1000;
          const bytesPerSecond = elapsed > 0 ? totalBytesWritten / elapsed : 0;
          const progress = totalBytesExpectedToWrite > 0
            ? totalBytesWritten / totalBytesExpectedToWrite
            : 0;
          const remaining = bytesPerSecond > 0
            ? (totalBytesExpectedToWrite - totalBytesWritten) / bytesPerSecond
            : 0;

          const entry = this.activeDownloads.get(download.id);
          if (entry) {
            Object.assign(entry, {
              progress,
              speed: formatSpeed(bytesPerSecond),
              size: totalBytesExpectedToWrite,
              sizeText: formatBytes(totalBytesExpectedToWrite),
              timeRemaining: remaining > 0
                ? `${Math.ceil(remaining)}s`
                : '',
            });
            this._notify(this.getAllDownloads());
          }
        }
      );

      const result = await downloadResumable.downloadAsync();
      if (!result?.uri) {
        throw new Error('Falha ao baixar');
      }

      const asset = await MediaLibrary.createAssetAsync(result.uri);
      await MediaLibrary.createAlbumAsync('VideoDownloader', asset, false).catch(() => {});

      const completed = this.activeDownloads.get(download.id);
      if (completed) {
        completed.status = 'completed';
        completed.progress = 1;
        completed.localUri = result.uri;
        this.activeDownloads.set(download.id, completed);
      }
    } catch (error) {
      const failed = this.activeDownloads.get(download.id);
      if (failed) {
        failed.status = 'error';
        failed.error = error.message;
        this.activeDownloads.set(download.id, failed);
      }
    }

    this.activeDownloads.delete(download.id);
    this._processQueue();
    this._notify(this.getAllDownloads());
    return this.activeDownloads.get(download.id) || { ...updated, status: 'error' };
  }

  _processQueue() {
    while (this.activeDownloads.size < this.maxSimultaneous && this.queue.length > 0) {
      const next = this.queue.shift();
      if (next) {
        this.startDownload(next.download, next.mediaType);
      }
    }
  }

  cancelDownload(downloadId) {
    this.queue = this.queue.filter((q) => q.download.id !== downloadId);
    this.activeDownloads.delete(downloadId);
    this._notify(this.getAllDownloads());
  }

  getAllDownloads() {
    return Array.from(this.activeDownloads.values());
  }

  getActiveCount() {
    return this.activeDownloads.size;
  }

  getQueueLength() {
    return this.queue.length;
  }
}

export const downloadManager = new DownloadManager();
