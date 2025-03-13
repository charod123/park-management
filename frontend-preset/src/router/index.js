import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            name: 'login',
            component: () => import('@/pages/login.vue')
        },
        {
            path: '/config',
            name: 'config',
            component: () => import('@/pages/backup/config.vue')
        },
        {
            path: '/preset',
            name: 'preset',
            component: () => import('@/pages/backup/preset.vue')
        },
        {
            path: '/config2',
            name: 'config2',
            component: () => import('@/components/Canvas.vue')
        },
        {
            path: '/smart-ads',
            name: 'smartads',
            component: () => import('@/pages/custom-smart-ads/index.vue')
        },
        {
            path: '/manage-config',
            name: 'manageConfig',
            component: () => import('@/pages/manage/index.vue')
        },

        {
            path: '/:NotFound(.*)*',
            name: 'NotFound',
            component: () => import('../Pages/Notfound/index.vue')
        }
    ]
});

export default router;
