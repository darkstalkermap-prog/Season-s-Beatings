import { test, expect, type Page } from '@playwright/test'
import { FIGHTERS } from '../src/sim/rules'

const click = (page: Page, action: string) => page.locator(`[data-action="${action}"]`).first().click()
// The cue lasts only 34 ticks, shorter than a locator assertion's retry interval.
async function waitForFight(page: Page) {
  await page.waitForFunction(() => document.querySelector('.call')?.textContent === 'Fight!', null, {
    timeout: 30000,
  })
}
async function fight(page: Page) {
  await click(page, 'start')
  await expect(page.locator('#scene canvas')).toBeVisible()
  await expect(page.locator('.call')).toHaveText('3')
  await waitForFight(page)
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
  await click(page, 'wide')
  await click(page, 'help')
  const jump = page.locator('[data-key="jump"][data-player="0"]')
  await jump.click()
  await page.keyboard.press('KeyD')
  await expect(page.locator('#toast')).toContainText('in use')
  await page.keyboard.press('KeyZ')
  await expect(jump).toHaveText('Z')
  await page.reload()
  await expect(page.locator('body')).toHaveClass(/contrast/)
  await click(page, 'settings')
  await expect(page.locator('[data-action=wide]')).toContainText('Full stage')
  await click(page, 'help')
  await expect(jump).toHaveText('Z')
  await click(page, 'reset')
  await expect(jump).toHaveText('W')
})

test('local play, ranged hit, pause on blur, ring-out, rematch and menu', async ({ page }) => {
  await click(page, 'local')
  for (let i = 0; i < 3; i++) await click(page, 'stocks')
  await expect(page.locator('[data-action="stocks"]')).toContainText('1')
  await fight(page)
  await page.keyboard.press('KeyE')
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
    await checkArt('.portrait.bunny')
    await checkArt('.portrait.leprechaun')
    await checkArt('.portrait.cupid')
    await checkArt('.portrait.snowman')
    await click(page, 'frost')
    await click(page, 'rival-bunny')
    await click(page, 'dungeon')
    await fight(page)
    await expect(page.locator('.status.p1 .id')).toContainText('Jack Frost')
    await expect(page.locator('.status.p2 .id')).toContainText('Easter Bunny')
    await expect(page.locator('.timer span')).toHaveText('0:01')
  } finally {
    await page.close()
  }
})

test('shared keyboard presets and PC mouse attacks work in a local match', async ({ page }) => {
  await click(page, 'help')
  await click(page, 'classic')
  await expect(page.locator('[data-player="0"][data-key="ultimate"]')).toHaveText('Space')
  await click(page, 'compact')
  await page.reload()
  await click(page, 'help')
  await expect(page.locator('[data-player="1"][data-key="light"]')).toHaveText('H')
  await expect(page.locator('[data-alias="jump"]')).toHaveText('Space')
  await click(page, 'back')
  await click(page, 'local')
  await fight(page)
  const approach = async () => {
    await page.keyboard.down('KeyD')
    await page.waitForFunction(() => {
      const [a, b] = [...document.querySelectorAll('.marker')].map((el) => el.getBoundingClientRect().x)
      return Math.abs(a - b) < 78
    })
    await page.keyboard.up('KeyD')
  }
  await approach()
  await page.mouse.click(380, 280)
  await expect(page.locator('.status.p2 .damage span')).toHaveText('9')
  await approach()
  await page.mouse.click(380, 280, { button: 'right' })
  await expect(page.locator('.status.p2 .damage span')).toHaveText('27')
})

test('standard controller guide, local assignment, menu navigation and combat', async ({ page }) => {
  await page.evaluate(() => {
    const pad = {
      id: 'Sony DualSense',
      index: 0,
      mapping: 'standard',
      connected: true,
      buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })),
      axes: [0, 0, 0, 0],
    }
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad], configurable: true })
  })
  const button = async (n: number, pressed: boolean) => {
    await page.evaluate(
      async ({ n, pressed }) => {
        Object.assign(navigator.getGamepads()[0]!.buttons[n], { pressed })
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        )
      },
      { n, pressed },
    )
  }
  const tap = async (n: number) => {
    await button(n, true)
    await button(n, false)
  }
  await click(page, 'help')
  await click(page, 'padTab')
  await expect(page.locator('.padGuide .row').first()).toContainText('PlayStation')
  await button(3, true)
  await expect(page.locator('.controller [data-pad="3"]')).toHaveClass(/lit/)
  await button(3, false)
  await click(page, 'alternate')
  await expect(page.locator('.padGuide .row').filter({ hasText: 'Jump / double jump' })).toContainText('L1')
  await click(page, 'assignment')
  await page.locator('[data-deadzone]').focus()
  await tap(15)
  await expect(page.locator('.padGuide output')).toHaveText('40%')
  await tap(1)
  await tap(13)
  await expect(page.locator('[data-action="local"]')).toBeFocused()
  await tap(0)
  await expect(page.locator('.hint')).toContainText('P1 controller')
  await tap(0)
  await waitForFight(page)
  await expect(page.locator('.p1 .ready span')).toContainText('R / ×')
  await tap(3)
  await expect(page.locator('.status.p2 .damage span')).toHaveText('14')
  await tap(9)
  await expect(page.getByRole('heading', { name: 'Paused' })).toBeVisible()
  await tap(9)
  await expect(page.locator('.hud')).toBeVisible()
})

test('Directional controls choose two new fighters and the dungeon, and rematch preserves all three', async ({
  page,
}) => {
  await click(page, 'local')
  async function cycle(times: number) {
    for (let i = 0; i < times; i++) await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Enter')
  }
  await cycle(2)
  await expect(page.locator('.fighter.bunny')).toHaveAttribute('aria-pressed', 'true')
  await cycle(2)
  await expect(page.locator('[data-action=rival-frost]')).toHaveAttribute('aria-pressed', 'true')
  await cycle(1)
  await expect(page.locator('[data-action=dungeon]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-action=start]')).toBeFocused()
  await fight(page)
  await expect(page.locator('.status.p1 .id')).toContainText('Easter Bunny')
  await expect(page.locator('.status.p2 .id')).toContainText('Jack Frost')
  await page.keyboard.press('KeyE')
  await expect(page.locator('.status.p2 .damage span')).toHaveText(
    String(FIGHTERS.bunny.moves.special.damage),
  )
  await page.keyboard.press('Escape')
  await expect(page.locator('.pause .tag')).toContainText('Krampus’s Dungeon')
  await click(page, 'restart')
  await waitForFight(page)
  await page.keyboard.press('Numpad5')
  await expect(page.locator('.status.p1 .damage span')).toHaveText(
    String(FIGHTERS.frost.moves.special.damage),
  )
  await page.keyboard.press('Escape')
  await expect(page.locator('.pause .tag')).toContainText('Krampus’s Dungeon')
})

test('inspect and rotate the in-game models, swap opponents and change the arena', async ({ page }) => {
  await click(page, 'local')
  await click(page, 'bunny')
  await click(page, 'rival-frost')
  await click(page, 'frost')
  await expect(page.locator('[data-action=rival-bunny]')).toHaveAttribute('aria-pressed', 'true')
  test.setTimeout(150_000)
  for (const id of Object.keys(FIGHTERS)) {
    await click(page, 'model-' + id)
    await expect(page.locator('.showcase.' + id + ' #inspect canvas')).toBeVisible()
    await click(page, 'turnLeft')
    await click(page, 'zoom')
    await expect(page.locator('.zoom')).toContainText('Full body')
    await page.keyboard.press('Escape')
  }
  await expect(page.locator('.fighter.frost')).toHaveAttribute('aria-pressed', 'true')
  await click(page, 'dungeon')
  await fight(page)
  await page.keyboard.press('Escape')
  await click(page, 'home')
  await click(page, 'local')
  await click(page, 'workshop')
  await click(page, 'santa')
  await click(page, 'rival-krampus')
  await fight(page)
  await expect(page.locator('#scene canvas')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(page.locator('.pause .tag')).toContainText('Santa’s Workshop')
})

test('Horseman and Leprechaun can trade specials in Easter Wonderland', async ({ page }) => {
  await click(page, 'local')
  await expect(page.locator('.card')).toHaveCount(14)
  await expect(page.locator('.venue')).toHaveCount(14)
  await click(page, 'horseman')
  await click(page, 'rival-leprechaun')
  await click(page, 'wonderland')
  await fight(page)
  await expect(page.locator('.status.p1 .id')).toContainText('Headless Horseman')
  await expect(page.locator('.status.p2 .id')).toContainText('Leprechaun')
  await page.keyboard.press('Numpad5')
  await expect(page.locator('.status.p1 .damage span')).toHaveText(
    String(3 * FIGHTERS.leprechaun.moves.special.damage),
  )
  await page.keyboard.press('Escape')
  await expect(page.locator('.pause .tag')).toContainText('Easter Wonderland')
  await click(page, 'restart')
  await waitForFight(page)
  await page.keyboard.press('KeyE')
  await expect(page.locator('.status.p2 .damage span')).toHaveText(
    String(FIGHTERS.horseman.moves.special.damage),
  )
})

test('every home arena is selectable and all four larger modes load with the right fighters', async ({
  page,
}) => {
  test.setTimeout(175_000)
  for (const [mode, stage, size, teams] of [
    ['2v2', 'tavern', 4, true],
    ['ffa4', 'palace', 4, false],
    ['4v4', 'mountain', 8, true],
    ['ffa8', 'express', 8, false],
  ] as const) {
    await click(page, 'solo')
    if (mode === '2v2') {
      for (const venue of await page.locator('.venue').all()) {
        await venue.click()
        await expect(venue).toHaveAttribute('aria-pressed', 'true')
        const owner = (await venue.getAttribute('title'))!.split(' · ')[0]
        await expect(page.locator('.maps h2')).toContainText(owner)
      }
      await page.keyboard.press('ArrowUp')
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('Enter')
    } else await click(page, 'mode-' + mode)
    await expect(page.locator('.seat')).toHaveCount(size)
    await expect(page.locator('.maps h2')).toContainText(size === 4 ? '1.5×' : '2×')
    await click(page, 'seat-0')
    await click(page, 'snowman')
    await click(page, 'nutcracker')
    await click(page, 'seat-' + (size - 1))
    await click(page, 'time')
    await expect(page.locator('.seat').last()).toContainText('Father Time')
    await expect(page.locator('.seat').first()).toHaveAttribute('aria-pressed', 'true')
    await click(page, stage)
    await click(page, 'start')
    await expect(page.locator('.partyHud .status')).toHaveCount(size)
    await expect(page.locator('.partyHud.teams')).toHaveCount(teams ? 1 : 0)
    await expect(page.locator('.status.p1 .id')).toContainText('Snowman')
    await expect(page.locator('.status.p2 .id')).toContainText('Nutcracker')
    await expect(page.locator('.status .id strong').filter({ hasText: 'CPU' })).toHaveCount(size - 1)
    await expect(page.locator('.timer span')).not.toHaveText('0:00', { timeout: 30000 })
    await page.keyboard.press('Escape')
    await click(page, 'home')
  }
})

test('local teammates can bring two more controllers and restart a full 2v2', async ({ page }) => {
  await page.evaluate(() => {
    const pads = [0, 1].map((index) => ({
      index,
      id: 'Gamepad',
      mapping: 'standard',
      connected: true,
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
      axes: [0, 0, 0, 0],
    }))
    Object.defineProperty(navigator, 'getGamepads', { value: () => pads, configurable: true })
  })
  await click(page, 'local')
  await click(page, 'mode-2v2')
  await click(page, 'allies')
  await click(page, 'humans')
  await click(page, 'humans')
  await expect(page.locator('.seat').nth(1)).toContainText('Blue · P2')
  await expect(page.locator('.seat').nth(2)).toContainText('Pad 1')
  await expect(page.locator('.seat').last()).toContainText('Pad 2')
  await click(page, 'grove')
  await click(page, 'start')
  await expect(page.locator('.teams .status .id strong')).toHaveText(['P1', 'P2', 'P3', 'P4'])
  await page.keyboard.press('Escape')
  await expect(page.locator('.pause .tag')).toContainText('2v2 · Enchanted Grove')
  await click(page, 'restart')
  await expect(page.locator('.teams .status')).toHaveCount(4)
  await expect(page.locator('.timer span')).not.toHaveText('0:00', { timeout: 30000 })
})
