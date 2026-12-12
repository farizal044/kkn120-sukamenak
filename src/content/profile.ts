export type ProfileSection = {
  title: string;
  paragraphs: string[];
};

export type ProfileMilestone = {
  date: string;
  title: string;
  description: string;
};

export type VillageFact = {
  label: string;
  value: string;
};

/**
 * Konten profil KKN & desa diisi oleh pengurus. Array sengaja kosong agar
 * halaman publik menampilkan Empty State, bukan teks dummy.
 */
export const kknProfile: {
  sections: ProfileSection[];
  milestones: ProfileMilestone[];
} = {
  sections: [],
  milestones: [],
};

export const villageProfile: {
  sections: ProfileSection[];
  facts: VillageFact[];
} = {
  sections: [],
  facts: [],
};

export function hasProfileContent(profile: {
  sections: ProfileSection[];
}): boolean {
  return profile.sections.some(
    (section) => section.title.trim() && section.paragraphs.length > 0,
  );
}
