import { test, expect } from '@playwright/test';
import { hostSeededQuiz, joinAs, seedQuiz, SAMPLE_QUIZ } from '../helpers';

// ---------------------------------------------------------------------------
// Host page — automatic reveal when the question timer expires
// ---------------------------------------------------------------------------
// Host.jsx passes goToReveal as Timer's onExpire, so the host must move to the
// reveal state on its own when time runs out, without clicking "Reveal answer".
// ---------------------------------------------------------------------------

// Same quiz as the shared sample but with a short time limit so the test
// does not have to wait the default 30 seconds.
const SHORT_QUIZ = {
  ...SAMPLE_QUIZ,
  id: 'quiz-short-timer',
  title: 'Short timer',
  questions: [{ ...SAMPLE_QUIZ.questions[0], timeLimit: 3 }],
};

test.describe('Host page — timer expiry', () => {
  test('question auto-reveals when the timer runs out and unanswered players see "Out of time"', async ({
    page,
    context,
  }) => {
    await seedQuiz(page, SHORT_QUIZ);
    const code = await hostSeededQuiz(page);

    // One player joins but will intentionally never answer.
    const alice = await context.newPage();
    await joinAs(alice, code, 'Alice');
    await expect(page.locator('.badge')).toHaveText('1');

    await page.getByRole('button', { name: 'Start game' }).click();
    await expect(page.getByText('Capital of France?')).toBeVisible();

    // While the timer is running the manual control is available.
    await expect(page.getByRole('button', { name: 'Reveal answer' })).toBeVisible();

    // Without any host click, the reveal state is reached after ~3 s.
    await expect(
      page.getByRole('button', { name: /See final results →/ })
    ).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole('button', { name: 'Reveal answer' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Standings' })).toBeVisible();

    // The player who did not answer is told so.
    await expect(alice.getByText(/Out of time/i)).toBeVisible();
  });
});
