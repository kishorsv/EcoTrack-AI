import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SmartBin, Vehicle } from '../types';

interface SmartCityCanvasProps {
  bins: SmartBin[];
  vehicles: Vehicle[];
  selectedBinId: string | null;
  onSelectBin: (id: string) => void;
  onEmptyBin: (id: string) => void;
  showHeatmap?: boolean;
  heatmapFilter?: 'all' | 'elevated' | 'critical';
  heatmapOpacity?: number;
  onToggleHeatmap?: () => void;
}

export const SmartCityCanvas: React.FC<SmartCityCanvasProps> = ({
  bins,
  vehicles,
  selectedBinId,
  onSelectBin,
  onEmptyBin,
  showHeatmap = true,
  heatmapFilter = 'all',
  heatmapOpacity = 0.75,
  onToggleHeatmap,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeView, setActiveView] = useState<'isometric' | 'top' | 'pedestrian'>('isometric');
  const [showTelemetry, setShowTelemetry] = useState<boolean>(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [hoveredObject, setHoveredObject] = useState<string | null>(null);

  const selectedBin = bins.find((b) => b.id === selectedBinId);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL as required by Three.js directives
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050811);
    scene.fog = new THREE.FogExp2(0x050811, 0.022);

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      200
    );
    camera.position.set(24, 22, 28);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    container.appendChild(renderer.domElement);

    // Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0x40e0d0, 0x050811, 1.8);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0x00ffaa, 2.8);
    dirLight.position.set(15, 25, 12);
    dirLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      dirLight.shadow.mapSize.width = 1024;
      dirLight.shadow.mapSize.height = 1024;
      dirLight.shadow.camera.near = 0.5;
      dirLight.shadow.camera.far = 60;
      dirLight.shadow.camera.left = -20;
      dirLight.shadow.camera.right = 20;
      dirLight.shadow.camera.top = 20;
      dirLight.shadow.camera.bottom = -20;
    }
    scene.add(dirLight);

    const accentLight = new THREE.PointLight(0x38bdf8, 3, 30);
    accentLight.position.set(-10, 8, -10);
    scene.add(accentLight);

    // Procedural Cyber Pedestal Platform (like in Screenshot 191250)
    const baseGroup = new THREE.Group();
    scene.add(baseGroup);

    // Metallic pedestal box
    const pedestalGeo = new THREE.BoxGeometry(32, 2, 32);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x0b111e,
      roughness: 0.35,
      metalness: 0.85,
    });
    const pedestalMesh = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestalMesh.position.y = -1;
    pedestalMesh.receiveShadow = true;
    baseGroup.add(pedestalMesh);

    // Neon edge trim for pedestal
    const edgeGeo = new THREE.BoxGeometry(32.4, 0.2, 32.4);
    const edgeMat = new THREE.MeshBasicMaterial({ color: 0x00ff88 });
    const edgeMesh = new THREE.Mesh(edgeGeo, edgeMat);
    edgeMesh.position.y = 0.05;
    baseGroup.add(edgeMesh);

    // Grid Texture Generator
    const createGridTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#060a14';
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#00ff8822';
      ctx.lineWidth = 2;
      const step = 32;
      for (let x = 0; x <= 512; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 512);
        ctx.stroke();
      }
      for (let y = 0; y <= 512; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
      }

      // Circuit dots
      ctx.fillStyle = '#00ffaa66';
      for (let i = 0; i < 20; i++) {
        const cx = Math.floor(Math.random() * 16) * 32;
        const cy = Math.floor(Math.random() * 16) * 32;
        ctx.beginPath();
        ctx.arc(cx, cy, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(2, 2);
      return texture;
    };

    const gridPlateGeo = new THREE.PlaneGeometry(31.6, 31.6);
    const gridPlateMat = new THREE.MeshStandardMaterial({
      map: createGridTexture(),
      roughness: 0.2,
      metalness: 0.7,
    });
    const gridPlate = new THREE.Mesh(gridPlateGeo, gridPlateMat);
    gridPlate.rotation.x = -Math.PI / 2;
    gridPlate.position.y = 0.08;
    gridPlate.receiveShadow = true;
    baseGroup.add(gridPlate);

    // Glowing roads / bus transit lines (neon cross)
    const roadMat = new THREE.MeshBasicMaterial({ color: 0x00ffcc, transparent: true, opacity: 0.7 });
    const road1 = new THREE.Mesh(new THREE.PlaneGeometry(31.6, 2.2), roadMat);
    road1.rotation.x = -Math.PI / 2;
    road1.position.y = 0.1;
    baseGroup.add(road1);

    const road2 = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 31.6), roadMat);
    road2.rotation.x = -Math.PI / 2;
    road2.position.y = 0.105;
    baseGroup.add(road2);

    // BUILDINGS (Composite procedural models: 3-12 parts each)
    const buildingGroup = new THREE.Group();
    scene.add(buildingGroup);

    interface BuildingConfig {
      x: number;
      z: number;
      width: number;
      depth: number;
      height: number;
      type: 'tower' | 'commercial' | 'industrial' | 'tech';
    }

    const buildings: BuildingConfig[] = [
      // Downtown District (Quadrant 1)
      { x: 5, z: 5, width: 3.5, depth: 3.5, height: 11, type: 'tower' },
      { x: 9.5, z: 6, width: 3, depth: 2.8, height: 8.5, type: 'tower' },
      { x: 6, z: 9.5, width: 2.6, depth: 3.2, height: 9.5, type: 'tower' },
      { x: 10, z: 10, width: 2.8, depth: 2.8, height: 7, type: 'commercial' },

      // Tech Innovation District (Quadrant 2)
      { x: -6, z: 6, width: 4.5, depth: 3.8, height: 6.5, type: 'tech' },
      { x: -10, z: 8, width: 3.2, depth: 4.0, height: 5.0, type: 'tech' },
      { x: -6.5, z: 11, width: 3.5, depth: 3.0, height: 7.2, type: 'commercial' },

      // Clean Industrial & Energy Sector (Quadrant 3)
      { x: -7, z: -7, width: 5.5, depth: 4.5, height: 3.5, type: 'industrial' },
      { x: -11, z: -6, width: 3.2, depth: 3.2, height: 4.2, type: 'industrial' },

      // Eco-Residential & Harbor (Quadrant 4)
      { x: 6, z: -6, width: 3.8, depth: 3.8, height: 5.8, type: 'commercial' },
      { x: 10, z: -7, width: 3.2, depth: 3.5, height: 4.8, type: 'commercial' },
      { x: 7, z: -11, width: 4.2, depth: 3.0, height: 5.2, type: 'commercial' },
    ];

    buildings.forEach((b) => {
      const bldg = new THREE.Group();
      bldg.position.set(b.x, 0, b.z);

      // 1. Primary Hull
      const mainGeo = new THREE.BoxGeometry(b.width, b.height, b.depth);
      const mainMat = new THREE.MeshStandardMaterial({
        color: b.type === 'tower' ? 0x0f1c30 : b.type === 'tech' ? 0x0e2735 : 0x141f2a,
        roughness: 0.25,
        metalness: 0.8,
      });
      const mainMesh = new THREE.Mesh(mainGeo, mainMat);
      mainMesh.position.y = b.height / 2;
      mainMesh.castShadow = !isSoftwareGl;
      mainMesh.receiveShadow = true;
      bldg.add(mainMesh);

      // 2. Secondary read: Roof crown or antenna
      const roofGeo = new THREE.BoxGeometry(b.width * 0.8, 0.4, b.depth * 0.8);
      const roofMat = new THREE.MeshStandardMaterial({
        color: 0x00ff88,
        emissive: 0x00ff88,
        emissiveIntensity: 0.35,
        roughness: 0.3,
      });
      const roofMesh = new THREE.Mesh(roofGeo, roofMat);
      roofMesh.position.y = b.height + 0.2;
      bldg.add(roofMesh);

      // 3. Accent detail: Antenna mast with blinking beacon
      if (b.type === 'tower') {
        const mastGeo = new THREE.CylinderGeometry(0.04, 0.08, 2.5, 8);
        const mastMat = new THREE.MeshStandardMaterial({ color: 0x8899aa, metalness: 0.9 });
        const mastMesh = new THREE.Mesh(mastGeo, mastMat);
        mastMesh.position.y = b.height + 1.25;
        bldg.add(mastMesh);

        const beaconGeo = new THREE.SphereGeometry(0.14, 8, 8);
        const beaconMat = new THREE.MeshBasicMaterial({ color: 0x00ffaa });
        const beacon = new THREE.Mesh(beaconGeo, beaconMat);
        beacon.position.y = b.height + 2.5;
        bldg.add(beacon);
      }

      // Cooling towers or chimneys for industrial sector
      if (b.type === 'industrial') {
        for (let i = 0; i < 2; i++) {
          const chimneyGeo = new THREE.CylinderGeometry(0.5, 0.8, 4.5, 16);
          const chimneyMat = new THREE.MeshStandardMaterial({ color: 0x223344, roughness: 0.6 });
          const chimney = new THREE.Mesh(chimneyGeo, chimneyMat);
          chimney.position.set(-1.2 + i * 2.2, 2.25, 1.2);
          bldg.add(chimney);

          // Glowing clean steam ring
          const ringGeo = new THREE.TorusGeometry(0.52, 0.06, 8, 24);
          const ringMat = new THREE.MeshBasicMaterial({ color: 0x00ffff });
          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.set(-1.2 + i * 2.2, 4.5, 1.2);
          bldg.add(ring);
        }
      }

      // Holographic window matrix strips
      const stripGeo = new THREE.PlaneGeometry(b.width * 0.85, b.height * 0.85);
      const stripMat = new THREE.MeshBasicMaterial({
        color: 0x00ffaa,
        transparent: true,
        opacity: 0.15,
        wireframe: true,
      });
      const stripMesh = new THREE.Mesh(stripGeo, stripMat);
      stripMesh.position.set(0, b.height / 2, b.depth / 2 + 0.02);
      bldg.add(stripMesh);

      buildingGroup.add(bldg);
    });

    // SMART BINS (Interactive 3D Objects with Status Rings & Fill Levels)
    const binMeshes = new Map<string, THREE.Group>();
    const interactiveObjects: THREE.Object3D[] = [];

    bins.forEach((bin) => {
      const binGroup = new THREE.Group();
      binGroup.name = `bin-${bin.id}`;
      binGroup.userData = { binId: bin.id, binCode: bin.code };

      // Map latitude/longitude to local 3D city space
      const normX = ((bin.longitude - -122.4194) / 0.04) * 12;
      const normZ = ((bin.latitude - 37.7749) / 0.02) * 12;
      const posX = THREE.MathUtils.clamp(normX, -13, 13);
      const posZ = THREE.MathUtils.clamp(normZ, -13, 13);
      binGroup.position.set(posX, 0.1, posZ);

      // Bin housing (composite 4 parts)
      const isSelected = bin.id === selectedBinId;
      const isCritical = bin.fillLevel >= 90;
      const isWarning = bin.fillLevel >= 75 && bin.fillLevel < 90;

      const binColor = isCritical ? 0xef4444 : isWarning ? 0xf59e0b : 0x10b981;

      // Base cylinder/box
      const bodyGeo = new THREE.CylinderGeometry(0.35, 0.38, 0.9, 16);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.7,
        roughness: 0.3,
      });
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      bodyMesh.position.y = 0.45;
      bodyMesh.castShadow = !isSoftwareGl;
      binGroup.add(bodyMesh);

      // Solar lid
      const lidGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.12, 16);
      const lidMat = new THREE.MeshStandardMaterial({
        color: 0x090d16,
        roughness: 0.1,
        metalness: 0.9,
      });
      const lidMesh = new THREE.Mesh(lidGeo, lidMat);
      lidMesh.position.y = 0.95;
      binGroup.add(lidMesh);

      // Fill level visualizer column (inside glowing transparent ring)
      const fillHeight = 0.7 * (bin.fillLevel / 100);
      const fillGeo = new THREE.CylinderGeometry(0.36, 0.36, Math.max(0.05, fillHeight), 16);
      const fillMat = new THREE.MeshBasicMaterial({
        color: binColor,
        transparent: true,
        opacity: 0.85,
      });
      const fillMesh = new THREE.Mesh(fillGeo, fillMat);
      fillMesh.position.y = 0.1 + fillHeight / 2;
      binGroup.add(fillMesh);

      // IoT Holographic Ping Ring
      const pingRingGeo = new THREE.RingGeometry(0.5, 0.7, 24);
      const pingRingMat = new THREE.MeshBasicMaterial({
        color: binColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isSelected ? 0.9 : 0.4,
      });
      const pingRing = new THREE.Mesh(pingRingGeo, pingRingMat);
      pingRing.rotation.x = -Math.PI / 2;
      pingRing.position.y = 0.05;
      binGroup.add(pingRing);

      // Floating Sensor Beacon Indicator
      const beaconGeo = new THREE.SphereGeometry(0.12, 12, 12);
      const beaconMat = new THREE.MeshBasicMaterial({ color: binColor });
      const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
      beaconMesh.position.y = 1.35;
      binGroup.add(beaconMesh);

      scene.add(binGroup);
      binMeshes.set(bin.id, binGroup);
      interactiveObjects.push(bodyMesh);
      // Link child to parent
      bodyMesh.userData = { binId: bin.id };
    });

    // 3D WASTE OVERFLOW HEATMAP OVERLAY LAYER
    const heatmapGroup = new THREE.Group();
    heatmapGroup.name = 'waste-overflow-heatmap';
    scene.add(heatmapGroup);

    const pulsingHazardRings: THREE.Mesh[] = [];
    const pulsingHazardBeams: THREE.Mesh[] = [];

    if (showHeatmap) {
      bins.forEach((bin) => {
        if (heatmapFilter === 'critical' && bin.fillLevel < 85) return;
        if (heatmapFilter === 'elevated' && bin.fillLevel < 70) return;

        const normX = ((bin.longitude - -122.4194) / 0.04) * 12;
        const normZ = ((bin.latitude - 37.7749) / 0.02) * 12;
        const posX = THREE.MathUtils.clamp(normX, -13, 13);
        const posZ = THREE.MathUtils.clamp(normZ, -13, 13);

        const isCrit = bin.fillLevel >= 85;
        const isElev = bin.fillLevel >= 70 && bin.fillLevel < 85;

        // Radius proportional to fill level and risk
        const heatRadius = isCrit ? 4.5 : isElev ? 3.2 : 2.2;

        // Procedural radial thermal gradient texture
        const hCanvas = document.createElement('canvas');
        hCanvas.width = 128;
        hCanvas.height = 128;
        const hCtx = hCanvas.getContext('2d')!;
        const grad = hCtx.createRadialGradient(64, 64, 0, 64, 64, 64);

        if (isCrit) {
          grad.addColorStop(0, 'rgba(255, 30, 30, 0.95)');
          grad.addColorStop(0.35, 'rgba(239, 68, 68, 0.7)');
          grad.addColorStop(0.7, 'rgba(245, 158, 11, 0.35)');
          grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        } else if (isElev) {
          grad.addColorStop(0, 'rgba(255, 180, 20, 0.9)');
          grad.addColorStop(0.4, 'rgba(245, 158, 11, 0.6)');
          grad.addColorStop(0.75, 'rgba(234, 179, 8, 0.25)');
          grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
        } else {
          grad.addColorStop(0, 'rgba(56, 189, 248, 0.75)');
          grad.addColorStop(0.4, 'rgba(16, 185, 129, 0.5)');
          grad.addColorStop(0.8, 'rgba(16, 185, 129, 0.15)');
          grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
        }

        hCtx.fillStyle = grad;
        hCtx.fillRect(0, 0, 128, 128);

        const heatTex = new THREE.CanvasTexture(hCanvas);
        const heatGeo = new THREE.PlaneGeometry(heatRadius * 2, heatRadius * 2);
        const heatMat = new THREE.MeshBasicMaterial({
          map: heatTex,
          transparent: true,
          opacity: heatmapOpacity,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const heatMesh = new THREE.Mesh(heatGeo, heatMat);
        heatMesh.rotation.x = -Math.PI / 2;
        heatMesh.position.set(posX, 0.08, posZ);
        heatmapGroup.add(heatMesh);

        // Ground hazard pulsating ring for warning/critical overflow zones
        if (isElev || isCrit) {
          const ringGeo = new THREE.RingGeometry(heatRadius * 0.7, heatRadius * 0.88, 32);
          const ringMat = new THREE.MeshBasicMaterial({
            color: isCrit ? 0xff2222 : 0xf59e0b,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.65,
            blending: THREE.AdditiveBlending,
          });
          const ringMesh = new THREE.Mesh(ringGeo, ringMat);
          ringMesh.rotation.x = -Math.PI / 2;
          ringMesh.position.set(posX, 0.09, posZ);
          heatmapGroup.add(ringMesh);
          pulsingHazardRings.push(ringMesh);
        }

        // Vertical holographic beacon pillar for critical bins
        if (isCrit) {
          const beamGeo = new THREE.CylinderGeometry(0.08, 0.35, 7, 16, 1, true);
          const beamMat = new THREE.MeshBasicMaterial({
            color: 0xff2244,
            transparent: true,
            opacity: 0.55,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const beam = new THREE.Mesh(beamGeo, beamMat);
          beam.position.set(posX, 3.6, posZ);
          heatmapGroup.add(beam);
          pulsingHazardBeams.push(beam);
        }
      });
    }

    // COLLECTION TRUCKS (Animated moving along route lines)
    const truckGroup = new THREE.Group();
    scene.add(truckGroup);

    // Cab
    const cabGeo = new THREE.BoxGeometry(0.8, 0.7, 0.9);
    const cabMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3, metalness: 0.6 });
    const cab = new THREE.Mesh(cabGeo, cabMat);
    cab.position.set(0.6, 0.45, 0);
    truckGroup.add(cab);

    // Compactor Body
    const compactorGeo = new THREE.BoxGeometry(1.6, 0.85, 0.88);
    const compactorMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.5 });
    const compactor = new THREE.Mesh(compactorGeo, compactorMat);
    compactor.position.set(-0.6, 0.55, 0);
    truckGroup.add(compactor);

    // Headlights
    const lightGeo = new THREE.SphereGeometry(0.08, 8, 8);
    const lightMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
    const hl1 = new THREE.Mesh(lightGeo, lightMat);
    hl1.position.set(1.02, 0.35, 0.3);
    const hl2 = new THREE.Mesh(lightGeo, lightMat);
    hl2.position.set(1.02, 0.35, -0.3);
    truckGroup.add(hl1, hl2);

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.15, 12);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.9 });
    const wheelOffsets = [
      [0.6, 0.2, 0.48],
      [0.6, 0.2, -0.48],
      [-0.4, 0.2, 0.48],
      [-0.4, 0.2, -0.48],
      [-1.0, 0.2, 0.48],
      [-1.0, 0.2, -0.48],
    ];
    wheelOffsets.forEach(([wx, wy, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, wy, wz);
      truckGroup.add(wheel);
    });

    truckGroup.position.set(0, 0.1, 0);

    // Mouse & Raycasting controls
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let spherical = {
      radius: 36,
      theta: Math.PI / 4,
      phi: Math.PI / 3.4,
    };

    const updateCameraFromSpherical = () => {
      spherical.phi = Math.max(0.1, Math.min(Math.PI / 2.05, spherical.phi));
      spherical.radius = Math.max(12, Math.min(65, spherical.radius));

      camera.position.x = spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
      camera.position.y = spherical.radius * Math.cos(spherical.phi);
      camera.position.z = spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);
      camera.lookAt(0, 1, 0);
    };

    updateCameraFromSpherical();

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / container.clientWidth) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / container.clientHeight) * 2 + 1;

      if (isDragging) {
        const deltaX = e.clientX - prevMouseX;
        const deltaY = e.clientY - prevMouseY;
        spherical.theta -= deltaX * 0.006;
        spherical.phi -= deltaY * 0.006;
        updateCameraFromSpherical();
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      } else {
        // Raycast for hover
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(interactiveObjects, false);
        if (intersects.length > 0) {
          const hitBinId = intersects[0].object.userData.binId;
          const hitBin = bins.find((b) => b.id === hitBinId);
          setHoveredObject(hitBin ? `${hitBin.code} — ${hitBin.name} (${hitBin.fillLevel}%)` : null);
          container.style.cursor = 'pointer';
        } else {
          setHoveredObject(null);
          container.style.cursor = 'default';
        }
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      if (Math.abs(e.clientX - prevMouseX) < 4 && Math.abs(e.clientY - prevMouseY) < 4) {
        // Clicked!
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(interactiveObjects, false);
        if (intersects.length > 0) {
          const hitBinId = intersects[0].object.userData.binId;
          if (hitBinId) onSelectBin(hitBinId);
        }
      }
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      spherical.radius += e.deltaY * 0.03;
      updateCameraFromSpherical();
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('wheel', onWheel, { passive: false });

    // Animation Loop using modern THREE.Timer API (replaces deprecated THREE.Clock)
    let animationFrameId: number;
    const timer = new THREE.Timer();

    const animate = (timestamp?: number) => {
      timer.update(timestamp);
      const delta = timer.getDelta();
      const time = timer.getElapsed();

      // Truck animated loop along path
      const truckSpeed = 0.4;
      const truckDist = (time * truckSpeed) % 1;
      // Follow cross path
      const radius = 11;
      const angle = time * 0.35;
      truckGroup.position.x = Math.sin(angle) * radius;
      truckGroup.position.z = Math.cos(angle) * radius;
      truckGroup.rotation.y = angle + Math.PI / 2;

      // Pulse rings on smart bins
      binMeshes.forEach((group, id) => {
        const beacon = group.children[4];
        if (beacon) {
          beacon.position.y = 1.35 + Math.sin(time * 3 + id.charCodeAt(id.length - 1)) * 0.08;
        }
      });

      // Pulse 3D overflow heatmap rings and critical beacons
      pulsingHazardRings.forEach((ring, idx) => {
        const pulse = 1 + Math.sin(time * 3.2 + idx * 0.8) * 0.12;
        ring.scale.set(pulse, pulse, 1);
      });
      pulsingHazardBeams.forEach((beam, idx) => {
        const alpha = 0.4 + Math.sin(time * 4 + idx) * 0.25;
        (beam.material as THREE.MeshBasicMaterial).opacity = alpha;
      });

      if (autoRotate && !isDragging) {
        spherical.theta += delta * 0.15;
        updateCameraFromSpherical();
      }

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      timer.dispose();
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('wheel', onWheel);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [bins, selectedBinId, autoRotate, showHeatmap, heatmapFilter, heatmapOpacity]);

  return (
    <div className="relative w-full h-[640px] lg:h-[720px] rounded-2xl overflow-hidden border border-emerald-500/20 shadow-2xl bg-[#060a12]">
      {/* 3D WebGL Canvas Container */}
      <div ref={mountRef} className="w-full h-full select-none" />

      {/* Top Holographic Header Overlay */}
      <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="flex items-center gap-3 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-xl border border-emerald-500/30 shadow-lg pointer-events-auto">
          <div className="relative flex items-center justify-center w-3 h-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="absolute w-4 h-4 rounded-full bg-emerald-400/40 animate-ping" />
          </div>
          <div>
            <div className="text-xs font-mono font-semibold tracking-wider text-emerald-400 uppercase">
              Digital Twin Command Grid
            </div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              Metro Sector 01 • Active Simulation
            </div>
          </div>
        </div>

        {/* Floating Telemetry Stats Widget */}
        {showTelemetry && (
          <div className="flex items-center gap-4 bg-slate-950/80 backdrop-blur-md px-4 py-2 rounded-xl border border-cyan-500/30 text-xs font-mono text-slate-300 pointer-events-auto">
            <div>
              <span className="text-slate-500">BINS:</span>{' '}
              <span className="text-emerald-400 font-bold">{bins.length} Online</span>
            </div>
            <div className="h-3 w-px bg-slate-800" />
            <div>
              <span className="text-slate-500">CRITICAL:</span>{' '}
              <span className="text-rose-400 font-bold">
                {bins.filter((b) => b.fillLevel >= 90).length} Overflows
              </span>
            </div>
            <div className="h-3 w-px bg-slate-800" />
            <div>
              <span className="text-slate-500">FLEET:</span>{' '}
              <span className="text-cyan-400 font-bold">{vehicles.length} Trucks Active</span>
            </div>
          </div>
        )}

        {/* 3D Waste Overflow Heatmap Indicator & Legend */}
        {showHeatmap && (
          <div className="flex items-center gap-2.5 bg-slate-900/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-rose-500/40 shadow-xl text-xs font-mono text-white pointer-events-auto">
            <div className="flex items-center gap-1.5 text-rose-400 font-bold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
              </span>
              <span>OVERFLOW HEATMAP ACTIVE</span>
            </div>
            <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-800 text-[11px]">
              <span className="flex items-center gap-1 text-rose-300 font-semibold">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>≥85% Hotspot</span>
              </span>
              <span className="flex items-center gap-1 text-amber-300 font-semibold">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>70-84% Elevated</span>
              </span>
              <span className="flex items-center gap-1 text-emerald-300 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>&lt;70% Safe</span>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Hover Tooltip */}
      {hoveredObject && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-emerald-950/90 border border-emerald-400/60 rounded-full text-xs font-mono text-emerald-200 backdrop-blur-md shadow-xl pointer-events-none">
          🔍 {hoveredObject}
        </div>
      )}

      {/* Selected Bin Detail Floating Card */}
      {selectedBin && (
        <div className="absolute bottom-20 left-4 w-80 bg-slate-900/90 backdrop-blur-xl border border-emerald-500/40 rounded-2xl p-4 shadow-2xl text-slate-100 z-10 transition-all">
          <div className="flex items-start justify-between mb-2">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                {selectedBin.code}
              </span>
              <h4 className="text-sm font-bold mt-1 text-white">{selectedBin.name}</h4>
              <p className="text-xs text-slate-400">{selectedBin.location}</p>
            </div>
            <div
              className={`text-xs px-2 py-1 rounded font-bold uppercase ${
                selectedBin.fillLevel >= 90
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  : selectedBin.fillLevel >= 75
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}
            >
              {selectedBin.fillLevel}% Full
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden my-3">
            <div
              className={`h-full transition-all duration-500 ${
                selectedBin.fillLevel >= 90
                  ? 'bg-gradient-to-r from-rose-500 to-amber-500'
                  : 'bg-gradient-to-r from-emerald-500 to-cyan-400'
              }`}
              style={{ width: `${selectedBin.fillLevel}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-300 my-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
            <div>
              <span className="text-slate-500">TYPE:</span> {selectedBin.wasteType}
            </div>
            <div>
              <span className="text-slate-500">TEMP:</span> {selectedBin.temperature}°C
            </div>
            <div>
              <span className="text-slate-500">BATTERY:</span> {selectedBin.batteryLevel}%
            </div>
            <div>
              <span className="text-slate-500">SENSOR:</span> {selectedBin.sensorId}
            </div>
          </div>

          <div className="flex gap-2 mt-3">
            <button
              onClick={() => onEmptyBin(selectedBin.id)}
              className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-bold py-1.5 px-3 rounded-lg text-xs shadow-md transition-all active:scale-95"
            >
              Dispatch Pickup
            </button>
            <button
              onClick={() => onSelectBin('')}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg transition"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Sleek Bottom Control Dock (Consolidated per Three.js UX directives) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-slate-950/90 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 shadow-2xl text-xs z-10">
        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={`px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1.5 ${
            autoRotate
              ? 'bg-emerald-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/25'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <span>🔄 Orbit 360°</span>
        </button>

        <button
          onClick={() => setShowTelemetry(!showTelemetry)}
          className={`px-3 py-1.5 rounded-xl font-medium transition ${
            showTelemetry ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'bg-slate-800 text-slate-400'
          }`}
        >
          📊 Telemetry HUD
        </button>

        {onToggleHeatmap && (
          <button
            onClick={onToggleHeatmap}
            className={`px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1.5 ${
              showHeatmap
                ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 font-bold shadow-lg shadow-rose-500/20'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <span>🔥 Overflow Heatmap</span>
          </button>
        )}

        <div className="h-4 w-px bg-slate-800 mx-1" />

        <span className="text-slate-400 text-[11px] hidden sm:inline">
          Drag to rotate • Scroll to zoom • Click bin for telemetry
        </span>
      </div>
    </div>
  );
};
