import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Platform,
  SafeAreaView,
  StatusBar as RNStatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { AppProvider } from './src/providers/AppProvider';
import BottomNav from './src/components/BottomNav';
import BrowserScreen from './src/screens/BrowserScreen';
import DownloadsScreen from './src/screens/DownloadsScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import LibraryScreen from './src/screens/LibraryScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { useDownloads } from './src/providers/DownloadsProvider';

function AppContent() {
  const [appPage, setAppPage] = useState('browser');
  const { downloads } = useDownloads();
  const runningDownloads = downloads.filter(
    (d) => d.status === 'downloading' || d.status === 'pending' || d.status === 'queued'
  ).length;

  const pages = {
    browser: BrowserScreen,
    downloads: DownloadsScreen,
    history: HistoryScreen,
    library: LibraryScreen,
    settings: SettingsScreen,
  };

  const PageComponent = pages[appPage] || BrowserScreen;

  return (
    <View style={styles.contentArea}>
      <View style={styles.pageWrap}>
        <PageComponent />
      </View>
      <BottomNav
        appPage={appPage}
        setAppPage={setAppPage}
        runningDownloads={runningDownloads}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <AppProvider>
        <AppContent />
      </AppProvider>
      <StatusBar style="light" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0f1115',
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight || 0 : 0,
  },
  contentArea: {
    flex: 1,
  },
  pageWrap: {
    flex: 1,
  },
});
