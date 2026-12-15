import { supabase } from '@/integrations/supabase/client';

export const ASSETS_BUCKET = 'public-assets';

export const storageUrl = (path: string) =>
  supabase.storage.from(ASSETS_BUCKET).getPublicUrl(path).data.publicUrl;

export const profileDpPath = 'profile/profile.png';
export const profileDpUrl = () => storageUrl(profileDpPath);

export const badgePath = (name: string) => `badges/${name}.png`;
export const badgeUrl = (name: string) => storageUrl(badgePath(name));
