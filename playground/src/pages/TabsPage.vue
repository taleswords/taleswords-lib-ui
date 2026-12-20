<script setup lang="ts">
import { ref, computed } from 'vue'
import { TabsBase, ButtonBase } from '@lib'
import type { TabItem } from '@lib'
import Section from '../components/Section.vue'
import Case from '../components/Case.vue'
import { definePlaygroundPage } from '../composables/usePageContract'

definePlaygroundPage({ sections: ['Variants', 'States', 'Composition', 'Density', 'Accessibility'], isInteractive: true })

const activeTab = ref('overview')
const controlledTab = ref('tab-a')

const basicTabs: TabItem[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'details', label: 'Details' },
    { id: 'settings', label: 'Settings' },
]

const iconTabs: TabItem[] = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'profile', label: 'Profile', icon: 'person' },
    { id: 'messages', label: 'Messages', icon: 'chat' },
]

const disabledTabs: TabItem[] = [
    { id: 'active-1', label: 'Active Tab' },
    { id: 'disabled-1', label: 'Disabled Tab', isDisabled: true },
    { id: 'active-2', label: 'Another Tab' },
]

const controlledTabs: TabItem[] = [
    { id: 'tab-a', label: 'Tab A' },
    { id: 'tab-b', label: 'Tab B' },
    { id: 'tab-c', label: 'Tab C' },
]

const adminTabs: TabItem[] = [
    { id: 'rulings', label: 'Rulings' },
    { id: 'verdicts', label: 'Story check verdicts' },
    { id: 'accounts', label: 'Accounts' },
    { id: 'frozen', label: 'Frozen accounts' },
    { id: 'log', label: 'Log' },
]
const overflowTab375 = ref('rulings')
const overflowTab320 = ref('rulings')
const overflowTabLast = ref('log')
const fitsTab = ref('overview')

const iconActiveTab = ref('home')
const iconSecondTab = ref('profile')
const relabelTab = ref('player')
const isLongLabel = ref(false)
const relabelTabs = computed<TabItem[]>(() => [
    { id: 'inspector', label: 'Inspector' },
    { id: 'player', label: isLongLabel.value ? 'Player, with a much longer label' : 'Player' },
])
const disabledActiveTab = ref('active-1')
</script>

<template>
    <Section title="Variants" :full-width="true">
        <Case title="Basic Tabs" layout="columns">
            <TabsBase v-model="activeTab" :tabs="basicTabs">
                <template #default="{ activeTab: current }">
                    <div style="padding: 1rem 0;">
                        <p v-if="current === 'overview'">Overview content goes here.</p>
                        <p v-else-if="current === 'details'">Details content with more information.</p>
                        <p v-else>Settings panel for configuration.</p>
                    </div>
                </template>
            </TabsBase>
        </Case>
        <Case title="Tabs with Icons" layout="columns">
            <TabsBase v-model="iconActiveTab" :tabs="iconTabs">
                <template #default="{ activeTab: current }">
                    <div style="padding: 1rem 0;">
                        <p>Currently viewing: {{ current }}</p>
                    </div>
                </template>
            </TabsBase>
        </Case>
    </Section>

    <Section title="States" :full-width="true">
        <Case title="Disabled Tab" layout="columns">
            <TabsBase v-model="disabledActiveTab" :tabs="disabledTabs">
                <template #default="{ activeTab: current }">
                    <div style="padding: 1rem 0;">
                        <p>Active: {{ current }}</p>
                    </div>
                </template>
            </TabsBase>
        </Case>
        <Case title="Controlled Externally" layout="columns">
            <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
                <ButtonBase
                    v-for="tab in controlledTabs"
                    :key="tab.id"
                    :variant="controlledTab === tab.id ? 'primary' : 'secondary'"
                    size="small"
                    :label="'Go to ' + tab.label"
                    @click="controlledTab = tab.id"
                />
            </div>
            <TabsBase v-model="controlledTab" :tabs="controlledTabs">
                <template #default="{ activeTab: current }">
                    <div style="padding: 1rem 0;">
                        <p>Content of {{ current }}. Use the buttons above to switch tabs externally.</p>
                    </div>
                </template>
            </TabsBase>
        </Case>
    </Section>

    <Section title="Composition" :full-width="true">
        <Case title="A row wider than its column scrolls (343px column, a 375px screen)" layout="columns">
            <div data-testid="tabs-overflow-375" style="width: 343px;">
                <TabsBase v-model="overflowTab375" :tabs="adminTabs">
                    <template #default="{ activeTab: current }">
                        <p>Active: {{ current }}</p>
                    </template>
                </TabsBase>
            </div>
        </Case>
        <Case title="288px column (a 320px screen)" layout="columns">
            <div data-testid="tabs-overflow-320" style="width: 288px;">
                <TabsBase v-model="overflowTab320" :tabs="adminTabs">
                    <template #default="{ activeTab: current }">
                        <p>Active: {{ current }}</p>
                    </template>
                </TabsBase>
            </div>
        </Case>
        <Case title="Opened on the last tab" layout="columns">
            <div data-testid="tabs-overflow-last" style="width: 288px;">
                <TabsBase v-model="overflowTabLast" :tabs="adminTabs">
                    <template #default="{ activeTab: current }">
                        <p>Active: {{ current }}</p>
                    </template>
                </TabsBase>
            </div>
        </Case>
        <Case title="A row that fits shows no edge" layout="columns">
            <div data-testid="tabs-fits" style="width: 600px;">
                <TabsBase v-model="fitsTab" :tabs="basicTabs">
                    <template #default="{ activeTab: current }">
                        <p>Active: {{ current }}</p>
                    </template>
                </TabsBase>
            </div>
        </Case>
        <Case title="The underline follows its tab: icons, the second tab active at mount" layout="columns">
            <div data-testid="tabs-icon-second" style="width: 600px;">
                <TabsBase v-model="iconSecondTab" :tabs="iconTabs">
                    <template #default="{ activeTab: current }">
                        <p>Active: {{ current }}. The underline lies under its tab also when the icon font arrives late.</p>
                    </template>
                </TabsBase>
            </div>
        </Case>
        <Case title="The underline follows its tab: a label changed in place" layout="columns">
            <div data-testid="tabs-relabel" style="width: 600px;">
                <TabsBase v-model="relabelTab" :tabs="relabelTabs">
                    <template #default="{ activeTab: current }">
                        <p>Active: {{ current }}</p>
                    </template>
                </TabsBase>
                <ButtonBase
                    variant="secondary"
                    size="small"
                    :label="isLongLabel ? 'Shorten the label' : 'Lengthen the label'"
                    data-testid="tabs-relabel-toggle"
                    @click="isLongLabel = !isLongLabel"
                />
            </div>
        </Case>
    </Section>

    <Section title="Density" :full-width="true">
        <Case title="Compact" layout="columns">
            <div data-density="compact">
                <TabsBase v-model="activeTab" :tabs="basicTabs">
                    <template #default="{ activeTab: current }">
                        <div style="padding: 1rem 0;">
                            <p>Compact tab content: {{ current }}</p>
                        </div>
                    </template>
                </TabsBase>
            </div>
        </Case>
    </Section>

    <Section title="Accessibility">
        <Case title="Keyboard Navigation" layout="columns">
            <p>Arrow keys navigate between tabs. Tab moves focus into the active panel. Disabled tabs are skipped. ARIA roles tablist, tab, and tabpanel are applied automatically.</p>
        </Case>
    </Section>
</template>
