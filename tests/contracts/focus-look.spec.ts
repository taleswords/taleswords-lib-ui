import { test, expect, type Locator, type Page } from '@playwright/test'

// 2.17.0: what a focused control looks like is decided by the cascade and by :focus-visible:
// only a real browser can hold it.

interface Look {
    border: string
    shadow: string
    box: string
}

async function setTheme(page: Page, theme: 'light' | 'dark'): Promise<void> {
    await page.evaluate((dark) => document.documentElement.setAttribute('data-theme', dark ? 'dark' : ''), theme === 'dark')
}

async function look(target: Locator): Promise<Look> {
    return target.evaluate((node) => {
        const style = getComputedStyle(node)
        const rect = node.getBoundingClientRect()
        return {
            border: `${style.borderTopColor} ${style.borderTopWidth}`,
            shadow: style.boxShadow,
            box: [rect.x, rect.y, rect.width, rect.height].map((value) => Math.round(value * 100) / 100).join(','),
        }
    })
}

async function colour(page: Page, token: string): Promise<string> {
    return page.evaluate((name) => {
        const probe = document.createElement('div')
        probe.style.color = `var(${name})`
        document.body.appendChild(probe)
        const resolved = getComputedStyle(probe).color
        probe.remove()
        return resolved
    }, token)
}

// Lets the 0.3s colour transitions end before a look is read.
const settle = (page: Page): Promise<void> => page.waitForTimeout(450)

for (const theme of ['light', 'dark'] as const) {
    test.describe(`focus look contract (${theme})`, () => {
        for (const [name, selector] of [
            ['a single-line field', '[data-testid="error-field"] input.textbox__input--error'],
            ['a textarea', '[data-testid="error-textarea"] textarea.textbox__input--error'],
        ] as const) {
            test(`${name} in error keeps its red edge and gains a solid ring with the focus`, async ({ page }) => {
                await page.goto('/lib/textboxes')
                await setTheme(page, theme)
                const field = page.locator(selector).first()
                await field.scrollIntoViewIfNeeded()
                await settle(page)
                const error = await colour(page, '--textbox-border-error')
                const ring = await colour(page, '--general-focus-ring')
                const rest = await look(field)
                expect(rest.border).toBe(`${error} 1px`)
                expect(rest.shadow).toBe('none')

                await field.focus()
                await settle(page)
                const focused = await look(field)
                expect(focused.border).toBe(`${error} 1px`)
                expect(focused.shadow).toBe(`${ring} 0px 0px 0px 2px`)
                expect(focused.box).toBe(rest.box)
            })
        }

        test('a field without error keeps the focus look it had', async ({ page }) => {
            await page.goto('/lib/textboxes')
            await setTheme(page, theme)
            const field = page.locator('input.textbox__input:not(.textbox__input--error)').first()
            await field.focus()
            await settle(page)
            const focused = await look(field)
            expect(focused.border).toBe(`${await colour(page, '--textbox-border-focus')} 1px`)
            expect(focused.shadow).not.toBe(`${await colour(page, '--general-focus-ring')} 0px 0px 0px 2px`)
            expect(focused.shadow).not.toBe('none')
        })

        test('a dropdown trigger in error keeps its red edge under keyboard focus, with the ring', async ({ page }) => {
            await page.goto('/lib/dropdowns')
            await setTheme(page, theme)
            const trigger = page.locator('.dropdown-trigger--error').first()
            await trigger.scrollIntoViewIfNeeded()
            const rest = await look(trigger)
            // Put the focus on the control before it, then reach the trigger by Tab.
            await trigger.evaluate((node) => {
                const all = [...document.querySelectorAll<HTMLElement>('button, input, a[href], [tabindex]')]
                all[all.indexOf(node as HTMLElement) - 1]?.focus()
            })
            await page.keyboard.press('Tab')
            await settle(page)
            expect(await trigger.evaluate((node) => document.activeElement === node && node.matches(':focus-visible'))).toBe(true)
            const focused = await look(trigger)
            expect(focused.border).toBe(`${await colour(page, '--textbox-border-error')} 1px`)
            expect(focused.shadow).toBe(`${await colour(page, '--general-focus-ring')} 0px 0px 0px 2px`)
            expect(focused.box).toBe(rest.box)
        })

        test('the dialog\'s close button shows a border and a ring with keyboard focus, and nothing moves', async ({ page }) => {
            await page.goto('/lib/modals')
            await setTheme(page, theme)
            await page.locator('[data-testid="open-basic-modal"]').click()
            const close = page.locator('.modal-header__close').first()
            const title = page.locator('.modal-header__title').first()
            const header = page.locator('.modal-header').first()
            await expect(close).toBeVisible()
            await settle(page)
            const ring = await colour(page, '--general-focus-ring')
            const rest = { close: await look(close), title: await look(title), header: await look(header) }
            // The box of the close button before 2.17.0, at the playground's default density.
            expect(rest.close.box.split(',').slice(2).join(',')).toBe('32,31.5')
            expect(rest.close.shadow).toBe('none')

            for (let i = 0; i < 8; i++) {
                if (await close.evaluate((node) => document.activeElement === node)) break
                await page.keyboard.press('Tab')
            }
            await settle(page)
            expect(await close.evaluate((node) => node.matches(':focus-visible'))).toBe(true)
            const focused = { close: await look(close), title: await look(title), header: await look(header) }
            expect(focused.close.border).toBe(`${ring} 1px`)
            expect(focused.close.shadow).toBe(`${ring} 0px 0px 0px 2px`)
            expect(focused.close.box).toBe(rest.close.box)
            expect(focused.title.box).toBe(rest.title.box)
            expect(focused.header.box).toBe(rest.header.box)
        })

        test('a pointer press on the close button shows neither the border nor the ring', async ({ page }) => {
            await page.goto('/lib/modals')
            await setTheme(page, theme)
            await page.locator('[data-testid="open-basic-modal"]').click()
            const close = page.locator('.modal-header__close').first()
            await expect(close).toBeVisible()
            await settle(page)
            const rect = await close.boundingBox()
            if (!rect) throw new Error('the close button has no box')
            await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2)
            await page.mouse.down()
            await settle(page)
            const pressed = await look(close)
            expect(pressed.border).toBe('rgba(0, 0, 0, 0) 1px')
            expect(pressed.shadow).toBe('none')
            await page.mouse.up()
        })
    })
}
