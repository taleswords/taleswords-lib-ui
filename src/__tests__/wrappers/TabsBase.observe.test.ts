import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import TabsBase from '../../wrappers/tabs/Base.vue'

class FakeResizeObserver {
    static instances: FakeResizeObserver[] = []
    observed = new Set<Element>()
    disconnected = 0
    constructor(public callback: () => void) { FakeResizeObserver.instances.push(this) }
    observe(el: Element): void { this.observed.add(el) }
    unobserve(el: Element): void { this.observed.delete(el) }
    disconnect(): void { this.observed.clear(); this.disconnected++ }
}

const tabs = [
    { id: 'inspector', label: 'Inspector', icon: 'search' },
    { id: 'player', label: 'Player', icon: 'play_arrow' },
]

function box(el: Element, offsetLeft: number, offsetWidth: number): void {
    Object.defineProperty(el, 'offsetLeft', { configurable: true, value: offsetLeft })
    Object.defineProperty(el, 'offsetWidth', { configurable: true, value: offsetWidth })
}

describe('TabsBase measures the indicator when a tab\'s own box changes (2.13.0)', () => {
    beforeEach(() => {
        FakeResizeObserver.instances = []
        vi.stubGlobal('ResizeObserver', FakeResizeObserver)
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it('observes the list and every tab button', async () => {
        const wrapper = mount(TabsBase, { props: { modelValue: 'player', tabs } })
        await flushPromises()
        const observer = FakeResizeObserver.instances[0]
        expect(observer.observed.has(wrapper.find('[role="tablist"]').element)).toBe(true)
        for (const tab of wrapper.findAll('[role="tab"]')) {
            expect(observer.observed.has(tab.element)).toBe(true)
        }
        expect(observer.observed.size).toBe(3)
    })

    it('a resize reported for a tab measures the indicator again', async () => {
        const wrapper = mount(TabsBase, { props: { modelValue: 'player', tabs } })
        const [inspector, player] = wrapper.findAll('[role="tab"]').map((t) => t.element)
        // Before the icon font: the icons' names are text, both tabs are wide.
        box(inspector, 0, 140)
        box(player, 140, 160)
        await flushPromises()
        const indicator = wrapper.find('.tabs-base__indicator')
        expect(indicator.attributes('style')).toContain('translateX(140px)')
        expect(indicator.attributes('style')).toContain('width: 160px')
        // The font arrives: both tabs shrink, the list keeps its size. Only the tabs report it.
        box(inspector, 0, 110)
        box(player, 110, 91)
        FakeResizeObserver.instances[0].callback()
        await flushPromises()
        expect(indicator.attributes('style')).toContain('translateX(110px)')
        expect(indicator.attributes('style')).toContain('width: 91px')
    })

    it('follows the tabs prop: a new tab is observed, a removed one is not', async () => {
        const wrapper = mount(TabsBase, { props: { modelValue: 'player', tabs } })
        await flushPromises()
        const observer = FakeResizeObserver.instances[0]
        await wrapper.setProps({ tabs: [...tabs, { id: 'log', label: 'Log' }] })
        await flushPromises()
        expect(observer.observed.size).toBe(4)
        await wrapper.setProps({ tabs: [tabs[1]] })
        await flushPromises()
        expect(observer.observed.size).toBe(2)
        expect(observer.observed.has(wrapper.find('[role="tab"]').element)).toBe(true)
    })

    it('disconnects on unmount', async () => {
        const wrapper = mount(TabsBase, { props: { modelValue: 'player', tabs } })
        await flushPromises()
        const observer = FakeResizeObserver.instances[0]
        const before = observer.disconnected
        wrapper.unmount()
        expect(observer.disconnected).toBe(before + 1)
    })
})
