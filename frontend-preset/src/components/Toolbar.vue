<template>
    <div class="toolbar flex flex-column gap-3">
        <Button label="Select" @click="$emit('selectTool', 'select')" />
        <Button label="Rectangle" @click="$emit('selectTool', 'rectangle')" />
        <Button label="Circle" @click="$emit('selectTool', 'circle')" />
        <Button label="Text" @click="$emit('selectTool', 'text')" />
        <!-- Add font family selection -->
        <Dropdown v-model="selectFont" v-if="currentTool === 'text'" :options="fontOptions" optionLabel="label" optionValue="value" @change="onFontChange" placeholder="Select Font" class="mt-2" />
    </div>
</template>

<script>
export default {
    name: 'Toolbar',

    props: {
        currentTool: String
    },
    data() {
        return {
            selectFont: '',
            fontOptions: [
                { label: 'Arial', value: 'Arial' },
                { label: 'Times New Roman', value: 'Times New Roman' },
                { label: 'Courier New', value: 'Courier New' },
                { label: 'Kanit', value: 'Kanit' },
                { label: 'Chakra Petch', value: 'Chakra Petch' }
            ]
        };
    },
    methods: {
        onFontChange(event) {
            this.$emit('selectFont', event.value);
        }
    }
};
</script>

<style>
.toolbar {
    width: 200px;
    padding: 10px;
    background-color: #f5f5f5;
    border-right: 1px solid #ccc;
}
</style>
