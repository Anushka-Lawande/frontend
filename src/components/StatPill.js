import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function StatPill({ icon, iconColor, value, bg, onPress, delay = 0 }) {
  const mountAnim = useRef(new Animated.Value(0)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(mountAnim, {
      toValue: 1,
      delay,
      friction: 6,
      tension: 60,
      useNativeDriver: true,
    }).start();
  }, []);

  const onPressIn = () => {
    Animated.spring(pressAnim, {
      toValue: 0.82,
      useNativeDriver: true,
      speed: 30,
      bounciness: 0,
    }).start();
  };

  const onPressOut = () => {
    // Punchy overshoot bounce + a quick icon "wiggle" so the tap feels
    // deliberate and alive, not just a plain scale-back.
    Animated.sequence([
      Animated.spring(pressAnim, {
        toValue: 1.12,
        useNativeDriver: true,
        speed: 20,
        bounciness: 10,
      }),
      Animated.spring(pressAnim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 4,
        tension: 180,
      }),
    ]).start();

    rotateAnim.setValue(0);
    Animated.sequence([
      Animated.timing(rotateAnim, { toValue: 1, duration: 90, useNativeDriver: true }),
      Animated.timing(rotateAnim, { toValue: -1, duration: 90, useNativeDriver: true }),
      Animated.timing(rotateAnim, { toValue: 0, duration: 90, useNativeDriver: true }),
    ]).start();
  };

  const scale = Animated.multiply(
    mountAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }),
    pressAnim
  );
  const rotate = rotateAnim.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-12deg', '0deg', '12deg'] });

  return (
    <Pressable onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut} disabled={!onPress}>
      <Animated.View
        style={[
          styles.pill,
          { backgroundColor: bg, opacity: mountAnim, transform: [{ scale }] },
        ]}
      >
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Ionicons name={icon} size={15} color={iconColor} style={styles.icon} />
        </Animated.View>
        <Text style={styles.text}>{value}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    marginLeft: 8,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
    color: '#13182B',
  },
});
