<script setup lang="ts">
import { ref } from 'vue'
import { CardBase, ButtonBase } from '@lib'
import Section from '../components/Section.vue'
import Case from '../components/Case.vue'
import { usePlaygroundControls } from '../composables/usePlaygroundControls'
import { definePlaygroundPage } from '../composables/usePageContract'

definePlaygroundPage({ sections: ['Variants', 'States', 'Composition', 'Density'] })

const { isLoading } = usePlaygroundControls()
const localLoading = ref(false)
</script>

<template>
    <Section title="Variants" :full-width="true">
        <Case title="Basic Card" layout="columns">
            <CardBase title="Basic Card" description="A card with title and description">
                <p>This is the card content area. You can put any content here.</p>
            </CardBase>
        </Case>
        <Case title="Card with Actions" layout="columns">
            <CardBase title="Card with Actions">
                <p>This card has action buttons in the header.</p>
                <template #actions>
                    <ButtonBase variant="ghost" size="small" label="Edit" />
                    <ButtonBase variant="primary" size="small" label="Save" />
                </template>
            </CardBase>
        </Case>
        <Case title="Custom Header Slot" layout="columns">
            <CardBase>
                <template #header>
                    <div style="display: flex; align-items: center; gap: 0.5rem; padding: 1rem;">
                        <h3 style="margin: 0; font-size: 1rem;">Custom Header Slot</h3>
                        <span style="font-size: 0.6875rem; font-weight: 600; padding: 0.125rem 0.5rem; border-radius: 1rem; background: var(--button-primary-bg); color: var(--button-primary-text);">New</span>
                    </div>
                </template>
                <p>This card uses a custom header slot instead of the title prop.</p>
            </CardBase>
        </Case>
    </Section>

    <Section title="States" :full-width="true">
        <Case title="Loading (Global Toggle)" layout="columns">
            <CardBase title="Loading Card" :is-loading="isLoading">
                <p>This card responds to the global loading toggle in the right sidebar.</p>
            </CardBase>
        </Case>
        <Case title="Loading (Local Toggle)" layout="columns">
            <CardBase title="Local Loading" :is-loading="localLoading">
                <p>Toggle the loading state locally.</p>
                <template #actions>
                    <ButtonBase
                        size="small"
                        :variant="localLoading ? 'danger' : 'secondary'"
                        :label="localLoading ? 'Stop' : 'Load'"
                        @click="localLoading = !localLoading"
                    />
                </template>
            </CardBase>
        </Case>
    </Section>

    <Section title="Composition" :full-width="true">
        <Case title="Floating chrome: over a card and over the page" layout="columns">
            <div class="chrome-stage" data-testid="floating-chrome">
                <div class="chrome-stage__card">A card. It runs on under the bars.</div>
                <div class="chrome-stage__bar chrome-stage__bar--floating">--general-floating-border, --general-floating-shadow</div>
                <div class="chrome-stage__bar chrome-stage__bar--card">Before 2.10.0: the card's border, no shadow</div>
            </div>
            <p class="chrome-stage__note">
                The floating border. Light: 3.22:1 on the page, 3.08:1 on a card. Dark: 3.68:1 and 3.17:1.
                The card's border: 1.39:1 and 1.33:1 (light), 1.54:1 and 1.33:1 (dark).
            </p>
        </Case>
        <Case title="A line at which content is cut" layout="columns">
            <div class="cut-stage" data-testid="cut-border">
                <div class="cut-stage__row cut-stage__row--cut">A row. Below it: --general-cut-border</div>
                <div class="cut-stage__content"><div class="chrome-stage__card">Content, cut at the line.</div></div>
                <div class="cut-stage__row cut-stage__row--card">A row. Below it: the card's border</div>
                <div class="cut-stage__content"><div class="chrome-stage__card">Content, cut at the line.</div></div>
            </div>
            <p class="chrome-stage__note">--general-cut-border. Light: 3.22:1 on the page. Dark: 3.68:1.</p>
        </Case>
        <Case title="Kind words: a node kind's name as 12 px text" layout="columns">
            <div class="kind-stage" data-testid="kind-words">
                <div class="kind-stage__ground kind-stage__ground--dark-page">
                    <span class="kind-stage__word kind-stage__word--rose-300">END 6.42</span>
                    <span class="kind-stage__word kind-stage__word--rose-before">END 3.24</span>
                </div>
                <div class="kind-stage__ground kind-stage__ground--dark-card">
                    <span class="kind-stage__word kind-stage__word--rose-300">END 5.53</span>
                    <span class="kind-stage__word kind-stage__word--rose-before">END 2.79</span>
                </div>
                <div class="kind-stage__ground kind-stage__ground--dark-hover">
                    <span class="kind-stage__word kind-stage__word--rose-300">END 4.66</span>
                    <span class="kind-stage__word kind-stage__word--rose-before">END 2.35</span>
                </div>
                <div class="kind-stage__ground kind-stage__ground--light-page">
                    <span class="kind-stage__word kind-stage__word--rose-600">END 6.38</span>
                    <span class="kind-stage__word kind-stage__word--gold-700">ENTRY 6.10</span>
                    <span class="kind-stage__word kind-stage__word--gold-before">ENTRY 2.23</span>
                </div>
                <div class="kind-stage__ground kind-stage__ground--light-card">
                    <span class="kind-stage__word kind-stage__word--rose-600">END 6.11</span>
                    <span class="kind-stage__word kind-stage__word--gold-700">ENTRY 5.84</span>
                    <span class="kind-stage__word kind-stage__word--gold-before">ENTRY 2.13</span>
                </div>
                <div class="kind-stage__ground kind-stage__ground--light-hover">
                    <span class="kind-stage__word kind-stage__word--rose-600">END 5.84</span>
                    <span class="kind-stage__word kind-stage__word--gold-700">ENTRY 5.59</span>
                    <span class="kind-stage__word kind-stage__word--gold-before">ENTRY 2.04</span>
                </div>
            </div>
            <p class="chrome-stage__note">
                The grounds are fixed and do not follow the theme switch. Dark rows: the page, a card, a row under the
                pointer, with --color-rose-300 and, after it, the canvas's rose #B56576. Light rows: the same three
                grounds with --color-rose-600 and --color-primary-700 and, last, --color-primary-500. Each word carries
                its measured ratio.
            </p>
        </Case>
    </Section>

    <Section title="Density" :full-width="true">
        <Case title="Compact" layout="columns">
            <div data-density="compact">
                <CardBase title="Compact Card" description="Card rendered at compact density">
                    <p>Content with tighter spacing.</p>
                </CardBase>
            </div>
        </Case>
    </Section>
</template>

<style scoped>
.chrome-stage {
    position: relative;
    height: 11rem;
    padding: 1rem;
    background: var(--general-body-bg);
}

.chrome-stage__card {
    width: 60%;
    height: 9rem;
    padding: 0.75rem;
    border: 1px solid var(--general-card-border);
    border-radius: 0.5rem;
    background: var(--general-card-bg);
    color: var(--general-text-color);
}

.chrome-stage__bar {
    position: absolute;
    left: 30%;
    right: 1rem;
    padding: 0.5rem 0.75rem;
    border-radius: 0.375rem;
    background: var(--general-card-bg);
    color: var(--general-text-color);
    font-size: 0.8125rem;
}

.chrome-stage__bar--floating {
    top: 3rem;
    border: 1px solid var(--general-floating-border);
    box-shadow: var(--general-floating-shadow);
}

.chrome-stage__bar--card {
    top: 7rem;
    border: 1px solid var(--general-card-border);
}

.chrome-stage__note {
    margin: 0.5rem 0 0;
    font-size: 0.8125rem;
    color: var(--general-text-color);
}

.cut-stage {
    background: var(--general-body-bg);
    color: var(--general-text-color);
    font-size: 0.8125rem;
}

.cut-stage__row {
    padding: 0.5rem 1rem;
}

.cut-stage__row--cut {
    border-bottom: 1px solid var(--general-cut-border);
}

.cut-stage__row--card {
    border-bottom: 1px solid var(--general-card-border);
}

.cut-stage__content {
    height: 3rem;
    padding: 0 1rem;
    overflow: hidden;
}

.cut-stage__content .chrome-stage__card {
    margin-top: -1.5rem;
}

/* The playground shows raw palette steps here on purpose: the shades have no token (2.15.0). */
.kind-stage__ground {
    display: flex;
    gap: 1.5rem;
    padding: 0.5rem 1rem;
}

.kind-stage__ground--dark-page { background: var(--color-nord-bg); }
.kind-stage__ground--dark-card { background: var(--color-nord-surface); }
.kind-stage__ground--dark-hover { background: var(--color-nord-hover); }
.kind-stage__ground--light-page { background: var(--color-neutral-50); }
.kind-stage__ground--light-card { background: var(--color-neutral-100); }
.kind-stage__ground--light-hover { background: var(--color-neutral-200); }

.kind-stage__word {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.04em;
}

.kind-stage__word--rose-300 { color: var(--color-rose-300); }
.kind-stage__word--rose-600 { color: var(--color-rose-600); }
.kind-stage__word--gold-700 { color: var(--color-primary-700); }
.kind-stage__word--rose-before { color: #B56576; }
.kind-stage__word--gold-before { color: var(--color-primary-500); }
</style>
