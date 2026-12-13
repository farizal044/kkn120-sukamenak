export type ProfileSection = {
  title: string;
  paragraphs: string[];
};

export type ProfileMilestone = {
  date: string;
  title: string;
  description: string;
};

/**
 * Profil KKN tetap kosong sampai pengurus menyediakan konten yang terverifikasi.
 * Profil desa kini dikelola melalui database (modul Profil Desa).
 */
export const kknProfile: {
  sections: ProfileSection[];
  milestones: ProfileMilestone[];
} = {
  sections: [],
  milestones: [],
};

export function hasProfileContent(profile: {
  sections: ProfileSection[];
}): boolean {
  return profile.sections.some(
    (section) => section.title.trim() && section.paragraphs.length > 0,
  );
}
