import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Modal, StyleSheet, Animated, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import AnimatedPressable from './AnimatedPressable';

export default function StatDetailModal({ visible, onClose, icon, title, headline, subline, gradient, rows = [] }) {
  // The RN <Modal> itself is either mounted or not — it has no built-in
  // "animate out then unmount" behaviour. So we keep it mounted (`mounted`)
  // for the duration of the closing animation, and only unmount once the
  // fade/scale-out has actually finished. This is what makes closing feel
  // as smooth and deliberate as opening, instead of just vanishing.
  const [mounted, setMounted] = useState(visible);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.spring(progress, {
        toValue: 1,
        friction: 9,
        tension: 70,
        useNativeDriver: true,
      }).start();
    } else if (mounted) {
      Animated.timing(progress, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!mounted) return null;

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [30, 0] });
  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] });

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose}>
      <Pressable style={styles.backdropTouchable} onPress={onClose}>
        <Animated.View style={[styles.backdrop, { opacity: progress }]} />
      </Pressable>
      <View style={styles.centerWrap} pointerEvents="box-none">
        <Animated.View
          style={[styles.card, { opacity: progress, transform: [{ translateY }, { scale }] }]}
        >
          <LinearGradient colors={gradient || [colors.gradientStart, colors.gradientEnd]} style={styles.hero}>
            <AnimatedPressable style={styles.closeBtn} onPress={onClose} hitSlop={10} scaleTo={0.85}>
              <Ionicons name="close" size={18} color="#fff" />
            </AnimatedPressable>
            <Animated.View
              style={[
                styles.heroIconWrap,
                {
                  transform: [
                    {
                      scale: progress.interpolate({
                        inputRange: [0, 0.6, 1],
                        outputRange: [0.3, 1.15, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Ionicons name={icon} size={30} color="#fff" />
            </Animated.View>
            <Text style={styles.heroHeadline}>{headline}</Text>
            <Text style={styles.heroTitle}>{title}</Text>
            {subline ? <Text style={styles.heroSub}>{subline}</Text> : null}
          </LinearGradient>

          <View style={styles.body}>
            {rows.map((row, idx) => (
              <View key={idx} style={[styles.row, idx === rows.length - 1 && { borderBottomWidth: 0 }]}>
                <Text style={styles.rowLabel}>{row.label}</Text>
                <Text style={styles.rowValue}>{row.value}</Text>
              </View>
            ))}
          </View>

          <AnimatedPressable style={styles.doneBtn} onPress={onClose} scaleTo={0.96}>
            <Text style={styles.doneBtnText}>Got it</Text>
          </AnimatedPressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdropTouchable: { ...StyleSheet.absoluteFillObject },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,20,40,0.55)' },
  centerWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.white,
    borderRadius: 26,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
  },
  hero: { paddingTop: 26, paddingBottom: 22, paddingHorizontal: 22, alignItems: 'center' },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIconWrap: { marginBottom: 8 },
  heroHeadline: { fontSize: 34, fontWeight: '800', color: '#fff' },
  heroTitle: { fontSize: 14, fontWeight: '700', color: 'rgba(255,255,255,0.92)', marginTop: 2 },
  heroSub: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 6, textAlign: 'center' },
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLabel: { fontSize: 13.5, color: colors.textGray, fontWeight: '500' },
  rowValue: { fontSize: 13.5, color: colors.textDark, fontWeight: '700' },
  doneBtn: {
    margin: 18,
    marginTop: 10,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBtnText: { fontSize: 14, fontWeight: '700', color: colors.textDark },
});
