// Central definition of which profile fields count towards the
// "Profile X% complete" indicator shown on the Profile screen.
// Add/remove entries here and BOTH the Profile screen progress bar
// and the Edit Profile screen will automatically stay in sync.
export const PROFILE_FIELDS = [
  { key: 'name', label: 'Full name' },
  { key: 'photoUri', label: 'Profile photo' },
  { key: 'phone', label: 'Phone number' },
  { key: 'dob', label: 'Date of birth' },
  { key: 'gender', label: 'Gender' },
  { key: 'graduation', label: 'Graduation' },
  { key: 'targetExam', label: 'Target exam' },
  { key: 'city', label: 'City' },
  { key: 'bio', label: 'About you' },
];

export function computeProfileCompletion(profile) {
  const total = PROFILE_FIELDS.length;

  if (!profile) {
    return { percent: 0, filled: 0, total, missing: PROFILE_FIELDS };
  }

  let filled = 0;
  const missing = [];

  PROFILE_FIELDS.forEach((field) => {
    const value = profile[field.key];
    const isFilled = value !== undefined && value !== null && String(value).trim().length > 0;
    if (isFilled) {
      filled += 1;
    } else {
      missing.push(field);
    }
  });

  const percent = Math.round((filled / total) * 100);
  return { percent, filled, total, missing };
}
