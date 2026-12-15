import { test, expect, type Page } from '@playwright/test'
import { FIGHTERS } from '../src/sim/rules'

const action = (page: Page, name: string) => page.locator(`[data-action="${name}"]`)
async function controls(page: Page) {
  await action(page, 'settings').click()
  await action(page, 'help').click()
}

async function fight(page: Page) {
  await action(page, 'start').click()
  await expect(page.locator('.timer span')).not.toHaveText('0:00', { timeout: 25_000 })
}

const damage = (page: Page, player: number, amount: number) =>
  expect(page.locator(`.status.p${player} .damage span`)).toHaveText(String(amount))

test.beforeEach(({ page }) => {
  page.on('pageerror', (error) => {
    throw error
  })
})

test('confirm a key swap, adjust mouse shortcuts during a match and reload', async ({ page }) => {
  await page.goto('/')
  await controls(page)
  const jump = page.locator('[data-player="0"][data-key=jump]')
  const right = page.locator('[data-player="0"][data-key=right]')
  await jump.click()
  await page.keyboard.press('KeyD')
  const conflict = page.locator('.keyCapture')
  await expect(conflict).toContainText('Move right')
  await expect(conflict.locator('kbd')).toHaveText('D')
  await action(page, 'swapKeys').click()
  await expect(jump).toHaveText('D')
  await expect(right).toHaveText('W')

  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await action(page, 'local').click()
  await fight(page)
  await page.keyboard.press('Escape')
  await action(page, 'help').click()
  await action(page, 'mouse0').click()
  await action(page, 'mouse-special').click()
  await action(page, 'mouse2').click()
  await action(page, 'mouse-off').click()
  await page.keyboard.press('Escape')
  await action(page, 'resume').click()
  await page.mouse.click(400, 260)
  await damage(page, 2, FIGHTERS.santa.moves.special.damage)

  await page.reload()
  await controls(page)
  await expect(jump).toHaveText('D')
  await expect(right).toHaveText('W')
  await expect(action(page, 'mouse0')).toContainText('Special')
  await expect(action(page, 'mouse2')).toContainText('Off')
})

// Hold each button across a render, then release it before the next navigation step.
async function pressPads(page: Page, ...buttons: number[]) {
  await page.evaluate(async (buttons) => {
    const pads = navigator.getGamepads()
    for (const pressed of [true, false]) {
      buttons.forEach((button, i) =>
        Object.assign(pads[i]!.buttons[button], { pressed, value: Number(pressed) }),
      )
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      )
    }
  }, buttons)
}

test('two controller profiles survive reload, drive both fighters and reset separately', async ({ page }) => {
  await page.addInitScript(() => {
    const pads = [0, 1].map((index) => ({
      id: 'Xbox Wireless Controller',
      index,
      connected: true,
      mapping: 'standard',
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })),
    }))
    Object.defineProperty(navigator, 'getGamepads', { value: () => pads })
  })
  const bind = (key: string) => page.locator(`[data-action=padBind][data-pad-key="${key}"]`)
  await page.goto('/')
  await controls(page)
  await action(page, 'padTab').click()
  await bind('special').click()
  // B is also the menu's Back action. Capture must consume it.
  await pressPads(page, 1)
  await expect(bind('special')).toHaveText('B')
  await expect(bind('heavy')).toHaveText('Y')
  await action(page, 'padP2').click()
  await expect(bind('special')).toHaveText('Y')
  await bind('special').click()
  await action(page, 'pad-2').click()
  await expect(bind('special')).toHaveText('X')
  await expect(bind('light')).toHaveText('Y')

  await page.reload()
  await action(page, 'local').click()
  await action(page, 'rival-frost').click()
  await fight(page)
  // Simultaneous casts allow both projectiles to launch from the initial spacing.
  await pressPads(page, 1, 2)
  await damage(page, 1, FIGHTERS.frost.moves.special.damage)
  await damage(page, 2, FIGHTERS.santa.moves.special.damage)

  await page.keyboard.press('Escape')
  await action(page, 'help').click()
  await action(page, 'padTab').click()
  await action(page, 'padP2').click()
  await expect(bind('special')).toHaveText('X')
  await action(page, 'standard').click()
  await expect(bind('special')).toHaveText('Y')
  await expect(bind('light')).toHaveText('X')
  await action(page, 'padP1').click()
  await expect(bind('special')).toHaveText('B')
})

test.describe('touch settings', () => {
  test.use({ hasTouch: true, viewport: { width: 812, height: 375 } })
  test('flipped controls work after a reload and can be restored while paused', async ({ page }) => {
    await page.goto('/')
    await controls(page)
    await action(page, 'touchTab').tap()
    await action(page, 'touch-size-large').tap()
    await action(page, 'touch-opacity-50').tap()
    await action(page, 'touch-flip').tap()
    await page.reload()
    await action(page, 'local').tap()
    await fight(page)

    const left = page.locator('[data-touch=left]')
    const jump = page.locator('[data-touch=jump]')
    await expect(left).toHaveCSS('opacity', '0.5')
    const large = (await left.boundingBox())!
    expect(large.x).toBeGreaterThan((await jump.boundingBox())!.x)
    await page.locator('[data-touch=special]').tap()
    await damage(page, 2, FIGHTERS.santa.moves.special.damage)

    await action(page, 'pause').tap()
    await action(page, 'help').tap()
    await action(page, 'touchTab').tap()
    await action(page, 'touch-reset').tap()
    await page.keyboard.press('Escape')
    await action(page, 'resume').tap()
    await expect(left).toHaveCSS('opacity', '1')
    const normal = (await left.boundingBox())!
    expect(normal.width).toBeLessThan(large.width)
    expect(normal.x).toBeLessThan((await jump.boundingBox())!.x)
  })
})
