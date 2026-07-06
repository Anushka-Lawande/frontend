import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProgressBar from '../components/ProgressBar';
import StatDetailModal from '../components/StatDetailModal';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { computeProfileCompletion } from '../utils/profileCompletion';
import { progressBreakdown, overallProgress } from '../data/homeData';

const MENU_ITEMS = [
  { key: 'settings', icon: 'construct-outline', label: 'Settings' },
  { key: 'bookmarks', icon: 'bookmark-outline', label: 'Bookmarks' },
  { key: 'help', icon: 'help-buoy-outline', label: 'Help & Support' },
  { key: 'terms', icon: 'reader-outline', label: 'Terms' },
  { key: 'rate', icon: 'thumbs-up-outline', label: 'Rate Us' },
  { key: 'feedback', icon: 'paper-plane-outline', label: 'Feedback' },
];

const SOCIALS = [
  { key: 'instagram', icon: 'logo-instagram', url: 'https://instagram.com' },
  { key: 'telegram', icon: 'paper-plane-outline', url: 'https://telegram.org' },
  { key: 'youtube', icon: 'logo-youtube', url: 'https://youtube.com' },
  { key: 'x', icon: 'logo-twitter', url: 'https://x.com' },
];

// Small helper: fades + slides a row in after `delay` ms.
function FadeInRow({ delay = 0, style, children }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 400,
      delay,
      useNativeDriver: true,
    }).start();
  }, []);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export default function ProfileScreen({ navigation }) {
  const { user, profile, logout } = useAuth();
  const { percent, filled, total, missing } = computeProfileCompletion(profile);
  const [progressModalVisible, setProgressModalVisible] = useState(false);

  const superPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(superPulse, { toValue: 1, duration: 1400, useNativeDriver: true }),
        Animated.timing(superPulse, { toValue: 0, duration: 1400, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const pulseScale = superPulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] });
  const pulseGlow = superPulse.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.35] });

  const displayName = profile?.name || user?.name || 'Your Name';
  const displayEmail = user?.email || '';

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);
  };

  const handleMenuPress = (key) => {
    if (key === 'settings') {
      navigation.navigate('Settings');
      return;
    }
    if (key === 'feedback' || key === 'help') {
      Alert.alert('Coming soon', 'This section is being polished. Check back shortly!');
    }
    // Bookmarks / Terms / Rate Us can be wired to their own
    // screens later — kept as gentle no-ops for now so nothing crashes.
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Completion bar */}
        <FadeInRow delay={0} style={styles.completionBar}>
          <View style={{ flex: 1 }}>
            <View style={styles.completionTopRow}>
              <Text style={styles.completionText}>
                Profile <Text style={styles.completionPercent}>{percent}%</Text> complete
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('EditProfile')} hitSlop={8}>
                <View style={styles.editLinkRow}>
                  <Text style={styles.editLink}>Edit</Text>
                  <Ionicons name="chevron-forward" size={14} color={colors.primaryBlue} />
                </View>
              </TouchableOpacity>
            </View>
            <View style={{ marginTop: 8 }}>
              <ProgressBar percent={percent} height={6} colorsArr={['#22C55E', '#16A34A']} duration={800} />
            </View>
          </View>
        </FadeInRow>

        {/* Identity card */}
        <FadeInRow delay={80} style={styles.identityCard}>
          <TouchableOpacity
            style={styles.identityRow}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('EditProfile')}
          >
            {profile?.photoUri ? (
              <Animated.Image source={{ uri: profile.photoUri }} style={styles.avatar} />
            ) : (
              <LinearGradient colors={[colors.gradientStart, colors.gradientEnd]} style={styles.avatar}>
                <Text style={styles.avatarInitial}>{displayName.trim().charAt(0).toUpperCase() || '?'}</Text>
              </LinearGradient>
            )}
            <View style={{ marginLeft: 14, flex: 1 }}>
              <Text style={styles.identityName} numberOfLines={1}>{displayName}</Text>
              <TouchableOpacity
                style={styles.editProfileRow}
                onPress={() => navigation.navigate('EditProfile')}
              >
                <Text style={styles.editProfileText}>Edit Profile</Text>
                <Ionicons name="chevron-forward" size={14} color={colors.textGray} />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </FadeInRow>

        {/* Join SUPER banner */}
        <FadeInRow delay={140}>
          <Animated.View style={{ transform: [{ scale: pulseScale }] }}>
            <TouchableOpacity activeOpacity={0.9}>
              <LinearGradient
                colors={['#6D5DF6', '#7C3AED']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.superBanner}
              >
                <Animated.View
                  style={[styles.superGlow, { opacity: pulseGlow }]}
                  pointerEvents="none"
                />
                <View style={styles.superIconWrap}>
                  <Ionicons name="flash" size={16} color="#7C3AED" />
                </View>
                <Text style={styles.superText}>Join SUPER</Text>
                <Ionicons name="chevron-forward" size={20} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </FadeInRow>

        {/* My Progress */}
        <FadeInRow delay={200}>
          <TouchableOpacity
            style={styles.rowCard}
            activeOpacity={0.85}
            onPress={() => setProgressModalVisible(true)}
          >
            <View style={styles.rowCardLeft}>
              <View style={[styles.rowIconWrap, { backgroundColor: colors.pillBlueBg }]}>
                <Ionicons name="stats-chart" size={17} color={colors.primaryBlue} />
              </View>
              <Text style={styles.rowLabel}>My Progress</Text>
            </View>
            <View style={styles.rowCardRight}>
              <Text style={styles.rowValuePreview}>{overallProgress.percent}%</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textLightGray} />
            </View>
          </TouchableOpacity>
        </FadeInRow>

        {/* Menu list */}
        <FadeInRow delay={240} style={styles.menuCard}>
          <>
            {MENU_ITEMS.map((item, idx) => (
              <TouchableOpacity
                key={item.key}
                style={[styles.menuRow, idx === MENU_ITEMS.length - 1 && { borderBottomWidth: 0 }]}
                activeOpacity={0.6}
                onPress={() => handleMenuPress(item.key)}
              >
                <View style={styles.rowCardLeft}>
                  <Ionicons name={item.icon} size={19} color={colors.textDark} style={{ width: 24 }} />
                  <Text style={styles.rowLabel}>{item.label}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textLightGray} />
              </TouchableOpacity>
            ))}
          </>
        </FadeInRow>

        {/* Social */}
        <FadeInRow delay={300} style={styles.socialCard}>
          <>
            <Text style={styles.socialTitle}>
              Join our <Text style={styles.socialHighlight}>#SuperCommunity</Text>
            </Text>
            <View style={styles.socialRow}>
              {SOCIALS.map((s) => (
                <TouchableOpacity
                  key={s.key}
                  style={styles.socialCircle}
                  activeOpacity={0.7}
                  onPress={() => Linking.openURL(s.url).catch(() => {})}
                >
                  <Ionicons name={s.icon} size={18} color={colors.textDark} />
                </TouchableOpacity>
              ))}
            </View>
          </>
        </FadeInRow>

        <FadeInRow delay={340}>
          <TouchableOpacity style={styles.logoutBtn} activeOpacity={0.8} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={18} color="#DC2626" />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </FadeInRow>

        <Text style={styles.version}>App Version 1.4.4</Text>
      </ScrollView>

      <StatDetailModal
        visible={progressModalVisible}
        onClose={() => setProgressModalVisible(false)}
        emoji="📊"
        title="My Progress"
        headline={`${overallProgress.percent}%`}
        subline={`Level ${overallProgress.level} · Next: Level ${overallProgress.level + 1}`}
        gradient={[colors.gradientStart, colors.gradientEnd]}
        rows={[
          { label: 'Chapters completed', value: `${progressBreakdown.completedChapters} / ${progressBreakdown.totalChapters}` },
          { label: 'Tests completed', value: progressBreakdown.testsCompleted },
          { label: 'Average score', value: `${progressBreakdown.avgScore}%` },
          { label: 'Hours studied', value: `${progressBreakdown.hoursStudied} hrs` },
          { label: 'Profile completeness', value: `${filled}/${total} fields (${percent}%)` },
        ]}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: colors.textDark },
  scroll: { padding: 20, paddingTop: 4, paddingBottom: 60 },

  completionBar: {
    backgroundColor: '#E7F9EE',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    marginBottom: 16,
  },
  completionTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  completionText: { fontSize: 13.5, color: colors.textDark, fontWeight: '600' },
  completionPercent: { color: '#16A34A', fontWeight: '800' },
  editLinkRow: { flexDirection: 'row', alignItems: 'center' },
  editLink: { fontSize: 13, fontWeight: '700', color: colors.primaryBlue, marginRight: 2 },

  identityCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  identityRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { color: '#fff', fontSize: 24, fontWeight: '800' },
  identityName: { fontSize: 19, fontWeight: '800', color: colors.textDark },
  editProfileRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  editProfileText: { fontSize: 13, color: colors.textGray, fontWeight: '600', marginRight: 2 },

  superBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 16,
    overflow: 'hidden',
  },
  superGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#fff',
  },
  superIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  superText: { flex: 1, color: '#fff', fontSize: 16, fontWeight: '800' },

  rowCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  rowCardLeft: { flexDirection: 'row', alignItems: 'center' },
  rowCardRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowLabel: { fontSize: 15, fontWeight: '600', color: colors.textDark, marginLeft: 4 },
  rowValuePreview: { fontSize: 13, fontWeight: '700', color: colors.primaryBlue },

  menuCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingHorizontal: 16,
    marginBottom: 16,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  socialCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 18,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  socialTitle: { fontSize: 14, color: colors.textDark, marginBottom: 14 },
  socialHighlight: { color: colors.primaryBlue, fontWeight: '700' },
  socialRow: { flexDirection: 'row', gap: 14 },
  socialCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    paddingVertical: 14,
    marginBottom: 16,
  },
  logoutText: { color: '#DC2626', fontWeight: '700', fontSize: 14 },
  version: { textAlign: 'center', fontSize: 11, color: colors.textLightGray, marginBottom: 20 },
});
