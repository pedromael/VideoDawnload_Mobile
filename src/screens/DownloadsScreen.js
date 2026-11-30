import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useDownloads } from '../providers/DownloadsProvider';
import DownloadItem from '../download/DownloadItem';
import EmptyState from '../components/EmptyState';

export default function DownloadsScreen() {
  const { downloads, removeDownload, retryDownload, clearCompleted } = useDownloads();
  const [filter, setFilter] = useState('all');

  const filteredDownloads = downloads.filter((d) => {
    if (filter === 'active') return d.status === 'downloading' || d.status === 'pending' || d.status === 'queued';
    if (filter === 'completed') return d.status === 'completed';
    if (filter === 'error') return d.status === 'error';
    return true;
  });

  const handlePress = useCallback((download) => {
    if (download.localUri) {
      Share.share({ url: download.localUri, message: download.title || download.localUri });
    }
  }, []);

  const handleCancel = useCallback((id) => {
    Alert.alert('Remover', 'Remover este download da lista?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeDownload(id);
          } catch (error) {
            Alert.alert('Erro', `Não foi possível cancelar o download: ${error.message}`);
          }
        },
      },
    ]);
  }, [removeDownload]);

  const handleRetry = useCallback((download) => {
    retryDownload(download);
  }, [retryDownload]);

  const filterTabs = [
    { key: 'all', label: 'Todos' },
    { key: 'active', label: 'Ativos' },
    { key: 'completed', label: 'Concluídos' },
    { key: 'error', label: 'Erro' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Downloads</Text>
        <Pressable onPress={clearCompleted}>
          <Text style={styles.clearBtn}>Limpar concluídos</Text>
        </Pressable>
      </View>

      <View style={styles.filters}>
        {filterTabs.map((tab) => (
          <Pressable
            key={tab.key}
            style={[styles.filterTab, filter === tab.key && styles.filterTabActive]}
            onPress={() => setFilter(tab.key)}
          >
            <Text style={[styles.filterText, filter === tab.key && styles.filterTextActive]}>
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredDownloads}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="⬇"
            title="Nenhum download"
            subtitle="Os downloads aparecerão aqui quando você baixar vídeos pelo navegador."
          />
        }
        renderItem={({ item }) => (
          <DownloadItem
            download={item}
            onPress={handlePress}
            onCancel={handleCancel}
            onRetry={handleRetry}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f1115',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 4,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  clearBtn: {
    color: '#8b8f98',
    fontSize: 12,
    fontWeight: '500',
  },
  filters: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterTab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#2a2f38',
  },
  filterTabActive: {
    backgroundColor: '#2f6bff',
  },
  filterText: {
    color: '#8b8f98',
    fontSize: 12,
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  list: {
    paddingBottom: 80,
    paddingTop: 4,
  },
});
