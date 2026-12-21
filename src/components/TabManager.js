import { useEffect, useRef } from 'react';
import { Animated, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { darkTheme } from '../core/theme';
import { extractDomain } from '../utils/address';

export default function TabManager({
  show,
  tabs,
  activeTabId,
  onAddTab,
  onSwitchTab,
  onCloseTab,
  onRestoreLast,
  canRestore,
  onBookmark,
  isBookmarked,
}) {
  const width = useRef(new Animated.Value(show ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(width, {
      toValue: show ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [show, width]);

  return (
    <Animated.View
      pointerEvents={show ? 'auto' : 'none'}
      accessibilityElementsHidden={!show}
      style={[
        styles.container,
        {
          width: width.interpolate({ inputRange: [0, 1], outputRange: [0, 160] }),
          opacity: width.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }),
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Abas {tabs.length}</Text>
        <View style={styles.headerActions}>
          {canRestore ? (
            <Pressable
              onPress={onRestoreLast}
              style={styles.actionBtn}
              accessibilityRole="button"
              accessibilityLabel="Restaurar aba fechada"
            >
              <Text style={styles.actionText}>↶</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={onBookmark}
            style={styles.actionBtn}
            accessibilityRole="button"
            accessibilityLabel={isBookmarked ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
            accessibilityState={{ selected: isBookmarked }}
          >
            <Text style={[styles.actionText, styles.bookmarkText]}>
              {isBookmarked ? '★' : '☆'}
            </Text>
          </Pressable>
          <Pressable
            onPress={onAddTab}
            style={styles.actionBtn}
            accessibilityRole="button"
            accessibilityLabel="Nova aba"
          >
            <Text style={styles.actionText}>+</Text>
          </Pressable>
        </View>
      </View>
      <FlatList
        data={tabs}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const title = item.title || extractDomain(item.url) || 'Nova aba';
          const icon = title.trim().charAt(0).toUpperCase() || '◉';
          const isActive = item.id === activeTabId;

          return (
            <View style={[styles.tab, isActive && styles.tabActive]}>
              <Pressable
                style={styles.tabMain}
                onPress={() => onSwitchTab(item.id)}
                accessibilityRole="button"
                accessibilityLabel={`Abrir aba ${title}`}
                accessibilityState={{ selected: isActive }}
              >
                <View style={[styles.pageIcon, isActive && styles.pageIconActive]}>
                  <Text style={[styles.pageIconText, isActive && styles.pageIconTextActive]}>
                    {icon}
                  </Text>
                </View>
                <Text numberOfLines={2} style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {title}
                </Text>
              </Pressable>
              <Pressable
                style={styles.closeBtn}
                onPress={() => onCloseTab(item.id)}
                disabled={tabs.length <= 1}
                accessibilityRole="button"
                accessibilityLabel={`Fechar aba ${title}`}
                accessibilityState={{ disabled: tabs.length <= 1 }}
              >
                <Text style={[styles.closeText, tabs.length <= 1 && styles.closeDisabled]}>
                  ×
                </Text>
              </Pressable>
            </View>
          );
        }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    zIndex: 5,
    elevation: 5,
    overflow: 'hidden',
    backgroundColor: '#151922',
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: darkTheme.border,
  },
  header: {
    minWidth: 160,
    height: 44,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: darkTheme.border,
  },
  title: {
    color: darkTheme.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionBtn: {
    width: 30,
    height: 30,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: darkTheme.text,
    fontSize: 21,
  },
  bookmarkText: {
    fontSize: 16,
  },
  list: {
    minWidth: 160,
    paddingVertical: 6,
  },
  tab: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 6,
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: '#242b38',
  },
  tabMain: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 8,
  },
  pageIcon: {
    width: 26,
    height: 26,
    borderRadius: 7,
    backgroundColor: '#2a2f38',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageIconActive: {
    backgroundColor: darkTheme.primary,
  },
  pageIconText: {
    color: darkTheme.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  pageIconTextActive: {
    color: darkTheme.text,
  },
  tabText: {
    flex: 1,
    color: darkTheme.textMuted,
    fontSize: 12,
    lineHeight: 16,
  },
  tabTextActive: {
    color: darkTheme.text,
    fontWeight: '600',
  },
  closeBtn: {
    width: 30,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: darkTheme.textMuted,
    fontSize: 19,
  },
  closeDisabled: {
    opacity: 0.35,
  },
});
