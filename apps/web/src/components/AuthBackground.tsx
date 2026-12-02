import { useEffect, useRef } from 'react';
import fragmentSource from '../styles/home-fluid.glsl?raw';

const vertexSource = `#version 300 es
void main() {
  vec2 points[3] = vec2[3](vec2(-1, -1), vec2(3, -1), vec2(-1, 3));
  gl_Position = vec4(points[gl_VertexID], 0, 1);
}`;

const palette = {
  uFloor: 0x040807,
  uBase: 0x030806,
  uMid: 0x073526,
  uGlow: 0x0d674e,
  uHaze: 0x9aeccd,
};

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export function AuthBackground({ detail = false, className }: { detail?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;

    const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    if (program && vertex && fragment) {
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
    }
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    if (!program || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (program) gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);
    for (const [name, color] of Object.entries(palette)) {
      gl.uniform3f(gl.getUniformLocation(program, name),
        (color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255);
    }
    const resolution = gl.getUniformLocation(program, 'uRes');
    const cssSize = gl.getUniformLocation(program, 'uCss');
    const originX = gl.getUniformLocation(program, 'uOriginX');
    const originY = gl.getUniformLocation(program, 'uOriginY');
    const timeUniform = gl.getUniformLocation(program, 'uTime');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let time = 4.2;
    let last = 0;

    function draw() {
      if (!gl || gl.isContextLost()) return;
      gl.uniform1f(timeUniform, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function resize() {
      if (!canvas || !gl) return;
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      const scale = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolution, canvas.width, canvas.height);
      gl.uniform2f(cssSize, width, height);
      gl.uniform1f(originX, width / 2);
      gl.uniform1f(originY, height * 1.04);
      draw();
    }

    function animate(now: number) {
      time += Math.min(now - last, 50) * .0007;
      last = now;
      draw();
      frame = requestAnimationFrame(animate);
    }

    function syncAnimation() {
      cancelAnimationFrame(frame);
      if (!motion.matches && !document.hidden && !gl?.isContextLost()) {
        last = performance.now();
        frame = requestAnimationFrame(animate);
      }
    }

    function handleContextLoss() {
      cancelAnimationFrame(frame);
      canvas?.removeAttribute('data-ready');
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    canvas.dataset.ready = '';
    syncAnimation();
    motion.addEventListener('change', syncAnimation);
    document.addEventListener('visibilitychange', syncAnimation);
    canvas.addEventListener('webglcontextlost', handleContextLoss);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener('change', syncAnimation);
      document.removeEventListener('visibilitychange', syncAnimation);
      canvas.removeEventListener('webglcontextlost', handleContextLoss);
      canvas.removeAttribute('data-ready');
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={ref} className={className ?? (detail ? 'auth__background--detail' : 'auth__background')} aria-hidden="true" />;
}
