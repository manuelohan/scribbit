import { File, Paths } from 'expo-file-system';

export type GateQuestion = { a: number; b: number; answer: number };

/** A random single-digit addition whose answer is 10–18 (two digits, so one guess rarely works). */
export function makeQuestion(rand: () => number = Math.random, avoid?: GateQuestion): GateQuestion {
  for (let tries = 0; tries < 20; tries++) {
    const a = 2 + Math.floor(rand() * 8); // 2..9
    const minB = Math.max(2, 10 - a);
    const b = minB + Math.floor(rand() * (10 - minB)); // minB..9
    const q = { a, b, answer: a + b };
    if (!avoid || avoid.a !== a || avoid.b !== b) return q;
  }
  return { a: 7, b: 6, answer: 13 };
}

export function checkAnswer(q: GateQuestion, typed: string): boolean {
  return typed.length > 0 && Number(typed) === q.answer;
}

/** Dev-only: Documents/qa-gate makes the gate ask 7 + 6 so automated flows can pass it. */
export function qaFixedQuestion(): GateQuestion | null {
  if (!__DEV__) return null;
  try {
    return new File(Paths.document, 'qa-gate').exists ? { a: 7, b: 6, answer: 13 } : null;
  } catch {
    return null;
  }
}
