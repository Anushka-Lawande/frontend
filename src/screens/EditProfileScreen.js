import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';

import ProgressBar from '../components/ProgressBar';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { computeProfileCompletion } from '../utils/profileCompletion';

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const EXAM_OPTIONS = ['MPSC', 'UPSC', 'Combine (Group B/C)', 'Talathi', 'Police Bharti', 'Other'];

function Field({ label, children }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

function ChipGroup({ options, value, onChange }) {
  return (
    <View style={styles.chipWrap}>
      {options.map((opt) => {
        const active = value === opt;
        return (
          <TouchableOpacity
            key={opt}
            style={[styles.chip, active && styles.chipActive]}
            activeOpacity={0.8}
            onPress={() => onChange(opt)}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function EditProfileScreen({ navigation }) {
  const { user, profile, saveProfile } = useAuth();

  const [form, setForm] = useState({
    name: profile?.name || user?.name || '',
    phone: profile?.phone || '',
    dob: profile?.dob || '',
    gender: profile?.gender || '',
    graduation: profile?.graduation || '',
    targetExam: profile?.targetExam || '',
    city: profile?.city || '',
    bio: profile?.bio || '',
    photoUri: profile?.photoUri || '',
  });
  const [saving, setSaving] = useState(false);

  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const { percent } = useMemo(() => computeProfileCompletion(form), [form]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow photo library access to set a profile photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      set('photoUri')(result.assets[0].uri);
    }
  };

  const onSave = async () => {
    if (!form.name.trim()) {
      Alert.alert('Name required', 'Please enter your name.');
      return;
    }
    setSaving(true);
    try {
      await saveProfile({ ...form, onboardingComplete: true });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Something went wrong', e?.message || 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={{ width: 34 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={12}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* live completion */}
          <View style={styles.completionBar}>
            <View style={styles.rowBetween}>
              <Text style={styles.completionText}>
                Profile <Text style={styles.completionPercent}>{percent}%</Text> complete
              </Text>
            </View>
            <View style={{ marginTop: 8 }}>
              <ProgressBar percent={percent} height={6} colorsArr={['#22C55E', '#16A34A']} duration={500} />
            </View>
          </View>

          <View style={styles.avatarSection}>
            <TouchableOpacity onPress={pickImage} activeOpacity={0.85}>
              {form.photoUri ? (
                <Image source={{ uri: form.photoUri }} style={styles.avatar} />
              ) : (
                <LinearGradient colors={[colors.gradientStart, colors.gradientEnd]} style={styles.avatar}>
                  <Text style={styles.avatarInitial}>{form.name.trim().charAt(0).toUpperCase() || '?'}</Text>
                </LinearGradient>
              )}
              <View style={styles.cameraBadge}>
                <Ionicons name="camera" size={14} color="#fff" />
              </View>
            </TouchableOpacity>
            <Text style={styles.avatarHint}>Tap to change photo</Text>
          </View>

          <Field label="Full name">
            <TextInput
              style={styles.input}
              value={form.name}
              onChangeText={set('name')}
              placeholder="Enter your full name"
              placeholderTextColor={colors.textLightGray}
            />
          </Field>

          <Field label="Phone number">
            <TextInput
              style={styles.input}
              value={form.phone}
              onChangeText={set('phone')}
              placeholder="10-digit mobile number"
              placeholderTextColor={colors.textLightGray}
              keyboardType="phone-pad"
              maxLength={10}
            />
          </Field>

          <Field label="Date of birth">
            <TextInput
              style={styles.input}
              value={form.dob}
              onChangeText={set('dob')}
              placeholder="DD/MM/YYYY"
              placeholderTextColor={colors.textLightGray}
              keyboardType="numbers-and-punctuation"
            />
          </Field>

          <Field label="Gender">
            <ChipGroup options={GENDER_OPTIONS} value={form.gender} onChange={set('gender')} />
          </Field>

          <Field label="City">
            <TextInput
              style={styles.input}
              value={form.city}
              onChangeText={set('city')}
              placeholder="Your city"
              placeholderTextColor={colors.textLightGray}
            />
          </Field>

          <Field label="Target exam">
            <ChipGroup options={EXAM_OPTIONS} value={form.targetExam} onChange={set('targetExam')} />
          </Field>

          <Field label="Graduation">
            <TextInput
              style={styles.input}
              value={form.graduation}
              onChangeText={set('graduation')}
              placeholder="e.g. B.A / B.Com / B.Sc"
              placeholderTextColor={colors.textLightGray}
            />
          </Field>

          <Field label="About you">
            <TextInput
              style={[styles.input, styles.textArea]}
              value={form.bio}
              onChangeText={set('bio')}
              placeholder="A short line about your prep journey"
              placeholderTextColor={colors.textLightGray}
              multiline
              numberOfLines={3}
            />
          </Field>

          <TouchableOpacity
            onPress={onSave}
            disabled={saving}
            activeOpacity={0.85}
            style={{ opacity: saving ? 0.7 : 1, marginTop: 8 }}
          >
            <LinearGradient colors={[colors.gradientStart, colors.gradientEnd]} style={styles.saveBtn}>
              <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Save Changes'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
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

  completionBar: {
    backgroundColor: '#E7F9EE',
    borderRadius: 16,
    padding: 14,
    marginBottom: 20,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  completionText: { fontSize: 13.5, color: colors.textDark, fontWeight: '600' },
  completionPercent: { color: '#16A34A', fontWeight: '800' },

  avatarSection: { alignItems: 'center', marginBottom: 24 },
  avatar: { width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { color: '#fff', fontSize: 32, fontWeight: '800' },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.bg,
  },
  avatarHint: { fontSize: 12, color: colors.textGray, marginTop: 10, fontWeight: '600' },

  fieldWrap: { marginBottom: 18 },
  fieldLabel: { fontSize: 13, fontWeight: '700', color: colors.textDark, marginBottom: 8 },
  input: {
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
    fontSize: 14,
    color: colors.textDark,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textArea: { height: 84, paddingTop: 12, textAlignVertical: 'top' },

  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipActive: { borderColor: colors.primaryBlue, backgroundColor: colors.pillBlueBg },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.textDark },
  chipTextActive: { color: colors.primaryBlue },

  saveBtn: { height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
