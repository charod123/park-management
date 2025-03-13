<template>
    <div id="app">
        <TopMenu @save="saveShapes" @undo="undoAction" @redo="redoAction" />
        <div class="workspace flex">
            <Toolbar @selectTool="selectTool" @selectFont="selectFont" :currentTool="selectedTool" />
            <div ref="drawingArea" class="drawing-area">
                <input type="file" @change="onFileChange" />
                <div
                    v-if="backgroundImage"
                    :style="{ backgroundImage: 'url(' + backgroundImage + ')', width: backgroundSize.width + 'px', height: backgroundSize.height + 'px' }"
                    class="background-container"
                ></div>
                <DrawingTool :shapes="shapes" :tool="selectedTool" :fontFamily="selectedFont" @addShape="addShape" :width="backgroundSize.width" :height="backgroundSize.height" />
            </div>
        </div>
        <ExportButton :shapes="shapes" />
    </div>
</template>

<script>
import TopMenu from '../../components/TopMenu.vue';
import Toolbar from '../../components/Toolbar.vue';
import DrawingTool from '../../components/DrawingTool.vue';
import ExportButton from '../../components/ExportButton.vue';

export default {
    name: 'App',
    components: {
        TopMenu,
        Toolbar,
        DrawingTool,
        ExportButton
    },
    data() {
        return {
            backgroundImage: null,
            shapes: [],
            selectedTool: 'select',
            selectedFont: 'Arial',
            history: [],
            redoStack: [],
            backgroundSize: { width: 800, height: 600 } // Default size
        };
    },
    methods: {
        selectTool(tool) {
            this.selectedTool = tool;
        },
        selectFont(font) {
            this.selectedFont = font;
        },
        addShape(shape) {
            this.shapes.push(shape);
            this.history.push(JSON.stringify(this.shapes));
            this.redoStack = []; // Clear the redo stack on new action
        },
        saveShapes() {
            const json = JSON.stringify(this.shapes, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'shapes.json';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        },
        undoAction() {
            if (this.history.length > 1) {
                this.redoStack.push(this.history.pop());
                this.shapes = JSON.parse(this.history[this.history.length - 1]);
            }
        },
        redoAction() {
            if (this.redoStack.length > 0) {
                this.history.push(this.redoStack.pop());
                this.shapes = JSON.parse(this.history[this.history.length - 1]);
            }
        },
        onFileChange(event) {
            const file = event.target.files[0];
            if (file) {
                this.backgroundImage = URL.createObjectURL(file);

                const img = new Image();
                img.onload = () => {
                    this.backgroundSize.width = img.width;
                    this.backgroundSize.height = img.height;
                };
                img.src = this.backgroundImage;
            }
        }
    },
    mounted() {
        this.history.push(JSON.stringify(this.shapes));
    }
};
</script>

<style>
.workspace {
    display: flex;
}
.drawing-area {
    position: relative;
    flex: 1;
    border: 1px solid #ccc;
}
.background-container {
    position: absolute;
    top: 0;
    left: 0;
    background-size: cover;
    background-position: center;
    z-index: -1;
}
.workspace {
    display: flex;
}
.drawing-area {
    position: relative;
    flex: 1;
    height: 600px;
    border: 1px solid #ccc;
}
.background-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-size: cover;
    background-position: center;
    z-index: -1;
}
@import url('https://fonts.googleapis.com/css2?family=Kanit:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap');

.kanit-thin {
    font-family: 'Kanit', sans-serif;
    font-weight: 100;
    font-style: normal;
}

.kanit-extralight {
    font-family: 'Kanit', sans-serif;
    font-weight: 200;
    font-style: normal;
}

.kanit-light {
    font-family: 'Kanit', sans-serif;
    font-weight: 300;
    font-style: normal;
}

.kanit-regular {
    font-family: 'Kanit', sans-serif;
    font-weight: 400;
    font-style: normal;
}

.kanit-medium {
    font-family: 'Kanit', sans-serif;
    font-weight: 500;
    font-style: normal;
}

.kanit-semibold {
    font-family: 'Kanit', sans-serif;
    font-weight: 600;
    font-style: normal;
}

.kanit-bold {
    font-family: 'Kanit', sans-serif;
    font-weight: 700;
    font-style: normal;
}

.kanit-extrabold {
    font-family: 'Kanit', sans-serif;
    font-weight: 800;
    font-style: normal;
}

.kanit-black {
    font-family: 'Kanit', sans-serif;
    font-weight: 900;
    font-style: normal;
}

.kanit-thin-italic {
    font-family: 'Kanit', sans-serif;
    font-weight: 100;
    font-style: italic;
}

.kanit-extralight-italic {
    font-family: 'Kanit', sans-serif;
    font-weight: 200;
    font-style: italic;
}

.kanit-light-italic {
    font-family: 'Kanit', sans-serif;
    font-weight: 300;
    font-style: italic;
}

.kanit-regular-italic {
    font-family: 'Kanit', sans-serif;
    font-weight: 400;
    font-style: italic;
}

.kanit-medium-italic {
    font-family: 'Kanit', sans-serif;
    font-weight: 500;
    font-style: italic;
}

.kanit-semibold-italic {
    font-family: 'Kanit', sans-serif;
    font-weight: 600;
    font-style: italic;
}

.kanit-bold-italic {
    font-family: 'Kanit', sans-serif;
    font-weight: 700;
    font-style: italic;
}

.kanit-extrabold-italic {
    font-family: 'Kanit', sans-serif;
    font-weight: 800;
    font-style: italic;
}

.kanit-black-italic {
    font-family: 'Kanit', sans-serif;
    font-weight: 900;
    font-style: italic;
}
@import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600;1,700&family=Kanit:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap');
.chakra-petch-light {
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 300;
    font-style: normal;
}

.chakra-petch-regular {
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 400;
    font-style: normal;
}

.chakra-petch-medium {
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 500;
    font-style: normal;
}

.chakra-petch-semibold {
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 600;
    font-style: normal;
}

.chakra-petch-bold {
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 700;
    font-style: normal;
}

.chakra-petch-light-italic {
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 300;
    font-style: italic;
}

.chakra-petch-regular-italic {
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 400;
    font-style: italic;
}

.chakra-petch-medium-italic {
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 500;
    font-style: italic;
}

.chakra-petch-semibold-italic {
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 600;
    font-style: italic;
}

.chakra-petch-bold-italic {
    font-family: 'Chakra Petch', sans-serif;
    font-weight: 700;
    font-style: italic;
}
</style>
