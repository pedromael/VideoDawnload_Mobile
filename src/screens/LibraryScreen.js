import { useMemo, useState } from 'react';
import { FlatList, Image, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useDownloads } from '../providers/DownloadsProvider';
import { formatBytes, detectPlatform } from '../utils/video';
import EmptyState from '../components/EmptyState';

const sortOptions = [
  { key: 'date', label: 'Data' },
  { key: 'name', label: 'Nome' },
  { key: 'size', label: 'Tamanho' },
  { key: 'platform', label: 'Plataforma' },
];

function LibraryItem({ item }) {
  return (
    <View style={styles.item}>
      {item.thumbnail ? (
        <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
      ) : (
        <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
          <Text style={styles.thumbnailEmoji}>🎬</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text numberOfLines={2} style={styles.title}>
          {item.title || 'Sem título'}
        </Text>
        <Text style={styles.meta}>
          {item.platform || detectPlatform(item.url) || 'Desconhecido'}
          {item.quality ? ` • ${item.quality}` : ''}
        </Text>
        <Text style={styles.meta}>
          {item.sizeText || formatBytes(item.size) || ''}
          {item.createdAt
            ? ` • ${new Date(item.createdAt).toLocaleDateString('pt-BR')}`
            : ''}
        </Text>
      </View>
      <Pressable
        style={styles.shareBtn}
        onPress={() => {
          Share.share({
            url: item.localUri || item.url,
            message: item.title || item.localUri || item.url,
          });
        }}
      >
        <Text style={styles.shareIcon}>↗</Text>
      </Pressable>
    </View>
  );
}

export default function LibraryScreen() {
  const { downloads } = useDownloads();
  const [sortBy, setSortBy] = useState('date');

  const completedDownloads = useMemo(() => {
    const completed = downloads.filter((d) => d.status === 'completed');
    const sorted = [...completed];
    switch (sortBy) {
      case 'name':
        sorted.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        break;
      case 'size':
        sorted.sort((a, b) => (b.size || 0) - (a.size || 0));
        break;
      case 'platform':
        sorted.sort((a, b) =>
          (a.platform || '').localeCompare(b.platform || '')
        );
        break;
      default:
        sorted.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
    return sorted;
  }, [downloads, sortBy]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Biblioteca</Text>

      <View style={styles.sortRow}>
        <Text style={styles.sortLabel}>Ordenar por:</Text>
        <View style={styles.sortOptions}>
          {sortOptions.map((opt) => (
            <Pressable
              key={opt.key}
              style={[styles.sortBtn, sortBy === opt.key && styles.sortBtnActive]}
              onPress={() => setSortBy(opt.key)}
            >
              <Text style={[styles.sortBtnText, sortBy === opt.key && styles.sortBtnTextActive]}>
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={completedDownloads}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="📁"
            title="Nenhum arquivo baixado"
            subtitle="Vídeos concluídos aparecerão aqui organizados automaticamente."
          />
        }
        renderItem={({ item }) => <LibraryItem item={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f1115',
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 4,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  sortLabel: {
    color: '#8b8f98',
    fontSize: 12,
  },
  sortOptions: {
    flexDirection: 'row',
    gap: 4,
  },
  sortBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#2a2f38',
  },
  sortBtnActive: {
    backgroundColor: '#2f6bff',
  },
  sortBtnText: {
    color: '#8b8f98',
    fontSize: 11,
    fontWeight: '500',
  },
  sortBtnTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: 10,
    paddingBottom: 80,
    paddingTop: 4,
  },
  item: {
    flexDirection: 'row',
    backgroundColor: '#1b1f27',
    borderRadius: 12,
    padding: 10,
    marginVertical: 4,
    gap: 10,
    alignItems: 'center',
  },
  thumbnail: {
    width: 64,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#2a2f38',
  },
  thumbnailPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailEmoji: {
    fontSize: 20,
  },
  info: {
    flex: 1,
  },
  title: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  meta: {
    color: '#8b8f98',
    fontSize: 11,
  },
  shareBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#2a2f38',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareIcon: {
    color: '#93c5fd',
    fontSize: 16,
    fontWeight: '700',
  },
});
