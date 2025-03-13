const WIDTH = 3840;
const HEIGHT = 2160;
// const WIDTH = 1920;
// const HEIGHT = 1440;
// const WIDTH = 640;
// const HEIGHT = 480;
// 1920 1440
const socket = io("http://localhost:3002");
const canvas = document.getElementById("canvas");
canvas.width = window.innerWidth; // set the canvas resolution
canvas.height = window.innerHeight;

canvas.style.width = "100vw"; // set the display size.
canvas.style.height = "100vh";
const gl = canvas.getContext("webgl");
if (!gl) {
  alert("WebGL not supported");
  throw new Error("WebGL not supported");
}

// const ws = new WebSocket('ws://localhost:3002');
// ws.binaryType = 'arraybuffer';

let videoFrameBuffer = new Uint8Array(WIDTH * HEIGHT * 4); // สำหรับ RGBA
let receivedBytes = 0;
socket.on("test", (event) => {
  const data = new Uint8Array(event.data);
  videoFrameBuffer.set(data, receivedBytes);
  receivedBytes += data.length;

  if (receivedBytes === videoFrameBuffer.length) {
    // ทำการอัปเดต texture
    updateTexture(videoFrameBuffer);
    receivedBytes = 0; // รีเซ็ตสำหรับเฟรมถัดไป
  }
});
// ws.onmessage = (event) => {
//     const data = new Uint8Array(event.data);
//     videoFrameBuffer.set(data, receivedBytes);
//     receivedBytes += data.length;

//     if (receivedBytes === videoFrameBuffer.length) {
//         // ทำการอัปเดต texture
//         updateTexture(videoFrameBuffer);
//         receivedBytes = 0; // รีเซ็ตสำหรับเฟรมถัดไป
//     }
// };

const vertexShaderSource = `
attribute vec4 position;
attribute vec2 texcoord;
varying highp vec2 vTexcoord;
void main() {
    gl_Position = position;
    vTexcoord = texcoord;
}
`;

const fragmentShaderSource = `
precision mediump float;
varying highp vec2 vTexcoord;
uniform sampler2D uTexture;
void main() {
    gl_FragColor = texture2D(uTexture, vTexcoord);
}
`;

function compileShader(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("Error compiling shader:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    throw new Error("Shader compilation failed");
  }
  return shader;
}

const vertexShader = compileShader(gl.VERTEX_SHADER, vertexShaderSource);
const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource);

const program = gl.createProgram();
gl.attachShader(program, vertexShader);
gl.attachShader(program, fragmentShader);
gl.linkProgram(program);
if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
  console.error("Error linking program:", gl.getProgramInfoLog(program));
  gl.deleteProgram(program);
  throw new Error("Program linking failed");
}
gl.useProgram(program);

const positionLocation = gl.getAttribLocation(program, "position");
const texcoordLocation = gl.getAttribLocation(program, "texcoord");
const uTextureLocation = gl.getUniformLocation(program, "uTexture");

const positionBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
const positions = [
  -1.0, -1.0, 1.0, -1.0, -1.0, 1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 1.0,
];
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

const texcoordBuffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, texcoordBuffer);
const texcoords = [0.0, 1.0, 1.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 0.0];
// const texcoords = [0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 1.0];
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(texcoords), gl.STATIC_DRAW);

const texture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, texture);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
// Initialize texture with a single pixel
gl.texImage2D(
  gl.TEXTURE_2D,
  0,
  gl.RGBA,
  1,
  1,
  0,
  gl.RGBA,
  gl.UNSIGNED_BYTE,
  new Uint8Array([0, 0, 0, 255])
);

function updateTexture(data) {
  gl.bindTexture(gl.TEXTURE_2D, texture);
  // Update this line with the actual dimensions of your video frame
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    3840,
    2160,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    data
  );
  // gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, WIDTH, HEIGHT, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
}

function render() {
  gl.clear(gl.COLOR_BUFFER_BIT);

  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(positionLocation);

  gl.bindBuffer(gl.ARRAY_BUFFER, texcoordBuffer);
  gl.vertexAttribPointer(texcoordLocation, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(texcoordLocation);

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.uniform1i(uTextureLocation, 0);

  gl.drawArrays(gl.TRIANGLES, 0, 6);

  requestAnimationFrame(render);
}
render();
