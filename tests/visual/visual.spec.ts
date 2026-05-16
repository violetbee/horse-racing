import { test, expect, type Page } from '@playwright/test'

/**
 * Seed Math.random with a fixed value so horse conditions, sampling, and
 * race-time variance are identical across runs. Must be installed before
 * the page script executes.
 */
async function seedRandomness(page: Page): Promise<void> {
  await page.addInitScript(() => {
    let seed = 42
    Math.random = () => {
      seed = (seed * 9301 + 49297) % 233280
      return seed / 233280
    }
  })
}

test.describe('Visual regression', () => {
  test('initial state — 20-horse pool, empty program & results', async ({ page }) => {
    await seedRandomness(page)
    await page.goto('/')

    await expect(page.locator('[data-test="horse-row"]')).toHaveCount(20)

    await expect(page).toHaveScreenshot('01-initial.png', { fullPage: true })
  })

  test('after GENERATE PROGRAM — six rounds populated', async ({ page }) => {
    await seedRandomness(page)
    await page.goto('/')
    await expect(page.locator('[data-test="horse-row"]')).toHaveCount(20)

    await page.getByTestId('generate-button').click()
    await expect(page.getByTestId('program-round-6')).toBeVisible()

    await expect(page).toHaveScreenshot('02-program-generated.png', { fullPage: true })
  })

  test('all races completed — final results populated', async ({ page }) => {
    test.setTimeout(120_000)

    await seedRandomness(page)
    await page.goto('/')
    await expect(page.locator('[data-test="horse-row"]')).toHaveCount(20)

    await page.getByTestId('generate-button').click()
    await page.getByTestId('start-button').click()

    // Wait for the race to complete via the natural RAF clock — seeded
    // randomness keeps the outcome identical across runs.
    await expect(page.getByTestId('start-button')).toHaveText('FINISHED', {
      timeout: 90_000,
    })
    await expect(page.getByTestId('results-round-6')).toBeVisible()

    await expect(page).toHaveScreenshot('03-finished.png', { fullPage: true })
  })
})
