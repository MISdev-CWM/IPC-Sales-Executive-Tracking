import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../src/auth/AuthContext';
import { BottomNav, BrandMark, colors, Field, Label, PrimaryButton, Surface } from '../src/components/UI';

function roleName(role) {
  if (role === 'super_admin') return 'Super Admin';
  if (role === 'admin') return 'Administrator';
  return 'Sales Executive';
}

export default function ProfileScreen() {
  const { session, apiRequest, logout, updateUser } = useAuth();
  const [user, setUser] = useState(session?.user || null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: session?.user?.fullName || '',
    email: session?.user?.email || '',
    mobileNumber: session?.user?.mobileNumber || '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!session) return;
    apiRequest('/users/profile')
      .then(({ user: profile }) => {
        setUser(profile);
        setForm({ fullName: profile.fullName, email: profile.email || '', mobileNumber: profile.mobileNumber });
      })
      .catch((requestError) => setError(requestError.message));
  }, [apiRequest, session]);

  if (!session) return <Redirect href="/login" />;

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function saveProfile() {
    setBusy(true);
    setError('');
    try {
      const result = await apiRequest(`/users/${user._id}`, {
        method: 'PUT',
        body: {
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          mobileNumber: form.mobileNumber.trim(),
        },
      });
      setUser(result.user);
      setForm({ fullName: result.user.fullName, email: result.user.email || '', mobileNumber: result.user.mobileNumber });
      await updateUser(result.user);
      setEditing(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      await logout();
    } catch (requestError) {
      Alert.alert('Signed out on this device', requestError.message);
    }
  }

  const initials = user?.fullName?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'U';

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.flex}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
              <BrandMark compact />
              <Text style={styles.headerLabel}>MY PROFILE</Text>
            </View>
            <View style={styles.banner} />
            <View style={styles.identity}>
              <View style={styles.avatar}><Text style={styles.avatarText}>{initials}</Text></View>
              <View style={styles.identityText}>
                <Text style={styles.name}>{user?.fullName || 'Your profile'}</Text>
                <Text style={styles.role}>{roleName(user?.role)} · {user?.employeeId}</Text>
              </View>
            </View>

            {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

            <Surface style={styles.profileCard}>
              <View style={styles.cardHeader}>
                <View>
                  <Label>PERSONAL DETAILS</Label>
                  <Text style={styles.cardTitle}>{editing ? 'Edit your details' : 'Your information'}</Text>
                </View>
                {!editing && (
                  <Pressable accessibilityRole="button" onPress={() => setEditing(true)} style={styles.editButton}>
                    <Text style={styles.editButtonText}>Edit</Text>
                  </Pressable>
                )}
              </View>
              {editing ? (
                <View style={styles.editForm}>
                  <Field label="Full name" placeholder="Your full name" value={form.fullName} onChangeText={(value) => updateField('fullName', value)} autoCapitalize="words" textContentType="name" />
                  <Field label="Email address" placeholder="name@company.com" value={form.email} onChangeText={(value) => updateField('email', value)} keyboardType="email-address" autoCapitalize="none" textContentType="emailAddress" />
                  <Field label="Mobile number" placeholder="+1234567890" value={form.mobileNumber} onChangeText={(value) => updateField('mobileNumber', value)} keyboardType="phone-pad" textContentType="telephoneNumber" />
                  <PrimaryButton title="Save changes" loading={busy} onPress={saveProfile} />
                  <Pressable onPress={() => { setEditing(false); setError(''); setForm({ fullName: user.fullName, email: user.email || '', mobileNumber: user.mobileNumber }); }}>
                    <Text style={styles.cancel}>Cancel</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.infoList}>
                  <InfoRow label="Full name" value={user?.fullName} />
                  <InfoRow label="Employee ID" value={user?.employeeId} />
                  <InfoRow label="Email address" value={user?.email || 'Not provided'} />
                  <InfoRow label="Mobile number" value={user?.mobileNumber} last />
                </View>
              )}
            </Surface>

            <Surface style={styles.security}>
              <View style={styles.securityMark}><Text style={styles.securityMarkText}>✓</Text></View>
              <View style={styles.securityCopy}>
                <Text style={styles.securityTitle}>Account security</Text>
                <Text style={styles.securityText}>Your account access is managed by your administrator.</Text>
              </View>
              <View style={[styles.statusPill, !user?.status && styles.statusInactive]}>
                <View style={[styles.statusDot, !user?.status && styles.statusDotInactive]} />
                <Text style={[styles.statusText, !user?.status && styles.statusTextInactive]}>{user?.status ? 'Active' : 'Inactive'}</Text>
              </View>
            </Surface>

            <Pressable accessibilityRole="button" onPress={signOut} style={styles.signOut}>
              <Text style={styles.signOutText}>Sign out</Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
        <BottomNav active="profile" />
      </View>
    </SafeAreaView>
  );
}

function InfoRow({ label, value, last }) {
  return (
    <View style={[styles.infoRow, !last && styles.infoBorder]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  headerLabel: { color: '#879087', fontSize: 9, fontWeight: '800', letterSpacing: 1.4 },
  banner: { height: 86, borderRadius: 18, backgroundColor: colors.greenDark },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 13, marginTop: -28, paddingHorizontal: 14 },
  avatar: { width: 58, height: 58, borderWidth: 4, borderColor: colors.background, borderRadius: 21, backgroundColor: '#DCEADD', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.greenDark, fontSize: 17, fontWeight: '800' },
  identityText: { flex: 1, paddingTop: 27 },
  name: { color: colors.ink, fontSize: 19, fontWeight: '800', letterSpacing: -0.3 },
  role: { marginTop: 3, color: colors.muted, fontSize: 11 },
  error: { marginTop: 16, borderRadius: 11, backgroundColor: '#FFF3F0', color: colors.red, padding: 12, fontSize: 12, lineHeight: 18 },
  profileCard: { marginTop: 23, padding: 17 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  cardTitle: { marginTop: 6, color: colors.ink, fontSize: 16, fontWeight: '800' },
  editButton: { borderRadius: 9, backgroundColor: colors.paleGreen, paddingHorizontal: 13, paddingVertical: 8 },
  editButtonText: { color: colors.green, fontSize: 12, fontWeight: '800' },
  infoList: { marginTop: 3 },
  infoRow: { paddingVertical: 13 },
  infoBorder: { borderBottomWidth: 1, borderBottomColor: '#EEF1ED' },
  infoLabel: { color: colors.muted, fontSize: 11 },
  infoValue: { marginTop: 5, color: '#344137', fontSize: 13, fontWeight: '700' },
  editForm: { gap: 15, marginTop: 12 },
  cancel: { paddingVertical: 2, color: colors.muted, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  security: { flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 13, padding: 14, backgroundColor: '#F8FAF7' },
  securityMark: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paleGreen },
  securityMarkText: { color: colors.green, fontSize: 15, fontWeight: '900' },
  securityCopy: { flex: 1 },
  securityTitle: { color: '#344137', fontSize: 12, fontWeight: '800' },
  securityText: { marginTop: 4, color: colors.muted, fontSize: 10, lineHeight: 14 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 20, backgroundColor: colors.paleGreen, paddingHorizontal: 8, paddingVertical: 6 },
  statusInactive: { backgroundColor: '#F1F2EF' },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#4B9B61' },
  statusDotInactive: { backgroundColor: '#9AA097' },
  statusText: { color: '#35794A', fontSize: 9, fontWeight: '800' },
  statusTextInactive: { color: '#7B8178' },
  signOut: { alignItems: 'center', marginTop: 18, paddingVertical: 13 },
  signOutText: { color: colors.red, fontSize: 13, fontWeight: '800' },
});
