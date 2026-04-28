import { Robot } from './robot.js';

//Escena ──────────────────────────────────────────────────────────────────
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffffff);
scene.fog = new THREE.FogExp2(0xffffff, 0.03);

//Factor de escalamiento ───────────────────────────────────────────────────────────────────
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);
camera.position.set(14, 10, 14);
camera.lookAt(0, 4, 0);

//Renderer ─────────────────────────────────────────────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.getElementById('canvas-container').appendChild(renderer.domElement);

//Luces ────────────────────────────────────────────────────────────────────
const ambientLight = new THREE.AmbientLight(0x223344, 1.2);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0x00e5ff, 1.0);
dirLight.position.set(10, 16, 10);
dirLight.castShadow = true;
scene.add(dirLight);

const fillLight = new THREE.DirectionalLight(0xff6b35, 0.4);
fillLight.position.set(-10, 4, -8);
scene.add(fillLight);

const pointLight = new THREE.PointLight(0x00e5ff, 0.8, 30);
pointLight.position.set(0, 8, 0);
scene.add(pointLight);

//Grid y ejes ──────────────────────────────────────────────────────────────
const grid = new THREE.GridHelper(30, 30, 0x1e2530, 0x141820);
scene.add(grid);

// Ejes de referencia pequeños
//const axesHelper = new THREE.AxesHelper(10);
//scene.add(axesHelper);
function crearEje(color, rotacion, etiqueta, posEtiqueta) {
  const geo = new THREE.CylinderGeometry(0.05, 0.05, 16, 8);
  geo.translate(0, 3, 0);
  const mat = new THREE.MeshBasicMaterial({ color });
  const eje = new THREE.Mesh(geo, mat);
  eje.rotation.copy(rotacion);
  scene.add(eje);
}


crearEje(0xff4757, new THREE.Euler(0, 0, -Math.PI/2)); // X → rojo 
crearEje(0x1e90ff, new THREE.Euler(Math.PI/2, 0, 0)); // Y → azul
crearEje(0x2ed573, new THREE.Euler(0, 0, 0)); // Z → verde 

//Robot ────────────────────────────────────────────────────────────────────
const robot = new Robot(scene);

//OrbitControls (inline, sin import extra) ──────────────────────────────────
// Implementación manual ligera de orbit controls
let isDragging = false;
let prevMouse = { x: 0, y: 0 };
let spherical = { theta: Math.PI / 4, phi: Math.PI / 3.5, radius: 22 };
const target = new THREE.Vector3(0, 4, 0);

function updateCamera() {
  camera.position.set(
    target.x + spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta),
    target.y + spherical.radius * Math.cos(spherical.phi),
    target.z + spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta)
  );
  camera.lookAt(target);
}
updateCamera();

renderer.domElement.addEventListener('mousedown', e => {
  isDragging = true;
  prevMouse = { x: e.clientX, y: e.clientY };
});
window.addEventListener('mouseup', () => isDragging = false);
window.addEventListener('mousemove', e => {
  if (!isDragging) return;
  const dx = (e.clientX - prevMouse.x) * 0.006;
  const dy = (e.clientY - prevMouse.y) * 0.006;
  spherical.theta -= dx;
  spherical.phi = Math.max(0.1, Math.min(Math.PI / 2, spherical.phi + dy));
  prevMouse = { x: e.clientX, y: e.clientY };
  updateCamera();
});
renderer.domElement.addEventListener('wheel', e => {
  spherical.radius = Math.max(6, Math.min(50, spherical.radius + e.deltaY * 0.02));
  updateCamera();
}, { passive: true });

// Touch support
let lastTouch = null;
renderer.domElement.addEventListener('touchstart', e => {
  if (e.touches.length === 1) lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
});
renderer.domElement.addEventListener('touchmove', e => {
  if (e.touches.length === 1 && lastTouch) {
    const dx = (e.touches[0].clientX - lastTouch.x) * 0.007;
    const dy = (e.touches[0].clientY - lastTouch.y) * 0.007;
    spherical.theta -= dx;
    spherical.phi = Math.max(0.1, Math.min(Math.PI / 2, spherical.phi + dy));
    lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    updateCamera();
  }
});

//UI ───────────────────────────────────────────────────────────────────────
const inputQ1 = document.getElementById('q1');
const inputQ2 = document.getElementById('q2');
const inputQ3 = document.getElementById('q3');
const spanX   = document.getElementById('ex');
const spanY   = document.getElementById('ey');
const spanZ   = document.getElementById('ez');
const warnBox = document.getElementById('warn-box');

// Modal
const modalOverlay = document.getElementById('modal-overlay');
const modalBody    = document.getElementById('modal-body');
const modalClose   = document.getElementById('modal-close');
modalClose.addEventListener('click', () => modalOverlay.classList.add('hidden'));

function mostrarModal(mensaje) {
  modalBody.innerHTML = mensaje;
  modalOverlay.classList.remove('hidden');
}

// Rangos
const RANGOS = {
  q1: { min: -45,  max: 225, nombre: 'q₁', unidad: '°' },
  q2: { min:   0,  max: 125, nombre: 'q₂', unidad: '°' },
  q3: { min:   0,  max:  30, nombre: 'q₃', unidad: ' cm' },
};

function validar(v1, v2, v3) {
  const errores = [];
  if (v1 < RANGOS.q1.min || v1 > RANGOS.q1.max)
    errores.push(`${RANGOS.q1.nombre} = ${v1}° &nbsp;→&nbsp; debe estar en [${RANGOS.q1.min}°, ${RANGOS.q1.max}°]`);
  if (v2 < RANGOS.q2.min || v2 > RANGOS.q2.max)
    errores.push(`${RANGOS.q2.nombre} = ${v2}° &nbsp;→&nbsp; debe estar en [${RANGOS.q2.min}°, ${RANGOS.q2.max}°]`);
  if (v3 < RANGOS.q3.min || v3 > RANGOS.q3.max)
    errores.push(`${RANGOS.q3.nombre} = ${v3} cm &nbsp;→&nbsp; debe estar en [${RANGOS.q3.min}, ${RANGOS.q3.max}] cm`);
  return errores;
}

function marcarError(input, hayError) {
  input.classList.toggle('error', hayError);
}

function actualizar() {
  const v1 = parseFloat(inputQ1.value);
  const v2 = parseFloat(inputQ2.value);
  const v3 = parseFloat(inputQ3.value);

  if (isNaN(v1) || isNaN(v2) || isNaN(v3)) return;

  const errores = validar(v1, v2, v3);
  const hayError = errores.length > 0;

  marcarError(inputQ1, v1 < RANGOS.q1.min || v1 > RANGOS.q1.max);
  marcarError(inputQ2, v2 < RANGOS.q2.min || v2 > RANGOS.q2.max);
  marcarError(inputQ3, v3 < RANGOS.q3.min || v3 > RANGOS.q3.max);

  warnBox.classList.toggle('hidden', !hayError);

  if (hayError) {
    mostrarModal(errores.join('<br>'));
    return;
  }

  // Actualizar geometría 3D
  robot.actualizar(v1, v2, v3);

  // Cinemática directa -> efector final
  const pos = robot.getEfectorFinal(v1, v2, v3);
  spanX.textContent = pos.x.toFixed(2);
  spanY.textContent = pos.y.toFixed(2);
  spanZ.textContent = pos.z.toFixed(2);
}

inputQ1.addEventListener('change', actualizar);
inputQ2.addEventListener('change', actualizar);
inputQ3.addEventListener('change', actualizar);

//Estado inicial q1=0, q2=0, q3=20 cm ──────────────────────────────────────────────────────────── 
actualizar();

// ── Loop de animación ─────────────────────────────────────────────────────────
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();

//Responsividad ───────────────────────────────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
