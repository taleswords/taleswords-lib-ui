<script setup lang="ts">
import { ref } from 'vue'
import { TextboxBase, FormField } from '@lib'
import Section from '../components/Section.vue'
import Case from '../components/Case.vue'
import { definePlaygroundPage } from '../composables/usePageContract'

definePlaygroundPage({ sections: ['Variants', 'States', 'Density', 'Accessibility'], isInteractive: true })

const textValue = ref('')
const emailValue = ref('')
const passwordValue = ref('')
const numberValue = ref('')
const searchValue = ref('')
const dateValue = ref('')
const dateSetValue = ref('2026-11-17')
const dateDisabledValue = ref('2026-11-17')
const dateErrorValue = ref('2026-11-19')
const disabledValue = ref('Cannot edit this')
const readonlyValue = ref('Read-only content')
const errorValue = ref('Bad input')
const maxlengthValue = ref('')
const multilineValue = ref('')
const multilineRowsValue = ref('')
const multilineAutosizeValue = ref('Type here and watch it grow...')
const narrativeValue = ref('The wanderer crossed the bridge at dawn, his cloak heavy with rain.')
const narrativeMultilineValue = ref('She spoke softly, her voice carried by the wind.\n\nThe forest listened.')
const multilineDisabledValue = ref('This multiline field is disabled')
const multilineErrorValue = ref('Invalid content')
</script>

<template>
    <Section title="Variants">
        <Case title="Text Types" layout="columns">
            <FormField label="Text">
                <TextboxBase v-model="textValue" placeholder="Enter text..." />
            </FormField>
            <FormField label="Email">
                <TextboxBase v-model="emailValue" type="email" placeholder="user@example.com" />
            </FormField>
            <FormField label="Password">
                <TextboxBase v-model="passwordValue" type="password" placeholder="Enter password..." />
            </FormField>
            <FormField label="Number">
                <TextboxBase v-model="numberValue" type="number" placeholder="0" />
            </FormField>
            <FormField label="Search">
                <TextboxBase v-model="searchValue" type="search" placeholder="Search..." />
            </FormField>
        </Case>
        <Case title="Date (the browser's own date input; the value is YYYY-MM-DD)" layout="columns">
            <FormField label="Date, empty" :description="'Value: ' + (dateValue || '(empty)')">
                <TextboxBase v-model="dateValue" type="date" />
            </FormField>
            <FormField label="Date, set, with min and max" :description="'Value: ' + dateSetValue">
                <TextboxBase v-model="dateSetValue" type="date" min="2026-11-01" max="2026-11-30" />
            </FormField>
            <FormField label="Date, disabled">
                <TextboxBase v-model="dateDisabledValue" type="date" :is-disabled="true" />
            </FormField>
            <FormField label="Date, error" description="The end is before the start.">
                <TextboxBase v-model="dateErrorValue" type="date" :has-error="true" />
            </FormField>
        </Case>
        <Case title="Multiline" layout="columns">
            <FormField label="Default Multiline">
                <TextboxBase v-model="multilineValue" multiline placeholder="Enter multiple lines..." />
            </FormField>
            <FormField label="Multiline with rows">
                <TextboxBase v-model="multilineRowsValue" multiline :rows="6" placeholder="6 rows tall..." />
            </FormField>
            <FormField label="Multiline with autosize">
                <TextboxBase v-model="multilineAutosizeValue" multiline autosize placeholder="Grows as you type..." />
            </FormField>
        </Case>
        <Case title="Narrative Variant" layout="columns">
            <FormField label="Default Font">
                <TextboxBase v-model="narrativeValue" />
            </FormField>
            <FormField label="Narrative Font">
                <TextboxBase v-model="narrativeValue" variant="narrative" />
            </FormField>
        </Case>
        <Case title="Narrative Multiline" layout="columns">
            <FormField label="Narrative Multiline">
                <TextboxBase v-model="narrativeMultilineValue" variant="narrative" multiline :rows="4" />
            </FormField>
        </Case>
    </Section>

    <Section title="States">
        <Case title="Disabled" layout="columns">
            <FormField label="Disabled">
                <TextboxBase v-model="disabledValue" is-disabled />
            </FormField>
        </Case>
        <Case title="Readonly" layout="columns">
            <FormField label="Readonly">
                <TextboxBase v-model="readonlyValue" is-readonly />
            </FormField>
        </Case>
        <Case title="Error" layout="columns">
            <FormField
                label="With Error"
                :validation-data="{ hasError: true, message: 'This field is required' }"
            >
                <div data-testid="error-field"><TextboxBase v-model="errorValue" has-error /></div>
            </FormField>
        </Case>
        <Case title="Error with the focus (2.17.0)" layout="columns">
            <div v-for="ground in ['page', 'card']" :key="ground" class="error-focus" :class="`error-focus--${ground}`" :data-testid="`error-focus-on-${ground}`">
                <div class="error-focus__held error-focus__held--ring">
                    <TextboxBase v-model="errorValue" has-error />
                </div>
                <div class="error-focus__held error-focus__held--ring">
                    <TextboxBase v-model="multilineErrorValue" multiline has-error />
                </div>
                <div class="error-focus__held error-focus__held--gap">
                    <TextboxBase v-model="errorValue" has-error />
                </div>
                <div class="error-focus__held error-focus__held--before">
                    <TextboxBase v-model="errorValue" has-error />
                </div>
            </div>
            <p class="error-focus__note">
                Fields in error, each drawn as it looks while it holds the focus, on the page and on a card. First and
                second: the ring of 2.17.0, --textbox-ring-error-focus, on a single line and on a textarea. Light: 4.40:1
                on the page, 4.21:1 on a card. Dark: 4.99:1 and 4.30:1. Third: the option not taken, the ring parted from
                the red edge by a 1px gap. Fourth: before 2.17.0 (dark: a 35% ring at 1.81:1; light: a soft shadow).
                Focus a field of the Error case above to see the real thing.
            </p>
        </Case>
        <Case title="Multiline Disabled" layout="columns">
            <FormField label="Disabled Multiline">
                <TextboxBase v-model="multilineDisabledValue" multiline is-disabled />
            </FormField>
        </Case>
        <Case title="Multiline Error" layout="columns">
            <FormField
                label="Multiline with Error"
                :validation-data="{ hasError: true, message: 'Content exceeds allowed length' }"
            >
                <div data-testid="error-textarea"><TextboxBase v-model="multilineErrorValue" multiline has-error /></div>
            </FormField>
        </Case>
        <Case title="Maxlength" layout="columns">
            <FormField label="Max 20 characters" :description="`${maxlengthValue.length}/20`">
                <TextboxBase v-model="maxlengthValue" :maxlength="20" placeholder="Type up to 20 chars..." />
            </FormField>
        </Case>
    </Section>

    <Section title="Density">
        <Case title="Compact" layout="columns">
            <div data-density="compact">
                <FormField label="Full Name">
                    <TextboxBase placeholder="John Doe" />
                </FormField>
                <FormField label="Notes">
                    <TextboxBase multiline placeholder="Enter notes..." />
                </FormField>
            </div>
        </Case>
    </Section>

    <Section title="Accessibility">
        <Case title="Keyboard Navigation" layout="columns">
            <p>Tab to focus each field. Error states are announced via aria-describedby. Disabled fields are skipped in tab order.</p>
        </Case>
    </Section>
</template>

<style scoped>
.error-focus {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
    padding: 1rem;
}

.error-focus--page { background: var(--general-body-bg); }
.error-focus--card { background: var(--general-card-bg); }

/* Drawings of the focused look, held without the focus, for comparison side by side. */
.error-focus__held--ring :deep(.textbox__input) {
    box-shadow: 0 0 0 2px var(--textbox-ring-error-focus);
}

.error-focus__held--gap :deep(.textbox__input) {
    outline: 2px solid var(--textbox-ring-error-focus);
    outline-offset: 1px;
}

.error-focus__held--before :deep(.textbox__input) {
    box-shadow: var(--textbox-shadow-focus);
}

.error-focus__note {
    margin: 0.5rem 0 0;
    font-size: 0.8125rem;
    color: var(--general-text-color);
}
</style>
