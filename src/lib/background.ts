import { gsap } from 'gsap';
import { FRAGMENT_SHADER, VERTEX_SHADER } from './shader';

export interface OrbMood {
  cx: number;
  cy: number;
  scale: number;
  density: number;
  turb: number;
  drift: number;
  energy: number;
}

export interface LabParams {
  density: number;
  scale: number;
  turb: number;
  drift: number;
  seed: number;
}

// Orb positions are chosen per page so the field sits in open space rather
// than behind the page's reading column.
export const MOODS: Record<string, OrbMood> = {
  home: { cx: 0.64, cy: 0.52, scale: 0.35, density: 1.05, turb: 0.85, drift: 0.82, energy: 0.98 },
  work: { cx: 0.43, cy: 0.5, scale: 0.4, density: 1.0, turb: 0.9, drift: 0.72, energy: 0.94 },
  about: { cx: 0.35, cy: 0.52, scale: 0.4, density: 0.95, turb: 0.85, drift: 0.62, energy: 0.92 },
  lab: { cx: 0.43, cy: 0.5, scale: 0.36, density: 1.0, turb: 0.95, drift: 0.9, energy: 0.98 },
  contact: { cx: 0.34, cy: 0.5, scale: 0.4, density: 1.03, turb: 0.85, drift: 0.66, energy: 0.96 },
  project: { cx: 0.3, cy: 0.5, scale: 0.46, density: 0.6, turb: 0.85, drift: 0.7, energy: 0.12 },
  notfound: { cx: 0.38, cy: 0.5, scale: 0.35, density: 0.98, turb: 0.88, drift: 0.66, energy: 0.94 },
};

// Portrait layouts fill the width, so the field either moves into a quieter
// region or becomes sparse enough to keep body copy legible.
export const PORTRAIT_OFFSETS: Record<string, Partial<OrbMood>> = {
  home: { cx: 0.5, cy: 0.61, scale: 0.24 },
  work: { cx: 0.52, cy: 0.12, scale: 0.21 },
  about: { cx: 0.55, cy: 0.5, scale: 0.3, density: 0.36, energy: 0.82 },
  lab: { cx: 0.5, cy: 0.52, scale: 0.26, energy: 0.85 },
  contact: { cx: 0.56, cy: 0.63, scale: 0.23 },
  project: { cx: 0.5, cy: 0.5, scale: 0.32 },
  notfound: { cx: 0.52, cy: 0.62, scale: 0.23 },
};

export const DEFAULT_LAB: LabParams = {
  density: 1.02,
  scale: 0.36,
  turb: 0.9,
  drift: 0.9,
  seed: 14,
};

export const LAB_PRESETS: Record<string, LabParams> = {
  Orbit: { density: 1.02, scale: 0.36, turb: 0.9, drift: 0.9, seed: 14 },
  Eclipse: { density: 1.16, scale: 0.47, turb: 0.55, drift: 0.45, seed: 41 },
  Static: { density: 0.9, scale: 0.33, turb: 1.7, drift: 2.1, seed: 73 },
  Tide: { density: 0.98, scale: 0.4, turb: 1.3, drift: 0.28, seed: 108 },
};

type UniformName =
  | 'uRes'
  | 'uTime'
  | 'uSeed'
  | 'uCenter'
  | 'uScale'
  | 'uDensity'
  | 'uTurb'
  | 'uDrift'
  | 'uGrain'
  | 'uMono'
  | 'uPointer'
  | 'uPulse'
  | 'uPulseCenter'
  | 'uEnergy';

const UNIFORM_NAMES: UniformName[] = [
  'uRes',
  'uTime',
  'uSeed',
  'uCenter',
  'uScale',
  'uDensity',
  'uTurb',
  'uDrift',
  'uGrain',
  'uMono',
  'uPointer',
  'uPulse',
  'uPulseCenter',
  'uEnergy',
];

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Could not allocate a WebGL shader.');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? 'Unknown shader error';
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

export class GrainField {
  private readonly container: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private uniforms = {} as Record<UniformName, WebGLUniformLocation | null>;
  private vao: WebGLVertexArrayObject | null = null;

  private state: OrbMood = { ...MOODS.home };
  private moodKey = 'home';
  private lab: LabParams = { ...DEFAULT_LAB };
  private look = { mono: 0 };
  private pulse = { value: 0, x: MOODS.home.cx, y: MOODS.home.cy };
  private seed = DEFAULT_LAB.seed;

  private width = 1;
  private height = 1;
  private dpr = 1;
  private time = 8;
  private last = 0;
  private raf = 0;
  private pending = false;
  private ready = false;
  private reduced = false;
  private readonly reducedQuery: MediaQueryList;

  private pointer = { x: 0.5, y: 0.5 };
  private pointerSmooth = { x: 0.5, y: 0.5 };

  constructor(container: HTMLElement) {
    this.container = container;
    const canvas = container.querySelector<HTMLCanvasElement>('canvas');
    if (!canvas) throw new Error('GrainField needs a canvas element.');
    this.canvas = canvas;
    this.reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reduced = this.reducedQuery.matches;

    this.initGL();
    this.bindEvents();
    this.resize();
    this.setMood('home', 0);
    this.ready = true;

    if (this.gl && !this.reduced) this.startLoop();
    this.requestRender();
  }

  private initGL(): void {
    const gl = this.canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      this.fail('WebGL2 is unavailable.');
      return;
    }

    try {
      const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      const program = gl.createProgram();
      if (!program) throw new Error('Could not allocate a WebGL program.');
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const log = gl.getProgramInfoLog(program) ?? 'Unknown link error';
        gl.deleteProgram(program);
        throw new Error(log);
      }

      const vao = gl.createVertexArray();
      const buffer = gl.createBuffer();
      if (!vao || !buffer) throw new Error('Could not allocate WebGL buffers.');
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, 'aPos');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);

      gl.useProgram(program);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);

      for (const name of UNIFORM_NAMES) {
        this.uniforms[name] = gl.getUniformLocation(program, name);
      }

      this.gl = gl;
      this.program = program;
      this.vao = vao;
    } catch (error) {
      console.warn('Grain field disabled:', error);
      this.fail('Shader compilation failed.');
    }
  }

  private fail(reason: string): void {
    this.container.classList.add('is-fallback');
    this.container.dataset.fallbackReason = reason;
  }

  private bindEvents(): void {
    window.addEventListener(
      'pointermove',
      (event) => {
        if (this.reduced) return;
        this.pointer.x = Math.min(1, Math.max(0, event.clientX / window.innerWidth));
        this.pointer.y = Math.min(1, Math.max(0, 1 - event.clientY / window.innerHeight));
      },
      { passive: true },
    );

    const observer = new ResizeObserver(() => this.resize());
    observer.observe(this.container);

    this.reducedQuery.addEventListener('change', (event) => {
      this.reduced = event.matches;
      if (this.reduced) {
        this.stopLoop();
        this.requestRender();
      } else {
        this.startLoop();
      }
    });
  }

  private isPortrait(): boolean {
    return this.width / Math.max(1, this.height) < 0.82;
  }

  private resolveMood(mood: OrbMood): OrbMood {
    if (!this.isPortrait()) return { ...mood };
    const offset = PORTRAIT_OFFSETS[this.moodKey] ?? {};
    return {
      ...mood,
      cx: 0.5 + (mood.cx - 0.5) * 0.4,
      cy: mood.cy - 0.035,
      scale: mood.scale * 0.68,
      ...offset,
    };
  }

  private currentTarget(): OrbMood {
    const target = this.resolveMood(MOODS[this.moodKey] ?? MOODS.home);
    if (this.moodKey === 'lab') {
      const portrait = this.isPortrait();
      target.scale = this.lab.scale * (portrait ? 0.64 : 1);
      target.density = this.lab.density * (portrait ? 0.3 : 1);
      target.turb = this.lab.turb;
      target.drift = this.lab.drift;
    }
    return target;
  }

  private tweenTo(target: OrbMood, duration: number): void {
    gsap.killTweensOf(this.state);
    if (duration <= 0 || this.reduced) {
      Object.assign(this.state, target);
      this.requestRender();
      return;
    }
    gsap.to(this.state, {
      ...target,
      duration,
      ease: 'power2.inOut',
      overwrite: true,
    });
  }

  setMood(key: string, duration = 1.35): void {
    this.moodKey = key in MOODS ? key : 'home';
    this.seed = this.lab.seed;
    this.tweenTo(this.currentTarget(), duration);
  }

  applyLab(params: LabParams, animate = false): void {
    this.lab = { ...params };
    this.seed = params.seed;
    if (this.moodKey !== 'lab') {
      this.requestRender();
      return;
    }
    this.tweenTo(this.currentTarget(), animate ? 0.75 : 0);
  }

  getLab(): LabParams {
    return { ...this.lab };
  }

  setMono(mono: boolean): void {
    gsap.killTweensOf(this.look);
    if (this.reduced) {
      this.look.mono = mono ? 1 : 0;
      this.requestRender();
      return;
    }
    gsap.to(this.look, { mono: mono ? 1 : 0, duration: 0.55, ease: 'power2.inOut' });
  }

  pulseField(): void {
    this.emitPulse(this.state.cx, this.state.cy);
  }

  pulseAt(clientX: number, clientY: number): void {
    const rect = this.container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (clientX - rect.left) / rect.width;
    const y = 1 - (clientY - rect.top) / rect.height;
    this.emitPulse(Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y)));
  }

  private emitPulse(x: number, y: number): void {
    if (this.reduced) return;
    gsap.killTweensOf(this.pulse);
    this.pulse.x = x;
    this.pulse.y = y;
    this.pulse.value = 1;
    gsap.to(this.pulse, {
      value: 0,
      duration: 1.8,
      ease: 'none',
      onUpdate: () => this.requestRender(),
    });
  }

  private startLoop(): void {
    if (this.raf || !this.gl) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private stopLoop(): void {
    if (!this.raf) return;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private readonly frame = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    this.time += dt;

    const ease = 1 - Math.exp(-dt * 3.2);
    this.pointerSmooth.x += (this.pointer.x - this.pointerSmooth.x) * ease;
    this.pointerSmooth.y += (this.pointer.y - this.pointerSmooth.y) * ease;

    this.draw();
    this.raf = requestAnimationFrame(this.frame);
  };

  private requestRender(): void {
    if (!this.gl || !this.reduced || this.pending) return;
    this.pending = true;
    requestAnimationFrame(() => {
      this.pending = false;
      this.draw();
    });
  }

  private resize(): void {
    const rect = this.container.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);

    this.width = width;
    this.height = height;
    this.dpr = dpr;

    if (this.canvas.width !== pixelWidth || this.canvas.height !== pixelHeight) {
      this.canvas.width = pixelWidth;
      this.canvas.height = pixelHeight;
    }
    this.gl?.viewport(0, 0, pixelWidth, pixelHeight);

    if (this.ready) {
      this.tweenTo(this.currentTarget(), 0);
    }
  }

  private draw(): void {
    const gl = this.gl;
    const u = this.uniforms;
    if (!gl || !this.program) return;

    const s = this.state;
    const portrait = this.isPortrait();
    const parallaxX = portrait ? 0 : (this.pointerSmooth.x - 0.5) * 0.05;
    const parallaxY = portrait ? 0 : (this.pointerSmooth.y - 0.5) * 0.035;

    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(u.uTime, this.time);
    gl.uniform1f(u.uSeed, this.seed);
    gl.uniform2f(u.uCenter, s.cx + parallaxX, s.cy + parallaxY);
    gl.uniform1f(u.uScale, s.scale);
    gl.uniform1f(u.uDensity, s.density);
    gl.uniform1f(u.uTurb, s.turb);
    gl.uniform1f(u.uDrift, s.drift);
    gl.uniform1f(u.uGrain, 1.15 * this.dpr);
    gl.uniform1f(u.uMono, this.look.mono);
    gl.uniform2f(u.uPointer, this.pointerSmooth.x, this.pointerSmooth.y);
    gl.uniform1f(u.uPulse, this.pulse.value);
    gl.uniform2f(u.uPulseCenter, this.pulse.x, this.pulse.y);
    gl.uniform1f(u.uEnergy, s.energy);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }
}
