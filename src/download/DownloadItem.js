import { Image, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { detectPlatform } from '../utils/video';

const statusConfig = {
  pending: { label: 'Pendente', color: '#8b8f98' },
  queued: { label: 'Na fila', color: '#f59e0b' },
  downloading: { label: 'Baixando', color: '#60a5fa' },
  paused: { label: 'Pausado', color: '#f59e0b' },
  completed: { label: 'Concluído', color: '#22c55e' },
  error: { label: 'Erro', color: '#ef4444' },
};

export default function DownloadItem({ download, onPress, onCancel, onRetry }) {
  const status = statusConfig[download.status] || statusConfig.pending;
  const progress = Math.min(Math.max((download.progress || 0), 0), 1);

  return (
    <View style={styles.container}>
      <Pressable style={styles.mainRow} onPress={() => onPress?.(download)}>
        {download.thumbnail ? (
          <Image source={{ uri: download.thumbnail }} style={styles.thumbnail} />
        ) : (
          <View style={[styles.thumbnailPlaceholder, { backgroundColor: '#2a2f38' }]}>
            <Text style={styles.thumbnailEmoji}>🎬</Text>
          </View>
        )}
        <View style={styles.info}>
          <Text numberOfLines={2} style={styles.title}>
            {download.title || 'Sem título'}
          </Text>
          <Text style={styles.meta}>
            {download.platform || detectPlatform(download.url)}
            {download.quality ? ` • ${download.quality}` : ''}
            {download.resolution && download.resolution !== 'N/A' ? ` • ${download.resolution}` : ''}
          </Text>
          <View style={styles.statusRow}>
            <View style={[styles.statusBadge, { backgroundColor: status.color + '22' }]}>
              <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
            </View>
            {download.sizeText && download.sizeText !== 'Tamanho desconhecido' ? (
              <Text style={styles.size}>{download.sizeText}</Text>
            ) : null}
          </View>
        </View>
      </Pressable>

      {download.status === 'downloading' || download.status === 'pending' || download.status === 'queued' ? (
        <View style={styles.progressSection}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          <View style={styles.progressInfo}>
            <Text style={styles.progressPercent}>{Math.round(progress * 100)}%</Text>
            {download.speed ? (
              <Text style={styles.progressSpeed}>{download.speed}</Text>
            ) : null}
          </View>
        </View>
      ) : null}

      {download.status === 'downloading' ? (
        <View style={styles.actions}>
          <Pressable style={styles.actionBtn} onPress={() => onCancel?.(download.id)}>
            <Text style={styles.actionBtnText}>Cancelar</Text>
          </Pressable>
        </View>
      ) : null}

      {download.status === 'error' ? (
        <View style={styles.actions}>
          <Pressable style={[styles.actionBtn, styles.retryBtn]} onPress={() => onRetry?.(download)}>
            <Text style={styles.retryBtnText}>Tentar novamente</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={() => onCancel?.(download.id)}>
            <Text style={styles.actionBtnText}>Remover</Text>
          </Pressable>
        </View>
      ) : null}

      {download.status === 'completed' ? (
        <View style={styles.actions}>
          <Pressable
            style={styles.actionBtn}
            onPress={() => {
              Share.share({
                url: download.localUri || download.url,
                message: download.title || download.localUri || download.url,
              });
            }}
          >
            <Text style={styles.actionBtnText}>Compartilhar</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={() => onCancel?.(download.id)}>
            <Text style={styles.actionBtnText}>Excluir</Text>
          </Pressable>
        </View>
      ) : null}
      {download.librarySaveError ? (
        <Text style={styles.warning}>
          Problema ao guardar na biblioteca de multimédia: {download.librarySaveError}
        </Text>
      ) : null}
      {download.status === 'error' && download.error ? (
        <Text style={styles.error}>{download.error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1b1f27',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 10,
    marginVertical: 4,
  },
  mainRow: {
    flexDirection: 'row',
    gap: 10,
  },
  thumbnail: {
    width: 72,
    height: 54,
    borderRadius: 8,
    backgroundColor: '#2a2f38',
  },
  thumbnailPlaceholder: {
    width: 72,
    height: 54,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailEmoji: {
    fontSize: 24,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
    lineHeight: 18,
  },
  meta: {
    color: '#8b8f98',
    fontSize: 11,
    marginBottom: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  size: {
    color: '#8b8f98',
    fontSize: 10,
  },
  progressSection: {
    marginTop: 8,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2d3442',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#60a5fa',
    borderRadius: 2,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  progressPercent: {
    color: '#60a5fa',
    fontSize: 11,
    fontWeight: '600',
  },
  progressSpeed: {
    color: '#8b8f98',
    fontSize: 11,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    justifyContent: 'flex-end',
  },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#2a2f38',
  },
  actionBtnText: {
    color: '#8b8f98',
    fontSize: 12,
    fontWeight: '500',
  },
  retryBtn: {
    backgroundColor: '#2f6bff',
  },
  retryBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  warning: {
    color: '#f59e0b',
    fontSize: 11,
    marginTop: 6,
  },
  error: {
    color: '#ef4444',
    fontSize: 11,
    marginTop: 6,
  },
});
