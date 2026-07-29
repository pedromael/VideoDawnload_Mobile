import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

export default function DownloadOptionsSheet({
  visible,
  isPreparing,
  options,
  onClose,
  onSelectOption,
  onUnsupportedOption,
}) {
  if (!visible) return null;

  return (
    <View style={styles.optionsSheet}>
      <View style={styles.optionsHeader}>
        <Text style={styles.optionsTitle}>Qualidade disponível</Text>
        <Pressable onPress={onClose}>
          <Text style={styles.closeText}>Fechar</Text>
        </Pressable>
      </View>

      {isPreparing ? (
        <View style={styles.optionsLoading}>
          <ActivityIndicator color="#ffffff" size="small" />
          <Text style={styles.optionsLoadingText}>Buscando qualidade e tamanho...</Text>
        </View>
      ) : (
        <View style={styles.optionsList}>
          {options.map((option) => (
            <Pressable
              key={option.id}
              style={[styles.optionItem, option.isUnsupported && styles.optionItemDisabled]}
              onPress={() => {
                if (option.isUnsupported) {
                  onUnsupportedOption?.(option);
                  return;
                }
                onSelectOption(option);
              }}
            >
              <Text style={styles.optionQuality}>{option.quality}</Text>
              <Text style={styles.optionSize}>{option.sizeText}</Text>
            </Pressable>
          ))}
          {options.length === 0 ? (
            <Text style={styles.optionsEmpty}>Sem opções de vídeo disponíveis.</Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  optionsSheet: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 64,
    backgroundColor: '#1b1f27',
    borderRadius: 12,
    padding: 12,
    maxHeight: 190,
    zIndex: 36,
    elevation: 36,
  },
  optionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  optionsTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  closeText: {
    color: '#93c5fd',
    fontWeight: '600',
  },
  optionsLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  optionsLoadingText: {
    color: '#d1d6de',
    fontSize: 13,
  },
  optionsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  optionItem: {
    backgroundColor: '#2a2f38',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 12,
    width: '49%',
    minHeight: 72,
    justifyContent: 'center',
  },
  optionItemDisabled: {
    opacity: 0.5,
  },
  optionQuality: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 4,
  },
  optionSize: {
    color: '#c8ced8',
    fontSize: 12,
  },
  optionsEmpty: {
    color: '#c8ced8',
    fontSize: 13,
  },
});
