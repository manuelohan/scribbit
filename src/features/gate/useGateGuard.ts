import { router } from 'expo-router';
import { useEffect } from 'react';

import { gatePassedRecently } from './session';

/** Gated screens send anyone who arrived without passing the gate back through it. */
export function useGateGuard(next: string): boolean {
  const ok = gatePassedRecently();
  useEffect(() => {
    if (!ok) router.replace(`/gate?next=${next}` as never);
  }, [ok, next]);
  return ok;
}
