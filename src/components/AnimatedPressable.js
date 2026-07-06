import React, { useRef } from 'react';
import { Animated, Pressable } from 'react-native';

// A drop-in replacement for TouchableOpacity that gives every button in the
// app the same tactile, professional feel: it shrinks slightly and dims a
// touch on press-in, then springs back with a soft bounce on release —
// instead of the flat, un-animated tap you get from a plain TouchableOpacity.
//
// Usage is the same as TouchableOpacity:
//   <AnimatedPressable style={styles.btn} onPress={...}>
//     <Text>Start</Text>
//   </AnimatedPressable>
export default function AnimatedPressable({
  children,
  style,
  onPress,
  disabled,
  scaleTo = 0.85,
  hitSlop,
  ...rest
}) {
  const anim = useRef(new Animated.Value(1)).current;
  const fade = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.parallel([
      Animated.spring(anim, {
        toValue: scaleTo,
        useNativeDriver: true,
        speed: 30,
        bounciness: 0,
      }),
      Animated.timing(fade, {
        toValue: 0.7,
        duration: 80,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const onPressOut = () => {
    // Overshoot bounce (scale past 1 then settle) + fade back in — this is
    // what makes the tap feel "alive" and professional rather than just a
    // flat scale-down/scale-up.
    Animated.sequence([
      Animated.spring(anim, {
        toValue: 1.06,
        useNativeDriver: true,
        speed: 20,
        bounciness: 8,
      }),
      Animated.spring(anim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 4,
        tension: 160,
      }),
    ]).start();

    Animated.timing(fade, {
      toValue: 1,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={disabled}
      hitSlop={hitSlop}
      {...rest}
    >
      <Animated.View
        style={[
          style,
          { transform: [{ scale: anim }], opacity: disabled ? 0.5 : fade },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
