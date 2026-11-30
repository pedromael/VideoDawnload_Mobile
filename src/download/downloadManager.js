import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import { formatBytes, formatSpeed, getFileNameFromUrl, isUnsupportedDownloadUrl } from '../utils/video';

class DownloadManager {
  constructor() {
    this.activeDownloads = new Map();
    this.queue = [];
    this.maxSimultaneous = 3;
    this.onUpdate = null;
  }

  setMaxSimultaneous(count) {
    this.maxSimultaneous = Number.isFinite(count) ? Math.max(1, Math.floor(count)) : 1;
    this._processQueue();
  }

  setOnUpdate(callback) {
    this.onUpdate = callback;
  }

  _notify(download) {
    this.onUpdate?.(download);
  }

  startDownload(download) {
    const url = download.downloadUrl || download.url;
    if (isUnsupportedDownloadUrl(url)) {
      throw new Error('Este endereço não é um ficheiro HTTP(S) transferível diretamente.');
    }

    const existing = this.activeDownloads.get(download.id)?.download ||
      this.queue.find((item) => item.download.id === download.id)?.download;
    if (existing) return existing;

    const urlFileName = getFileNameFromUrl(url);
    const extension = String(download.format || '')
      .replace(/^\./, '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, 8)
      .toLowerCase();
    const fileName = /\.[a-z0-9]{1,8}$/i.test(urlFileName)
      ? urlFileName
      : extension
        ? `${urlFileName}.${extension}`
        : urlFileName;
    const localUri = `${FileSystem.documentDirectory}${download.id}-${fileName}`;
    const entry = {
      download: {
        ...download,
        fileName,
        localUri,
        status: 'pending',
        progress: 0,
        speed: '',
        timeRemaining: '',
      },
      task: null,
      cancelled: false,
    };

    if (this.activeDownloads.size >= this.maxSimultaneous) {
      entry.download.status = 'queued';
      this.queue.push(entry);
      this._notify(entry.download);
      return entry.download;
    }

    this._runDownload(entry);
    return entry.download;
  }

  async _runDownload(entry) {
    const { download } = entry;
    const url = download.downloadUrl || download.url;
    this.activeDownloads.set(download.id, entry);
    download.status = 'downloading';
    this._notify(download);

    try {
      if (!FileSystem.documentDirectory) {
        throw new Error('O armazenamento local não está disponível neste dispositivo.');
      }

      const startTime = Date.now();
      entry.task = FileSystem.createDownloadResumable(
        url,
        download.localUri,
        {},
        (progressEvent) => {
          if (entry.cancelled) return;
          const { totalBytesWritten, totalBytesExpectedToWrite } = progressEvent;
          const elapsed = (Date.now() - startTime) / 1000;
          const bytesPerSecond = elapsed > 0 ? totalBytesWritten / elapsed : 0;
          const expected = totalBytesExpectedToWrite > 0;
          const remaining = expected && bytesPerSecond > 0
            ? Math.max(0, totalBytesExpectedToWrite - totalBytesWritten) / bytesPerSecond
            : 0;

          Object.assign(download, {
            progress: expected
              ? Math.min(1, totalBytesWritten / totalBytesExpectedToWrite)
              : 0,
            speed: formatSpeed(bytesPerSecond),
            size: expected ? totalBytesExpectedToWrite : download.size,
            sizeText: expected ? formatBytes(totalBytesExpectedToWrite) : download.sizeText,
            timeRemaining: remaining > 0 ? `${Math.ceil(remaining)}s` : '',
          });
          this._notify(download);
        }
      );

      const result = await entry.task.downloadAsync();
      if (entry.cancelled) return;
      if (!result?.uri) {
        throw new Error('A transferência terminou sem produzir um ficheiro.');
      }

      download.localUri = result.uri;
      if (Platform.OS !== 'web') {
        try {
          let permission = await MediaLibrary.getPermissionsAsync(false, ['video']);
          if (!permission.granted && permission.canAskAgain) {
            permission = await MediaLibrary.requestPermissionsAsync(false, ['video']);
          }
          if (!permission.granted) {
            throw new Error('Sem permissão para guardar uma cópia na biblioteca de multimédia.');
          }
          const asset = await MediaLibrary.createAssetAsync(result.uri);
          download.mediaAssetId = asset.id;
          await MediaLibrary.createAlbumAsync('VideoDownloader', asset, false);
        } catch (error) {
          download.librarySaveError = error.message || 'Não foi possível guardar na biblioteca.';
        }
      }

      download.status = 'completed';
      download.progress = 1;
      this._notify(download);
    } catch (error) {
      if (!entry.cancelled) {
        download.status = 'error';
        download.error = error.message || 'Falha ao transferir o ficheiro.';
        this._notify(download);
      }
    } finally {
      this.activeDownloads.delete(download.id);
      this._processQueue();
    }
  }

  async cancelDownload(downloadId) {
    const queuedIndex = this.queue.findIndex((entry) => entry.download.id === downloadId);
    if (queuedIndex !== -1) {
      this.queue.splice(queuedIndex, 1);
      return true;
    }

    const entry = this.activeDownloads.get(downloadId);
    if (!entry) return false;
    entry.cancelled = true;
    try {
      await entry.task?.cancelAsync();
    } catch (error) {
      if (this.activeDownloads.get(downloadId) === entry) {
        entry.cancelled = false;
        throw error;
      }
    }

    this.activeDownloads.delete(downloadId);
    if (entry.download.localUri) {
      await FileSystem.deleteAsync(entry.download.localUri, { idempotent: true });
    }
    this._processQueue();
    return true;
  }

  async removeDownload(download) {
    await this.cancelDownload(download.id);
    if (download.mediaAssetId && Platform.OS !== 'web') {
      const deleted = await MediaLibrary.deleteAssetsAsync([download.mediaAssetId]);
      if (!deleted) {
        throw new Error('A biblioteca de multimédia não confirmou a exclusão do ficheiro.');
      }
    }
    if (
      download.localUri &&
      FileSystem.documentDirectory &&
      download.localUri.startsWith(FileSystem.documentDirectory)
    ) {
      await FileSystem.deleteAsync(download.localUri, { idempotent: true });
    }
  }

  _processQueue() {
    while (this.activeDownloads.size < this.maxSimultaneous && this.queue.length > 0) {
      const next = this.queue.shift();
      if (next) this._runDownload(next);
    }
  }

  getAllDownloads() {
    return [
      ...Array.from(this.activeDownloads.values(), (entry) => entry.download),
      ...this.queue.map((entry) => entry.download),
    ];
  }

  getActiveCount() {
    return this.activeDownloads.size;
  }

  getQueueLength() {
    return this.queue.length;
  }
}

export const downloadManager = new DownloadManager();
