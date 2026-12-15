import { test, expect, type Page } from '@playwright/test'

const click = (page: Page, action: string) => page.locator(`[data-action="${action}"]`).first().click()
async function fight(page: Page) {
  await click(page, 'start')
  await expect(page.locator('#scene canvas')).toBeVisible()
  await expect(page.locator('.call')).toHaveText('3')
  await expect(page.locator('.call')).toHaveText('Fight!')
}

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (e) => {
    throw e
  })
  await page.goto('/')
  await expect(page.locator('.logo')).toBeVisible()
})

test('preferences and keyboard rebinding survive reload, conflict is rejected', async ({ page }) => {
  await click(page, 'settings')
  await click(page, 'contrast')
  await click(page, 'help')
  const jump = page.locator('[data-key="jump"][data-player="0"]')
  await jump.click()
  await page.keyboard.press('KeyD')
  await expect(page.locator('#toast')).toContainText('in use')
  await page.keyboard.press('KeyQ')
  await expect(jump).toHaveText('Q')
  await page.reload()
  await expect(page.locator('body')).toHaveClass(/contrast/)
  await click(page, 'help')
  await expect(jump).toHaveText('Q')
  await click(page, 'reset')
  await expect(jump).toHaveText('W')
})

test('local play, ranged hit, pause on blur, ring-out, rematch and menu', async ({ page }) => {
  await click(page, 'local')
  for (let i = 0; i < 3; i++) await click(page, 'stocks')
  await expect(page.locator('[data-action="stocks"]')).toContainText('1')
  await fight(page)
  await page.keyboard.press('KeyK')
  await expect(page.locator('.status.p2 .damage span')).toHaveText('14')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expect(page.getByRole('heading', { name: 'Paused' })).toBeVisible()
  await click(page, 'resume')
  await page.keyboard.down('ArrowRight')
  await expect(page.getByRole('heading', { name: 'P1 wins!' })).toBeVisible()
  await page.keyboard.up('ArrowRight')
  await click(page, 'restart')
  await expect(page.locator('.status.p2 .damage span')).toHaveText('0')
  await page.keyboard.press('Escape')
  await click(page, 'home')
  await expect(page.locator('.logo')).toBeVisible()
})

test('solo Krampus, AI, loss and changing fighter', async ({ page }) => {
  await click(page, 'solo')
  await click(page, 'krampus')
  await click(page, 'difficulty')
  for (let i = 0; i < 3; i++) await click(page, 'stocks')
  await fight(page)
  await expect(page.locator('.status.p1 .id')).toContainText('Krampus')
  await expect(page.locator('.status.p2 .id')).toContainText('CPU')
  await expect(page.locator('.status.p1 .damage span')).not.toHaveText('0')
  await page.keyboard.down('KeyA')
  await expect(page.getByRole('heading', { name: 'Defeat' })).toBeVisible({ timeout: 30000 })
  await page.keyboard.up('KeyA')
  await click(page, 'choose')
  await click(page, 'santa')
  await expect(page.locator('.fighter.santa')).toHaveAttribute('aria-pressed', 'true')
})

test.describe('handheld', () => {
  test.use({ hasTouch: true, viewport: { width: 812, height: 375 } })
  test('P1 touch special hits and pause returns to the menu', async ({ page }) => {
    await click(page, 'local')
    await fight(page)
    await page.locator('[data-touch="special"]').tap()
    await expect(page.locator('.status.p2 .damage span')).toHaveText('14')
    await click(page, 'pause')
    await click(page, 'home')
    await expect(page.locator('.logo')).toBeVisible()
  })
})

test('standalone build renders real assets and starts a match with network disabled', async ({ browser }) => {
  const { readFile } = await import('node:fs/promises')
  const standalone = await readFile('release/Seasons-Beatings.html', 'utf8')
  const page = await browser.newPage({ offline: true, viewport: { width: 900, height: 540 } })
  try {
    await page.setContent(standalone)
    await expect(page.locator('.logo')).toBeVisible()
    async function checkArt(selector: string) {
      const width = await page
        .locator(selector)
        .first()
        .evaluate(async (el) => {
          const image = new Image()
          image.src = getComputedStyle(el).backgroundImage.split('"')[1]
          await image.decode()
          return image.naturalWidth
        })
      expect(width).toBeGreaterThan(1000)
    }
    await checkArt('#artwork')
    await click(page, 'solo')
    await checkArt('.portrait')
    await fight(page)
    await expect(page.locator('.timer span')).toHaveText('0:01')
  } finally {
    await page.close()
  }
})
