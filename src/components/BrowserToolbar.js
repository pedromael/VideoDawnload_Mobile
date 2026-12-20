import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { darkTheme } from '../core/theme';

export default function BrowserToolbar({
  address,
  setAddress,
  onGo,
  onBack,
  onForward,
  onReload,
  canGoBack,
  canGoForward,
  onToggleTabs,
  showTabs,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.navRow}>
        <Pressable
          style={[styles.navBtn, showTabs && styles.navBtnActive]}
          onPress={onToggleTabs}
          accessibilityRole="button"
          accessibilityLabel={showTabs ? 'Fechar lista de abas' : 'Abrir lista de abas'}
          accessibilityState={{ expanded: showTabs }}
        >
          <Text style={styles.navBtnText}>☰</Text>
        </Pressable>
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
        <TextInput
          value={address}
          onChangeText={setAddress}
          placeholder="Pesquisar ou digitar URL..."
          placeholderTextColor="#8b8f98"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="default"
          style={styles.input}
          onSubmitEditing={onGo}
          returnKeyType="go"
          accessibilityLabel="Pesquisar ou digitar endereço"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: darkTheme.surface,
    paddingVertical: 6,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    gap: 2,
  },
  navBtn: {
    width: 36,
    height: 38,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnActive: {
    backgroundColor: darkTheme.surfaceLight,
  },
  navBtnDisabled: {
    opacity: 0.38,
  },
  navBtnText: {
    color: darkTheme.text,
    fontSize: 20,
  },
  navBtnTextDisabled: {
    color: darkTheme.textMuted,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 38,
    backgroundColor: darkTheme.surfaceLight,
    borderRadius: 8,
    color: darkTheme.text,
    fontSize: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});
