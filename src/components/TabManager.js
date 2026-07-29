import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

export default function TabManager({
  show,
  browserTabs,
  activeTabId,
  onAddTab,
  onSwitchTab,
  onCloseTab,
}) {
  if (!show) return null;

  return (
    <View style={styles.tabsManager}>
      <View style={styles.tabsManagerHeader}>
        <Text style={styles.tabsManagerTitle}>Abas</Text>
        <Pressable onPress={onAddTab}>
          <Text style={styles.addTabText}>+ Nova</Text>
        </Pressable>
      </View>
      <FlatList
        data={browserTabs}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <View style={[styles.tabChip, item.id === activeTabId && styles.tabChipActive]}>
            <Pressable style={styles.tabChipMain} onPress={() => onSwitchTab(item)}>
              <Text numberOfLines={1} style={styles.tabChipText}>
                {item.title || `Aba ${index + 1}`}
              </Text>
            </Pressable>
            <Pressable
              style={styles.tabClose}
              onPress={() => onCloseTab(item.id)}
              disabled={browserTabs.length === 1}
            >
              <Text style={styles.tabCloseText}>✕</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tabsManager: {
    backgroundColor: '#151922',
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  tabsManagerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  tabsManagerTitle: {
    color: '#fff',
    fontWeight: '700',
  },
  addTabText: {
    color: '#93c5fd',
    fontWeight: '700',
  },
  tabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a2f38',
    borderRadius: 8,
    marginRight: 8,
    minWidth: 150,
  },
  tabChipActive: {
    borderWidth: 1,
    borderColor: '#60a5fa',
  },
  tabChipMain: {
    flex: 1,
    paddingVertical: 8,
    paddingLeft: 10,
    paddingRight: 6,
  },
  tabChipText: {
    color: '#fff',
    fontSize: 12,
  },
  tabClose: {
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  tabCloseText: {
    color: '#c8ced8',
    fontSize: 12,
  },
});
