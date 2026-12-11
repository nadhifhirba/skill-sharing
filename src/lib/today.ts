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

const minuteNow = () => Math.floor(Date.now() / 60_000) * 60_000;

export function useNow() {
  return useSyncExternalStore(subscribe, minuteNow, () => 0);
}
