import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount, enableAutoUnmount } from '@vue/test-utils'
import { axe } from '../axeHelper'
import ModalBase from '../../wrappers/modals/Base.vue'

// An open modal holds a share of the page's scroll lock until it closes or unmounts:
// every wrapper is unmounted after its case, so no case leaves the lock to the next.
enableAutoUnmount(afterEach)

describe('ModalBase', () => {
    it('does not render when modelValue is false', () => {
        const wrapper = mount(ModalBase, {
            props: { modelValue: false },
            global: { stubs: { Teleport: true } },
        })
        expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    })

    it('renders modal when modelValue is true', () => {
        const wrapper = mount(ModalBase, {
            props: { modelValue: true, title: 'Test Modal' },
            global: { stubs: { Teleport: true } },
        })
        expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
        expect(wrapper.find('[role="dialog"]').attributes('aria-modal')).toBe('true')
    })

    it('renders title in header', () => {
        const wrapper = mount(ModalBase, {
            props: { modelValue: true, title: 'My Dialog' },
            global: { stubs: { Teleport: true } },
        })
        expect(wrapper.text()).toContain('My Dialog')
    })

    it('renders data-testid', () => {
        const wrapper = mount(ModalBase, {
            props: { modelValue: true, title: 'Test' },
            global: { stubs: { Teleport: true } },
        })
        expect(wrapper.find('[data-testid="modal-base"]').exists()).toBe(true)
    })

    it('applies size class', () => {
        const wrapper = mount(ModalBase, {
            props: { modelValue: true, size: 'large', title: 'Big' },
            global: { stubs: { Teleport: true } },
        })
        expect(wrapper.find('.modal--large').exists()).toBe(true)
    })

    it('emits update:modelValue false on close button click', async () => {
        const wrapper = mount(ModalBase, {
            props: { modelValue: true, title: 'Close Me' },
            global: { stubs: { Teleport: true } },
        })
        await wrapper.find('[aria-label="Close"]').trigger('click')
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false])
    })

    it('emits update:modelValue false on overlay click', async () => {
        const wrapper = mount(ModalBase, {
            props: { modelValue: true, title: 'Overlay', closeOnOverlay: true },
            global: { stubs: { Teleport: true } },
        })
        await wrapper.find('.modal-overlay').trigger('click')
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false])
    })

    it('does not close on overlay click when closeOnOverlay is false', async () => {
        const wrapper = mount(ModalBase, {
            props: { modelValue: true, title: 'No Close', closeOnOverlay: false },
            global: { stubs: { Teleport: true } },
        })
        await wrapper.find('.modal-overlay').trigger('click')
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('emits close on escape key', async () => {
        const wrapper = mount(ModalBase, {
            props: { modelValue: true, title: 'Escape' },
            global: { stubs: { Teleport: true } },
        })
        await wrapper.find('.modal-overlay').trigger('keydown', { key: 'Escape' })
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false])
    })

    it('does not close on escape when closeOnEscape is false', async () => {
        const wrapper = mount(ModalBase, {
            props: { modelValue: true, title: 'No Escape', closeOnEscape: false },
            global: { stubs: { Teleport: true } },
        })
        await wrapper.find('.modal-overlay').trigger('keydown', { key: 'Escape' })
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('beforeClose can prevent closing', async () => {
        const wrapper = mount(ModalBase, {
            props: {
                modelValue: true,
                title: 'Confirm',
                beforeClose: () => false,
            },
            global: { stubs: { Teleport: true } },
        })
        await wrapper.find('[aria-label="Close"]').trigger('click')
        // Wait for the async beforeClose to resolve
        await vi.dynamicImportSettled()
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('beforeClose allows closing when returns true', async () => {
        const wrapper = mount(ModalBase, {
            props: {
                modelValue: true,
                title: 'Confirm',
                beforeClose: () => true,
            },
            global: { stubs: { Teleport: true } },
        })
        await wrapper.find('[aria-label="Close"]').trigger('click')
        await vi.dynamicImportSettled()
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false])
    })

    it('renders default slot content', () => {
        const wrapper = mount(ModalBase, {
            props: { modelValue: true, title: 'Content' },
            global: { stubs: { Teleport: true } },
            slots: { default: '<p>Body content</p>' },
        })
        expect(wrapper.text()).toContain('Body content')
    })

    it('renders footer slot', () => {
        const wrapper = mount(ModalBase, {
            props: { modelValue: true, title: 'Footer' },
            global: { stubs: { Teleport: true } },
            slots: { footer: '<button>Save</button>' },
        })
        expect(wrapper.text()).toContain('Save')
    })

    it('does not render close button when hasCloseButton is false', () => {
        const wrapper = mount(ModalBase, {
            props: { modelValue: true, title: 'No Close Btn', hasCloseButton: false },
            global: { stubs: { Teleport: true } },
        })
        expect(wrapper.find('[aria-label="Close"]').exists()).toBe(false)
    })

    it('has no accessibility violations', async () => {
        const wrapper = mount(ModalBase, {
            props: { modelValue: true, title: 'Accessible Modal' },
            global: { stubs: { Teleport: true } },
        })
        const results = await axe(wrapper.element)
        expect(results).toHaveNoViolations()
    })
})

// ── 2.9.1: the scroll lock and the keyboard ─────────

import { defineComponent, h, nextTick, ref } from 'vue'

describe('ModalBase scroll lock (one count for every modal)', () => {
    const mounted: Array<{ unmount: () => void }> = []
    const open = (modelValue: boolean) => {
        const wrapper = mount(ModalBase, {
            props: { modelValue, title: 'Lock' },
            global: { stubs: { Teleport: true } },
            attachTo: document.body,
        })
        mounted.push(wrapper)
        return wrapper
    }
    const locked = () => document.body.classList.contains('modal-open')

    afterEach(() => {
        while (mounted.length) {
            try { mounted.pop()!.unmount() } catch { /* already unmounted by the case */ }
        }
        expect(locked()).toBe(false)
    })

    it('a modal mounted already open locks the page and emits open once', () => {
        const wrapper = open(true)
        expect(locked()).toBe(true)
        expect(wrapper.emitted('open')).toHaveLength(1)
    })

    it('a modal opened later locks the page and emits open once', async () => {
        const wrapper = open(false)
        expect(locked()).toBe(false)
        await wrapper.setProps({ modelValue: true })
        expect(locked()).toBe(true)
        expect(wrapper.emitted('open')).toHaveLength(1)
    })

    it('two modals, the inner closed first: the page stays locked until the outer closes', async () => {
        const outer = open(true)
        const inner = open(true)
        await inner.setProps({ modelValue: false })
        expect(locked()).toBe(true)
        expect(inner.emitted('close')).toHaveLength(1)
        await outer.setProps({ modelValue: false })
        expect(locked()).toBe(false)
    })

    it('a modal unmounted while open gives its share back, and only its share', () => {
        const outer = open(true)
        const inner = open(true)
        inner.unmount()
        expect(locked()).toBe(true)
        outer.unmount()
        expect(locked()).toBe(false)
    })

    it('a modal that never opened leaves another modal\'s lock alone when it unmounts', () => {
        open(true)
        const closed = open(false)
        closed.unmount()
        expect(locked()).toBe(true)
    })

    it('closing twice by modelValue releases once', async () => {
        open(true)
        const other = open(true)
        await other.setProps({ modelValue: false })
        await other.setProps({ modelValue: true })
        await other.setProps({ modelValue: false })
        expect(locked()).toBe(true)
    })
})

describe('ModalBase focus', () => {
    const cleanup: Array<() => void> = []
    afterEach(() => {
        while (cleanup.length) cleanup.pop()!()
        document.body.innerHTML = ''
    })

    function host(slot: () => unknown, extra: Record<string, unknown> = {}) {
        const wrapper = mount(ModalBase, {
            props: { modelValue: true, hasCloseButton: false, ...extra },
            slots: { default: slot },
            global: { stubs: { Teleport: true } },
            attachTo: document.body,
        })
        cleanup.push(() => { try { wrapper.unmount() } catch { /* unmounted by the case */ } })
        return wrapper
    }
    const dialogOf = (wrapper: ReturnType<typeof host>) => wrapper.find('[role="dialog"]').element as HTMLElement
    const tab = (wrapper: ReturnType<typeof host>, shiftKey = false) => {
        const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true })
        ;(document.activeElement ?? dialogOf(wrapper)).dispatchEvent(event)
        return event
    }
    const three = () => [h('button', { id: 'a' }, 'A'), h('input', { id: 'b' }), h('button', { id: 'c' }, 'C')]

    it('a modal mounted open takes focus into the dialog', async () => {
        const wrapper = host(three)
        await nextTick()
        expect(document.activeElement).toBe(dialogOf(wrapper))
    })

    it('a field the consumer focused first keeps focus', async () => {
        const wrapper = host(three)
        ;(wrapper.find('#b').element as HTMLElement).focus()
        await nextTick()
        expect(document.activeElement?.id).toBe('b')
    })

    it('opened through modelValue from a focused button, then closed: focus is back on the button', async () => {
        const opener = document.createElement('button')
        document.body.appendChild(opener)
        opener.focus()
        const wrapper = host(three, { modelValue: false })
        await wrapper.setProps({ modelValue: true })
        await nextTick()
        expect(document.activeElement).toBe(dialogOf(wrapper))
        await wrapper.setProps({ modelValue: false })
        await nextTick()
        expect(document.activeElement).toBe(opener)
    })

    it('mounted open from a focused button, then unmounted: focus is back on the button', async () => {
        const opener = document.createElement('button')
        document.body.appendChild(opener)
        opener.focus()
        const wrapper = host(three)
        await nextTick()
        expect(document.activeElement).toBe(dialogOf(wrapper))
        wrapper.unmount()
        await nextTick()
        expect(document.activeElement).toBe(opener)
    })

    it('a consumer that focused another element as the modal closed keeps it', async () => {
        const opener = document.createElement('button')
        const other = document.createElement('button')
        document.body.append(opener, other)
        opener.focus()
        const wrapper = host(three)
        await nextTick()
        wrapper.unmount()
        other.focus()
        await nextTick()
        expect(document.activeElement).toBe(other)
    })

    it('an opener that has left the document is not focused', async () => {
        const opener = document.createElement('button')
        document.body.appendChild(opener)
        opener.focus()
        const wrapper = host(three)
        await nextTick()
        opener.remove()
        wrapper.unmount()
        await nextTick()
        expect(document.activeElement).not.toBe(opener)
    })

    it('Tab on the last stop moves to the first', async () => {
        const wrapper = host(three)
        await nextTick()
        ;(wrapper.find('#c').element as HTMLElement).focus()
        const event = tab(wrapper)
        expect(event.defaultPrevented).toBe(true)
        expect(document.activeElement?.id).toBe('a')
    })

    it('Shift+Tab on the first stop moves to the last', async () => {
        const wrapper = host(three)
        await nextTick()
        ;(wrapper.find('#a').element as HTMLElement).focus()
        const event = tab(wrapper, true)
        expect(event.defaultPrevented).toBe(true)
        expect(document.activeElement?.id).toBe('c')
    })

    it('Tab on the dialog element moves to the first stop, Shift+Tab to the last', async () => {
        const wrapper = host(three)
        await nextTick()
        tab(wrapper)
        expect(document.activeElement?.id).toBe('a')
        dialogOf(wrapper).focus()
        tab(wrapper, true)
        expect(document.activeElement?.id).toBe('c')
    })

    it('Tab between two stops in the middle is left to the browser', async () => {
        const wrapper = host(three)
        await nextTick()
        ;(wrapper.find('#a').element as HTMLElement).focus()
        const event = tab(wrapper)
        expect(event.defaultPrevented).toBe(false)
    })

    it('a disabled button and a tabindex -1 element at the ends are not stops', async () => {
        const wrapper = host(() => [
            h('button', { id: 'off', disabled: true }, 'Off'),
            h('button', { id: 'a' }, 'A'),
            h('button', { id: 'c' }, 'C'),
            h('div', { id: 'skip', tabindex: '-1' }, 'skip'),
        ])
        await nextTick()
        ;(wrapper.find('#c').element as HTMLElement).focus()
        tab(wrapper)
        expect(document.activeElement?.id).toBe('a')
        tab(wrapper, true)
        expect(document.activeElement?.id).toBe('c')
    })

    it('a Tab a consumer has already handled is left alone', async () => {
        const wrapper = host(three)
        await nextTick()
        const last = wrapper.find('#c').element as HTMLElement
        last.focus()
        // A consumer's own listener on document, as a dialog that owns a teleported panel has.
        const own = (event: KeyboardEvent) => { if (event.key === 'Tab') event.preventDefault() }
        document.addEventListener('keydown', own)
        cleanup.push(() => document.removeEventListener('keydown', own))
        tab(wrapper)
        expect(document.activeElement).toBe(last)
    })

    it('a dialog with nothing focusable keeps focus on the dialog element', async () => {
        const wrapper = host(() => h('p', 'Only words.'))
        await nextTick()
        const event = tab(wrapper)
        expect(event.defaultPrevented).toBe(true)
        expect(document.activeElement).toBe(dialogOf(wrapper))
    })

    it('stops that appear after opening are followed', async () => {
        const more = ref(false)
        const Host = defineComponent({
            setup: () => () => h(ModalBase, { modelValue: true, hasCloseButton: false }, {
                default: () => [h('button', { id: 'a' }, 'A'), more.value ? h('button', { id: 'z' }, 'Z') : null],
            }),
        })
        const wrapper = mount(Host, { global: { stubs: { Teleport: true } }, attachTo: document.body })
        cleanup.push(() => wrapper.unmount())
        await nextTick()
        more.value = true
        await nextTick()
        ;(wrapper.find('#z').element as HTMLElement).focus()
        const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
        wrapper.find('#z').element.dispatchEvent(event)
        expect(document.activeElement?.id).toBe('a')
    })
})
