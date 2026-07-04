// app/landing/components/Pdf3dVisualization.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';
import type * as ThreeTypes from 'three';

type AnimatedPage = ThreeTypes.Group & {
  userData: {
    index: number;
    offset: number;
    start: ThreeTypes.Vector3;
    end: ThreeTypes.Vector3;
    lane: number;
  };
};

type SceneHandles = {
  renderer?: ThreeTypes.WebGLRenderer;
  animationId?: number;
  resize?: () => void;
  pointerMove?: (event: PointerEvent) => void;
  pointerLeave?: () => void;
};

const selectedPageIndexes = [2, 4, 6, 8, 10];

const Pdf3dVisualization = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const container = containerRef.current;
    if (!container) return;

    const handles: SceneHandles = {};
    let disposed = false;

    const initThree = async () => {
      try {
        const THREE = await import('three');

        if (disposed) return;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xf8fafc);

        const camera = new THREE.PerspectiveCamera(
          36,
          container.clientWidth / container.clientHeight,
          0.1,
          100
        );
        camera.position.set(0, 1.35, 9.4);
        camera.lookAt(0, 0.25, 0);

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        container.appendChild(renderer.domElement);
        handles.renderer = renderer;

        const ambient = new THREE.HemisphereLight(0xffffff, 0xdbeafe, 1.9);
        scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
        keyLight.position.set(-3, 6, 6);
        keyLight.castShadow = true;
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.25);
        rimLight.position.set(5, 4, -5);
        scene.add(rimLight);

        const stage = new THREE.Group();
        stage.rotation.x = -0.08;
        scene.add(stage);

        const pointer = new THREE.Vector2(0, 0);
        const targetPointer = new THREE.Vector2(0, 0);

        const pageWidth = 1.38;
        const pageHeight = 1.86;
        const sourceBase = new THREE.Vector3(-2.45, 0.1, 0);
        const outputBase = new THREE.Vector3(2.35, 0.12, 0);
        const sourceStack = new THREE.Group();
        const outputStack = new THREE.Group();
        const flyingGroup = new THREE.Group();
        const trailsGroup = new THREE.Group();
        stage.add(sourceStack, trailsGroup, flyingGroup, outputStack);

        const createPageTexture = (
          index: number,
          accent: string,
          selected = false,
          merged = false
        ) => {
          const canvas = document.createElement('canvas');
          canvas.width = 360;
          canvas.height = 480;
          const ctx = canvas.getContext('2d');

          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = selected ? accent : '#e5e7eb';
            ctx.fillRect(0, 0, canvas.width, 42);

            ctx.fillStyle = selected ? '#eef6ff' : '#f8fafc';
            ctx.fillRect(28, 76, 120, 16);

            ctx.fillStyle = selected ? '#bfdbfe' : '#d1d5db';
            for (let row = 0; row < 7; row += 1) {
              const y = 126 + row * 38;
              const width = row % 3 === 0 ? 250 : row % 2 === 0 ? 286 : 220;
              ctx.fillRect(28, y, width, 10);
            }

            ctx.fillStyle = merged ? '#bbf7d0' : selected ? '#fde68a' : '#e5e7eb';
            ctx.fillRect(28, 322, 176, 16);
            ctx.fillRect(28, 356, 260, 10);

            ctx.fillStyle = selected ? '#1d4ed8' : '#6b7280';
            ctx.font = '600 28px Arial';
            ctx.fillText(String(index).padStart(2, '0'), 282, 406);
          }

          const texture = new THREE.CanvasTexture(canvas);
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
          return texture;
        };

        const createPage = (
          index: number,
          accent: string,
          selected = false,
          merged = false
        ) => {
          const group = new THREE.Group();
          const texture = createPageTexture(index, accent, selected, merged);
          const pageMaterial = new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            map: texture,
            roughness: 0.55,
            metalness: 0,
            clearcoat: selected ? 0.34 : 0.12,
            clearcoatRoughness: 0.48,
            side: THREE.DoubleSide,
          });
          const page = new THREE.Mesh(
            new THREE.PlaneGeometry(pageWidth, pageHeight),
            pageMaterial
          );
          page.castShadow = true;
          page.receiveShadow = true;

          const border = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.PlaneGeometry(pageWidth, pageHeight)),
            new THREE.LineBasicMaterial({
              color: selected ? 0x2563eb : 0xcbd5e1,
              transparent: true,
              opacity: selected ? 0.9 : 0.55,
            })
          );
          border.position.z = 0.003;

          group.add(page, border);
          return group;
        };

        for (let i = 0; i < 13; i += 1) {
          const selected = selectedPageIndexes.includes(i);
          const page = createPage(i + 1, '#3b82f6', selected);
          page.position.set(
            sourceBase.x + i * 0.028,
            sourceBase.y + i * 0.018,
            sourceBase.z - i * 0.04
          );
          page.rotation.set(-0.12 + i * 0.006, -0.22, -0.08 + i * 0.006);
          sourceStack.add(page);
        }

        const outputPages: ThreeTypes.Group[] = [];
        selectedPageIndexes.forEach((index, i) => {
          const page = createPage(index + 1, '#22c55e', true, true);
          page.position.set(
            outputBase.x + i * 0.025,
            outputBase.y + i * 0.022,
            outputBase.z - i * 0.045
          );
          page.rotation.set(-0.1, 0.21, 0.1 - i * 0.005);
          page.scale.setScalar(0.001);
          outputStack.add(page);
          outputPages.push(page);
        });

        const flyingPages: AnimatedPage[] = selectedPageIndexes.map((index, i) => {
          const page = createPage(index + 1, '#2563eb', true) as AnimatedPage;
          const lane = i - (selectedPageIndexes.length - 1) / 2;
          page.userData = {
            index,
            offset: i * 0.13,
            lane,
            start: new THREE.Vector3(
              sourceBase.x + index * 0.028,
              sourceBase.y + index * 0.018,
              sourceBase.z - index * 0.04
            ),
            end: new THREE.Vector3(
              outputBase.x + i * 0.025,
              outputBase.y + i * 0.022,
              outputBase.z - i * 0.045
            ),
          };
          page.position.copy(page.userData.start);
          page.rotation.set(-0.1, -0.2, -0.05);
          flyingGroup.add(page);
          return page;
        });

        const trailMaterial = new THREE.LineBasicMaterial({
          color: 0x60a5fa,
          transparent: true,
          opacity: 0.22,
        });

        flyingPages.forEach((page) => {
          const points = [];
          for (let j = 0; j <= 24; j += 1) {
            const t = j / 24;
            const x = THREE.MathUtils.lerp(page.userData.start.x, page.userData.end.x, t);
            const y =
              THREE.MathUtils.lerp(page.userData.start.y, page.userData.end.y, t) +
              Math.sin(t * Math.PI) * (1.1 + Math.abs(page.userData.lane) * 0.12);
            const z =
              THREE.MathUtils.lerp(page.userData.start.z, page.userData.end.z, t) +
              page.userData.lane * 0.16;
            points.push(new THREE.Vector3(x, y, z));
          }
          const curve = new THREE.CatmullRomCurve3(points);
          const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(64));
          const trail = new THREE.Line(geometry, trailMaterial.clone());
          trailsGroup.add(trail);
        });

        const binder = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, pageHeight + 0.08, 0.1),
          new THREE.MeshStandardMaterial({
            color: 0x16a34a,
            roughness: 0.44,
            metalness: 0.08,
          })
        );
        binder.position.set(outputBase.x - pageWidth / 2 - 0.02, outputBase.y + 0.05, 0.06);
        binder.rotation.set(-0.1, 0.21, 0.1);
        binder.scale.setScalar(0.001);
        outputStack.add(binder);

        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(8, 3.7),
          new THREE.ShadowMaterial({
            color: 0x475569,
            transparent: true,
            opacity: 0.13,
          })
        );
        floor.position.set(0, -1.08, 0);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        scene.add(floor);

        const progressEase = (value: number) =>
          value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;

        const updatePagePath = (page: AnimatedPage, progress: number, time: number) => {
          const eased = progressEase(progress);
          const lift = Math.sin(progress * Math.PI) * (1.2 + Math.abs(page.userData.lane) * 0.16);
          page.position.lerpVectors(page.userData.start, page.userData.end, eased);
          page.position.y += lift;
          page.position.z += page.userData.lane * Math.sin(progress * Math.PI) * 0.22;

          page.rotation.x = THREE.MathUtils.lerp(-0.12, -0.1, eased);
          page.rotation.y = THREE.MathUtils.lerp(-0.28, 0.22, eased);
          page.rotation.z =
            THREE.MathUtils.lerp(-0.16, 0.08, eased) +
            Math.sin(time * 3 + page.userData.index) * 0.025 * (1 - progress);
          page.scale.setScalar(1);
        };

        const clock = new THREE.Clock();
        const cycleLength = 6.4;

        const animate = () => {
          const elapsed = clock.getElapsedTime();
          const cycle = (elapsed % cycleLength) / cycleLength;

          pointer.lerp(targetPointer, 0.06);
          stage.rotation.y = pointer.x * 0.13 + Math.sin(elapsed * 0.35) * 0.025;
          stage.rotation.x = -0.08 + pointer.y * 0.055;
          camera.position.x = pointer.x * 0.22;
          camera.position.y = 1.35 + pointer.y * 0.12;
          camera.lookAt(0, 0.25, 0);

          sourceStack.children.forEach((page, i) => {
            page.position.y =
              sourceBase.y + i * 0.018 + Math.sin(elapsed * 1.2 + i * 0.6) * 0.006;
          });

          flyingPages.forEach((page) => {
            const delayed = THREE.MathUtils.clamp((cycle - page.userData.offset) / 0.58, 0, 1);

            if (cycle > 0.78) {
              const reset = (cycle - 0.78) / 0.22;
              page.position.lerpVectors(page.userData.end, page.userData.start, progressEase(reset));
              page.position.y += Math.sin(reset * Math.PI) * 0.65;
              page.rotation.set(-0.1, -0.22, -0.12);
              page.scale.setScalar(1 - reset * 0.08);
            } else {
              updatePagePath(page, delayed, elapsed);
            }
          });

          const outputReveal = THREE.MathUtils.smoothstep(cycle, 0.42, 0.72);
          outputPages.forEach((page, i) => {
            const pageReveal = THREE.MathUtils.clamp((outputReveal - i * 0.09) / 0.55, 0, 1);
            const settle = progressEase(pageReveal);
            page.scale.setScalar(THREE.MathUtils.lerp(0.001, 1, settle));
            page.position.y =
              outputBase.y + i * 0.022 + Math.sin(elapsed * 1.4 + i) * 0.006 * settle;
          });
          binder.scale.setScalar(THREE.MathUtils.lerp(0.001, 1, progressEase(outputReveal)));

          trailsGroup.children.forEach((trail, i) => {
            const material = (trail as ThreeTypes.Line).material as ThreeTypes.LineBasicMaterial;
            material.opacity = 0.06 + Math.sin(elapsed * 2.2 + i) * 0.035 + outputReveal * 0.16;
          });

          renderer.render(scene, camera);
          handles.animationId = requestAnimationFrame(animate);
        };

        handles.pointerMove = (event: PointerEvent) => {
          const rect = container.getBoundingClientRect();
          targetPointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
          targetPointer.y = -(((event.clientY - rect.top) / rect.height - 0.5) * 2);
        };

        handles.pointerLeave = () => {
          targetPointer.set(0, 0);
        };

        handles.resize = () => {
          const width = container.clientWidth;
          const height = container.clientHeight;
          renderer.setSize(width, height);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        };

        container.addEventListener('pointermove', handles.pointerMove);
        container.addEventListener('pointerleave', handles.pointerLeave);
        window.addEventListener('resize', handles.resize);

        setIsLoaded(true);
        animate();
      } catch (error) {
        console.error('Error initializing Three.js:', error);
      }
    };

    initThree();

    return () => {
      disposed = true;

      if (handles.animationId) {
        cancelAnimationFrame(handles.animationId);
      }

      if (handles.pointerMove) {
        container.removeEventListener('pointermove', handles.pointerMove);
      }

      if (handles.pointerLeave) {
        container.removeEventListener('pointerleave', handles.pointerLeave);
      }

      if (handles.resize) {
        window.removeEventListener('resize', handles.resize);
      }

      if (handles.renderer) {
        if (container.contains(handles.renderer.domElement)) {
          container.removeChild(handles.renderer.domElement);
        }
        handles.renderer.dispose();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-[400px] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50 shadow-sm sm:h-[500px]"
    >
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-50">
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-500" />
            <span className="text-sm text-slate-500">Loading 3D visualization...</span>
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-4 left-1/2 hidden -translate-x-1/2 items-center gap-3 rounded-full border border-white/70 bg-white/80 px-4 py-2 text-xs font-medium text-slate-700 shadow-sm backdrop-blur sm:flex">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-blue-500" />
          Extract pages
        </span>
        <span className="h-4 w-px bg-slate-300" />
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          Build new PDF
        </span>
      </div>
    </div>
  );
};

export default Pdf3dVisualization;
