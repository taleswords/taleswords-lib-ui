<script setup lang="ts">
import type { ToastVariant } from '../../utils/useToast'

// ── Types ──────────────────────────────────────────

export interface ToastBaseProps {
    id: number
    variant?: ToastVariant
    message: string
    isDismissible?: boolean
    testId?: string
}

// ── Props / Emits ──────────────────────────────────

withDefaults(defineProps<ToastBaseProps>(), {
    variant: 'info',
    isDismissible: true,
    testId: 'toast-base',
})

const emit = defineEmits<{
    dismiss: [id: number]
}>()
</script>

<template>
    <div
        class="toast"
        :class="[`toast--${variant}`]"
        role="alert"
        :data-testid="testId"
    >
        <span class="toast__message">{{ message }}</span>
        <button
            v-if="isDismissible"
            class="toast__dismiss"
            type="button"
            aria-label="Dismiss notification"
            @click="emit('dismiss', id)"
        >
            <span class="material-symbols-rounded" aria-hidden="true">close</span>
        </button>
    </div>
</template>

<style scoped>
.toast {
    display: flex;
    align-items: flex-start;
    gap: var(--space-md);
    /* The boundary is a 1px border on all four sides (2.16.0); the variant's 4px line is drawn inside it,
       1px of border width plus a 3px inset shadow. The paddings give the border's 1px back, so the box and
       the place of the words are what they were. */
    padding: calc(var(--space-md) - 1px) calc(var(--space-lg) - 1px) calc(var(--space-md) - 1px) calc(var(--space-lg) + 3px);
    border-radius: var(--button-border-radius);
    border: 1px solid var(--toast-border);
    box-shadow: inset 3px 0 0 0 var(--toast-line), var(--toast-shadow);
    min-width: var(--toast-min-width);
    max-width: var(--toast-max-width);
    font-family: var(--toast-font);
    font-size: var(--toast-size);
}

.toast--info {
    background: var(--alert-info-bg);
    --toast-line: var(--alert-info-border);
    color: var(--alert-info-text);
}

.toast--success {
    background: var(--alert-success-bg);
    --toast-line: var(--alert-success-border);
    color: var(--alert-success-text);
}

.toast--warning {
    background: var(--alert-warning-bg);
    --toast-line: var(--alert-warning-border);
    color: var(--alert-warning-text);
}

.toast--error {
    background: var(--alert-error-bg);
    --toast-line: var(--alert-error-border);
    color: var(--alert-error-text);
}

.toast__message {
    flex: 1;
    line-height: 1.4;
    overflow-wrap: anywhere;
}

.toast__dismiss {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: calc(0.125rem * var(--density-scale));
    color: inherit;
    opacity: 0.7;
    background: none;
    border: none;
    cursor: pointer;
    border-radius: var(--radius-xs);
    transition: opacity 0.2s;
}

.toast__dismiss:hover {
    opacity: 1;
}
</style>
