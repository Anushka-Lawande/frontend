import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Animated } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Animated circular progress ring that counts its center number up from 0
// to `percent` while the stroke sweeps in, used to give the Mains hero card
// a "live" feel instead of a static badge.
export default function ScoreRing({
  size = 110,
  strokeWidth = 10,
  percent = 0,
  gradientColors = ['#fff', '#fff'],
  trackColor = 'rgba(255,255,255,0.25)',
  duration = 1400,
  delay = 150,
  label,
  valueSuffix = '%',
  textColor = '#fff',
  gradId = 'scoreRingGrad',
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const anim = useRef(new Animated.Value(0)).current;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const id = anim.addListener(({ value }) => setDisplay(Math.round(value)));
    Animated.timing(anim, {
      toValue: percent,
      duration,
      delay,
      useNativeDriver: false,
    }).start();
    return () => anim.removeListener(id);
  }, [percent]);

  const strokeDashoffset = anim.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
    extrapolate: 'clamp',
  });

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={gradientColors[0]} />
            <Stop offset="100%" stopColor={gradientColors[1]} />
          </LinearGradient>
        </Defs>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={{ alignItems: 'center' }}>
        <Text style={[styles.value, { color: textColor }]}>
          {display}
          <Text style={styles.suffix}>{valueSuffix}</Text>
        </Text>
        {label ? <Text style={[styles.label, { color: textColor }]}>{label}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  value: { fontSize: 24, fontWeight: '800' },
  suffix: { fontSize: 13, fontWeight: '700' },
  label: { fontSize: 10, fontWeight: '700', opacity: 0.85, marginTop: 2, letterSpacing: 0.5 },
});
