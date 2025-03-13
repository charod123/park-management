<template>
    <Button label="Export JSON" @click="exportShapes" />
</template>

<script>
export default {
    name: 'ExportButton',
    props: ['shapes'],

    methods: {
        exportShapes() {
            const json = JSON.stringify(this.shapes, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'shapes.json';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }
};
</script>
