import { test, expect } from '@playwright/test';
import { hostSeededQuiz, joinAs, seedQuiz } from '../helpers';

// ---------------------------------------------------------------------------
// Live game — progress indicators on the host and player headers
// ---------------------------------------------------------------------------
// Host header: "Question N / total" and the PIN.
// Player header: "Q N / total" and, before answering, "x/y have answered".
// ---------------------------------------------------------------------------

const TWO_Q_QUIZ = {
  id: 'quiz-progress',
  title: 'Progress quiz',
  questions: [
    {
      id: 'q-1',
      text: 'Capital of France?',
      options: ['Paris', 'Berlin', 'Madrid', 'Rome'],
      correctIndex: 0,
      timeLimit: 30,
    },
    {
      id: 'q-2',
      text: 'Capital of Germany?',
      options: ['Vienna', 'Berlin', 'Prague', 'Warsaw'],
      correctIndex: 1,
      timeLimit: 30,
    },
  ],
  createdAt: 0,
  updatedAt: 0,
};

test.describe('Live game — progress indicators', () => {
  test('host and player headers show the current question number and the answered counter', async ({
    page,
    context,
  }) => {
    await seedQuiz(page, TWO_Q_QUIZ);
    const code = await hostSeededQuiz(page);

    const alice = await context.newPage();
    await joinAs(alice, code, 'Alice');
    await expect(page.locator('.badge')).toHaveText('1');

    await page.getByRole('button', { name: 'Start game' }).click();

    // Question 1 of 2 — host header also carries the PIN.
    await expect(page.getByText('Capital of France?')).toBeVisible();
    await expect(page.locator('.game-header')).toContainText('Question 1 / 2');
    await expect(page.locator('.game-header')).toContainText(code);
    await expect(alice.locator('.game-header')).toContainText('Q 1 / 2');

    // Player counter before answering: nobody has answered yet.
    await expect(alice.getByText(/0\/1 have answered/)).toBeVisible();

    // Move on to question 2 through the host controls.
    await page.getByRole('button', { name: 'Reveal answer' }).click();
    await page.getByRole('button', { name: /Next question →/ }).click();

    await expect(page.getByText('Capital of Germany?')).toBeVisible();
    await expect(page.locator('.game-header')).toContainText('Question 2 / 2');
    await expect(alice.locator('.game-header')).toContainText('Q 2 / 2');
  });
});
