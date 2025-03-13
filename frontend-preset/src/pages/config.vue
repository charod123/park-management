<script setup>
import { onBeforeMount, onMounted, ref, watch } from 'vue';
import { useToast } from 'primevue/usetoast';
import { manageData } from '../store/manageData';
import { useConfirm } from 'primevue/useconfirm';
const store = manageData();
const confirm = useConfirm();
const toast = useToast();
onBeforeMount(() => {
    store.mockToast = ({ detail, severity, life }) => {
        return toast.add({ severity: severity, detail: detail, life: life });
    };
});
const loadingImage = ref(false);

function switchImage() {
    store.showCanvas = false;
    setTimeout(() => {
        store.showCanvas = true;
    }, 500);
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

    store.selectImage = item;
    store.bodyZonePointsPolygon.reset();
    store.points = [];
    if (item.image_data) {
        const findSize = new Image();
        findSize.src = item.image_data;
        findSize.onload = function () {
            store.image.width = 1600;
            store.image.height = 900;
            store.image.url = item.image_data;
            switchImage();
        };
    } else {
        store.image.url = '/images/community_1677564717922_Bangnacarpark.webp';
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
        store.selectSecCamera = undefined;
    },
    {
        deep: true
    }
);
</script>

<template>
    <div class="overflow-hidden w-full" style="max-height: calc(100vh - 10rem); height: calc(100vh - 2rem)">
        <div class="flex gap-2 pb-2" v-if="store.selectSecCamera">
            <div
                v-for="item in store.selectSecCamera.listImage"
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
        <div class="flex box-main overflow-auto w-full h-full">
            <div class="card h-full w-full overflow-auto">
                <Canvas
                    :width="store.image.width"
                    :height="store.image.height"
                    :image="store.image.url"
                    v-if="store.showCanvas && store.selectImage"
                    :update="store.updateCanvas"
                    @updateStatus="store.updateCanvas = false"
                ></Canvas>
                <!-- <iframe src="http://localhost:5173/config2" frameborder="0" style="width: 100%; height: 100%" v-if="store.showCanvas"></iframe> -->
            </div>
        </div>
    </div>
</template>

<style scoped></style>
