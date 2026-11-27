import { i as __toESM } from "../_runtime.mjs";
import { J as require_react, S as require_jsx_runtime, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as ArrowLeft } from "../_libs/lucide-react.mjs";
import { a as moleculeRepository, n as Shell, r as elementRepository } from "./shell-DTU-XRAZ.mjs";
import { i as prettifyFormula } from "./sigfig-3uwimmPU.mjs";
import { n as Route } from "./router-K6RoiXeF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/molecule._id-DUXeHgtj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lightweight WebGL ball-and-stick stage.
* It only consumes a RenderableMolecule. Swapping in glTF later means a new
* MoleculeModelSource, not a change here and not a change to the solvers.
*/
function MoleculeStage({ molecule }) {
	const canvasRef = (0, import_react.useRef)(null);
	const [note, setNote] = (0, import_react.useState)(null);
	const [labels, setLabels] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const gl = canvas.getContext("webgl", {
			antialias: true,
			alpha: false
		});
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
		const view = {
			yaw: .6,
			pitch: .35,
			dist: fitDistance(molecule)
		};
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
			gl.clearColor(.063, .059, .047, 1);
			gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
			const vp = multiply(perspective(Math.PI / 5, bw / bh, .1, 100), lookAt({
				x: view.dist * Math.sin(view.yaw) * Math.cos(view.pitch),
				y: view.dist * Math.sin(view.pitch),
				z: view.dist * Math.cos(view.yaw) * Math.cos(view.pitch)
			}, {
				x: 0,
				y: 0,
				z: 0
			}, {
				x: 0,
				y: 1,
				z: 0
			}));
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
				const mid = {
					x: (a.x + b.x) / 2,
					y: (a.y + b.y) / 2,
					z: (a.z + b.z) / 2
				};
				const rot = alignY(dir);
				const offsets = bondOffsets(bond.order);
				const side = perpendicular(dir);
				for (const offset of offsets) {
					const center = {
						x: mid.x + side.x * offset,
						y: mid.y + side.y * offset,
						z: mid.z + side.z * offset
					};
					const model = multiply(translation(center.x, center.y, center.z), multiply(rot, scaling(.06, length, .06)));
					drawMesh(gl, program, cylinder, multiply(vp, model), model, [
						.78,
						.72,
						.62
					]);
				}
			}
			if (molecule.bonds.length <= 3) {
				const next = molecule.bonds.map((bond) => {
					const a = molecule.atoms[bond.a].position;
					const b = molecule.atoms[bond.b].position;
					const mid = {
						x: (a.x + b.x) / 2,
						y: (a.y + b.y) / 2,
						z: (a.z + b.z) / 2
					};
					const p = project(vp, mid, width, height);
					return p ? {
						x: p.x,
						y: p.y,
						text: `${bond.lengthAngstrom.toFixed(3)} Å`
					} : null;
				}).filter((item) => item !== null);
				setLabels(next);
			} else setLabels([]);
		};
		draw();
		const onDown = (event) => {
			dragging = true;
			lastX = event.clientX;
			lastY = event.clientY;
			canvas.setPointerCapture(event.pointerId);
		};
		const onMove = (event) => {
			if (!dragging) return;
			view.yaw += (event.clientX - lastX) * .008;
			view.pitch = clamp(view.pitch + (event.clientY - lastY) * .008, -1.2, 1.2);
			lastX = event.clientX;
			lastY = event.clientY;
			draw();
		};
		const onUp = () => {
			dragging = false;
		};
		const onWheel = (event) => {
			event.preventDefault();
			view.dist = clamp(view.dist * (event.deltaY > 0 ? 1.08 : .92), 2.2, 18);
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "panel relative overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvasRef,
					className: "h-72 w-full touch-none",
					"aria-label": `${molecule.name} ball and stick model`
				}),
				labels.map((label) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pointer-events-none absolute rounded-full bg-bg/80 px-1.5 py-0.5 text-2xs text-brass num",
					style: {
						left: label.x,
						top: label.y,
						transform: "translate(-50%, -120%)"
					},
					children: label.text
				}, `${label.x}-${label.y}-${label.text}`)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pointer-events-none absolute bottom-2 left-3 text-2xs text-muted",
					children: "Drag to turn · scroll to zoom"
				})
			]
		}),
		note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-danger",
			children: note
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-pretty text-sm text-fg",
			children: molecule.summary
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-pretty text-2xs text-muted",
			children: molecule.geometryNote
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "panel mt-3 px-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "data-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-muted",
					children: "Bonds"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: molecule.bonds.map((bond) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "num",
					children: [
						molecule.atoms[bond.a].symbol,
						"–",
						molecule.atoms[bond.b].symbol,
						" ",
						bond.lengthAngstrom.toFixed(3),
						" Å",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted",
							children: [" · order ", bond.order]
						})
					]
				}, `${bond.a}-${bond.b}`)) })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "data-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-muted",
					children: "Angles"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: uniqueAngles.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-muted",
					children: "No angle. This one is diatomic."
				}) : uniqueAngles.map((angle) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "num",
					children: [
						angle.label,
						" ",
						angle.degrees.toFixed(2),
						"°"
					]
				}, angle.label + angle.degrees.toFixed(2))) })]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-2xs text-pretty text-muted",
			children: "Ball size is a display radius, not a measured atomic radius. Lengths and angles are measured from the embedded geometry. Sticks for fractional bond orders are a drawing, and the note above says when."
		})
	] });
}
function dedupeAngles(molecule) {
	const seen = /* @__PURE__ */ new Set();
	return molecule.angles.filter((angle) => {
		const key = `${angle.label}:${angle.degrees.toFixed(1)}`;
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
}
function fitDistance(molecule) {
	let r = 1;
	for (const atom of molecule.atoms) r = Math.max(r, Math.hypot(atom.position.x, atom.position.y, atom.position.z) + .8);
	return Math.max(3.2, r * 3.1);
}
function bondOffsets(order) {
	if (order === 3) return [
		-.12,
		0,
		.12
	];
	if (order === 2) return [-.09, .09];
	return [0];
}
function buildProgram(gl) {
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
	return {
		program,
		aPos: 0,
		aNrm: 1,
		uMvp,
		uModel,
		uColor
	};
}
function compile(gl, type, source) {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
	return shader;
}
function mesh(gl, data) {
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
	return {
		pos,
		nrm,
		idx,
		count: data.indices.length
	};
}
function drawMesh(gl, program, item, mvp, model, color) {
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
var VERT = `
attribute vec3 aPos;
attribute vec3 aNrm;
uniform mat4 uMvp;
uniform mat4 uModel;
varying vec3 vNrm;
void main() {
  vNrm = mat3(uModel) * aNrm;
  gl_Position = uMvp * vec4(aPos, 1.0);
}`;
var FRAG = `
precision mediump float;
varying vec3 vNrm;
uniform vec3 uColor;
void main() {
  vec3 n = normalize(vNrm);
  float lambert = 0.38 + 0.62 * max(dot(normalize(n), normalize(vec3(0.35, 0.85, 0.4))), 0.0);
  gl_FragColor = vec4(uColor * lambert, 1.0);
}`;
function icosphere(subdiv) {
	const t = (1 + Math.sqrt(5)) / 2;
	let vertices = [
		[
			-1,
			t,
			0
		],
		[
			1,
			t,
			0
		],
		[
			-1,
			-t,
			0
		],
		[
			1,
			-t,
			0
		],
		[
			0,
			-1,
			t
		],
		[
			0,
			1,
			t
		],
		[
			0,
			-1,
			-t
		],
		[
			0,
			1,
			-t
		],
		[
			t,
			0,
			-1
		],
		[
			t,
			0,
			1
		],
		[
			-t,
			0,
			-1
		],
		[
			-t,
			0,
			1
		]
	].map((v) => norm3(v[0], v[1], v[2]));
	let faces = [
		[
			0,
			11,
			5
		],
		[
			0,
			5,
			1
		],
		[
			0,
			1,
			7
		],
		[
			0,
			7,
			10
		],
		[
			0,
			10,
			11
		],
		[
			1,
			5,
			9
		],
		[
			5,
			11,
			4
		],
		[
			11,
			10,
			2
		],
		[
			10,
			7,
			6
		],
		[
			7,
			1,
			8
		],
		[
			3,
			9,
			4
		],
		[
			3,
			4,
			2
		],
		[
			3,
			2,
			6
		],
		[
			3,
			6,
			8
		],
		[
			3,
			8,
			9
		],
		[
			4,
			9,
			5
		],
		[
			2,
			4,
			11
		],
		[
			6,
			2,
			10
		],
		[
			8,
			6,
			7
		],
		[
			9,
			8,
			1
		]
	];
	for (let s = 0; s < subdiv; s += 1) {
		const cache = /* @__PURE__ */ new Map();
		const next = [];
		const mid = (i, j) => {
			const key = i < j ? `${i}:${j}` : `${j}:${i}`;
			const hit = cache.get(key);
			if (hit !== void 0) return hit;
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
			next.push([
				a,
				ab,
				ca
			], [
				b,
				bc,
				ab
			], [
				c,
				ca,
				bc
			], [
				ab,
				bc,
				ca
			]);
		}
		faces = next;
	}
	const positions = [];
	const normals = [];
	const indices = [];
	for (const face of faces) for (const index of face) {
		const v = vertices[index];
		positions.push(v[0], v[1], v[2]);
		normals.push(v[0], v[1], v[2]);
		indices.push(indices.length);
	}
	return {
		positions,
		normals,
		indices
	};
}
function cylinderMesh(sides) {
	const positions = [];
	const normals = [];
	const indices = [];
	for (let i = 0; i <= sides; i += 1) {
		const a = i / sides * Math.PI * 2;
		const x = Math.cos(a);
		const z = Math.sin(a);
		positions.push(x, -.5, z, x, .5, z);
		normals.push(x, 0, z, x, 0, z);
	}
	for (let i = 0; i < sides; i += 1) {
		const a = i * 2;
		indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
	}
	return {
		positions,
		normals,
		indices
	};
}
function hex(color) {
	const n = Number.parseInt(color.slice(1), 16);
	return [
		(n >> 16 & 255) / 255,
		(n >> 8 & 255) / 255,
		(n & 255) / 255
	];
}
function identity() {
	const m = /* @__PURE__ */ new Float32Array(16);
	m[0] = m[5] = m[10] = m[15] = 1;
	return m;
}
function multiply(a, b) {
	const o = /* @__PURE__ */ new Float32Array(16);
	for (let c = 0; c < 4; c += 1) for (let r = 0; r < 4; r += 1) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
	return o;
}
function translation(x, y, z) {
	const m = identity();
	m[12] = x;
	m[13] = y;
	m[14] = z;
	return m;
}
function scaling(x, y, z) {
	const m = identity();
	m[0] = x;
	m[5] = y;
	m[10] = z;
	return m;
}
function perspective(fovy, aspect, near, far) {
	const f = 1 / Math.tan(fovy / 2);
	const nf = 1 / (near - far);
	const m = /* @__PURE__ */ new Float32Array(16);
	m[0] = f / aspect;
	m[5] = f;
	m[10] = (far + near) * nf;
	m[11] = -1;
	m[14] = 2 * far * near * nf;
	return m;
}
function lookAt(eye, target, up) {
	const z = norm(sub(eye, target));
	const x = norm(cross(up, z));
	const y = cross(z, x);
	const m = identity();
	m[0] = x.x;
	m[4] = x.y;
	m[8] = x.z;
	m[12] = -dot(x, eye);
	m[1] = y.x;
	m[5] = y.y;
	m[9] = y.z;
	m[13] = -dot(y, eye);
	m[2] = z.x;
	m[6] = z.y;
	m[10] = z.z;
	m[14] = -dot(z, eye);
	return m;
}
function alignY(dir) {
	const y = norm(dir);
	const x = norm(cross(Math.abs(y.y) > .9 ? {
		x: 1,
		y: 0,
		z: 0
	} : {
		x: 0,
		y: 1,
		z: 0
	}, y));
	const z = cross(x, y);
	const m = identity();
	m[0] = x.x;
	m[1] = x.y;
	m[2] = x.z;
	m[4] = y.x;
	m[5] = y.y;
	m[6] = y.z;
	m[8] = z.x;
	m[9] = z.y;
	m[10] = z.z;
	return m;
}
function project(mvp, p, width, height) {
	const x = mvp[0] * p.x + mvp[4] * p.y + mvp[8] * p.z + mvp[12];
	const y = mvp[1] * p.x + mvp[5] * p.y + mvp[9] * p.z + mvp[13];
	const w = mvp[3] * p.x + mvp[7] * p.y + mvp[11] * p.z + mvp[15];
	if (w <= 0) return null;
	return {
		x: (x / w * .5 + .5) * width,
		y: (1 - (y / w * .5 + .5)) * height
	};
}
function perpendicular(dir) {
	return norm(cross(dir, Math.abs(dir.y) > .9 ? {
		x: 1,
		y: 0,
		z: 0
	} : {
		x: 0,
		y: 1,
		z: 0
	}));
}
function sub(a, b) {
	return {
		x: a.x - b.x,
		y: a.y - b.y,
		z: a.z - b.z
	};
}
function dot(a, b) {
	return a.x * b.x + a.y * b.y + a.z * b.z;
}
function cross(a, b) {
	return {
		x: a.y * b.z - a.z * b.y,
		y: a.z * b.x - a.x * b.z,
		z: a.x * b.y - a.y * b.x
	};
}
function norm(v) {
	const n = Math.hypot(v.x, v.y, v.z) || 1;
	return {
		x: v.x / n,
		y: v.y / n,
		z: v.z / n
	};
}
function norm3(x, y, z) {
	const n = Math.hypot(x, y, z) || 1;
	return [
		x / n,
		y / n,
		z / n
	];
}
function clamp(n, lo, hi) {
	return Math.max(lo, Math.min(hi, n));
}
function MoleculePage() {
	const { id } = Route.useParams();
	const molecule = (0, import_react.useMemo)(() => moleculeRepository.get(id), [id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/molecules",
		className: "inline-flex min-h-11 items-center gap-1 text-sm text-brass",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
			size: 16,
			"aria-hidden": true
		}), "Molecules"]
	}), !molecule ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-4 text-muted",
		children: "That model is not in the starter set."
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "mt-2 mb-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kicker",
				children: molecule.charge === 0 ? "Neutral" : `Charge ${molecule.charge}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-3xl",
				children: molecule.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "num text-muted",
				children: prettifyFormula(molecule.formula)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mass, { formula: molecule.formula })
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoleculeStage, { molecule })] })] });
}
function Mass({ formula }) {
	const bare = formula.replace(/\^\d*[+-]$/, "");
	const mass = elementRepository.molarMass(bare);
	if (!mass) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "Molar mass is not computed. An element has no embedded weight."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "num text-sm text-fg",
		children: [mass.gramsPerMole.toFixed(3), " g/mol, conventional atomic weights"]
	});
}
//#endregion
export { MoleculePage as component };
