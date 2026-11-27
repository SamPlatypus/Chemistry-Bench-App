import { useEffect, useRef, useState } from "react";
import type { RenderableMolecule, Vec3 } from "@/chemistry/types";

/**
 * Lightweight WebGL ball-and-stick stage.
 * It only consumes a RenderableMolecule. Swapping in glTF later means a new
 * MoleculeModelSource, not a change here and not a change to the solvers.
 */
export function MoleculeStage({ molecule }: { molecule: RenderableMolecule }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [note, setNote] = useState<string | null>(null);
  const [labels, setLabels] = useState<{ x: number; y: number; text: string }[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: true, alpha: false });
    if (!gl) {
      setNote("This browser has no WebGL. Bond lengths are in the table below.");
      return;
    }
    const program = buildProgram(gl);
    if (!program) {
      setNote("The viewer shader did not compile. The measured geometry is still in the table.");
      return;
    }
    const sphere = mesh(gl, icosphere(2));
    const cylinder = mesh(gl, cylinderMesh(16));
    const view = { yaw: 0.6, pitch: 0.35, dist: fitDistance(molecule) };
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const bw = Math.max(1, Math.floor(width * dpr));
      const bh = Math.max(1, Math.floor(height * dpr));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      gl.viewport(0, 0, bw, bh);
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(0.063, 0.059, 0.047, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const proj = perspective(Math.PI / 5, bw / bh, 0.1, 100);
      const eye = {
        x: view.dist * Math.sin(view.yaw) * Math.cos(view.pitch),
        y: view.dist * Math.sin(view.pitch),
        z: view.dist * Math.cos(view.yaw) * Math.cos(view.pitch),
      };
      const cam = lookAt(eye, { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 });
      const vp = multiply(proj, cam);
      gl.useProgram(program.program);
      for (const atom of molecule.atoms) {
        const model = multiply(translation(atom.position.x, atom.position.y, atom.position.z), scaling(atom.displayRadius, atom.displayRadius, atom.displayRadius));
        drawMesh(gl, program, sphere, multiply(vp, model), model, hex(atom.color));
      }
      for (const bond of molecule.bonds) {
        const a = molecule.atoms[bond.a].position;
        const b = molecule.atoms[bond.b].position;
        const dir = sub(b, a);
        const length = Math.hypot(dir.x, dir.y, dir.z);
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 };
        const rot = alignY(dir);
        const offsets = bondSticks(bond.order);
        const side = perpendicular(dir);
        for (const stick of offsets) {
          const center = {
            x: mid.x + side.x * stick.offset,
            y: mid.y + side.y * stick.offset,
            z: mid.z + side.z * stick.offset,
          };
          const model = multiply(translation(center.x, center.y, center.z), multiply(rot, scaling(0.06, length * stick.span, 0.06)));
          drawMesh(gl, program, cylinder, multiply(vp, model), model, [0.78, 0.72, 0.62]);
        }
      }
      if (molecule.bonds.length <= 3) {
        const next = molecule.bonds.map((bond) => {
          const a = molecule.atoms[bond.a].position;
          const b = molecule.atoms[bond.b].position;
          const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 };
          const p = project(vp, mid, width, height);
          return p ? { x: p.x, y: p.y, text: `${bond.lengthAngstrom.toFixed(3)} Å` } : null;
        }).filter((item): item is { x: number; y: number; text: string } => item !== null);
        setLabels(next);
      } else {
        setLabels([]);
      }
    };

    draw();
    const onDown = (event: PointerEvent) => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging) return;
      view.yaw += (event.clientX - lastX) * 0.008;
      view.pitch = clamp(view.pitch + (event.clientY - lastY) * 0.008, -1.2, 1.2);
      lastX = event.clientX;
      lastY = event.clientY;
      draw();
    };
    const onUp = () => {
      dragging = false;
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      view.dist = clamp(view.dist * (event.deltaY > 0 ? 1.08 : 0.92), 2.2, 18);
      draw();
    };
    const observer = new ResizeObserver(() => draw());
    observer.observe(canvas);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("wheel", onWheel);
      gl.deleteProgram(program.program);
      gl.deleteBuffer(sphere.pos);
      gl.deleteBuffer(sphere.nrm);
      gl.deleteBuffer(sphere.idx);
      gl.deleteBuffer(cylinder.pos);
      gl.deleteBuffer(cylinder.nrm);
      gl.deleteBuffer(cylinder.idx);
    };
  }, [molecule]);

  const uniqueAngles = dedupeAngles(molecule);

  return (
    <div>
      <div className="panel relative overflow-hidden">
        <canvas ref={canvasRef} className="h-72 w-full touch-none" aria-label={`${molecule.name} ball and stick model`} />
        {labels.map((label) => (
          <span
            key={`${label.x}-${label.y}-${label.text}`}
            className="pointer-events-none absolute rounded-full bg-bg/80 px-1.5 py-0.5 text-2xs text-brass num"
            style={{ left: label.x, top: label.y, transform: "translate(-50%, -120%)" }}
          >
            {label.text}
          </span>
        ))}
        <p className="pointer-events-none absolute bottom-2 left-3 text-2xs text-muted">Drag to turn · scroll to zoom</p>
      </div>
      {note ? <p className="mt-2 text-sm text-danger">{note}</p> : null}
      <p className="mt-3 text-pretty text-sm text-fg">{molecule.summary}</p>
      <p className="mt-1 text-pretty text-2xs text-muted">{molecule.geometryNote}</p>
      <div className="panel mt-3 px-4">
        <div className="data-row">
          <div className="text-muted">Bonds</div>
          <ul>
            {molecule.bonds.map((bond) => (
              <li key={`${bond.a}-${bond.b}`} className="num">
                {molecule.atoms[bond.a].symbol}–{molecule.atoms[bond.b].symbol} {bond.lengthAngstrom.toFixed(3)} Å
                <span className="text-muted"> · order {bond.order}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="data-row">
          <div className="text-muted">Angles</div>
          <ul>
            {uniqueAngles.length === 0 ? (
              <li className="text-muted">No angle. This one is diatomic.</li>
            ) : (
              uniqueAngles.map((angle) => (
                <li key={angle.label + angle.degrees.toFixed(2)} className="num">
                  {angle.label} {angle.degrees.toFixed(2)}°
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
      <p className="mt-2 text-2xs text-pretty text-muted">
        Ball size is a display radius, not a measured atomic radius. Lengths and angles are measured from the embedded geometry.
        Sticks for fractional bond orders are a drawing, and the note above says when.
      </p>
    </div>
  );
}

function dedupeAngles(molecule: RenderableMolecule) {
  const seen = new Set<string>();
  return molecule.angles.filter((angle) => {
    const key = `${angle.label}:${angle.degrees.toFixed(1)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function fitDistance(molecule: RenderableMolecule): number {
  let r = 1;
  for (const atom of molecule.atoms) {
    r = Math.max(r, Math.hypot(atom.position.x, atom.position.y, atom.position.z) + 0.8);
  }
  return Math.max(3.2, r * 3.1);
}

/** Full sticks for integer orders. A short extra stick is the partial bond. */
function bondSticks(order: number): { offset: number; span: number }[] {
  if (order >= 2.75) return [-0.12, 0, 0.12].map((offset) => ({ offset, span: 1 }));
  if (order >= 2.25) return [{ offset: -0.12, span: 1 }, { offset: 0, span: 1 }, { offset: 0.12, span: 0.55 }];
  if (order >= 1.75) return [-0.09, 0.09].map((offset) => ({ offset, span: 1 }));
  if (order > 1) return [{ offset: -0.07, span: 1 }, { offset: 0.07, span: 0.55 }];
  return [{ offset: 0, span: 1 }];
}

type GL = WebGLRenderingContext;
type Mesh = { pos: WebGLBuffer; nrm: WebGLBuffer; idx: WebGLBuffer; count: number };
type Prog = { program: WebGLProgram; aPos: number; aNrm: number; uMvp: WebGLUniformLocation; uModel: WebGLUniformLocation; uColor: WebGLUniformLocation };

function buildProgram(gl: GL): Prog | null {
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, "aPos");
  gl.bindAttribLocation(program, 1, "aNrm");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  const uMvp = gl.getUniformLocation(program, "uMvp");
  const uModel = gl.getUniformLocation(program, "uModel");
  const uColor = gl.getUniformLocation(program, "uColor");
  if (!uMvp || !uModel || !uColor) return null;
  return { program, aPos: 0, aNrm: 1, uMvp, uModel, uColor };
}

function compile(gl: GL, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
  return shader;
}

function mesh(gl: GL, data: { positions: number[]; normals: number[]; indices: number[] }): Mesh {
  const pos = gl.createBuffer();
  const nrm = gl.createBuffer();
  const idx = gl.createBuffer();
  if (!pos || !nrm || !idx) throw new Error("buffer");
  gl.bindBuffer(gl.ARRAY_BUFFER, pos);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data.positions), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, nrm);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data.normals), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(data.indices), gl.STATIC_DRAW);
  return { pos, nrm, idx, count: data.indices.length };
}

function drawMesh(gl: GL, program: Prog, item: Mesh, mvp: Float32Array, model: Float32Array, color: number[]) {
  gl.uniformMatrix4fv(program.uMvp, false, mvp);
  gl.uniformMatrix4fv(program.uModel, false, model);
  gl.uniform3fv(program.uColor, color);
  gl.bindBuffer(gl.ARRAY_BUFFER, item.pos);
  gl.enableVertexAttribArray(program.aPos);
  gl.vertexAttribPointer(program.aPos, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, item.nrm);
  gl.enableVertexAttribArray(program.aNrm);
  gl.vertexAttribPointer(program.aNrm, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, item.idx);
  gl.drawElements(gl.TRIANGLES, item.count, gl.UNSIGNED_SHORT, 0);
}

const VERT = `
attribute vec3 aPos;
attribute vec3 aNrm;
uniform mat4 uMvp;
uniform mat4 uModel;
varying vec3 vNrm;
void main() {
  vNrm = mat3(uModel) * aNrm;
  gl_Position = uMvp * vec4(aPos, 1.0);
}`;

const FRAG = `
precision mediump float;
varying vec3 vNrm;
uniform vec3 uColor;
void main() {
  vec3 n = normalize(vNrm);
  float lambert = 0.38 + 0.62 * max(dot(normalize(n), normalize(vec3(0.35, 0.85, 0.4))), 0.0);
  gl_FragColor = vec4(uColor * lambert, 1.0);
}`;

function icosphere(subdiv: number) {
  const t = (1 + Math.sqrt(5)) / 2;
  let vertices = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map((v) => norm3(v[0], v[1], v[2]));
  let faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];
  for (let s = 0; s < subdiv; s += 1) {
    const cache = new Map<string, number>();
    const next: number[][] = [];
    const mid = (i: number, j: number) => {
      const key = i < j ? `${i}:${j}` : `${j}:${i}`;
      const hit = cache.get(key);
      if (hit !== undefined) return hit;
      const a = vertices[i];
      const b = vertices[j];
      const index = vertices.length;
      vertices.push(norm3(a[0] + b[0], a[1] + b[1], a[2] + b[2]));
      cache.set(key, index);
      return index;
    };
    for (const [a, b, c] of faces) {
      const ab = mid(a, b);
      const bc = mid(b, c);
      const ca = mid(c, a);
      next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    faces = next;
  }
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  for (const face of faces) {
    for (const index of face) {
      const v = vertices[index];
      positions.push(v[0], v[1], v[2]);
      normals.push(v[0], v[1], v[2]);
      indices.push(indices.length);
    }
  }
  return { positions, normals, indices };
}

function cylinderMesh(sides: number) {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= sides; i += 1) {
    const a = (i / sides) * Math.PI * 2;
    const x = Math.cos(a);
    const z = Math.sin(a);
    positions.push(x, -0.5, z, x, 0.5, z);
    normals.push(x, 0, z, x, 0, z);
  }
  for (let i = 0; i < sides; i += 1) {
    const a = i * 2;
    indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  return { positions, normals, indices };
}

function hex(color: string): number[] {
  const n = Number.parseInt(color.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function identity(): Float32Array {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}

function multiply(a: Float32Array, b: Float32Array): Float32Array {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c += 1) {
    for (let r = 0; r < 4; r += 1) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
  }
  return o;
}

function translation(x: number, y: number, z: number): Float32Array {
  const m = identity();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
}

function scaling(x: number, y: number, z: number): Float32Array {
  const m = identity();
  m[0] = x;
  m[5] = y;
  m[10] = z;
  return m;
}

function perspective(fovy: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1 / Math.tan(fovy / 2);
  const nf = 1 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[10] = (far + near) * nf;
  m[11] = -1;
  m[14] = 2 * far * near * nf;
  return m;
}

function lookAt(eye: Vec3, target: Vec3, up: Vec3): Float32Array {
  const z = norm(sub(eye, target));
  const x = norm(cross(up, z));
  const y = cross(z, x);
  const m = identity();
  m[0] = x.x; m[4] = x.y; m[8] = x.z; m[12] = -dot(x, eye);
  m[1] = y.x; m[5] = y.y; m[9] = y.z; m[13] = -dot(y, eye);
  m[2] = z.x; m[6] = z.y; m[10] = z.z; m[14] = -dot(z, eye);
  return m;
}

function alignY(dir: Vec3): Float32Array {
  const y = norm(dir);
  const helper = Math.abs(y.y) > 0.9 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 };
  const x = norm(cross(helper, y));
  const z = cross(x, y);
  const m = identity();
  m[0] = x.x; m[1] = x.y; m[2] = x.z;
  m[4] = y.x; m[5] = y.y; m[6] = y.z;
  m[8] = z.x; m[9] = z.y; m[10] = z.z;
  return m;
}

function project(mvp: Float32Array, p: Vec3, width: number, height: number): { x: number; y: number } | null {
  const x = mvp[0] * p.x + mvp[4] * p.y + mvp[8] * p.z + mvp[12];
  const y = mvp[1] * p.x + mvp[5] * p.y + mvp[9] * p.z + mvp[13];
  const w = mvp[3] * p.x + mvp[7] * p.y + mvp[11] * p.z + mvp[15];
  if (w <= 0) return null;
  return { x: (x / w * 0.5 + 0.5) * width, y: (1 - (y / w * 0.5 + 0.5)) * height };
}

function perpendicular(dir: Vec3): Vec3 {
  const helper = Math.abs(dir.y) > 0.9 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 };
  return norm(cross(dir, helper));
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}
function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}
function cross(a: Vec3, b: Vec3): Vec3 {
  return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x };
}
function norm(v: Vec3): Vec3 {
  const n = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / n, y: v.y / n, z: v.z / n };
}
function norm3(x: number, y: number, z: number): [number, number, number] {
  const n = Math.hypot(x, y, z) || 1;
  return [x / n, y / n, z / n];
}
function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}
