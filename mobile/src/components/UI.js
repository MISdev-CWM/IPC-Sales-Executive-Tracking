import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';

export const colors = {
  background: '#F4F6F3',
  ink: '#202820',
  muted: '#788078',
  line: '#E7EBE5',
  green: '#2D754F',
  greenDark: '#193D2D',
  paleGreen: '#E9F2E9',
  white: '#FFFFFF',
  red: '#A8493E',
};

export function BrandMark({ compact = false }) {
  return (
    <View style={styles.brandRow}>
      <View style={[styles.brandMark, compact && styles.brandMarkCompact]}>
        <Text style={[styles.brandLetters, compact && styles.brandLettersCompact]}>IPC</Text>
      </View>
      {!compact && (
        <View>
          <Text style={styles.brandName}>IPC SALES</Text>
          <Text style={styles.brandCaption}>EXECUTIVE TRACKING</Text>
        </View>
      )}
    </View>
  );
}

export function Field({ label, error, style, ...props }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor="#A3AAA1"
        style={[styles.input, error && styles.inputError, style]}
        autoCapitalize="none"
        {...props}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function PrimaryButton({ title, onPress, loading = false, disabled = false, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        (disabled || loading) && styles.buttonDisabled,
        pressed && !disabled && !loading && styles.buttonPressed,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.primaryButtonText}>{title}</Text>}
    </Pressable>
  );
}

export function Surface({ children, style }) {
  return <View style={[styles.surface, style]}>{children}</View>;
}

export function Label({ children, style }) {
  return <Text style={[styles.label, style]}>{children}</Text>;
}

export function BottomNav({ active }) {
  return (
    <View style={styles.bottomNav}>
      <NavItem label="Home" active={active === 'home'} onPress={() => router.replace('/home')} mark="H" />
      <NavItem label="Profile" active={active === 'profile'} onPress={() => router.replace('/profile')} mark="P" />
    </View>
  );
}

function NavItem({ label, active, onPress, mark }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress} style={styles.navItem}>
      <View style={[styles.navIcon, active && styles.navIconActive]}>
        <Text style={[styles.navIconText, active && styles.navIconTextActive]}>{mark}</Text>
      </View>
      <Text style={[styles.navLabel, active && styles.navLabelActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brandMark: { width: 48, height: 48, borderRadius: 16, backgroundColor: colors.greenDark, alignItems: 'center', justifyContent: 'center' },
  brandMarkCompact: { width: 42, height: 42, borderRadius: 14 },
  brandLetters: { color: colors.white, fontSize: 15, fontWeight: '800', letterSpacing: 0.8 },
  brandLettersCompact: { fontSize: 13 },
  brandName: { color: colors.ink, fontSize: 13, fontWeight: '800', letterSpacing: 1.1 },
  brandCaption: { marginTop: 3, color: colors.muted, fontSize: 9, fontWeight: '700', letterSpacing: 1.2 },
  fieldWrap: { gap: 7 },
  fieldLabel: { color: '#465147', fontSize: 13, fontWeight: '700' },
  input: { minHeight: 50, borderWidth: 1, borderColor: '#DFE5DD', borderRadius: 12, paddingHorizontal: 14, color: colors.ink, backgroundColor: colors.white, fontSize: 15 },
  inputError: { borderColor: '#C94D41' },
  fieldError: { color: colors.red, fontSize: 12 },
  primaryButton: { minHeight: 52, borderRadius: 13, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  primaryButtonText: { color: colors.white, fontSize: 15, fontWeight: '700' },
  buttonDisabled: { opacity: 0.6 },
  buttonPressed: { backgroundColor: '#245F40' },
  surface: { borderWidth: 1, borderColor: colors.line, borderRadius: 18, backgroundColor: colors.white, padding: 18 },
  label: { color: '#7D877D', fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  bottomNav: { minHeight: 70, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.white },
  navItem: { alignItems: 'center', justifyContent: 'center', gap: 4, minWidth: 80, paddingVertical: 6 },
  navIcon: { width: 29, height: 25, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  navIconActive: { backgroundColor: colors.paleGreen },
  navIconText: { color: '#879087', fontSize: 12, fontWeight: '800' },
  navIconTextActive: { color: colors.green },
  navLabel: { color: '#879087', fontSize: 10, fontWeight: '600' },
  navLabelActive: { color: colors.green, fontWeight: '800' },
});
