import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Modal, Alert, ActivityIndicator, Image, Animated, Easing,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import ScoreRing from '../components/ScoreRing';
import Marquee from '../components/Marquee';
import { progressBreakdown, streakBreakdown } from '../data/homeData';
import { colors } from '../theme/colors';

const OPTIONAL_SUBJECTS = [
  'PSIR', 'Sociology', 'History', 'Anthropology', 'Geography',
  'Public Administration', 'Philosophy', 'Economics', 'Mathematics',
  'Physics', 'Chemistry', 'Zoology', 'Botany', 'Law',
  'Medical Science', 'Agriculture', 'Statistics', 'Management',
  'Literature (Marathi)', 'Literature (Hindi)', 'Literature (English)',
];

const QUICK_PAPERS = [
  { id: 'gs1', label: 'GS 1', icon: 'earth-outline', bg: colors.tagTealBg, fg: colors.tagTealText },
  { id: 'gs2', label: 'GS 2', icon: 'people-outline', bg: colors.tagIndigoBg, fg: colors.tagIndigoText },
  { id: 'gs3', label: 'GS 3', icon: 'leaf-outline', bg: colors.tagGreenBg, fg: colors.tagGreenText },
  { id: 'gs4', label: 'GS 4', note: 'Ethics', icon: 'heart-outline', bg: colors.tagPinkBg, fg: colors.tagPinkText },
  { id: 'essay', label: 'Essay', icon: 'create-outline', bg: colors.tagYellowBg, fg: colors.tagYellowText },
  { id: 'optional', label: 'Optional', icon: 'library-outline', bg: colors.tagPurpleBg, fg: colors.tagPurpleText },
];

const TICKER_ITEMS = [
  '🎯 GS2 answer just scored 8/10',
  '🔥 7-day evaluation streak unlocked',
  '✍️ Essay evaluated in 12 seconds',
  '⭐ Avg score up 6% this week',
  '📄 240+ answers evaluated today',
];

// Soft, slowly drifting color blob used purely for background motion —
// no text or interaction, just gives the header some life.
function FloatingBlob({ size, top, left, right, color, duration = 4200, delay = 0 }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration, delay, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -16] });
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute', top, left, right,
        width: size, height: size, borderRadius: size / 2,
        backgroundColor: color, opacity: 0.35,
        transform: [{ translateY }, { scale }],
      }}
    />
  );
}

// A tiny icon that gently bobs up and down forever — used as a decorative
// accent floating around the hero card.
function BobbingIcon({ name, size = 16, color, style, duration = 1800, delay = 0 }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration, delay, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });
  const rotate = anim.interpolate({ inputRange: [0, 1], outputRange: ['-6deg', '6deg'] });

  return (
    <Animated.View style={[{ position: 'absolute', transform: [{ translateY }, { rotate }] }, style]}>
      <Ionicons name={name} size={size} color={color} />
    </Animated.View>
  );
}

// Soft, slowly breathing glow sitting behind the hero card — gives the card
// a sense of depth/light source instead of a flat gradient rectangle.
function AuroraGlow() {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 3400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 3400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const scale1 = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] });
  const opacity1 = anim.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.25] });
  const scale2 = anim.interpolate({ inputRange: [0, 1], outputRange: [1.15, 0.95] });
  const opacity2 = anim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.55] });

  return (
    <View style={styles.auroraWrap} pointerEvents="none">
      <Animated.View style={[styles.auroraBlob, { backgroundColor: colors.gradientEnd, transform: [{ scale: scale1 }], opacity: opacity1 }]} />
      <Animated.View style={[styles.auroraBlob, styles.auroraBlobB, { backgroundColor: '#FDE68A', transform: [{ scale: scale2 }], opacity: opacity2 }]} />
    </View>
  );
}

// A ring that continuously expands outward and fades — draws the eye to a
// small icon as a "there's something live here" cue.
function PulseRing({ color = colors.primaryBlue, size = 30 }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(anim, { toValue: 1, duration: 1800, easing: Easing.out(Easing.ease), useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] });
  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] });

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute', width: size, height: size, borderRadius: size / 2,
        borderWidth: 1.5, borderColor: color,
        transform: [{ scale }], opacity,
      }}
    />
  );
}

export default function MainsScreen() {
  // step: null | 'paper' | 'optional' | 'tips' | 'upload'
  const [step, setStep] = useState(null);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [uploading, setUploading] = useState(false);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const chipsAnim = useRef(new Animated.Value(0)).current;
  const cardsAnim = useRef(new Animated.Value(0)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(120, [
      Animated.timing(headerAnim, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(chipsAnim, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(cardsAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.timing(spinAnim, { toValue: 1, duration: 3200, easing: Easing.linear, useNativeDriver: true })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.045, duration: 850, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 850, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(shineAnim, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(shineAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.delay(1400),
      ])
    ).start();
  }, []);

  const headerStyle = {
    opacity: headerAnim,
    transform: [
      { translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] }) },
    ],
  };
  const chipsStyle = {
    opacity: chipsAnim,
    transform: [
      { translateY: chipsAnim.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) },
    ],
  };
  const cardsStyle = {
    opacity: cardsAnim,
    transform: [
      { translateY: cardsAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) },
    ],
  };
  const spin = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const shineTranslate = shineAnim.interpolate({ inputRange: [0, 1], outputRange: [-160, 220] });

  const reset = () => {
    setStep(null);
    setSelectedPaper(null);
  };

  const onQuickPaperPress = (paper) => {
    if (paper.id === 'optional') {
      setStep('optional');
      return;
    }
    setSelectedPaper(paper.label + (paper.note ? ` (${paper.note})` : ''));
    setStep('tips');
  };

  // Camera
  const handleCamera = async () => {
    try {
      const ImagePicker = await import('expo-image-picker').catch(() => null);
      if (!ImagePicker) { Alert.alert('Install needed', 'Run: npx expo install expo-image-picker'); return; }
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Permission Denied', 'Camera permission is required.'); return; }
      const result = await ImagePicker.launchCameraAsync({ quality: 0.85 });
      if (!result.canceled) {
        setUploading(true);
        setTimeout(() => { setUploading(false); Alert.alert('✅ Uploaded', 'Photo captured!'); reset(); }, 1500);
      }
    } catch (e) { Alert.alert('Error', e.message); }
  };

  // Gallery
  const handleGallery = async () => {
    try {
      const ImagePicker = await import('expo-image-picker').catch(() => null);
      if (!ImagePicker) { Alert.alert('Install needed', 'Run: npx expo install expo-image-picker'); return; }
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Permission Denied', 'Gallery permission is required.'); return; }
      const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.85 });
      if (!result.canceled) {
        setUploading(true);
        setTimeout(() => { setUploading(false); Alert.alert('✅ Uploaded', 'Image selected!'); reset(); }, 1500);
      }
    } catch (e) { Alert.alert('Error', e.message); }
  };

  // PDF
  const handlePDF = async () => {
    try {
      const DocPicker = await import('expo-document-picker').catch(() => null);
      if (!DocPicker) { Alert.alert('Install needed', 'Run: npx expo install expo-document-picker'); return; }
      const result = await DocPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
      if (!result.canceled && result.assets?.length > 0) {
        setUploading(true);
        setTimeout(() => { setUploading(false); Alert.alert('✅ Uploaded', `PDF: ${result.assets[0].name}`); reset(); }, 1500);
      }
    } catch (e) { Alert.alert('Error', e.message); }
  };

  // ── MODAL 1: Choose Paper ──────────────────────────────────────────────────
  const renderPaperModal = () => (
    <Modal visible={step === 'paper'} transparent animationType="slide" onRequestClose={reset}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.sheetHeader}>
            <TouchableOpacity onPress={reset} hitSlop={12}>
              <Ionicons name="close" size={22} color={colors.textDark} />
            </TouchableOpacity>
            <Text style={styles.sheetTitle}>Choose Paper</Text>
            <View style={{ width: 22 }} />
          </View>

          {/* GS Papers */}
          {[
            { id: 'gs1', label: 'GS 1' },
            { id: 'gs2', label: 'GS 2' },
            { id: 'gs3', label: 'GS 3' },
            { id: 'gs4', label: 'GS 4', note: '(Ethics)' },
            { id: 'essay', label: 'Essay' },
          ].map(p => (
            <TouchableOpacity
              key={p.id}
              style={styles.paperItem}
              onPress={() => { setSelectedPaper(p.label + (p.note ? ' ' + p.note : '')); setStep('tips'); }}
            >
              <Text style={styles.paperItemText}>{p.label}</Text>
              {p.note && <Text style={styles.paperItemNote}> {p.note}</Text>}
            </TouchableOpacity>
          ))}

          {/* Optional row → goes to optional list */}
          <TouchableOpacity style={[styles.paperItem, styles.paperItemOptional]} onPress={() => setStep('optional')}>
            <Text style={styles.paperItemText}>Optional</Text>
            <View style={{ flex: 1 }} />
            <Text style={styles.paperItemSubCount}>(7 Subjects)</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textGray} style={{ marginLeft: 4 }} />
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // ── MODAL 2: Optional Subjects ─────────────────────────────────────────────
  const renderOptionalModal = () => (
    <Modal visible={step === 'optional'} transparent animationType="slide" onRequestClose={() => setStep('paper')}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <TouchableOpacity onPress={() => setStep('paper')} hitSlop={12}>
              <Ionicons name="arrow-back" size={22} color={colors.textDark} />
            </TouchableOpacity>
            <Text style={styles.sheetTitle}>Paper: Optional</Text>
            <View style={{ width: 22 }} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
            {OPTIONAL_SUBJECTS.map(s => (
              <TouchableOpacity
                key={s}
                style={styles.paperItem}
                onPress={() => { setSelectedPaper('Optional: ' + s); setStep('tips'); }}
              >
                <Text style={styles.paperItemText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  // ── MODAL 3: Tips / Answer Evaluation ─────────────────────────────────────
  const renderTipsModal = () => (
    <Modal visible={step === 'tips'} transparent animationType="slide" onRequestClose={() => setStep('paper')}>
      <View style={styles.overlay}>
        <View style={[styles.sheet, { paddingBottom: 30 }]}>
          <View style={styles.sheetHeader}>
            <TouchableOpacity onPress={() => setStep(selectedPaper?.startsWith('Optional') ? 'optional' : 'paper')} hitSlop={12}>
              <Ionicons name="arrow-back" size={22} color={colors.textDark} />
            </TouchableOpacity>
            <Text style={styles.sheetTitle}>Answer Evaluation</Text>
            <View style={{ width: 22 }} />
          </View>

          {/* Two example cards */}
          <View style={styles.tipsCardsRow}>
            {/* Good example */}
            <View style={[styles.tipsCard, styles.tipsCardGood]}>
              <Text style={styles.tipsCardText}>
                {'AI- Regionalism is the expression of a common sense of identity & purpose by people within a specific geographical region...'}
              </Text>
              <View style={styles.tipsCardBadge}>
                <Ionicons name="checkmark" size={16} color="#fff" />
              </View>
            </View>

            {/* Bad example */}
            <View style={[styles.tipsCard, styles.tipsCardBad]}>
              <Text style={styles.tipsCardText}>
                {'Please in about 500 words write on the reasons for the American Revolution highlighting the causes...\n\nAns- The British harassment created an environment of resentment...'}
              </Text>
              <View style={[styles.tipsCardBadge, styles.tipsCardBadgeBad]}>
                <Ionicons name="close" size={16} color="#fff" />
              </View>
            </View>
          </View>

          {/* Tips text */}
          <View style={styles.tipsMsgRow}>
            <View style={styles.tipsMsgGood}>
              <Text style={styles.tipsMsgText}>Write <Text style={styles.tipsBold}>clearly</Text> and maintain enough <Text style={styles.tipsBold}>spacing</Text> between the lines</Text>
            </View>
            <View style={styles.tipsMsgBad}>
              <Text style={styles.tipsMsgText}>Do not add any <Text style={styles.tipsBold}>extra text</Text> there apart from your answer</Text>
            </View>
          </View>

          {/* Don't show again */}
          <TouchableOpacity style={styles.dontShowRow} onPress={() => setDontShowAgain(!dontShowAgain)}>
            <View style={[styles.checkbox, dontShowAgain && styles.checkboxChecked]}>
              {dontShowAgain && <Ionicons name="checkmark" size={12} color="#fff" />}
            </View>
            <Text style={styles.dontShowText}>Don't show this message again</Text>
          </TouchableOpacity>

          {/* Continue */}
          <TouchableOpacity style={styles.continueBtn} onPress={() => setStep('upload')} activeOpacity={0.85}>
            <Text style={styles.continueBtnText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // ── MODAL 4: Upload Answer ─────────────────────────────────────────────────
  const renderUploadModal = () => (
    <Modal visible={step === 'upload'} transparent animationType="slide" onRequestClose={() => setStep('tips')}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <TouchableOpacity onPress={() => setStep('tips')} hitSlop={12}>
              <Ionicons name="close" size={22} color={colors.textDark} />
            </TouchableOpacity>
            <Text style={styles.sheetTitle}>Upload Answer</Text>
            <View style={{ width: 22 }} />
          </View>

          <TouchableOpacity style={styles.uploadItem} onPress={handleCamera} disabled={uploading}>
            <View style={styles.uploadIcon}>
              {uploading ? <ActivityIndicator color={colors.primaryBlue} /> : <Ionicons name="camera-outline" size={24} color={colors.textDark} />}
            </View>
            <Text style={styles.uploadItemText}>Open Camera</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.uploadItem} onPress={handleGallery} disabled={uploading}>
            <View style={styles.uploadIcon}>
              {uploading ? <ActivityIndicator color={colors.primaryBlue} /> : <Ionicons name="image-outline" size={24} color={colors.textDark} />}
            </View>
            <Text style={styles.uploadItemText}>Browse Gallery</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.uploadItem} onPress={handlePDF} disabled={uploading}>
            <View style={styles.uploadIcon}>
              {uploading ? <ActivityIndicator color={colors.primaryBlue} /> : <Ionicons name="document-outline" size={24} color={colors.textDark} />}
            </View>
            <Text style={styles.uploadItemText}>Upload PDF</Text>
            <View style={styles.newBadge}><Text style={styles.newBadgeText}>NEW</Text></View>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // ── MAIN SCREEN ───────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Decorative floating header */}
        <View style={styles.blobZone} pointerEvents="none">
          <FloatingBlob size={90} top={-30} right={-20} color={colors.tagPurpleBg} duration={4200} />
          <FloatingBlob size={60} top={30} left={-10} color={colors.tagGreenBg} duration={3600} delay={300} />
          <FloatingBlob size={44} top={-6} right={90} color={colors.pillYellowBg} duration={3000} delay={600} />
        </View>

        {/* Header */}
        <Animated.View style={[styles.headerTopRow, headerStyle]}>
          <View style={styles.badge}>
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
              <Ionicons name="sparkles" size={13} color={colors.tagGreenText} />
            </Animated.View>
            <Text style={styles.badgeText}>AI Evaluation</Text>
          </View>
          <TouchableOpacity style={styles.upgradeRow} activeOpacity={0.7}>
            <Text style={styles.upgradeText}>Upgrade</Text>
            <Ionicons name="chevron-forward" size={14} color={colors.tagPurpleText} />
          </TouchableOpacity>
        </Animated.View>

        <Animated.View style={headerStyle}>
          <Text style={styles.heading}>
            Perfect your <Text style={styles.headingBlue}>Mains{'\n'}answers</Text>
          </Text>
          <Text style={styles.sub}>Get instant, structured feedback — just like a real UPSC evaluator.</Text>
        </Animated.View>

        {/* Quick paper chips */}
        <Animated.View style={chipsStyle}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {QUICK_PAPERS.map((p, i) => (
              <ChipButton key={p.id} paper={p} index={i} onPress={() => onQuickPaperPress(p)} />
            ))}
          </ScrollView>
        </Animated.View>

        {/* Hero: live score ring */}
        <Animated.View style={[cardsStyle, { position: 'relative' }]}>
          <AuroraGlow />
          <LinearGradient colors={[colors.gradientStart, colors.gradientEnd]} style={styles.heroCard}>
            <BobbingIcon name="sparkles" size={16} color="rgba(255,255,255,0.7)" style={{ top: 10, right: 18 }} duration={2000} />
            <BobbingIcon name="pencil" size={14} color="rgba(255,255,255,0.6)" style={{ bottom: 14, left: 16 }} duration={2400} delay={400} />

            <Text style={styles.heroLabel}>YOUR EVALUATION SNAPSHOT</Text>

            <View style={styles.heroRow}>
              <ScoreRing
                size={112}
                strokeWidth={9}
                percent={progressBreakdown.avgScore}
                gradientColors={['#ffffff', '#FDE68A']}
                label="AVG SCORE"
              />

              <View style={styles.heroStats}>
                <HeroStatLine
                  icon="document-text"
                  value={progressBreakdown.testsCompleted}
                  label="Papers Evaluated"
                  delay={200}
                />
                <HeroStatLine
                  icon="flame"
                  value={streakBreakdown.current}
                  label="Day Streak"
                  suffix="d"
                  delay={380}
                />
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Ticker */}
        <Animated.View style={[{ marginBottom: 16 }, cardsStyle]}>
          <Marquee items={TICKER_ITEMS} />
        </Animated.View>

        {/* Evaluate card */}
        <Animated.View style={[styles.evalCard, cardsStyle]}>
          <Animated.View style={[styles.evalIconWrap, { transform: [{ scale: pulseAnim }] }]}>
            <Ionicons name="document-text" size={22} color={colors.primaryBlue} />
          </Animated.View>
          <Text style={styles.evalTitle}>Instant Answer Evaluation</Text>
          <Text style={styles.evalSubtitle}>Upload your answer and get a detailed, examiner-style breakdown in seconds</Text>

          <Animated.View style={{ width: '100%', transform: [{ scale: pulseAnim }] }}>
            <AnimatedPressable style={styles.evalBtn} onPress={() => setStep('paper')}>
              <View style={styles.shineClip} pointerEvents="none">
                <Animated.View style={[styles.shine, { transform: [{ translateX: shineTranslate }, { rotate: '20deg' }] }]} />
              </View>
              <Ionicons name="create-outline" size={18} color="#fff" />
              <Text style={styles.evalBtnText}>Evaluate Answer</Text>
            </AnimatedPressable>
          </Animated.View>

          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.sampleLink}>Try Sample Evaluation</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Info */}
        <Animated.View style={[styles.infoCard, cardsStyle]}>
          <View style={styles.infoIconWrap}>
            <PulseRing color={colors.primaryBlue} size={30} />
            <Ionicons name="information-circle" size={18} color={colors.primaryBlue} />
          </View>
          <Text style={styles.infoText}>
            Upload a photo or PDF of your answer. AI checks structure, content depth, examples and gives a score with feedback.
          </Text>
        </Animated.View>
      </ScrollView>

      {renderPaperModal()}
      {renderOptionalModal()}
      {renderTipsModal()}
      {renderUploadModal()}
    </SafeAreaView>
  );
}

// A single quick-select paper chip that springs in on mount and bounces on
// tap (via AnimatedPressable), taking the user straight into the flow.
function ChipButton({ paper, index, onPress }) {
  const mountAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(mountAnim, {
      toValue: 1,
      delay: index * 80,
      friction: 6,
      tension: 60,
      useNativeDriver: true,
    }).start();
  }, []);

  const scale = mountAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });

  return (
    <Animated.View style={{ opacity: mountAnim, transform: [{ scale }] }}>
      <AnimatedPressable style={[styles.chip, { backgroundColor: paper.bg }]} onPress={onPress}>
        <Ionicons name={paper.icon} size={15} color={paper.fg} />
        <Text style={[styles.chipText, { color: paper.fg }]}>{paper.label}</Text>
      </AnimatedPressable>
    </Animated.View>
  );
}

// A small icon + count-up number + label used inside the hero card.
function HeroStatLine({ icon, value, label, suffix = '', delay = 0 }) {
  const anim = useRef(new Animated.Value(0)).current;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const id = anim.addListener(({ value: v }) => setDisplay(Math.round(v)));
    Animated.timing(anim, { toValue: value, duration: 900, delay, useNativeDriver: false }).start();
    return () => anim.removeListener(id);
  }, [value]);

  return (
    <View style={styles.heroStatLine}>
      <View style={styles.heroStatIconWrap}>
        <Ionicons name={icon} size={14} color="#fff" />
      </View>
      <View>
        <Text style={styles.heroStatValue}>{display}{suffix}</Text>
        <Text style={styles.heroStatLabel}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 20, paddingBottom: 130 },

  // Decorative background
  blobZone: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 120, overflow: 'hidden',
  },

  // Header
  headerTopRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 14,
  },
  badge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    backgroundColor: colors.tagGreenBg, paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 14, gap: 6,
  },
  badgeText: { fontSize: 12, fontWeight: '700', color: colors.tagGreenText },
  upgradeRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  upgradeText: { fontSize: 13, fontWeight: '700', color: colors.tagPurpleText },
  heading: { fontSize: 26, fontWeight: '800', color: colors.textDark, lineHeight: 32 },
  headingBlue: { color: colors.primaryBlue },
  sub: { fontSize: 14, color: colors.textGray, marginTop: 10, marginBottom: 18 },

  // Quick paper chips
  chipsRow: { paddingRight: 20, gap: 10, marginBottom: 18 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18,
  },
  chipText: { fontSize: 13, fontWeight: '700' },

  // Hero
  auroraWrap: {
    position: 'absolute', top: 8, left: 10, right: 10, height: 90, overflow: 'visible',
  },
  auroraBlob: {
    position: 'absolute', top: 0, left: 20, width: 130, height: 130, borderRadius: 65,
  },
  auroraBlobB: { left: undefined, right: 10, top: 10 },
  heroCard: {
    borderRadius: 24, padding: 22, marginBottom: 16, position: 'relative', overflow: 'hidden',
    shadowColor: colors.gradientEnd, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28, shadowRadius: 16, elevation: 4,
  },
  heroLabel: {
    textAlign: 'center', color: 'rgba(255,255,255,0.85)', fontWeight: '800',
    fontSize: 11, letterSpacing: 1.2, marginBottom: 18,
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroStats: { flex: 1, marginLeft: 20, gap: 16 },
  heroStatLine: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  heroStatIconWrap: {
    width: 30, height: 30, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  heroStatValue: { color: '#fff', fontSize: 17, fontWeight: '800' },
  heroStatLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '600', marginTop: 1 },

  // Evaluate card
  evalCard: {
    backgroundColor: colors.white, borderRadius: 20, padding: 22,
    alignItems: 'center', marginBottom: 16,
    shadowColor: '#1E3A8A', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06, shadowRadius: 12, elevation: 2,
  },
  evalIconWrap: {
    width: 48, height: 48, borderRadius: 16, backgroundColor: colors.pillBlueBg,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  evalTitle: { fontSize: 17, fontWeight: '800', color: colors.textDark, marginBottom: 6, textAlign: 'center' },
  evalSubtitle: { fontSize: 13, color: colors.textGray, textAlign: 'center', lineHeight: 18, marginBottom: 18 },
  evalBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 15, borderRadius: 16, gap: 8,
    backgroundColor: colors.primaryBlue,
    width: '100%', marginBottom: 14,
    overflow: 'hidden', position: 'relative',
  },
  evalBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  sampleLink: { color: colors.primaryBlue, fontSize: 13, fontWeight: '600' },
  shineClip: { ...StyleSheet.absoluteFillObject, overflow: 'hidden', borderRadius: 16 },
  shine: {
    position: 'absolute', top: -30, bottom: -30, width: 50,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },

  infoCard: {
    flexDirection: 'row', backgroundColor: colors.white,
    borderRadius: 16, padding: 16, gap: 12, alignItems: 'flex-start',
  },
  infoIconWrap: {
    width: 30, height: 30, borderRadius: 10, backgroundColor: colors.pillBlueBg,
    alignItems: 'center', justifyContent: 'center', position: 'relative',
  },
  infoText: { flex: 1, fontSize: 12, color: colors.textGray, lineHeight: 18, marginTop: 4 },

  // ── Shared Modal Styles ──
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 22, paddingTop: 20, paddingBottom: 40,
  },
  sheetHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 20,
  },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: colors.textDark },

  // Paper list items
  paperItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 18,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  paperItemText: { fontSize: 17, fontWeight: '500', color: colors.textDark },
  paperItemNote: { fontSize: 17, color: colors.textGray },
  paperItemOptional: {},
  paperItemSubCount: { fontSize: 14, color: colors.textGray },

  // Tips cards
  tipsCardsRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  tipsCard: {
    flex: 1, borderRadius: 14, padding: 10, borderWidth: 2,
    minHeight: 150, position: 'relative',
  },
  tipsCardGood: { borderColor: '#16A34A', backgroundColor: '#F0FDF4' },
  tipsCardBad: { borderColor: '#DC2626', backgroundColor: '#FFF5F5' },
  tipsCardText: { fontSize: 9.5, color: colors.textDark, lineHeight: 14, fontStyle: 'italic' },
  tipsCardBadge: {
    position: 'absolute', bottom: -12, left: '50%', marginLeft: -14,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#16A34A', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff',
  },
  tipsCardBadgeBad: { backgroundColor: '#DC2626' },

  tipsMsgRow: { flexDirection: 'row', gap: 12, marginTop: 18, marginBottom: 18 },
  tipsMsgGood: { flex: 1 },
  tipsMsgBad: { flex: 1 },
  tipsMsgText: { fontSize: 12, color: colors.textDark, textAlign: 'center', lineHeight: 17 },
  tipsBold: { fontWeight: '800' },

  dontShowRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  checkbox: {
    width: 20, height: 20, borderRadius: 4,
    borderWidth: 1.5, borderColor: '#D1D5DB',
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: colors.primaryBlue, borderColor: colors.primaryBlue },
  dontShowText: { fontSize: 13, color: colors.textGray },

  continueBtn: {
    backgroundColor: colors.primaryBlue,
    paddingVertical: 16, borderRadius: 16, alignItems: 'center',
  },
  continueBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  // Upload items
  uploadItem: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    paddingVertical: 20,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  uploadIcon: { width: 28, alignItems: 'center' },
  uploadItemText: { fontSize: 17, fontWeight: '500', color: colors.textDark, flex: 1 },
  newBadge: {
    backgroundColor: colors.primaryBlue, borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  newBadgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
});
