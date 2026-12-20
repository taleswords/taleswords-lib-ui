<script setup lang="ts">
import { ref } from 'vue'
import { DropdownBase, ButtonBase, TextboxBase } from '@lib'
import type { DropdownOption } from '@lib'
import Section from '../components/Section.vue'
import Case from '../components/Case.vue'
import { definePlaygroundPage } from '../composables/usePageContract'

definePlaygroundPage({ sections: ['Variants', 'States', 'Composition', 'Density', 'Accessibility'], isInteractive: true })

const basicValue = ref<string | undefined>(undefined)
const multiValue = ref<string[]>([])
const searchValue = ref<string | undefined>(undefined)
const groupedValue = ref<string | undefined>(undefined)
const iconValue = ref<string | undefined>(undefined)
const customValue = ref<string | undefined>(undefined)
const topValue = ref<string | undefined>(undefined)
const rowValue = ref<string | undefined>(undefined)
const rowText = ref('')
const rowDate = ref('')
const rowCompactValue = ref<string | undefined>(undefined)
const rowCompactText = ref('')
const rowCompactDate = ref('')
const endWideValue = ref<string | undefined>(undefined)
const endNarrowValue = ref<string | undefined>(undefined)
const typedValue = ref<string | undefined>(undefined)

const longOptions: DropdownOption<string>[] = [
    { value: 'one', label: 'A label much wider than its trigger, one' },
    { value: 'two', label: 'A label much wider than its trigger, two' },
    { value: 'three', label: 'A label much wider than its trigger, three' },
]

const basicOptions: DropdownOption<string>[] = [
    { value: 'apple', label: 'Apple' },
    { value: 'banana', label: 'Banana' },
    { value: 'cherry', label: 'Cherry' },
    { value: 'date', label: 'Date' },
    { value: 'elderberry', label: 'Elderberry' },
]

const groupedOptions: DropdownOption<string>[] = [
    { value: 'apple', label: 'Apple', groupId: 'fruits' },
    { value: 'banana', label: 'Banana', groupId: 'fruits' },
    { value: 'cherry', label: 'Cherry', groupId: 'fruits' },
    { value: 'carrot', label: 'Carrot', groupId: 'vegetables' },
    { value: 'broccoli', label: 'Broccoli', groupId: 'vegetables' },
    { value: 'spinach', label: 'Spinach', groupId: 'vegetables' },
]

const iconOptions: DropdownOption<string>[] = [
    { value: 'home', label: 'Home', icon: 'home' },
    { value: 'settings', label: 'Settings', icon: 'settings' },
    { value: 'analytics', label: 'Analytics', icon: 'bar_chart' },
    { value: 'users', label: 'Users', icon: 'group' },
]

const customOptions: DropdownOption<string>[] = [
    { value: 'user-1', label: 'Alice Johnson' },
    { value: 'user-2', label: 'Bob Smith' },
    { value: 'user-3', label: 'Carol White' },
]
</script>

<template>
    <Section title="Variants">
        <Case title="Basic Select" layout="columns">
            <DropdownBase
                v-model="basicValue"
                :options="basicOptions"
                placeholder="Choose a fruit..."
                test-id="dropdown-basic"
            />
        </Case>
        <Case title="Multi-Select with Checkboxes" layout="columns">
            <DropdownBase
                v-model="multiValue"
                :options="basicOptions"
                is-multi-select
                has-checkboxes
                has-apply-button
                has-clear-button
                placeholder="Select fruits..."
            />
        </Case>
        <Case title="Searchable" layout="columns">
            <DropdownBase
                v-model="searchValue"
                :options="basicOptions"
                has-search
                search-placeholder="Type to filter..."
                placeholder="Search fruits..."
            />
        </Case>
        <Case title="Grouped Options" layout="columns">
            <DropdownBase
                v-model="groupedValue"
                :options="groupedOptions"
                has-groups
                placeholder="Choose food..."
            />
        </Case>
        <Case title="Options with Icons" layout="columns">
            <DropdownBase
                v-model="iconValue"
                :options="iconOptions"
                placeholder="Choose a section..."
            />
        </Case>
        <Case title="Placement Top" layout="columns">
            <DropdownBase
                v-model="topValue"
                :options="basicOptions"
                placement="top-start"
                placeholder="Opens upward..."
            />
        </Case>
    </Section>

    <Section title="States">
        <Case title="Disabled" layout="columns">
            <DropdownBase
                :options="basicOptions"
                placeholder="Disabled..."
                is-disabled
            />
        </Case>
        <Case title="Error" layout="columns">
            <DropdownBase
                :options="basicOptions"
                placeholder="Error state..."
                has-error
            />
        </Case>
        <Case title="End-aligned placement" layout="columns">
            <div class="end-aligned">
                <div class="end-aligned__narrow">
                    <DropdownBase
                        v-model="endWideValue"
                        :options="longOptions"
                        placement="bottom-end"
                        placeholder="Wide panel"
                        test-id="dropdown-end-wide"
                    />
                </div>
                <DropdownBase
                    v-model="endNarrowValue"
                    :options="basicOptions"
                    placement="bottom-end"
                    placeholder="A trigger wider than its options"
                    test-id="dropdown-end-narrow"
                />
            </div>
            <p class="danger-item-note">
                placement="bottom-end": the panel's end edge meets the trigger's end edge; near the bottom of the
                window it opens above and keeps that edge.
            </p>
        </Case>
        <Case title="Type, then Enter" layout="columns">
            <DropdownBase
                v-model="typedValue"
                :options="basicOptions"
                has-search
                placeholder="Open, type 'an', press Enter..."
                test-id="dropdown-typed"
            />
        </Case>
        <Case title="The active row" layout="columns">
            <div class="danger-item-panel" data-testid="dropdown-active-row">
                <div class="danger-item-panel__row">A row at rest</div>
                <div class="danger-item-panel__row active-row-demo--hovered">A hovered row: the band alone</div>
                <div class="danger-item-panel__row active-row-demo--active">The active row: the band and the ring</div>
                <div class="danger-item-panel__row active-row-demo--selected">A selected row</div>
                <div class="danger-item-panel__row active-row-demo--selected active-row-demo--ring">A selected row, active</div>
            </div>
            <p class="danger-item-note">
                --dropdown-item-active-ring. Light: 4.40:1 on the panel, 4.03:1 on the band, 4.23:1 on a selected row.
                Dark: 5.03:1, 4.31:1, 3.90:1. The band alone: 1.09:1 (light), 1.17:1 (dark).
            </p>
        </Case>
        <Case title="A red item" layout="columns">
            <div class="danger-item-panel" data-testid="dropdown-danger-item">
                <div class="danger-item-panel__row">Rename</div>
                <div class="danger-item-panel__row danger-item-panel__row--danger">Delete project</div>
                <div class="danger-item-panel__row danger-item-panel__row--danger danger-item-panel__row--highlighted">
                    Delete project
                </div>
            </div>
            <p class="danger-item-note">
                --dropdown-item-danger-color on the panel, and --dropdown-item-danger-color-hover on a highlighted row.
                Light: 4.77:1, 5.77:1 highlighted. Dark: 4.68:1, 7.55:1 highlighted.
            </p>
        </Case>
    </Section>

    <Section title="Composition">
        <Case title="In one row with textboxes: one height" layout="columns">
            <div data-testid="control-row" style="display: flex; gap: 0.75rem; align-items: flex-start;">
                <DropdownBase v-model="rowValue" :options="basicOptions" placeholder="Verdict" />
                <TextboxBase v-model="rowText" placeholder="Text" />
                <TextboxBase v-model="rowDate" type="date" />
            </div>
        </Case>
        <Case title="The same row, compact" layout="columns">
            <div data-density="compact" data-testid="control-row-compact" style="display: flex; gap: 0.75rem; align-items: flex-start;">
                <DropdownBase v-model="rowCompactValue" :options="basicOptions" placeholder="Verdict" />
                <TextboxBase v-model="rowCompactText" placeholder="Text" />
                <TextboxBase v-model="rowCompactDate" type="date" />
            </div>
        </Case>
        <Case title="Custom Trigger and Option Slots" layout="columns">
            <DropdownBase
                v-model="customValue"
                :options="customOptions"
                placeholder="Select user..."
                test-id="dropdown-custom"
            >
                <template #trigger="{ selectedLabel, isOpen, toggle }">
                    <ButtonBase
                        :variant="isOpen ? 'primary' : 'secondary'"
                        :label="selectedLabel || 'Pick a user'"
                        icon="person"
                        @click="toggle"
                    />
                </template>
                <template #option="{ option, isSelected }">
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <span style="width: 1.5rem; height: 1.5rem; border-radius: 50%; background: var(--button-primary-bg); color: var(--button-primary-text); display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 600;">{{ option.label.charAt(0) }}</span>
                        <span :style="{ fontWeight: isSelected ? '700' : '400' }">{{ option.label }}</span>
                    </div>
                </template>
            </DropdownBase>
        </Case>
    </Section>

    <Section title="Density">
        <Case title="Compact" layout="columns">
            <div data-density="compact">
                <DropdownBase
                    :options="basicOptions"
                    placeholder="Compact dropdown..."
                />
            </div>
        </Case>
    </Section>

    <Section title="Accessibility">
        <Case title="Keyboard Navigation" layout="columns">
            <p>Tab to focus trigger, Enter/Space to open. Arrow keys navigate options. Enter selects. Escape closes. Multi-select uses checkboxes for screen reader clarity.</p>
        </Case>
    </Section>
</template>

<style scoped>
.danger-item-panel {
    max-width: 20rem;
    padding: 0.25em 0;
    border: 1px solid var(--dropdown-border);
    border-radius: var(--button-border-radius);
    background: var(--dropdown-bg);
    box-shadow: var(--dropdown-shadow);
    font-family: var(--dropdown-font);
    font-size: var(--dropdown-size);
    color: var(--dropdown-item-color);
}

.danger-item-panel__row {
    padding: 0.5em 0.75em;
}

.danger-item-panel__row--danger {
    color: var(--dropdown-item-danger-color);
}

.danger-item-panel__row--highlighted {
    background: var(--dropdown-item-hover-bg);
    color: var(--dropdown-item-danger-color-hover);
}

.end-aligned {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.75rem;
    max-width: 28rem;
}

.end-aligned__narrow {
    width: 9rem;
}

.active-row-demo--hovered {
    background: var(--dropdown-item-hover-bg);
}

.active-row-demo--active {
    background: var(--dropdown-item-hover-bg);
    outline: 2px solid var(--dropdown-item-active-ring);
    outline-offset: -2px;
}

.active-row-demo--selected {
    font-weight: 600;
    background: var(--dropdown-item-bg-selected);
    color: var(--dropdown-item-text-selected);
}

.active-row-demo--ring {
    outline: 2px solid var(--dropdown-item-active-ring);
    outline-offset: -2px;
}

.danger-item-note {
    margin: 0.5rem 0 0;
    font-size: 0.8125rem;
    color: var(--general-text-color);
}
</style>
