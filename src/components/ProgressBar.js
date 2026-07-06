import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';

const AnimatedGradient = Animated.createAnimatedComponent(LinearGradient);

export default function ProgressBar({
  percent = 0,
  height = 6,
  trackColor,
  colorsArr,
  duration = 900,
  delay = 0,
}) {
  const clamped = Math.min(Math.max(percent, 0), 100);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: clamped,
      duration,
      delay,
      useNativeDriver: false,
    }).start();
  }, [clamped]);

  const width = anim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  return (
    <View
      style={[
        styles.track,
        { height, backgroundColor: trackColor || colors.border },
      ]}
    >
      <AnimatedGradient
        colors={colorsArr || [colors.gradientStart, colors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.fill, { width, height }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: 10,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: 10,
  },
});
