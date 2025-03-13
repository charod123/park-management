<script setup>
import { useToast } from 'primevue/usetoast';
import { defineAsyncComponent, onBeforeMount, onMounted, ref, watch } from 'vue';
import { manageData, PageUseStore } from '../../store';
import LeftBar from './LeftBar/index.vue';
import RightBar from './RightBar/index.vue';
import { useLayout } from '../../layout/composables/layout';

const indexPage = ref(0);
const toast = useToast();
const store = manageData();
const storePage = PageUseStore();
onBeforeMount(() => {
    store.mockToast = ({ detail, severity, life }) => {
        return toast.add({ severity: severity, detail: detail, life: life });
    };
});
onMounted(() => {
    tabDemo({ index: indexPage.value });
});
watch(
    () => storePage.tab,
    (val) => {
        addPageToState(val);
    }
);
const switchTab = (title, content, key, page) => {
    if (key == null) {
        return;
    }
    if (page == 'report') {
        storePage.tab = { title: title, content: content, key: key };
    }
};
const addPageToState = (newVal) => {
    const findPage = storePage.tabLists.findPageCurrent(newVal.key);
    if (!newVal.key || findPage >= 0) {
        indexPage.value = findPage;
        return;
    }
    storePage.tabLists.data.push(newVal);
    indexPage.value = storePage.tabLists.findLastIndex();
};

const tabDemo = (e) => {
    const page = pages.value[e.index];
    switchTab(page.title, page.content, page.key, 'report');
};

const pages = ref([
    {
        title: 'ตั้งค่าทั่วไป', //รายงานแจ้งเตือน
        key: 'config',
        content: defineAsyncComponent(() => import('../config.vue'))
    },
    {
        title: 'ตั้งค่า Preset', //รายงานแจ้งเตือน
        key: 'preset',
        content: defineAsyncComponent(() => import('../preset.vue'))
    }
]);

defineProps({
    simple: {
        type: Boolean,
        default: false
    }
});
const { layoutConfig } = useLayout();

onMounted(async () => {
    layoutConfig.scale.value = 12;
    applyScale();
    if (!store.zones.data.length) {
        await store.zones.getAll();
    }
    if (!store.sites.data.length) {
        await store.sites.getAll();
    }
    if (!store.cameras.data.length) {
        await store.cameras.getAll();
    }
    if (!store.presets.data.length) {
        await store.presets.getAll();
    }
});

const applyScale = () => {
    document.documentElement.style.fontSize = layoutConfig.scale.value + 'px';
    store.scale = layoutConfig.scale.value;
    localStorage.setItem('scale', layoutConfig.scale.value.toString());
};
</script>

<template>
    <div class="h-full flex justify-content-center p-0 pt-1 overflow-hidden">
        <div class="h-full p-0 m-0 overflow-hidden w-30rem" v-auto-animate style="min-height: calc(100vh - 1rem); max-height: calc(100vh - 1rem)">
            <!-- <app-sidebar /> -->
            <LeftBar></LeftBar>
        </div>
        <div class="card flex w-full h-full p-0 m-0 overflow-hidden flex-grow-1" style="min-height: calc(100vh - 1rem); max-height: calc(100vh - 1rem)">
            <TabView :scrollable="true" v-model:activeIndex="indexPage" class="max-w-full w-full h-full overflow-hidden p-0" @tab-change="tabDemo">
                <TabPanel v-for="tabList in pages" :key="tabList.title">
                    <template #header>
                        <div class="flex align-items-center justify-content-between px-1">
                            <div class="text-sm p-0 m-0 w-12rem white-space-nowrap overflow-hidden text-overflow-ellipsis">
                                {{ tabList.title }}
                            </div>
                            <!-- 
                            <Button class="btn-bg-white border-circle border-none w-2rem flex justify-content-center" @click="removeTabList(tabList)" style="background-color: gray">
                                <i class="pi pi-times"></i>
                            </Button> -->
                        </div>
                    </template>
                    <template #default>
                        <div class="w-full h-full overflow-hidden p-3">
                            <Transition name="slide-fade-detail">
                                <KeepAlive>
                                    <component :is="tabList.content" />
                                </KeepAlive>
                            </Transition>
                        </div>
                    </template>
                </TabPanel>
            </TabView>
        </div>
        <div class="h-full p-0 m-0 overflow-auto w-25rem" v-auto-animate style="min-height: calc(100vh - 1rem); max-height: calc(100vh - 1rem)">
            <!-- <app-sidebar /> -->
            <RightBar></RightBar>
        </div>
    </div>
</template>

<style></style>
