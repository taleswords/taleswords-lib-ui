import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * Non-text contrast (WCAG 2.2 SC 1.4.11) of a control's resting boundary,
 * resolved through the real token files so a palette edit cannot regress it silently.
 */

const stylesDir = resolve(__dirname, '../../styles')

function declarations(file: string): Map<string, string> {
    const css = readFileSync(resolve(stylesDir, file), 'utf-8')
    const map = new Map<string, string>()
    for (const match of css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
        if (!map.has(match[1])) map.set(match[1], match[2].trim())
    }
    return map
}

const palette = declarations('palette.css')
const light = declarations('tokens.css')
const dark = declarations('tokens-dark.css')

function resolveToken(name: string, theme: 'light' | 'dark'): string {
    const layers = theme === 'dark' ? [dark, light, palette] : [light, palette]
    let value: string | undefined
    for (const layer of layers) {
        value = layer.get(name)
        if (value !== undefined) break
    }
    if (value === undefined) throw new Error(`token ${name} is not declared`)
    const ref = /^var\((--[a-z0-9-]+)\)$/i.exec(value)
    if (ref) return resolveToken(ref[1], theme)
    if (!/^#[0-9a-f]{6}$/i.test(value)) throw new Error(`token ${name} resolves to ${value}, not a 6-digit hex`)
    return value
}

function luminance(hex: string): number {
    const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
    return (hi + 0.05) / (lo + 0.05)
}

describe('a control\'s resting boundary meets 3:1 (WCAG 1.4.11)', () => {
    it('computes contrast correctly (black on white is 21:1)', () => {
        expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 5)
    })

    for (const theme of ['light', 'dark'] as const) {
        for (const border of ['--radio-border', '--checkbox-border']) {
            for (const ground of ['--general-body-bg', '--general-card-bg']) {
                it(`${border} on ${ground} (${theme})`, () => {
                    const ratio = contrast(resolveToken(border, theme), resolveToken(ground, theme))
                    expect(ratio).toBeGreaterThanOrEqual(3)
                })
            }
        }
    }

    it('fails for the grey these borders used before 2.7.0 (the test can fail)', () => {
        expect(contrast('#D1D1D1', resolveToken('--general-body-bg', 'light'))).toBeLessThan(3)
        expect(contrast('#454B5E', resolveToken('--general-body-bg', 'dark'))).toBeLessThan(3)
    })
})

/**
 * Text contrast (WCAG 2.2 SC 1.4.3) of the ghost-danger button's label, at rest and on its own hover tint,
 * on the page and on the card, in both themes. The tint is read from the color-mix declaration itself.
 */

function raw(name: string, theme: 'light' | 'dark'): string {
    const layers = theme === 'dark' ? [dark, light, palette] : [light, palette]
    for (const layer of layers) {
        const value = layer.get(name)
        if (value !== undefined) return value
    }
    throw new Error(`token ${name} is not declared`)
}

/** Resolves `color-mix(in srgb, var(--x) N%, transparent)` to its colour and its share (0..1). */
function tint(name: string, theme: 'light' | 'dark'): { hex: string; share: number } {
    const value = raw(name, theme)
    const mix = /^color-mix\(in srgb,\s*var\((--[a-z0-9-]+)\)\s+(\d+(?:\.\d+)?)%,\s*transparent\)$/i.exec(value)
    if (!mix) throw new Error(`token ${name} is ${value}, not a color-mix with transparent`)
    const colour = raw(mix[1], theme)
    if (!/^#[0-9a-f]{6}$/i.test(colour)) throw new Error(`${mix[1]} resolves to ${colour}, not a 6-digit hex`)
    return { hex: colour, share: Number(mix[2]) / 100 }
}

/** The colour seen where `over` at `share` opacity lies on `ground`. */
function composite(over: string, share: number, ground: string): string {
    const channel = (hex: string, i: number): number => parseInt(hex.slice(i, i + 2), 16)
    return '#' + [1, 3, 5]
        .map((i) => Math.round(channel(over, i) * share + channel(ground, i) * (1 - share)).toString(16).padStart(2, '0'))
        .join('')
}

describe('the ghost-danger label meets 4.5:1 at rest and on hover (WCAG 1.4.3)', () => {
    for (const theme of ['light', 'dark'] as const) {
        for (const ground of ['--general-body-bg', '--general-card-bg']) {
            it(`resting text on ${ground} (${theme})`, () => {
                const ratio = contrast(resolveToken('--button-ghost-danger-text', theme), resolveToken(ground, theme))
                expect(ratio).toBeGreaterThanOrEqual(4.5)
            })

            it(`hover text on its tint over ${ground} (${theme}): 4.5:1, and no less than at rest`, () => {
                const surface = resolveToken(ground, theme)
                const { hex, share } = tint('--button-ghost-danger-bg-hover', theme)
                const hovered = contrast(
                    resolveToken('--button-ghost-danger-text-hover', theme),
                    composite(hex, share, surface),
                )
                const resting = contrast(resolveToken('--button-ghost-danger-text', theme), surface)
                expect(hovered).toBeGreaterThanOrEqual(4.5)
                expect(hovered).toBeGreaterThanOrEqual(resting)
            })
        }
    }

    it('fails for the reds the label used before 2.7.1 (the test can fail)', () => {
        expect(contrast('#E63946', resolveToken('--general-card-bg', 'light'))).toBeLessThan(4.5)
        expect(contrast('#E06C75', resolveToken('--general-card-bg', 'dark'))).toBeLessThan(4.5)
        const lightTint = composite('#E63946', 0.1, resolveToken('--general-body-bg', 'light'))
        expect(contrast('#F67280', lightTint)).toBeLessThan(4.5)
    })
})

describe('error text on the info ground meets 4.5:1 (WCAG 1.4.3)', () => {
    for (const theme of ['light', 'dark'] as const) {
        it(`--alert-info-error-text on --alert-info-bg (${theme})`, () => {
            const ratio = contrast(resolveToken('--alert-info-error-text', theme), resolveToken('--alert-info-bg', theme))
            expect(ratio).toBeGreaterThanOrEqual(4.5)
        })
    }

    it('fails for the error reds a consumer could reach before 2.8.0 (the test can fail)', () => {
        expect(contrast('#E63946', resolveToken('--alert-info-bg', 'light'))).toBeLessThan(4.5)
        expect(contrast('#E06C75', resolveToken('--alert-info-bg', 'dark'))).toBeLessThan(4.5)
    })
})

/**
 * Non-text contrast (WCAG 2.2 SC 1.4.11) of chrome that floats over content and of a line at which content is cut,
 * on the page and on a card, in both themes.
 */

describe('floating chrome\'s border and a cut line meet 3:1 (WCAG 1.4.11)', () => {
    for (const theme of ['light', 'dark'] as const) {
        for (const border of ['--general-floating-border', '--general-cut-border']) {
            for (const ground of ['--general-body-bg', '--general-card-bg']) {
                it(`${border} on ${ground} (${theme})`, () => {
                    const ratio = contrast(resolveToken(border, theme), resolveToken(ground, theme))
                    expect(ratio).toBeGreaterThanOrEqual(3)
                })
            }
        }

        it(`--general-floating-shadow is declared in the ${theme} theme's own file`, () => {
            const own = theme === 'dark' ? dark : light
            expect(own.get('--general-floating-shadow')).toMatch(/^0px \d+px \d+px color-mix\(in srgb, var\(--color-black\) \d+%, transparent\)$/)
            expect(own.has('--general-floating-border')).toBe(true)
            expect(own.has('--general-cut-border')).toBe(true)
        })
    }

    it('fails for the card border a floating bar wore before 2.10.0 (the test can fail)', () => {
        for (const ground of ['--general-body-bg', '--general-card-bg']) {
            expect(contrast('#D6D6D6', resolveToken(ground, 'light'))).toBeLessThan(3)
            expect(contrast('#454B5E', resolveToken(ground, 'dark'))).toBeLessThan(3)
        }
    })
})
