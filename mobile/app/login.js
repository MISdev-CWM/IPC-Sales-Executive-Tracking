import { useState } from 'react';
import { Redirect, router } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../src/auth/AuthContext';
import { requestPublic } from '../src/api/client';
import { BrandMark, colors, Field, PrimaryButton } from '../src/components/UI';

export default function LoginScreen() {
  const { session, login, storageError } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');

  if (session) return <Redirect href="/home" />;

  async function submitLogin() {
    setBusy(true);
    setError('');
    try {
      await login(identifier.trim(), password);
      router.replace('/home');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function requestReset() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await requestPublic('/auth/forgot-password', {
        method: 'POST',
        body: { email: email.trim() },
      });
      setNotice(result.message || 'If an account exists for this email, password reset instructions will be sent.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.top}>
            <BrandMark />
            <View style={styles.hero}>
              <Text style={styles.overline}>SALES TEAM WORKSPACE</Text>
              <Text style={styles.title}>{resetMode ? 'Reset your password' : 'Good work starts here.'}</Text>
              <Text style={styles.subtitle}>
                {resetMode
                  ? 'Enter your work email and we’ll send password reset instructions.'
                  : 'Sign in to access your IPC Sales executive account.'}
              </Text>
            </View>
            <View style={styles.formCard}>
              {storageError ? <Text style={styles.error}>{storageError}</Text> : null}
              {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
              {notice ? <Text accessibilityRole="alert" style={styles.notice}>{notice}</Text> : null}
              {resetMode ? (
                <>
                  <Field
                    label="Work email"
                    placeholder="you@company.com"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="send"
                    onSubmitEditing={requestReset}
                  />
                  <PrimaryButton title="Send reset instructions" loading={busy} onPress={requestReset} />
                  <Pressable onPress={() => { setResetMode(false); setError(''); setNotice(''); }}>
                    <Text style={styles.link}>Back to sign in</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <Field
                    label="Employee ID or email"
                    placeholder="Enter your employee ID or email"
                    value={identifier}
                    onChangeText={setIdentifier}
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="username"
                    returnKeyType="next"
                  />
                  <Field
                    label="Password"
                    placeholder="Enter your password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    textContentType="password"
                    returnKeyType="go"
                    onSubmitEditing={submitLogin}
                  />
                  <Pressable style={styles.forgot} onPress={() => { setResetMode(true); setError(''); setNotice(''); }}>
                    <Text style={styles.link}>Forgot password?</Text>
                  </Pressable>
                  <PrimaryButton title="Sign in" loading={busy} onPress={submitLogin} />
                  <View style={styles.secureNote}>
                    <View style={styles.secureDot} />
                    <Text style={styles.secureText}>Your session is stored securely on this device.</Text>
                  </View>
                </>
              )}
            </View>
          </View>
          <Text style={styles.footer}>IPC SALES OPERATIONS · FIELD TEAM</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.background },
  scrollContent: { flexGrow: 1, justifyContent: 'space-between', paddingHorizontal: 24, paddingTop: 26, paddingBottom: 18 },
  top: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  hero: { marginTop: 56, marginBottom: 26 },
  overline: { color: colors.green, fontSize: 10, fontWeight: '800', letterSpacing: 1.7 },
  title: { marginTop: 12, color: colors.ink, fontSize: 34, fontWeight: '800', letterSpacing: -1.2, lineHeight: 40 },
  subtitle: { marginTop: 11, color: colors.muted, fontSize: 15, lineHeight: 23 },
  formCard: { gap: 18, borderWidth: 1, borderColor: colors.line, borderRadius: 20, backgroundColor: colors.white, padding: 20 },
  forgot: { alignSelf: 'flex-end', marginTop: -7 },
  link: { color: colors.green, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  error: { borderRadius: 11, backgroundColor: '#FFF3F0', color: colors.red, padding: 12, fontSize: 13, lineHeight: 19 },
  notice: { borderRadius: 11, backgroundColor: colors.paleGreen, color: colors.greenDark, padding: 12, fontSize: 13, lineHeight: 19 },
  secureNote: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingTop: 2 },
  secureDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#62A875' },
  secureText: { color: '#818B81', fontSize: 11 },
  footer: { paddingTop: 32, color: '#9AA299', fontSize: 9, fontWeight: '700', letterSpacing: 1.3, textAlign: 'center' },
});
