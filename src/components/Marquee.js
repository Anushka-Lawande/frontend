import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { colors } from '../theme/colors';

// A continuously auto-scrolling horizontal strip of chips. The content is
// rendered twice back-to-back and translated exactly one set-width per loop
// so the motion reads as an endless, seamless ticker.
export default function Marquee({ items = [], speed = 42 }) {
  const translateX = useRef(new Animated.Value(0)).current;
  const [setWidth, setSetWidth] = useState(0);
  const loopRef = useRef(null);

  useEffect(() => {
    if (!setWidth) return;
    translateX.setValue(0);
    loopRef.current = Animated.loop(
      Animated.timing(translateX, {
        toValue: -setWidth,
        duration: (setWidth / speed) * 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loopRef.current.start();
    return () => loopRef.current && loopRef.current.stop();
  }, [setWidth]);

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.row, { transform: [{ translateX }] }]}>
        {[...items, ...items].map((t, i) => (
          <View
            key={i}
            style={styles.chip}
            onLayout={
              i === items.length - 1
                ? (e) => {
                    const { x, width } = e.nativeEvent.layout;
                    setSetWidth(x + width + 10);
                  }
                : undefined
            }
          >
            <Text style={styles.text}>{t}</Text>
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 38, overflow: 'hidden' },
  row: { flexDirection: 'row', position: 'absolute', left: 0, top: 0 },
  chip: {
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  text: { fontSize: 12, fontWeight: '600', color: colors.textDark },
});
