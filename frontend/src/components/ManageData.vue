<script setup lang="ts">
import { useToast } from 'primevue/usetoast';
import { computed, ref, watch } from 'vue';
import { manageData } from '../store/manageData';
const emit = defineEmits(['close', 'listAfterData', 'listAfterExport']);

const op = ref();
const toast = useToast();
const store = manageData();
const visible = ref(false);
const statusEditCamera = ref(false);
const bodySite = ref({
    site_name: ''
});
const bodyZone = ref({
    zone_name: '',
    maxstack: 0
});
const bodyCamera = ref({
    site_id: '',
    camera_main_id: '',
    camera_main_name: '',
    one_camera_sec_id: '',
    one_camera_sec_name: '',
    one_camera_sec_hoststeam: '',
    one_camera_sec_framerate: '',
    one_camera_sec_bitrate: '',
    one_camera_type: '',
    one_camera_sec_rtsp: '',
    two_camera_sec_id: '',
    two_camera_sec_name: '',
    two_camera_sec_hoststeam: '',
    two_camera_sec_framerate: '',
    two_camera_sec_bitrate: '',
    two_camera_type: '',
    two_camera_sec_rtsp: ''
});

function reset() {
    bodyZone.value.zone_name = '';
    bodyZone.value.maxstack = 0;
    bodySite.value.site_name = '';

    bodyCamera.value.site_id = '';
    bodyCamera.value.camera_main_id = '';
    bodyCamera.value.camera_main_name = '';
    bodyCamera.value.one_camera_sec_id = '';
    bodyCamera.value.one_camera_sec_name = '';
    bodyCamera.value.one_camera_sec_hoststeam = '';
    bodyCamera.value.one_camera_sec_framerate = '';
    bodyCamera.value.one_camera_sec_bitrate = '';
    bodyCamera.value.one_camera_type = '';
    bodyCamera.value.one_camera_sec_rtsp = '';
    bodyCamera.value.two_camera_sec_id = '';
    bodyCamera.value.two_camera_sec_name = '';
    bodyCamera.value.two_camera_sec_hoststeam = '';
    bodyCamera.value.two_camera_sec_framerate = '';
    bodyCamera.value.two_camera_sec_bitrate = '';
    bodyCamera.value.two_camera_type = '';
    bodyCamera.value.two_camera_sec_rtsp = '';
}
const props: any = defineProps({
    type: {
        type: Event,
        required: true,
        default: '' as 'Site' | 'Camera' | 'Zone'
    },
    event: {
        type: Event,
        required: true
    }
});

const toggle = (event: Event) => {
    op.value.toggle(event);
};
watch(
    () => props.event,
    (newVal: Event) => {
        if (newVal) {
            if (props.type == 'site') {
            }
            toggle(newVal);
        }
    }
);

const editingRows = ref([]);
const statuses = ref([
    { label: 'In Stock', value: 'INSTOCK' },
    { label: 'Low Stock', value: 'LOWSTOCK' },
    { label: 'Out of Stock', value: 'OUTOFSTOCK' }
]);

const onRowEditSave = async (event) => {
    const { newData } = event;
    if (props.type == 'site') {
        if (newData.site_id && newData.site_name) {
            await store.sites.editSite(newData);
        }
    }
    if (props.type == 'camera') {
    }
    if (props.type == 'zone') {
        if (newData.zone_id && newData.zone_name) {
            await store.zones.editZone(newData);
        }
    }
};
const getStatusLabel = (status) => {
    switch (status) {
        case 'INSTOCK':
            return 'success';

        case 'LOWSTOCK':
            return 'warning';

        case 'OUTOFSTOCK':
            return 'danger';

        default:
            return null;
    }
};
const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
};

const labelHeaderAdd = computed(() => {
    if (props.type == 'zone') {
        return 'เพิ่ม Zone ใหม่';
    } else if (props.type == 'site') {
        return 'เพิ่ม Site ใหม่';
    } else {
        return 'เพิ่มกล้องใหม่';
    }
});

function alertInvalid() {
    return toast.add({ severity: 'warn', detail: 'กรอกให้ครบ', life: 3000 });
}
function alertId() {
    return toast.add({ severity: 'warn', detail: 'หา id ไม่เจอ', life: 3000 });
}

function alertSuccess() {
    visible.value = false;
    reset();
    return toast.add({ severity: 'success', detail: 'สำเเร็จ', life: 3000 });
}
async function saveData() {
    if (props.type == 'site') {
        if (!bodySite.value.site_name) {
            return alertInvalid();
        }
        await store.sites.addSite(bodySite.value);
        return alertSuccess();
    }
    if (props.type == 'camera') {
        if (!bodyCamera.value.camera_main_name || !bodyCamera.value.one_camera_sec_name || !bodyCamera.value.two_camera_sec_name || !bodyCamera.value.site_id) {
            return alertInvalid();
        }
        if (statusEditCamera.value) {
            await store.cameras.editCamera(bodyCamera.value);
            statusEditCamera.value = false;
            return alertSuccess();
        } else {
            await store.cameras.addCamera(bodyCamera.value);
            return alertSuccess();
        }
    }
    if (props.type == 'zone') {
        if (!bodyZone.value.zone_name) {
            return alertInvalid();
        }
        await store.zones.addZone(bodyZone.value);
        return alertSuccess();
    }
}
async function deleteData(item) {
    if (props.type == 'site') {
        if (!item.site_id) {
            return alertId();
        }
        await store.sites.deleteSite(item);
        return alertSuccess();
    }
    if (props.type == 'camera') {
        if (!item.camera_main_id) {
            return alertId();
        }
        await store.cameras.deleteCamera(item);
        return alertSuccess();
    }
    if (props.type == 'zone') {
        if (!item.zone_id) {
            return alertId();
        }
        await store.zones.deleteZone(item);
        return alertSuccess();
    }
}

function editCamera(data) {
    statusEditCamera.value = true;
    bodyCamera.value.site_id = data.site_id;
    bodyCamera.value.camera_main_id = data.camera_main_id;
    bodyCamera.value.camera_main_name = data.camera_main_name;
    for (let i = 0; i < data.listCamera.length; i++) {
        const dataOil = data.listCamera[i];
        if (i == 0) {
            bodyCamera.value.one_camera_sec_id = dataOil.camera_sec_id;
            bodyCamera.value.one_camera_sec_name = dataOil.camera_sec_name;
            bodyCamera.value.one_camera_sec_hoststeam = dataOil.camera_sec_hoststeam;
            bodyCamera.value.one_camera_sec_framerate = dataOil.camera_sec_framerate;
            bodyCamera.value.one_camera_sec_bitrate = dataOil.camera_sec_bitrate;
            bodyCamera.value.one_camera_type = dataOil.camera_type;
            bodyCamera.value.one_camera_sec_rtsp = dataOil.camera_sec_rtsp;
        } else {
            bodyCamera.value.two_camera_sec_id = dataOil.camera_sec_id;
            bodyCamera.value.two_camera_sec_name = dataOil.camera_sec_name;
            bodyCamera.value.two_camera_sec_hoststeam = dataOil.camera_sec_hoststeam;
            bodyCamera.value.two_camera_sec_framerate = dataOil.camera_sec_framerate;
            bodyCamera.value.two_camera_sec_bitrate = dataOil.camera_sec_bitrate;
            bodyCamera.value.two_camera_type = dataOil.camera_type;
            bodyCamera.value.two_camera_sec_rtsp = dataOil.camera_sec_rtsp;
        }
    }
    visible.value = true;
}
</script>
<template>
    <div>
        <Dialog v-model:visible="visible" modal :header="labelHeaderAdd" :style="{ width: '30rem' }">
            <div v-if="props.type == 'zone'">
                <div class="flex align-items-center gap-3 mb-3">
                    <label for="username" class="font-semibold w-22rem">กรอกชื่อ Zone</label>
                    <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodyZone.zone_name" />
                </div>
                <div class="pb-4">
                    <div class="flex align-items-center gap-3 mb-3">
                        <label for="maxstack" class="font-semibold w-22rem">maxstack</label>
                        <InputText id="maxstack" class="flex-auto" autocomplete="off" v-model="bodyZone.maxstack" />
                    </div>
                </div>
            </div>
            <div v-else-if="props.type == 'site'">
                <div class="flex align-items-center gap-3 mb-3">
                    <label for="username" class="font-semibold w-22rem">กรอกชื่อ Site</label>
                    <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodySite.site_name" />
                </div>
            </div>

            <div v-else>
                <div class="pb-4">
                    <p class="text-xl">เลือก Site</p>
                    <div class="flex align-items-center gap-3 mb-3">
                        <Dropdown :options="store.sites.data" optionLabel="site_name" optionValue="site_id" placeholder="เลือก Zone" class="w-full" v-model="bodyCamera.site_id"> </Dropdown>
                    </div>
                </div>
                <div class="pb-4">
                    <p class="text-xl">tower</p>
                    <div class="flex align-items-center gap-3 mb-3">
                        <label for="username" class="font-semibold w-22rem">tower name</label>
                        <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodyCamera.camera_main_name" />
                    </div>
                </div>
                <div class="pb-4">
                    <p class="text-xl">กล้องรอง 1</p>
                    <div class="flex align-items-center gap-3 mb-3" v-if="bodyCamera.one_camera_sec_id">
                        <label for="username" class="font-semibold w-22rem">กล้อง id </label>
                        <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodyCamera.one_camera_sec_id" disabled />
                    </div>
                    <div class="flex align-items-center gap-3 mb-3">
                        <label for="username" class="font-semibold w-22rem">กรอกชื่อกล้อง</label>
                        <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodyCamera.one_camera_sec_name" />
                    </div>
                    <div class="flex align-items-center gap-3 mb-3">
                        <label for="username" class="font-semibold w-22rem">กรอก framerate</label>
                        <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodyCamera.one_camera_sec_framerate" />
                    </div>
                    <div class="flex align-items-center gap-3 mb-3">
                        <label for="username" class="font-semibold w-22rem">กรอก bitrate</label>
                        <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodyCamera.one_camera_sec_bitrate" />
                    </div>
                    <div class="flex align-items-center gap-3 mb-3">
                        <label for="username" class="font-semibold w-22rem">กรอก hoststeam</label>
                        <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodyCamera.one_camera_sec_hoststeam" />
                    </div>
                    <div class="flex align-items-center gap-3 mb-3">
                        <label for="username" class="font-semibold w-22rem">กรอก link rtsp</label>
                        <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodyCamera.one_camera_sec_rtsp" />
                    </div>
                    <div class="flex align-items-center gap-3 mb-3">
                        <label for="username" class="font-semibold w-22rem">ประเภทกล้อง</label>
                        <Dropdown :options="store.cameraType" optionLabel="camera_type_name" optionValue="camera_type_id" placeholder="เลือกประเภท" class="w-full" v-model="bodyCamera.one_camera_type">
                        </Dropdown>
                    </div>
                </div>

                <div class="pb-4">
                    <p class="text-xl">กล้องรอง 2</p>
                    <div class="flex align-items-center gap-3 mb-3" v-if="bodyCamera.two_camera_sec_id">
                        <label for="username" class="font-semibold w-22rem">กล้อง id </label>
                        <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodyCamera.two_camera_sec_id" disabled />
                    </div>
                    <div class="flex align-items-center gap-3 mb-3">
                        <label for="username" class="font-semibold w-22rem">กรอกชื่อกล้อง</label>
                        <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodyCamera.two_camera_sec_name" />
                    </div>
                    <div class="flex align-items-center gap-3 mb-3">
                        <label for="username" class="font-semibold w-22rem">กรอก framerate</label>
                        <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodyCamera.two_camera_sec_framerate" />
                    </div>
                    <div class="flex align-items-center gap-3 mb-3">
                        <label for="username" class="font-semibold w-22rem">กรอก bitrate</label>
                        <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodyCamera.two_camera_sec_bitrate" />
                    </div>
                    <div class="flex align-items-center gap-3 mb-3">
                        <label for="username" class="font-semibold w-22rem">กรอก hoststeam</label>
                        <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodyCamera.two_camera_sec_hoststeam" />
                    </div>
                    <div class="flex align-items-center gap-3 mb-3">
                        <label for="username" class="font-semibold w-22rem">กรอก link rtsp</label>
                        <InputText id="username" class="flex-auto" autocomplete="off" v-model="bodyCamera.two_camera_sec_rtsp" />
                    </div>
                    <div class="flex align-items-center gap-3 mb-3">
                        <label for="username" class="font-semibold w-22rem">ประเภทกล้อง</label>
                        <Dropdown :options="store.cameraType" optionLabel="camera_type_name" optionValue="camera_type_id" placeholder="เลือกประเภท" class="w-full" v-model="bodyCamera.two_camera_type">
                        </Dropdown>
                    </div>
                </div>
            </div>
            <div class="flex justify-content-end gap-2">
                <Button type="button" label="ปิด" severity="secondary" @click="visible = false"></Button>
                <Button type="button" label="บันทึก" @click="saveData"></Button>
            </div>
        </Dialog>
        <OverlayPanel ref="op">
            <div class="flex flex-column h-full gap-3 overflow-auto scroll-main h-30rem" style="min-width: 400px">
                <div class="w-full justify-content-end text-right">
                    <Button
                        label="เพิ่มใหม่"
                        @click="
                            () => {
                                visible = !visible;
                                reset();
                            }
                        "
                    ></Button>
                </div>
                <!-- Site -->
                <DataTable
                    v-model:editingRows="editingRows"
                    :value="store.sites.data"
                    editMode="row"
                    dataKey="id"
                    tableStyle="min-width:20rem"
                    @row-edit-save="onRowEditSave"
                    v-if="props.type == 'site'"
                >
                    <Column field="site_id" header="Site ID" style="width: 20%">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" />
                        </template>
                    </Column>
                    <Column field="site_name" header="Site Name" style="width: 20%">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" />
                        </template>
                    </Column>

                    <Column :rowEditor="true" style="width: 10%; min-width: 8rem" bodyStyle="text-align:center"></Column>
                    <Column style="width: 10%; min-width: 8rem" bodyStyle="text-align:center">
                        <template #body="{ data }">
                            <Button class="p-2 btn-delete" @click="deleteData(data)"> <i class="pi pi-trash"></i></Button>
                        </template>
                    </Column>
                </DataTable>

                <!-- camera -->
                <DataTable v-model:editingRows="editingRows" :value="store.cameras.data" editMode="row" dataKey="id" @row-edit-save="onRowEditSave" v-if="props.type == 'camera'">
                    <Column field="camera_main_id" header="tower id" style="width: 20%">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" />
                        </template>
                    </Column>
                    <Column field="camera_main_name" header="tower name" style="width: 20%">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" />
                        </template>
                    </Column>
                    <Column field="site_id" header="site id" style="width: 20%">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" />
                        </template>
                    </Column>
                    <Column field="site_name" header="site name" style="width: 20%">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" />
                        </template>
                    </Column>
                    <Column style="width: 10%; min-width: 8rem" bodyStyle="text-align:center">
                        <template #body="{ data }">
                            <Button class="p-2 mr-2" style="background: orange; border: none" @click="editCamera(data)"> <i class="pi pi-cog"></i></Button>
                            <Button class="p-2 btn-delete" @click="deleteData(data)"> <i class="pi pi-trash"></i></Button>
                        </template>
                    </Column>
                </DataTable>
                <!-- Zone -->
                <DataTable v-model:editingRows="editingRows" :value="store.zones.data" editMode="row" dataKey="id" @row-edit-save="onRowEditSave" v-if="props.type == 'zone'">
                    <Column field="zone_id" header="Zone ID" style="width: 20%">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" />
                        </template>
                    </Column>
                    <Column field="zone_name" header="Zone Name" style="width: 20%">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" />
                        </template>
                    </Column>
                    <Column field="maxstack" header="maxstack" style="width: 20%">
                        <template #editor="{ data, field }">
                            <InputText v-model="data[field]" />
                        </template>
                    </Column>

                    <Column :rowEditor="true" style="width: 10%; min-width: 8rem" bodyStyle="text-align:center"></Column>
                    <Column style="width: 10%; min-width: 8rem" bodyStyle="text-align:center">
                        <template #body="{ data }">
                            <Button class="p-2 btn-delete" @click="deleteData(data)"> <i class="pi pi-trash"></i></Button>
                        </template>
                    </Column>
                </DataTable>
            </div>
        </OverlayPanel>
    </div>
</template>


<style>
/* ปรับความกว้างของ Scrollbar แนวตั้ง */
.scroll-main::-webkit-scrollbar {
    width: 7px; /* หรือค่าที่คุณต้องการ */
}

/* ปรับความสูงของ Scrollbar แนวนอน */
.scroll-main::-webkit-scrollbar:horizontal {
    height: 7px; /* หรือค่าที่คุณต้องการ */
}

.scroll-main::-webkit-scrollbar-thumb:hover {
    background: var(--gray-600);
}
/* Track */
.scroll-main::-webkit-scrollbar-track {
    box-shadow: inset 0 0 5px transparent;
    background: transparent;
    border-radius: 10px;
}

/* Handle */
.scroll-main::-webkit-scrollbar-thumb {
    background: gray;
    border-radius: 20px;
}

.btn-delete {
    background: red;
    border: none;
}
</style>



