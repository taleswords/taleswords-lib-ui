import type { InjectionKey, Ref } from 'vue'

export interface AccordionContext {
    expandedIds: Readonly<Ref<ReadonlySet<string>>>
    allowMultiple: boolean
    toggle: (id: string) => void
    register: (id: string) => void
    unregister: (id: string) => void
}

export const AccordionKey: InjectionKey<AccordionContext> = Symbol('AccordionContext')
