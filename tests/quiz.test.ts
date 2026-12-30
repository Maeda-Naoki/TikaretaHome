import { predict, questions, results } from '@data/quiz';
import { expect, it } from 'vitest';

it('scores each run independently and breaks a 3–3 tie in favor of the less frequent primary type', () => {
  const answers = [0, 0, 0, 0, 0];
  expect(predict(answers)).toBe('toughness');
  answers[4] = 3;
  expect(predict(answers)).toBe('morning-enjoyer');
  expect(predict(answers.slice(0, 4).concat(0))).toBe('toughness');
});
it('reaches every official type across all answer combinations', () => {
  const combinations = questions.reduce<number[][]>(
    (runs, q) => runs.flatMap((run) => q.choices.map((_, i) => [...run, i])),
    [[]]
  );
  expect(combinations).toHaveLength(3125);
  expect(Object.keys(results)).toHaveLength(14);
  const outcomes = combinations.map(predict);
  const counts = Object.keys(results).map((id) => outcomes.filter((type) => type === id).length);
  expect(Math.max(...counts) / Math.min(...counts)).toBeLessThan(2.5);
  expect(new Set(outcomes)).toEqual(new Set(Object.keys(results)));
});
