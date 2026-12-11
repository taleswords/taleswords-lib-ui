<script setup lang="ts">
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { acquireScrollLock, releaseScrollLock } from './scrollLock'
import ModalHeader from './components/Header.vue'
import ModalBody from './components/Body.vue'
import ModalFooter from './components/Footer.vue'

// ── Types ──────────────────────────────────────────

export interface ModalBaseProps {
    modelValue: boolean
    size?: 'small' | 'medium' | 'large' | 'full'
    title?: string
    hasCloseButton?: boolean
    closeOnOverlay?: boolean
    closeOnEscape?: boolean
    beforeClose?: () => boolean | Promise<boolean>
    testId?: string
}

// ── Slots ──────────────────────────────────────────

defineSlots<{
    header?: (slotProps: { title: string; close: () => void }) => unknown
    default?: () => unknown
    footer?: (slotProps: { close: () => void }) => unknown
}>()

// ── Props / Emits ──────────────────────────────────

const props = withDefaults(defineProps<ModalBaseProps>(), {
    size: 'medium',
    hasCloseButton: true,
    closeOnOverlay: true,
    closeOnEscape: true,
    testId: 'modal-base',
})

const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    open: []
    close: []
}>()

// ── Refs ───────────────────────────────────────────

const modalRef = ref<HTMLElement | null>(null)
let previouslyFocusedElement: HTMLElement | null = null

// ── Scroll lock (one count for every modal) ────────

let holdsScrollLock = false

function lockScroll(): void {
    if (holdsScrollLock) return
    holdsScrollLock = true
    acquireScrollLock()
}

function unlockScroll(): void {
    if (!holdsScrollLock) return
    holdsScrollLock = false
    releaseScrollLock()
}

// ── Computed class ─────────────────────────────────

function getSizeClass(): string {
    return `modal--${props.size}`
}

// ── Close logic ────────────────────────────────────

async function requestClose(): Promise<void> {
    if (props.beforeClose) {
        const result = await props.beforeClose()
        if (result === false) return
    }
    emit('update:modelValue', false)
}

function handleOverlayClick(): void {
    if (props.closeOnOverlay) {
        requestClose()
    }
}

// ── Focus: Tab stays inside the dialog ─────────────

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex], [contenteditable]'

function isTabStop(el: HTMLElement): boolean {
    if (el.tabIndex < 0) return false
    if (el.matches(':disabled')) return false
    if (el.getAttribute('contenteditable') === 'false') return false
    if (el.closest('[inert]')) return false
    if (el instanceof HTMLInputElement && el.type === 'hidden') return false
    // Not rendered (display: none on it or an ancestor) or hidden.
    if (el.hidden || el.closest('[hidden]')) return false
    const style = window.getComputedStyle(el)
    return style.display !== 'none' && style.visibility !== 'hidden'
}

function tabStops(): HTMLElement[] {
    const dialog = modalRef.value
    if (!dialog) return []
    return Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(isTabStop)
}

// Heard on window, after every listener on the dialog and on document has run: a consumer that
// handles Tab itself (a dialog that routes Tab into a popup panel it owns, rendered outside the
// dialog) prevents the default, and this trap then leaves the key alone.
function handleTab(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || event.defaultPrevented) return
    const dialog = modalRef.value
    if (!dialog) return
    // Only a Tab pressed inside this dialog is this dialog's.
    if (!dialog.contains(document.activeElement)) return
    const stops = tabStops()
    if (stops.length === 0) {
        event.preventDefault()
        dialog.focus()
        return
    }
    const first = stops[0]
    const last = stops[stops.length - 1]
    const active = document.activeElement
    if (event.shiftKey) {
        if (active === first || active === dialog) {
            event.preventDefault()
            last.focus()
        }
    } else if (active === last || active === dialog) {
        event.preventDefault()
        first.focus()
    }
}

function handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && props.closeOnEscape) {
        event.stopPropagation()
        requestClose()
    }
}

// ── Opening and closing, however they come about ───

// `rememberOpener`: a modal opened through modelValue gives focus back to the element that had it,
// as it always has. A modal mounted already open does not: its consumer owns where focus goes after
// it is gone (returning it to the opener is a later release's, with the tooltip's focus rule).
function onOpened(rememberOpener: boolean): void {
    window.addEventListener('keydown', handleTab)
    previouslyFocusedElement = rememberOpener && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    lockScroll()
    emit('open')
    nextTick(() => {
        const dialog = modalRef.value
        // A consumer that has already focused a field of its own keeps it.
        if (dialog && !dialog.contains(document.activeElement)) {
            dialog.focus()
        }
    })
}

function returnFocus(): void {
    const target = previouslyFocusedElement
    previouslyFocusedElement = null
    if (target && target.isConnected) {
        nextTick(() => {
            if (target.isConnected) target.focus()
        })
    }
}

function release(): void {
    window.removeEventListener('keydown', handleTab)
    unlockScroll()
}

// ── Watch modelValue ───────────────────────────────

watch(
    () => props.modelValue,
    (isOpen) => {
        if (isOpen) {
            onOpened(true)
        } else {
            release()
            emit('close')
            returnFocus()
        }
    },
)

// A modal mounted already open is set up like one opened later.
onMounted(() => {
    if (props.modelValue) onOpened(false)
})

// ── Cleanup on unmount ─────────────────────────────

onBeforeUnmount(() => {
    if (props.modelValue) release()
})

// ── Expose ─────────────────────────────────────────

defineExpose({ close: requestClose })
</script>

<template>
    <Teleport to="body">
        <Transition name="modal">
            <div
                v-if="modelValue"
                class="modal-overlay"
                @click.self="handleOverlayClick"
                @keydown="handleKeydown"
            >
                <div
                    class="modal"
                    :class="getSizeClass()"
                    ref="modalRef"
                    tabindex="-1"
                    role="dialog"
                    aria-modal="true"
                    :aria-label="title"
                    :data-testid="testId"
                >
                    <slot name="header" :title="title ?? ''" :close="requestClose">
                        <ModalHeader
                            v-if="title"
                            :title="title"
                            :has-close-button="hasCloseButton"
                            @close="requestClose"
                        />
                    </slot>

                    <ModalBody>
                        <slot />
                    </ModalBody>

                    <ModalFooter v-if="$slots.footer">
                        <slot name="footer" :close="requestClose" />
                    </ModalFooter>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--modal-overlay-bg);
}

.modal {
    background: var(--general-card-bg);
    border-radius: var(--button-border-radius);
    box-shadow: var(--modal-shadow);
    display: flex;
    flex-direction: column;
    max-height: 90vh;
    outline: none;
}

.modal--small {
    width: 400px;
    max-width: 90vw;
}

.modal--medium {
    width: 600px;
    max-width: 90vw;
}

.modal--large {
    width: 800px;
    max-width: 90vw;
}

.modal--full {
    width: 95vw;
    height: 95vh;
}

/* Transition */
.modal-enter-active,
.modal-leave-active {
    transition: opacity 0.2s ease, transform 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
    opacity: 0;
    transform: scale(0.95);
}
</style>
