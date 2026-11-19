import { checkAnswer, makeQuestion } from '../question';

test('every question is a single-digit sum with an answer from 10 to 18', () => {
  for (let i = 0; i < 2000; i++) {
    const q = makeQuestion();
    expect(q.a).toBeGreaterThanOrEqual(2);
    expect(q.a).toBeLessThanOrEqual(9);
    expect(q.b).toBeGreaterThanOrEqual(2);
    expect(q.b).toBeLessThanOrEqual(9);
    expect(q.answer).toBe(q.a + q.b);
    expect(q.answer).toBeGreaterThanOrEqual(10);
    expect(q.answer).toBeLessThanOrEqual(18);
  }
});

test('a wrong answer regenerates a different question', () => {
  const first = makeQuestion();
  for (let i = 0; i < 50; i++) {
    const next = makeQuestion(Math.random, first);
    expect(next.a === first.a && next.b === first.b).toBe(false);
  }
});

test('checks the typed answer exactly', () => {
  const q = { a: 7, b: 6, answer: 13 };
  expect(checkAnswer(q, '13')).toBe(true);
  expect(checkAnswer(q, '31')).toBe(false);
  expect(checkAnswer(q, '')).toBe(false);
});
