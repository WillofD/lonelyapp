/**
 * Uploads cropped avatar images to Supabase Storage.
 * Images are served via CDN — zero app size increase.
 *
 * SETUP:
 *   cd scripts/avatars
 *   npm install @supabase/supabase-js
 *
 * USAGE:
 *   1. Fill in SUPABASE_URL and SUPABASE_SERVICE_KEY below
 *      (get service key from: Supabase Dashboard → Settings → API → service_role key)
 *   2. Run: node upload-avatars.js
 *   3. Copy the printed JSON into avatarUtils.ts in the mobile app
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// ─── CONFIG — fill these in ────────────────────────────────────────────────
const SUPABASE_URL = 'https://rwksejbrgpsffydehqjl.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ3a3NlamJyZ3BzZmZ5ZGVocWpsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NjM1NzQ1NSwiZXhwIjoyMDkxOTMzNDU1fQ.OtLZwIVxBw3Y9PzGzTIzaotZHfnqrZHrCUO1iLAqhCo'; // from Supabase Dashboard → Settings → API
const BUCKET_NAME = 'avatars';
// ───────────────────────────────────────────────────────────────────────────

const OUTPUT_DIR = path.join(__dirname, 'output');
const REGIONS = ['north', 'general', 'south'];

async function ensureBucket(supabase) {
  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = buckets?.some(b => b.name === BUCKET_NAME);

  if (!exists) {
    const { error } = await supabase.storage.createBucket(BUCKET_NAME, { public: true });
    if (error) throw new Error(`Failed to create bucket: ${error.message}`);
    console.log(`  📦 Created public bucket: ${BUCKET_NAME}`);
  } else {
    console.log(`  📦 Bucket "${BUCKET_NAME}" already exists`);
  }
}

async function uploadRegion(supabase, region) {
  const regionDir = path.join(OUTPUT_DIR, region);
  if (!fs.existsSync(regionDir)) {
    console.warn(`  ⚠️  Skipping ${region} — output/${region}/ not found. Run crop-avatars.js first.`);
    return [];
  }

  const files = fs.readdirSync(regionDir).filter(f => f.endsWith('.jpg'));
  const urls = [];

  for (const file of files) {
    const filePath = path.join(regionDir, file);
    const storagePath = `${region}/${file}`;
    const fileBuffer = fs.readFileSync(filePath);

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storagePath, fileBuffer, {
        contentType: 'image/jpeg',
        upsert: true,
      });

    if (error) {
      console.error(`  ❌ Failed ${file}: ${error.message}`);
      continue;
    }

    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(storagePath);
    urls.push(data.publicUrl);
    process.stdout.write('.');
  }

  console.log(`\n  ✅ ${region}: ${urls.length} images uploaded`);
  return urls;
}

async function main() {
  if (SUPABASE_SERVICE_KEY === 'YOUR_SERVICE_ROLE_KEY') {
    console.error('\n❌ Please set SUPABASE_SERVICE_KEY in upload-avatars.js');
    console.error('   Get it from: Supabase Dashboard → Settings → API → service_role\n');
    process.exit(1);
  }

  console.log('\n☁️  LonelyApp Avatar Uploader\n');
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

  await ensureBucket(supabase);

  const urlMap = {};
  for (const region of REGIONS) {
    process.stdout.write(`  Uploading ${region} `);
    urlMap[region] = await uploadRegion(supabase, region);
  }

  // Print the URL map — paste this into avatarUtils.ts
  console.log('\n\n📋 Copy this into apps/user-mobile/src/utils/avatarUtils.ts:\n');
  console.log('export const AVATAR_URLS = ' + JSON.stringify(urlMap, null, 2) + ';\n');
  console.log('🎉 Done! All avatars live on Supabase CDN — zero app size added.\n');
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
