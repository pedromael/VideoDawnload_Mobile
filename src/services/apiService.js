import { apiClient } from '../api/client';
import { formatBytes, detectPlatform, formatDuration } from '../utils/video';
import { isValidHttpUrl } from '../utils/address';

export const checkApiHealth = async () => {
  try {
    const result = await apiClient.health();
    return result.status === 'online';
  } catch {
    return false;
  }
};

export const fetchVideoInfo = async (url) => {
  if (!isValidHttpUrl(url)) {
    throw new Error('O endereço do vídeo tem de ser uma URL HTTP ou HTTPS válida.');
  }
  const data = await apiClient.getInfo(url);
  if (!data.success) {
    throw new Error(data.error || 'Falha ao obter informações do vídeo');
  }
  const formats = (data.formats || []).map((f) => ({
    formatId: f.format_id,
    ext: f.ext,
    formatNote: f.format_note,
    filesize: f.filesize,
    filesizeText: formatBytes(f.filesize),
    vcodec: f.vcodec,
    acodec: f.acodec,
    width: f.width,
    height: f.height,
    resolution: f.width && f.height ? `${f.width}x${f.height}` : 'N/A',
    fps: f.fps,
    tbr: f.tbr,
  }));
  return {
    title: data.title || 'Sem título',
    duration: data.duration,
    durationText: formatDuration(data.duration),
    thumbnail: data.thumbnail || '',
    uploader: data.uploader || '',
    channel: data.channel || '',
    resolution: data.resolution || '',
    platform: detectPlatform(url),
    formats,
    videoFormats: formats.filter((f) => f.vcodec && f.vcodec !== 'none'),
    audioFormats: formats.filter(
      (f) => f.acodec && f.acodec !== 'none' && (!f.vcodec || f.vcodec === 'none')
    ),
  };
};

export const fetchDownloadLink = async (url, formatId) => {
  if (!isValidHttpUrl(url)) {
    throw new Error('O endereço do vídeo tem de ser uma URL HTTP ou HTTPS válida.');
  }
  if (formatId === undefined || formatId === null || formatId === '') {
    throw new Error('O formato de download selecionado é inválido.');
  }
  const data = await apiClient.getDownload(url, formatId);
  if (!data.success) {
    throw new Error(data.error || 'Falha ao obter link de download');
  }
  if (!isValidHttpUrl(data.download_url)) {
    throw new Error('A API não devolveu um link de download HTTP ou HTTPS válido.');
  }
  return {
    downloadUrl: data.download_url,
    formatId: data.format_id,
    expires: data.expires,
  };
};
