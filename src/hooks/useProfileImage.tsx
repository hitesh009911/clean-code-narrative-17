import { useState, useEffect } from 'react';
import { profileDpUrl } from '@/lib/assets';

/**
 * Returns your profile DP URL.
 *
 * The canonical DP lives in Supabase Storage (public-assets/profile/dp.png).
 * We keep it simple: the hook always returns that public URL. Visitors see
 * the same image; the admin page re-uploads to change it, no redeploy needed.
 */
export const useProfileImage = () => {
  const [profileImage, setProfileImage] = useState<string>(() => profileDpUrl());

  useEffect(() => {
    const refresh = () => setProfileImage(profileDpUrl());
    window.addEventListener('storage', refresh);
    window.addEventListener('storage-local', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('storage-local', refresh);
    };
  }, []);

  return profileImage;
};
