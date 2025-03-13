<script setup>
import { computed, onBeforeMount, onMounted, ref, watch } from 'vue';
import { useToast } from 'primevue/usetoast';
import { manageData } from '../../../store/manageData';
import { useConfirm } from 'primevue/useconfirm';
const speed = ref(40);
const store = manageData();
const zoom = ref(40);
const op = ref();
const confirm = useConfirm();
const loadingUpdateImage = ref(false);
const loadingTable = ref(false);
const dataListPreset = ref([]);
const toast = useToast();
const searchCamera = ref('');
const statusControlPTZ = ref({
    data: false,
    setLoad() {
        this.data = true;
    },
    setUnLoad() {
        this.data = false;
    }
});
onBeforeMount(() => {
    store.mockToast = ({ detail, severity, life }) => {
        return toast.add({ severity: severity, detail: detail, life: life });
    };
});
onMounted(async () => {
    const listGet = [];
    if (!store.listPtz.data.length) {
        listGet.push(store.listPtz.getAll());
    }
    // if (!store.presets.data.length) {
    //     listGet.push(store.presets.getAll('false'));
    // }
    await Promise.all(listGet);
});
const toggle = (event) => {
    op.value.toggle(event);
};
const labelButton = (item) => {
    return item.camera_sec_name;
};

const listCamera = computed(() => {
    const data = Object.groupBy(store.listPtz.data, ({ camera_main_name }) => camera_main_name);
    const listCamera = Object.keys(data);
    const result = [];
    if (listCamera.length) {
        for (let i = 0; i < listCamera.length; i++) {
            const key = listCamera[i];
            result.push({ camera_main_name: key, listCameraSec: data[key] });
        }
    }
    if (searchCamera.value) {
        return result.filter((x) => x.camera_main_name.toLocaleUpperCase().includes(searchCamera.value.toLocaleUpperCase()));
    }
    return result;
});

function getLastSpeedAndLastZoom() {
    const lastzoom = localStorage.getItem('lastzoom');
    const lastspeed = localStorage.getItem('lastspeed');
    if (lastzoom) {
        zoom.value = Number(lastzoom);
    }
    if (lastspeed) {
        speed.value = Number(lastspeed);
    }
}
onMounted(() => {
    getLastSpeedAndLastZoom();
});
watch(
    () => zoom.value,
    (newVal) => {
        localStorage.setItem('lastzoom', newVal.toString());
    }
);
watch(
    () => speed.value,
    (newVal) => {
        localStorage.setItem('lastspeed', newVal.toString());
    }
);

async function getNewListPreset(body) {
    loadingTable.value = true;
    const getListPreset = await store.searchPreset(body);
    if (!store.presets.data.length) {
        await store.presets.getAll('false');
    }
    if (body.camera_sec_name && body.camera_sec_name.toLocaleUpperCase().includes('PTZ')) {
        const newList = Array.from({ length: 20 }, (_, index) => {
            let statusPreset = false;
            let statusUpdateImage = false;
            const newIndex = 1 + index;
            const find = getListPreset.list.find((x) => x.presetIndex == newIndex);
            let presetName = `Preset ${newIndex}`;
            if (find) {
                const filter = store.presets.data.filter((x) => x.preset_name == find.presetName);
                statusPreset = true;
                if (filter.length) {
                    statusUpdateImage = true;
                }
                presetName = find.presetName;
            }
            return {
                presetIndex: newIndex,
                presetName: presetName,
                preset: statusPreset,
                updateImage: statusUpdateImage
            };
        });
        dataListPreset.value = newList;
    }
    loadingTable.value = false;
}
async function dlclickListCamera(camera, event) {
    dataListPreset.value = [];
    store.selected = camera;
    toggle(event);
    if (store.selected && store.selected.cameraIndex) {
        const body = { cameraIndexCode: store.selected.cameraIndex, camera_sec_name: store.selected.camera_sec_name };
        getNewListPreset(body);
    } else {
        throw new Error('can not find parameter store.selected && store.selected.cameraIndex');
    }
}
async function clickListCamera(camera) {
    store.selected = camera;
    console.log(store.selected);
}
const editingRows = ref([]);

async function goToPreset(data) {
    if (statusControlPTZ.value.data) return;
    if (store.selected && store.selected.cameraIndex && data.presetIndex) {
        statusControlPTZ.value.setLoad();
        const body = { command: 'GOTO_PRESET', speed: speed.value, cameraIndexCode: store.selected.cameraIndex, presetIndex: data.presetIndex, action: 0 };
        await store.controlPTZ(body);
        statusControlPTZ.value.setUnLoad();
    } else {
        throw new Error('cannot go to preset');
    }
}
const onRowEditSave = async (event) => {
    const { newData } = event;
    if (newData.presetIndex && newData.presetName && store.selected && store.selected.cameraIndex) {
        const body = {
            presetIndex: newData.presetIndex, //120 - 140
            presetName: newData.presetName,
            cameraIndexCode: store.selected.cameraIndex
        };
        loadingTable.value = true;

        const res = await store.managePreset(body);
        await store.listPtz.getAll();
        await getNewListPreset({ cameraIndexCode: store.selected.cameraIndex, camera_sec_name: store.selected.camera_sec_name });
        if (!res) {
            return toast.add({ severity: 'warn', detail: 'manage ไม่สำเร็จ', life: 3000 });
        } else {
            return toast.add({ severity: 'success', detail: 'สำเร็จ', life: 3000 });
        }
    } else {
        throw new Error('can not find parameter newData.presetIndex && newData.presetName && store.selected && store.selected.cameraIndex');
    }
};
async function deletePreset(data) {
    if (data.presetIndex && store.selected && store.selected.cameraIndex) {
        const body = {
            cameraIndexCode: store.selected.cameraIndex,
            presetIndex: data.presetIndex
        };
        const res = await store.deletePreset(body);
        await getNewListPreset({ cameraIndexCode: store.selected.cameraIndex, camera_sec_name: store.selected.camera_sec_name });
        if (!res) {
            return toast.add({ severity: 'warn', detail: 'manage ไม่สำเร็จ', life: 3000 });
        } else {
            return toast.add({ severity: 'success', detail: 'สำเร็จ', life: 3000 });
        }
    } else {
        throw new Error('can not find parameter data.presetIndex && store.selected && store.selected.cameraIndex');
    }
}
const confirmDelete = (event, fuction, paramiter) => {
    confirm.require({
        target: event.currentTarget,
        message: 'ต้องการลบหรือใช่?',
        icon: 'pi pi-info-circle',
        rejectClass: 'p-button-secondary p-button-outlined p-button-sm',
        acceptClass: 'p-button-danger p-button-sm',
        rejectLabel: 'ยกเลิก',
        acceptLabel: 'ตกลง',
        accept: () => fuction(paramiter),
        reject: () => {}
    });
};

async function updateImage(data) {
    if (data.presetName) {
        if (!store.selected) {
            throw new Error('can not find parameter findCameraIndex');
        }
        loadingUpdateImage.value = true;
        const newBody = {
            cameraIndex: store.selected.cameraIndex,
            camera_sec_name: data.presetName
        };
        const res = await store.updateAndGetImage(newBody);
        loadingUpdateImage.value = false;
        store.updateImage = Math.random();
        if (!res) {
            return toast.add({ severity: 'warn', detail: 'manage ไม่สำเร็จ', life: 3000 });
        } else {
            return toast.add({ severity: 'success', detail: 'สำเร็จ', life: 3000 });
        }
    } else {
        throw new Error('can not find parameter data.cameraIndex && data.camera_sec_name');
    }
}
async function updateImageMain(data) {
    if (data.cameraIndex) {
        loadingUpdateImage.value = true;
        const newBody = {
            cameraIndex: data.cameraIndex,
            camera_sec_name: data.camera_sec_name
        };
        const res = await store.updateAndGetImage(newBody);
        loadingUpdateImage.value = false;
        console.log('reset value');
        await store.cameras.getAll();

        if (!res) {
            return toast.add({ severity: 'warn', detail: 'manage ไม่สำเร็จ', life: 3000 });
        } else {
            return toast.add({ severity: 'success', detail: 'สำเร็จ', life: 3000 });
        }
    } else {
        throw new Error('can not find parameter data.cameraIndex && data.camera_sec_name');
    }
}
</script>
<template>
    <div class="card w-full flex flex-column gap-4 overflow-auto p-0" style="height: calc(100vh - 2rem)">
        <ConfirmPopup></ConfirmPopup>
        <!--  -->

        <OverlayPanel ref="op">
            <div class="flex flex-column h-full gap-3 overflow-hidden" :class="[{ 'h-full': dataListPreset.length }]" :style="{ width: dataListPreset.length ? '100%' : '100%' }">
                <DataTable
                    v-model:editingRows="editingRows"
                    :value="dataListPreset"
                    editMode="row"
                    dataKey="id"
                    :loading="loadingTable"
                    scrollable
                    scrollHeight="320px"
                    tableStyle="min-width:20rem"
                    @row-edit-save="onRowEditSave"
                    v-if="dataListPreset.length"
                >
                    <Column field="presetIndex" header="Preset Index" style="width: 10rem">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" disabled style="width: 10rem" />
                        </template>
                    </Column>
                    <Column field="presetName" header="Preset Name" style="width: 15rem">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" style="width: 15rem" />
                        </template>
                    </Column>

                    <Column :rowEditor="true" style="width: 10rem; min-width: 8rem"></Column>
                    <Column style="width: 10rem; min-width: 8rem" bodyStyle="text-align:center">
                        <template #body="{ data }">
                            <div class="flex gap-3">
                                <Button class="p-2 border-none" @click="goToPreset(data)" v-if="data.preset" style="background: lightgray">
                                    <img src="/images/curve-down-arrow.png" alt="" class="h-1rem" />
                                </Button>
                                <Button class="p-2 border-none" @click="updateImage(data)" v-if="data.updateImage" style="background: orange" :loading="loadingUpdateImage">
                                    <i class="pi pi-images"></i
                                ></Button>
                                <Button class="p-2 btn-delete border-none" @click="confirmDelete($event, deletePreset, data)" style="background: red"> <i class="pi pi-trash"></i></Button>
                            </div>
                        </template>
                    </Column>
                </DataTable>
                <div v-if="!dataListPreset.length && !loadingTable" class="w-full text-center">
                    <Button label="อัพเดทรูป Preset" @click="updateImageMain(store.selected)" :loading="loadingUpdateImage"></Button>
                </div>
            </div>
        </OverlayPanel>

        <!-- <div class="flex justify-content-center w-full pt-4">
            <Button @click="$router.push('/config')" label="ไปยังหน้า Config" class="h-full text-sm border-none" style="background: dodgerblue"></Button>
        </div> -->
        <div class="flex flex-column w-full gap-1 px-4 pt-3">
            <span class="font-bold">ค้นหา</span>
            <InputText v-model="searchCamera" class="w-full"></InputText>
        </div>
        <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="8" fill="var(--surface-ground)" animationDuration=".5s" aria-label="Custom ProgressSpinner" v-if="!store.listPtz.data.length" />
        <div class="h-full flex flex-column gap-4 overflow-auto p-4 pt-0 w-full">
            <div v-for="item in listCamera" :key="item" class="p-2 w-full" style="border: 1px solid; border-radius: 7px">
                <span class="font-bold text-xs"> {{ item.camera_main_name }}</span>
                <div class="flex gap-3 pt-2 w-10rem">
                    <div v-for="camera in item.listCameraSec" :key="camera" class="w-auto">
                        <Button
                            :label="labelButton(camera)"
                            class="border-none w-full text-xs"
                            :style="{ background: store.selected && store.selected.camera_sec_name == camera.camera_sec_name ? 'green' : 'gray' }"
                            @dblclick="dlclickListCamera(camera, $event)"
                            @click="clickListCamera(camera, $event)"
                        ></Button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style></style>
