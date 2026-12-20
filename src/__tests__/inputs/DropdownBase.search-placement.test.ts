import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import type { FloatingOptions } from '../../utils/floatingPosition'

const calls: FloatingOptions[] = []

vi.mock('../../utils/floatingPosition', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../../utils/floatingPosition')>()
    return {
        ...actual,
        calculateFloatingPosition: (...args: Parameters<typeof actual.calculateFloatingPosition>) => {
            calls.push(args[3])
            return actual.calculateFloatingPosition(...args)
        },
    }
})

import DropdownBase from '../../inputs/dropdowns/Base.vue'

const options = [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta' },
    { value: 'c', label: 'Gamma' },
    { value: 'd', label: 'Delta' },
]

const global = { stubs: { Teleport: true } }

async function openWithSearch(props: Record<string, unknown> = {}) {
    const wrapper = mount(DropdownBase, { global, props: { options, hasSearch: true, ...props } })
    await wrapper.find('[aria-haspopup]').trigger('click')
    await flushPromises()
    return wrapper
}

async function type(wrapper: Awaited<ReturnType<typeof openWithSearch>>, query: string) {
    await wrapper.find('.dropdown-header__search-input').setValue(query)
}

function activeLabels(wrapper: Awaited<ReturnType<typeof openWithSearch>>): string[] {
    return wrapper.findAll('.dropdown-menu__option--active').map((row) => row.text())
}

describe('DropdownBase: the placement prop reaches the placement routine', () => {
    beforeEach(() => { calls.length = 0 })

    it('passes bottom-start when the prop is not set', async () => {
        const wrapper = mount(DropdownBase, { global, props: { options } })
        await wrapper.find('[aria-haspopup]').trigger('click')
        await flushPromises()
        expect(calls.length).toBeGreaterThan(0)
        expect(calls.every((c) => c.placement === 'bottom-start')).toBe(true)
    })

    for (const placement of ['bottom-end', 'top-start', 'top-end'] as const) {
        it(`passes ${placement} when it is asked for`, async () => {
            const wrapper = mount(DropdownBase, { global, props: { options, placement } })
            await wrapper.find('[aria-haspopup]').trigger('click')
            await flushPromises()
            expect(calls.length).toBeGreaterThan(0)
            expect(calls.every((c) => c.placement === placement)).toBe(true)
            expect(calls.every((c) => c.flip === true)).toBe(true)
        })
    }
})

describe('DropdownBase: a typed search makes its first match the active row', () => {
    it('has no active row when it opens', async () => {
        const wrapper = await openWithSearch()
        expect(activeLabels(wrapper)).toEqual([])
    })

    it('makes the first match active as a query is typed', async () => {
        const wrapper = await openWithSearch()
        await type(wrapper, 'ta')
        expect(wrapper.findAll('[role="option"]').map((row) => row.text())).toEqual(['Beta', 'Delta'])
        expect(activeLabels(wrapper)).toEqual(['Beta'])
    })

    it('type, then Enter chooses the first match and closes', async () => {
        const wrapper = await openWithSearch()
        await type(wrapper, 'gam')
        await wrapper.trigger('keydown', { key: 'Enter' })
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['c'])
        expect(wrapper.find('[role="listbox"]').exists()).toBe(false)
    })

    it('skips a disabled first match', async () => {
        const wrapper = await openWithSearch({
            options: [
                { value: 'b', label: 'Beta', isDisabled: true },
                { value: 'd', label: 'Delta' },
            ],
        })
        await type(wrapper, 'ta')
        expect(activeLabels(wrapper)).toEqual(['Delta'])
        await wrapper.trigger('keydown', { key: 'Enter' })
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['d'])
    })

    it('with no match: no active row, Enter emits nothing and the panel stays open', async () => {
        const wrapper = await openWithSearch()
        await type(wrapper, 'zzz')
        expect(activeLabels(wrapper)).toEqual([])
        await wrapper.trigger('keydown', { key: 'Enter' })
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
        expect(wrapper.find('[role="listbox"]').exists()).toBe(true)
    })

    it('an emptied query leaves no row active, and Enter then does nothing', async () => {
        const wrapper = await openWithSearch()
        await type(wrapper, 'al')
        expect(activeLabels(wrapper)).toEqual(['Alpha'])
        await type(wrapper, '')
        expect(activeLabels(wrapper)).toEqual([])
        await wrapper.trigger('keydown', { key: 'Enter' })
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('emits active-option-changed with the first match, and null when the matches run out', async () => {
        const wrapper = await openWithSearch()
        await type(wrapper, 'de')
        await type(wrapper, 'dex')
        const emitted = wrapper.emitted('active-option-changed') ?? []
        expect(emitted[0]).toEqual([{ value: 'd', label: 'Delta' }])
        expect(emitted[1]).toEqual([null])
    })

    it('ArrowDown moves on from the first match, and Enter chooses where it stands', async () => {
        const wrapper = await openWithSearch()
        await type(wrapper, 'ta')
        await wrapper.trigger('keydown', { key: 'ArrowDown' })
        expect(activeLabels(wrapper)).toEqual(['Delta'])
        await wrapper.trigger('keydown', { key: 'Enter' })
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['d'])
    })

    it('follows options that change under a standing query', async () => {
        const wrapper = await openWithSearch()
        await type(wrapper, 'a')
        expect(activeLabels(wrapper)).toEqual(['Alpha'])
        await wrapper.setProps({ options: [{ value: 'g', label: 'Gamma' }, { value: 'a', label: 'Alpha' }] })
        expect(activeLabels(wrapper)).toEqual(['Gamma'])
    })

    it('a multi-select toggles the first match on Enter and stays open', async () => {
        const wrapper = await openWithSearch({ isMultiSelect: true, modelValue: [] })
        await type(wrapper, 'be')
        await wrapper.trigger('keydown', { key: 'Enter' })
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['b']])
        expect(wrapper.find('[role="listbox"]').exists()).toBe(true)
    })

    it('a dropdown without a search is as before: Enter with no active row does nothing', async () => {
        const wrapper = mount(DropdownBase, { global, props: { options } })
        await wrapper.find('[aria-haspopup]').trigger('click')
        await wrapper.trigger('keydown', { key: 'Enter' })
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
        expect(activeLabels(wrapper)).toEqual([])
    })
})
