<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'
import { ButtonBase, BannerArea, ToastBase, useToast, useBanner } from '@lib'
import Section from '../components/Section.vue'
import Case from '../components/Case.vue'
import { definePlaygroundPage } from '../composables/usePageContract'

definePlaygroundPage({ sections: ['Variants', 'States', 'Composition', 'Density', 'Accessibility'], isInteractive: true })

const { addToast } = useToast()
const { addBanner } = useBanner()

function fireToast(variant: 'info' | 'success' | 'warning' | 'error'): void {
    addToast({ message: `This is a ${variant} toast`, variant })
}

function firePersistentToast(): void {
    addToast({ message: 'This toast stays until dismissed', variant: 'info', isPersistent: true })
}

const LONG_MESSAGE = 'The connection was not undone: it could not be removed. Check the two nodes it joins and try again.'
const UNBROKEN_MESSAGE = 'export-of-the-pawned-blade-act-one-the-pawnshop-at-dusk-final-version-2026-12-11.taleswords.json'

function fireLongToast(): void {
    addToast({ message: LONG_MESSAGE, variant: 'error', isPersistent: true })
}

function fireUnbrokenToast(): void {
    addToast({ message: UNBROKEN_MESSAGE, variant: 'info', isPersistent: true })
}

// The page places the toast area by setting lib-ui's tokens on body, where the teleported area inherits them.
const PLACE_TOKENS: Record<string, string> = {
    '--toast-area-top': '5rem',
    '--toast-area-right': '3rem',
    '--toast-area-left': '3rem',
    '--toast-max-width': '300px',
}

const isPlaced = ref(false)

function setPlaced(placed: boolean): void {
    isPlaced.value = placed
    for (const [token, value] of Object.entries(PLACE_TOKENS)) {
        if (placed) document.body.style.setProperty(token, value)
        else document.body.style.removeProperty(token)
    }
}

onBeforeUnmount(() => setPlaced(false))

function fireBanner(variant: 'info' | 'success' | 'warning' | 'error'): void {
    addBanner({ message: `This is a ${variant} banner`, variant })
}

function fireDontShowAgainBanner(): void {
    addBanner({
        message: 'This banner has a "don\'t show again" option',
        variant: 'info',
        hasDontShowAgain: true,
    })
}
</script>

<template>
    <Section title="Variants">
        <Case title="Toast Variants" layout="row">
            <ButtonBase variant="secondary" icon="info" label="Info Toast" data-testid="toast-info" @click="fireToast('info')" />
            <ButtonBase variant="primary" icon="check_circle" label="Success Toast" data-testid="toast-success" @click="fireToast('success')" />
            <ButtonBase variant="ghost-danger" icon="warning" label="Warning Toast" data-testid="toast-warning" @click="fireToast('warning')" />
            <ButtonBase variant="danger" icon="error" label="Error Toast" data-testid="toast-error" @click="fireToast('error')" />
        </Case>
        <Case title="Banner Variants" layout="row">
            <ButtonBase variant="secondary" icon="info" label="Info Banner" data-testid="banner-info" @click="fireBanner('info')" />
            <ButtonBase variant="primary" icon="check_circle" label="Success Banner" data-testid="banner-success" @click="fireBanner('success')" />
            <ButtonBase variant="ghost-danger" icon="warning" label="Warning Banner" data-testid="banner-warning" @click="fireBanner('warning')" />
            <ButtonBase variant="danger" icon="error" label="Error Banner" data-testid="banner-error" @click="fireBanner('error')" />
        </Case>
    </Section>

    <Section title="States">
        <Case title="Persistent Toast" layout="row">
            <ButtonBase variant="secondary" icon="push_pin" label="Add Persistent Toast" data-testid="toast-persistent" @click="firePersistentToast" />
        </Case>
        <Case title="Don't Show Again Banner" layout="row">
            <ButtonBase variant="secondary" icon="visibility_off" label="Add Banner with Don't Show Again" data-testid="banner-dont-show" @click="fireDontShowAgainBanner" />
        </Case>
        <Case title="Error text on the info ground" layout="columns">
            <div class="info-ground" data-testid="error-text-on-info">
                <p class="info-ground__text">Confirm your email address to publish.</p>
                <p class="info-ground__error" role="alert">
                    <span class="material-symbols-rounded" aria-hidden="true">error</span>
                    The mail was not sent. Try again.
                </p>
            </div>
            <p class="info-ground__note">
                --alert-info-error-text on --alert-info-bg. Light: 5.96:1. Dark: 5.32:1.
            </p>
        </Case>
        <Case title="A link on the info ground" layout="columns">
            <div class="info-ground" data-testid="link-on-info">
                <p class="info-ground__text">
                    Confirm your email address to publish.
                    <a class="info-ground__link" href="#">Wrong address?</a>
                    <a class="info-ground__link info-ground__link--hovered" href="#">Report a problem</a>
                </p>
            </div>
            <p class="info-ground__note">
                --alert-info-link-text on --alert-info-bg, always underlined; the second link is held in its hover colour.
                Light: 7.22:1, 9.19:1 on hover. Dark: 5.72:1, 7.48:1 on hover.
            </p>
        </Case>
    </Section>

    <Section title="Composition" :full-width="true">
        <Case title="The area placed by the page" layout="row">
            <ButtonBase variant="secondary" icon="notes" label="Long Toast" data-testid="toast-long" @click="fireLongToast" />
            <ButtonBase variant="secondary" icon="link" label="Unbroken Word Toast" data-testid="toast-unbroken" @click="fireUnbrokenToast" />
            <ButtonBase
                :variant="isPlaced ? 'primary' : 'secondary'"
                icon="open_with"
                :label="isPlaced ? 'Back to the default place' : 'Place the area: 5rem down, 3rem insets, 300px'"
                data-testid="toast-place"
                :aria-pressed="isPlaced"
                @click="setPlaced(!isPlaced)"
            />
            <p class="info-ground__note">
                The page sets --toast-area-top, --toast-area-right, --toast-area-left and --toast-max-width on body. Unset, the area stands at top 1rem, right 1rem, and a toast is 280px to 420px wide.
            </p>
        </Case>
        <Case title="A toast's edge (2.16.0)" layout="columns">
            <div v-for="ground in ['page', 'card']" :key="ground" class="toast-edge" :class="`toast-edge--${ground}`" :data-testid="`toast-edge-on-${ground}`">
                <div class="toast-edge__column">
                    <ToastBase v-for="(variant, index) in (['info', 'success', 'warning', 'error'] as const)" :id="index" :key="variant" :variant="variant" :message="`A ${variant} toast`" />
                </div>
                <div class="toast-edge__column toast-edge__column--before">
                    <ToastBase v-for="(variant, index) in (['info', 'success', 'warning', 'error'] as const)" :id="index" :key="variant" :variant="variant" :message="`Before 2.16.0`" />
                </div>
            </div>
            <p class="info-ground__note">
                Over the page, then over a card. Left: --toast-border on all four sides, the variant's 4px line inside it.
                Light: 3.22:1 on the page, 3.08:1 on a card. Dark: 3.68:1 and 3.17:1. Right: the left line alone, as before
                (light 1.19 to 2.06; dark info 2.86 and error 2.82 on a card).
            </p>
        </Case>
        <Case title="Inline Banner Area" layout="columns">
            <p style="margin-bottom: 0.5rem; font-size: 0.8125rem; color: var(--form-field-description-color);">Banners triggered above appear here:</p>
            <BannerArea />
        </Case>
    </Section>

    <Section title="Density">
        <Case title="Compact Triggers" layout="row">
            <div data-density="compact" style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                <ButtonBase variant="secondary" icon="info" label="Info Toast" @click="fireToast('info')" />
                <ButtonBase variant="primary" icon="check_circle" label="Success Toast" @click="fireToast('success')" />
            </div>
        </Case>
    </Section>

    <Section title="Accessibility">
        <Case title="Announcements" layout="columns">
            <p>Toasts use role="alert" for screen reader announcements. Banners are dismissible via keyboard (Escape or close button). Persistent toasts require explicit dismissal.</p>
        </Case>
    </Section>
</template>

<style scoped>
.toast-edge {
    display: flex;
    gap: 2rem;
    padding: 1rem;
}

.toast-edge--page { background: var(--general-body-bg); }
.toast-edge--card { background: var(--general-card-bg); }

.toast-edge__column {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

/* The toast as it was drawn before 2.16.0, for the comparison. */
.toast-edge__column--before :deep(.toast) {
    padding: var(--space-md) var(--space-lg);
    border: 0;
    border-left: 4px solid var(--toast-line);
    box-shadow: var(--toast-shadow);
}

.info-ground {
    padding: 0.75rem 1rem;
    border: 1px solid var(--alert-info-border);
    border-radius: var(--radius-md);
    background: var(--alert-info-bg);
    max-width: 28rem;
}

.info-ground__text {
    margin: 0;
    color: var(--alert-info-text);
}

.info-ground__error {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    margin: 0.5rem 0 0;
    color: var(--alert-info-error-text);
}

.info-ground__link {
    color: var(--alert-info-link-text);
    text-decoration: underline;
}

.info-ground__link:hover,
.info-ground__link--hovered {
    color: var(--alert-info-link-text-hover);
}

.info-ground__note {
    margin: 0.5rem 0 0;
    font-size: 0.8125rem;
    color: var(--general-text-color);
}
</style>
