import { FlatList, StyleSheet, Text, View } from 'react-native';

export default function DownloadsScreen({ downloads }) {
  return (
    <View style={styles.downloadsScreen}>
      <Text style={styles.downloadsTitle}>Downloads</Text>
      <FlatList
        data={downloads}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.downloadsListContent}
        ListEmptyComponent={<Text style={styles.emptyDownloads}>Nenhum download iniciado.</Text>}
        renderItem={({ item }) => (
          <View style={styles.downloadItem}>
            <Text numberOfLines={1} style={styles.downloadUrl}>{item.url}</Text>
            <View style={styles.downloadMetaRow}>
              <Text style={styles.downloadMeta}>{item.quality || 'Auto'}</Text>
              <Text style={styles.downloadMeta}>{item.sizeText || 'Tamanho desconhecido'}</Text>
              <Text style={styles.downloadMeta}>{item.status}</Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.max((item.progress || 0) * 100, item.status === 'Concluído' ? 100 : 2)}%` },
                ]}
              />
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  downloadsScreen: {
    flex: 1,
    backgroundColor: '#0f1115',
    paddingTop: 10,
  },
  downloadsTitle: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 18,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  downloadsListContent: {
    paddingHorizontal: 10,
    paddingBottom: 90,
    gap: 8,
  },
  emptyDownloads: {
    color: '#c8ced8',
    paddingHorizontal: 2,
    paddingVertical: 10,
  },
  downloadItem: {
    backgroundColor: '#1b1f27',
    borderRadius: 10,
    padding: 10,
    gap: 6,
  },
  downloadUrl: {
    color: '#fff',
    fontSize: 12,
  },
  downloadMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  downloadMeta: {
    color: '#c8ced8',
    fontSize: 11,
  },
  progressTrack: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#2d3442',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#60a5fa',
    borderRadius: 999,
  },
});
