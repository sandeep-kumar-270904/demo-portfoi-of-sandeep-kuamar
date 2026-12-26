import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { getProjectVisual } from "@/data/projectVisuals";

type ProjectWorld3DProps = {
  slug: string;
  interactive?: boolean;
  className?: string;
};

/**
 * Interactive Three.js 3D world for the featured BuildFlow project.
 * Renders a real-time WebGL architectural constellation (core icosahedron,
 * orbital node rings, connecting edges, and drifting particle field).
 * Falls back cleanly to the SVG visual when WebGL is unavailable (e.g. jsdom).
 */
export default function ProjectWorld3D({
  slug,
  interactive = false,
  className = "h-full w-full",
}: ProjectWorld3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const resetRef = useRef<(() => void) | null>(null);
  const [webglReady, setWebglReady] = useState(true);
  const reduce = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === "undefined") return;

    let renderer: THREE.WebGLRenderer;
    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2") ||
        testCanvas.getContext("webgl") ||
        testCanvas.getContext("experimental-webgl");
      if (!gl) {
        setWebglReady(false);
        return;
      }
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglReady(false);
      return;
    }

    setWebglReady(true);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);
    renderer.setSize(width, height);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070712, 0.045);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 1.3, 8.2);
    camera.lookAt(0, 0, 0);

    // Lighting
    const ambient = new THREE.AmbientLight(0xb8c4ff, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0x00ffb3, 28, 30);
    keyLight.position.set(4.5, 4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x7c6fff, 24, 30);
    rimLight.position.set(-5, -2.5, 4);
    scene.add(rimLight);

    const world = new THREE.Group();
    scene.add(world);

    // Disposables registry
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    // 1. Core wireframe + translucent crystal
    const coreGeo = new THREE.IcosahedronGeometry(1.15, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0a1c26,
      emissive: 0x00ffb3,
      emissiveIntensity: 0.28,
      metalness: 0.75,
      roughness: 0.22,
      flatShading: true,
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x00ffb3,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    geometries.push(coreGeo);
    materials.push(coreMat, wireMat);

    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    const coreWire = new THREE.Mesh(coreGeo, wireMat);
    coreWire.scale.setScalar(1.06);
    world.add(coreMesh, coreWire);

    // 2. Orbital rings
    const ringGeo1 = new THREE.TorusGeometry(2.35, 0.018, 12, 96);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x00ffb3,
      transparent: true,
      opacity: 0.42,
    });
    const ringGeo2 = new THREE.TorusGeometry(3.15, 0.015, 12, 96);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x7c6fff,
      transparent: true,
      opacity: 0.36,
    });
    geometries.push(ringGeo1, ringGeo2);
    materials.push(ringMat1, ringMat2);

    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.set(Math.PI / 2.7, 0.25, 0);
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.set(-Math.PI / 3.2, -0.4, 0.2);
    world.add(ring1, ring2);

    // 3. Satellite service nodes + tether lines
    const nodeSpecs = [
      { pos: [2.2, 0.7, 0.8], color: 0x00ffb3, size: 0.22 },
      { pos: [-2.1, 0.9, -0.6], color: 0x7c6fff, size: 0.2 },
      { pos: [0.6, -1.7, 1.5], color: 0x00b8ff, size: 0.19 },
      { pos: [-1.4, -1.4, 1.1], color: 0xff6b35, size: 0.17 },
      { pos: [1.5, 1.5, -1.4], color: 0x00ffb3, size: 0.16 },
      { pos: [-2.6, -0.3, -1.2], color: 0x00b8ff, size: 0.18 },
    ];
    const satellites: THREE.Mesh[] = [];
    const nodeGeo = new THREE.OctahedronGeometry(1, 0);
    geometries.push(nodeGeo);

    const lineMat = new THREE.LineBasicMaterial({
      color: 0x00ffb3,
      transparent: true,
      opacity: 0.2,
    });
    materials.push(lineMat);

    nodeSpecs.forEach((spec) => {
      const mat = new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.65,
        roughness: 0.2,
        metalness: 0.5,
      });
      materials.push(mat);
      const mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.scale.setScalar(spec.size);
      mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      world.add(mesh);
      satellites.push(mesh);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        mesh.position.clone(),
      ]);
      geometries.push(lineGeo);
      world.add(new THREE.Line(lineGeo, lineMat));
    });

    // 4. Starfield / telemetry particles
    const starCount = 260;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 3.5 + Math.random() * 8.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.65;
      starPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xa8ffe6,
      size: 0.045,
      transparent: true,
      opacity: 0.72,
    });
    geometries.push(starGeo);
    materials.push(starMat);
    const stars = new THREE.Points(starGeo, starMat);
    world.add(stars);

    // 5. Subtle floor reference grid
    const gridHelper = new THREE.GridHelper(18, 24, 0x00ffb3, 0x1b243b);
    gridHelper.position.y = -2.5;
    const gridMats = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.22;
      materials.push(m);
    });
    geometries.push(gridHelper.geometry);
    world.add(gridHelper);

    // Pointer / Orbit state
    let targetRotX = 0.12;
    let targetRotY = -0.3;
    let currentRotX = targetRotX;
    let currentRotY = targetRotY;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    resetRef.current = () => {
      targetRotX = 0.12;
      targetRotY = -0.3;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (dragging && interactive) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        targetRotY += dx * 0.007;
        targetRotX = Math.max(-0.65, Math.min(0.65, targetRotX + dy * 0.006));
        return;
      }
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      if (!interactive) {
        targetRotY = -0.3 + nx * 0.32;
        targetRotX = 0.12 + ny * 0.18;
      }
    };
    const onPointerUp = () => {
      dragging = false;
    };

    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);

    const ro = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let raf = 0;
    const clock = new THREE.Clock();
    const renderFrame = () => {
      const t = clock.getElapsedTime();
      if (!reduce) {
        coreMesh.rotation.y = t * 0.25;
        coreMesh.rotation.x = Math.sin(t * 0.35) * 0.15;
        coreWire.rotation.copy(coreMesh.rotation);
        ring1.rotation.z = t * 0.16;
        ring2.rotation.z = -t * 0.12;
        stars.rotation.y = t * 0.03;
        satellites.forEach((s, i) => {
          s.rotation.y = t * (0.6 + i * 0.08);
          s.position.y += Math.sin(t * 1.4 + i) * 0.0012;
        });
        if (!dragging) {
          targetRotY += 0.0012;
        }
      }
      currentRotX += (targetRotX - currentRotX) * 0.08;
      currentRotY += (targetRotY - currentRotY) * 0.08;
      world.rotation.x = currentRotX;
      world.rotation.y = currentRotY;
      renderer.render(scene, camera);
      if (!reduce) raf = requestAnimationFrame(renderFrame);
    };
    renderFrame();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [interactive, reduce]);

  if (!webglReady) {
    return <div className={className}>{getProjectVisual(slug)}</div>;
  }

  return (
    <div className={`relative overflow-hidden bg-void ${className}`}>
      <div
        ref={containerRef}
        className={`h-full w-full ${interactive ? "cursor-grab active:cursor-grabbing" : ""}`}
        aria-label="Interactive Three.js 3D system world"
      />
      {interactive && (
        <div className="pointer-events-none absolute bottom-4 right-4 z-10 flex items-center gap-2">
          <span className="rounded-full border border-[rgba(255,255,255,0.12)] bg-void/75 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-acid backdrop-blur">
            3D World · Drag to orbit
          </span>
          <button
            type="button"
            onClick={() => resetRef.current?.()}
            aria-label="Reset 3D camera"
            className="hairline-pill pointer-events-auto grid h-7 w-7 place-items-center rounded-full bg-void/80 text-ink-2 backdrop-blur hover:text-acid"
          >
            <RotateCcw size={12} />
          </button>
        </div>
      )}
    </div>
  );
}
