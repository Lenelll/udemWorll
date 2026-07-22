export const GENDER_OPTIONS = [
  { value: "FEMALE", label: "Female" },
  { value: "MALE", label: "Male" },
  { value: "NON_BINARY", label: "Non-binary" },
  { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say" },
] as const;

export type GenderValue = (typeof GENDER_OPTIONS)[number]["value"];

export type ProfileValues = {
  name: string;
  email: string;
  phone: string;
  gender: string;
  birthDate: string;
};

export type ProfileData = {
  name: string;
  email: string;
  phone: string;
  gender: GenderValue;
  birthDate: Date;
};

type ProfileValidationResult = {
  values: ProfileValues;
  data: ProfileData | null;
  error?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9\s().-]+$/;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function readRequiredString(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value.trim() : "";
}

function normalizePhone(value: string) {
  if (!PHONE_PATTERN.test(value)) {
    return null;
  }

  const hasCountryPrefix = value.startsWith("+");
  const digits = value.replace(/\D/g, "");

  if (digits.length < 7 || digits.length > 15) {
    return null;
  }

  return hasCountryPrefix ? `+${digits}` : digits;
}

function parseBirthDate(value: string) {
  const match = DATE_PATTERN.exec(value);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const birthDate = new Date(Date.UTC(year, month - 1, day));

  if (
    birthDate.getUTCFullYear() !== year ||
    birthDate.getUTCMonth() !== month - 1 ||
    birthDate.getUTCDate() !== day
  ) {
    return null;
  }

  const now = new Date();
  const today = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );

  return birthDate.getTime() <= today ? birthDate : null;
}

export function readProfileFormData(
  formData: FormData,
): ProfileValidationResult {
  const name = readRequiredString(formData, "name").replace(/\s+/g, " ");
  const email = readRequiredString(formData, "email").toLowerCase();
  const phoneValue = readRequiredString(formData, "phone");
  const phone = normalizePhone(phoneValue);
  const genderValue = readRequiredString(formData, "gender");
  const gender = GENDER_OPTIONS.find(
    (option) => option.value === genderValue,
  )?.value;
  const birthDateValue = readRequiredString(formData, "birthDate");
  const birthDate = parseBirthDate(birthDateValue);
  const values = {
    name,
    email,
    phone: phoneValue,
    gender: genderValue,
    birthDate: birthDateValue,
  };

  if (name.length < 2 || name.length > 100) {
    return { error: "Enter your full name.", values, data: null };
  }

  if (!EMAIL_PATTERN.test(email)) {
    return { error: "Enter a valid email address.", values, data: null };
  }

  if (!phone) {
    return { error: "Enter a valid phone number.", values, data: null };
  }

  if (!gender) {
    return { error: "Select a gender option.", values, data: null };
  }

  if (!birthDate) {
    return {
      error: "Enter a valid birthdate that is not in the future.",
      values,
      data: null,
    };
  }

  return {
    values,
    data: { name, email, phone, gender, birthDate },
  };
}

export function formatDateInputValue(value: Date | null) {
  return value ? value.toISOString().slice(0, 10) : "";
}

export function calculateAge(birthDate: Date, now = new Date()) {
  let age = now.getUTCFullYear() - birthDate.getUTCFullYear();
  const birthdayHasPassed =
    now.getUTCMonth() > birthDate.getUTCMonth() ||
    (now.getUTCMonth() === birthDate.getUTCMonth() &&
      now.getUTCDate() >= birthDate.getUTCDate());

  if (!birthdayHasPassed) {
    age -= 1;
  }

  return Math.max(0, age);
}
