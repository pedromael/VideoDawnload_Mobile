import { Pressable, StyleSheet, Text, View } from 'react-native';

const tabs = [
  { key: 'browser', label: 'Navegador', icon: '🌐' },
  { key: 'downloads', label: 'Downloads', icon: '⬇' },
  { key: 'history', label: 'Histórico', icon: '📋' },
  { key: 'library', label: 'Biblioteca', icon: '📁' },
  { key: 'settings', label: 'Ajustes', icon: '⚙' },
];

export default function BottomNav({ appPage, setAppPage, runningDownloads }) {
  return (
    <View style={styles.bottomNav}>
      {tabs.map((tab) => (
        <Pressable
          key={tab.key}
          style={[styles.item, appPage === tab.key && styles.itemActive]}
          onPress={() => setAppPage(tab.key)}
        >
          <Text style={styles.icon}>
            {tab.key === 'downloads' && runningDownloads > 0
              ? '🔽'
              : tab.icon}
          </Text>
          <Text style={[styles.label, appPage === tab.key && styles.labelActive]}>
            {tab.key === 'downloads' && runningDownloads > 0
              ? `${tab.label} (${runningDownloads})`
              : tab.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    height: 64,
    backgroundColor: '#1b1f27',
    borderTopWidth: 1,
    borderTopColor: '#2a2f38',
    flexDirection: 'row',
    paddingBottom: 4,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  itemActive: {
    borderTopWidth: 2,
    borderTopColor: '#2f6bff',
  },
  icon: {
    fontSize: 18,
    marginBottom: 2,
  },
  label: {
    color: '#8b8f98',
    fontSize: 10,
    fontWeight: '500',
  },
  labelActive: {
    color: '#60a5fa',
    fontWeight: '600',
  },
});
