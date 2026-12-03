import { expect, test } from '@playwright/test'

// The landing page draws the same Terrain component as the map, and that component read the
// map's Terrain switch out of the app store. Turning the switch off on the map therefore emptied
// the landing model, which has no control of its own to bring it back.
//
// No test can see a shader and the page exposes no scene graph, so this compares canvas
// screenshots. The first half proves the probe notices a hidden terrain on the map; the second
// asserts the same switch does not change the landing model.
//
// Re-measured on the #72 scene (tone mapped, rings and tags, lease tube): hiding the map terrain
// changes the shot by 0.59 (threshold > 0.2) and the landing shot changes by 0.00002 (threshold
// < 0.01), so both thresholds stand.

test.use({ reducedMotion: 'reduce', viewport: { width: 800, height: 720 } })
// Two scene builds and four screenshots, on software WebGL. Fine alone; under a full parallel
// run the same work needs longer than the default budget.
test.setTimeout(120_000)

const relativeChange = (a: Buffer, b: Buffer) => Math.abs(a.length - b.length) / a.length

async function settle(page: import('@playwright/test').Page, selector: string, ms = 2000) {
  const canvas = page.locator(selector)
  // The scene chunk and the surveys are built lazily. Under a full parallel run that takes
  // longer than a fixed sleep allows, and a half-built canvas would compare unequal for the
  // wrong reason, so wait for the canvas to exist and to have been resized off its 300x150
  // default first.
  await expect(canvas).toBeVisible({ timeout: 120_000 })
  await expect
    .poll(async () => (await canvas.boundingBox())?.width ?? 0, { timeout: 120_000 })
    .toBeGreaterThan(300)
  await page.waitForTimeout(ms)
  return canvas.screenshot()
}

test('the landing model survives the map Terrain switch', async ({ page }) => {
  // A reference landing shot with the terrain switch untouched.
  await page.goto('/#/')
  const before = await settle(page, '.hero-stage canvas')

  await page.goto('/#/monitor')
  const camera = page.getByRole('group', { name: 'Camera view' })
  await expect(camera).toBeVisible({ timeout: 120_000 })
  // At 800 px the Map card starts folded, so open it before reaching for its switches.
  await page.getByRole('button', { name: 'Map panel' }).click()
  const card = page.getByRole('navigation', { name: 'Map' })
  await expect(card.getByLabel('Vertical exaggeration')).toBeVisible({ timeout: 120_000 })
  // A fixed pose, so only the terrain changes between the two map shots.
  await camera.getByRole('button', { name: 'Top' }).click()
  const withTerrain = await settle(page, '.scene-wrap canvas')

  await card.getByRole('switch', { name: 'Terrain' }).click()
  const withoutTerrain = await settle(page, '.scene-wrap canvas', 1200)
  // The switch still works, and the probe can tell a hidden terrain from a drawn one.
  expect(relativeChange(withTerrain, withoutTerrain)).toBeGreaterThan(0.2)

  // Back on the landing page the model is still drawn: nothing about the map's switch leaks in.
  await page.goto('/#/')
  const after = await settle(page, '.hero-stage canvas')
  expect(relativeChange(before, after)).toBeLessThan(0.01)
})
