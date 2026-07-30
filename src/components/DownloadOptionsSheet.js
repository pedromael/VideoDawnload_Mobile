import { useRef, useEffect } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';

export default function DownloadOptionsSheet({
  visible,
  isPreparing,
  videoInfo,
  options,
  onClose,
  onSelectOption,
}) {
  const slideUp = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(slideUp, {
        toValue: 1,
        friction: 9,
        tension: 80,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideUp, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideUp]);

  if (!visible) return null;

  const translateY = slideUp.interpolate({
    inputRange: [0, 1],
    outputRange: [200, 0],
  });

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <Pressable style={styles.backdrop} onPress={onClose} />
      <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
        <View style={styles.handle} />

        {videoInfo ? (
          <View style={styles.infoRow}>
            <Text numberOfLines={1} style={styles.videoTitle}>
              {videoInfo.title}
            </Text>
            {videoInfo.platform ? (
              <Text style={styles.platform}>{videoInfo.platform}</Text>
            ) : null}
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Qualidade disponível</Text>

        {isPreparing ? (
          <View style={styles.loading}>
            <ActivityIndicator color="#60a5fa" size="small" />
            <Text style={styles.loadingText}>Analisando formatos...</Text>
          </View>
        ) : (
          <View style={styles.optionsList}>
            {options.length === 0 ? (
              <Text style={styles.emptyText}>Nenhum formato disponível para download via API.</Text>
            ) : (
              options.map((opt, index) => (
                <Pressable
                  key={`${opt.formatId}-${index}`}
                  style={styles.option}
                  onPress={() => onSelectOption(opt)}
                >
                  <Text style={styles.optionQuality}>
                    {opt.formatNote || `${opt.height || '?'}p`}
                  </Text>
                  <Text style={styles.optionMeta}>
                    {opt.filesizeText || 'Tamanho desconhecido'}
                    {opt.ext ? ` • ${opt.ext.toUpperCase()}` : ''}
                  </Text>
                </Pressable>
              ))
            )}
          </View>
        )}

        <Pressable style={styles.cancelBtn} onPress={onClose}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    zIndex: 50,
    elevation: 50,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    backgroundColor: '#1b1f27',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    paddingBottom: 32,
    maxHeight: '70%',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#4a4f58',
    alignSelf: 'center',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  videoTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  platform: {
    color: '#60a5fa',
    fontSize: 11,
    fontWeight: '500',
    backgroundColor: '#2a2f38',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  sectionTitle: {
    color: '#d1d6de',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  loading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  loadingText: {
    color: '#8b8f98',
    fontSize: 13,
  },
  optionsList: {
    gap: 6,
    maxHeight: 250,
  },
  emptyText: {
    color: '#8b8f98',
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 16,
  },
  option: {
    backgroundColor: '#2a2f38',
    borderRadius: 10,
    padding: 12,
  },
  optionQuality: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 2,
  },
  optionMeta: {
    color: '#8b8f98',
    fontSize: 12,
  },
  cancelBtn: {
    marginTop: 12,
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#2a2f38',
    borderRadius: 10,
  },
  cancelText: {
    color: '#93c5fd',
    fontWeight: '600',
    fontSize: 14,
  },
});
