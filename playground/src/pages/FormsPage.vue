<script setup lang="ts">
import { ref } from 'vue'
import { FormField, TextboxBase, CheckboxBase, DropdownBase, DisplayFieldBase, BadgeBase, LoaderIcon } from '@lib'
import type { DropdownOption } from '@lib'
import Section from '../components/Section.vue'
import Case from '../components/Case.vue'
import { definePlaygroundPage } from '../composables/usePageContract'

definePlaygroundPage({ sections: ['Variants', 'States', 'Composition', 'Density', 'Accessibility'], isInteractive: true })

const name = ref('')
const email = ref('')
const agree = ref(false)
const role = ref<string | undefined>(undefined)

const roleOptions: DropdownOption<string>[] = [
    { value: 'admin', label: 'Admin' },
    { value: 'editor', label: 'Editor' },
    { value: 'viewer', label: 'Viewer' },
]
</script>

<template>
    <Section title="Variants">
        <Case title="Basic Fields" layout="columns">
            <FormField label="Full Name" description="Enter your first and last name">
                <TextboxBase v-model="name" placeholder="John Doe" />
            </FormField>
            <FormField label="Email Address">
                <TextboxBase v-model="email" type="email" placeholder="john@example.com" />
            </FormField>
            <FormField label="Role">
                <DropdownBase v-model="role" :options="roleOptions" placeholder="Select role..." />
            </FormField>
        </Case>
        <Case title="Optional Field" layout="columns">
            <FormField label="Nickname" is-optional>
                <TextboxBase placeholder="Optional nickname..." />
            </FormField>
        </Case>
        <Case title="Display — With DisplayFieldBase" layout="columns">
            <FormField label="Full Name" display>
                <DisplayFieldBase label="" value="Jane Doe" />
            </FormField>
            <FormField label="Email Address" display>
                <DisplayFieldBase label="" value="jane@example.com" />
            </FormField>
        </Case>
        <Case title="Display — With Read-Only TextboxBase" layout="columns">
            <FormField label="Full Name" display>
                <TextboxBase model-value="Jane Doe" is-readonly />
            </FormField>
            <FormField label="Email Address" display>
                <TextboxBase model-value="jane@example.com" is-readonly />
            </FormField>
        </Case>
    </Section>

    <Section title="States">
        <Case title="Validation Errors" layout="columns">
            <FormField
                label="Username"
                :validation-data="[
                    { hasError: true, message: 'Username is required' },
                    { hasError: true, message: 'Username must be at least 3 characters' },
                ]"
            >
                <TextboxBase model-value="" has-error placeholder="Enter username..." />
            </FormField>
            <FormField
                label="Accept Terms"
                :validation-data="{ hasError: true, message: 'You must accept the terms' }"
            >
                <CheckboxBase v-model="agree" label="I agree to the terms" has-error />
            </FormField>
        </Case>
        <Case title="Required, said to assistive technology" layout="columns">
            <div data-testid="field-required">
                <FormField label="Name" description="The star is shown; the input carries aria-required=&quot;true&quot;.">
                    <TextboxBase placeholder="Required..." />
                </FormField>
            </div>
            <div data-testid="field-optional">
                <FormField label="Nickname" is-optional description="No star; the input carries no aria-required.">
                    <TextboxBase placeholder="Optional..." />
                </FormField>
            </div>
            <div data-testid="field-required-checkbox">
                <FormField label="Terms" description="A checkbox in a required field carries aria-required=&quot;true&quot;.">
                    <CheckboxBase v-model="agree" label="I agree to the terms" />
                </FormField>
            </div>
        </Case>
        <Case title="Error text and required star contrast" layout="columns">
            <div class="field-ground field-ground--page" data-testid="field-error-on-page">
                <FormField label="Username" :validation-data="{ hasError: true, message: 'Username is required' }">
                    <TextboxBase model-value="" has-error placeholder="Enter username..." />
                </FormField>
                <p class="field-ground__note">
                    On the page. Error text and star. Light: 4.77:1. Dark: 6.21:1.
                </p>
            </div>
            <div class="field-ground field-ground--card" data-testid="field-error-on-card">
                <FormField label="Username" :validation-data="{ hasError: true, message: 'Username is required' }">
                    <TextboxBase model-value="" has-error placeholder="Enter username..." />
                </FormField>
                <p class="field-ground__note">
                    On a card. Error text and star. Light: 4.57:1. Dark: 5.36:1.
                </p>
            </div>
        </Case>
    </Section>

    <Section title="Composition">
        <Case title="Label Suffix — Saving Spinner" layout="columns">
            <FormField label="Character Name">
                <template #label-suffix>
                    <LoaderIcon size="small" />
                </template>
                <TextboxBase placeholder="Enter name..." />
            </FormField>
        </Case>
        <Case title="Label Suffix — Status Badge" layout="columns">
            <FormField label="Pepper Analysis" display>
                <template #label-suffix>
                    <BadgeBase variant="warning" label="3 signals" size="sm" />
                </template>
                <DisplayFieldBase label="" value="Analysis complete with warnings." />
            </FormField>
        </Case>
        <Case title="Label Suffix — Character Count" layout="columns">
            <FormField label="Description" is-optional>
                <template #label-suffix>
                    <span style="font-size: 0.8125em; color: var(--form-field-description-color);">0/500</span>
                </template>
                <TextboxBase placeholder="Enter description..." />
            </FormField>
        </Case>
        <Case title="Label Suffix — Compact Density" layout="columns">
            <div data-density="compact">
                <FormField label="Field Name">
                    <template #label-suffix>
                        <LoaderIcon size="small" />
                    </template>
                    <TextboxBase placeholder="Compact density..." />
                </FormField>
            </div>
        </Case>
    </Section>

    <Section title="Density">
        <Case title="Compact" layout="columns">
            <div data-density="compact">
                <FormField label="Full Name" description="Compact density wrapper">
                    <TextboxBase placeholder="John Doe" />
                </FormField>
                <FormField label="Email Address">
                    <TextboxBase type="email" placeholder="john@example.com" />
                </FormField>
            </div>
        </Case>
        <Case title="Compact Display" layout="columns">
            <div data-density="compact">
                <FormField label="Full Name" display>
                    <DisplayFieldBase label="" value="Jane Doe" />
                </FormField>
                <FormField label="Role" display>
                    <DisplayFieldBase label="" value="Administrator" />
                </FormField>
            </div>
        </Case>
    </Section>

    <Section title="Accessibility">
        <Case title="Label Association" layout="columns">
            <p>Each FormField associates its label with the input via aria attributes. Validation errors are announced via aria-describedby. Required fields use aria-required.</p>
        </Case>
    </Section>
</template>

<style scoped>
.field-ground {
    padding: 0.75rem 1rem;
    border-radius: var(--radius-md);
    max-width: 28rem;
}

.field-ground--page {
    background: var(--general-body-bg);
}

.field-ground--card {
    background: var(--general-card-bg);
}

.field-ground__note {
    margin: 0.5rem 0 0;
    font-size: 0.8125rem;
    color: var(--general-text-color);
}
</style>
