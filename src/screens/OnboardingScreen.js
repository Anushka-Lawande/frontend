import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';

// ── Question definitions ──────────────────────────────────────────────
// Each question maps 1:1 to the spec: title, purpose (shown as a small
// hint under the title) and a set of options. Every option carries the
// short "recommended popup" message that flashes on screen right after
// the aspirant taps it, before auto-advancing to the next question.
function buildQuestions(name) {
  const firstName = (name || '').trim().split(' ')[0];
  return [
    {
      key: 'targetYear',
      title: firstName ? `Hi ${firstName} 👋 Which UPSC attempt are you targeting?` : 'Hi 👋 Which UPSC attempt are you targeting?',
      purpose: 'This helps us set the right pacing for your study plan.',
      options: [
        { value: '2026', label: '2026', emoji: '🚀', popup: 'Amazing! Fast-track preparation starts now 🚀' },
        { value: '2027', label: '2027', emoji: '📅', popup: 'Perfect! You have enough time for strong preparation 📚' },
        { value: '2028', label: '2028', emoji: '⏰', popup: 'Excellent! Long-term preparation builds strong fundamentals 🌱' },
        { value: 'later', label: 'Later / Still deciding', emoji: '⌛', popup: 'No worries 😊 Exploration is the first step.' },
      ],
    },
    {
      key: 'previousAttempts',
      title: 'Every UPSC topper starts somewhere 🚀',
      purpose: 'Tell us about your attempt journey so we can calibrate your strategy.',
      options: [
        { value: '0', label: 'No Attempts Yet', emoji: '🏁', popup: 'Fresh start, fresh opportunities 🌱' },
        { value: '1', label: '1 Attempt', emoji: '☝️', popup: 'Experience is your biggest advantage now 📘' },
        { value: '2', label: '2 Attempts', emoji: '✌️', popup: 'Consistency and analysis will change the game now 🔥' },
        { value: '3+', label: '3 or More Attempts', emoji: '📈', popup: 'Experience + right strategy = powerful comeback.' },
      ],
    },
    {
      key: 'currentStatus',
      title: 'Which best describes you right now?',
      purpose: 'This helps us personalise your daily schedule.',
      options: [
        { value: 'student', label: 'College Student', emoji: '🎓', popup: 'Your academic and career journey starts here.' },
        { value: 'professional', label: 'Working Professional', emoji: '💼', popup: 'Designed to support your professional growth.' },
        { value: 'aspirant', label: 'Full-time Aspirant', emoji: '📚', popup: 'Your path to success begins with consistency.' },
      ],
    },
    {
      key: 'discoverySource',
      title: 'How did you discover us?',
      purpose: 'This helps us understand what brought you here.',
      options: [
        { value: 'youtube', label: 'YouTube', emoji: '📺', popup: 'Great to know our content reached you on YouTube.' },
        { value: 'google', label: 'Google Search', emoji: '🔍', popup: "We're happy you found us through Google Search." },
        { value: 'instagram', label: 'Instagram', emoji: '📸', popup: "We're excited to have you from our Instagram community." },
        { value: 'telegram', label: 'Telegram', emoji: '✈️', popup: "We're pleased you connected via our Telegram updates." },
        { value: 'friend', label: 'From a Friend', emoji: '👥', popup: 'Referrals like yours help our community grow.' },
        { value: 'other', label: 'Other', emoji: '⚪', popup: 'Thank you for finding us.' },
      ],
    },
    {
      key: 'prepFocus',
      title: "What's your main focus right now?",
      purpose: "We'll route you to the most relevant content right away.",
      options: [
        { value: 'prelims', label: 'Prelims Revision', emoji: '🟩', popup: 'A strong revision strategy leads to better retention.' },
        { value: 'gs-syllabus', label: 'Completing GS Syllabus', emoji: '🎓', popup: 'Structured syllabus completion ensures better preparation.' },
        { value: 'mains-writing', label: 'Mains Answer Writing', emoji: '✍️', popup: 'Answer writing improves clarity and analytical thinking.' },
        { value: 'current-affairs', label: 'Current Affairs Coverage', emoji: '📰', popup: 'Staying updated strengthens overall exam performance.' },
        { value: 'exploring', label: 'Still Exploring', emoji: '🔍', popup: 'Exploration is the first step toward focused preparation.' },
      ],
    },
  ];
}

export default function OnboardingScreen() {
  const { user, saveProfile } = useAuth();
  const QUESTIONS = useRef(buildQuestions(user?.name)).current;

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [busy, setBusy] = useState(false);
  const [popup, setPopup] = useState(null); // { emoji, message }

  const slide = useRef(new Animated.Value(0)).current;
  const popupAnim = useRef(new Animated.Value(0)).current;

  const question = QUESTIONS[step];
  const isLast = step === QUESTIONS.length - 1;

  const animateStepIn = () => {
    slide.setValue(18);
    Animated.timing(slide, {
      toValue: 0,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const showPopup = (option) => {
    setPopup({ emoji: option.emoji, message: option.popup });
    popupAnim.setValue(0);
    Animated.spring(popupAnim, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 9 }).start();
  };

  const hidePopupAndAdvance = (nextAnswers) => {
    Animated.timing(popupAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start(() => {
      setPopup(null);
      if (isLast) {
        finish(nextAnswers);
      } else {
        setStep((s) => s + 1);
        animateStepIn();
      }
    });
  };

  const onSelect = (option) => {
    const nextAnswers = { ...answers, [question.key]: option.value };
    setAnswers(nextAnswers);
    showPopup(option);
    setTimeout(() => hidePopupAndAdvance(nextAnswers), 1000);
  };

  const goBack = () => {
    if (step === 0) return;
    setStep((s) => s - 1);
    animateStepIn();
  };

  const finish = async (finalAnswers) => {
    setBusy(true);
    await saveProfile({
      ...finalAnswers,
      onboardingComplete: true,
    });
    setBusy(false);
  };

  const stepStyle = {
    opacity: slide.interpolate({ inputRange: [0, 18], outputRange: [1, 0] }),
    transform: [{ translateX: slide }],
  };

  return (
    <View style={styles.screen}>
      <View style={styles.progressRow}>
        {QUESTIONS.map((q, i) => (
          <View
            key={q.key}
            style={[styles.progressDot, i <= step && styles.progressDotActive]}
          />
        ))}
      </View>

      {step > 0 && (
        <TouchableOpacity style={styles.backBtn} onPress={goBack} hitSlop={10}>
          <Ionicons name="chevron-back" size={20} color={colors.textGray} />
        </TouchableOpacity>
      )}

      <Animated.View style={[styles.body, stepStyle]}>
        <Text style={styles.question}>{question.title}</Text>
        <Text style={styles.hint}>{question.purpose}</Text>

        <View style={styles.optionsWrap}>
          {question.options.map((opt) => {
            const active = answers[question.key] === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                style={[styles.option, active && styles.optionActive]}
                onPress={() => onSelect(opt)}
                activeOpacity={0.85}
                disabled={busy}
              >
                <Text style={styles.optionEmoji}>{opt.emoji}</Text>
                <Text style={[styles.optionText, active && styles.optionTextActive]}>
                  {opt.label}
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={active ? colors.primaryBlue : colors.textLightGray}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      </Animated.View>

      <Text style={styles.stepCounter}>
        {step + 1} / {QUESTIONS.length}
      </Text>

      {!!popup && (
        <View style={styles.popupOverlay} pointerEvents="none">
          <Animated.View
            style={[
              styles.popupCard,
              {
                opacity: popupAnim,
                transform: [
                  { scale: popupAnim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) },
                  { translateY: popupAnim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) },
                ],
              },
            ]}
          >
            <LinearGradient
              colors={[colors.gradientStart, colors.gradientEnd]}
              style={styles.popupIconWrap}
            >
              <Text style={styles.popupEmoji}>{popup.emoji}</Text>
            </LinearGradient>
            <Text style={styles.popupText}>{popup.message}</Text>
          </Animated.View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingTop: 60, paddingHorizontal: 24 },
  progressRow: { flexDirection: 'row', gap: 8, marginBottom: 26 },
  progressDot: { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.border },
  progressDotActive: { backgroundColor: colors.primaryBlue },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  body: { flex: 1 },
  question: { fontSize: 21, fontWeight: '800', color: colors.textDark, lineHeight: 27 },
  hint: { fontSize: 13, color: colors.textGray, marginTop: 8, marginBottom: 24, lineHeight: 18 },
  optionsWrap: { gap: 10 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
    gap: 12,
  },
  optionActive: { borderColor: colors.primaryBlue, backgroundColor: colors.pillBlueBg },
  optionEmoji: { fontSize: 20 },
  optionText: { flex: 1, fontSize: 14.5, fontWeight: '600', color: colors.textDark },
  optionTextActive: { color: colors.primaryBlue },
  stepCounter: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: colors.textLightGray,
    marginBottom: 24,
  },
  popupOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(19,24,43,0.35)',
  },
  popupCard: {
    width: '78%',
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 22,
    elevation: 8,
  },
  popupIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  popupEmoji: { fontSize: 24 },
  popupText: { fontSize: 14.5, fontWeight: '700', color: colors.textDark, textAlign: 'center', lineHeight: 20 },
});

