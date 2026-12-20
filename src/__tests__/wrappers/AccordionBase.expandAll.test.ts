import { describe, it, expect } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { mount } from '@vue/test-utils'
import AccordionBase from '../../wrappers/accordions/Base.vue'
import AccordionItem from '../../wrappers/accordions/components/Item.vue'

type Exposed = { expandAll: () => void; collapseAll: () => void }

function createAccordion(props: Record<string, unknown> = {}, withThird = ref(true)) {
    const Host = defineComponent({
        setup(_, { expose }) {
            const accordion = ref<Exposed | null>(null)
            expose({ accordion })
            return () => h(AccordionBase, { ...props, ref: accordion }, {
                default: () => [
                    h(AccordionItem, { id: 'a', title: 'Section A' }, { default: () => 'Content A' }),
                    h(AccordionItem, { id: 'b', title: 'Section B' }, { default: () => 'Content B' }),
                    withThird.value ? h(AccordionItem, { id: 'c', title: 'Section C' }, { default: () => 'Content C' }) : null,
                ],
            })
        },
    })
    const wrapper = mount(Host)
    const api = (): Exposed => (wrapper.vm as unknown as { accordion: Exposed }).accordion
    const states = (): string[] => wrapper.findAll('button[aria-expanded]').map((t) => t.attributes('aria-expanded') ?? '')
    return { wrapper, api, states }
}

describe('AccordionBase.expandAll opens every section (2.13.0)', () => {
    it('opens every section when some are collapsed', async () => {
        const { wrapper, api, states } = createAccordion({ allowMultiple: true })
        await wrapper.findAll('button[aria-expanded]')[1].trigger('click')
        expect(states()).toEqual(['false', 'true', 'false'])
        api().expandAll()
        await wrapper.vm.$nextTick()
        expect(states()).toEqual(['true', 'true', 'true'])
    })

    it('opens every section when allowMultiple is false too, as defaultExpanded="all" does', async () => {
        const { wrapper, api, states } = createAccordion()
        api().expandAll()
        await wrapper.vm.$nextTick()
        expect(states()).toEqual(['true', 'true', 'true'])
    })

    it('collapseAll closes every section, as before', async () => {
        const { wrapper, api, states } = createAccordion({ defaultExpanded: 'all' })
        expect(states()).toEqual(['true', 'true', 'true'])
        api().collapseAll()
        await wrapper.vm.$nextTick()
        expect(states()).toEqual(['false', 'false', 'false'])
    })

    it('forgets a section that was unmounted, and opens one that was mounted later', async () => {
        const withThird = ref(false)
        const { wrapper, api, states } = createAccordion({ allowMultiple: true }, withThird)
        api().expandAll()
        await wrapper.vm.$nextTick()
        expect(states()).toEqual(['true', 'true'])
        withThird.value = true
        await wrapper.vm.$nextTick()
        expect(states()).toEqual(['true', 'true', 'false'])
        api().expandAll()
        await wrapper.vm.$nextTick()
        expect(states()).toEqual(['true', 'true', 'true'])
    })

    it('a section that is unmounted and comes back is open or closed as it was', async () => {
        const withThird = ref(true)
        const { wrapper, api, states } = createAccordion({ allowMultiple: true }, withThird)
        api().expandAll()
        await wrapper.vm.$nextTick()
        withThird.value = false
        await wrapper.vm.$nextTick()
        withThird.value = true
        await wrapper.vm.$nextTick()
        expect(states()).toEqual(['true', 'true', 'true'])
    })
})
