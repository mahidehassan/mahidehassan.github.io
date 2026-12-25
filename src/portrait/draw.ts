/** One dot for each bean. The graphics card draws them all in one go, so it is quick on phones too. */
const PLACE = `#version 300 es
in vec4 spot;
in vec3 colour;
in float shape;
uniform vec2 area;
uniform float sharpness;
out vec3 tint;
out vec2 look;
void main() {
  gl_Position = vec4(spot.x / area.x * 2.0 - 1.0, 1.0 - spot.y / area.y * 2.0, 0.0, 1.0);
  gl_PointSize = spot.z * sharpness;
  tint = colour;
  look = vec2(shape, spot.w);
}`;
// In the picture of shapes, red is the light on the bean and green is how solid it is.
const PAINT = `#version 300 es
precision mediump float;
precision mediump sampler2DArray;
in vec3 tint;
in vec2 look;
uniform sampler2DArray shapes;
out vec4 pixel;
void main() {
  vec2 bean = texture(shapes, vec3(gl_PointCoord, look.x), -0.7).rg;
  pixel = vec4(min(tint * bean.r * 1.275, bean.g), bean.g) * look.y;
}`;

const SIDE = 40; // of one shape in the picture. They stand below each other.
const ROAST = [[26, 16, 11], [78, 42, 22], [176, 108, 62], [236, 186, 134], [255, 240, 220]] as const, STEPS = [0, 0.2, 0.5, 0.8, 1] as const;

/** From dark roast to foam white. `light` goes from 0 to 1. */
export function roast(light: number) {
  const n = Math.max(0, STEPS.findLastIndex((step, i) => i < STEPS.length - 1 && light >= step)), part = (light - STEPS[n]!) / (STEPS[n + 1]! - STEPS[n]!);
  return ROAST[n]!.map((from, i) => from + (ROAST[n + 1]![i]! - from) * part);
}

/** Gets the canvas ready. `draw()` shows the beans at `spots`. Throws when the browser has no WebGL 2. */
export function createPainter(canvas: HTMLCanvasElement, list: number[], picture: HTMLImageElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, depth: false });
  if (!gl) throw new Error("This browser has no WebGL 2.");

  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, PLACE], [gl.FRAGMENT_SHADER, PAINT]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "The beans cannot be drawn.");
  gl.useProgram(program);

  const count = list.length / 4;
  const attribute = (name: string, size: number, type: number, share: boolean, from: number) => {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, type, share, 0, from);
  };
  const looks = gl.createBuffer(), places = gl.createBuffer(), colours = new Uint8Array(count * 4);
  for (let i = 0; i < count; i++) colours.set(roast(list[i * 4 + 2]! / 13), i * 3);
  for (let i = 0; i < count; i++) colours[count * 3 + i] = list[i * 4 + 3]!;
  gl.bindBuffer(gl.ARRAY_BUFFER, looks);
  gl.bufferData(gl.ARRAY_BUFFER, colours, gl.STATIC_DRAW);
  attribute("colour", 3, gl.UNSIGNED_BYTE, true, 0);
  attribute("shape", 1, gl.UNSIGNED_BYTE, false, count * 3);
  gl.bindBuffer(gl.ARRAY_BUFFER, places);
  attribute("spot", 4, gl.FLOAT, false, 0);

  const sheet = Object.assign(document.createElement("canvas"), { width: SIDE, height: picture.naturalHeight }).getContext("2d", { willReadFrequently: true })!; // reading it back from the graphics card would make the page wait
  sheet.drawImage(picture, 0, 0);
  const pixels = sheet.getImageData(0, 0, SIDE, picture.naturalHeight).data;
  for (let i = 0; i < pixels.length; i += 4) pixels[i] = pixels[i]! * pixels[i + 1]! / 255; // no light where there is no bean, so the edges stay clean
  const shapes = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, shapes);
  gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, SIDE, SIDE, picture.naturalHeight / SIDE, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(pixels.buffer));
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  for (const edge of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, edge, gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const area = gl.getUniformLocation(program, "area"), sharpness = gl.getUniformLocation(program, "sharpness");
  return {
    draw(spots: Float32Array) {
      const width = canvas.clientWidth, height = canvas.clientHeight, sharp = Math.min(devicePixelRatio, 1.75);
      const wide = Math.round(width * sharp), tall = Math.round(height * sharp);
      if (canvas.width !== wide || canvas.height !== tall) Object.assign(canvas, { width: wide, height: tall });
      gl.viewport(0, 0, wide, tall);
      gl.uniform2f(area, width, height);
      gl.uniform1f(sharpness, sharp);
      gl.bufferData(gl.ARRAY_BUFFER, spots, gl.DYNAMIC_DRAW);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    dispose() {
      gl.deleteTexture(shapes);
      gl.deleteBuffer(looks);
      gl.deleteBuffer(places);
      gl.deleteProgram(program);
    },
  };
}
