import { useEffect, useState } from 'react';

export type CookieChoice = { essential: true; preferences: boolean; decidedAt: string };
const KEY = 'gps-cookie-choice';
const EVT = 'gps-cookie-change';

export function readChoice(): CookieChoice | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CookieChoice) : null;
  } catch { return null; }
}
export function saveChoice(preferences: boolean) {
  const c: CookieChoice = { essential: true, preferences, decidedAt: new Date().toISOString() };
  window.localStorage.setItem(KEY, JSON.stringify(c));
  window.dispatchEvent(new Event(EVT));
}
export function resetChoice() {
  window.localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVT));
}
export function useCookieChoice() {
  const [c, setC] = useState<CookieChoice | null>(() => readChoice());
  useEffect(() => {
    const on = () => setC(readChoice());
    window.addEventListener(EVT, on);
    window.addEventListener('storage', on);
    return () => { window.removeEventListener(EVT, on); window.removeEventListener('storage', on); };
  }, []);
  return c;
}
