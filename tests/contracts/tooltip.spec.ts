import { test, expect } from '@playwright/test'

// The trigger with the 500 ms open delay: wide enough that hover-then-click always lands inside it.
const TIP = 'Slow open (500ms)'

test.describe('TooltipBase contract: one pending open', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/lib/tooltips')
        await expect(page.getByRole('button', { name: 'Slow open' })).toBeVisible()
    })

    test('hover and wait: the tooltip shows', async ({ page }) => {
        await page.getByRole('button', { name: 'Slow open' }).hover()
        await expect(page.getByRole('tooltip').filter({ hasText: TIP })).toBeVisible()
    })

    test('hover, click at once, leave: the tooltip never shows', async ({ page }) => {
        const button = page.getByRole('button', { name: 'Slow open' })
        await button.hover()
        // The press focuses the button inside the open delay: a second request to open.
        await page.mouse.down()
        await page.mouse.up()
        await expect(button).toBeFocused()
        await page.mouse.move(0, 0)
        // Well past the open delay of either request.
        await page.waitForTimeout(1200)
        await expect(page.getByRole('tooltip').filter({ hasText: TIP })).toBeHidden()
    })
})

// ── 2.9.2: a tooltip answers keyboard focus, not a script's focus after a mouse action ──

test.describe('TooltipBase contract: keyboard focus only', () => {
    const TIP = 'Focused by a script'

    test.beforeEach(async ({ page }) => {
        await page.goto('/lib/tooltips')
        await expect(page.locator('[data-testid="tooltip-focus-by-script"]')).toBeVisible()
    })

    test('Tab onto a trigger: the tooltip shows', async ({ page }) => {
        await page.locator('[data-testid="tooltip-focus-by-script"]').focus()
        await page.keyboard.press('Tab')
        await expect(page.locator('[data-testid="tooltip-script-target"]')).toBeFocused()
        await expect(page.getByRole('tooltip').filter({ hasText: TIP })).toBeVisible()
    })

    test('a mouse click elsewhere whose handler focuses the trigger: no tooltip; hovering it then shows it', async ({ page }) => {
        await page.locator('[data-testid="tooltip-focus-by-script"]').click()
        const target = page.locator('[data-testid="tooltip-script-target"]')
        await expect(target).toBeFocused()
        await page.waitForTimeout(400)
        await expect(page.getByRole('tooltip').filter({ hasText: TIP })).toBeHidden()
        await target.hover()
        await expect(page.getByRole('tooltip').filter({ hasText: TIP })).toBeVisible()
    })

    test('Enter on a button elsewhere whose handler focuses the trigger: the tooltip shows', async ({ page }) => {
        await page.locator('[data-testid="tooltip-focus-by-script"]').focus()
        await page.keyboard.press('Enter')
        await expect(page.locator('[data-testid="tooltip-script-target"]')).toBeFocused()
        await expect(page.getByRole('tooltip').filter({ hasText: TIP })).toBeVisible()
    })
})
