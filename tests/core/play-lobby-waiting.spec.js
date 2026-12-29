import { test, expect } from '@playwright/test';
import { hostSeededQuiz, joinAs, seedQuiz } from '../helpers';

// ---------------------------------------------------------------------------
// Play page — waiting lobby shown to a player before the host starts
// ---------------------------------------------------------------------------

test.describe('Play page — waiting lobby', () => {
  test('player sees the PIN, their nickname and a waiting message, then the question once the host starts', async ({
    page,
    context,
  }) => {
    await seedQuiz(page);
    const code = await hostSeededQuiz(page);

    const player = await context.newPage();
    await joinAs(player, code, 'Alice');

    // Joining lands on the player route for this room.
    await expect(player).toHaveURL(new RegExp(`#/play/${code}`));

    // Waiting lobby content.
    await expect(player.getByText("You're in!")).toBeVisible();
    await expect(player.locator('.big-code')).toHaveText(code);
    await expect(player.locator('.player-name')).toHaveText('Alice');
    await expect(player.locator('.emoji-big')).toBeVisible();
    await expect(player.getByText(/Waiting for the host to start/i)).toBeVisible();

    // Host starts the game: the waiting screen is replaced by the question.
    await page.getByRole('button', { name: 'Start game' }).click();
    await expect(player.getByText('Capital of France?')).toBeVisible();
    await expect(player.getByText(/Waiting for the host to start/i)).toHaveCount(0);
  });
});
