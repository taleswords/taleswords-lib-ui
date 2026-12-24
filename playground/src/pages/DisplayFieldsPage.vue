<script setup lang="ts">
import { DisplayFieldBase, BadgeBase } from '@lib'
import Section from '../components/Section.vue'
import Case from '../components/Case.vue'
import { definePlaygroundPage } from '../composables/usePageContract'

definePlaygroundPage({ sections: ['Variants', 'States', 'Composition', 'Density'] })
</script>

<template>
    <Section title="Variants">
        <Case title="Vertical (default)" layout="columns">
            <DisplayFieldBase label="Name" value="Alice Whitmore" />
            <DisplayFieldBase label="Email" value="alice@example.com" />
            <DisplayFieldBase label="Member since" :value="2024" />
        </Case>
        <Case title="Inline" layout="columns">
            <DisplayFieldBase label="Status" value="Active" inline />
            <DisplayFieldBase label="Role" value="Editor" inline />
            <DisplayFieldBase label="Items" :value="38" inline />
        </Case>
    </Section>

    <Section title="States">
        <Case title="Muted" layout="columns">
            <DisplayFieldBase label="Last login" value="Never" is-muted />
            <DisplayFieldBase label="Notes" value="No notes available" is-muted />
        </Case>
        <Case title="Truncated" layout="columns">
            <div style="max-width: 200px">
                <DisplayFieldBase
                    label="File path"
                    value="/home/user/documents/projects/taleswords/assets/images/cover-art-final-v3.png"
                    truncate
                />
            </div>
        </Case>
        <Case title="Empty value" layout="columns">
            <DisplayFieldBase label="Description" />
            <DisplayFieldBase label="Assignee" :value="null" />
        </Case>
    </Section>

    <Section title="Composition">
        <Case title="Slot override" layout="columns">
            <DisplayFieldBase label="Role">
                <BadgeBase variant="editor" />
            </DisplayFieldBase>
            <DisplayFieldBase label="Visibility">
                <BadgeBase variant="public" />
            </DisplayFieldBase>
        </Case>
        <Case title="Type specimen: the faces the library ships" layout="columns">
            <div class="specimen" data-testid="type-specimen">
                <p class="specimen__line" data-testid="specimen-400" style="font-weight: 400;">Regular 400: The quick brown fox jumps over the lazy dog</p>
                <p class="specimen__line" data-testid="specimen-500" style="font-weight: 500;">Medium 500: The quick brown fox jumps over the lazy dog</p>
                <p class="specimen__line" data-testid="specimen-600" style="font-weight: 600;">Semibold 600: The quick brown fox jumps over the lazy dog</p>
                <p class="specimen__line" data-testid="specimen-700" style="font-weight: 700;">Bold 700: The quick brown fox jumps over the lazy dog</p>
                <p class="specimen__heading" data-testid="specimen-h1">A first-level heading</p>
                <p class="specimen__narrative" data-testid="specimen-narrative">
                    Narrative: the wizard locks the study and walks down to the tower gate.
                </p>
                <p class="specimen__own" data-testid="specimen-own-words">A person's own words stand upright.</p>
                <p class="specimen__voice" data-testid="specimen-system-voice">No text yet.</p>
            </div>
            <p class="specimen__note">
                400 and 500 are drawn from the regular face; 600 from the semibold face; 700 (the first-level heading
                alone) from the semibold face too, not thickened. The narrative line is Lora. The last line is the
                system's voice: the italic face at regular weight, set by the two system-voice tokens.
            </p>
        </Case>
    </Section>

    <Section title="Density">
        <Case title="Compact" layout="columns">
            <div data-density="compact">
                <DisplayFieldBase label="Name" value="Alice Whitmore" />
                <DisplayFieldBase label="Email" value="alice@example.com" />
            </div>
        </Case>
    </Section>
</template>

<style scoped>
.specimen__line {
    margin: 0 0 0.25rem;
    font-family: var(--font-ui);
    font-size: var(--text-lg);
    color: var(--general-text-color);
}

.specimen__heading {
    margin: 0.5rem 0;
    font-family: var(--heading-font);
    font-size: var(--heading-h1-size);
    font-weight: var(--heading-h1-weight);
    line-height: var(--heading-h1-leading);
    color: var(--heading-h1-color);
}

.specimen__narrative {
    margin: 0.5rem 0 0;
    font-family: var(--font-narrative);
    font-size: var(--text-lg);
    color: var(--general-text-color);
}

.specimen__own {
    margin: 0.5rem 0 0;
    font-family: var(--font-ui);
    font-size: var(--text-base);
    color: var(--general-text-color);
}

.specimen__voice {
    margin: 0.125rem 0 0;
    font-family: var(--system-voice-font-family);
    font-style: var(--system-voice-font-style);
    font-size: var(--text-sm);
    color: var(--general-text-color);
}

.specimen__note {
    margin: 0.5rem 0 0;
    font-size: 0.8125rem;
    color: var(--general-text-color);
}
</style>
