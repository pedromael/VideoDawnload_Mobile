import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function BottomNav({ appPage, runningDownloads, setAppPage }) {
  return (
    <View style={styles.bottomNav}>
      <Pressable
        style={[styles.bottomNavItem, appPage === 'browser' && styles.bottomNavItemActive]}
        onPress={() => setAppPage('browser')}
      >
        <Text style={styles.bottomNavText}>Navegador</Text>
      </Pressable>
      <Pressable
        style={[styles.bottomNavItem, appPage === 'downloads' && styles.bottomNavItemActive]}
        onPress={() => setAppPage('downloads')}
      >
        <Text style={styles.bottomNavText}>Downloads ({runningDownloads})</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 56,
    backgroundColor: '#1b1f27',
    borderTopWidth: 1,
    borderTopColor: '#2a2f38',
    flexDirection: 'row',
  },
  bottomNavItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomNavItemActive: {
    backgroundColor: '#2a2f38',
  },
  bottomNavText: {
    color: '#fff',
    fontWeight: '600',
  },
});
