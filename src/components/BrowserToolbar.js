import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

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
        >
          <Text style={[styles.navBtnText, !canGoBack && styles.navBtnTextDisabled]}>◀</Text>
        </Pressable>
        <Pressable
          style={[styles.navBtn, !canGoForward && styles.navBtnDisabled]}
          onPress={onForward}
          disabled={!canGoForward}
        >
          <Text style={[styles.navBtnText, !canGoForward && styles.navBtnTextDisabled]}>▶</Text>
        </Pressable>
        <Pressable style={styles.navBtn} onPress={onReload}>
          <Text style={styles.navBtnText}>🔄</Text>
        </Pressable>
        <Pressable style={styles.navBtn} onPress={onHome}>
          <Text style={styles.navBtnText}>🏠</Text>
        </Pressable>
        <Pressable style={styles.navBtn} onPress={() => onBookmark?.()}>
          <Text style={styles.navBtnText}>{isBookmarked ? '⭐' : '☆'}</Text>
        </Pressable>
        <Pressable style={styles.tabsBtn} onPress={onToggleTabs}>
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
        />
        <Pressable style={styles.goBtn} onPress={onGo}>
          <Text style={styles.goBtnText}>Ir</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1b1f27',
    paddingTop: 4,
  },
  navRow: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingBottom: 4,
    gap: 4,
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#2a2f38',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnDisabled: {
    opacity: 0.35,
  },
  navBtnText: {
    color: '#ffffff',
    fontSize: 14,
  },
  navBtnTextDisabled: {
    color: '#555',
  },
  tabsBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#2f6bff',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 'auto',
  },
  tabsBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  urlRow: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 8,
    paddingBottom: 6,
  },
  input: {
    flex: 1,
    backgroundColor: '#2a2f38',
    borderRadius: 10,
    color: '#ffffff',
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  goBtn: {
    backgroundColor: '#2f6bff',
    borderRadius: 10,
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goBtnText: {
    color: '#fff',
    fontWeight: '700',
  },
});
