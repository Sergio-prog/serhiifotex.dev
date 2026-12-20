import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

const VERTEX = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT = `
precision highp float;
uniform vec2 resolution;
uniform vec2 pointer;
uniform float time;
uniform float energy;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 5; i++) {
    value += amplitude * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.y;
  vec2 cursor = pointer * vec2(resolution.x / resolution.y, 1.0);
  float dist = distance(uv, cursor);
  float pull = exp(-dist * dist * 7.0) * energy;
  float t = time * 0.07;

  vec2 q = vec2(fbm(uv * 1.6 + t), fbm(uv * 1.6 - t + 4.2));
  vec2 r = vec2(
    fbm(uv * 1.6 + 3.0 * q + vec2(1.7, 9.2) + t * 1.3),
    fbm(uv * 1.6 + 3.0 * q + vec2(8.3, 2.8) - t)
  );
  r += (cursor - uv) * pull * 0.9;
  float f = fbm(uv * 1.6 + 3.5 * r);

  vec3 night = vec3(0.133, 0.157, 0.192);
  vec3 graphite = vec3(0.224, 0.243, 0.275);
  vec3 sand = vec3(0.875, 0.816, 0.722);
  vec3 cream = vec3(0.957, 0.906, 0.773);

  vec3 color = mix(night, graphite, smoothstep(0.2, 0.75, f));
  color = mix(color, sand, smoothstep(0.55, 0.95, f * f * 1.6 + length(q) * 0.12) * 0.85);
  color = mix(color, cream, smoothstep(0.8, 1.0, f + pull * 0.2) * 0.6);
  color *= 1.0 + smoothstep(0.47, 0.5, fract(f * 7.0)) * 0.07;

  gl_FragColor = vec4(color, 1.0);
}
`;

const STILL_TIME = 14;
const MAX_DPR = 1.5;

type Uniforms = Record<"resolution" | "pointer" | "time" | "energy", WebGLUniformLocation | null>;

export default function ShaderToy() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playingRef = useRef(false);
  const wakeRef = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { antialias: false, alpha: false });
    if (!canvas || !gl) return;

    const program = createProgram(gl);
    if (!program) return;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniforms: Uniforms = {
      resolution: gl.getUniformLocation(program, "resolution"),
      pointer: gl.getUniformLocation(program, "pointer"),
      time: gl.getUniformLocation(program, "time"),
      energy: gl.getUniformLocation(program, "energy"),
    };

    const pointer = { x: 0.7, y: 0.5 };
    let energy = 0;
    let targetEnergy = 0;
    let time = STILL_TIME;
    let frame = 0;
    let last = 0;

    const draw = () => {
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform2f(uniforms.pointer, pointer.x, pointer.y);
      gl.uniform1f(uniforms.time, time);
      gl.uniform1f(uniforms.energy, energy);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      energy += (targetEnergy - energy) * Math.min(delta * 4, 1);
      time += delta * (playingRef.current ? 1 : 0.35 + energy * 0.65);
      draw();

      const settled = !playingRef.current && targetEnergy === 0 && energy < 0.01;
      if (settled) {
        energy = 0;
        frame = 0;
        last = 0;
        return;
      }

      frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handleMove = (event: PointerEvent) => {
      if (reducedMotion.matches) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / rect.width;
      pointer.y = 1 - (event.clientY - rect.top) / rect.height;
      targetEnergy = 1;
      wake();
    };

    const handleLeave = () => {
      targetEnergy = 0;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    setReady(true);

    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("pointerleave", handleLeave);
    canvas.addEventListener("pointercancel", handleLeave);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", handleMove);
      canvas.removeEventListener("pointerleave", handleLeave);
      canvas.removeEventListener("pointercancel", handleLeave);
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    };
  }, []);

  const togglePlaying = () => {
    playingRef.current = !playingRef.current;
    setPlaying(playingRef.current);
    wakeRef.current();
  };

  return (
    <figure>
      <div className="shader-fallback relative aspect-[16/7] overflow-hidden rounded-2xl border border-sand/12">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`h-full w-full touch-pan-y transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
        />
      </div>
      <figcaption className="mt-3 flex items-center justify-between gap-4 text-sm text-sand/65">
        <span>Hover or drag across it. One fragment shader, no libraries.</span>
        {ready && (
          <button
            type="button"
            onClick={togglePlaying}
            aria-pressed={playing}
            className="pressable inline-flex items-center gap-1.5 rounded-full border border-sand/15 px-3 py-1 text-sand/65 hover:border-sand/45 hover:text-sand"
          >
            {playing ? <PauseIcon className="h-3.5 w-3.5" /> : <PlayIcon className="h-3.5 w-3.5" />}
            {playing ? "Pause" : "Play"}
          </button>
        )}
      </figcaption>
    </figure>
  );
}

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  if (!program || !vertex || !fragment) return null;

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  gl.useProgram(program);
  return program;
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}
