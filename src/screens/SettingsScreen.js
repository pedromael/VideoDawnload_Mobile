import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSettings } from '../providers/SettingsProvider';
import { defaultSettings } from '../models';

function SettingRow({ label, description, children }) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingLabel}>
        <Text style={styles.settingLabelText}>{label}</Text>
        {description ? <Text style={styles.settingDesc}>{description}</Text> : null}
      </View>
      <View style={styles.settingControl}>{children}</View>
    </View>
  );
}

export default function SettingsScreen() {
  const { settings, updateSettings, resetSettings } = useSettings();

  const handleReset = () => {
    Alert.alert('Restaurar padrões', 'Tem certeza que deseja restaurar todas as configurações?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Restaurar', style: 'destructive', onPress: resetSettings },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Ajustes</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Download</Text>

        <SettingRow label="Qualidade padrão" description="Qualidade preferida para downloads">
          <TextInput
            value={settings.defaultQuality}
            onChangeText={(v) => updateSettings({ defaultQuality: v })}
            style={styles.input}
            placeholder="highest"
            placeholderTextColor="#555"
          />
        </SettingRow>

        <SettingRow label="Formato padrão" description="Formato de arquivo preferido">
          <TextInput
            value={settings.defaultFormat}
            onChangeText={(v) => updateSettings({ defaultFormat: v })}
            style={styles.input}
            placeholder="mp4"
            placeholderTextColor="#555"
          />
        </SettingRow>

        <SettingRow label="Wi-Fi apenas" description="Baixar apenas em redes Wi-Fi">
          <Switch
            value={settings.wifiOnly}
            onValueChange={(v) => updateSettings({ wifiOnly: v })}
            trackColor={{ false: '#2a2f38', true: '#2f6bff' }}
            thumbColor={settings.wifiOnly ? '#fff' : '#8b8f98'}
          />
        </SettingRow>

        <SettingRow
          label="Downloads simultâneos"
          description="Máximo de downloads ao mesmo tempo"
        >
          <TextInput
            value={String(settings.maxSimultaneousDownloads)}
            onChangeText={(v) =>
              updateSettings({
                maxSimultaneousDownloads: Math.max(1, Math.min(10, Number(v) || 3)),
              })
            }
            style={[styles.input, styles.inputSmall]}
            keyboardType="numeric"
          />
        </SettingRow>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Aparência</Text>

        <SettingRow label="Tema" description="Claro, escuro ou automático">
          <TextInput
            value={settings.theme}
            onChangeText={(v) => updateSettings({ theme: v })}
            style={styles.input}
            placeholder="dark"
            placeholderTextColor="#555"
          />
        </SettingRow>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Limpeza</Text>

        <SettingRow label="Limpeza automática de histórico" description="Remover histórico após período">
          <Switch
            value={settings.autoCleanHistory}
            onValueChange={(v) => updateSettings({ autoCleanHistory: v })}
            trackColor={{ false: '#2a2f38', true: '#2f6bff' }}
            thumbColor={settings.autoCleanHistory ? '#fff' : '#8b8f98'}
          />
        </SettingRow>

        {settings.autoCleanHistory ? (
          <SettingRow label="Dias para limpar histórico" description="Período em dias">
            <TextInput
              value={String(settings.autoCleanHistoryDays)}
              onChangeText={(v) =>
                updateSettings({
                  autoCleanHistoryDays: Math.max(1, Number(v) || 30),
                })
              }
              style={[styles.input, styles.inputSmall]}
              keyboardType="numeric"
            />
          </SettingRow>
        ) : null}

        <SettingRow label="Limpeza automática de cache" description="Limpar cache automaticamente">
          <Switch
            value={settings.autoCleanCache}
            onValueChange={(v) => updateSettings({ autoCleanCache: v })}
            trackColor={{ false: '#2a2f38', true: '#2f6bff' }}
            thumbColor={settings.autoCleanCache ? '#fff' : '#8b8f98'}
          />
        </SettingRow>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sobre</Text>
        <SettingRow label="Versão" description="VideoDanwloader">
          <Text style={styles.versionText}>1.0.0</Text>
        </SettingRow>
      </View>

      <Pressable style={styles.resetBtn} onPress={handleReset}>
        <Text style={styles.resetBtnText}>Restaurar padrões</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f1115',
  },
  content: {
    paddingBottom: 80,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 12,
  },
  section: {
    marginBottom: 16,
    paddingHorizontal: 12,
  },
  sectionTitle: {
    color: '#60a5fa',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    paddingLeft: 4,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1b1f27',
    borderRadius: 10,
    padding: 12,
    marginBottom: 6,
  },
  settingLabel: {
    flex: 1,
    marginRight: 12,
  },
  settingLabelText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  settingDesc: {
    color: '#8b8f98',
    fontSize: 11,
    marginTop: 2,
  },
  settingControl: {},
  input: {
    backgroundColor: '#2a2f38',
    borderRadius: 8,
    color: '#fff',
    fontSize: 13,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minWidth: 80,
    textAlign: 'right',
  },
  inputSmall: {
    minWidth: 50,
    width: 60,
  },
  versionText: {
    color: '#8b8f98',
    fontSize: 13,
  },
  resetBtn: {
    marginHorizontal: 12,
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ef4444',
    alignItems: 'center',
  },
  resetBtnText: {
    color: '#ef4444',
    fontWeight: '600',
    fontSize: 14,
  },
});
