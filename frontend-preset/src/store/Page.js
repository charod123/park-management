import { defineStore } from 'pinia';

export const PageUseStore = defineStore('PageUseStore', {
    state: () => ({
        tab: { title: '', content: '', key: '' },
        data: null,

        tabLists: {
            data: [],
            findPageCurrent(key) {
                const find = this.data.findIndex((x) => x.key == key);
                return find;
            },
            removePageInDataPage(key) {
                const findIndex = this.findPageCurrent(key);
                if (findIndex >= 0) {
                    this.data.splice(findIndex, 1); // ใช้ 1 เพื่อลบ 1 องค์ประกอบที่ตำแหน่ง findIndex
                }
            },
            findLastIndex() {
                return this.data.length - 1;
            },
            findIndexNextPage(key) {
                const find = this.findPageCurrent(key);
                if (find === -1 && this.findLastIndex() == -1) {
                    return null;
                }
                if (this.findLastIndex() == 0) {
                    return this.data[0];
                }
                if (this.data[find + 1]) {
                    return this.data[find + 1];
                }
                if (this.data[find - 1]) {
                    return this.data[find - 1];
                }

                return null;
            }
        }
    }),
    actions: {}
});
