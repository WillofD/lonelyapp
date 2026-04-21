/**
 * Region-based avatar utility.
 *
 * HOW IT WORKS:
 *  1. Run scripts/avatars/crop-avatars.js  → crops grid images into portraits
 *  2. Run scripts/avatars/upload-avatars.js → uploads to Supabase Storage CDN
 *  3. Paste the printed AVATAR_URLS object below
 *  4. Each agent gets a deterministic avatar based on name + their language
 *
 * UNTIL IMAGES ARE UPLOADED: falls back to RandomUser.me placeholder photos.
 */

// ─── Paste URL map here after running upload-avatars.js ───────────────────
// Replace this with the output printed by the upload script.
export const AVATAR_URLS = {
  "north": [
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/north/north_1.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/north/north_10.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/north/north_11.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/north/north_12.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/north/north_2.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/north/north_3.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/north/north_4.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/north/north_5.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/north/north_6.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/north/north_7.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/north/north_8.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/north/north_9.jpg"
  ],
  "general": [
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/general/general_1.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/general/general_10.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/general/general_11.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/general/general_12.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/general/general_2.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/general/general_3.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/general/general_4.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/general/general_5.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/general/general_6.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/general/general_7.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/general/general_8.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/general/general_9.jpg"
  ],
  "south": [
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/south/south_1.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/south/south_10.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/south/south_11.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/south/south_12.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/south/south_2.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/south/south_3.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/south/south_4.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/south/south_5.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/south/south_6.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/south/south_7.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/south/south_8.jpg",
    "https://rwksejbrgpsffydehqjl.supabase.co/storage/v1/object/public/avatars/south/south_9.jpg"
  ]
};
// ─────────────────────────────────────────────────────────────────────────

/** Maps language code → which regional pool to use */
const LANG_TO_REGION: Record<string, keyof typeof AVATAR_URLS> = {
  kn: 'south',
  ta: 'south',
  te: 'south',
  ml: 'south',
  hi: 'north',
  mr: 'north',
  pa: 'north',
  gu: 'north',
  bn: 'general',
  en: 'general',
};

/** Fallback when Supabase images are not yet uploaded */
const fallbackUrl = (name: string, index: number) =>
  `https://randomuser.me/api/portraits/women/${(index % 99) + 1}.jpg`;

/**
 * Returns a deterministic avatar URL for an agent.
 * - Uses regional pool if images are uploaded
 * - Falls back to RandomUser.me otherwise
 */
export const getAgentAvatar = (agentName: string, languages: string[]): string => {
  // Use the agent's first language to pick a region
  const primaryLang = languages?.[0] ?? 'en';
  const region = LANG_TO_REGION[primaryLang] ?? 'general';
  const pool = AVATAR_URLS[region];

  // Deterministic index — same agent always gets same image
  const seed = agentName.charCodeAt(0) + agentName.length;

  if (pool && pool.length > 0) {
    return pool[seed % pool.length];
  }

  // Fallback until images are uploaded
  return fallbackUrl(agentName, seed);
};
