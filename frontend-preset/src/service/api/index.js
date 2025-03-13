import axios from 'axios';
import { manageData } from '../../store/manageData';

let timeout = null;
let pord = false;
function returnDefaultError(error) {
    const store = manageData();
    store.mockToast({ severity: 'error', detail: error.response, life: 3000 });
    return {
        status: 'error',
        code: error.response.status,
        message: error.response,
        response: {
            data: []
        }
    };
}

export default class Service {
    constructor() {
        this.axiosInstance = axios.create({
            // baseURL: pord ? 'http://192.168.32.1:8088' : 'http://localhost:3004',
            baseURL: pord ? 'http://49.0.81.128:9091' : 'http://localhost:3005',
            // baseURL: pord ? 'http://49.0.81.128:9091' : 'http://localhost:3005',
            // baseURL: pord ? 'http://49.0.82.234:8086' : 'http://localhost:3005',
            timeout: 120000
        });
    }

    async post(url, data) {
        return this.sendRequest('post', url, data);
    }

    async put(url, data) {
        return this.sendRequest('put', url, data);
    }

    async patch(url, data) {
        return this.sendRequest('patch', url, data);
    }

    async delete(url, data) {
        return this.sendRequest('delete', url, data);
    }

    async get(url) {
        return this.sendRequest('get', url);
    }

    async auth(url, data) {
        return this.axiosInstance
            .post(url, data, {
                headers: {
                    'Content-Type': 'application/json'
                }
            })
            .then((result) => result.data)
            .catch((error) => this.handleRequestError(error));
    }

    async uploadImage(url, files = [], full_path, id) {
        try {
            const formData = new FormData();
            if (full_path) formData.append('full_path', full_path);
            if (id) formData.append('id', id);

            for (let i = 0; i < files.length; i++) {
                formData.append('file', files[i]);
            }

            const headers = {
                'Content-Type': 'multipart/form-data'
            };

            const response = await this.axiosInstance.post(url, formData, { headers });
            return response.data;
        } catch (error) {
            return this.handleRequestError(error);
        }
    }

    async sendRequest(method, url, data) {
        try {
            let config = {
                headers: {
                    'x-access-token': localStorage.getItem('token'),
                    'Content-Type': 'application/json'
                }
            };

            function checkMethod() {
                if (method.toLowerCase() === 'get') {
                    return [config];
                }
                if (method.toLowerCase() === 'delete') {
                    return [{ params: data, ...config }];
                } else {
                    return [data, config];
                }
            }
            const resultCheck = checkMethod();
            const result = await this.axiosInstance[method](url, ...resultCheck);

            if (result) {
                return result.data;
            }
        } catch (error) {
            return this.handleRequestError(error);
        }
    }

    handleRequestError(error) {
        const store = manageData();
        debugger;
        console.log('error', error.response.data);
        if (error.response.status == 403 || error.response.status == 401) {
            clearTimeout(timeout);
            const message = error.response.data.message || 'หมดเวลาการเข้าใช้ระบบ !';
            store.mockToast({ severity: 'warn', detail: message, life: 3000 });
            timeout = setTimeout(() => {
                window.location.href = window.location.origin;
            }, 1000);
            return error.response.data;
        }
        if (error.response.status == 400) {
            const message = error.response.data.message || 'ส่งคำขอผิดพลาด';
            store.mockToast({ severity: 'warn', detail: message, life: 3000 });
            return error.response.data;
        }
        if (error.response.status == 401) {
            const message = error.response.data.message || 'หมดเวลาใช้งาน';
            store.mockToast({ severity: 'warn', detail: message, life: 3000 });
            timeout = setTimeout(() => {
                window.location.href = window.location.origin;
            }, 1000);
            return error.response.data;
        }
        if (error.response.status == 501) {
            const message = error.response.data.message || 'มีบางอย่างผิดพลาดทำให้ไม่สามารถดำเนินการได้';
            store.mockToast({ severity: 'error', detail: message, life: 3000 });
            return error.response.data;
        }
        if (error.response.status == 500) {
            const message = error.response.data.message || 'อินเตอร์เน็ตเซิฟเวอร์มีปัญหา ! กรุณาลองใหม่อีกครั้ง';
            store.mockToast({ severity: 'error', detail: message, life: 3000 });
            return error.response.data;
        }
        return returnDefaultError(error);
    }
}
