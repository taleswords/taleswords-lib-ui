import type { InjectionKey, Ref } from 'vue'

export interface FormFieldContext {
    /** True exactly when the field shows its required star and holds a control to mark. */
    isRequired: Readonly<Ref<boolean>>
}

export const FormFieldKey: InjectionKey<FormFieldContext> = Symbol('FormFieldContext')
