export const DOCTOR_SPECIALTIES = [
  "All",
  "Gynecologist / OB-GYN",
  "Endocrinologist",
  "General Physician",
  "Nutrition & Hormone Care",
] as const;

export type DoctorSpecialty = (typeof DOCTOR_SPECIALTIES)[number];

export interface VerifiedDoctorRecord {
  id: string;
  name: string;
  specialty: Exclude<DoctorSpecialty, "All">;
  credentials: string;
  clinic: string;
  city: string;
  phone: string; // E.164 or local callable number
  email?: string;
  consultationMode: "In-person" | "Teleconsult" | "In-person & Teleconsult";
  languages: string[];
  timings: string;
  verified: true;
  consentRecorded: true;
  verifiedDate: string; // YYYY-MM-DD
}

/**
 * Only real, verified, and explicitly consenting doctors belong in this array.
 * Leave empty rather than adding fabricated names, clinics, or phone numbers.
 * When a real doctor consents and is verified, append their record here and
 * the directory will automatically render live cards with a working Call button.
 */
export const VERIFIED_DOCTORS: readonly VerifiedDoctorRecord[] = [];
