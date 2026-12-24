import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * The faces lib-ui declares itself (2.14.0, 2.18.0) repeat their packages' own rules:
 * the same file, weight, display and unicode-range. A package update that moves
 * a file or a range fails here instead of shipping a face that silently differs.
 */

const root = resolve(__dirname, '../../..')

interface Face {
    family: string
    style: string
    display: string
    weight: string
    files: string[]
    range: string
}

function faces(css: string): Face[] {
    const out: Face[] = []
    for (const match of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
        const block = match[1]
        const get = (key: string): string => (new RegExp(`${key}:\\s*([^;]+);`).exec(block)?.[1] ?? '').trim()
        out.push({
            family: get('font-family').replace(/['"]/g, ''),
            style: get('font-style'),
            display: get('font-display'),
            weight: get('font-weight'),
            files: [...block.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)].map((m) => m[1].split('/').pop() ?? ''),
            range: get('unicode-range').replace(/\s+/g, ''),
        })
    }
    return out
}

const own = faces(readFileSync(resolve(root, 'src/styles/fonts.css'), 'utf-8'))
const fontsCss = readFileSync(resolve(root, 'src/styles/fonts.css'), 'utf-8')
const loraPackage = faces(readFileSync(resolve(root, 'node_modules/@fontsource-variable/lora/index.css'), 'utf-8'))
const semiboldPackage = faces(readFileSync(resolve(root, 'node_modules/@fontsource/source-sans-pro/600.css'), 'utf-8'))
const italicPackage = faces(readFileSync(resolve(root, 'node_modules/@fontsource/source-sans-pro/400-italic.css'), 'utf-8'))
const tokensCss = readFileSync(resolve(root, 'src/styles/tokens.css'), 'utf-8')

describe('the faces declared in fonts.css', () => {
    it('declares seven Lora faces, the package\'s own files, ranges, weight range and display', () => {
        const lora = own.filter((face) => face.family === 'Lora')
        expect(lora).toHaveLength(7)
        expect(loraPackage).toHaveLength(7)
        expect(lora.map(({ family: _family, ...rest }) => rest))
            .toEqual(loraPackage.map(({ family: _family, ...rest }) => rest))
        expect(loraPackage.every((face) => face.family === 'Lora Variable')).toBe(true)
    })

    it('declares seven Source Sans Pro faces at 600, the package\'s own ranges and display, woff2 alone', () => {
        const semibold = own.filter((face) => face.family === 'Source Sans Pro' && face.style === 'normal')
        expect(semibold).toHaveLength(7)
        expect(semiboldPackage).toHaveLength(7)
        semibold.forEach((face, index) => {
            const packaged = semiboldPackage[index]
            expect(face.weight).toBe('600')
            expect(face.style).toBe(packaged.style)
            expect(face.display).toBe(packaged.display)
            expect(face.range).toBe(packaged.range)
            expect(face.files).toEqual(packaged.files.filter((file) => file.endsWith('.woff2')))
            expect(face.files).toHaveLength(1)
        })
    })

    it('declares seven Source Sans Pro faces in italic at 400, the package\'s own ranges and display, woff2 alone', () => {
        const italic = own.filter((face) => face.family === 'Source Sans Pro' && face.style === 'italic')
        expect(italic).toHaveLength(7)
        expect(italicPackage).toHaveLength(7)
        italic.forEach((face, index) => {
            const packaged = italicPackage[index]
            expect(packaged.style).toBe('italic')
            expect(face.weight).toBe('400')
            expect(face.weight).toBe(packaged.weight)
            expect(face.display).toBe(packaged.display)
            expect(face.range).toBe(packaged.range)
            expect(face.files).toEqual(packaged.files.filter((file) => file.endsWith('.woff2')))
            expect(face.files).toHaveLength(1)
        })
    })

    it('declares no italic face but the regular Source Sans Pro\'s', () => {
        expect(own.filter((face) => face.style !== 'normal').map((face) => `${face.family} ${face.weight}`))
            .toEqual(Array(7).fill('Source Sans Pro 400'))
    })

    it('the system-voice tokens are the UI font and italic', () => {
        expect(/--system-voice-font-family:\s*([^;]+);/.exec(tokensCss)?.[1].trim()).toBe('var(--font-ui)')
        expect(/--system-voice-font-style:\s*([^;]+);/.exec(tokensCss)?.[1].trim()).toBe('italic')
        const ui = /--font-ui:\s*([^;]+);/.exec(fontsCss)?.[1] ?? ''
        const first = ui.split(',')[0].trim().replace(/['"]/g, '')
        expect(own.some((face) => face.family === first && face.style === 'italic')).toBe(true)
    })

    it('declares no family named Lora Variable, and nothing else', () => {
        expect(own.map((face) => face.family).filter((family) => family !== 'Lora' && family !== 'Source Sans Pro'))
            .toEqual([])
    })

    it('the narrative token asks first for a family that is declared here', () => {
        const stack = /--font-narrative:\s*([^;]+);/.exec(fontsCss)?.[1] ?? ''
        const first = stack.split(',')[0].trim().replace(/['"]/g, '')
        expect(first).toBe('Lora')
        expect(own.some((face) => face.family === first)).toBe(true)
    })

    it('the entry no longer imports the package stylesheet that names the family Lora Variable', () => {
        const entry = readFileSync(resolve(root, 'src/index.ts'), 'utf-8')
        expect(entry).not.toMatch(/import\s+['"]@fontsource-variable\/lora['"]/)
        expect(entry).toMatch(/import\s+['"]@fontsource\/source-sans-pro['"]/)
    })
})
