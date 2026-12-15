// One-time upload of DP + certification badges to Supabase Storage.
//
// Usage (from repo root):
//   $env:SUPABASE_SERVICE_ROLE_KEY = "<your service-role key>"
//   node scripts/upload-assets.mjs
//
// Get the key: Supabase dashboard -> Project Settings -> API -> service_role secret.
// NEVER commit the key. This script reads it from the environment only.
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SUPABASE_URL = process.env.VITE_SUPABASE_URL ?? 'https://fpcpnenfovrdzyxpxsnb.supabase.co';
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BUCKET = 'public-assets';

if (!SERVICE_ROLE_KEY) {
  console.error('ERROR: SUPABASE_SERVICE_ROLE_KEY env var is not set.');
  console.error('PowerShell:  $env:SUPABASE_SERVICE_ROLE_KEY = "<key>"');
  console.error('bash:        SUPABASE_SERVICE_ROLE_KEY=<key> node scripts/upload-assets.mjs');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

// path in repo -> path in bucket
const FILES = [
  ['public/lovable-uploads/profile.png', 'profile/profile.png'],
  ['public/badges/aws.png', 'badges/aws.png'],
  ['public/badges/gitlab.png', 'badges/gitlab.png'],
  ['public/badges/python.png', 'badges/python.png'],
  ['public/badges/google.png', 'badges/google.png'],
  ['public/badges/ibm.png', 'badges/ibm.png'],
];

const MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

async function main() {
  // Ensure bucket exists (idempotent; ignores "already exists" errors)
  const { error: bucketErr } = await supabase.storage.createBucket(BUCKET, { public: true });
  if (bucketErr && !/already exists/i.test(bucketErr.message)) {
    console.warn('createBucket:', bucketErr.message);
  }

  for (const [local, remote] of FILES) {
    const full = join(root, local);
    if (!existsSync(full)) {
      console.warn(`skip (missing): ${local}`);
      continue;
    }
    const buf = readFileSync(full);
    const ext = remote.slice(remote.lastIndexOf('.')).toLowerCase();
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(remote, buf, {
        contentType: MIME[ext] ?? 'application/octet-stream',
        upsert: true,
      });
    if (error) {
      console.error(`FAIL ${remote}: ${error.message}`);
    } else {
      const { data } = supabase.storage.from(BUCKET).getPublicUrl(remote);
      console.log(`OK  ${remote}\n    ${data.publicUrl}`);
    }
  }
}

main();
