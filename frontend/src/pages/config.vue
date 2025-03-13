<script setup>
import { computed, onBeforeMount, onMounted, ref, watch } from 'vue';
import { useToast } from 'primevue/usetoast';
import { manageData } from '../store/manageData';
const store = manageData();
const toast = useToast();
onBeforeMount(() => {
    store.mockToast = ({ detail, severity, life }) => {
        return toast.add({ severity: severity, detail: detail, life: life });
    };
});
const selectZoneWithModel = ref('');
const showModelZone = ref(false);
const newLoading = ref(false);
const updateCanvas = ref(false);
const objectConfig = ref('');

const image = ref({
    width: 1600,
    height: 900,
    url: ''
});
const selectZone = ref('');
const showCanvas = ref(false);
const selectSite = ref('');
const selectMainCamera = ref();
const selectSecCamera = ref();

const eventClick = ref();

function selectCamera(item) {
    console.log(item);
    selectSecCamera.value = item;
    // selectZone.value = item.listZone.map((e) => e.zone_id);
}
// const points = ref([]);

// const listZone = computed(() => {
//     if (selectZone.value.length) {
//         return store.zones.data.filter((x) => selectZone.value.includes(x.zone_id));
//     }
// });
function manageDataCustome(event, type) {
    store.typeManage = type;
    eventClick.value = event;
}
function alertInvalid() {
    return toast.add({ severity: 'warn', detail: 'ข้อมูลไม่ครบ', life: 3000 });
}

function alertSuccess() {
    selectZone.value = [];
    return toast.add({ severity: 'success', detail: 'สำเเร็จ', life: 3000 });
}
onMounted(async () => {
    if (!store.zones.data.length) {
        await store.zones.getAll();
    }
    if (!store.sites.data.length) {
        await store.sites.getAll();
    }
    if (!store.cameras.data.length) {
        await store.cameras.getAll();
    }
});

async function matchZoneCameraNew() {
    if ('camera_sec_id' in selectSecCamera.value) {
        newLoading.value = true;
        // for (let i = 0; i < store.bodyZonePointsPolygon.data.length; i++) {
        //     const point = store.bodyZonePointsPolygon.data[i];
        //     listPolygon.push({
        //         ltype: 'polygon',
        //         atype: 'stack',
        //         slotid: '0',
        //         data: point
        //     });
        // }
        // debugger;
        // if (store.bodyZonePointsPolygon.data.length > selectSecCamera.value.listConfig.length && store.points.length) {
        //     store.bodyZonePointsPolygon.data = [...store.bodyZonePointsPolygon.data, store.points];
        // }
        const body = {
            // listZone: selectZone.value,
            listPolygonPoints: store.bodyZonePointsPolygon.data,
            camera_sec_id: selectSecCamera.value.camera_sec_id
        };
        await store.cameras.matchZoneCamera(body);
        newLoading.value = false;
        // selectZone.value = [];
        store.bodyZonePointsPolygon.reset();
        store.points = [];
        selectMainCamera.value = undefined;
        selectSecCamera.value = undefined;
        // selectSite.value = '';
        // window.location.reload();
        refertCanavas();

        return alertSuccess();
    } else {
        return alertInvalid();
    }
}

function switchImage() {
    showCanvas.value = false;
    setTimeout(() => {
        showCanvas.value = true;
    }, 500);
}
function backStep() {
    store.points.pop();
    setTimeout(() => {
        updateCanvas.value = true;
    }, 200);
}

function refertCanavas() {
    setTimeout(() => {
        updateCanvas.value = true;
    }, 200);
    setTimeout(() => {
        updateCanvas.value = false;
    }, 350);
}
function checkSelectCamera(newss) {
    // console.log(newss);
    selectSecCamera.value = newss;
    store.typeCameraOnSelect = newss.camera_type;
    store.bodyZonePointsPolygon.reset();
    store.points = [];
    if (newss.camera_sec_image) {
        const findSize = new Image();
        findSize.src = newss.camera_sec_image;
        findSize.onload = function () {
            image.value.width = 1600;
            image.value.height = 900;
            image.value.url = newss.camera_sec_image;
            switchImage();
        };
    } else {
        image.value.url = '/images/community_1677564717922_Bangnacarpark.webp';
        switchImage();
    }
    // selectZone.value = newss.listZone.map((e) => e.zone_id);
    if (newss.listConfig.length) {
        const newConfig = newss.listConfig.map((e) => e);
        for (let i = 0; i < newConfig.length; i++) {
            const config = newConfig[i];
            console.log(config);
            if ('camera_polygan' in config && config.camera_polygan.length > 0 && config.zone_id) {
                store.bodyZonePointsPolygon.addData({ id: i + 1, zone_id: config.zone_id, polygons: config.camera_polygan, object_config: config.object_config });
            }
        }
    }
}
// watch(
//     () => selectSecCamera.value,
//     (newss) => {
//         if (selectSecCamera.value) {
//             checkSelectCamera(newss);
//         }
//     }
// );

function clickPoint(item) {
    store.currentData = item;
    selectZoneWithModel.value = item.zone_id;
    objectConfig.value = item.object_config;
    store.points = item.polygons;
    refertCanavas();
}
function clearPoint() {
    store.points = [];
    selectZoneWithModel.value = '';
    refertCanavas();
}
function deleteItem(item) {
    store.bodyZonePointsPolygon.data = store.bodyZonePointsPolygon.data.filter((x) => x.id != item.id);
    setTimeout(() => {
        clearPoint();
    }, 100);
}
let mockId = 1000;
function changeModalSelectZone({ value }) {
    selectZoneWithModel.value = value;
    const find = store.currentData ? store.bodyZonePointsPolygon.data.find((x) => x.id == store.currentData.id) : undefined;
    if (find) {
        find.zone_id = value;
        find.points = store.points;
        find.object_config = objectConfig.value;
        store.points = [];
        store.currentData = null;
        selectZoneWithModel.value = find.zone_id;
    } else {
        if (value) {
            mockId++;
            store.bodyZonePointsPolygon.addData({ id: mockId, zone_id: value, polygons: store.points, object_config: objectConfig.value });
            store.points = [];
        }
        selectZoneWithModel.value = '';
    }

    refertCanavas();
    setTimeout(() => {
        showModelZone.value = false;
    }, 200);
}

function changeTower(e) {
    console.log(e);
    selectSite.value = selectMainCamera.value.site_id;
    store.bodyZonePointsPolygon.reset();
    if (store.typeCameraOnSelect == 'main') {
        const find = e.value.listCamera.find((x) => x.camera_type == 'main');
        selectSecCamera.value = find;
        checkSelectCamera(find);
    }
    if (store.typeCameraOnSelect == 'ptz') {
        const find = e.value.listCamera.find((x) => x.camera_type == 'ptz');
        selectSecCamera.value = find;
        checkSelectCamera(find);
    }
}
const zoneNameInZoneMasterData = (zone_id) => {
    if (zone_id) {
        const findZone = store.zones.data.find((x) => x.zone_id == zone_id);
        if (findZone) {
            return findZone.zone_name;
        }
    } else {
        return '-';
    }
};
</script>

<template>
    <div class="overflow-hidden">
        <ManageData v-model:type="store.typeManage" :event="eventClick" />

        <Dialog v-model:visible="showModelZone" modal header="เลือก Zone" :style="{ width: '35rem', height: '37vh' }" :closable="false">
            <div class="flex justify-content-center gap-4 overflow-auto">
                <div class="flex flex-column align-items-center gap-3 mb-3">
                    <label for="Dropdown" class="font-semibold">กรอกชื่อกล้อง</label>
                    <Listbox v-model="selectZoneWithModel" :options="store.zones.data" :loading="store.zones.loading" optionLabel="zone_name" optionValue="zone_id" filter class="w-full" />
                    <!-- 
                    <Dropdown
                        id="Dropdown"
                        filter
                        v-model="selectZoneWithModel"
                        :options="store.zones.data"
                        optionLabel="zone_id"
                        optionValue="zone_id"
                        placeholder="เลือก Zone ID"
                        class="w-full h-3rem"
                    /> -->
                </div>
                <div class="flex flex-column align-items-center gap-3 mb-3">
                    <label for="textarea" class="font-semibold"> กรอก Object Config</label>
                    <Textarea id="textarea" v-model="objectConfig" variant="filled" rows="5" cols="30" />
                </div>
            </div>
            <Button @click="changeModalSelectZone({ value: selectZoneWithModel })" :label="`บันทึกค่าใส่ ${selectZoneWithModel}`" class="w-full"></Button>
        </Dialog>

        <div class="flex box-main overflow-auto">
            <div class="card w-30rem h-full flex flex-column gap-4 overflow-auto">
                <div class="flex flex-column gap-2">
                    <div class="w-full flex gap-2 overflow-auto">
                        <Button label="ย้อนกลับ" @click="backStep()" class="w-full py-1 m-0" style="background: blue; border: none"></Button>
                        <!-- <Button label="กดเพื่อเพิ่มชุดใหม่" @click="end()" class="w-full py-1 m-0"></Button> -->
                        <Button label="clearPoint" @click="clearPoint()" class="w-full py-1 m-0" style="background: orangered; border: none"></Button>
                    </div>
                    <div class="w-full flex gap-2 overflow-auto">
                        <!-- <Button label="ดู config ทั้งหมด" @click="store.viewAllConfogs = !store.viewAllConfogs" class="w-full py-1 m-0"></Button> -->
                        <Button label="สิ้นสุด" @click="showModelZone = true" class="w-full py-1 m-0" :disabled="!store.points.length"></Button>
                    </div>
                </div>
                <div style="min-height: 140px; max-height: 140px; border: 1px solid" class="overflow-auto px-2">
                    <div v-for="(item, index) in store.bodyZonePointsPolygon.data" :key="item" style="background: cornsilk" class="text-center cursor-pointer mt-2">
                        <span @click="clickPoint(item, index)" class="flex align-items-center gap-2 justify-content-center"
                            >ชุด : {{ item.id }} ชื่อ Zone : {{ zoneNameInZoneMasterData(item.zone_id) }}
                            <Button class="p-1 m-0" style="background: red; border: none" @click="deleteItem(item)"><i class="pi pi-trash"></i></Button>
                        </span>
                    </div>
                </div>
                <div class="w-full">
                    <div class="flex justify-content-between">
                        <span class="text-xl">เลือก Site</span>
                        <Button class="text-xl p-0 btn-manage px-2" @click="manageDataCustome($event, 'site')">จัดการ Site</Button>
                    </div>
                    <!-- Dropdown -->
                    <div class="w-full pt-2">
                        <Listbox
                            v-model="selectSite"
                            :loading="store.sites.loading"
                            :options="store.sites.data"
                            optionLabel="site_name"
                            optionValue="site_id"
                            filter
                            class="w-full"
                            @change="changeTower"
                        />
                    </div>
                </div>
                <div class="w-full">
                    <div class="flex justify-content-between">
                        <span class="text-xl">เลือก tower</span>
                        <Button class="text-xl p-0 btn-manage px-2" @click="manageDataCustome($event, 'camera')">จัดการ tower</Button>
                    </div>
                    <!-- Dropdown -->
                    <div class="w-full pt-2">
                        <Listbox v-model="selectMainCamera" :options="store.cameras.data" filter optionLabel="camera_main_name" class="w-full" @change="changeTower" />
                    </div>
                </div>

                <div class="w-full flex gap-3 pt-3" v-if="selectMainCamera && selectMainCamera.listCamera.length">
                    <div v-for="item in selectMainCamera.listCamera" :key="item" @click="checkSelectCamera(item)">
                        <span
                            class="text-xl p-3"
                            style="border: 1px solid"
                            :style="{
                                background: item.camera_sec_id == selectSecCamera?.camera_sec_id ? 'red' : ''
                            }"
                            >{{ item.camera_sec_name || '-' }}</span
                        >
                    </div>
                    <!-- Dropdown -->
                </div>
                <span v-else>ไม่พบกล้อง</span>

                <div class="w-full pt-8">
                    <div class="flex justify-content-between">
                        <span class="text-xl">เลือก Zone</span>
                        <Button class="text-xl p-0 btn-manage px-2" @click="manageDataCustome($event, 'zone')">จัดการ Zone</Button>
                    </div>
                    <!-- Dropdown -->
                    <div class="w-full pt-2">
                        <!-- <Dropdown
                            v-model="selectZone"
                            filter
                            :options="store.zones.data"
                            optionLabel="zone_name"
                            optionValue="zone_id"
                            placeholder="เลือก Zone"
                            :maxSelectedLabels="3"
                            class="w-full h-3rem"
                        /> -->
                    </div>
                </div>
                <!-- <div v-if="selectSecCamera && selectSecCamera.listZone.length" class="flex gap-3 flex-wrap">
                    <div v-for="item in selectSecCamera.listZone" :key="item">
                        <Tag :value="item.zone_name"></Tag>
                    </div>
                </div>
                <div v-else class="flex gap-3 flex-wrap">
                    <div v-for="item in listZone" :key="item">
                        <Tag :value="item.zone_name"></Tag>
                    </div>
                </div> -->
                <div class="h-4rem flex justify-content-center w-full">
                    <Button label="บันทึก" @click="matchZoneCameraNew" :loading="newLoading"></Button>
                </div>
            </div>
            <div class="card h-full overflow-auto" style="width: 100%">
                <Canvas :width="image.width" :height="image.height" :image="image.url" v-if="showCanvas" :update="updateCanvas" @updateStatus="updateCanvas = false"></Canvas>
                <!-- <iframe src="http://localhost:5173/config2" frameborder="0" style="width: 100%; height: 100%" v-if="showCanvas"></iframe> -->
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
