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

/**
 * 2.11.0: text that must meet 4.5:1 (WCAG 2.2 SC 1.4.3) on the ground it stands on,
 * each pair resolved through the real token files.
 */

/** Resolves a token to a hex, also when it is `color-mix(in srgb, var(--a) N%, var(--b))`. */
function resolveGround(name: string, theme: 'light' | 'dark'): string {
    const value = raw(name, theme)
    const mix = /^color-mix\(in srgb,\s*var\((--[a-z0-9-]+)\)\s+(\d+(?:\.\d+)?)%,\s*var\((--[a-z0-9-]+)\)\)$/i.exec(value)
    if (!mix) return resolveToken(name, theme)
    return composite(resolveToken(mix[1], theme), Number(mix[2]) / 100, resolveToken(mix[3], theme))
}

describe('2.11.0 text colours meet 4.5:1 (WCAG 1.4.3)', () => {
    describe('the darker teal as small text on a light ground', () => {
        it('is declared as #20776D', () => {
            expect(palette.get('--color-success-550')?.toUpperCase()).toBe('#20776D')
        })

        for (const ground of ['--color-neutral-50', '--color-neutral-200']) {
            it(`--color-success-550 on ${ground}`, () => {
                expect(contrast(resolveToken('--color-success-550', 'light'), resolveToken(ground, 'light')))
                    .toBeGreaterThanOrEqual(4.5)
            })
        }
    })

    describe('error text and the required star', () => {
        const texts = ['--form-field-error-color', '--form-field-required-star', '--general-error-color']
        for (const theme of ['light', 'dark'] as const) {
            const grounds = theme === 'light'
                ? ['--general-body-bg', '--general-card-bg', '--color-white']
                : ['--general-body-bg', '--general-card-bg']
            for (const text of texts) {
                for (const ground of grounds) {
                    it(`${text} on ${ground} (${theme})`, () => {
                        expect(contrast(resolveToken(text, theme), resolveToken(ground, theme)))
                            .toBeGreaterThanOrEqual(4.5)
                    })
                }
            }
        }
    })

    describe('the disabled primary button', () => {
        for (const theme of ['light', 'dark'] as const) {
            it(`its label on its ground (${theme})`, () => {
                const ground = resolveGround('--button-primary-bg-disabled', theme)
                expect(contrast(resolveToken('--button-primary-text-disabled', theme), ground))
                    .toBeGreaterThanOrEqual(4.5)
            })
        }

        it('its ground stays duller than the enabled gold (dark: darker; light: told apart)', () => {
            const darkDisabled = resolveGround('--button-primary-bg-disabled', 'dark')
            const darkEnabled = resolveToken('--button-primary-bg', 'dark')
            expect(luminance(darkDisabled)).toBeLessThan(luminance(darkEnabled))
            expect(contrast(darkDisabled, darkEnabled)).toBeGreaterThanOrEqual(3)
            const lightDisabled = resolveGround('--button-primary-bg-disabled', 'light')
            expect(contrast(lightDisabled, resolveToken('--button-primary-bg', 'light'))).toBeGreaterThanOrEqual(1.25)
        })
    })

    describe('the danger button\'s label, at rest and on hover', () => {
        for (const theme of ['light', 'dark'] as const) {
            for (const ground of ['--button-danger-bg', '--button-danger-bg-hover']) {
                it(`--button-danger-text on ${ground} (${theme})`, () => {
                    expect(contrast(resolveToken('--button-danger-text', theme), resolveToken(ground, theme)))
                        .toBeGreaterThanOrEqual(4.5)
                })
            }

            it(`the hover ground differs from the resting ground (${theme})`, () => {
                expect(contrast(resolveToken('--button-danger-bg', theme), resolveToken('--button-danger-bg-hover', theme)))
                    .toBeGreaterThanOrEqual(1.25)
            })
        }
    })

    describe('a link on the info ground', () => {
        for (const theme of ['light', 'dark'] as const) {
            for (const link of ['--alert-info-link-text', '--alert-info-link-text-hover']) {
                it(`${link} on --alert-info-bg (${theme})`, () => {
                    expect(contrast(resolveToken(link, theme), resolveToken('--alert-info-bg', theme)))
                        .toBeGreaterThanOrEqual(4.5)
                })
            }
        }
    })

    describe('the red item of a dropdown menu', () => {
        for (const theme of ['light', 'dark'] as const) {
            it(`--dropdown-item-danger-color on --dropdown-bg (${theme})`, () => {
                expect(contrast(resolveToken('--dropdown-item-danger-color', theme), resolveToken('--dropdown-bg', theme)))
                    .toBeGreaterThanOrEqual(4.5)
            })

            it(`--dropdown-item-danger-color-hover on --dropdown-item-hover-bg (${theme})`, () => {
                expect(contrast(
                    resolveToken('--dropdown-item-danger-color-hover', theme),
                    resolveToken('--dropdown-item-hover-bg', theme),
                )).toBeGreaterThanOrEqual(4.5)
            })
        }
    })

    it('fails for the values in use before 2.11.0 (the test can fail)', () => {
        // the teal, on the panel ground of the light theme
        expect(contrast('#2A9D8F', resolveToken('--color-neutral-50', 'light'))).toBeLessThan(4.5)
        // error text and the star
        expect(contrast('#E63946', resolveToken('--general-card-bg', 'light'))).toBeLessThan(4.5)
        expect(contrast('#E06C75', resolveToken('--general-card-bg', 'dark'))).toBeLessThan(4.5)
        // the disabled primary: light label on its ground; dark label on the ground it had
        expect(contrast('#657B83', resolveGround('--button-primary-bg-disabled', 'light'))).toBeLessThan(4.5)
        expect(contrast('#A3ACC2', composite('#EBCB8B', 0.25, '#4C5366'))).toBeLessThan(4.5)
        // white on the two hover grounds of the danger button
        expect(contrast('#FFFFFF', '#E63946')).toBeLessThan(4.5)
        expect(contrast('#FFFFFF', '#E06C75')).toBeLessThan(4.5)
        // the page's link colour on the info ground
        expect(contrast('#457B9D', resolveToken('--alert-info-bg', 'light'))).toBeLessThan(4.5)
        expect(contrast('#7AA2C9', resolveToken('--alert-info-bg', 'dark'))).toBeLessThan(4.5)
        // the red menu item, at rest and on a highlighted row
        expect(contrast('#E63946', resolveToken('--dropdown-bg', 'light'))).toBeLessThan(4.5)
        expect(contrast('#BF616A', resolveToken('--dropdown-bg', 'dark'))).toBeLessThan(4.5)
        expect(contrast('#D32F2F', resolveToken('--dropdown-item-hover-bg', 'light'))).toBeLessThan(4.5)
        expect(contrast('#EF9A9A', resolveToken('--dropdown-item-hover-bg', 'dark'))).toBeLessThan(4.5)
    })
})

/**
 * 2.12.0: the ring of a dropdown's active row (WCAG 2.2 SC 1.4.11), on every ground a row can have.
 */
describe('the dropdown\'s active row ring meets 3:1 (WCAG 1.4.11)', () => {
    for (const theme of ['light', 'dark'] as const) {
        it(`--dropdown-item-active-ring on the panel (${theme})`, () => {
            expect(contrast(resolveToken('--dropdown-item-active-ring', theme), resolveToken('--dropdown-bg', theme)))
                .toBeGreaterThanOrEqual(3)
        })

        it(`--dropdown-item-active-ring on the active band (${theme})`, () => {
            expect(contrast(resolveToken('--dropdown-item-active-ring', theme), resolveToken('--dropdown-item-hover-bg', theme)))
                .toBeGreaterThanOrEqual(3)
        })

        it(`--dropdown-item-active-ring on a selected row (${theme})`, () => {
            const { hex, share } = tint('--dropdown-item-bg-selected', theme)
            const selected = composite(hex, share, resolveToken('--dropdown-bg', theme))
            expect(contrast(resolveToken('--dropdown-item-active-ring', theme), selected)).toBeGreaterThanOrEqual(3)
        })

        it(`the band alone does not tell the active row (${theme}): the test can fail`, () => {
            expect(contrast(resolveToken('--dropdown-item-hover-bg', theme), resolveToken('--dropdown-bg', theme)))
                .toBeLessThan(3)
        })
    }

    it('fails in the dark theme for the focus ring\'s own blue on a selected row (the reason for the brighter one)', () => {
        const { hex, share } = tint('--dropdown-item-bg-selected', 'dark')
        const selected = composite(hex, share, resolveToken('--dropdown-bg', 'dark'))
        expect(contrast(resolveToken('--general-focus-ring', 'dark'), selected)).toBeLessThan(3)
    })
})

/**
 * 2.15.0: three palette shades for a node kind's name as small text (WCAG 2.2 SC 1.4.3).
 * No token points at them; a consumer takes them for its own categorical colour.
 */
describe('2.15.0 kind word shades meet 4.5:1 as small text (WCAG 1.4.3)', () => {
    const shades = [
        { name: '--color-rose-300', hex: '#DDA5B0', grounds: ['--color-nord-bg', '--color-nord-surface', '--color-nord-hover'] },
        { name: '--color-rose-600', hex: '#8F4556', grounds: ['--color-neutral-50', '--color-neutral-100', '--color-neutral-200'] },
        { name: '--color-primary-700', hex: '#7A5A12', grounds: ['--color-neutral-50', '--color-neutral-100', '--color-neutral-200'] },
    ]

    for (const shade of shades) {
        it(`${shade.name} is declared as ${shade.hex}`, () => {
            expect(palette.get(shade.name)?.toUpperCase()).toBe(shade.hex)
        })

        for (const ground of shade.grounds) {
            it(`${shade.name} on ${ground}`, () => {
                expect(contrast(resolveToken(shade.name, 'light'), resolveToken(ground, 'light')))
                    .toBeGreaterThanOrEqual(4.5)
            })
        }
    }

    it('no token of either theme points at the three shades', () => {
        for (const file of [light, dark]) {
            for (const [token, value] of file) {
                expect(value, token).not.toMatch(/--color-(rose-300|rose-600|primary-700)\b/)
            }
        }
    })

    it('fails for the colours a kind word could reach before 2.15.0 (the test can fail)', () => {
        // END's rose of the dark canvas, on the dark page and on a row under the pointer
        expect(contrast('#B56576', resolveToken('--color-nord-bg', 'light'))).toBeLessThan(4.5)
        expect(contrast('#B56576', resolveToken('--color-nord-hover', 'light'))).toBeLessThan(4.5)
        // the darkest gold the palette held
        expect(contrast(resolveToken('--color-primary-500', 'light'), resolveToken('--color-neutral-50', 'light'))).toBeLessThan(4.5)
    })
})

/**
 * 2.16.0: the default button's resting border and a toast's boundary (WCAG 2.2 SC 1.4.11).
 */
describe('2.16.0 edges meet 3:1 (WCAG 1.4.11)', () => {
    const grounds = ['--general-body-bg', '--general-card-bg']
    const variants = ['info', 'success', 'warning', 'error']

    describe('the default button', () => {
        for (const theme of ['light', 'dark'] as const) {
            for (const ground of grounds) {
                it(`--button-default-border on ${ground} (${theme})`, () => {
                    expect(contrast(resolveToken('--button-default-border', theme), resolveToken(ground, theme)))
                        .toBeGreaterThanOrEqual(3)
                })

                it(`--button-default-border-hover on ${ground} (${theme})`, () => {
                    expect(contrast(resolveToken('--button-default-border-hover', theme), resolveToken(ground, theme)))
                        .toBeGreaterThanOrEqual(3)
                })
            }

            it(`the hover border is told from the resting border (${theme})`, () => {
                expect(contrast(resolveToken('--button-default-border-hover', theme), resolveToken('--button-default-border', theme)))
                    .toBeGreaterThanOrEqual(1.25)
            })

            it(`--button-default-border on --alert-info-bg (${theme})`, () => {
                expect(contrast(resolveToken('--button-default-border', theme), resolveToken('--alert-info-bg', theme)))
                    .toBeGreaterThanOrEqual(3)
            })
        }
    })

    describe('a toast', () => {
        for (const theme of ['light', 'dark'] as const) {
            // One token bounds every variant today; the cases are per variant so that a border per variant,
            // if one is ever made, is measured by the same sixteen.
            for (const variant of variants) {
                for (const ground of grounds) {
                    it(`the ${variant} toast's boundary, --toast-border, on ${ground} (${theme})`, () => {
                        expect(contrast(resolveToken('--toast-border', theme), resolveToken(ground, theme)))
                            .toBeGreaterThanOrEqual(3)
                    })
                }
            }

            it(`the four variants are told apart by their ground and their line (${theme})`, () => {
                const backgrounds = variants.map((variant) => resolveToken(`--alert-${variant}-bg`, theme))
                const lines = variants.map((variant) => resolveToken(`--alert-${variant}-border`, theme))
                expect(new Set(backgrounds).size).toBe(4)
                expect(new Set(lines).size).toBe(4)
            })
        }
    })

    it('fails for the edges in use before 2.16.0 (the test can fail)', () => {
        // the default button's resting border
        expect(contrast('#C4C4C4', resolveToken('--general-body-bg', 'light'))).toBeLessThan(3)
        expect(contrast('#454B5E', resolveToken('--general-body-bg', 'dark'))).toBeLessThan(3)
        // a toast's one border, the variant's left line, in the light theme
        for (const variant of variants) {
            expect(contrast(resolveToken(`--alert-${variant}-border`, 'light'), resolveToken('--general-body-bg', 'light')))
                .toBeLessThan(3)
        }
        // and on a dark card, for info and error
        expect(contrast(resolveToken('--alert-info-border', 'dark'), resolveToken('--general-card-bg', 'dark'))).toBeLessThan(3)
        expect(contrast(resolveToken('--alert-error-border', 'dark'), resolveToken('--general-card-bg', 'dark'))).toBeLessThan(3)
    })
})

/**
 * 2.17.0: the focus ring of a text field in error (WCAG 2.2 SC 1.4.11, SC 2.4.7).
 */
describe('2.17.0 the focus ring of a field in error meets 3:1 (WCAG 1.4.11)', () => {
    for (const theme of ['light', 'dark'] as const) {
        for (const ground of ['--general-body-bg', '--general-card-bg']) {
            it(`--textbox-ring-error-focus on ${ground} (${theme})`, () => {
                expect(contrast(resolveToken('--textbox-ring-error-focus', theme), resolveToken(ground, theme)))
                    .toBeGreaterThanOrEqual(3)
            })
        }

        it(`--textbox-ring-error-focus is the focus colour (${theme})`, () => {
            expect(resolveToken('--textbox-ring-error-focus', theme)).toBe(resolveToken('--general-focus-ring', theme))
        })
    }

    it('fails for the 35% ring the dark theme showed before 2.17.0 (the test can fail)', () => {
        for (const ground of ['--general-body-bg', '--general-card-bg']) {
            const under = resolveToken(ground, 'dark')
            expect(contrast(composite(resolveToken('--color-nord-accent', 'dark'), 0.35, under), under)).toBeLessThan(3)
        }
    })
})

