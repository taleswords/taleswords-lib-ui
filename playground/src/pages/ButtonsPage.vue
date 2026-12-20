<script setup lang="ts">
import { ButtonBase } from '@lib'
import Section from '../components/Section.vue'
import Case from '../components/Case.vue'
import { definePlaygroundPage } from '../composables/usePageContract'

definePlaygroundPage({ sections: ['Variants', 'Sizes', 'Density'], isInteractive: true })
</script>

<template>
    <Section title="Variants">
        <Case title="All Variants" layout="row">
            <ButtonBase variant="default" label="Default" />
            <ButtonBase variant="primary" label="Primary" />
            <ButtonBase variant="secondary" label="Secondary" />
            <ButtonBase variant="danger" label="Danger" />
            <ButtonBase variant="ghost" label="Ghost" />
            <ButtonBase variant="ghost-primary" label="Ghost Primary" />
            <ButtonBase variant="ghost-danger" label="Ghost Danger" />
        </Case>

        <Case title="Ghost danger contrast" layout="row">
            <div class="ghost-danger-ground ghost-danger-ground--page" data-testid="ghost-danger-on-page">
                <ButtonBase variant="ghost-danger" label="Unpublish" />
                <span class="ghost-danger-ground__note">
                    On the page. Light: 4.77:1 at rest, 5.50:1 on hover. Dark: 6.21:1 at rest, 9.63:1 on hover.
                </span>
            </div>
            <div class="ghost-danger-ground ghost-danger-ground--card" data-testid="ghost-danger-on-card">
                <ButtonBase variant="ghost-danger" label="Unpublish" />
                <span class="ghost-danger-ground__note">
                    On a card. Light: 4.57:1 at rest, 5.27:1 on hover. Dark: 5.36:1 at rest, 8.39:1 on hover.
                </span>
            </div>
        </Case>
    </Section>

    <Section title="Sizes">
        <Case title="Size Comparison" layout="row">
            <ButtonBase variant="primary" size="small" label="Small" />
            <ButtonBase variant="primary" size="medium" label="Medium" />
        </Case>
    </Section>

    <Section title="With Icons">
        <Case title="Icon Buttons" layout="row">
            <ButtonBase variant="primary" icon="add" label="Add Item" />
            <ButtonBase variant="secondary" icon="download" icon-position="right" label="Download" />
            <ButtonBase variant="danger" icon="delete" label="Delete" />
            <ButtonBase variant="ghost" icon="settings" />
            <ButtonBase variant="ghost-primary" icon="edit" label="Edit" />
        </Case>
    </Section>

    <Section title="Icon-Only Buttons">
        <Case title="Icon Only" layout="row">
            <ButtonBase variant="default" icon="search" />
            <ButtonBase variant="primary" icon="add" />
            <ButtonBase variant="secondary" icon="edit" />
            <ButtonBase variant="danger" icon="delete" />
            <ButtonBase variant="ghost" icon="more_vert" />
            <ButtonBase variant="ghost" icon="close" />
        </Case>
    </Section>

    <Section title="Small with Icons">
        <Case title="Small Icon Buttons" layout="row">
            <ButtonBase variant="primary" size="small" icon="save" label="Save" />
            <ButtonBase variant="secondary" size="small" icon="content_copy" label="Copy" />
            <ButtonBase variant="ghost" size="small" icon="refresh" />
        </Case>
    </Section>

    <Section title="Disabled">
        <Case title="Disabled States" layout="row">
            <ButtonBase variant="primary" label="Primary" is-disabled />
            <ButtonBase variant="secondary" label="Secondary" is-disabled />
            <ButtonBase variant="danger" label="Danger" is-disabled />
            <ButtonBase variant="ghost" label="Ghost" is-disabled />
        </Case>
        <Case title="Disabled primary contrast" layout="row">
            <div class="ghost-danger-ground ghost-danger-ground--card" data-testid="primary-disabled-contrast">
                <ButtonBase variant="primary" label="Send report" />
                <ButtonBase variant="primary" label="Send report" is-disabled />
                <span class="ghost-danger-ground__note">
                    Enabled beside disabled. The disabled label on its ground. Light: 6.80:1. Dark: 4.77:1.
                </span>
            </div>
        </Case>
        <Case title="Danger hover contrast" layout="row">
            <div class="ghost-danger-ground ghost-danger-ground--card" data-testid="danger-hover-contrast">
                <ButtonBase variant="danger" label="Delete" />
                <span class="danger-hover-swatch" aria-hidden="true">Delete</span>
                <span class="ghost-danger-ground__note">
                    At rest, and the hover's ground and label held still. Both themes: 4.98:1 at rest, 6.57:1 on hover.
                </span>
            </div>
        </Case>
    </Section>

    <Section title="As Link">
        <Case title="Link Button" layout="row">
            <ButtonBase variant="primary" label="External Link" href="#" />
        </Case>
    </Section>

    <Section title="Density">
        <Case title="Compact" layout="row">
            <div data-density="compact" style="display: flex; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
                <ButtonBase variant="primary" label="Primary" />
                <ButtonBase variant="secondary" label="Secondary" />
                <ButtonBase variant="primary" size="small" label="Small" />
                <ButtonBase variant="danger" icon="delete" label="Delete" />
                <ButtonBase variant="ghost" icon="settings" />
            </div>
        </Case>
    </Section>
</template>

<style scoped>
.ghost-danger-ground {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    border-radius: var(--radius-md);
    max-width: 28rem;
}

.ghost-danger-ground--page {
    background: var(--general-body-bg);
}

.ghost-danger-ground--card {
    background: var(--general-card-bg);
}

.ghost-danger-ground__note {
    font-size: 0.8125rem;
    color: var(--general-text-color);
}

.danger-hover-swatch {
    display: inline-flex;
    align-items: center;
    padding: 0.5rem 1rem;
    border-radius: var(--button-border-radius);
    background: var(--button-danger-bg-hover);
    color: var(--button-danger-text);
    box-shadow: var(--button-danger-shadow-hover);
    font-family: var(--button-font);
    font-weight: var(--button-weight);
}
</style>
