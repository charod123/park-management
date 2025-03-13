<script setup>
import { computed, onBeforeMount, onMounted, ref, watch } from 'vue';
import { useToast } from 'primevue/usetoast';
import { manageData } from '../../store/manageData';
import { useConfirm } from 'primevue/useconfirm';
const speed = ref(40);
const store = manageData();
const zoom = ref(40);
const op = ref();
const confirm = useConfirm();
const selected = ref();
const listCameraBackup = ref([]);
const loadingUpdateImage = ref(false);
const loadingTable = ref(false);
const dataListPreset = ref([]);
const toast = useToast();
const searchCamera = ref('');
const statusStopCommand = ref(false);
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
    if (!store.presets.data.length) {
        listGet.push(store.presets.getAll('false'));
    }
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
async function goToPtz(command) {
    if (statusControlPTZ.value.data) return;
    if (command && selected.value && selected.value.cameraIndex) {
        statusControlPTZ.value.setLoad();
        const body = { command, speed: speed.value, cameraIndexCode: selected.value.cameraIndex, presetIndex: 99999, action: 0 };

        statusStopCommand.value = true;
        await store.controlPTZ(body);
        statusControlPTZ.value.setUnLoad();
        setTimeout(async () => {
            if (statusStopCommand.value) {
                console.log('บังคับหยุด');
                await stopCommand({ command });
            }
        }, 1000 * 5);
    } else {
        throw new Error('can not find parameter command && selected.value && selected.value.cameraIndex');
    }
}

async function stopCommand({ command }) {
    statusControlPTZ.value.setLoad();
    const body = { command, speed: speed.value, cameraIndexCode: selected.value.cameraIndex, presetIndex: 99999, action: 1 };
    statusStopCommand.value = false;
    await store.controlPTZ(body);
    statusControlPTZ.value.setUnLoad();
}

async function zooming(command) {
    if (statusControlPTZ.value.data) return;
    if (command && selected.value && selected.value.cameraIndex) {
        statusControlPTZ.value.setLoad();
        const body = { command, speed: zoom.value, cameraIndexCode: selected.value.cameraIndex, presetIndex: 99999, action: 0 };
        await store.controlPTZ(body);
        statusControlPTZ.value.setUnLoad();
        setTimeout(async () => {
            statusControlPTZ.value.setLoad();
            const body = { command, speed: zoom.value, cameraIndexCode: selected.value.cameraIndex, presetIndex: 99999, action: 1 };
            await store.controlPTZ(body);
            statusControlPTZ.value.setUnLoad();
        }, 300);
    } else {
        throw new Error('can not find parameter command && selected.value && selected.value.cameraIndex');
    }
}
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
    if (body.camera_sec_name.toLocaleUpperCase().includes('PTZ')) {
        dataListPreset.value = Array.from({ length: 21 }, (_, index) => {
            let statusPreset = false;
            let statusUpdateImage = false;
            const newIndex = 120 + index;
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
    }
    loadingTable.value = false;
}
async function clickListCamera(camera, event) {
    console.log(camera);
    dataListPreset.value = [];
    selected.value = camera;
    toggle(event);
    if (selected.value && selected.value.cameraIndex) {
        const body = { cameraIndexCode: selected.value.cameraIndex, camera_sec_name: selected.value.camera_sec_name };
        getNewListPreset(body);
    } else {
        throw new Error('can not find parameter selected.value && selected.value.cameraIndex');
    }
}
const editingRows = ref([]);

async function goToPreset(data) {
    if (statusControlPTZ.value.data) return;
    if (selected.value && selected.value.cameraIndex && data.presetIndex) {
        statusControlPTZ.value.setLoad();
        const body = { command: 'GOTO_PRESET', speed: speed.value, cameraIndexCode: selected.value.cameraIndex, presetIndex: data.presetIndex, action: 0 };
        await store.controlPTZ(body);
        statusControlPTZ.value.setUnLoad();
    } else {
        throw new Error('cannot go to preset');
    }
}
const onRowEditSave = async (event) => {
    const { newData } = event;
    if (newData.presetIndex && newData.presetName && selected.value && selected.value.cameraIndex) {
        const body = {
            presetIndex: newData.presetIndex, //120 - 140
            presetName: newData.presetName,
            cameraIndexCode: selected.value.cameraIndex
        };
        loadingTable.value = true;

        const res = await store.managePreset(body);
        getNewListPreset({ cameraIndexCode: selected.value.cameraIndex });
        if (!res) {
            return toast.add({ severity: 'warn', detail: 'manage ไม่สำเร็จ', life: 3000 });
        } else {
            return toast.add({ severity: 'success', detail: 'สำเร็จ', life: 3000 });
        }
    } else {
        throw new Error('can not find parameter newData.presetIndex && newData.presetName && selected.value && selected.value.cameraIndex');
    }
};
async function deletePreset(data) {
    if (data.presetIndex && selected.value && selected.value.cameraIndex) {
        const body = {
            cameraIndexCode: selected.value.cameraIndex,
            presetIndex: data.presetIndex
        };
        const res = await store.deletePreset(body);
        getNewListPreset({ cameraIndexCode: selected.value.cameraIndex });
        if (!res) {
            return toast.add({ severity: 'warn', detail: 'manage ไม่สำเร็จ', life: 3000 });
        } else {
            return toast.add({ severity: 'success', detail: 'สำเร็จ', life: 3000 });
        }
    } else {
        throw new Error('can not find parameter data.presetIndex && selected.value && selected.value.cameraIndex');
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
        const findCameraIndex = store.listPtz.data.find((x) => x.camera_sec_name == data.presetName);
        if (!findCameraIndex) {
            throw new Error('can not find parameter findCameraIndex');
        }
        loadingUpdateImage.value = true;
        const newBody = {
            cameraIndex: findCameraIndex.cameraIndex,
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

const disabledPtz = computed(() => {
    let status = true;
    if (selected.value && selected.value.camera_sec_name.toLocaleUpperCase().includes('PTZ')) {
        status = false;
    }
    return status;
});
</script>

<template>
    <div class="overflow-hidden">
        <ConfirmPopup></ConfirmPopup>
        <!--  -->

        <OverlayPanel ref="op">
            <div class="flex flex-column h-full gap-3 overflow-auto scroll-main" :class="[{ 'h-30rem': dataListPreset.length }]" :style="{ 'min-width': dataListPreset.length ? '400px' : '100%' }">
                <DataTable
                    v-model:editingRows="editingRows"
                    :value="dataListPreset"
                    editMode="row"
                    dataKey="id"
                    :loading="loadingTable"
                    scrollable
                    scrollHeight="400px"
                    tableStyle="min-width:20rem"
                    @row-edit-save="onRowEditSave"
                    v-if="dataListPreset.length"
                >
                    <Column field="presetIndex" header="Preset Index" style="width: 20%">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" disabled />
                        </template>
                    </Column>
                    <Column field="presetName" header="Preset Name" style="width: 50%">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" />
                        </template>
                    </Column>

                    <Column :rowEditor="true" style="width: 10%; min-width: 8rem" bodyStyle="text-align:center"></Column>
                    <Column style="width: 10%; min-width: 8rem" bodyStyle="text-align:center">
                        <template #body="{ data }">
                            <div class="flex gap-3">
                                <Button class="p-2" @click="goToPreset(data)" v-if="data.preset"> <i class="pi pi-camera"></i></Button>
                                <Button class="p-2 border-none" @click="updateImage(data)" v-if="data.updateImage" style="background: orange" :loading="loadingUpdateImage">
                                    <i class="pi pi-images"></i
                                ></Button>
                                <Button class="p-2 btn-delete border-none" @click="confirmDelete($event, deletePreset, data)" style="background: red"> <i class="pi pi-trash"></i></Button>
                            </div>
                        </template>
                    </Column>
                </DataTable>
                <div v-if="!dataListPreset.length && !loadingTable" class="w-full text-center">
                    <Button label="อัพเดทรูป Preset" @click="updateImageMain(selected)"></Button>
                </div>
            </div>
        </OverlayPanel>

        <!--  -->
        <div class="flex box-main overflow-hidden">
            <div class="card w-25rem h-full flex flex-column gap-4 overflow-auto p-0">
                <div class="flex justify-content-center w-full pt-4">
                    <Button @click="$router.push('/config')" label="ไปยังหน้า Config" class="h-full text-sm border-none" style="background: dodgerblue"></Button>
                </div>
                <div class="flex flex-column w-full gap-1 px-4">
                    <span class="font-bold">ค้นหา</span>
                    <InputText v-model="searchCamera" class="w-full"></InputText>
                </div>
                <ProgressSpinner
                    style="width: 50px; height: 50px"
                    strokeWidth="8"
                    fill="var(--surface-ground)"
                    animationDuration=".5s"
                    aria-label="Custom ProgressSpinner"
                    v-if="!store.listPtz.data.length"
                />
                <div class="h-full flex flex-column gap-4 overflow-auto p-4 pt-0">
                    <div v-for="item in listCamera" :key="item" class="p-2 w-full" style="border: 1px solid; border-radius: 7px">
                        <span class="font-bold text-xs"> {{ item.camera_main_name }}</span>
                        <div class="flex gap-3 pt-2 w-10rem">
                            <div v-for="camera in item.listCameraSec" :key="camera" class="w-auto">
                                <Button
                                    :label="labelButton(camera)"
                                    class="border-none w-full text-xs"
                                    :style="{ background: selected && selected.camera_sec_name == camera.camera_sec_name ? 'green' : 'gray' }"
                                    @click="clickListCamera(camera, $event)"
                                ></Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="card h-full overflow-auto" style="width: 100%; background: darkgrey">
                <iframe :src="`http://49.0.81.128:9095/?id=${selected.camera_sec_name}`" frameborder="0" style="width: 100%; height: 100%" v-if="selected && selected.camera_sec_name"></iframe>
            </div>
            <div class="card w-25rem h-full flex flex-column gap-4 overflow-auto">
                <div class="flex flex-column" style="justify-content: center; gap: 10px">
                    <div class="flex" style="width: 100%; gap: 10px">
                        <!-- // # "GOTO_PRESET" (call preset)  -->
                        <Button
                            style="width: 100%; height: 4rem; border: 1px solid gray; border-radius: 0.6rem"
                            :disabled="disabledPtz"
                            icon="pi pi-arrow-up-left"
                            class="p-button-secondary p-button-text"
                            @mousedown="goToPtz('LEFT_UP')"
                            @mouseup="stopCommand({ command: 'LEFT_UP' })"
                        ></Button>
                        <Button
                            style="width: 100%; height: 4rem; border: 1px solid gray; border-radius: 0.6rem"
                            :disabled="disabledPtz"
                            icon="pi pi-arrow-up"
                            class="p-button-secondary p-button-text"
                            @mousedown="goToPtz('UP')"
                            @mouseup="stopCommand({ command: 'UP' })"
                        ></Button>
                        <Button
                            style="width: 100%; height: 4rem; border: 1px solid gray; border-radius: 0.6rem"
                            :disabled="disabledPtz"
                            icon="pi pi-arrow-up-right"
                            class="p-button-secondary p-button-text"
                            @mousedown="goToPtz('RIGHT_UP')"
                            @mouseup="stopCommand({ command: 'RIGHT_UP' })"
                        ></Button>
                    </div>
                    <div class="flex" style="width: 100%; gap: 10px">
                        <Button
                            style="width: 100%; height: 4rem; border: 1px solid gray; border-radius: 0.6rem"
                            :disabled="disabledPtz"
                            icon="pi pi-arrow-left"
                            class="p-button-secondary p-button-text"
                            @mousedown="goToPtz('LEFT')"
                            @mouseup="stopCommand({ command: 'LEFT' })"
                        ></Button>
                        <Button style="width: 100%; height: 4rem; border: 1px solid gray; border-radius: 0.6rem" icon="pi pi-circle" class="p-button-secondary p-button-text" disabled></Button>

                        <Button
                            style="width: 100%; height: 4rem; border: 1px solid gray; border-radius: 0.6rem"
                            :disabled="disabledPtz"
                            icon="pi pi-arrow-right"
                            class="p-button-secondary p-button-text"
                            @mousedown="goToPtz('RIGHT')"
                            @mouseup="stopCommand({ command: 'RIGHT' })"
                        ></Button>
                    </div>
                    <div class="flex" style="width: 100%; gap: 10px">
                        <Button
                            style="width: 100%; height: 4rem; border: 1px solid gray; border-radius: 0.6rem"
                            :disabled="disabledPtz"
                            icon="pi pi-arrow-down-left"
                            class="p-button-secondary p-button-text"
                            @mousedown="goToPtz('LEFT_DOWN')"
                            @mouseup="stopCommand({ command: 'LEFT_DOWN' })"
                        ></Button>
                        <Button
                            style="width: 100%; height: 4rem; border: 1px solid gray; border-radius: 0.6rem"
                            :disabled="disabledPtz"
                            icon="pi pi-arrow-down"
                            class="p-button-secondary p-button-text"
                            @mousedown="goToPtz('DOWN')"
                            @mouseup="stopCommand({ command: 'DOWN' })"
                        ></Button>
                        <Button
                            style="width: 100%; height: 4rem; border: 1px solid gray; border-radius: 0.6rem"
                            :disabled="disabledPtz"
                            icon="pi pi-arrow-down-right"
                            class="p-button-secondary p-button-text"
                            @mousedown="goToPtz('RIGHT_DOWN')"
                            @mouseup="stopCommand({ command: 'RIGHT_DOWN' })"
                        ></Button>
                    </div>

                    <div class="flex p-pt-4" style="width: 100%; align-items: center; gap: 20px">
                        <span style="color: #000; font-size: 14px; font-weight: 900">Step Zoom</span>
                        <Slider v-model.number="zoom" :step="1" :min="20" :max="60" style="width: 100%" :disabled="disabledPtz" />
                        <span>{{ zoom }}</span>
                    </div>
                    <div class="flex p-pt-4" style="width: 100%; align-items: center; gap: 20px">
                        <span style="color: #000; font-size: 14px; font-weight: 900">Speed</span>
                        <Slider v-model.number="speed" :step="1" :min="20" :max="60" style="width: 100%" :disabled="disabledPtz" />
                        <span>{{ speed }}</span>
                    </div>
                    <hr />
                    <div class="flex gap-3 justify-content-center">
                        <Button @click="zooming('ZOOM_IN')" icon="pi pi-plus" :disabled="disabledPtz"></Button>
                        <Button @click="zooming('ZOOM_OUT')" icon="pi pi-minus" :disabled="disabledPtz"></Button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.box-main {
    min-height: 100vh;
    min-width: 100vw;
    max-height: 100vh;
    max-width: 100vw;
    height: 100vh;
}
.btn-manage {
    background: orange;
    color: black;
    border: none;
}
</style>
