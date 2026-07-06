import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';

function FadeInRow({ delay = 0, style, children }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 380, delay, useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export default function SettingsScreen({ navigation }) {
  const [focusReminders, setFocusReminders] = useState(true);
  const [autoBlockApps, setAutoBlockApps] = useState(true);
  const [strictMode, setStrictMode] = useState(false);
  const [soundAlerts, setSoundAlerts] = useState(true);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <FadeInRow delay={0}>
          <Text style={styles.sectionLabel}>FOCUS MODE</Text>
        </FadeInRow>

        <FadeInRow delay={60} style={styles.card}>
          <>
            <TouchableOpacity
              style={styles.rowFull}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('FocusMode')}
            >
              <View style={styles.rowLeft}>
                <View style={[styles.iconWrap, { backgroundColor: colors.pillBlueBg }]}>
                  <Ionicons name="lock-closed-outline" size={17} color={colors.primaryBlue} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>Open Focus Mode</Text>
                  <Text style={styles.rowSub}>Choose apps to block while you study</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textLightGray} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <View style={styles.rowFull}>
              <View style={styles.rowLeft}>
                <View style={[styles.iconWrap, { backgroundColor: colors.pillOrangeBg }]}>
                  <Ionicons name="notifications-outline" size={17} color="#D97706" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>Focus reminders</Text>
                  <Text style={styles.rowSub}>Nudge me to start a session daily</Text>
                </View>
              </View>
              <Switch
                value={focusReminders}
                onValueChange={setFocusReminders}
                trackColor={{ false: colors.border, true: colors.pillBlueBg }}
                thumbColor={focusReminders ? colors.primaryBlue : '#fff'}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.rowFull}>
              <View style={styles.rowLeft}>
                <View style={[styles.iconWrap, { backgroundColor: '#DCFCE7' }]}>
                  <Ionicons name="apps-outline" size={17} color="#16A34A" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>Auto-block apps with timer</Text>
                  <Text style={styles.rowSub}>Start blocking selected apps the moment the focus timer starts</Text>
                </View>
              </View>
              <Switch
                value={autoBlockApps}
                onValueChange={setAutoBlockApps}
                trackColor={{ false: colors.border, true: colors.pillBlueBg }}
                thumbColor={autoBlockApps ? colors.primaryBlue : '#fff'}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.rowFull}>
              <View style={styles.rowLeft}>
                <View style={[styles.iconWrap, { backgroundColor: '#FEE2E2' }]}>
                  <Ionicons name="shield-outline" size={17} color="#DC2626" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>Strict mode</Text>
                  <Text style={styles.rowSub}>Can't stop a focus session early once started</Text>
                </View>
              </View>
              <Switch
                value={strictMode}
                onValueChange={setStrictMode}
                trackColor={{ false: colors.border, true: colors.pillBlueBg }}
                thumbColor={strictMode ? colors.primaryBlue : '#fff'}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.rowFull}>
              <View style={styles.rowLeft}>
                <View style={[styles.iconWrap, { backgroundColor: colors.tagIndigoBg }]}>
                  <Ionicons name="volume-high-outline" size={17} color={colors.tagIndigoText} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>Sound on timer alerts</Text>
                  <Text style={styles.rowSub}>Play a sound when a session finishes</Text>
                </View>
              </View>
              <Switch
                value={soundAlerts}
                onValueChange={setSoundAlerts}
                trackColor={{ false: colors.border, true: colors.pillBlueBg }}
                thumbColor={soundAlerts ? colors.primaryBlue : '#fff'}
              />
            </View>
          </>
        </FadeInRow>

        <FadeInRow delay={140}>
          <Text style={styles.sectionLabel}>GENERAL</Text>
        </FadeInRow>
        <FadeInRow delay={180} style={styles.card}>
          <View style={styles.rowFull}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrap, { backgroundColor: colors.border }]}>
                <Ionicons name="information-circle-outline" size={17} color={colors.textGray} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>App version</Text>
                <Text style={styles.rowSub}>1.4.4</Text>
              </View>
            </View>
          </View>
        </FadeInRow>
      </ScrollView>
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
  backBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: colors.textDark },
  scroll: { padding: 20, paddingTop: 4, paddingBottom: 60 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textLightGray,
    letterSpacing: 0.6,
    marginBottom: 10,
    marginTop: 6,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    paddingHorizontal: 16,
    marginBottom: 20,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  rowFull: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12, paddingRight: 10 },
  iconWrap: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 14, fontWeight: '700', color: colors.textDark },
  rowSub: { fontSize: 11.5, color: colors.textGray, marginTop: 2, lineHeight: 15 },
  divider: { height: 1, backgroundColor: colors.border },
});
