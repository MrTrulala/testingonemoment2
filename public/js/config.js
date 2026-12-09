// Pengaturan situs. Ganti nomor WA CS di sini.
export const SITE = {
  name: 'OneStoryMoment',
  csWa: '6281234567890', // PLACEHOLDER: ganti dengan nomor WA CS asli (format 62...)
  demoSlug: 'arjuna-kirana',
};

export const waLink = (text) => `https://wa.me/${SITE.csWa}?text=${encodeURIComponent(text)}`;
