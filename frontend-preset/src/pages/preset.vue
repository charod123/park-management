<script setup>
import { computed, onBeforeMount, onMounted, onUnmounted, ref, watch } from 'vue';
import { useToast } from 'primevue/usetoast';
import { manageData } from '../store/manageData';
import { useConfirm } from 'primevue/useconfirm';
const speed = ref(40);
const store = manageData();
const zoom = ref(40);
const op = ref();
const toast = useToast();
const showLiveView = ref(true);
const loadingPanel = ref(false);
const oPlugin = ref();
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

const iWind = ref(0);

async function initPlugin() {
    if (oPlugin.value) {
        await oPlugin.value.JS_SetWindowControlCallback({
            windowEventSelect: function (iWndIndex) {
                //插件选中窗口回调
                iWind.value = iWndIndex;
                console.log(iWndIndex);
            },
            pluginErrorHandler: function (iWndIndex, iErrorCode, oError) {
                //插件错误回调
                console.log(iWndIndex, iErrorCode, oError);
            },
            windowEventOver: function (iWndIndex) {
                //鼠标移过回调
                //console.log(iWndIndex);
            },
            windowEventOut: function (iWndIndex) {
                //鼠标移出回调
                //console.log(iWndIndex);
            },
            windowEventUp: function (iWndIndex) {
                //鼠标mouseup事件回调
                //console.log(iWndIndex);
            },
            windowFullCcreenChange: function (bFull) {
                //全屏切换回调
                console.log(bFull);
            },
            firstFrameDisplay: function (iWndIndex, iWidth, iHeight) {
                //首帧显示回调
                //console.log(iWndIndex, iWidth, iHeight);
            },
            performanceLack: function () {
                //性能不足回调
            }
        });
        await oPlugin.value
            .JS_SetOptions({
                //bSupportSound: false  //是否支持音频，默认支持
                //bSupporDoubleClickFull: false  //是否双击窗口全屏，默认支持
            })
            .then(function () {
                console.log('JS_SetOptions');
            });
    }
}

let timeoutGetAPI = null;
async function realplay(newUrl) {
    loadingPanel.value = true;
    if (oPlugin.value) {
        await stopLiveView();
    }
    if (oPlugin.value._checkPlay(iWind.value) == 0) {
        console.log('already playing');
        return;
    }
    var curUrl = newUrl; //预览URL
    var streamSecrtKey = ''; //码流密钥
    var url = '',
        playUrl = '';
    if (!curUrl) {
        alert('Please input previewUrl.');
        return;
    }
    if (curUrl) {
        url = curUrl;
    } else {
        alert('The format of the Preview Url is incorrect.');
        return;
    }
    //设置码流秘钥
    if ('' != streamSecrtKey) {
        oPlugin.value.JS_SetSecretKey(iWind.value, streamSecrtKey);
    }
    oPlugin.value
        .JS_Play(
            url,
            {
                playURL: url,
                auth: '',
                mode: 'media', //流媒体需要该参数
                token: ''
            },
            iWind.value
        )
        .then(
            async function () {
                loadingPanel.value = false;
                console.log('realplay success');
            },
            function () {
                console.log('realplay failed');
                clearTimeout(timeoutGetAPI);
                timeoutGetAPI = setTimeout(async () => {
                    console.log('โหลดใหม่');
                    if (store.selected && store.selected.cameraIndex) {
                        await getUrlWs();
                    }
                }, 5 * 1000);
            }
        );
}

async function stopLiveView() {
    // await oPlugin.value.JS_DestroyWorker().then(function () {
    //     console.log('DestroyWorker success');
    // });
    // await oPlugin.value.JS_DestroyPlugin().then(function () {
    //     console.log('DestroyPlugin success');
    // });
    await oPlugin.value.JS_StopRealPlayAll().then(function () {
        console.log('StopRealPlayAll success');
    });
    if (oPlugin.value._checkPlay(iWind.value) == 0) {
        oPlugin.value.JS_Stop(iWind.value).then(
            function () {
                console.log('stop success');
            },
            function () {
                var html = 'stop failed';
                document.getElementById('error').innerHTML = '<div>' + html + '</div>';
                console.log('stop failed');
            }
        );
    }

    // oPlugin.value._closeStreamAndDestroy().then(function () {
    //     console.log('closeStreamAndDestroy success');
    // });
}

//   document.addEventListener("DOMContentLoaded", function () {
//     const queryParams = new URLSearchParams(window.location.search);
//     const streamId = queryParams.get("id"); // ใช้ชื่อ param ที่ต้องการ
//     realplay();
//   });

window.onresize = function () {
    const el = document.getElementById('box-play');
    oPlugin.value.JS_Resize(1600, 900).then(
        function () {
            console.log('JS_Resize success');
        },
        function () {
            console.log('JS_Resize failed');
        }
    );
};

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

async function initLiveView() {
    if (oPlugin.value) {
        await stopLiveView(); // Make sure to cleanup before initializing again
    }
    const el = document.getElementById('box-play');
    oPlugin.value = new JSPlugin({
        szId: 'playWind',
        iWidth: 1600,
        iHeight: 900,
        iMaxSplit: 1,
        iCurrentSplit: 1,
        szBasePath: '/dist',
        oStyle: {
            border: '#343434',
            borderSelect: '',
            background: '#4C4B4B'
        }
    });
    console.log(oPlugin.value);
    await initPlugin();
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
onMounted(async () => {
    getLastSpeedAndLastZoom();
    await initLiveView();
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

async function getUrlWs() {
    const dataLink = await store.getLinkLiveView(store.selected.cameraIndex);
    if (!dataLink) {
        return toast.add({ severity: 'warn', detail: 'get link live view filed', life: 3000 });
    }

    showLiveView.value = true;
    loadingPanel.value = true;
    await realplay(dataLink.url);
}
watch(
    () => store.selected,
    async (newVal) => {
        if (newVal && newVal.cameraIndex) {
            await getUrlWs();
            // oPlugin.value._closeStreamAndDestroy().then(function () {
            //     console.log('closeStreamAndDestroy success');
            // });
        } else {
        }
    },
    { deep: true }
);
</script>

<template>
    <div class="overflow-auto" style="max-height: calc(100vh - 10rem); height: calc(100vh - 2rem)">
        <div class="card h-full overflow-auto p-3 flex align-items-center justify-content-center" id="box-play" style="width: 1630px; max-height: 930px; background: darkgrey">
            <img src="/images/loading-c.gif" alt="" class="h-20rem text-center" v-if="loadingPanel" />
            <div id="playWind" style="width: 1600px; height: 900px" :style="{ display: loadingPanel ? 'none' : '' }" v-if="showLiveView"></div>
            <!-- <iframe
                :src="`http://49.0.81.128:9095/?id=${store.selected.camera_sec_name}`"
                frameborder="0"
                style="width: 100%; height: 100%"
                v-if="store.selected && store.selected.camera_sec_name"
            ></iframe> -->
        </div>

        <!--  -->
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
