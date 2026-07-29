import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function BrowserToolbar({ tabsCount, onToggleTabs, address, setAddress, onGo }) {
  return (
    <View style={styles.toolbar}>
      <Pressable style={styles.tabsToggleButton} onPress={onToggleTabs}>
        <Text style={styles.tabsToggleText}>{tabsCount}</Text>
      </Pressable>
      <TextInput
        value={address}
        onChangeText={setAddress}
        placeholder="Digite o site..."
        placeholderTextColor="#8b8f98"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        style={styles.input}
        onSubmitEditing={onGo}
      />
      <Pressable style={styles.goButton} onPress={onGo}>
        <Text style={styles.goButtonText}>Ir</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: '#1b1f27',
  },
  tabsToggleButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#2f6bff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabsToggleText: {
    color: '#fff',
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#2a2f38',
    borderRadius: 10,
    color: '#ffffff',
    fontSize: 14,
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  goButton: {
    backgroundColor: '#2f6bff',
    borderRadius: 10,
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
});
