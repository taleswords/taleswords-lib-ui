import { test, expect } from '@playwright/test'

test.describe('Fonts contract: the faces the library ships (2.14.0)', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/lib/display-fields')
        await expect(page.locator('[data-testid="type-specimen"]')).toBeVisible()
        await page.evaluate(async () => {
            await Promise.all([
                document.fonts.load('16px Lora'),
                document.fonts.load('400 16px "Source Sans Pro"'),
                document.fonts.load('600 16px "Source Sans Pro"'),
                document.fonts.load('italic 400 16px "Source Sans Pro"'),
            ])
            await document.fonts.ready
        })
    })

    test('a face named Lora is loaded, and none is named Lora Variable', async ({ page }) => {
        const families = await page.evaluate(() => [...document.fonts].map((face) => face.family.replace(/['"]/g, '')))
        expect(families).toContain('Lora')
        expect(families).not.toContain('Lora Variable')
        expect(await page.evaluate(() => document.fonts.check('16px Lora'))).toBe(true)
        const loaded = await page.evaluate(() => [...document.fonts]
            .filter((face) => face.family.replace(/['"]/g, '') === 'Lora' && face.status === 'loaded').length)
        expect(loaded).toBeGreaterThan(0)
    })

    test('the narrative line is not drawn in the fallback serif', async ({ page }) => {
        const widths = await page.locator('[data-testid="specimen-narrative"]').evaluate((el) => {
            const measure = (family: string): number => {
                const probe = document.createElement('span')
                probe.textContent = el.textContent
                probe.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font-size:16px;font-family:${family}`
                document.body.appendChild(probe)
                const width = probe.getBoundingClientRect().width
                probe.remove()
                return width
            }
            return { token: measure('var(--font-narrative)'), lora: measure('Lora'), serif: measure('serif') }
        })
        expect(widths.token).toBe(widths.lora)
        expect(widths.token).not.toBe(widths.serif)
    })

    test('Source Sans Pro has a 600 face of its own: semibold text has its own metrics', async ({ page }) => {
        const weights = await page.evaluate(() => [...document.fonts]
            .filter((face) => face.family.replace(/['"]/g, '') === 'Source Sans Pro' && face.status === 'loaded')
            .map((face) => face.weight))
        expect(weights).toContain('400')
        expect(weights).toContain('600')
        const regular = await page.locator('[data-testid="specimen-400"]').evaluate((el) => {
            const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect().width
        })
        const semibold = await page.locator('[data-testid="specimen-600"]').evaluate((el) => {
            const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect().width
        })
        // The two lines differ in their first word, so compare the same words in both weights.
        const same = await page.evaluate(() => {
            const measure = (weight: string): number => {
                const probe = document.createElement('span')
                probe.textContent = 'The quick brown fox jumps over the lazy dog'
                probe.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${weight} 16px "Source Sans Pro"`
                document.body.appendChild(probe)
                const width = probe.getBoundingClientRect().width
                probe.remove()
                return width
            }
            return { regular: measure('400'), medium: measure('500'), semibold: measure('600'), bold: measure('700') }
        })
        expect(regular).toBeGreaterThan(0)
        expect(semibold).toBeGreaterThan(0)
        expect(same.semibold).not.toBe(same.regular)
        // 500 is drawn from the regular face, 700 from the semibold face.
        expect(same.medium).toBe(same.regular)
        expect(same.bold).toBe(same.semibold)
    })

    test('weight 700 is drawn from the 600 face without thickening: the same pixels as 600', async ({ page }) => {
        const shots = await page.evaluate(async () => {
            const host = document.createElement('div')
            host.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#fff;padding:8px'
            const line = (weight: string, id: string): void => {
                const p = document.createElement('p')
                p.id = id
                p.textContent = 'A first-level heading Hamburgefonstiv'
                p.style.cssText = `margin:0;color:#000;white-space:nowrap;font:${weight} 32px "Source Sans Pro"`
                host.appendChild(p)
            }
            line('400', 'pixel-400'); line('600', 'pixel-600'); line('700', 'pixel-700')
            document.body.appendChild(host)
            await document.fonts.ready
            return true
        })
        expect(shots).toBe(true)
        const regular = await page.locator('#pixel-400').screenshot()
        const semibold = await page.locator('#pixel-600').screenshot()
        const bold = await page.locator('#pixel-700').screenshot()
        expect(semibold.equals(regular)).toBe(false)
        expect(bold.equals(semibold)).toBe(true)
    })

    test('Source Sans Pro has an italic face of its own: the system\'s voice is not a slanted upright (2.18.0)', async ({ page }) => {
        const styles = await page.evaluate(() => [...document.fonts]
            .filter((face) => face.family.replace(/['"]/g, '') === 'Source Sans Pro' && face.status === 'loaded')
            .map((face) => `${face.style} ${face.weight}`))
        expect(styles).toContain('italic 400')
        expect(await page.evaluate(() => document.fonts.check('italic 16px "Source Sans Pro"'))).toBe(true)
        const voice = page.locator('[data-testid="specimen-system-voice"]')
        await expect(voice).toHaveCSS('font-style', 'italic')
        expect((await voice.evaluate((el) => getComputedStyle(el).fontFamily)).replace(/['"]/g, '')).toContain('Source Sans Pro')
        // A true italic has its own metrics; a slanted upright keeps the regular's widths.
        const same = await page.evaluate(() => {
            const measure = (style: string): number => {
                const probe = document.createElement('span')
                probe.textContent = 'No text yet. The quick brown fox jumps over the lazy dog'
                probe.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${style} 400 16px "Source Sans Pro"`
                document.body.appendChild(probe)
                const width = probe.getBoundingClientRect().width
                probe.remove()
                return width
            }
            return { upright: measure('normal'), italic: measure('italic') }
        })
        expect(same.italic).toBeGreaterThan(0)
        expect(same.italic).not.toBe(same.upright)
    })
})
