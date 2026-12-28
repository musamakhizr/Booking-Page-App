import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { loadSalon, type SalonInfo } from '../api/salonApi';

/** What the salon offers right now. `failed`: the last try did not work, so `info` may be old or missing. */
export function useSalon() {
  const [info, setInfo] = useState<SalonInfo | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setInfo(await loadSalon());
      setFailed(false);
    } catch {
      setFailed(true);
    }
    setLoading(false);
  }, []);

  // Others book while this app is in the background, so look again when it comes back.
  useEffect(() => {
    void refresh();
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => listener.remove();
  }, [refresh]);

  return { info, failed, loading, refresh };
}
