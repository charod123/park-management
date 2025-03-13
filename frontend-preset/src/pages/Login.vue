<script setup>
import { useToast } from 'primevue/usetoast';
import { onBeforeMount, ref } from 'vue';
import { useRouter } from 'vue-router';
import { manageData } from '../store/manageData';

const user_name = ref('');
const user_password = ref('');
const router = useRouter();
const store = manageData();
const toast = useToast();
onBeforeMount(() => {
    store.mockToast = ({ detail, severity, life }) => {
        return toast.add({ severity: severity, detail: detail, life: life });
    };
});
async function login() {
    try {
        const res = await store.login({ user_login: user_name.value, user_password: user_password.value });
        if (!res || res.code !== '20101' || !res.response.data?.token) {
            return toast.add({ detail: 'login fail', life: 2000, severity: 'error' });
        }

        localStorage.setItem('token', res.response.data?.token);
        toast.add({ detail: 'login success', life: 2000, severity: 'success' });
        return router.push('/manage-config');
    } catch (error) {
        throw new Error(error.message);
    }
}
</script>

<template>
    <div class="surface-ground flex align-items-center justify-content-center min-h-screen min-w-screen overflow-hidden">
        <div class="flex flex-column align-items-center justify-content-center">
            <div style="border-radius: 56px; padding: 0.3rem; background: linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)">
                <div class="w-full surface-card py-8 px-5 sm:px-8" style="border-radius: 53px">
                    <div class="text-center mb-5">
                        <div class="text-900 text-3xl font-medium mb-3">Welcome</div>
                        <span class="text-600 font-medium">Sign in to continue</span>
                    </div>

                    <div>
                        <label for="email1" class="block text-900 text-xl font-medium mb-2">Username</label>
                        <InputText id="email1" type="text" placeholder="Email address" class="w-full md:w-30rem mb-5" style="padding: 1rem" v-model="user_name" />

                        <label for="password1" class="block text-900 font-medium text-xl mb-2">Password</label>
                        <Password id="password1" v-model="user_password" placeholder="Password" :toggleMask="true" class="w-full mb-3" inputClass="w-full" :inputStyle="{ padding: '1rem' }"></Password>

                        <Button label="Sign In" class="w-full p-3 text-xl" @click="login"></Button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.pi-eye {
    transform: scale(1.6);
    margin-right: 1rem;
}

.pi-eye-slash {
    transform: scale(1.6);
    margin-right: 1rem;
}
</style>
