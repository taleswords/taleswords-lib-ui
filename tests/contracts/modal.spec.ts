import { test, expect } from '@playwright/test'

test.describe('ModalBase contract', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/lib/modals')
        await expect(page.locator('[data-testid="open-basic-modal"]')).toBeVisible()
    })

    test('open basic modal, verify visible, close via Escape', async ({ page }) => {
        await page.locator('[data-testid="open-basic-modal"]').click()

        const modal = page.locator('[data-testid="modal-base"]')
        await expect(modal).toBeVisible()

        await page.keyboard.press('Escape')
        await expect(modal).not.toBeVisible()
    })

    test('open modal, close via overlay click', async ({ page }) => {
        await page.locator('[data-testid="open-basic-modal"]').click()

        const modal = page.locator('[data-testid="modal-base"]')
        await expect(modal).toBeVisible()

        // Click the overlay (the modal backdrop area outside the dialog)
        const overlay = page.locator('.modal-overlay')
        await overlay.click({ position: { x: 10, y: 10 } })
        await expect(modal).not.toBeVisible()
    })

    test('beforeClose: confirm dialog prevents close', async ({ page }) => {
        // "Open with Confirm" button
        await page.locator('[data-testid="open-confirm-modal"]').click()

        const modal = page.locator('[data-testid="modal-base"]')
        await expect(modal).toBeVisible()

        // Dismiss the confirm dialog (cancel)
        page.on('dialog', (dialog) => dialog.dismiss())
        await page.keyboard.press('Escape')

        // Modal should stay open because confirm was dismissed
        await expect(modal).toBeVisible()
    })

    test('nested modals: close inner, outer stays visible', async ({ page }) => {
        // Open outer modal
        await page.locator('[data-testid="open-nested-modal"]').click()
        const outerModal = page.locator('[data-testid="modal-base"]').first()
        await expect(outerModal).toBeVisible()

        // Open inner modal
        await page.locator('text=Open Inner Modal').click()
        const innerModal = page.locator('[data-testid="modal-base"]').nth(1)
        await expect(innerModal).toBeVisible()

        // Close inner via Escape
        await page.keyboard.press('Escape')
        await expect(innerModal).not.toBeVisible()

        // Outer should still be visible
        await expect(outerModal).toBeVisible()
    })
})

// ── 2.9.1: the keyboard stays in the dialog, the page behind stays still ──

test.describe('ModalBase contract: focus and scroll lock', () => {
    test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 500 })
        await page.goto('/lib/modals')
        await expect(page.locator('[data-testid="open-mounted-modal"]')).toBeVisible()
    })

    const focusIsInside = (page: import('@playwright/test').Page, testId: string) =>
        page.evaluate((id) => {
            const dialog = document.querySelector(`[data-testid="${id}"]`)
            return !!dialog && dialog.contains(document.activeElement)
        }, testId)

    test('a modal mounted open takes focus; Tab and Shift+Tab never leave it', async ({ page }) => {
        await page.locator('[data-testid="open-mounted-modal"]').click()
        const modal = page.locator('[data-testid="modal-mounted-open"]')
        await expect(modal).toBeVisible()
        await expect.poll(() => focusIsInside(page, 'modal-mounted-open')).toBe(true)

        // Five stops: the close button, two fields, Cancel, Save. Twice round, and more.
        const seen = new Set<string>()
        for (let i = 0; i < 12; i++) {
            await page.keyboard.press('Tab')
            expect(await focusIsInside(page, 'modal-mounted-open')).toBe(true)
            seen.add(await page.evaluate(() => {
                const dialog = document.querySelector('[data-testid="modal-mounted-open"]')!
                return String(Array.from(dialog.querySelectorAll('button, input')).indexOf(document.activeElement as Element))
            }))
        }
        expect([...seen].sort()).toEqual(['0', '1', '2', '3', '4'])
        for (let i = 0; i < 12; i++) {
            await page.keyboard.press('Shift+Tab')
            expect(await focusIsInside(page, 'modal-mounted-open')).toBe(true)
        }
    })

    test('a modal opened through v-model returns focus to the button that opened it', async ({ page }) => {
        const opener = page.locator('[data-testid="open-basic-modal"]')
        await opener.click()
        await expect(page.getByRole('dialog')).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(page.getByRole('dialog')).toHaveCount(0)
        await expect(opener).toBeFocused()
    })

    test('the page behind is locked while a modal mounted open stands, and released after', async ({ page }) => {
        const locked = () => page.evaluate(() => ({
            cls: document.body.classList.contains('modal-open'),
            overflow: getComputedStyle(document.body).overflow,
        }))
        expect((await locked()).cls).toBe(false)
        await page.locator('[data-testid="open-mounted-modal"]').click()
        await expect(page.locator('[data-testid="modal-mounted-open"]')).toBeVisible()
        expect(await locked()).toEqual({ cls: true, overflow: 'hidden' })
        await page.keyboard.press('Escape')
        await expect(page.locator('[data-testid="modal-mounted-open"]')).toHaveCount(0)
        expect((await locked()).cls).toBe(false)
    })

    test('nested: with the inner closed the page stays locked and Tab stays in the outer', async ({ page }) => {
        await page.locator('[data-testid="open-nested-modal"]').click()
        const dialogs = page.getByRole('dialog')
        await expect(dialogs).toHaveCount(1)
        await page.getByRole('button', { name: 'Open Inner Modal' }).click()
        await expect(dialogs).toHaveCount(2)
        await page.keyboard.press('Escape')
        await expect(dialogs).toHaveCount(1)
        expect(await page.evaluate(() => document.body.classList.contains('modal-open'))).toBe(true)
        for (let i = 0; i < 8; i++) {
            await page.keyboard.press('Tab')
            expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true)
        }
        await page.keyboard.press('Escape')
        await expect(dialogs).toHaveCount(0)
        expect(await page.evaluate(() => document.body.classList.contains('modal-open'))).toBe(false)
    })
})

// ── 2.9.2: a modal mounted open gives focus back, and the opener's tooltip stays away after a mouse close ──

test.describe('ModalBase contract: focus returns to the opener', () => {
    test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 800 })
        await page.goto('/lib/modals')
        await expect(page.locator('[data-testid="open-mounted-modal"]')).toBeVisible()
    })

    test('opened and closed with the mouse: focus is on the opener and its tooltip is not shown', async ({ page }) => {
        const opener = page.locator('[data-testid="open-mounted-modal"]')
        await opener.click()
        const modal = page.locator('[data-testid="modal-mounted-open"]')
        await expect(modal).toBeVisible()
        await modal.getByRole('button', { name: 'Cancel' }).click()
        await expect(modal).toHaveCount(0)
        // The pointer leaves whatever it rests on, so only focus could open a tooltip now.
        await page.mouse.move(0, 0)
        await expect(opener).toBeFocused()
        await page.waitForTimeout(400)
        await expect(page.getByRole('tooltip').filter({ hasText: 'Opens a form' })).toBeHidden()
    })

    test('opened and closed with the keyboard: focus is on the opener', async ({ page }) => {
        const opener = page.locator('[data-testid="open-mounted-modal"]')
        await opener.focus()
        await page.keyboard.press('Enter')
        const modal = page.locator('[data-testid="modal-mounted-open"]')
        await expect(modal).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(modal).toHaveCount(0)
        await expect(opener).toBeFocused()
    })
})
