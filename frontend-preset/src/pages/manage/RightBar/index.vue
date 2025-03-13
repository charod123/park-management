<script setup>
import { PageUseStore } from '../../../store';
import RightBarConfig from './RightBarConfig.vue';
import RightBarPreset from './RightBarPreset.vue';
const storePage = PageUseStore();
</script>
<template>
    <RightBarConfig v-if="storePage.tab.key == 'config'"></RightBarConfig>
    <RightBarPreset v-if="storePage.tab.key == 'preset'"></RightBarPreset>
</template>

<style></style>
