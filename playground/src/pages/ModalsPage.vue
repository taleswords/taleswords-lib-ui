<script setup lang="ts">
import { ref } from 'vue'
import { ModalBase, ButtonBase, TextboxBase, TooltipBase } from '@lib'
import Section from '../components/Section.vue'
import Case from '../components/Case.vue'
import { definePlaygroundPage } from '../composables/usePageContract'

definePlaygroundPage({ sections: ['Variants', 'Sizes', 'States', 'Composition', 'Density', 'Accessibility'], isInteractive: true })

const showBasic = ref(false)
const showSmall = ref(false)
const showLarge = ref(false)
const showFull = ref(false)
const showBeforeClose = ref(false)
const showNested = ref(false)
const showNestedInner = ref(false)
const showCustomSlots = ref(false)
const showMountedOpen = ref(false)
const formName = ref('')
const formNote = ref('')

async function confirmClose(): Promise<boolean> {
    return window.confirm('Are you sure you want to close?')
}
</script>

<template>
    <Section title="Variants">
        <Case title="Basic Modal" layout="row">
            <ButtonBase
                variant="primary"
                icon="open_in_new"
                label="Open Basic Modal"
                data-testid="open-basic-modal"
                @click="showBasic = true"
            />
            <ModalBase v-model="showBasic" title="Basic Modal">
                <p>This is a basic modal with default settings.</p>
                <template #footer="{ close }">
                    <ButtonBase variant="secondary" label="Cancel" @click="close" />
                    <ButtonBase variant="primary" label="Confirm" @click="close" />
                </template>
            </ModalBase>
        </Case>
    </Section>

    <Section title="Sizes">
        <Case title="Small, Large, Fullscreen" layout="row">
            <ButtonBase variant="secondary" icon="crop_square" label="Small" @click="showSmall = true" />
            <ButtonBase variant="secondary" icon="aspect_ratio" label="Large" @click="showLarge = true" />
            <ButtonBase variant="secondary" icon="fullscreen" label="Fullscreen" @click="showFull = true" />

            <ModalBase v-model="showSmall" size="small" title="Small Modal">
                <p>This is a small modal.</p>
                <template #footer="{ close }">
                    <ButtonBase variant="secondary" label="Close" @click="close" />
                </template>
            </ModalBase>
            <ModalBase v-model="showLarge" size="large" title="Large Modal">
                <p>This is a large modal with more space for content.</p>
                <template #footer="{ close }">
                    <ButtonBase variant="secondary" label="Cancel" @click="close" />
                    <ButtonBase variant="primary" label="Save" @click="close" />
                </template>
            </ModalBase>
            <ModalBase v-model="showFull" size="full" title="Fullscreen Modal">
                <p>This modal takes the full screen.</p>
                <template #footer="{ close }">
                    <ButtonBase variant="secondary" label="Close" @click="close" />
                </template>
            </ModalBase>
        </Case>
    </Section>

    <Section title="States">
        <Case title="Before Close (Confirm Dialog)" layout="row">
            <ButtonBase
                variant="danger"
                icon="warning"
                label="Open with Confirm"
                data-testid="open-confirm-modal"
                @click="showBeforeClose = true"
            />
            <ModalBase
                v-model="showBeforeClose"
                title="Unsaved Changes"
                :before-close="confirmClose"
            >
                <p>Try closing this modal — you'll get a confirm dialog.</p>
                <template #footer="{ close }">
                    <ButtonBase variant="secondary" label="Discard" @click="close" />
                    <ButtonBase variant="primary" label="Save Changes" @click="close" />
                </template>
            </ModalBase>
        </Case>
    </Section>

    <Section title="Composition">
        <Case title="Nested Modals" layout="row">
            <ButtonBase
                variant="primary"
                icon="layers"
                label="Open Outer Modal"
                data-testid="open-nested-modal"
                @click="showNested = true"
            />
            <ModalBase v-model="showNested" title="Outer Modal">
                <p>This is the outer modal.</p>
                <ButtonBase
                    variant="secondary"
                    label="Open Inner Modal"
                    @click="showNestedInner = true"
                />
                <ModalBase v-model="showNestedInner" size="small" title="Inner Modal">
                    <p>This is a nested modal inside the outer one.</p>
                    <template #footer="{ close }">
                        <ButtonBase variant="secondary" label="Close" @click="close" />
                    </template>
                </ModalBase>
                <template #footer="{ close }">
                    <ButtonBase variant="secondary" label="Cancel" @click="close" />
                    <ButtonBase variant="primary" label="Done" @click="close" />
                </template>
            </ModalBase>
        </Case>
        <Case title="Custom Header and Footer Slots" layout="row">
            <ButtonBase
                variant="secondary"
                icon="tune"
                label="Custom Header & Footer"
                @click="showCustomSlots = true"
            />
            <ModalBase v-model="showCustomSlots">
                <template #header="{ close }">
                    <div style="display: flex; align-items: center; justify-content: space-between; padding: 1rem; border-bottom: 1px solid var(--general-card-border);">
                        <h3 style="margin: 0; font-size: 1.125rem;">Custom Header</h3>
                        <ButtonBase variant="ghost" icon="close" @click="close" />
                    </div>
                </template>
                <p>Modal with custom header and footer slots.</p>
                <template #footer="{ close }">
                    <div style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
                        <span style="font-size: 0.8125rem; color: var(--form-field-description-color);">Step 1 of 3</span>
                        <ButtonBase variant="primary" label="Next" @click="close" />
                    </div>
                </template>
            </ModalBase>
        </Case>
    </Section>

    <Section title="Density">
        <Case title="Compact Trigger" layout="row">
            <div data-density="compact" style="display: flex; gap: 0.75rem;">
                <ButtonBase variant="primary" label="Compact Primary" />
                <ButtonBase variant="secondary" label="Compact Secondary" />
            </div>
        </Case>
    </Section>

    <Section title="Accessibility">
        <Case title="Focus Trap" layout="columns">
            <p>Tab and Shift+Tab stay inside an open modal and wrap at its ends. Escape closes it. Focus returns to the element that had it before the modal opened. The page behind does not scroll while any modal is open.</p>
        </Case>
        <Case title="A form in a modal mounted already open" layout="row">
            <TooltipBase content="Opens a form" :open-delay-ms="0" placement="top">
                <ButtonBase
                    variant="secondary"
                    icon="edit_note"
                    label="Open the mounted-open form"
                    data-testid="open-mounted-modal"
                    @click="showMountedOpen = true"
                />
            </TooltipBase>
            <!-- Mounted with model-value true, as a consumer's v-if dialog is: set up like a modal opened later. -->
            <ModalBase
                v-if="showMountedOpen"
                :model-value="true"
                title="Mounted open"
                test-id="modal-mounted-open"
                @update:model-value="showMountedOpen = false"
            >
                <TextboxBase v-model="formName" placeholder="Name" aria-label="Name" />
                <TextboxBase v-model="formNote" placeholder="Note" aria-label="Note" />
                <template #footer="{ close }">
                    <ButtonBase variant="secondary" label="Cancel" @click="close" />
                    <ButtonBase variant="primary" label="Save" @click="close" />
                </template>
            </ModalBase>
        </Case>
    </Section>
</template>
