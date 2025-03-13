import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/config',
            name: 'config',
            component: () => import('@/pages/config.vue')
        }, 
        {
            path: '/config2',
            name: 'config2',
            component: () => import('@/components/Canvas.vue')
        },
        {
            path: '/:NotFound(.*)*',
            name: 'NotFound',
            component: () => import('../Pages/Notfound/index.vue')
        }
    ]
});

export default router;
