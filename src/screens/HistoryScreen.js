import { useCallback } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useHistory } from '../providers/HistoryProvider';
import HistoryItem from '../history/HistoryItem';
import EmptyState from '../components/EmptyState';
import { useTabs } from '../providers/TabsProvider';
import { isValidHttpUrl } from '../utils/address';

const filterOptions = [
  { key: 'all', label: 'Tudo' },
  { key: 'page', label: 'Páginas' },
  { key: 'search', label: 'Buscas' },
  { key: 'video', label: 'Vídeos' },
  { key: 'download', label: 'Downloads' },
];

export default function HistoryScreen() {
  const {
    filteredItems,
    searchQuery,
    filterType,
    setSearch,
    setFilter,
    removeItem,
    clearAll,
    toggleFavorite,
  } = useHistory();
  const { tabs, activeTab, updateTab, addTab, switchTab, setShowTabManager } = useTabs();

  const openUrl = useCallback(
    (url, title) => {
      const existingTab = tabs.find((tab) => tab.url === url);
      if (existingTab) {
        switchTab(existingTab.id);
      } else if (activeTab) {
        updateTab(
          {
            url,
            sourceUrl: url,
            title: title || url,
            videoLinks: [],
            detectedVideoUrl: null,
            loading: true,
          },
          activeTab.id
        );
      } else {
        addTab(url);
      }
      setShowTabManager(false);
    },
    [tabs, activeTab, updateTab, addTab, switchTab, setShowTabManager]
  );

  const handlePress = useCallback(
    (item) => {
      if (item.type === 'video' || item.type === 'download') {
        const videoUrl = item.metadata?.url || item.url;
        if (!isValidHttpUrl(videoUrl)) {
          Alert.alert('Endereço inválido', 'Este item não pode ser aberto no navegador.');
          return;
        }
        openUrl(videoUrl, item.title);
        return;
      }

      if (!isValidHttpUrl(item.url)) {
        Alert.alert('Endereço inválido', 'Este item não pode ser aberto no navegador.');
        return;
      }
      openUrl(item.url, item.title);
    },
    [openUrl]
  );

  const handleDelete = useCallback(
    (id) => {
      removeItem(id);
    },
    [removeItem]
  );

  const handleClearAll = useCallback(() => {
    Alert.alert('Limpar histórico', 'Tem certeza que deseja limpar todo o histórico?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Limpar', style: 'destructive', onPress: clearAll },
    ]);
  }, [clearAll]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Histórico</Text>
        <Pressable onPress={handleClearAll}>
          <Text style={styles.clearBtn}>Limpar tudo</Text>
        </Pressable>
      </View>

      <TextInput
        value={searchQuery}
        onChangeText={setSearch}
        placeholder="Pesquisar no histórico..."
        placeholderTextColor="#8b8f98"
        style={styles.searchInput}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <View style={styles.filters}>
        {filterOptions.map((opt) => (
          <Pressable
            key={opt.key}
            style={[styles.filterTab, filterType === opt.key && styles.filterTabActive]}
            onPress={() => setFilter(opt.key)}
          >
            <Text style={[styles.filterText, filterType === opt.key && styles.filterTextActive]}>
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="📋"
            title="Histórico vazio"
            subtitle="Páginas visitadas, vídeos detectados e downloads serão registrados aqui."
          />
        }
        renderItem={({ item }) => (
          <HistoryItem
            item={item}
            onPress={handlePress}
            onToggleFavorite={toggleFavorite}
            onDelete={handleDelete}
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
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '500',
  },
  searchInput: {
    backgroundColor: '#2a2f38',
    borderRadius: 10,
    color: '#ffffff',
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 12,
    marginTop: 8,
  },
  filters: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexWrap: 'wrap',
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
