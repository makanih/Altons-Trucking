import gsap from "https://cdn.jsdelivr.net/npm/gsap@3.13.0/+esm";
import { ScrollTrigger } from "https://cdn.jsdelivr.net/npm/gsap@3.13.0/ScrollTrigger/+esm";
import * as THREE from "https://unpkg.com/three@0.169.0/build/three.module.js";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Hover lift micro-interaction (buttons / links) ---------- */
function bindHoverLift(el, scaleAmount = 0.04) {
  if (!el) return;
  gsap.set(el, { transformOrigin: "center" });

  el.addEventListener("mouseenter", () => {
    gsap.to(el, { scale: 1 + scaleAmount, y: -2, duration: 0.3, ease: "power3.out" });
  });
  el.addEventListener("mouseleave", () => {
    gsap.to(el, { scale: 1, y: 0, duration: 0.3, ease: "power3.out" });
  });
  el.addEventListener("mousedown", () => {
    gsap.to(el, { scale: 1 - scaleAmount * 0.5, duration: 0.15, ease: "power2.out" });
  });
  el.addEventListener("mouseup", () => {
    gsap.to(el, { scale: 1 + scaleAmount, duration: 0.15, ease: "power2.out" });
  });
}

document.querySelectorAll("[data-hover-lift]").forEach((el) => {
  const amount = parseFloat(el.dataset.hoverLift) || 0.04;
  bindHoverLift(el, amount);
});

/* ---------- Hero entrance ---------- */
(function heroEntrance() {
  const inner = document.getElementById("heroInner");
  if (!inner) return;
  const items = Array.from(inner.children);

  if (prefersReducedMotion()) {
    gsap.set(items, { opacity: 1 });
    return;
  }

  gsap.fromTo(
    items,
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: "power3.out" }
  );
})();

/* ---------- Stats dashboard: scale-up on scroll ---------- */
(function statsReveal() {
  const section = document.getElementById("statsSection");
  if (!section) return;
  const items = section.querySelectorAll(".stat");

  if (prefersReducedMotion()) {
    gsap.set(items, { opacity: 1 });
    return;
  }

  gsap.fromTo(
    items,
    { opacity: 0, scale: 0.8, y: 14 },
    {
      opacity: 1,
      scale: 1,
      y: 0,
      duration: 0.6,
      ease: "back.out(1.7)",
      stagger: 0.12,
      scrollTrigger: { trigger: section, start: "top 80%" },
    }
  );
})();

/* ---------- Features: alternating slide-in + hover lift ---------- */
(function featuresReveal() {
  const grid = document.getElementById("featuresGrid");
  if (!grid) return;
  const cards = Array.from(grid.children);

  if (prefersReducedMotion()) {
    gsap.set(cards, { opacity: 1 });
  } else {
    gsap.fromTo(
      cards,
      { opacity: 0, y: 30, x: (i) => (i % 3 === 0 ? -50 : i % 3 === 2 ? 50 : 0) },
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: { trigger: grid, start: "top 82%" },
      }
    );
  }

  cards.forEach((card) => {
    gsap.set(card, { transformOrigin: "center" });
    card.addEventListener("mouseenter", () => {
      gsap.to(card, { y: -6, scale: 1.015, duration: 0.35, ease: "power3.out" });
    });
    card.addEventListener("mouseleave", () => {
      gsap.to(card, { y: 0, scale: 1, duration: 0.3, ease: "power3.out" });
    });
  });
})();

/* ---------- Dispatch status dot: pulsing loop ---------- */
(function statusPulse() {
  const pulse = document.getElementById("statusPulse");
  if (!pulse || prefersReducedMotion()) return;

  gsap.fromTo(
    pulse,
    { scale: 1, opacity: 0.6 },
    {
      scale: 1.8,
      opacity: 0,
      duration: 0.9,
      repeat: -1,
      ease: "sine.inOut",
    }
  );
})();

/* ---------- Spline hero background (optional) ---------- */
const SPLINE_SCENE_URL = ""; // paste your .splinecode URL here

(async function splineHero() {
  if (!SPLINE_SCENE_URL) return;
  const layer = document.getElementById("splineLayer");
  if (!layer) return;

  const canvas = document.createElement("canvas");
  layer.appendChild(canvas);

  const { Application } = await import(
    "https://unpkg.com/@splinetool/runtime@1.9.28/build/runtime.js"
  );
  const app = new Application(canvas);
  await app.load(SPLINE_SCENE_URL);
})();

/* ---------- Three.js wireframe globe (footer CTA) ---------- */
(function globe() {
  const container = document.getElementById("globeCanvas");
  if (!container) return;

  const ACCENT = 0xff7a1a;
  const RADIUS = 2.2;
  const DOT_COUNT = 220;
  const ARC_COUNT = 10;
  const reduced = prefersReducedMotion();

  function fibonacciSpherePoints(count, radius) {
    const points = [];
    const offset = 2 / count;
    const increment = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i++) {
      const y = i * offset - 1 + offset / 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const phi = i * increment;
      const x = Math.cos(phi) * r;
      const z = Math.sin(phi) * r;
      points.push(new THREE.Vector3(x, y, z).multiplyScalar(radius));
    }
    return points;
  }

  function buildArc(a, b, radius) {
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const liftedMid = mid.normalize().multiplyScalar(radius * 1.45);
    const curve = new THREE.QuadraticBezierCurve3(a, liftedMid, b);
    const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(32));
    const material = new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.35 });
    return new THREE.Line(geometry, material);
  }

  function buildRing(innerRadius, outerRadius, opacity) {
    const geometry = new THREE.RingGeometry(innerRadius, outerRadius, 96);
    const material = new THREE.MeshBasicMaterial({
      color: ACCENT,
      transparent: true,
      opacity,
      side: THREE.DoubleSide,
    });
    return new THREE.Mesh(geometry, material);
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0.6, 7);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const group = new THREE.Group();
  scene.add(group);

  const wireframe = new THREE.Mesh(
    new THREE.SphereGeometry(RADIUS, 24, 18),
    new THREE.MeshBasicMaterial({ color: ACCENT, wireframe: true, transparent: true, opacity: 0.22 })
  );
  group.add(wireframe);

  const dotPositions = fibonacciSpherePoints(DOT_COUNT, RADIUS * 1.01);
  const dots = new THREE.Points(
    new THREE.BufferGeometry().setFromPoints(dotPositions),
    new THREE.PointsMaterial({ color: ACCENT, size: 0.045, transparent: true, opacity: 0.9, sizeAttenuation: true })
  );
  group.add(dots);

  for (let i = 0; i < ARC_COUNT; i++) {
    const a = dotPositions[Math.floor(Math.random() * dotPositions.length)];
    const b = dotPositions[Math.floor(Math.random() * dotPositions.length)];
    if (a === b) continue;
    group.add(buildArc(a, b, RADIUS));
  }

  const ringGroup = new THREE.Group();
  ringGroup.add(buildRing(RADIUS * 1.5, RADIUS * 1.65, 0.16));
  ringGroup.add(buildRing(RADIUS * 1.75, RADIUS * 1.85, 0.1));
  ringGroup.rotation.x = Math.PI / 2.3;
  ringGroup.rotation.y = 0.15;
  group.add(ringGroup);

  function resize() {
    const { width, height } = container.getBoundingClientRect();
    if (width === 0 || height === 0) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }
  resize();

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  if (reduced) {
    group.rotation.x = 0.1;
    renderer.render(scene, camera);
    return;
  }

  function animate() {
    group.rotation.y += 0.0025;
    group.rotation.x = Math.sin(Date.now() * 0.0002) * 0.08;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
})();
