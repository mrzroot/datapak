import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

import type { Lang } from '../types';

interface Props {
  lang?: Lang;
}

export function HeroMatrix3D({ lang = 'fa' }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [organized, setOrganized] = useState(true);
  const organizedRef = useRef(true);
  const renderStatic = useRef<(() => void) | null>(null);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    organizedRef.current = organized;
    renderStatic.current?.();
  }, [organized]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglOk(false);
      return;
    }

    const w = el.clientWidth || 420;
    const h = el.clientHeight || 300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(0, 0.4, 7.0);

    const count = 216; // 6 x 6 x 6 ordered matrix vs chaotic scatter
    const gridPos = new Float32Array(count * 3);
    const chaosPos = new Float32Array(count * 3);
    const curPos = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    let i = 0;
    const c1 = new THREE.Color(0x1d4ed8);
    const c2 = new THREE.Color(0x22d3ee);
    const c3 = new THREE.Color(0x6d28d9);

    for (let x = 0; x < 6; x++) {
      for (let y = 0; y < 6; y++) {
        for (let z = 0; z < 6; z++) {
          const idx = i * 3;
          gridPos[idx] = (x - 2.5) * 0.62;
          gridPos[idx + 1] = (y - 2.5) * 0.52;
          gridPos[idx + 2] = (z - 2.5) * 0.52;

          chaosPos[idx] = (Math.sin(i * 12.9898) * 3.1);
          chaosPos[idx + 1] = (Math.cos(i * 78.233) * 2.2);
          chaosPos[idx + 2] = (Math.sin(i * 39.425) * 2.4);

          curPos[idx] = gridPos[idx];
          curPos[idx + 1] = gridPos[idx + 1];
          curPos[idx + 2] = gridPos[idx + 2];

          const col = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
          colors[idx] = col.r;
          colors[idx + 1] = col.g;
          colors[idx + 2] = col.b;
          i++;
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(curPos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({ size: 0.14, vertexColors: true, transparent: true, opacity: 0.92 });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    let raf = 0;
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clock = new THREE.Clock();
    const tick = () => {
      const t = clock.getElapsedTime();
      const target = organizedRef.current ? gridPos : chaosPos;
      const attr = geo.getAttribute('position') as THREE.BufferAttribute;
      for (let k = 0; k < count * 3; k++) {
        curPos[k] += (target[k] - curPos[k]) * 0.08;
      }
      attr.needsUpdate = true;
      points.rotation.y = t * 0.25;
      points.rotation.x = Math.sin(t * 0.3) * 0.18;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    const renderFrame = () => {
      if (!motionPreference.matches) return;
      curPos.set(organizedRef.current ? gridPos : chaosPos);
      (geo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      points.rotation.set(0.25, 0.4, 0);
      renderer.render(scene, camera);
    };
    renderStatic.current = renderFrame;
    const syncMotion = () => {
      cancelAnimationFrame(raf);
      if (motionPreference.matches) renderFrame();
      else tick();
    };
    syncMotion();
    motionPreference.addEventListener('change', syncMotion);

    const onResize = () => {
      const nw = el.clientWidth || 420;
      const nh = el.clientHeight || 300;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      renderFrame();
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      motionPreference.removeEventListener('change', syncMotion);
      renderStatic.current = null;
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  if (!webglOk) {
    return (
      <div className="card" style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg viewBox="0 0 200 140" width="180" aria-hidden="true">
          <rect x="20" y="20" width="32" height="32" rx="4" fill="var(--cobalt)" />
          <rect x="64" y="20" width="32" height="32" rx="4" fill="var(--violet)" />
          <rect x="108" y="20" width="32" height="32" rx="4" fill="var(--emerald)" />
          <rect x="152" y="20" width="32" height="32" rx="4" fill="var(--amber)" />
        </svg>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }}>
      <div
        ref={hostRef}
        onClick={() => setOrganized((v) => !v)}
        title={lang === 'fa' ? 'مرتب یا پراکنده کردن ماتریس نمایشی' : 'Toggle clean or scattered sample matrix'}
        style={{
          width: '100%',
          height: 305,
          borderRadius: 12,
          border: '1px solid var(--line)',
          background: 'radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--cobalt) 12%, var(--panel)), var(--panel))',
          cursor: 'pointer',
          overflow: 'hidden',
        }}
      />
      <button
        type="button"
        aria-pressed={organized}
        className="btn sm"
        onClick={() => setOrganized((v) => !v)}
        style={{ position: 'absolute', bottom: 12, insetInlineEnd: 12 }}
      >
        {organized
          ? (lang === 'fa' ? 'ماتریس: مرتب (کلیک = پراکندگی)' : 'Matrix: Clean (Click to Scatter)')
          : (lang === 'fa' ? 'ماتریس: خام (کلیک = مرتب‌سازی)' : 'Matrix: Raw (Click to Clean)')}
      </button>
    </div>
  );
}
