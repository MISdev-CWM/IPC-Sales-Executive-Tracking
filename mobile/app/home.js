import { useEffect, useState } from 'react';
import { Redirect, router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../src/auth/AuthContext';
import { BrandMark, BottomNav, colors, Label, Surface } from '../src/components/UI';

export default function HomeScreen() {
  const { session, apiRequest } = useAuth();
  const [profile, setProfile] = useState(session?.user || null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!session) return;
    apiRequest('/users/profile')
      .then(({ user }) => setProfile(user))
      .catch((requestError) => setError(requestError.message));
  }, [apiRequest, session]);

  if (!session) return <Redirect href="/login" />;

  async function refresh() {
    setRefreshing(true);
    setError('');
    try {
      const { user } = await apiRequest('/users/profile');
      setProfile(user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setRefreshing(false);
    }
  }

  const firstName = profile?.fullName?.trim().split(/\s+/)[0] || 'there';
  const initials = profile?.fullName?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'U';

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.green} />}
        >
          <View style={styles.header}>
            <BrandMark compact />
            <Pressable accessibilityRole="button" accessibilityLabel="Open profile" onPress={() => router.push('/profile')} style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </Pressable>
          </View>
          <Text style={styles.date}>{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}</Text>
          <Text style={styles.greeting}>Good day, {firstName}</Text>
          <Text style={styles.intro}>Your sales workspace, all in one place.</Text>

          <View style={styles.hero}>
            <View style={styles.heroTop}>
              <View style={styles.heroBadge}><View style={styles.badgeDot} /><Text style={styles.badgeText}>EXECUTIVE WORKSPACE</Text></View>
              <Text style={styles.heroMark}>IPC</Text>
            </View>
            <Text style={styles.heroTitle}>Ready for the day.</Text>
            <Text style={styles.heroSub}>Stay connected with your team and keep your account details up to date.</Text>
            <Pressable accessibilityRole="button" onPress={() => router.push('/profile')} style={styles.heroButton}>
              <Text style={styles.heroButtonText}>View my profile</Text>
              <Text style={styles.arrow}>›</Text>
            </Pressable>
          </View>

          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>Account overview</Text>
            <Text style={styles.sectionCaption}>LIVE PROFILE</Text>
          </View>
          <View style={styles.stats}>
            <Surface style={styles.statCard}>
              <Label>EMPLOYEE ID</Label>
              <Text style={styles.statValue}>{profile?.employeeId || '—'}</Text>
              <Text style={styles.statNote}>Your team identifier</Text>
            </Surface>
            <Surface style={styles.statCard}>
              <Label>ACCOUNT STATUS</Label>
              <View style={styles.statusRow}>
                <View style={[styles.statusDot, { backgroundColor: profile?.status ? '#4B9B61' : '#9AA097' }]} />
                <Text style={styles.statValue}>{profile?.status ? 'Active' : 'Inactive'}</Text>
              </View>
              <Text style={styles.statNote}>Managed by your admin</Text>
            </Surface>
          </View>

          <Surface style={styles.activity}>
            <View style={styles.activityIcon}><Text style={styles.activityIconText}>↗</Text></View>
            <View style={styles.activityCopy}>
              <Label>FIELD ACTIVITY</Label>
              <Text style={styles.activityTitle}>Visit tracking is not connected yet</Text>
              <Text style={styles.activityDescription}>This app currently syncs your account with IPC Sales. Shop visits and check-ins need an API feature before they can be recorded here.</Text>
            </View>
          </Surface>

          <Pressable accessibilityRole="button" onPress={() => router.push('/profile')} style={styles.profileLink}>
            <View>
              <Text style={styles.profileLinkTitle}>Your profile</Text>
              <Text style={styles.profileLinkText}>Review your contact information</Text>
            </View>
            <Text style={styles.profileArrow}>›</Text>
          </Pressable>
          <View style={styles.bottomSpace} />
        </ScrollView>
        <BottomNav active="home" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 22, paddingTop: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 },
  avatar: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: '#DCEADD' },
  avatarText: { color: colors.greenDark, fontSize: 13, fontWeight: '800' },
  date: { color: colors.green, fontSize: 9, fontWeight: '800', letterSpacing: 1.4 },
  greeting: { marginTop: 9, color: colors.ink, fontSize: 28, fontWeight: '800', letterSpacing: -0.8 },
  intro: { marginTop: 4, color: colors.muted, fontSize: 14 },
  hero: { marginTop: 25, borderRadius: 22, backgroundColor: colors.greenDark, padding: 21, overflow: 'hidden' },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroBadge: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderColor: '#557360', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  badgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#8FCE9F' },
  badgeText: { color: '#C6D9C9', fontSize: 8, fontWeight: '800', letterSpacing: 1 },
  heroMark: { color: '#66806E', fontSize: 12, fontWeight: '900', letterSpacing: 2 },
  heroTitle: { marginTop: 22, color: colors.white, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  heroSub: { marginTop: 7, maxWidth: 285, color: '#C2D0C4', fontSize: 13, lineHeight: 20 },
  heroButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 20, borderRadius: 11, backgroundColor: colors.white, paddingHorizontal: 14, paddingVertical: 11 },
  heroButtonText: { color: colors.greenDark, fontSize: 12, fontWeight: '800' },
  arrow: { color: colors.greenDark, fontSize: 18, lineHeight: 19 },
  error: { marginTop: 15, borderRadius: 11, backgroundColor: '#FFF3F0', color: colors.red, padding: 12, fontSize: 12, lineHeight: 18 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 25, marginBottom: 12 },
  sectionTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  sectionCaption: { color: '#8A948A', fontSize: 8, fontWeight: '800', letterSpacing: 1.1 },
  stats: { flexDirection: 'row', gap: 11 },
  statCard: { flex: 1, minHeight: 115, padding: 14 },
  statValue: { marginTop: 12, color: colors.ink, fontSize: 17, fontWeight: '800' },
  statNote: { marginTop: 5, color: colors.muted, fontSize: 10 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginTop: 12 },
  activity: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginTop: 14, padding: 15, backgroundColor: '#F8FAF7' },
  activityIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: colors.paleGreen, alignItems: 'center', justifyContent: 'center' },
  activityIconText: { color: colors.green, fontSize: 17, fontWeight: '800' },
  activityCopy: { flex: 1 },
  activityTitle: { marginTop: 7, color: '#344137', fontSize: 13, fontWeight: '800' },
  activityDescription: { marginTop: 5, color: colors.muted, fontSize: 11, lineHeight: 17 },
  profileLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, borderWidth: 1, borderColor: colors.line, borderRadius: 16, backgroundColor: colors.white, paddingHorizontal: 16, paddingVertical: 15 },
  profileLinkTitle: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  profileLinkText: { marginTop: 4, color: colors.muted, fontSize: 11 },
  profileArrow: { color: colors.green, fontSize: 23 },
  bottomSpace: { height: 15 },
});
