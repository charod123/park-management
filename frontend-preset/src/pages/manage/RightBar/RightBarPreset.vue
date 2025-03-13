<script setup>
import { computed, onBeforeMount, onMounted, ref, watch } from 'vue';
import { useToast } from 'primevue/usetoast';
import { manageData } from '../../../store';
const speed = ref(40);
const store = manageData();
const zoom = ref(40);
const toast = useToast();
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
    // if (!store.presets.data.length) {
    //     listGet.push(store.presets.getAll('false'));
    // }
    await Promise.all(listGet);
});
const timeControl = ref();
async function goToPtz(command) {
    if (statusControlPTZ.value.data) return;
    if (command && store.selected && store.selected.cameraIndex) {
        statusControlPTZ.value.setLoad();
        const body = { command, speed: speed.value, cameraIndexCode: store.selected.cameraIndex, presetIndex: 99999, action: 0 };

        statusStopCommand.value = true;
        await store.controlPTZ(body);
        statusControlPTZ.value.setUnLoad();
        clearTimeout(timeControl.value);
        timeControl.value = setTimeout(async () => {
            if (statusStopCommand.value) {
                console.log('บังคับหยุด');
                await stopCommand({ command });
            }
        }, 1000 * 5);
    } else {
        throw new Error('can not find parameter command && store.selected && store.selected.cameraIndex');
    }
}

async function stopCommand({ command }) {
    statusControlPTZ.value.setLoad();
    const body = { command, speed: speed.value, cameraIndexCode: store.selected.cameraIndex, presetIndex: 99999, action: 1 };
    statusStopCommand.value = false;
    await store.controlPTZ(body);
    statusControlPTZ.value.setUnLoad();
}

async function zooming(command) {
    if (statusControlPTZ.value.data) return;
    if (command && store.selected && store.selected.cameraIndex) {
        statusControlPTZ.value.setLoad();
        const body = { command, speed: zoom.value, cameraIndexCode: store.selected.cameraIndex, presetIndex: 99999, action: 0 };
        await store.controlPTZ(body);
        statusControlPTZ.value.setUnLoad();
        setTimeout(async () => {
            statusControlPTZ.value.setLoad();
            const body = { command, speed: zoom.value, cameraIndexCode: store.selected.cameraIndex, presetIndex: 99999, action: 1 };
            await store.controlPTZ(body);
            statusControlPTZ.value.setUnLoad();
        }, 300);
    } else {
        throw new Error('can not find parameter command && store.selected && store.selected.cameraIndex');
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

const disabledPtz = computed(() => {
    let status = true;
    if (store.selected && store.selected.camera_sec_name.toLocaleUpperCase().includes('PTZ')) {
        status = false;
    }
    return status;
});
</script>
<template>
    <div class="card flex flex-column gap-4 overflow-auto" style="background: white; height: calc(100vh - 1rem); width: 100%">
        <div class="flex flex-column" style="justify-content: center; gap: 10px">
            <div class="flex" style="width: 100%; gap: 10px">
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
                <span style="color: #000; font-size: 14px; font-weight: 900">Speed PTZ</span>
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
</template>

<style></style>
