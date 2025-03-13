import { defineStore } from 'pinia';
import Service from '../service/api';

function checkResponseApi(res) {
    if (res.status == 'success' || (res.code > 19999 && res.code < 30000)) {
        return true;
    } else {
        return false;
    }
}
function handlerErrorCatch(error) {
    const store = manageData();
    store.mockToast({ severity: 'error', detail: error.message, life: 3000 });
    return error.message;
}

function checkUndefined(body) {
    const keys = Object.keys(body);
    let status = false;
    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        if (!body[key]) {
            status = true;
            break;
        }
    }
    return status;
}
const service = new Service();
export const manageData = defineStore('manageData', {
    state: () => ({
        selected: undefined,
        selectMainCamera: undefined,
        selectSecCamera: undefined,
        showCanvas: false,
        selectImage: undefined,
        selectZoneWithModel: '',
        updateCanvas: false,
        bodyZonePointsPolygon: {
            data: [],
            reset() {
                this.data = [];
            },
            addData({ id, zone_id, polygons, object_config, image_id }) {
                if (zone_id && Array.isArray(polygons) && id && image_id) {
                    this.data.push({ id, zone_id, polygons, object_config: object_config || null, image_id });
                } else {
                    alert('bodyZonePointsPolygon ไม่ถูก');
                }
            }
        },
        updateImage: 0,
        typeCameraOnSelect: '',
        currentData: null,
        viewAllConfogs: false,
        backgroundImage: new Image(),
        switchImage: null,
        drawAllPolygons: null,
        typeManage: '',
        mockToast: null,
        image: {
            width: 1600,
            height: 900,
            url: ''
        },
        listPoints: [],
        points: [],
        testImage: '',
        sites: {
            loading: false,
            data: [],
            async getAll() {
                try {
                    this.loading = true;
                    const res = await service.get('/api/v1/main/site/get-data');
                    this.loading = false;
                    if (checkResponseApi(res)) {
                        this.data = res.response.data;
                        console.log(this.data);
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            async addSite(body) {
                try {
                    const res = await service.post('/api/v1/main/site/add-data', { ...body });
                    if (checkResponseApi(res)) {
                        await this.getAll();
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            async editSite(body) {
                try {
                    const res = await service.put('/api/v1/main/site/edit-data', { ...body });
                    if (checkResponseApi(res)) {
                        await this.getAll();
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            async deleteSite(body) {
                try {
                    const res = await service.delete('/api/v1/main/site/delete-data', { site_id: body.site_id });
                    if (checkResponseApi(res)) {
                        await this.getAll();
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            resetValue() {
                this.data = [];
            }
        },
        cameraType: [
            {
                camera_type_id: 'ptz',
                camera_type_name: 'ptz'
            },
            {
                camera_type_id: 'main',
                camera_type_name: 'main'
            }
        ],
        zones: {
            loading: false,
            data: [],
            async getAll() {
                try {
                    this.loading = true;
                    const res = await service.get('/api/v1/main/zone/get-data');
                    this.loading = false;
                    if (checkResponseApi(res)) {
                        this.data = res.response.data;
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            async addZone(body) {
                try {
                    const res = await service.post('/api/v1/main/zone/add-data', { ...body });
                    if (checkResponseApi(res)) {
                        await this.getAll();
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            async editZone(body) {
                try {
                    const res = await service.put('/api/v1/main/zone/edit-data', { ...body });
                    if (checkResponseApi(res)) {
                        await this.getAll();
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            async deleteZone(body) {
                try {
                    const res = await service.delete('/api/v1/main/zone/delete-data', { zone_id: body.zone_id });
                    if (checkResponseApi(res)) {
                        await this.getAll();
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            resetValue() {
                this.data = [];
            }
        },
        presets: {
            loading: false,
            data: [],
            async getAll(type) {
                try {
                    this.loading = true;
                    const res = await service.get(`/api/v1/main/preset/get-data?preset=${type ? type : 'true'}`);
                    this.loading = false;
                    if (checkResponseApi(res)) {
                        this.data = res.response.data;
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            async addPreset(body) {
                try {
                    const newBody = {
                        preset_name: body.preset_name,
                        camera_sec_id: body.camera_sec_id,
                        image_data: body.image_data
                    };
                    const checkBody = checkUndefined(newBody);
                    if (checkBody) {
                        throw new Error('Invalid Body data');
                    }
                    const res = await service.post('/api/v1/main/preset/add-data', { ...newBody });
                    if (checkResponseApi(res)) {
                        const store = manageData();
                        store.refreshDataCamera(body.camera_sec_id);
                        this.getAll();
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            async editPreset(body) {
                try {
                    const newBody = {
                        image_id: body.image_id,
                        preset_name: body.preset_name,
                        camera_sec_id: body.camera_sec_id,
                        image_data: body.image_data
                    };
                    const checkBody = checkUndefined(newBody);
                    if (checkBody) {
                        throw new Error('Invalid Body data');
                    }
                    const res = await service.put('/api/v1/main/preset/edit-data', { ...newBody });
                    if (checkResponseApi(res)) {
                        const store = manageData();
                        store.refreshDataCamera(body.camera_sec_id);
                        this.getAll();
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            async deletePreset(body) {
                try {
                    const newBody = {
                        image_id: body.image_id
                    };
                    const checkBody = checkUndefined(newBody);
                    if (checkBody) {
                        throw new Error('Invalid Body data');
                    }
                    const res = await service.delete('/api/v1/main/preset/delete-data', { ...newBody });
                    if (checkResponseApi(res)) {
                        const store = manageData();
                        store.refreshDataCamera(body.camera_sec_id);
                        this.getAll();
                        return true;
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            resetValue() {
                this.data = [];
            }
        },
        cameras: {
            loading: false,
            data: [],
            async getAll(id, type) {
                try {
                    let query = '';
                    if (type == 'match-zone-polygon' && id) {
                        query = '?camera_sec_id=' + id;
                    }
                    this.loading = true;
                    const res = await service.get('/api/v1/main/camera/get-data' + query);
                    this.loading = false;
                    if (checkResponseApi(res)) {
                        if (type == 'match-zone-polygon' && id) {
                            const find = this.data.find((x) => res.response.data.map((e) => e.camera_main_id).includes(x.camera_main_id));
                            for (let i = 0; i < res.response.data.length; i++) {
                                const dataCamera = res.response.data[i];
                                find.camera_main_id = dataCamera.camera_main_id;
                                find.camera_main_name = dataCamera.camera_main_name;
                                find.site_id = dataCamera.site_id;
                                find.site_name = dataCamera.site_name;
                                for (let ic = 0; ic < find.listCamera.length; ic++) {
                                    const camera = find.listCamera[ic];
                                    const findData = dataCamera.listCamera.find((x) => x.camera_sec_id == camera.camera_sec_id);
                                    if (findData) {
                                        camera.camera_sec_bitrate = findData.camera_sec_bitrate;
                                        camera.camera_sec_framerate = findData.camera_sec_framerate;
                                        camera.camera_sec_hoststeam = findData.camera_sec_hoststeam;
                                        camera.camera_sec_id = findData.camera_sec_id;
                                        camera.camera_sec_name = findData.camera_sec_name;
                                        camera.camera_sec_rtsp = findData.camera_sec_rtsp;
                                        camera.camera_type = findData.camera_type;
                                        camera.listImage = findData.listImage;
                                    }
                                }
                            }
                        } else {
                            this.data = res.response.data;
                        }
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            async addCamera(body) {
                try {
                    const res = await service.post('/api/v1/main/camera/add-data', { ...body });
                    if (checkResponseApi(res)) {
                        await this.getAll();
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            async editCamera(body) {
                try {
                    const newBody = {
                        site_id: body.site_id,
                        camera_main_id: body.camera_main_id,
                        camera_main_name: body.camera_main_name,
                        // กล้องสำรอง 1
                        one_camera_sec_id: body.one_camera_sec_id,
                        one_camera_sec_name: body.one_camera_sec_name,
                        one_camera_sec_hoststeam: body.one_camera_sec_hoststeam,
                        one_camera_sec_framerate: body.one_camera_sec_framerate,
                        one_camera_sec_bitrate: body.one_camera_sec_bitrate,
                        one_camera_type: body.one_camera_type,
                        one_camera_sec_rtsp: body.one_camera_sec_rtsp,
                        // กล้องสำรอง 2
                        two_camera_sec_id: body.two_camera_sec_id,
                        two_camera_sec_name: body.two_camera_sec_name,
                        two_camera_sec_hoststeam: body.two_camera_sec_hoststeam,
                        two_camera_sec_framerate: body.two_camera_sec_framerate,
                        two_camera_sec_bitrate: body.two_camera_sec_bitrate,
                        two_camera_type: body.two_camera_type,
                        two_camera_sec_rtsp: body.two_camera_sec_rtsp
                    };
                    const res = await service.put('/api/v1/main/camera/edit-data', { ...newBody });
                    if (checkResponseApi(res)) {
                        await this.getAll();
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },

            async deleteCamera(body) {
                try {
                    const res = await service.delete('/api/v1/main/camera/delete-data', { camera_main_id: body.camera_main_id });
                    if (checkResponseApi(res)) {
                        this.data = this.data.filter((x) => x.camera_main_id != body.camera_main_id);
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },

            async matchZoneCamera(body) {
                try {
                    const res = await service.patch('/api/v1/main/camera/match-zone-polygon', { ...body });
                    if (checkResponseApi(res)) {
                        await this.getAll(body.camera_sec_id, 'match-zone-polygon');
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            async updateImage(body) {
                try {
                    const res = await service.post('/api/v1/main/camera/update-image', { ...body });
                    if (checkResponseApi(res)) {
                        await this.getAll();
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            },
            resetValue() {
                this.data = [];
            }
        },
        listPtz: {
            loading: false,
            data: [],
            async getAll() {
                try {
                    this.loading = true;
                    const res = await service.get('/api/v1/main/api-preset/get-list-ptz');
                    this.loading = false;
                    if (checkResponseApi(res)) {
                        this.data = res.response.data;
                    }
                } catch (error) {
                    debugger;
                    return handlerErrorCatch(error);
                }
            }
        }
    }),
    actions: {
        async refreshDataCamera(camera_sec_id) {
            if (camera_sec_id) {
                await this.cameras.getAll(camera_sec_id, 'match-zone-polygon');
            } else {
                throw new Error('can not find camera_sec_id');
            }
        },
        async login({ user_login, user_password }) {
            try {
                if (!user_login || !user_password) {
                    throw new Error('cannot find username or password');
                }
                const res = await service.post('/api/v1/main/login', { user_login, user_password });
                if (checkResponseApi(res)) {
                    return res;
                }
            } catch (error) {
                handlerErrorCatch(error);
                return false;
            }
        },
        async deleteImage(body) {
            try {
                const res = await service.delete('/api/v1/main/camera/delete-image', { image_id: body.image_id });
                if (checkResponseApi(res)) {
                    for (let i = 0; i < this.cameras.data.length; i++) {
                        const data = this.cameras.data[i];
                        for (let ix = 0; ix < data.listCamera.length; ix++) {
                            const camera = data.listCamera[ix];
                            camera.listImage = camera.listImage.filter((x) => x.image_id != body.image_id);
                        }
                    }
                    return true;
                } else {
                    return false;
                }
            } catch (error) {
                handlerErrorCatch(error);
                return false;
                debugger;
            }
        },
        async controlPTZ(body) {
            try {
                const newBody = { command: body.command, speed: body.speed, cameraIndexCode: body.cameraIndexCode, presetIndex: body.presetIndex, action: body.action };
                const res = await service.post('/api/v1/main/api-preset/control-ptz', { ...newBody });
                if (checkResponseApi(res)) {
                    return true;
                } else {
                    return false;
                }
            } catch (error) {
                handlerErrorCatch(error);
                return false;
                debugger;
            }
        },
        async getLinkLiveView(cameraIndex) {
            try {
                const newBody = { cameraIndex: cameraIndex };
                const res = await service.post('/api/v1/main/api-preset/get-link-live-view', { ...newBody });
                if (checkResponseApi(res)) {
                    return res.response.data;
                } else {
                    return false;
                }
            } catch (error) {
                handlerErrorCatch(error);
                return false;
                debugger;
            }
        },
        async searchPreset(body) {
            try {
                const res = await service.post('/api/v1/main/api-preset/search-preset', { cameraIndexCode: body.cameraIndexCode });
                if (checkResponseApi(res)) {
                    if (!res.response.data?.total) {
                        return { total: 0, list: [] };
                    } else {
                        return res.response.data;
                    }
                } else {
                    return { total: 0, list: [] };
                }
            } catch (error) {
                handlerErrorCatch(error);
                return false;
                debugger;
            }
        },
        async managePreset(body) {
            try {
                const newBody = {
                    presetIndex: body.presetIndex, //120 - 140
                    presetName: body.presetName,
                    cameraIndexCode: body.cameraIndexCode
                };
                const res = await service.post('/api/v1/main/api-preset/manage-preset', { ...newBody });
                if (checkResponseApi(res)) {
                    return true;
                } else {
                    return false;
                }
            } catch (error) {
                handlerErrorCatch(error);
                return false;
                debugger;
            }
        },
        async deletePreset(body) {
            try {
                const newBody = {
                    cameraIndexCode: body.cameraIndexCode,
                    presetIndex: body.presetIndex
                };
                const res = await service.delete('/api/v1/main/api-preset/delete-preset', { ...newBody });
                if (checkResponseApi(res)) {
                    return true;
                } else {
                    return false;
                }
            } catch (error) {
                handlerErrorCatch(error);
                return false;
                debugger;
            }
        },
        async getImageOnly({ image_id }) {
            try {
                const res = await service.post('/api/v1/main/camera/get-image-only', { image_id });
                if (checkResponseApi(res)) {
                    return res.response.data;
                } else {
                    return false;
                }
            } catch (error) {
                handlerErrorCatch(error);
                return false;
                debugger;
            }
        },
        async checkUpdateImage({ hash_image_key }) {
            try {
                const res = await service.post('/api/v1/main/camera/check-update-image', { hash_image_key });
                if (checkResponseApi(res)) {
                    return res.response.data;
                } else {
                    return false;
                }
            } catch (error) {
                handlerErrorCatch(error);
                return false;
                debugger;
            }
        },
        async updateAndGetImage(body) {
            try {
                const newBody = {
                    cameraIndex: body.cameraIndex,
                    camera_sec_name: body.camera_sec_name
                };
                const res = await service.post('/api/v1/main/api-preset/update-get-image', { ...newBody });
                if (checkResponseApi(res)) {
                    return true;
                } else {
                    return false;
                }
            } catch (error) {
                handlerErrorCatch(error);
                return false;
                debugger;
            }
        }
    }
});
