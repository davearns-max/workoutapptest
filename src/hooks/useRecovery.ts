// Hook that loads the latest recovery snapshot + 14-day trend from SQLite.

import { useCallback, useEffect, useState } from 'react';
import { getLatestRecovery, getRecoveryRange, type RecoverySnapshot } from '@/db/repos';

export function useRecovery() {
  const [latest, setLatest] = useState<RecoverySnapshot | null>(null);
  const [trend, setTrend] = useState<RecoverySnapshot[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [l, range] = await Promise.all([
        getLatestRecovery(),
        getRecoveryRange(14),
      ]);
      setLatest(l);
      setTrend(range);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return { latest, trend, loading, refresh };
}
