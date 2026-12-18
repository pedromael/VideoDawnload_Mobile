import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { darkTheme } from '../core/theme';

export default function BrowserToolbar({
  address,
  setAddress,
  onGo,
  onBack,
  onForward,
  onReload,
  onHome,
  canGoBack,
  canGoForward,
  tabsCount,
  onToggleTabs,
  onBookmark,
  isBookmarked,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.navRow}>
        <Pressable
          style={[styles.navBtn, !canGoBack && styles.navBtnDisabled]}
          onPress={onBack}
          disabled={!canGoBack}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          accessibilityState={{ disabled: !canGoBack }}
        >
          <Text style={[styles.navBtnText, !canGoBack && styles.navBtnTextDisabled]}>‹</Text>
        </Pressable>
        <Pressable
          style={[styles.navBtn, !canGoForward && styles.navBtnDisabled]}
          onPress={onForward}
          disabled={!canGoForward}
          accessibilityRole="button"
          accessibilityLabel="Avançar"
          accessibilityState={{ disabled: !canGoForward }}
        >
          <Text style={[styles.navBtnText, !canGoForward && styles.navBtnTextDisabled]}>›</Text>
        </Pressable>
        <Pressable
          style={styles.navBtn}
          onPress={onReload}
          accessibilityRole="button"
          accessibilityLabel="Recarregar página"
        >
          <Text style={styles.navBtnText}>↻</Text>
        </Pressable>
        <Pressable
          style={styles.navBtn}
          onPress={onHome}
          accessibilityRole="button"
          accessibilityLabel="Página inicial"
        >
          <Text style={styles.navBtnText}>⌂</Text>
        </Pressable>
        <Pressable
          style={styles.navBtn}
          onPress={() => onBookmark?.()}
          accessibilityRole="button"
          accessibilityLabel={isBookmarked ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          accessibilityState={{ selected: isBookmarked }}
        >
          <Text style={styles.navBtnText}>{isBookmarked ? '★' : '☆'}</Text>
        </Pressable>
        <Pressable
          style={styles.tabsBtn}
          onPress={onToggleTabs}
          accessibilityRole="button"
          accessibilityLabel={`${tabsCount} ${tabsCount === 1 ? 'aba' : 'abas'}, gerenciar abas`}
        >
          <Text style={styles.tabsBtnText}>{tabsCount}</Text>
        </Pressable>
      </View>
      <View style={styles.urlRow}>
        <TextInput
          value={address}
          onChangeText={setAddress}
          placeholder="Pesquisar ou digitar URL..."
          placeholderTextColor="#8b8f98"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          style={styles.input}
          onSubmitEditing={onGo}
          returnKeyType="go"
          accessibilityLabel="Pesquisar ou digitar endereço"
        />
        <Pressable
          style={styles.goBtn}
          onPress={onGo}
          accessibilityRole="button"
          accessibilityLabel="Ir para o endereço"
        >
          <Text style={styles.goBtnText}>Ir</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: darkTheme.surface,
    paddingTop: 4,
  },
  navRow: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingBottom: 4,
    gap: 4,
  },
  navBtn: {
    width: 44,
    height: 44,
    borderRadius: darkTheme.buttonRadius,
    backgroundColor: darkTheme.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnDisabled: {
    backgroundColor: darkTheme.surface,
  },
  navBtnText: {
    color: darkTheme.text,
    fontSize: 22,
  },
  navBtnTextDisabled: {
    color: darkTheme.textMuted,
  },
  tabsBtn: {
    width: 44,
    height: 44,
    borderRadius: darkTheme.buttonRadius,
    backgroundColor: darkTheme.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 'auto',
  },
  tabsBtnText: {
    color: darkTheme.text,
    fontWeight: '700',
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  urlRow: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 8,
    paddingBottom: 6,
  },
  input: {
    flex: 1,
    minHeight: 44,
    backgroundColor: darkTheme.surfaceLight,
    borderRadius: darkTheme.inputRadius,
    color: darkTheme.text,
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  goBtn: {
    minWidth: 56,
    minHeight: 44,
    backgroundColor: darkTheme.primary,
    borderRadius: darkTheme.buttonRadius,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goBtnText: {
    color: darkTheme.text,
    fontWeight: '700',
  },
});
