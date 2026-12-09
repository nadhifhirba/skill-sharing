'use client';

import { useEffect } from 'react';
import { useSkillStore } from '@/lib/store';

export function StoreHydrator() {
  useEffect(() => {
    void useSkillStore.persist.rehydrate();
  }, []);
  return null;
}
