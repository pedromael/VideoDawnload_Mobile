import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTabs } from '../providers/TabsProvider';
import { useDownloads } from '../providers/DownloadsProvider';
import { useHistory } from '../providers/HistoryProvider';
import { useBookmarks } from '../providers/BookmarkProvider';
import { useSettings } from '../providers/SettingsProvider';
import { injectedJavaScript } from '../browser/injectedScript';
import { fetchVideoInfo } from '../services/apiService';
import { normalizeAddress } from '../utils/address';
import { HISTORY_TYPES } from '../core/constants';
import BrowserToolbar from '../components/BrowserToolbar';
import TabManager from '../components/TabManager';
import FloatingDownloadButton from '../components/FloatingDownloadButton';
import DownloadOptionsSheet from '../components/DownloadOptionsSheet';

function BrowserTab({ tab, isActive, onRef, onMessage, onNavigationStateChange, onError }) {
  const source = useMemo(() => ({ uri: tab.sourceUrl || tab.url }), [tab.sourceUrl, tab.url]);
  const setRef = useCallback((ref) => onRef(tab.id, ref), [onRef, tab.id]);

  return (
    <View
      pointerEvents={isActive ? 'auto' : 'none'}
      style={[styles.webviewLayer, isActive ? styles.webviewActive : styles.webviewInactive]}
    >
      <WebView
        ref={setRef}
        source={source}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback
        injectedJavaScript={injectedJavaScript}
        onMessage={(event) => onMessage(event, tab)}
        onNavigationStateChange={(nav) => onNavigationStateChange(nav, tab)}
        onError={() => onError(tab)}
      />
    </View>
  );
}

export default function BrowserScreen() {
  const {
    tabs,
    activeTab,
    activeTabId,
    closedTabs,
    showTabManager,
    addTab,
    closeTab,
    restoreLastTab,
    switchTab,
    updateTab,
    setShowTabManager,
  } = useTabs();
  const { addDownload } = useDownloads();
  const { addItem } = useHistory();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { settings } = useSettings();

  const webViewRefs = useRef({});
  const [address, setAddress] = useState('');
  const [showOptions, setShowOptions] = useState(false);
  const [isPreparingOptions, setIsPreparingOptions] = useState(false);
  const [videoInfo, setVideoInfo] = useState(null);
  const [options, setOptions] = useState([]);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  useEffect(() => {
    if (activeTab) {
      setAddress(activeTab.url || '');
      setCanGoBack(activeTab.canGoBack || false);
      setCanGoForward(activeTab.canGoForward || false);
    }
  }, [activeTab?.id, activeTab?.url]);

  const handleGo = useCallback(() => {
    const normalized = normalizeAddress(address);
    if (!normalized) {
      Alert.alert('URL inválida', 'Digite um endereço válido.');
      return;
    }
    setAddress(normalized);
    updateTab({
      url: normalized,
      sourceUrl: normalized,
      title: normalized,
      videoLinks: [],
      detectedVideoUrl: null,
      loading: true,
    });
    setShowOptions(false);
    setOptions([]);
    if (normalized.includes('google.com/search')) {
      addItem({ type: HISTORY_TYPES.SEARCH, url: normalized, title: address });
    } else {
      addItem({ type: HISTORY_TYPES.PAGE, url: normalized, title: address });
    }
  }, [address, updateTab, addItem]);

  const handleNavigationStateChange = useCallback(
    (nav, tab) => {
      updateTab({
        url: nav.url,
        title: nav.title || tab.title,
        canGoBack: nav.canGoBack,
        canGoForward: nav.canGoForward,
        loading: nav.loading,
      }, tab.id);
      if (tab.id === activeTabId) {
        setAddress(nav.url);
        setCanGoBack(nav.canGoBack);
        setCanGoForward(nav.canGoForward);
      }
    },
    [updateTab, activeTabId]
  );

  const handleWebViewMessage = useCallback(
    (event, tab) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);
        if (data?.type === 'title') {
          const title = typeof data.payload === 'string' ? data.payload : '';
          if (title) updateTab({ title }, tab.id);
          return;
        }
        if (data?.type !== 'videos' || !Array.isArray(data.payload)) return;
        const existing = tab.videoLinks || [];
        const map = new Map(existing.map((item) => [item.url, item]));
        data.payload.forEach((item) => {
          if (!item?.url) return;
          const previous = map.get(item.url) || {};
          map.set(item.url, { ...previous, ...item, url: item.url });
        });
        const merged = Array.from(map.values());
        updateTab({
          videoLinks: merged,
          detectedVideoUrl: merged[merged.length - 1]?.url || tab.detectedVideoUrl,
        }, tab.id);
        const lastVideo = data.payload[data.payload.length - 1];
        if (lastVideo?.url) {
          addItem({
            type: HISTORY_TYPES.VIDEO,
            url: lastVideo.url,
            title: `Vídeo detectado: ${tab.title || ''}`,
          });
        }
      } catch {
        // ignore
      }
    },
    [updateTab, addItem]
  );

  const handleBack = useCallback(() => {
    webViewRefs.current[activeTabId]?.goBack();
  }, [activeTabId]);

  const handleForward = useCallback(() => {
    webViewRefs.current[activeTabId]?.goForward();
  }, [activeTabId]);

  const handleReload = useCallback(() => {
    webViewRefs.current[activeTabId]?.reload();
  }, [activeTabId]);

  const setWebViewRef = useCallback((tabId, ref) => {
    if (ref) {
      webViewRefs.current[tabId] = ref;
    } else {
      delete webViewRefs.current[tabId];
    }
  }, []);

  const handleBookmarkToggle = useCallback(() => {
    if (!activeTab) return;
    toggleBookmark({
      url: activeTab.url,
      title: activeTab.title,
    });
  }, [activeTab, toggleBookmark]);

  const handleFloatingPress = useCallback(async () => {
    if (!activeTab?.detectedVideoUrl) return;
    const willShow = !showOptions;
    setShowOptions(willShow);
    if (willShow) {
      setIsPreparingOptions(true);
      setOptions([]);
      try {
        const info = await fetchVideoInfo(activeTab.detectedVideoUrl);
        setVideoInfo(info);
        const displayOptions = info.formats
          .filter(
            (format) =>
              format.vcodec &&
              format.vcodec !== 'none' &&
              format.acodec &&
              format.acodec !== 'none'
          )
          .sort((a, b) => (b.height || 0) - (a.height || 0));
        setOptions(displayOptions);
      } catch (error) {
        Alert.alert('Erro', 'Não foi possível analisar este vídeo: ' + error.message);
        setShowOptions(false);
      } finally {
        setIsPreparingOptions(false);
      }
    }
  }, [activeTab?.detectedVideoUrl, showOptions]);

  const handleSelectOption = useCallback(
    async (format) => {
      setShowOptions(false);
      if (!videoInfo) return;
      try {
        const download = await addDownload(
          { ...videoInfo, url: activeTab?.detectedVideoUrl },
          format
        );
        addItem({
          type: HISTORY_TYPES.DOWNLOAD,
          url: download.url,
          title: `Download: ${videoInfo.title}`,
          metadata: { format: format.ext, quality: format.formatNote },
        });
      } catch (error) {
        Alert.alert('Erro', 'Falha ao iniciar download: ' + error.message);
      }
    },
    [videoInfo, activeTab?.detectedVideoUrl, addDownload, addItem]
  );

  const handleWebViewError = useCallback(
    (tab) => {
      updateTab({ loading: false }, tab.id);
      if (tab.id === activeTabId) {
        Alert.alert(
          'Página indisponível',
          'Não foi possível abrir esta página. Verifique o endereço e a conexão.'
        );
      }
    },
    [updateTab, activeTabId]
  );

  if (!activeTab) {
    return (
      <View style={styles.container}>
        <BrowserToolbar
          address={address}
          setAddress={setAddress}
          onGo={handleGo}
          onToggleTabs={() => setShowTabManager(!showTabManager)}
          showTabs={showTabManager}
        />
        <View style={styles.browserRow}>
          <View style={styles.webviewWrap} />
          <TabManager
            show={showTabManager}
            tabs={tabs}
            activeTabId={activeTabId}
            onAddTab={addTab}
            onSwitchTab={switchTab}
            onCloseTab={closeTab}
            onRestoreLast={restoreLastTab}
            canRestore={closedTabs.length > 0}
          />
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <BrowserToolbar
        address={address}
        setAddress={setAddress}
        onGo={handleGo}
        onBack={handleBack}
        onForward={handleForward}
        onReload={handleReload}
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        onToggleTabs={() => setShowTabManager(!showTabManager)}
        showTabs={showTabManager}
      />

      <View style={styles.browserRow}>
        <View style={styles.webviewWrap}>
          {tabs.map((tab) => (
            <BrowserTab
              key={tab.id}
              tab={tab}
              isActive={tab.id === activeTabId}
              onRef={setWebViewRef}
              onMessage={handleWebViewMessage}
              onNavigationStateChange={handleNavigationStateChange}
              onError={handleWebViewError}
            />
          ))}
        </View>
        <TabManager
          show={showTabManager}
          tabs={tabs}
          activeTabId={activeTabId}
          onAddTab={addTab}
          onSwitchTab={switchTab}
          onCloseTab={closeTab}
          onRestoreLast={restoreLastTab}
          canRestore={closedTabs.length > 0}
          onBookmark={handleBookmarkToggle}
          isBookmarked={isBookmarked(activeTab.url)}
        />
      </View>

      <FloatingDownloadButton
        visible={!!activeTab?.detectedVideoUrl}
        onPress={handleFloatingPress}
      />

      <DownloadOptionsSheet
        visible={showOptions}
        isPreparing={isPreparingOptions}
        videoInfo={videoInfo}
        options={options}
        onClose={() => setShowOptions(false)}
        onSelectOption={handleSelectOption}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f1115',
  },
  browserRow: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  webviewWrap: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#11151c',
  },
  webviewLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#11151c',
  },
  webviewActive: {
    zIndex: 1,
    opacity: 1,
  },
  webviewInactive: {
    zIndex: 0,
    opacity: 0,
  },
  webview: {
    flex: 1,
    backgroundColor: '#11151c',
  },
});
