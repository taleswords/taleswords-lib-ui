import { test, expect, type Page } from '@playwright/test'

// The place and the widths of the toast area are computed by the browser from lib-ui's tokens:
// only a real layout can hold them.

const toasts = '[data-testid="toast-area"] [data-testid="toast-base"]'

async function open(page: Page, width: number, height: number): Promise<void> {
    await page.setViewportSize({ width, height })
    await page.goto('/lib/notifications')
    await expect(page.locator('[data-testid="toast-info"]')).toBeVisible()
}

async function setTokens(page: Page, tokens: Record<string, string>): Promise<void> {
    await page.evaluate((entries) => {
        for (const [name, value] of entries) document.body.style.setProperty(name, value)
    }, Object.entries(tokens))
}

async function box(page: Page, index = 0): Promise<{ x: number; y: number; width: number; height: number }> {
    const toast = page.locator(toasts).nth(index)
    await expect(toast).toBeVisible()
    // The enter transition slides the toast in: wait for it to rest.
    await page.waitForTimeout(450)
    const rect = await toast.boundingBox()
    if (!rect) throw new Error('the toast has no box')
    return rect
}

for (const [width, height] of [[1440, 900], [375, 812]] as const) {
    test.describe(`ToastArea contract: the default place (${width})`, () => {
        test.beforeEach(async ({ page }) => open(page, width, height))

        test('a short toast stands 16px from the top and the right, 280px wide', async ({ page }) => {
            await page.locator('[data-testid="toast-info"]').click()
            const rect = await box(page)
            expect(rect.y).toBeCloseTo(16, 0)
            expect(width - (rect.x + rect.width)).toBeCloseTo(16, 0)
            expect(rect.width).toBeCloseTo(280, 0)
        })

        test('a long toast is bounded and wraps', async ({ page }) => {
            await page.locator('[data-testid="toast-long"]').click()
            const rect = await box(page)
            expect(rect.width).toBeCloseTo(Math.min(420, width - 32), 0)
            expect(width - (rect.x + rect.width)).toBeCloseTo(16, 0)
            // More than one line of the 14px message.
            expect(rect.height).toBeGreaterThan(60)
        })

        test('a short toast under a long one is as wide as the long one', async ({ page }) => {
            await page.locator('[data-testid="toast-long"]').click()
            await page.locator('[data-testid="toast-info"]').click()
            const first = await box(page, 0)
            const second = await box(page, 1)
            expect(second.width).toBeCloseTo(first.width, 0)
            expect(second.x).toBeCloseTo(first.x, 0)
        })
    })
}

test.describe('ToastArea contract: placed by the page', () => {
    test('an offset place at 1440: the top, the right inset and a narrower bound', async ({ page }) => {
        await open(page, 1440, 900)
        await setTokens(page, { '--toast-area-top': '80px', '--toast-area-right': '336px', '--toast-max-width': '300px' })
        await page.locator('[data-testid="toast-long"]').click()
        const rect = await box(page)
        expect(rect.y).toBeCloseTo(80, 0)
        expect(1440 - (rect.x + rect.width)).toBeCloseTo(336, 0)
        expect(rect.width).toBeCloseTo(300, 0)
    })

    test('both sides anchored at 375: the toast lies between the insets, its close control on screen', async ({ page }) => {
        await open(page, 375, 812)
        await setTokens(page, { '--toast-area-left': '63px', '--toast-area-right': '16px' })
        await page.locator('[data-testid="toast-long"]').click()
        const rect = await box(page)
        expect(rect.x).toBeGreaterThanOrEqual(63 - 0.5)
        expect(rect.x + rect.width).toBeLessThanOrEqual(375 - 16 + 0.5)
        const close = await page.locator(toasts).first().getByRole('button', { name: 'Dismiss notification' }).boundingBox()
        expect(close).not.toBeNull()
        expect(close!.x + close!.width).toBeLessThanOrEqual(375 - 16 + 0.5)
    })

    test('both sides anchored at 320, the room narrower than the least width: the toast narrows to the room', async ({ page }) => {
        await open(page, 320, 568)
        await setTokens(page, { '--toast-area-left': '63px', '--toast-area-right': '16px' })
        await page.locator('[data-testid="toast-info"]').click()
        const rect = await box(page)
        expect(rect.x).toBeGreaterThanOrEqual(63 - 0.5)
        expect(rect.x + rect.width).toBeLessThanOrEqual(320 - 16 + 0.5)
        expect(rect.width).toBeCloseTo(241, 0)
    })

    test('a narrow screen with nothing set (300): the toast lies wholly inside the viewport', async ({ page }) => {
        await open(page, 300, 568)
        await page.locator('[data-testid="toast-info"]').click()
        const rect = await box(page)
        expect(rect.x).toBeGreaterThanOrEqual(0)
        expect(rect.x + rect.width).toBeLessThanOrEqual(300)
    })

    test('anchored from the bottom: the toast stands on the bottom offset', async ({ page }) => {
        await open(page, 1440, 900)
        await setTokens(page, { '--toast-area-top': 'auto', '--toast-area-bottom': '184px' })
        await page.locator('[data-testid="toast-info"]').click()
        const rect = await box(page)
        expect(900 - (rect.y + rect.height)).toBeCloseTo(184, 0)
    })

    test('a long unbroken word wraps inside the bound', async ({ page }) => {
        await open(page, 1440, 900)
        await page.locator('[data-testid="toast-unbroken"]').click()
        const rect = await box(page)
        expect(rect.width).toBeCloseTo(420, 0)
        const message = await page.locator(toasts).first().locator('.toast__message').evaluate(
            (el) => ({ scroll: el.scrollWidth, client: el.clientWidth }),
        )
        expect(message.scroll).toBeLessThanOrEqual(message.client)
    })

    test("the playground's own switch places the area and puts it back", async ({ page }) => {
        await open(page, 1440, 900)
        await page.locator('[data-testid="toast-place"]').click()
        await page.locator('[data-testid="toast-long"]').click()
        const placed = await box(page)
        expect(placed.y).toBeCloseTo(80, 0)
        expect(placed.x).toBeCloseTo(48, 0)
        expect(placed.width).toBeCloseTo(300, 0)
        await page.locator('[data-testid="toast-place"]').click()
        const back = await box(page)
        expect(back.y).toBeCloseTo(16, 0)
        expect(1440 - (back.x + back.width)).toBeCloseTo(16, 0)
        expect(back.width).toBeCloseTo(420, 0)
    })
})
