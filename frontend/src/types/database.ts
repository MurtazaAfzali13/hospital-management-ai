export type WorkingHours = {
  sat?: string;
  sun?: string;
  mon?: string;
  tue?: string;
  wed?: string;
  thu?: string;
  fri?: string;
};

export interface Profile {
  id: string;
  full_name: string;
  full_name_en: string | null;
  phone: string | null;
  tazkira_number: string | null;
  age: number | null;
  gender: 'male' | 'female' | 'other' | null;
  address: string | null;
  role: 'patient' | 'doctor' | 'admin';
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Doctor {
  id: string;
  specialty: string;
  specialty_en: string | null;
  consultation_fee: number;
  bio: string | null;
  bio_en: string | null;
  working_hours: WorkingHours | null;
  is_active: boolean;
  created_at: string;
}

export interface DoctorWithProfile extends Doctor {
  profiles: Pick<Profile, 'id' | 'full_name' | 'full_name_en' | 'avatar_url'>;
}