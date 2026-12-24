import { test, expect, type Page } from '@playwright/test'

// 2.16.0: a toast wears a 1px border on all four sides and keeps its box. The box, the place of its words and
// the place of its dismiss button are computed by the browser: only a real layout can hold them.

const toasts = '[data-testid="toast-area"] [data-testid="toast-base"]'

interface Measured {
    width: number
    height: number
    messageLeft: number
    messageTop: number
    dismissRight: number
    borders: string[]
    borderColors: string[]
    spaceMd: number
    spaceLg: number
    toastBorder: string
}

async function measure(page: Page, theme: 'light' | 'dark', trigger: string): Promise<Measured> {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto('/lib/notifications')
    await page.evaluate((dark) => document.documentElement.setAttribute('data-theme', dark ? 'dark' : ''), theme === 'dark')
    await page.locator(`[data-testid="${trigger}"]`).click()
    const toast = page.locator(toasts).last()
    await expect(toast).toBeVisible()
    // The enter transition slides the toast in: wait for it to rest.
    await page.waitForTimeout(450)
    return toast.evaluate((node) => {
        const px = (value: string): number => {
            const probe = document.createElement('div')
            probe.style.width = value
            node.appendChild(probe)
            const width = probe.getBoundingClientRect().width
            probe.remove()
            return width
        }
        const colour = (value: string): string => {
            const probe = document.createElement('div')
            probe.style.color = value
            node.appendChild(probe)
            const resolved = getComputedStyle(probe).color
            probe.remove()
            return resolved
        }
        const rect = node.getBoundingClientRect()
        const message = node.querySelector('.toast__message')!.getBoundingClientRect()
        const dismiss = node.querySelector('.toast__dismiss')!.getBoundingClientRect()
        const style = getComputedStyle(node)
        return {
            width: rect.width,
            height: rect.height,
            messageLeft: message.left - rect.left,
            messageTop: message.top - rect.top,
            dismissRight: rect.right - dismiss.right,
            borders: [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth],
            borderColors: [style.borderTopColor, style.borderRightColor, style.borderBottomColor, style.borderLeftColor],
            spaceMd: px('var(--space-md)'),
            spaceLg: px('var(--space-lg)'),
            toastBorder: colour('var(--toast-border)'),
        }
    })
}

test.describe('ToastBase contract: a boundary on four sides, the box unchanged (2.16.0)', () => {
    for (const theme of ['light', 'dark'] as const) {
        test(`a one-line toast keeps its box and wears the border on every side (${theme})`, async ({ page }) => {
            const toast = await measure(page, theme, 'toast-persistent')
            expect(toast.borders).toEqual(['1px', '1px', '1px', '1px'])
            expect(new Set(toast.borderColors)).toEqual(new Set([toast.toastBorder]))
            // The box before 2.16.0: the least width, and a height of the dismiss button plus the two paddings.
            expect(toast.width).toBe(280)
            expect(toast.height).toBe(52)
            // The words begin after the 4px line and the padding, where they began before.
            expect(toast.messageLeft).toBeCloseTo(4 + toast.spaceLg, 1)
            expect(toast.messageTop).toBeCloseTo(toast.spaceMd, 1)
            expect(toast.dismissRight).toBeCloseTo(toast.spaceLg, 1)
        })

        test(`a wrapped toast keeps its width and the place of its words (${theme})`, async ({ page }) => {
            const toast = await measure(page, theme, 'toast-long')
            expect(toast.borders).toEqual(['1px', '1px', '1px', '1px'])
            expect(toast.width).toBe(420)
            expect(toast.messageLeft).toBeCloseTo(4 + toast.spaceLg, 1)
            expect(toast.messageTop).toBeCloseTo(toast.spaceMd, 1)
            expect(toast.dismissRight).toBeCloseTo(toast.spaceLg, 1)
        })
    }

    test('the variant line stands inside the border, in the variant\'s colour', async ({ page }) => {
        await page.goto('/lib/notifications')
        await page.locator('[data-testid="toast-error"]').click()
        const toast = page.locator(toasts).last()
        await expect(toast).toBeVisible()
        const shadow = await toast.evaluate((node) => getComputedStyle(node).boxShadow)
        // light theme: --alert-error-border is #EF9A9A
        expect(shadow).toContain('rgb(239, 154, 154) 3px 0px 0px 0px inset')
    })
})
