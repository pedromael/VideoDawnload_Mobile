import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Linking,
  PanResponder,
  Platform,
  SafeAreaView,
  StatusBar as RNStatusBar,
  StyleSheet,
  View,
} from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import { WebView } from 'react-native-webview';
import BottomNav from './src/components/BottomNav';
import BrowserToolbar from './src/components/BrowserToolbar';
import DownloadOptionsSheet from './src/components/DownloadOptionsSheet';
import DownloadsScreen from './src/components/DownloadsScreen';
import FloatingDownloadButton from './src/components/FloatingDownloadButton';
import TabManager from './src/components/TabManager';
import { normalizeAddress } from './src/utils/address';
import { createTab } from './src/utils/tabs';
import {
  detectQualityFromMeta,
  formatBytes,
  getFileNameFromUrl,
  getRemoteSize,
  isUnsupportedDownloadUrl,
} from './src/utils/video';

export default function App() {
  const [appPage, setAppPage] = useState('browser');
  const [address, setAddress] = useState('https://example.com');
  const [browserTabs, setBrowserTabs] = useState([createTab()]);
  const [activeTabId, setActiveTabId] = useState(null);
  const [showTabManager, setShowTabManager] = useState(false);
  const [hasStoragePermission, setHasStoragePermission] = useState(false);
  const [downloads, setDownloads] = useState([]);
  const [runningDownloads, setRunningDownloads] = useState(0);
  const [showOptions, setShowOptions] = useState(false);
  const [downloadOptions, setDownloadOptions] = useState([]);
  const [isPreparingOptions, setIsPreparingOptions] = useState(false);

  const webViewRef = useRef(null);
  const floatingPosition = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const dragStart = useRef({ x: 0, y: 0 });

  useEffect(() => {
    setActiveTabId((prev) => prev || browserTabs[0]?.id || null);
  }, [browserTabs]);

  useEffect(() => {
    const requestPermission = async () => {
      await askForStoragePermission({ showBlockedAlert: true });
    };
    requestPermission();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeTab = browserTabs.find((tab) => tab.id === activeTabId) || browserTabs[0];
  const activeDetectedVideo = activeTab?.detectedVideoUrl || '';

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dx) > 12 || Math.abs(gestureState.dy) > 12,
      onPanResponderTerminationRequest: () => true,
      onShouldBlockNativeResponder: () => false,
      onPanResponderGrant: () => {
        floatingPosition.stopAnimation((value) => {
          dragStart.current = value;
        });
      },
      onPanResponderMove: (_, gestureState) => {
        floatingPosition.setValue({
          x: dragStart.current.x + gestureState.dx,
          y: dragStart.current.y + gestureState.dy,
        });
      },
    })
  ).current;

  const updateActiveTab = (updater) => {
    if (!activeTabId) return;
    setBrowserTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTabId) return tab;
        return typeof updater === 'function' ? updater(tab) : { ...tab, ...updater };
      })
    );
  };

  const injectedJavaScript = `
    (function() {
      const posted = new Set();

      function send(type, payload) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type, payload }));
      }

      function normalize(url) {
        try {
          return new URL(url, window.location.href).href;
        } catch {
          return null;
        }
      }

      function maybeVideoUrl(url) {
        if (!url) return false;
        const value = url.toLowerCase();
        if (value.startsWith('blob:') || value.startsWith('data:')) return true;
        return ['.mp4', '.m3u8', '.mov', '.webm', '.mkv', '.mpd'].some(ext => value.includes(ext));
      }

      function collectVideos() {
        const found = [];

        document.querySelectorAll('video').forEach((video) => {
          const base = video.currentSrc || video.src;
          if (base) {
            found.push({
              url: base,
              width: video.videoWidth || null,
              height: video.videoHeight || null,
              duration: video.duration || null,
            });
          }

          video.querySelectorAll('source').forEach((source) => {
            if (source.src) {
              const sizeAttr = source.getAttribute('size');
              const qualityAttr = source.getAttribute('label') || source.getAttribute('res');
              found.push({
                url: source.src,
                width: null,
                height: sizeAttr ? Number(sizeAttr) : null,
                duration: video.duration || null,
                qualityHint: qualityAttr || null,
              });
            }
          });
        });

        document.querySelectorAll('a, source').forEach((element) => {
          const src = element.href || element.src;
          if (src && maybeVideoUrl(src)) {
            found.push({
              url: src,
              width: null,
              height: null,
              duration: null,
            });
          }
        });

        const normalized = found
          .map((item) => {
            const normalizedUrl = normalize(item.url);
            if (!normalizedUrl) return null;
            return { ...item, url: normalizedUrl };
          })
          .filter(Boolean)
          .filter((item) => {
            if (posted.has(item.url)) return false;
            posted.add(item.url);
            return true;
          });

        if (normalized.length > 0) {
          send('videos', normalized);
        }
        send('title', document.title || 'Sem título');
      }

      const observer = new MutationObserver(() => collectVideos());
      observer.observe(document.documentElement || document.body, { childList: true, subtree: true, attributes: true });

      collectVideos();
      setInterval(collectVideos, 2500);
      send('ready', window.location.href);
    })();
    true;
  `;

  const buildDownloadOptions = async () => {
    const links = activeTab?.videoLinks || [];
    const fallback = activeDetectedVideo
      ? [
          {
            url: activeDetectedVideo,
            width: null,
            height: null,
            duration: null,
            qualityHint: null,
          },
        ]
      : [];
    const baseLinks = links.length > 0 ? links : fallback;

    if (baseLinks.length === 0) {
      setDownloadOptions([]);
      return;
    }

    setIsPreparingOptions(true);
    try {
      const uniqueByUrl = Array.from(
        new Map(baseLinks.map((entry) => [entry.url, entry])).values()
      );
      const uniqueLinks = uniqueByUrl.slice(-8);
      const options = await Promise.all(
        uniqueLinks.map(async (entry, index) => {
          const bytes = isUnsupportedDownloadUrl(entry.url) ? null : await getRemoteSize(entry.url);
          return {
            id: `${entry.url}-${index}`,
            url: entry.url,
            quality: detectQualityFromMeta(entry, index),
            sizeText: formatBytes(bytes),
            isUnsupported: isUnsupportedDownloadUrl(entry.url),
          };
        })
      );

      options.sort((a, b) => {
        const aNum = Number((a.quality.match(/(\d{3,4})p/) || [])[1] || 0);
        const bNum = Number((b.quality.match(/(\d{3,4})p/) || [])[1] || 0);
        return bNum - aNum;
      });

      setDownloadOptions(options);
    } finally {
      setIsPreparingOptions(false);
    }
  };

  const updateDownload = (downloadId, patch) => {
    setDownloads((prev) =>
      prev.map((item) => (item.id === downloadId ? { ...item, ...patch } : item))
    );
  };

  const showBlockedPermissionAlert = () => {
    Alert.alert(
      'Permissão bloqueada',
      'Ative o acesso ao armazenamento/galeria nas configurações do app para salvar vídeos.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Abrir configurações',
          onPress: () => {
            Linking.openSettings().catch(() => null);
          },
        },
      ]
    );
  };

  const askForStoragePermission = async ({ showBlockedAlert = false } = {}) => {
    try {
      const current = await MediaLibrary.getPermissionsAsync();

      if (current.granted) {
        setHasStoragePermission(true);
        return true;
      }

      if (!current.canAskAgain) {
        setHasStoragePermission(false);
        if (showBlockedAlert) {
          showBlockedPermissionAlert();
        }
        return false;
      }

      const requested = await MediaLibrary.requestPermissionsAsync();
      setHasStoragePermission(requested.granted);

      if (!requested.granted && showBlockedAlert && !requested.canAskAgain) {
        showBlockedPermissionAlert();
      }

      return requested.granted;
    } catch {
      setHasStoragePermission(false);
      if (showBlockedAlert) {
        Alert.alert('Erro', 'Não foi possível verificar as permissões de armazenamento.');
      }
      return false;
    }
  };

  const ensurePermission = async () => {
    if (hasStoragePermission) return true;
    const granted = await askForStoragePermission({ showBlockedAlert: true });
    if (!granted) {
      Alert.alert('Permissão necessária', 'Sem essa permissão não é possível salvar o vídeo.');
      return false;
    }
    return true;
  };

  const handleDownload = async (urlToDownload, quality, sizeText) => {
    if (!urlToDownload?.trim()) {
      Alert.alert('Sem vídeo', 'Abra uma página com vídeo para ativar o download.');
      return;
    }

    if (!(await ensurePermission())) {
      return;
    }

    const normalizedUrl = urlToDownload.trim();
    if (isUnsupportedDownloadUrl(normalizedUrl)) {
      Alert.alert(
        'Formato não suportado',
        'Este vídeo usa stream protegido/adaptativo (blob/m3u8/mpd). Neste modo do app não é possível baixar diretamente.'
      );
      return;
    }

    const downloadId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    setDownloads((prev) => [
      {
        id: downloadId,
        url: normalizedUrl,
        quality,
        sizeText,
        status: 'A iniciar',
        progress: 0,
      },
      ...prev,
    ]);
    setRunningDownloads((prev) => prev + 1);

    try {
      const fileName = getFileNameFromUrl(normalizedUrl);
      const localUri = `${FileSystem.documentDirectory}${fileName}`;
      let referer = undefined;
      let origin = undefined;
      try {
        const parsed = new URL(activeTab?.url || normalizedUrl);
        referer = parsed.href;
        origin = parsed.origin;
      } catch {
        referer = undefined;
        origin = undefined;
      }

      const downloadResumable = FileSystem.createDownloadResumable(
        normalizedUrl,
        localUri,
        {
          headers: {
            ...(referer ? { Referer: referer } : {}),
            ...(origin ? { Origin: origin } : {}),
          },
        },
        ({ totalBytesWritten, totalBytesExpectedToWrite }) => {
          const nextProgress =
            totalBytesExpectedToWrite > 0 ? totalBytesWritten / totalBytesExpectedToWrite : 0;
          updateDownload(downloadId, {
            status: 'Baixando',
            progress: nextProgress,
          });
        }
      );

      const downloadResult = await downloadResumable.downloadAsync();
      if (!downloadResult?.uri) {
        throw new Error('Falha ao descarregar o vídeo.');
      }

      const asset = await MediaLibrary.createAssetAsync(downloadResult.uri);
      await MediaLibrary.createAlbumAsync('VideoDownloader', asset, false).catch(() => null);

      updateDownload(downloadId, {
        status: 'Concluído',
        progress: 1,
      });
    } catch (error) {
      updateDownload(downloadId, {
        status: 'Falhou',
      });
      Alert.alert('Erro no download', 'Não foi possível baixar este vídeo. Tente outra qualidade.');
    } finally {
      setRunningDownloads((prev) => Math.max(0, prev - 1));
    }
  };

  const handleGo = () => {
    const normalized = normalizeAddress(address);
    if (!normalized) {
      Alert.alert('URL inválida', 'Digite um endereço válido.');
      return;
    }
    updateActiveTab({
      url: normalized,
      title: normalized,
      videoLinks: [],
      detectedVideoUrl: '',
    });
    setShowOptions(false);
    setDownloadOptions([]);
    floatingPosition.setValue({ x: 0, y: 0 });
    setAddress(normalized);
  };

  const handleFloatingPress = async () => {
    if (!activeDetectedVideo) {
      return;
    }

    const next = !showOptions;
    setShowOptions(next);
    if (next) {
      await buildDownloadOptions();
    }
  };

  const onWebViewMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data?.type === 'title') {
        const title = typeof data.payload === 'string' ? data.payload : '';
        if (title) {
          updateActiveTab({ title });
        }
        return;
      }

      if (data?.type !== 'videos' || !Array.isArray(data.payload)) {
        return;
      }

      updateActiveTab((tab) => {
        const existing = tab.videoLinks || [];
        const map = new Map(existing.map((item) => [item.url, item]));
        data.payload.forEach((item) => {
          if (!item?.url) return;
          const prev = map.get(item.url) || {};
          map.set(item.url, {
            ...prev,
            ...item,
            url: item.url,
          });
        });
        const merged = Array.from(map.values());
        return {
          ...tab,
          videoLinks: merged,
          detectedVideoUrl: merged[merged.length - 1]?.url || tab.detectedVideoUrl,
        };
      });
    } catch {
      return;
    }
  };

  const handleUnsupportedOption = () => {
    Alert.alert(
      'Não suportado',
      'Esse formato é stream protegido/adaptativo. Tente outra opção de qualidade (arquivo direto).'
    );
  };

  const addNewBrowserTab = () => {
    const newTab = createTab();
    setBrowserTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
    setAddress(newTab.url);
    setShowTabManager(false);
    setShowOptions(false);
  };

  const closeTab = (tabId) => {
    setBrowserTabs((prev) => {
      if (prev.length === 1) return prev;
      const idx = prev.findIndex((tab) => tab.id === tabId);
      const nextTabs = prev.filter((tab) => tab.id !== tabId);
      if (tabId === activeTabId) {
        const nextActive = nextTabs[Math.max(0, idx - 1)] || nextTabs[0];
        setActiveTabId(nextActive.id);
        setAddress(nextActive.url);
      }
      return nextTabs;
    });
  };

  const switchTab = (tab) => {
    setActiveTabId(tab.id);
    setAddress(tab.url);
    setShowTabManager(false);
    setShowOptions(false);
  };

  const activeProgress = (() => {
    const downloading = downloads.find((item) => item.status === 'Baixando' || item.status === 'A iniciar');
    if (!downloading) return null;
    return `${Math.round((downloading.progress || 0) * 100)}%`;
  })();

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.contentArea}>
          <View
            style={[
              styles.pageLayer,
              appPage === 'browser' ? styles.pageVisible : styles.pageHidden,
            ]}
            pointerEvents={appPage === 'browser' ? 'auto' : 'none'}
          >
            <BrowserToolbar
              tabsCount={browserTabs.length}
              onToggleTabs={() => setShowTabManager((prev) => !prev)}
              address={address}
              setAddress={setAddress}
              onGo={handleGo}
            />

            <TabManager
              show={showTabManager}
              browserTabs={browserTabs}
              activeTabId={activeTabId}
              onAddTab={addNewBrowserTab}
              onSwitchTab={switchTab}
              onCloseTab={closeTab}
            />

            <View style={styles.browserCard}>
              <WebView
                ref={webViewRef}
                source={{ uri: activeTab?.url || 'https://example.com' }}
                style={styles.webview}
                javaScriptEnabled
                domStorageEnabled
                mediaPlaybackRequiresUserAction={false}
                allowsInlineMediaPlayback
                injectedJavaScript={injectedJavaScript}
                onMessage={onWebViewMessage}
                onNavigationStateChange={(nav) => {
                  updateActiveTab({ url: nav.url });
                  setAddress(nav.url);
                }}
              />
            </View>

            <FloatingDownloadButton
              visible={!!activeDetectedVideo}
              transform={floatingPosition.getTranslateTransform()}
              panHandlers={panResponder.panHandlers}
              onPress={handleFloatingPress}
            />

            <DownloadOptionsSheet
              visible={showOptions}
              isPreparing={isPreparingOptions}
              options={downloadOptions}
              onClose={() => setShowOptions(false)}
              onUnsupportedOption={handleUnsupportedOption}
              onSelectOption={(option) => {
                setShowOptions(false);
                handleDownload(option.url, option.quality, option.sizeText);
                setAppPage('downloads');
              }}
            />

            {activeProgress ? (
              <View style={[styles.progressFloating, showOptions && styles.progressFloatingRaised]}>
                <View style={styles.progressTextWrap}>
                  <Animated.Text style={styles.progressText}>Baixando: {activeProgress}</Animated.Text>
                </View>
              </View>
            ) : null}
          </View>

          <View
            style={[
              styles.pageLayer,
              appPage === 'downloads' ? styles.pageVisible : styles.pageHidden,
            ]}
            pointerEvents={appPage === 'downloads' ? 'auto' : 'none'}
          >
            <DownloadsScreen downloads={downloads} />
          </View>
        </View>

        <BottomNav appPage={appPage} runningDownloads={runningDownloads} setAppPage={setAppPage} />
      </KeyboardAvoidingView>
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
  container: {
    flex: 1,
    padding: 0,
  },
  contentArea: {
    flex: 1,
  },
  pageLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  pageVisible: {
    opacity: 1,
  },
  pageHidden: {
    opacity: 0,
  },
  browserCard: {
    flex: 1,
    backgroundColor: '#11151c',
    borderRadius: 12,
    overflow: 'hidden',
  },
  webview: {
    flex: 1,
    backgroundColor: '#11151c',
  },
  progressFloating: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 72,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1b1f27',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
    zIndex: 35,
    elevation: 35,
  },
  progressTextWrap: {
    flex: 1,
    alignItems: 'center',
  },
  progressFloatingRaised: {
    bottom: 206,
  },
  progressText: {
    color: '#d1d6de',
    textAlign: 'center',
  },
});
