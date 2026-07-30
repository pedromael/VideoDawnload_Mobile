import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

export default function TabManager({
  show,
  tabs,
  activeTabId,
  onAddTab,
  onSwitchTab,
  onCloseTab,
  onRestoreLast,
  canRestore,
}) {
  if (!show) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Abas ({tabs.length})</Text>
        <View style={styles.headerActions}>
          {canRestore ? (
            <Pressable onPress={onRestoreLast} style={styles.restoreBtn}>
              <Text style={styles.restoreText}>↩ Restaurar</Text>
            </Pressable>
          ) : null}
          <Pressable onPress={onAddTab} style={styles.addBtn}>
            <Text style={styles.addText}>+ Nova</Text>
          </Pressable>
        </View>
      </View>
      <FlatList
        data={tabs}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <View style={[styles.chip, item.id === activeTabId && styles.chipActive]}>
            <Pressable style={styles.chipMain} onPress={() => onSwitchTab(item.id)}>
              <Text numberOfLines={1} style={styles.chipText}>
                {item.title || `Aba ${index + 1}`}
              </Text>
            </Pressable>
            <Pressable
              style={styles.chipClose}
              onPress={() => onCloseTab(item.id)}
              disabled={tabs.length <= 1}
            >
              <Text style={[styles.chipCloseText, tabs.length <= 1 && styles.chipCloseDisabled]}>
                ✕
              </Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#151922',
    paddingBottom: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  title: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  restoreBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  restoreText: {
    color: '#93c5fd',
    fontSize: 12,
    fontWeight: '600',
  },
  addBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#2f6bff',
    borderRadius: 6,
  },
  addText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  list: {
    paddingHorizontal: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a2f38',
    borderRadius: 8,
    marginRight: 6,
    minWidth: 130,
    maxWidth: 180,
  },
  chipActive: {
    borderWidth: 1,
    borderColor: '#60a5fa',
  },
  chipMain: {
    flex: 1,
    paddingVertical: 6,
    paddingLeft: 8,
    paddingRight: 4,
  },
  chipText: {
    color: '#fff',
    fontSize: 11,
  },
  chipClose: {
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  chipCloseText: {
    color: '#c8ced8',
    fontSize: 10,
  },
  chipCloseDisabled: {
    opacity: 0.3,
  },
});
