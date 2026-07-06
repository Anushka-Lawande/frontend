import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTimer } from '../context/TimerContext';
import { colors } from '../theme/colors';
import FocusTimerCircle from './FocusTimerCircle';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const BUBBLE_SIZE = 64;
const EDGE_MARGIN = 8;
const TOP_LIMIT = 70;
const BOTTOM_LIMIT = SCREEN_H - 170;

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const s = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, '0');
  return `${m}:${s}`;
}

const PHASE_TEXT_COLOR = {
  normal: colors.textDark,
  warning: colors.timerWarning,
  critical: colors.timerCritical,
  done: colors.timerCritical,
};

// A small, draggable floating circle — like iOS's AssistiveTouch button —
// that overlays every screen in the app while a focus session is active.
// Tap it to reveal quick pause/resume/stop controls; drag it anywhere and
// it snaps to the nearest edge on release.
export default function GlobalFocusBar({ onPress }) {
  const { hasStarted, isRunning, remaining, phase, progressFraction, pause, resume, stop } =
    useTimer();
  const [expanded, setExpanded] = useState(false);

  const pan = useRef(
    new Animated.ValueXY({ x: SCREEN_W - BUBBLE_SIZE - EDGE_MARGIN, y: SCREEN_H * 0.42 })
  ).current;
  const dragStart = useRef({ x: 0, y: 0 });
  const expandAnim = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4,
      onPanResponderGrant: () => {
        pan.stopAnimation((value) => {
          dragStart.current = value;
        });
      },
      onPanResponderMove: (_, gesture) => {
        const nextX = dragStart.current.x + gesture.dx;
        const nextY = dragStart.current.y + gesture.dy;
        pan.setValue({
          x: Math.min(Math.max(nextX, EDGE_MARGIN), SCREEN_W - BUBBLE_SIZE - EDGE_MARGIN),
          y: Math.min(Math.max(nextY, TOP_LIMIT), BOTTOM_LIMIT),
        });
      },
      onPanResponderRelease: (_, gesture) => {
        const moved = Math.abs(gesture.dx) > 6 || Math.abs(gesture.dy) > 6;
        if (!moved) {
          setExpanded((e) => !e);
          return;
        }
        // Snap to whichever edge is closer.
        const currentX = dragStart.current.x + gesture.dx;
        const goRight = currentX + BUBBLE_SIZE / 2 > SCREEN_W / 2;
        Animated.spring(pan, {
          toValue: {
            x: goRight ? SCREEN_W - BUBBLE_SIZE - EDGE_MARGIN : EDGE_MARGIN,
            y: pan.y._value,
          },
          useNativeDriver: false,
          friction: 7,
        }).start();
      },
    })
  ).current;

  useEffect(() => {
    Animated.spring(expandAnim, {
      toValue: expanded ? 1 : 0,
      useNativeDriver: true,
      friction: 7,
    }).start();
  }, [expanded]);

  if (!hasStarted) return null;

  const ringColor = PHASE_TEXT_COLOR[phase] || PHASE_TEXT_COLOR.normal;

  return (
    <Animated.View
      style={[styles.wrap, { transform: pan.getTranslateTransform() }]}
      pointerEvents="box-none"
      {...panResponder.panHandlers}
    >
      {/* Expanded quick-controls, pop up above the bubble */}
      <Animated.View
        pointerEvents={expanded ? 'auto' : 'none'}
        style={[
          styles.controlsPop,
          {
            opacity: expandAnim,
            transform: [
              { scale: expandAnim.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) },
              { translateY: expandAnim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) },
            ],
          },
        ]}
      >
        <View style={styles.controlsCard}>
          <Text style={[styles.controlsTime, { color: ringColor }]}>{formatTime(remaining)}</Text>
          <Text style={styles.controlsLabel}>
            {phase === 'done' ? 'DONE' : isRunning ? 'FOCUSING' : 'PAUSED'}
          </Text>
          <View style={styles.controlsRow}>
            <TouchableOpacity
              style={styles.controlIconBtn}
              onPress={() => (isRunning ? pause() : resume())}
            >
              <Ionicons name={isRunning ? 'pause' : 'play'} size={16} color={colors.white} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.controlIconBtn, { backgroundColor: colors.timerCritical }]}
              onPress={() => {
                stop();
                setExpanded(false);
              }}
            >
              <Ionicons name="stop" size={15} color={colors.white} />
            </TouchableOpacity>
            {!!onPress && (
              <TouchableOpacity
                style={[styles.controlIconBtn, { backgroundColor: colors.primaryBlueDark }]}
                onPress={() => {
                  setExpanded(false);
                  onPress();
                }}
              >
                <Ionicons name="expand" size={14} color={colors.white} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Animated.View>

      <View style={styles.bubbleShadow}>
        <FocusTimerCircle size={BUBBLE_SIZE} strokeWidth={5} progress={progressFraction} phase={phase}>
          <Text style={[styles.bubbleTime, { color: ringColor }]} numberOfLines={1}>
            {formatTime(remaining)}
          </Text>
        </FocusTimerCircle>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    top: 0,
    zIndex: 999,
    elevation: 999,
    alignItems: 'center',
  },
  bubbleShadow: {
    backgroundColor: colors.white,
    borderRadius: BUBBLE_SIZE / 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 10,
  },
  bubbleTime: { fontSize: 11, fontWeight: '800' },
  controlsPop: {
    position: 'absolute',
    bottom: BUBBLE_SIZE + 10,
    alignSelf: 'center',
  },
  controlsCard: {
    backgroundColor: colors.primaryBlueDark,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    minWidth: 120,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  controlsTime: { fontSize: 18, fontWeight: '800' },
  controlsLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 2,
    marginBottom: 10,
  },
  controlsRow: { flexDirection: 'row', gap: 10 },
  controlIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
