'use client';

import { useEffect } from 'react';
import { todayISO } from '@/lib/format';
import { useSkillStore } from '@/lib/store';

export function StoreHydrator() {
  useEffect(() => {
    void Promise.resolve(useSkillStore.persist.rehydrate()).then(() => useSkillStore.getState().rebaseSeed(todayISO()));
  }, []);
  return null;
}
