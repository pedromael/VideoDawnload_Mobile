import { Pressable, StyleSheet, Text, View } from 'react-native';
import { extractDomain } from '../utils/address';

const typeConfig = {
  page: { icon: '🌐', label: 'Página' },
  search: { icon: '🔍', label: 'Busca' },
  video: { icon: '🎬', label: 'Vídeo' },
  download: { icon: '⬇', label: 'Download' },
};

export default function HistoryItem({ item, onPress, onToggleFavorite, onDelete }) {
  const config = typeConfig[item.type] || typeConfig.page;

  return (
    <Pressable style={styles.container} onPress={() => onPress?.(item)}>
      <View style={styles.iconWrap}>
        <Text style={styles.icon}>{config.icon}</Text>
      </View>
      <View style={styles.info}>
        <Text numberOfLines={1} style={styles.title}>
          {item.title || 'Sem título'}
        </Text>
        <Text numberOfLines={1} style={styles.url}>
          {extractDomain(item.url)}
        </Text>
        <Text style={styles.time}>
          {new Date(item.timestamp).toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>
      <View style={styles.actions}>
        <Pressable style={styles.actionBtn} onPress={() => onToggleFavorite?.(item.id)}>
          <Text style={styles.actionText}>{item.favorite ? '⭐' : '☆'}</Text>
        </Pressable>
        <Pressable style={styles.actionBtn} onPress={() => onDelete?.(item.id)}>
          <Text style={styles.deleteText}>✕</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1b1f27',
    borderRadius: 10,
    padding: 10,
    marginHorizontal: 10,
    marginVertical: 3,
    gap: 10,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#2a2f38',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 16,
  },
  info: {
    flex: 1,
  },
  title: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
  },
  url: {
    color: '#8b8f98',
    fontSize: 11,
    marginBottom: 2,
  },
  time: {
    color: '#5f6368',
    fontSize: 10,
  },
  actions: {
    flexDirection: 'row',
    gap: 4,
  },
  actionBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#2a2f38',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontSize: 12,
  },
  deleteText: {
    color: '#8b8f98',
    fontSize: 10,
  },
});
