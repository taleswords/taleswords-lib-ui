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
