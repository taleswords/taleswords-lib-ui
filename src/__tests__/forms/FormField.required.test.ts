import { describe, it, expect } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { axe } from '../axeHelper'
import FormField from '../../forms/Field.vue'
import TextboxBase from '../../inputs/textboxes/Base.vue'
import CheckboxBase from '../../inputs/checkboxes/Base.vue'

function field(fieldProps: Record<string, unknown>, control: () => ReturnType<typeof h>) {
    return mount(defineComponent({
        props: { fieldProps: { type: Object, required: true } },
        setup(props) {
            return () => h(FormField, props.fieldProps, { default: control })
        },
    }), { props: { fieldProps } })
}

describe('FormField tells its control that it is required (2.13.0)', () => {
    it('a TextboxBase in a required field carries aria-required', () => {
        const wrapper = field({ label: 'Name' }, () => h(TextboxBase))
        expect(wrapper.find('input').attributes('aria-required')).toBe('true')
    })

    it('a multiline TextboxBase is marked like an input', () => {
        const wrapper = field({ label: 'Notes' }, () => h(TextboxBase, { multiline: true }))
        expect(wrapper.find('textarea').attributes('aria-required')).toBe('true')
    })

    it('a CheckboxBase in a required field carries aria-required', () => {
        const wrapper = field({ label: 'Terms' }, () => h(CheckboxBase, { label: 'I agree' }))
        expect(wrapper.find('input[type="checkbox"]').attributes('aria-required')).toBe('true')
    })

    it('an optional field, a field without a label and a display field do not mark the control', () => {
        for (const props of [{ label: 'Name', isOptional: true }, {}, { label: 'Name', display: true }]) {
            const wrapper = field(props, () => h(TextboxBase))
            expect(wrapper.find('input').attributes('aria-required')).toBeUndefined()
        }
    })

    it('follows isOptional when it changes', async () => {
        const wrapper = field({ label: 'Name' }, () => h(TextboxBase))
        expect(wrapper.find('input').attributes('aria-required')).toBe('true')
        await wrapper.setProps({ fieldProps: { label: 'Name', isOptional: true } })
        expect(wrapper.find('input').attributes('aria-required')).toBeUndefined()
    })

    it('an explicit is-required="false" wins over the field', () => {
        const wrapper = field({ label: 'Name' }, () => h(TextboxBase, { isRequired: false }))
        expect(wrapper.find('input').attributes('aria-required')).toBeUndefined()
    })

    it('the prop alone marks a control outside a field', () => {
        expect(mount(TextboxBase, { props: { isRequired: true } }).find('input').attributes('aria-required')).toBe('true')
        expect(mount(CheckboxBase, { props: { isRequired: true, label: 'I agree' } })
            .find('input').attributes('aria-required')).toBe('true')
    })

    it('outside a field and without the prop nothing is written', () => {
        expect(mount(TextboxBase).find('input').attributes('aria-required')).toBeUndefined()
        expect(mount(CheckboxBase, { props: { label: 'I agree' } }).find('input').attributes('aria-required')).toBeUndefined()
    })

    it('the star is as it was', () => {
        const wrapper = field({ label: 'Name' }, () => h(TextboxBase))
        const star = wrapper.find('.form-field__required')
        expect(star.text()).toBe('*')
        expect(star.attributes('aria-label')).toBe('required')
    })

    it('has no accessibility violations with a marked textbox and a marked checkbox', async () => {
        const textbox = field({ label: 'Name' }, () => h(TextboxBase, { placeholder: 'Your name' }))
        expect(await axe(textbox.element)).toHaveNoViolations()
        const checkbox = field({ label: 'Terms' }, () => h(CheckboxBase, { label: 'I agree' }))
        expect(await axe(checkbox.element)).toHaveNoViolations()
    })
})
