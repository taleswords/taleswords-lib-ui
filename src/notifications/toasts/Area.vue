<script setup lang="ts">
import { useToast } from '../../utils/useToast'
import ToastBase from './Base.vue'

export interface ToastAreaProps {
    testId?: string
}

withDefaults(defineProps<ToastAreaProps>(), {
    testId: 'toast-area',
})

const { toasts, removeToast, pauseTimer, resumeTimer } = useToast()
</script>

<template>
    <Teleport to="body">
        <div
            class="toast-area"
            aria-live="polite"
            :data-testid="testId"
        >
            <TransitionGroup name="toast">
                <ToastBase
                    v-for="toast in toasts"
                    :key="toast.id"
                    :id="toast.id"
                    :variant="toast.variant"
                    :message="toast.message"
                    :is-dismissible="toast.isDismissible"
                    @dismiss="removeToast"
                    @mouseenter="pauseTimer(toast.id)"
                    @mouseleave="resumeTimer(toast.id)"
                />
            </TransitionGroup>
        </div>
    </Teleport>
</template>

<style scoped>
.toast-area {
    position: fixed;
    top: var(--toast-area-top);
    right: var(--toast-area-right);
    bottom: var(--toast-area-bottom);
    left: var(--toast-area-left);
    max-width: calc(100vw - 2rem);
    z-index: 200;
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
    pointer-events: none;
}

/* The least width of the stack, held by the area and not by each toast, so that a toast can
   narrow to the room the page leaves: the strut is as wide as --toast-min-width and never wider
   than the area. It takes no height (its negative margin cancels the gap after it). */
.toast-area::before {
    content: '';
    flex: none;
    width: var(--toast-min-width);
    max-width: 100%;
    height: 0;
    margin-bottom: calc(-1 * var(--space-sm));
}

.toast-area > :deep(.toast) {
    min-width: 0;
}

.toast-area > :deep(*) {
    pointer-events: auto;
}

.toast-enter-active,
.toast-leave-active {
    transition: all 0.3s ease;
}

.toast-enter-from {
    opacity: 0;
    transform: translateX(100%);
}

.toast-leave-to {
    opacity: 0;
    transform: translateX(100%);
}

.toast-move {
    transition: transform 0.3s ease;
}
</style>
