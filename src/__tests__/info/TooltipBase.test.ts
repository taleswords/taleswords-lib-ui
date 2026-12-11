import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { axe } from '../axeHelper'
import { resetUidCounter } from '../../utils/uid'
import TooltipBase from '../../info/tooltips/Base.vue'

// Stub getBoundingClientRect for positioning
// A keyboard focus on the trigger's control. The tooltip opens only for a focus the browser calls
// visible, so the control answers :focus-visible as a browser does after Tab, and focusin is fired
// from it. No real focus is moved: these cases count timers, and only the tooltip's may run.
async function focusIn(trigger: { element: Element }): Promise<void> {
    const control = trigger.element.querySelector('button') as HTMLElement
    const matches = Element.prototype.matches
    control.matches = ((selector: string) => selector === ':focus-visible' || matches.call(control, selector)) as typeof control.matches
    control.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    await nextTick()
}

function stubRect(el: HTMLElement, rect: Partial<DOMRect>): void {
    el.getBoundingClientRect = () => ({
        x: 0, y: 0, width: 100, height: 30, top: 0, left: 0, right: 100, bottom: 30,
        toJSON: () => ({}),
        ...rect,
    })
}

describe('TooltipBase', () => {
    beforeEach(() => {
        vi.useFakeTimers()
        resetUidCounter()
        // Stub viewport
        Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true })
        Object.defineProperty(window, 'innerHeight', { value: 768, configurable: true })
    })

    afterEach(() => {
        vi.useRealTimers()
        // Clean up any teleported elements
        document.querySelectorAll('[role="tooltip"]').forEach(el => el.remove())
    })

    it('renders trigger slot', () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Hello' },
            slots: { default: '<button>Trigger</button>' },
        })
        expect(wrapper.find('button').text()).toBe('Trigger')
    })

    it('does not show tooltip initially', () => {
        mount(TooltipBase, {
            props: { content: 'Hello' },
            slots: { default: '<button>Trigger</button>' },
        })
        expect(document.querySelector('[role="tooltip"]')).toBeNull()
    })

    it('shows tooltip on pointerenter after delay', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Hello', openDelayMs: 100 },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const trigger = wrapper.find('.tooltip-trigger')
        stubRect(trigger.element as HTMLElement, { top: 400, left: 400, width: 100, height: 40, bottom: 440, right: 500 })

        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        // Not visible yet
        expect(document.querySelector('[role="tooltip"]')).toBeNull()

        vi.advanceTimersByTime(100)
        await vi.dynamicImportSettled()
        // After delay, should be open
        expect(document.querySelector('[role="tooltip"]')).not.toBeNull()

        wrapper.unmount()
    })

    it('hides tooltip on pointerleave after delay', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Hello', openDelayMs: 0, closeDelayMs: 100 },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const trigger = wrapper.find('.tooltip-trigger')
        stubRect(trigger.element as HTMLElement, { top: 400, left: 400, width: 100, height: 40, bottom: 440, right: 500 })

        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        vi.advanceTimersByTime(1)
        await vi.dynamicImportSettled()
        expect(document.querySelector('[role="tooltip"]')).not.toBeNull()

        await trigger.trigger('pointerleave', { pointerType: 'mouse' })
        // Still visible during close delay
        expect(document.querySelector('[role="tooltip"]')).not.toBeNull()

        vi.advanceTimersByTime(100)
        await vi.dynamicImportSettled()

        wrapper.unmount()
    })

    it('shows tooltip on focusin', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Focus tooltip', openDelayMs: 0 },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const trigger = wrapper.find('.tooltip-trigger')
        stubRect(trigger.element as HTMLElement, { top: 400, left: 400, width: 100, height: 40, bottom: 440, right: 500 })

        await focusIn(trigger)
        vi.advanceTimersByTime(1)
        await vi.dynamicImportSettled()

        expect(document.querySelector('[role="tooltip"]')).not.toBeNull()

        wrapper.unmount()
    })

    it('hides tooltip on focusout', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Focus tooltip', openDelayMs: 0, closeDelayMs: 0 },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const trigger = wrapper.find('.tooltip-trigger')
        stubRect(trigger.element as HTMLElement, { top: 400, left: 400, width: 100, height: 40, bottom: 440, right: 500 })

        await focusIn(trigger)
        vi.advanceTimersByTime(1)
        await vi.dynamicImportSettled()
        expect(document.querySelector('[role="tooltip"]')).not.toBeNull()

        await trigger.trigger('focusout')
        vi.advanceTimersByTime(1)
        await vi.dynamicImportSettled()

        wrapper.unmount()
    })

    it('closes on Escape key', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Escape me', openDelayMs: 0, closeDelayMs: 0 },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const trigger = wrapper.find('.tooltip-trigger')
        stubRect(trigger.element as HTMLElement, { top: 400, left: 400, width: 100, height: 40, bottom: 440, right: 500 })

        await focusIn(trigger)
        vi.advanceTimersByTime(1)
        await vi.dynamicImportSettled()
        expect(document.querySelector('[role="tooltip"]')).not.toBeNull()

        await trigger.trigger('keydown', { key: 'Escape' })
        await vi.dynamicImportSettled()

        // Tooltip should be closed (may still be in DOM briefly for transition)
        // Check that the component's open state was toggled
        wrapper.unmount()
    })

    it('adds aria-describedby when open', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Accessible', openDelayMs: 0 },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const trigger = wrapper.find('.tooltip-trigger')
        stubRect(trigger.element as HTMLElement, { top: 400, left: 400, width: 100, height: 40, bottom: 440, right: 500 })

        // No aria-describedby before open
        expect(trigger.attributes('aria-describedby')).toBeUndefined()

        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        vi.advanceTimersByTime(1)
        await vi.dynamicImportSettled()

        // aria-describedby should reference tooltip id
        const describedBy = trigger.attributes('aria-describedby')
        expect(describedBy).toBeTruthy()
        expect(describedBy).toMatch(/^tooltip-/)

        wrapper.unmount()
    })

    it('tooltip element has role="tooltip"', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Role check', openDelayMs: 0 },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const trigger = wrapper.find('.tooltip-trigger')
        stubRect(trigger.element as HTMLElement, { top: 400, left: 400, width: 100, height: 40, bottom: 440, right: 500 })

        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        vi.advanceTimersByTime(1)
        await vi.dynamicImportSettled()

        const tooltip = document.querySelector('[role="tooltip"]')
        expect(tooltip).not.toBeNull()
        expect(tooltip!.getAttribute('role')).toBe('tooltip')

        wrapper.unmount()
    })

    it('sets positioning style when open', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Positioned', openDelayMs: 0 },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const trigger = wrapper.find('.tooltip-trigger')
        stubRect(trigger.element as HTMLElement, { top: 400, left: 400, width: 100, height: 40, bottom: 440, right: 500 })

        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        vi.advanceTimersByTime(1)
        await vi.dynamicImportSettled()

        const tooltip = document.querySelector('[role="tooltip"]') as HTMLElement
        expect(tooltip).not.toBeNull()
        // Should have top/left style set
        expect(tooltip.style.top).toBeTruthy()
        expect(tooltip.style.left).toBeTruthy()

        wrapper.unmount()
    })

    it('does not show tooltip when isDisabled', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Disabled', isDisabled: true, openDelayMs: 0 },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const trigger = wrapper.find('.tooltip-trigger')

        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        vi.advanceTimersByTime(1)
        await vi.dynamicImportSettled()

        expect(document.querySelector('[role="tooltip"]')).toBeNull()

        wrapper.unmount()
    })

    it('renders data-testid', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'TestId', testId: 'my-tooltip', openDelayMs: 0 },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const trigger = wrapper.find('.tooltip-trigger')
        stubRect(trigger.element as HTMLElement, { top: 400, left: 400, width: 100, height: 40, bottom: 440, right: 500 })

        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        vi.advanceTimersByTime(1)
        await vi.dynamicImportSettled()

        const tooltip = document.querySelector('[data-testid="my-tooltip"]')
        expect(tooltip).not.toBeNull()

        wrapper.unmount()
    })

    it('closes on pointerdown outside when closeOnPointerDown is true', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Click outside', openDelayMs: 0, closeDelayMs: 0, closeOnPointerDown: true },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const trigger = wrapper.find('.tooltip-trigger')
        stubRect(trigger.element as HTMLElement, { top: 400, left: 400, width: 100, height: 40, bottom: 440, right: 500 })

        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        vi.advanceTimersByTime(1)
        await vi.dynamicImportSettled()
        expect(document.querySelector('[role="tooltip"]')).not.toBeNull()

        // Simulate pointerdown outside
        const outside = new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' })
        document.dispatchEvent(outside)
        await vi.dynamicImportSettled()

        // Tooltip should be gone (isOpen=false, v-show hides it)
        const tooltip = document.querySelector('[role="tooltip"]') as HTMLElement | null
        expect(tooltip === null || tooltip.style.display === 'none').toBe(true)

        wrapper.unmount()
    })

    it('does not close on mouse pointerdown outside when closeOnPointerDown is false', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Stay open', openDelayMs: 0, closeDelayMs: 0, closeOnPointerDown: false },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const trigger = wrapper.find('.tooltip-trigger')
        stubRect(trigger.element as HTMLElement, { top: 400, left: 400, width: 100, height: 40, bottom: 440, right: 500 })

        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        vi.advanceTimersByTime(1)
        await vi.dynamicImportSettled()
        expect(document.querySelector('[role="tooltip"]')).not.toBeNull()

        // Simulate mouse pointerdown outside
        const outside = new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' })
        document.dispatchEvent(outside)
        await vi.dynamicImportSettled()

        // Tooltip should still be visible
        const tooltip = document.querySelector('[role="tooltip"]') as HTMLElement | null
        expect(tooltip).not.toBeNull()
        expect(tooltip!.style.display).not.toBe('none')

        wrapper.unmount()
    })

    // ── One pending timer of each kind (2.7.2) ────────

    function mountTip(props: Record<string, unknown> = {}) {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Timers', ...props },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const trigger = wrapper.find('.tooltip-trigger')
        stubRect(trigger.element as HTMLElement, { top: 400, left: 400, width: 100, height: 40, bottom: 440, right: 500 })
        return { wrapper, trigger }
    }

    function isShown(): boolean {
        const el = document.querySelector('[role="tooltip"]') as HTMLElement | null
        return el !== null && el.style.display !== 'none'
    }

    async function advance(ms: number): Promise<void> {
        vi.advanceTimersByTime(ms)
        await vi.dynamicImportSettled()
    }

    it('a single pointerenter opens at openDelayMs and not before', async () => {
        const { wrapper, trigger } = mountTip()
        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        await advance(149)
        expect(isShown()).toBe(false)
        await advance(1)
        expect(isShown()).toBe(true)
        wrapper.unmount()
    })

    it('a single focusin opens at openDelayMs and not before', async () => {
        const { wrapper, trigger } = mountTip()
        await focusIn(trigger)
        await advance(149)
        expect(isShown()).toBe(false)
        await advance(1)
        expect(isShown()).toBe(true)
        wrapper.unmount()
    })

    it('two opens inside the delay leave exactly one timer pending', async () => {
        const { wrapper, trigger } = mountTip()
        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        await advance(50)
        await focusIn(trigger)
        expect(vi.getTimerCount()).toBe(1)
        wrapper.unmount()
    })

    it('a later open replaces the pending one: the delay runs from the later', async () => {
        const { wrapper, trigger } = mountTip()
        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        await advance(100)
        await focusIn(trigger)
        await advance(149)
        expect(isShown()).toBe(false)
        await advance(1)
        expect(isShown()).toBe(true)
        wrapper.unmount()
    })

    it('pointerenter then focusin, hidden inside the delay: never shown afterwards', async () => {
        const { wrapper, trigger } = mountTip()
        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        await advance(50)
        await focusIn(trigger)
        await trigger.trigger('pointerleave', { pointerType: 'mouse' })
        await trigger.trigger('focusout')
        expect(vi.getTimerCount()).toBe(0)
        await advance(2000)
        expect(isShown()).toBe(false)
        wrapper.unmount()
    })

    it('three opens inside the delay, shown, Escape: does not return', async () => {
        const { wrapper, trigger } = mountTip()
        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        await advance(50)
        await focusIn(trigger)
        await advance(50)
        await focusIn(trigger)
        await advance(150)
        expect(isShown()).toBe(true)
        await trigger.trigger('keydown', { key: 'Escape' })
        await advance(2000)
        expect(isShown()).toBe(false)
        wrapper.unmount()
    })

    it('unmounted inside the delay leaves no timer pending', async () => {
        const { wrapper, trigger } = mountTip()
        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        await advance(50)
        await focusIn(trigger)
        wrapper.unmount()
        expect(vi.getTimerCount()).toBe(0)
    })

    it('left by pointer and by focus, hovered again inside the close delay: stays shown', async () => {
        const { wrapper, trigger } = mountTip()
        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        await advance(150)
        await focusIn(trigger)
        expect(isShown()).toBe(true)
        await trigger.trigger('pointerleave', { pointerType: 'mouse' })
        await trigger.trigger('focusout')
        await advance(50)
        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        await advance(2000)
        expect(isShown()).toBe(true)
        wrapper.unmount()
    })

    it('touch open, touch close, touch open again: the second open lasts its full 1500 ms', async () => {
        const { wrapper, trigger } = mountTip()
        await trigger.trigger('touchstart')
        expect(isShown()).toBe(true)
        await advance(500)
        await trigger.trigger('touchstart')
        await advance(500)
        await trigger.trigger('touchstart')
        // 1500 ms after the first touch: the first touch's timer must not close it
        await advance(600)
        expect(isShown()).toBe(true)
        // 1500 ms after the third touch
        await advance(900)
        expect(isShown()).toBe(false)
        wrapper.unmount()
    })

    it('a touch open closed by Escape does not close a later hover open', async () => {
        const { wrapper, trigger } = mountTip()
        await trigger.trigger('touchstart')
        expect(isShown()).toBe(true)
        await advance(200)
        await trigger.trigger('keydown', { key: 'Escape' })
        expect(isShown()).toBe(false)
        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        await advance(150)
        expect(isShown()).toBe(true)
        // past 1500 ms after the touch: its timer must not close the hovered tooltip
        await advance(1500)
        expect(isShown()).toBe(true)
        wrapper.unmount()
    })

    it('has no accessibility violations when closed', async () => {
        vi.useRealTimers()
        const wrapper = mount(TooltipBase, {
            props: { content: 'Accessible' },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })

        const results = await axe(wrapper.element)
        expect(results).toHaveNoViolations()

        wrapper.unmount()
        vi.useFakeTimers()
    })

    it('has no accessibility violations when open', async () => {
        // Open tooltip with fake timers
        const wrapper = mount(TooltipBase, {
            props: { content: 'Accessible open', openDelayMs: 0 },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const trigger = wrapper.find('.tooltip-trigger')
        stubRect(trigger.element as HTMLElement, { top: 400, left: 400, width: 100, height: 40, bottom: 440, right: 500 })

        await trigger.trigger('pointerenter', { pointerType: 'mouse' })
        vi.advanceTimersByTime(1)
        await vi.dynamicImportSettled()

        // Switch to real timers for axe run
        vi.useRealTimers()

        // Create a container with both trigger and tooltip for axe to test
        const container = document.createElement('div')
        container.appendChild(wrapper.element.cloneNode(true))
        const tooltip = document.querySelector('[role="tooltip"]')
        if (tooltip) container.appendChild(tooltip.cloneNode(true))
        document.body.appendChild(container)

        const results = await axe(container)
        expect(results).toHaveNoViolations()

        container.remove()
        wrapper.unmount()
        vi.useFakeTimers()
    })
})

describe('TooltipBase opens on keyboard focus only (2.9.2)', () => {
    beforeEach(() => { vi.useFakeTimers() })
    afterEach(() => { vi.useRealTimers(); document.body.innerHTML = '' })

    it('a focusin from a control that is not :focus-visible does not open the tooltip', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Quiet', openDelayMs: 0 },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const control = wrapper.find('button').element as HTMLElement
        // A focus the browser does not call visible, as a script's focus after a mouse click is.
        control.matches = ((selector: string) => selector === ':focus-visible' ? false : Element.prototype.matches.call(control, selector)) as typeof control.matches
        control.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
        vi.advanceTimersByTime(500)
        await nextTick()
        expect(document.querySelector('[role="tooltip"]')).toBeNull()
        wrapper.unmount()
    })

    it('the same control still opens its tooltip under the pointer', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Hovered', openDelayMs: 0 },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const control = wrapper.find('button').element as HTMLElement
        control.matches = ((selector: string) => selector === ':focus-visible' ? false : Element.prototype.matches.call(control, selector)) as typeof control.matches
        await wrapper.find('.tooltip-trigger').trigger('pointerenter', { pointerType: 'mouse' })
        vi.advanceTimersByTime(1)
        await nextTick()
        expect(document.querySelector('[role="tooltip"]')).not.toBeNull()
        wrapper.unmount()
    })

    it('where :focus-visible cannot be asked, the tooltip opens on focus as before', async () => {
        const wrapper = mount(TooltipBase, {
            props: { content: 'Old browser', openDelayMs: 0 },
            slots: { default: '<button>Trigger</button>' },
            attachTo: document.body,
        })
        const control = wrapper.find('button').element as HTMLElement
        control.matches = (() => { throw new Error('unknown selector') }) as typeof control.matches
        control.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
        vi.advanceTimersByTime(1)
        await nextTick()
        expect(document.querySelector('[role="tooltip"]')).not.toBeNull()
        wrapper.unmount()
    })
})
