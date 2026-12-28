import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const insets = useSafeAreaInsets();
  const { points, level } = useAuth();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
      <View style={styles.brand}>
        <Logo size={30} showName={false} light />
        <Text style={styles.title}>EcoScore</Text>
      </View>
      <Text style={styles.subtitle}>Coleta Seletiva em Fortaleza</Text>
      <View style={styles.statusBox}>
        <Text style={styles.statusText}>XP Total: {points} pts</Text>
        <View style={styles.badge}>
          <Ionicons name={level.icon} size={13} color="#ffffff" />
          <Text style={styles.badgeText}>{level.name}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.accent },
  subtitle: { fontSize: 14, color: colors.accentLight, marginTop: 2 },
  statusBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
  },
  statusText: { color: '#ffffff', fontWeight: '600', fontSize: 14 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: { color: '#ffffff', fontSize: 12, fontWeight: 'bold' },
});
