// const WIDTH = 3840;
// const HEIGHT = 2160;
// const WIDTH = 1920;
// const HEIGHT = 1080;

const WIDTH = 640;
const HEIGHT = 480;
// const WIDTH = 1600;
// const HEIGHT = 900;
// 1920 1440
// เชื่อมต่อกับ Socket.IO Server
let videoFrameBuffer = new Uint8Array(WIDTH * HEIGHT * 4); // สำหรับ RGBA
let receivedBytes = 0;

document.addEventListener("DOMContentLoaded", function () {
  const queryParams = new URLSearchParams(window.location.search);
  const streamId = queryParams.get("id"); // ใช้ชื่อ param ที่ต้องการ

  // ตรวจสอบว่าได้รับ streamId หรือไม่
  if (streamId) {
    const socket = io("http://localhost:8088");
    // const socket = io("http://49.0.81.128:9095");
    // socket.binaryType = "arraybuffer";

    socket.on("connect", () => {
      console.log("Connected to Socket.IO server");
      receivedBytes = 0;
    });
    socket.on("error", (error) => {
      console.error("Socket.IO error:", error);
    });
    // ใช้ streamId ในการลงทะเบียนเหตุการณ์
    socket.emit("fristConnection", streamId);
    socket.on("/" + streamId, (event) => {
      // console.log(data);
      // const data = pako.inflate(new Uint8Array(event));
      // console.log("Received stream data:", data);
      const data = new Uint8Array(event);
     

      if (receivedBytes + data.length > videoFrameBuffer.length) {
        console.error("Decompressed data exceeds buffer capacity");
        // Handle the error, e.g., resize buffer, drop frame, etc.
      } else {
        videoFrameBuffer.set(data, receivedBytes);
        receivedBytes += data.length;

        if (receivedBytes === videoFrameBuffer.length) {
          updateTexture(videoFrameBuffer);
          receivedBytes = 0; // Reset for the next frame
        }
      }
    });
  } else {
    console.error("Stream ID not provided in URL");
  }
});

// const socket = io("http://localhost:3002");
const canvas = document.getElementById("canvas");
canvas.width = WIDTH; // set the canvas resolution
canvas.height = HEIGHT;

canvas.style.width = WIDTH; // set the display size.
canvas.style.height = HEIGHT;
const gl = canvas.getContext("webgl");
if (!gl) {
  alert("WebGL not supported");
  throw new Error("WebGL not supported");
}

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
    WIDTH,
    HEIGHT,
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
