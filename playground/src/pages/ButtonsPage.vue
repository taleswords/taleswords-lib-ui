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

        <Case title="Default button's border (2.16.0)" layout="row">
            <div v-for="ground in ['page', 'card']" :key="ground" class="edge-ground" :class="`edge-ground--${ground}`" :data-testid="`default-border-on-${ground}`">
                <ButtonBase variant="default" label="Cancel" />
                <ButtonBase variant="default" label="Cancel" class="edge-held-hover" />
                <ButtonBase variant="primary" label="Import tale" />
                <span class="edge-before">
                    <ButtonBase variant="default" label="Cancel" />
                    <ButtonBase variant="default" label="Cancel" class="edge-held-hover" />
                </span>
                <span class="ghost-danger-ground__note">
                    On {{ ground === 'page' ? 'the page' : 'a card' }}: at rest, held in its hover colours, beside a primary; then the two as before 2.16.0.
                    {{ ground === 'page' ? 'Light: 3.22:1 at rest, 4.27:1 on hover (before 1.67 and 2.08). Dark: 3.68:1, 5.88:1 (before 1.54 and 2.25).' : 'Light: 3.08:1 at rest, 4.09:1 on hover (before 1.60 and 1.99). Dark: 3.17:1, 5.07:1 (before 1.33 and 1.94).' }}
                </span>
            </div>
        </Case>

        <Case title="Default button on an alert ground (2.16.0)" layout="row">
            <div v-for="alert in ['info', 'success', 'warning', 'error']" :key="alert" class="edge-ground" :class="`edge-ground--${alert}`" :data-testid="`default-border-on-${alert}`">
                <ButtonBase variant="default" label="Send again" />
            </div>
            <span class="ghost-danger-ground__note">
                The resting border on --alert-info-bg, -success-, -warning-, -error-. Light: 3.05, 2.99, 3.17, 2.94. Dark: 3.15, 3.12, 3.25, 3.97.
            </span>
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
.edge-ground {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    border-radius: var(--radius-md);
}

.edge-ground--page { background: var(--general-body-bg); }
.edge-ground--card { background: var(--general-card-bg); }
.edge-ground--info { background: var(--alert-info-bg); }
.edge-ground--success { background: var(--alert-success-bg); }
.edge-ground--warning { background: var(--alert-warning-bg); }
.edge-ground--error { background: var(--alert-error-bg); }

.edge-held-hover {
    background-color: var(--button-default-bg-hover);
    border-color: var(--button-default-border-hover);
}

/* The borders the default button wore before 2.16.0, for the comparison: raw palette steps on purpose. */
.edge-before {
    display: inline-flex;
    gap: 0.75rem;
    --button-default-border: var(--color-neutral-600);
    --button-default-border-hover: var(--color-neutral-800);
}

[data-theme="dark"] .edge-before {
    --button-default-border: var(--color-nord-border);
    --button-default-border-hover: var(--color-nord-elevated);
}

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
