<script setup>
import { PageUseStore } from '../../../store';
import LeftBarConfig from './LeftBarConfig.vue';
import LeftBarPreset from './LeftBarPreset.vue';
const storePage = PageUseStore();
</script>
<template>
    <LeftBarConfig v-if="storePage.tab.key == 'config'"></LeftBarConfig>
    <LeftBarPreset v-if="storePage.tab.key == 'preset'"></LeftBarPreset>
</template>

<style></style>
