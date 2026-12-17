import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAuth } from '../src/auth/AuthContext';
import { colors } from '../src/components/UI';

export default function Index() {
  const { session, ready, storageError } = useAuth();

  if (storageError) return <Redirect href="/login" />;
  if (!ready) {
    return <View style={styles.center}><ActivityIndicator color={colors.green} /></View>;
  }
  return <Redirect href={session ? '/home' : '/login'} />;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
});
