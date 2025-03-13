<template>
    <div>
        <svg @mousedown="onMouseDown" @mousemove="onMouseMove" @mouseup="onMouseUp" class="drawing-canvas" :width="width" :height="height">
            <rect
                v-for="(shape, index) in shapes"
                :key="index"
                v-show="shape.type === 'rectangle'"
                :x="shape.x"
                :y="shape.y"
                :width="shape.width"
                :height="shape.height"
                fill="transparent"
                stroke="blue"
            />
            <circle v-for="(shape, index) in shapes" :key="index" v-show="shape.type === 'circle'" :cx="shape.cx" :cy="shape.cy" :r="shape.radius" fill="transparent" stroke="red" />
            <text v-for="(shape, index) in shapes" :key="index" v-show="shape.type === 'text'" :x="shape.x" :y="shape.y" :font-family="shape.fontFamily" fill="black">{{ shape.text }}</text>
            <!-- Temporary shape for preview -->
            <rect
                v-if="drawing && currentShape && currentShape.type === 'rectangle'"
                :x="currentShape.x"
                :y="currentShape.y"
                :width="currentShape.width"
                :height="currentShape.height"
                fill="transparent"
                stroke="blue"
                stroke-dasharray="5,5"
            />
            <circle
                v-if="drawing && currentShape && currentShape.type === 'circle'"
                :cx="currentShape.cx"
                :cy="currentShape.cy"
                :r="currentShape.radius"
                fill="transparent"
                stroke="red"
                stroke-dasharray="5,5"
            />
            <text v-if="drawing && currentShape && currentShape.type === 'text'" :x="currentShape.x" :y="currentShape.y" :font-family="currentShape.fontFamily" fill="black">
                {{ currentShape.text }}
            </text>
        </svg>
    </div>
</template>

<script>
export default {
    name: 'DrawingTool',
    props: ['shapes', 'tool', 'fontFamily', 'width', 'height'],
    data() {
        return {
            drawing: false,
            currentShape: null,
            startX: 0,
            startY: 0
        };
    },
    watch: {
        tool(newTool) {
            if (newTool !== 'text') {
                this.drawing = false;
                this.currentShape = null;
            }
        }
    },
    methods: {
        onMouseDown(event) {
            if (this.tool === 'select') return;
            this.drawing = true;
            this.startX = event.offsetX;
            this.startY = event.offsetY;
            if (this.tool === 'text') {
                const text = prompt('Enter text:');
                if (text) {
                    this.currentShape = {
                        type: 'text',
                        x: this.startX,
                        y: this.startY,
                        text: text,
                        fontFamily: this.fontFamily
                    };
                    this.$emit('addShape', this.currentShape);
                    this.drawing = false;
                    this.currentShape = null;
                }
            } else {
                this.currentShape = {
                    type: this.tool,
                    x: this.startX,
                    y: this.startY,
                    width: 0,
                    height: 0,
                    radius: 0
                };
            }
        },
        onMouseMove(event) {
            if (!this.drawing || this.tool === 'text') return;
            const currentX = event.offsetX;
            const currentY = event.offsetY;
            if (this.currentShape.type === 'rectangle') {
                this.currentShape.width = currentX - this.startX;
                this.currentShape.height = currentY - this.startY;
            } else if (this.currentShape.type === 'circle') {
                const dx = currentX - this.startX;
                const dy = currentY - this.startY;
                this.currentShape.radius = Math.sqrt(dx * dx + dy * dy);
                this.currentShape.cx = this.startX;
                this.currentShape.cy = this.startY;
            }
        },
        onMouseUp() {
            if (!this.drawing || this.tool === 'text') return;
            this.drawing = false;
            this.$emit('addShape', this.currentShape);
            this.currentShape = null;
        }
    }
};
</script>

<style>
.drawing-canvas {
    width: 100%;
    height: 100%;
}
</style>
