import { Pressable, StyleSheet, Text, View } from 'react-native';
import { darkTheme } from '../core/theme';

const tabs = [
  { key: 'browser', label: 'Navegador', icon: '◎' },
  { key: 'downloads', label: 'Downloads', icon: '↓' },
  { key: 'history', label: 'Histórico', icon: '◷' },
  { key: 'library', label: 'Biblioteca', icon: '▣' },
  { key: 'settings', label: 'Ajustes', icon: '⚙︎' },
];

export default function BottomNav({ appPage, setAppPage, runningDownloads }) {
  return (
    <View style={styles.bottomNav}>
      {tabs.map((tab) => {
        const isSelected = appPage === tab.key;
        const hasRunningDownloads = tab.key === 'downloads' && runningDownloads > 0;
        const downloadCount = runningDownloads === 1
          ? '1 download ativo'
          : `${runningDownloads} downloads ativos`;

        return (
          <Pressable
            key={tab.key}
            style={styles.item}
            onPress={() => setAppPage(tab.key)}
            accessibilityRole="tab"
            accessibilityLabel={
              hasRunningDownloads ? `${tab.label}, ${downloadCount}` : tab.label
            }
            accessibilityHint={`Abre ${tab.label.toLowerCase()}`}
            accessibilityState={{ selected: isSelected }}
          >
            {isSelected ? <View style={styles.selectedIndicator} /> : null}
            <View style={styles.iconWrap}>
              <Text style={[styles.icon, isSelected && styles.iconActive]}>{tab.icon}</Text>
              {hasRunningDownloads ? (
                <View style={styles.badge} pointerEvents="none">
                  <Text style={styles.badgeText}>
                    {runningDownloads > 99 ? '99+' : runningDownloads}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text style={[styles.label, isSelected && styles.labelActive]} numberOfLines={1}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    height: 68,
    backgroundColor: darkTheme.surface,
    borderTopWidth: 1,
    borderTopColor: darkTheme.border,
    flexDirection: 'row',
    paddingBottom: 4,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingTop: 5,
    paddingBottom: 4,
  },
  selectedIndicator: {
    position: 'absolute',
    top: 0,
    width: 24,
    height: 2,
    borderRadius: 1,
    backgroundColor: darkTheme.primary,
  },
  iconWrap: {
    width: 28,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -9,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 3,
    borderRadius: 8,
    backgroundColor: darkTheme.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: darkTheme.text,
    fontSize: 9,
    fontWeight: '700',
  },
  icon: {
    color: darkTheme.textMuted,
    fontSize: 20,
  },
  iconActive: {
    color: darkTheme.primaryLight,
  },
  label: {
    color: darkTheme.textMuted,
    fontSize: 11,
    fontWeight: '500',
  },
  labelActive: {
    color: darkTheme.primaryLight,
    fontWeight: '600',
  },
});
