# Avatar Setup — 3 steps

## Step 1 — Add grid images
Place your 3 Firefly-generated grid images here with these exact names:
```
scripts/avatars/input/north.jpg     ← North Indian grid (hi, mr)
scripts/avatars/input/general.jpg   ← General Indian grid (en fallback)
scripts/avatars/input/south.jpg     ← South Indian grid (kn, ta, te, ml)
```

## Step 2 — Crop + Upload
```bash
cd scripts/avatars
npm install
node crop-avatars.js     # splits each 4x3 grid → 12 individual portraits
node upload-avatars.js   # uploads to Supabase Storage CDN
```
> Get your service_role key from: Supabase Dashboard → Settings → API → service_role

## Step 3 — Paste URLs into app
The upload script prints a JSON block — paste it into:
`apps/user-mobile/src/utils/avatarUtils.ts` → `AVATAR_URLS` object

Done. Avatars load from Supabase CDN, zero app size added.
