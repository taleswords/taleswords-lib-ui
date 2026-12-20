import { test, expect } from '@playwright/test'

test.describe('DropdownBase contract', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/lib/dropdowns')
        await expect(page.locator('[data-testid="dropdown-basic"]')).toBeVisible()
    })

    test('open basic dropdown, select option, menu closes', async ({ page }) => {
        const dropdown = page.locator('[data-testid="dropdown-basic"]')
        await dropdown.click()

        // The panel is teleported to body: the open menu is the one listbox in the document.
        const menu = page.getByRole('listbox')
        await expect(menu).toBeVisible()

        const option = menu.getByRole('option').first()
        await option.click()

        await expect(menu).not.toBeVisible()
    })

    test('keyboard: open with Enter, navigate with arrows, select with Enter', async ({ page }) => {
        const dropdown = page.locator('[data-testid="dropdown-basic"]')
        const trigger = dropdown.getByRole('button')
        await trigger.focus()
        await trigger.press('Enter')

        const menu = page.getByRole('listbox')
        await expect(menu).toBeVisible()

        await page.keyboard.press('ArrowDown')
        await page.keyboard.press('ArrowDown')
        await page.keyboard.press('Enter')

        await expect(menu).not.toBeVisible()
    })

    test('custom trigger slot renders', async ({ page }) => {
        const customDropdown = page.locator('[data-testid="dropdown-custom"]')
        const customTrigger = customDropdown.getByRole('button', { name: 'Pick a user' })
        await expect(customTrigger).toBeVisible()
    })

    test('custom option slot renders', async ({ page }) => {
        const customDropdown = page.locator('[data-testid="dropdown-custom"]')
        await customDropdown.getByRole('button', { name: 'Pick a user' }).click()

        const menu = page.getByRole('listbox')
        await expect(menu).toBeVisible()

        // The page's #option slot draws the label's first letter in a round mark before the label;
        // the default option renders the label alone.
        const firstOption = menu.getByRole('option').first()
        await expect(firstOption).toBeVisible()
        const label = (await firstOption.locator('span').nth(1).textContent()) ?? ''
        expect(label.length).toBeGreaterThan(0)
        await expect(firstOption.locator('span').first()).toHaveText(label.charAt(0))
    })
})

test.describe('DropdownBase contract: placement, typed search, the active row (2.12.0)', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/lib/dropdowns')
        await expect(page.locator('[data-testid="dropdown-basic"]')).toBeVisible()
    })

    async function edges(page: import('@playwright/test').Page, testId: string) {
        const trigger = await page.locator(`[data-testid="${testId}"] .dropdown__trigger-wrapper`).boundingBox()
        const panel = await page.locator('.dropdown__panel').boundingBox()
        if (!trigger || !panel) throw new Error('no box')
        return { trigger, panel }
    }

    test('bottom-end: a panel wider than its trigger ends at the trigger\'s end edge, below it', async ({ page }) => {
        // In the middle of the window, so there is room below and the panel does not flip.
        await page.locator('[data-testid="dropdown-end-wide"]').evaluate((el) => el.scrollIntoView({ block: 'center' }))
        await page.locator('[data-testid="dropdown-end-wide"]').getByRole('button').click()
        await expect(page.getByRole('listbox')).toBeVisible()
        const { trigger, panel } = await edges(page, 'dropdown-end-wide')
        expect(panel.width).toBeGreaterThan(trigger.width + 20)
        expect(Math.abs((panel.x + panel.width) - (trigger.x + trigger.width))).toBeLessThanOrEqual(1)
        expect(panel.y).toBeGreaterThanOrEqual(trigger.y + trigger.height)
    })

    test('bottom-end: a panel no wider than its trigger keeps both edges', async ({ page }) => {
        await page.locator('[data-testid="dropdown-end-narrow"]').getByRole('button').click()
        await expect(page.getByRole('listbox')).toBeVisible()
        const { trigger, panel } = await edges(page, 'dropdown-end-narrow')
        expect(Math.abs((panel.x + panel.width) - (trigger.x + trigger.width))).toBeLessThanOrEqual(1)
        expect(Math.abs(panel.x - trigger.x)).toBeLessThanOrEqual(1)
    })

    test('bottom-end flips to top-end near the bottom of the window and keeps the end edge', async ({ page }) => {
        const dropdown = page.locator('[data-testid="dropdown-end-wide"]')
        // Put the trigger at the bottom edge of the window, so the panel cannot fit below.
        await dropdown.evaluate((el) => {
            const rect = el.getBoundingClientRect()
            let scroller: HTMLElement | null = el.parentElement
            while (scroller && scroller.scrollHeight <= scroller.clientHeight) scroller = scroller.parentElement
            const by = rect.bottom - (window.innerHeight - 8)
            if (scroller) scroller.scrollTop += by
            else window.scrollBy(0, by)
        })
        await dropdown.getByRole('button').click()
        await expect(page.getByRole('listbox')).toBeVisible()
        const { trigger, panel } = await edges(page, 'dropdown-end-wide')
        expect(trigger.y + trigger.height + panel.height).toBeGreaterThan(page.viewportSize()!.height)
        expect(panel.y + panel.height).toBeLessThanOrEqual(trigger.y)
        expect(Math.abs((panel.x + panel.width) - (trigger.x + trigger.width))).toBeLessThanOrEqual(1)
    })

    test('the default placement still opens at the trigger\'s start edge', async ({ page }) => {
        await page.locator('[data-testid="dropdown-basic"]').getByRole('button').click()
        await expect(page.getByRole('listbox')).toBeVisible()
        const { trigger, panel } = await edges(page, 'dropdown-basic')
        expect(Math.abs(panel.x - trigger.x)).toBeLessThanOrEqual(1)
    })

    test('type, then Enter chooses the first match', async ({ page }) => {
        const dropdown = page.locator('[data-testid="dropdown-typed"]')
        await dropdown.getByRole('button').click()
        const menu = page.getByRole('listbox')
        await expect(menu).toBeVisible()
        const search = page.locator('.dropdown__panel .dropdown-header__search-input')
        await search.fill('an')
        const active = menu.locator('.dropdown-menu__option--active')
        await expect(active).toHaveCount(1)
        await expect(active).toHaveText('Banana')
        await search.press('Enter')
        await expect(menu).not.toBeVisible()
        await expect(dropdown.getByRole('button')).toContainText('Banana')
    })

    test('the active row wears a 2px ring in the token\'s colour; a hovered row has none', async ({ page }) => {
        const dropdown = page.locator('[data-testid="dropdown-basic"]')
        const trigger = dropdown.getByRole('button')
        await trigger.focus()
        await trigger.press('Enter')
        const menu = page.getByRole('listbox')
        await expect(menu).toBeVisible()
        await page.keyboard.press('ArrowDown')
        const active = menu.locator('.dropdown-menu__option--active')
        await expect(active).toHaveCount(1)
        const ring = await active.evaluate((el) => {
            const probe = document.createElement('span')
            probe.style.color = 'var(--dropdown-item-active-ring)'
            document.body.appendChild(probe)
            const token = getComputedStyle(probe).color
            probe.remove()
            const style = getComputedStyle(el)
            return { width: style.outlineWidth, style: style.outlineStyle, colour: style.outlineColor, token }
        })
        expect(ring.width).toBe('2px')
        expect(ring.style).toBe('solid')
        expect(ring.colour).toBe(ring.token)

        const other = menu.getByRole('option').nth(2)
        await other.hover()
        expect(await other.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none')
    })
})
