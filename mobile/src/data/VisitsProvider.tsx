import storage from 'expo-sqlite/kv-store';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { readVisits, visitId, type Visit } from '../domain/visits';

const KEY = 'visits';

type Visits = { visits: Visit[]; remember: (visit: Visit) => void; forgetAll: () => void };

const VisitsContext = createContext<Visits | null>(null);

/** The visits booked with this phone. The salon has the real list: nothing here can change a booking. */
export function VisitsProvider({ children }: { children: ReactNode }) {
  const [visits, setVisits] = useState<Visit[] | null>(null);

  useEffect(() => {
    storage
      .getItemAsync(KEY)
      .then((text) => setVisits(readVisits(text)))
      .catch(() => setVisits([]));
  }, []);

  const save = useCallback((next: (before: Visit[]) => Visit[]) => {
    setVisits((before) => {
      const list = next(before ?? []);
      // If this cannot be stored, the list still holds until the app is closed. The booking itself is with the salon.
      storage.setItemAsync(KEY, JSON.stringify(list)).catch(() => undefined);
      return list;
    });
  }, []);

  const value = useMemo(
    () =>
      visits && {
        visits,
        remember: (visit: Visit) => save((before) => [...before.filter((other) => visitId(other) !== visitId(visit)), visit]),
        forgetAll: () => save(() => []),
      },
    [visits, save],
  );
  return value ? <VisitsContext value={value}>{children}</VisitsContext> : null;
}

export function useVisits(): Visits {
  const value = use(VisitsContext);
  if (!value) throw new Error('useVisits needs a VisitsProvider above it');
  return value;
}
