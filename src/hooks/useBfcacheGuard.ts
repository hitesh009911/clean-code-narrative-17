import { useEffect } from "react";

/**
 * Guards against the browser back/forward cache (bfcache).
 *
 * When a page is restored from bcache, React doesn't re-mount — effect
 * guards like the auth check in ProjectManage never re-run, so a logged-out
 * user pressing Back could see stale admin UI. This hook listens for a
 * bfcache restore and forces a full reload so guards re-run against
 * current auth/session state.
 *
 * event.persisted is true only when the page came from bcache; normal
 * navigations don't trigger a reload.
 */
export const useBfcacheGuard = () => {
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        window.location.reload();
      }
    };

    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);
};
