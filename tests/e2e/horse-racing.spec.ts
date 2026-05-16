import { test, expect } from '@playwright/test'

test.describe('Horse Racing game', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('renders the initial 20-horse pool on load', async ({ page }) => {
    await expect(page.locator('[data-test="horse-row"]')).toHaveCount(20)
  })

  test('GENERATE PROGRAM creates a 6-round program with 10 horses each', async ({ page }) => {
    await page.getByTestId('generate-button').click()

    await expect(page.locator('[data-test^="program-round-"]')).toHaveCount(6)

    for (let lap = 1; lap <= 6; lap += 1) {
      const round = page.getByTestId(`program-round-${lap}`)
      await expect(round).toBeVisible()
      await expect(round.locator('.round-card__row')).toHaveCount(10)
    }

    const distances = [1200, 1400, 1600, 1800, 2000, 2200]
    for (let i = 0; i < distances.length; i += 1) {
      await expect(page.getByTestId(`program-round-${i + 1}`)).toContainText(`${distances[i]}m`)
    }
  })

  test('START runs the rounds sequentially and populates Results', async ({ page }) => {
    test.setTimeout(120_000)

    await page.getByTestId('generate-button').click()
    await page.getByTestId('start-button').click()

    // PAUSE label appears once running
    await expect(page.getByTestId('start-button')).toHaveText('PAUSE')

    // Each round's result appears in order, one at a time
    for (let lap = 1; lap <= 6; lap += 1) {
      await expect(page.getByTestId(`results-round-${lap}`)).toBeVisible({ timeout: 30_000 })
      const positions = page.getByTestId(`results-round-${lap}`).locator('.round-card__row')
      await expect(positions).toHaveCount(10)
    }

    await expect(page.getByTestId('start-button')).toHaveText('FINISHED')
  })

  test('PAUSE and RESUME work mid-race', async ({ page }) => {
    await page.getByTestId('generate-button').click()
    await page.getByTestId('start-button').click()
    await expect(page.getByTestId('start-button')).toHaveText('PAUSE')

    await page.getByTestId('start-button').click()
    await expect(page.getByTestId('start-button')).toHaveText('RESUME')

    await page.getByTestId('start-button').click()
    await expect(page.getByTestId('start-button')).toHaveText('PAUSE')
  })

  test('horses move horizontally during a race', async ({ page }) => {
    await page.getByTestId('generate-button').click()
    await page.getByTestId('start-button').click()

    const firstHorse = page.locator('[data-test="lane-1"] .lane__horse')
    const initialLeft = await firstHorse.evaluate((el) => parseFloat(getComputedStyle(el).left))

    // Deliberate wait to let the animation advance; we are explicitly
    // verifying that the horse position changes over wall-clock time.
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(1500)

    const movedLeft = await firstHorse.evaluate((el) => parseFloat(getComputedStyle(el).left))
    expect(movedLeft).toBeGreaterThan(initialLeft)
  })
})
