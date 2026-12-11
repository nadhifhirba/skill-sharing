'use client';

import { useSyncExternalStore } from 'react';
import { todayISO } from './format';

const subscribe = (notify: () => void) => {
  const timer = setInterval(notify, 60_000);
  return () => clearInterval(timer);
};

export function useTodayWIB() {
  return useSyncExternalStore(subscribe, todayISO, () => '');
}
