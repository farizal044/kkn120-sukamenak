export type ContactChannel = {
  label: string;
  value: string;
  href: string;
};

/**
 * Kanal kontak resmi. Kosong sampai pengurus mengisi data asli; halaman
 * /kontak akan menampilkan Empty State.
 */
export const contactChannels: ContactChannel[] = [];
