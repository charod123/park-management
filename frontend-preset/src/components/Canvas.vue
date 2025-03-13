<script setup>
import { onMounted, ref, reactive, watch, computed } from 'vue';
import { manageData } from '../store/manageData';
import { storeToRefs } from 'pinia';
const emit = defineEmits(['updateStatus']);
const props = defineProps({
    show: {
        type: Boolean,
        default: false
    },
    image: {
        type: String,
        default: '/images/community_1677564717922_Bangnacarpark.webp'
    },
    width: {
        type: Number,
        default: 500
    },
    height: {
        type: Number,
        default: 500
    },
    pointToView: {
        type: Array,
        default: []
    },
    update: {
        type: Boolean,
        default: false
    }
});
function getRandomColor() {
    // สร้างค่าสุ่มสำหรับสีแต่ละส่วนของ RGB (Red, Green, Blue)
    const red = Math.floor(Math.random() * 256);
    const green = Math.floor(Math.random() * 256);
    const blue = Math.floor(Math.random() * 256);

    // สร้างสีจากค่าสุ่มทั้งหมด
    const color = { border: `rgb(${red}, ${green}, ${blue})`, backgroundImage: `rgb(${red}, ${green}, ${blue} ,0.5)` };

    return color;
}
const store = manageData();
const { points } = storeToRefs(store);
const canvas = ref(null);
const context = ref(null);
const windowWidth = computed(() => {
    if (props.width) {
        return props.width;
    }
    return 500;
});
const windowHeight = computed(() => {
    if (props.height) {
        return props.height;
    }
    return 500;
});
const bw = ref(windowWidth.value - 20);
const bh = ref(windowHeight.value - 20);
let p = 10;
let cw = bw.value + p * 2 + 1;
let ch = bh.value + p * 2 + 1;
const mouse = reactive({ x: 0, y: 0, button: 0, lx: 0, ly: 0, update: true });
const backgroundImage = ref(new Image());

function drawBoard() {
    for (let x = 0; x <= bw.value; x += 30) {
        context.value.moveTo(0.5 + x + p, p);
        context.value.lineTo(0.5 + x + p, bh.value + p);
    }

    for (let x = 0; x <= bh.value; x += 30) {
        context.value.moveTo(p, 0.5 + x + p);
        context.value.lineTo(bw.value + p, 0.5 + x + p);
    }
    context.value.lineWidth = 0.5;
    context.value.strokeStyle = 'rgba(0, 122, 204,0.7)';
    context.value.stroke();
}

function mouseEvents(e) {
    const bounds = canvas.value.getBoundingClientRect();
    mouse.x = e.pageX - bounds.left - scrollX;
    mouse.y = e.pageY - bounds.top - scrollY;
    mouse.button = e.type === 'mousedown' ? true : e.type === 'mouseup' ? false : mouse.button;
    mouse.update = true;
}

// Function to draw all polygons
store.drawAllPolygons = () => {
    if (!context.value || !store.bodyZonePointsPolygon.data.length) return;

    context.value.clearRect(0, 0, canvas.value.width, canvas.value.height);
    context.value.drawImage(backgroundImage.value, 0, 0, canvas.value.width, canvas.value.height);
    drawBoard(); // Redraw the board for cleanliness

    // Draw all polygons

    store.bodyZonePointsPolygon.data.forEach((points) => {
        const color = getRandomColor();
        context.value.beginPath();
        context.value.lineWidth = 2;
        context.value.strokeStyle = color.border;
        context.value.fillStyle = color.backgroundImage;
        points.polygons.forEach((p, index) => {
            context.value.lineTo(p.x, p.y);
        });
        context.value.closePath();
        context.value.stroke();
        context.value.fill();
    });
};

const point = (x, y) => ({ x, y });

const poly = () => ({
    addPoint(p) {
        store.points.push(point(p.x, p.y));
    },
    draw() {
        context.value.lineWidth = 2;
        context.value.strokeStyle = 'red';
        context.value.fillStyle = 'rgba(255, 0, 0, 0.3)';
        context.value.beginPath();
        if (store.viewAllConfogs) {
            for (const ps of store.listPoints) {
                for (const p of ps) {
                    context.value.lineTo(p.x, p.y);
                }
            }
        } else {
            for (const p of store.points) {
                context.value.lineTo(p.x, p.y);
            }
        }
        context.value.closePath();
        context.value.stroke();
        context.value.fill();

        context.value.fillStyle = 'rgba(0, 0, 0, 0.3)';
        context.value.strokeStyle = 'rgba(0, 0, 0, 0.8)';
        if (store.viewAllConfogs) {
            for (const ps of store.listPoints) {
                for (const p of ps) {
                    context.value.beginPath();
                    context.value.moveTo(p.x + 10, p.y);
                    context.value.arc(p.x, p.y, 10, 0, Math.PI * 2);
                    context.value.fill();
                    context.value.stroke();
                }
            }
        } else {
            for (const p of store.points) {
                context.value.beginPath();
                context.value.moveTo(p.x + 10, p.y);
                context.value.arc(p.x, p.y, 10, 0, Math.PI * 2);
                context.value.fill();
                context.value.stroke();
            }
        }
    },
    closest(pos, dist = 8) {
        let i = 0,
            index = -1;
        dist *= dist;
        if (store.viewAllConfogs) {
            for (const ps of store.listPoints) {
                for (const p of ps) {
                    let x = pos.x - p.x;
                    let y = pos.y - p.y;
                    let d2 = x * x + y * y;
                    if (d2 < dist) {
                        dist = d2;
                        index = i;
                    }
                    i++;
                }
            }
        } else {
            for (const p of store.points) {
                let x = pos.x - p.x;
                let y = pos.y - p.y;
                let d2 = x * x + y * y;
                if (d2 < dist) {
                    dist = d2;
                    index = i;
                }
                i++;
            }
        }

        if (index > -1) {
            return store.points[index];
        }
    }
});
function drawCircle(pos, color = 'black', size = 8) {
    context.value.strokeStyle = color;
    context.value.beginPath();
    context.value.arc(pos.x, pos.y, size, 0, Math.PI * 2);
    context.value.stroke();
}

const polygon = poly();
let activePoint, cursor;
let dragging = false;
function update() {
    if (mouse.update) {
        cursor = 'crosshair';
        context.value.clearRect(0, 0, canvas.value.width, canvas.value.height);
        context.value.drawImage(backgroundImage.value, 0, 0, canvas.value.width, canvas.value.height);
        drawBoard();
        if (!dragging) {
            activePoint = polygon.closest(mouse);
        }
        if (activePoint === undefined && mouse.button) {
            polygon.addPoint(mouse);
            mouse.button = false;
        } else if (activePoint) {
            if (mouse.button) {
                if (dragging) {
                    activePoint.x += mouse.x - mouse.lx;
                    activePoint.y += mouse.y - mouse.ly;
                } else {
                    dragging = true;
                }
            } else {
                dragging = false;
            }
        }
        polygon.draw();
        if (activePoint) {
            drawCircle(activePoint);
            cursor = 'move';
        }

        mouse.lx = mouse.x;
        mouse.ly = mouse.y;
        canvas.value.style.cursor = cursor;
        mouse.update = false;
    }
    requestAnimationFrame(update);
}
async function switchImage() {
    return await new Promise((res) => {
        backgroundImage.value.src = props.image; // เปลี่ยน 'path/to/your/image.jpg' เป็นตำแหน่งของรูปภาพที่คุณต้องการ

        backgroundImage.value.onload = function () {
            // วาดรูปภาพพื้นหลังเมื่อโหลดเสร็จสมบูรณ์
            context.value.drawImage(backgroundImage.value, 0, 0, canvas.value.width, canvas.value.height);
            // เรียกฟังก์ชันวาดกระดานหรือองค์ประกอบอื่นๆ หลังจากวาดพื้นหลัง
            drawBoard();
            requestAnimationFrame(update);
            // ['mousedown', 'mouseup', 'mousemove'].forEach((name) => document.addEventListener(name, mouseEvents));

            context.value.lineWidth = 2;
            context.value.strokeStyle = 'red';
            res();
        };
    });
}
onMounted(async () => {
    canvas.value = document.getElementById('canvas');
    canvas.value.width = windowWidth.value;
    canvas.value.height = windowHeight.value;
    context.value = canvas.value.getContext('2d');
    // โหลดรูปภาพพื้นหลัง
    await switchImage();
    //---------------------------------------------
});

// watch(
//     () => props.pointToView,
//     () => {
//         debugger
//         for (let i = 0; i < props.pointToView.length; i++) {
//             const points = props.pointToView[i];
//             polygon.draw(points);
//         }
//     }
// );
watch(
    () => props.update,
    (newva) => {
        if (newva) {
            mouse.update = true;
            setTimeout(() => {
                update();
                emit('updateStatus', false);
            }, 100);
        }
    }
);
watch(
    () => points.value,
    (newV) => {
        mouse.update = true;
        setTimeout(() => {
            update();
        }, 200);
    }
);
</script>
<template>
    <canvas
        id="canvas"
        ref="canvas"
        :width="windowWidth"
        :height="windowHeight"
        style="background: #fff; margin: 20px"
        @mousedown="mouseEvents"
        @mouseup="mouseEvents"
        @mousemove="mouseEvents"
    ></canvas>
</template>
  

  
  <style scoped>
canvas {
    background: lightblue;
}
</style>
  