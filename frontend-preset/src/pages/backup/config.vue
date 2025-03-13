<script setup>
import { onBeforeMount, onMounted, ref, watch } from 'vue';
import { useToast } from 'primevue/usetoast';
import { manageData } from '../../store/manageData';
import { useConfirm } from 'primevue/useconfirm';
const store = manageData();
const confirm = useConfirm();
const toast = useToast();
onBeforeMount(() => {
    store.mockToast = ({ detail, severity, life }) => {
        return toast.add({ severity: severity, detail: detail, life: life });
    };
});
const selectZoneWithModel = ref('');
const showModelZone = ref(false);
const loadingImage = ref(false);
const newLoading = ref(false);
const updateCanvas = ref(false);
const objectConfig = ref('');
const selectImage = ref();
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
    if (!store.presets.data.length) {
        await store.presets.getAll();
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
        //
        // if (store.bodyZonePointsPolygon.data.length > selectSecCamera.value.listConfig.length && store.points.length) {
        //     store.bodyZonePointsPolygon.data = [...store.bodyZonePointsPolygon.data, store.points];
        // }
        const body = {
            // listZone: selectZone.value,
            listImagePolygonPoints: store.bodyZonePointsPolygon.data,
            camera_sec_id: selectSecCamera.value.camera_sec_id
        };
        await store.cameras.matchZoneCamera(body);
        newLoading.value = false;
        // selectZone.value = [];
        // store.bodyZonePointsPolygon.reset();
        store.points = [];
        // selectMainCamera.value = undefined;
        // selectSecCamera.value = undefined;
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

async function getImageAndConfig(item) {
    if (!item.image_id) {
        throw new Error('can find item.image_id');
    }
    loadingImage.value = true;
    if ('hash_image_key' in item) {
        const resultCheckUpdateImage = await store.checkUpdateImage({ hash_image_key: item.hash_image_key });
        if (resultCheckUpdateImage && resultCheckUpdateImage.status == false) {
            item.image_data = '';
        }
    }
    if (!item.image_data) {
        const getImageData = await store.getImageOnly({ image_id: item.image_id });
        if (getImageData?.image_data) {
            item.image_data = getImageData.image_data;
        }
    }
    loadingImage.value = false;

    selectImage.value = item;
    store.bodyZonePointsPolygon.reset();
    store.points = [];
    if (item.image_data) {
        const findSize = new Image();
        findSize.src = item.image_data;
        findSize.onload = function () {
            image.value.width = 1600;
            image.value.height = 900;
            image.value.url = item.image_data;
            switchImage();
        };
    } else {
        image.value.url = '/images/community_1677564717922_Bangnacarpark.webp';
        switchImage();
    }
    // selectZone.value = item.listZone.map((e) => e.zone_id);
    if (item.listConfig.length) {
        const newConfig = item.listConfig.map((e) => e);
        for (let i = 0; i < newConfig.length; i++) {
            const config = newConfig[i];
            if ('camera_polygan' in config && config.camera_polygan.length > 0 && config.zone_id) {
                store.bodyZonePointsPolygon.addData({ id: i + 1, zone_id: config.zone_id, polygons: config.camera_polygan, object_config: config.object_config, image_id: item.image_id });
            }
        }
    }
    setTimeout(() => {
        store.drawAllPolygons();
    }, 800);
}
function checkSelectCamera(newss) {
    selectSecCamera.value = newss;
    store.typeCameraOnSelect = newss.camera_type;
    store.bodyZonePointsPolygon.reset();
    if (!newss.listImage.length) {
        image.value.url = null;
        switchImage();
    }
    const find = newss.listImage.find((x) => x.camera_type == newss.camera_type);
    if (find) {
        getImageAndConfig(find);
    }
    setTimeout(() => {
        store.drawAllPolygons();
    }, 800);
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
        objectConfig.value = '';
    } else {
        if (value && 'image_id' in selectImage.value) {
            mockId++;
            store.bodyZonePointsPolygon.addData({ id: mockId, zone_id: value, polygons: store.points, object_config: objectConfig.value, image_id: selectImage.value.image_id });
            store.points = [];
        } else {
            throw new Error('can not find value && image_id in selectImage.value');
        }
        selectZoneWithModel.value = '';
    }

    refertCanavas();
    setTimeout(() => {
        showModelZone.value = false;
    }, 200);
}

function changeTower(e) {
    if (selectMainCamera.value) {
        selectSite.value = selectMainCamera.value.site_id;
        store.bodyZonePointsPolygon.reset();
        selectImage.value = undefined;
        selectSecCamera.value = undefined;
        if (store.typeCameraOnSelect == 'main') {
            const find = e.value.listCamera.find((x) => x.camera_type == 'main');
            checkSelectCamera(find);
        }
        if (store.typeCameraOnSelect == 'ptz') {
            const find = e.value.listCamera.find((x) => x.camera_type == 'ptz');
            checkSelectCamera(find);
        }
    } else {
        throw new Error('can not find selectMainCamera');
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

async function deleteImage(item) {
    const res = await store.presets.deletePreset(item);
    if (!res) {
        alert('เกิดข้อผิดพลาด');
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
watch(
    () => store.updateImage,
    () => {
        console.log('object');
        selectSecCamera.value = undefined;
    },
    {
        deep: true
    }
);
</script>

<template>
    <div class="overflow-hidden">
        <ConfirmPopup></ConfirmPopup>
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
            <div class="card w-30rem h-full flex flex-column gap-4 overflow-auto p-2">
                <!-- box detail manage zone site preset -->
                <div class="h-full w-full flex flex-column gap-4 overflow-auto px-4 pt-3">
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
                        <Button label="Show Polygon ทั้งหมด" @click="store.drawAllPolygons" class="w-full py-1 m-0" style="background: gray"></Button>
                    </div>
                    <div style="min-height: 140px; max-height: 140px; border: 1px solid; border-radius: 7px" class="overflow-auto px-2">
                        <div v-for="(item, index) in store.bodyZonePointsPolygon.data" :key="item" style="background: cornsilk" class="text-center cursor-pointer mt-2">
                            <span @click="clickPoint(item, index)" class="flex align-items-center gap-2 justify-content-center"
                                >ชุด : {{ item.id }} ชื่อ Zone : {{ zoneNameInZoneMasterData(item.zone_id) }}
                                <Button class="p-1 m-0" style="background: red; border: none" @click="confirmDelete($event, deleteItem, item)"><i class="pi pi-trash"></i></Button>
                            </span>
                        </div>
                    </div>
                    <Divider class="m-0 p-0"></Divider>

                    <div class="w-full">
                        <div class="flex justify-content-between">
                            <span class="text-base">เลือก Site</span>
                            <Button class="text-base p-0 btn-manage px-2" @click="manageDataCustome($event, 'site')">จัดการ Site</Button>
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
                                class="w-full text-sm"
                                @change="changeTower"
                            />
                        </div>
                    </div>
                    <Divider class="m-0 p-0"></Divider>

                    <div class="w-full">
                        <div class="flex justify-content-between">
                            <span class="text-base">เลือก tower</span>
                            <Button class="text-base p-0 btn-manage px-2" @click="manageDataCustome($event, 'camera')">จัดการ tower</Button>
                        </div>
                        <!-- Dropdown -->
                        <div class="w-full pt-2">
                            <Listbox v-model="selectMainCamera" :options="store.cameras.data" filter optionLabel="camera_main_name" class="w-full text-sm" @change="changeTower" />
                        </div>
                    </div>

                    <div class="w-full flex gap-3 pt-1" v-if="selectMainCamera && selectMainCamera.listCamera.length">
                        <div
                            v-for="item in selectMainCamera.listCamera"
                            :key="item"
                            @click="checkSelectCamera(item)"
                            class="w-full p-1 text-center cursor-pointer"
                            style="border: 1px solid; border-radius: 7px"
                            :style="{
                                background: item.camera_sec_id == selectSecCamera?.camera_sec_id ? 'red' : ''
                            }"
                        >
                            <span class="text-sm">{{ item.camera_sec_name }}</span>
                        </div>
                        <!-- Dropdown -->
                    </div>
                    <span v-else>ไม่พบกล้อง</span>
                    <Divider class="m-0 p-0" v-if="store.typeCameraOnSelect == 'ptz'"></Divider>

                    <div class="w-full" v-if="store.typeCameraOnSelect == 'ptz'">
                        <div class="flex justify-content-between">
                            <span class="text-base">Preset</span>
                            <Button class="text-base p-0 btn-manage px-2" @click="manageDataCustome($event, 'preset')">จัดการ Preset</Button>
                        </div>
                        <!-- Dropdown -->
                    </div>
                    <Divider class="m-0 p-0"></Divider>
                    <!-- zone -->
                    <div class="w-full">
                        <div class="flex justify-content-between">
                            <span class="text-base">เลือก Zone</span>
                            <Button class="text-base p-0 btn-manage px-2" @click="manageDataCustome($event, 'zone')">จัดการ Zone</Button>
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
                    <Divider class="m-0 p-0"></Divider>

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

                <div class="h-3rem flex justify-content-center w-full">
                    <Button @click="$router.push('/preset')" label="ไปยังหน้า Preset" style="background: dodgerblue" class="border-none"></Button>
                </div>
            </div>
            <div class="card h-full overflow-auto" style="width: 100%">
                <div class="flex gap-2" v-if="selectSecCamera">
                    <div
                        v-for="item in selectSecCamera.listImage"
                        :key="item"
                        style="background: gold; border-radius: 4px"
                        class="p-1 cursor-pointer flex align-items-center gap-2 px-2"
                        @click="getImageAndConfig(item)"
                    >
                        {{ item.preset_name || '-' }}
                        <div class="w-1rem"><i class="pi pi-spin pi-spinner" v-if="store.cameras.loading || loadingImage"></i></div>
                        <div>
                            <Button class="p-1 btn-delete" @click="confirmDelete($event, deleteImage, item)"> <i class="pi pi-trash"></i></Button>
                        </div>
                    </div>
                </div>
                <Canvas :width="image.width" :height="image.height" :image="image.url" v-if="showCanvas && selectImage" :update="updateCanvas" @updateStatus="updateCanvas = false"></Canvas>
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
