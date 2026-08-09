const DEFAULT_SITE_URL = 'https://kata-es4q.vercel.app';

function trimTrailingSlash(value) {
  return value.endsWith('/') ? value.slice(0, -1) : value;
}

export const COMPANY_NAME = 'Kata';
export const COMPANY_DESCRIPTION =
  'Expert Mobile Application Developers. We build next-generation iOS and Android apps that reach millions of users.';
export const SITE_URL = trimTrailingSlash(
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL
);
export const OG_IMAGE_URL = `${SITE_URL}/images/Nikolas.PNG`;
export const CONTACT_EMAIL = 'lvvkatatech@gmail.com';
export const ENGINEERING_IQ_CONTACT_EMAIL = 'lvniki26@gmail.com';
export const CONTACT_PHONE_E164 = '+1-562-330-9823';
export const CONTACT_PHONE_DISPLAY = '+1 562 330 9823';
export const COMPANY_ADDRESS = '40 Pacifica, Irvine, CA 92618, United States';
export const GOOGLE_SITE_VERIFICATION =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || '';
export const FORMSPREE_ID = process.env.NEXT_PUBLIC_FORMSPREE_ID?.trim() || '';
export const SOCIAL_LINKS = {
  github: 'https://github.com/katatech',
  linkedin: 'https://linkedin.com/company/katatech',
  instagram: 'https://instagram.com/katatech',
};
