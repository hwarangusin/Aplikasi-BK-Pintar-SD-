import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Layers, Orbit, RotateCcw, Grid2x2 } from 'lucide-react';
import type { DestinyMatrixData, MatrixNodeKey } from '../types/bk';

interface JarvisMatrix3DProps {
  matrix: DestinyMatrixData;
  selectedNode: MatrixNodeKey;
  onSelectNode: (node: MatrixNodeKey) => void;
  onSwitchTo2D: () => void;
}

interface NodeBlueprint {
  id: string;
  targetKey: MatrixNodeKey;
  shortCode: string;
  basePos: [number, number, number];
  layerGroup: 'diamond' | 'square' | 'core' | 'inner';
  radius: number;
  colorHex: number;
  emissiveHex: number;
  badgeBg: string;
  badgeBorder: string;
  getValue: (m: DestinyMatrixData) => number;
}

const NODE_BLUEPRINTS: NodeBlueprint[] = [
  {
    id: 'inti',
    targetKey: 'inti',
    shortCode: 'INTI',
    basePos: [0, 0, 0],
    layerGroup: 'core',
    radius: 0.34,
    colorHex: 0xf59e0b,
    emissiveHex: 0xd97706,
    badgeBg: '#451a03',
    badgeBorder: '#f59e0b',
    getValue: (m) => m.titikTengah,
  },
  {
    id: 'titikA',
    targetKey: 'kepribadian',
    shortCode: 'A · PRIBADI',
    basePos: [-2.15, 0, 0],
    layerGroup: 'diamond',
    radius: 0.25,
    colorHex: 0x14b8a6,
    emissiveHex: 0x0d9488,
    badgeBg: '#042f2e',
    badgeBorder: '#2dd4bf',
    getValue: (m) => m.titikA,
  },
  {
    id: 'titikB',
    targetKey: 'bakat',
    shortCode: 'B · BAKAT',
    basePos: [0, 2.15, 0],
    layerGroup: 'diamond',
    radius: 0.25,
    colorHex: 0x0ea5e9,
    emissiveHex: 0x0284c7,
    badgeBg: '#082f49',
    badgeBorder: '#38bdf8',
    getValue: (m) => m.titikB,
  },
  {
    id: 'titikC',
    targetKey: 'tujuan',
    shortCode: 'C · TUGAS',
    basePos: [2.15, 0, 0],
    layerGroup: 'diamond',
    radius: 0.25,
    colorHex: 0x6366f1,
    emissiveHex: 0x4f46e5,
    badgeBg: '#1e1b4b',
    badgeBorder: '#818cf8',
    getValue: (m) => m.titikC,
  },
  {
    id: 'titikD',
    targetKey: 'relasi',
    shortCode: 'D · FONDASI',
    basePos: [0, -2.15, 0],
    layerGroup: 'diamond',
    radius: 0.24,
    colorHex: 0xd97706,
    emissiveHex: 0xb45309,
    badgeBg: '#451a03',
    badgeBorder: '#fbbf24',
    getValue: (m) => m.titikD,
  },
  {
    id: 'titikRelasi',
    targetKey: 'relasi',
    shortCode: 'RELASI',
    basePos: [1.08, 0, 0.24],
    layerGroup: 'inner',
    radius: 0.18,
    colorHex: 0x10b981,
    emissiveHex: 0x059669,
    badgeBg: '#022c22',
    badgeBorder: '#34d399',
    getValue: (m) => m.titikRelasi,
  },
  {
    id: 'dalamKiri',
    targetKey: 'relasi',
    shortCode: 'HARMONI',
    basePos: [-1.08, 0, 0.24],
    layerGroup: 'inner',
    radius: 0.17,
    colorHex: 0x10b981,
    emissiveHex: 0x059669,
    badgeBg: '#022c22',
    badgeBorder: '#34d399',
    getValue: (m) => m.dalamKiri,
  },
  {
    id: 'sudutTL',
    targetKey: 'relasi',
    shortCode: 'TL',
    basePos: [-1.52, 1.52, 0],
    layerGroup: 'square',
    radius: 0.16,
    colorHex: 0x22d3ee,
    emissiveHex: 0x0891b2,
    badgeBg: '#083344',
    badgeBorder: '#22d3ee',
    getValue: (m) => m.sudutTL,
  },
  {
    id: 'sudutTR',
    targetKey: 'relasi',
    shortCode: 'TR',
    basePos: [1.52, 1.52, 0],
    layerGroup: 'square',
    radius: 0.16,
    colorHex: 0x22d3ee,
    emissiveHex: 0x0891b2,
    badgeBg: '#083344',
    badgeBorder: '#22d3ee',
    getValue: (m) => m.sudutTR,
  },
  {
    id: 'sudutBR',
    targetKey: 'relasi',
    shortCode: 'BR',
    basePos: [1.52, -1.52, 0],
    layerGroup: 'square',
    radius: 0.16,
    colorHex: 0x22d3ee,
    emissiveHex: 0x0891b2,
    badgeBg: '#083344',
    badgeBorder: '#22d3ee',
    getValue: (m) => m.sudutBR,
  },
  {
    id: 'sudutBL',
    targetKey: 'relasi',
    shortCode: 'BL',
    basePos: [-1.52, -1.52, 0],
    layerGroup: 'square',
    radius: 0.16,
    colorHex: 0x22d3ee,
    emissiveHex: 0x0891b2,
    badgeBg: '#083344',
    badgeBorder: '#22d3ee',
    getValue: (m) => m.sudutBL,
  },
];

// Reusable math helpers outside render loop (zero GC allocations per tick)
const _pointer = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _targetCamPos = new THREE.Vector3(0, 0.75, 6.2);
const _targetLookAt = new THREE.Vector3(0, 0.05, 0);

function createNodeBadgeTexture(
  value: number,
  shortCode: string,
  bgHex: string,
  borderHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Outer tactical pill frame
    ctx.fillStyle = bgHex;
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 4;
    const x = 18;
    const y = 16;
    const w = 220;
    const h = 128;
    const r = 20;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Short label
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 22px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shortCode, 128, 48);

    // Main Matrix energy number
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 58px "Chakra Petch", "IBM Plex Mono", sans-serif';
    ctx.fillText(`#${value}`, 128, 102);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export const JarvisMatrix3D: React.FC<JarvisMatrix3DProps> = ({
  matrix,
  selectedNode,
  onSelectNode,
  onSwitchTo2D,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [exploded, setExploded] = useState<boolean>(false);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [hoveredLabel, setHoveredLabel] = useState<string>('');

  // Mutable refs so React UI interactions never recreate WebGLRenderer
  const selectedNodeRef = useRef<MatrixNodeKey>(selectedNode);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const explodedRef = useRef<boolean>(exploded);
  const onSelectNodeRef = useRef(onSelectNode);
  const hoveredIdRef = useRef<string | null>(null);
  const resetCamRequestedRef = useRef<boolean>(false);

  // Ref holding live node sprite updaters so changing student updates numbers seamlessly
  const spriteUpdatersRef = useRef<Array<(m: DestinyMatrixData) => void>>([]);

  useEffect(() => {
    selectedNodeRef.current = selectedNode;
  }, [selectedNode]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    onSelectNodeRef.current = onSelectNode;
  }, [onSelectNode]);

  useEffect(() => {
    spriteUpdatersRef.current.forEach((updater) => updater(matrix));
  }, [matrix]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // 1. Software WebGL detection
    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    // 2. Renderer configuration
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy() || 1, 8);

    // 3. Scene, fog & studio RoomEnvironment
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b14);
    scene.fog = new THREE.FogExp2(0x060b14, 0.032);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // 4. Camera & OrbitControls
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.copy(_targetCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(_targetLookAt);
    controls.enablePan = false;
    controls.minDistance = 3.6;
    controls.maxDistance = 10.5;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.maxPolarAngle = Math.PI * 0.78;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.update();

    const handleControlsStart = () => {
      resetCamRequestedRef.current = false;
    };
    controls.addEventListener('start', handleControlsStart);

    // 5. Warm/Cool 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x09111e, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.1);
    keyLight.position.set(4.5, 6.2, 5.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x22d3ee, 1.4);
    rimLight.position.set(-5.0, 2.5, -4.5);
    scene.add(rimLight);

    const coreLight = new THREE.PointLight(0xf59e0b, 2.2, 8.5);
    coreLight.position.set(0, 0.15, 0);
    scene.add(coreLight);

    // 6. Grounded Holographic Projection Pedestal (y = -2.42)
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, -2.42, 0);
    scene.add(pedestalGroup);

    const baseDiskGeo = new THREE.CylinderGeometry(2.6, 2.85, 0.08, 48);
    const baseDiskMat = new THREE.MeshStandardMaterial({
      color: 0x0b1322,
      metalness: 0.85,
      roughness: 0.35,
    });
    const baseDisk = new THREE.Mesh(baseDiskGeo, baseDiskMat);
    baseDisk.receiveShadow = !isSoftwareGl;
    pedestalGroup.add(baseDisk);

    const pedestalRingGeo = new THREE.TorusGeometry(2.45, 0.018, 12, 72);
    pedestalRingGeo.rotateX(Math.PI / 2);
    const pedestalRingMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 1.2,
      metalness: 0.6,
      roughness: 0.25,
    });
    const pedestalRing = new THREE.Mesh(pedestalRingGeo, pedestalRingMat);
    pedestalRing.position.y = 0.045;
    pedestalGroup.add(pedestalRing);

    const innerCalibrationGeo = new THREE.RingGeometry(1.58, 1.62, 64);
    innerCalibrationGeo.rotateX(-Math.PI / 2);
    const innerCalibrationMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const innerCalibration = new THREE.Mesh(innerCalibrationGeo, innerCalibrationMat);
    innerCalibration.position.y = 0.05;
    pedestalGroup.add(innerCalibration);

    // 36 instanced calibration tick marks on the projection ring
    const tickCount = 36;
    const tickGeo = new THREE.BoxGeometry(0.025, 0.018, 0.14);
    const tickMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0e7490,
      emissiveIntensity: 0.9,
      metalness: 0.7,
      roughness: 0.3,
    });
    const tickInstanced = new THREE.InstancedMesh(tickGeo, tickMat, tickCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < tickCount; i++) {
      const angle = (i / tickCount) * Math.PI * 2;
      const r = 2.2;
      dummy.position.set(Math.cos(angle) * r, 0.048, Math.sin(angle) * r);
      dummy.rotation.set(0, -angle + Math.PI / 2, 0);
      dummy.scale.set(1, 1, i % 3 === 0 ? 1.5 : 0.85);
      dummy.updateMatrix();
      tickInstanced.setMatrixAt(i, dummy.matrix);
    }
    tickInstanced.instanceMatrix.needsUpdate = true;
    tickInstanced.computeBoundingSphere();
    pedestalGroup.add(tickInstanced);

    // 7. Hero Holographic Destiny Matrix Assembly
    const holoRoot = new THREE.Group();
    holoRoot.position.set(0, 0.15, 0);
    scene.add(holoRoot);

    const diamondGroup = new THREE.Group();
    const squareGroup = new THREE.Group();
    const innerGroup = new THREE.Group();
    const coreGroup = new THREE.Group();
    holoRoot.add(squareGroup, diamondGroup, innerGroup, coreGroup);

    // Central Arc Core + Gyroscopic Rings
    const coreCageGeo = new THREE.IcosahedronGeometry(0.56, 1);
    const coreCageMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.7,
      wireframe: true,
      metalness: 0.7,
      roughness: 0.2,
    });
    const coreCage = new THREE.Mesh(coreCageGeo, coreCageMat);
    coreGroup.add(coreCage);

    const gyroMat1 = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.6,
    });
    const gyroMat2 = new THREE.MeshPhysicalMaterial({
      color: 0x22d3ee,
      emissive: 0x0e7490,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.22,
    });

    const gyro1 = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.02, 14, 72), gyroMat1);
    const gyro2 = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.016, 14, 72), gyroMat2);
    gyro2.rotation.x = Math.PI / 3;
    const gyro3 = new THREE.Mesh(new THREE.TorusGeometry(2.58, 0.014, 12, 96), gyroMat2);
    coreGroup.add(gyro1, gyro2, gyro3);

    // Energy conduit frames (Diamond & Square)
    const diamondPoints = [
      new THREE.Vector3(-2.15, 0, 0),
      new THREE.Vector3(0, 2.15, 0),
      new THREE.Vector3(2.15, 0, 0),
      new THREE.Vector3(0, -2.15, 0),
      new THREE.Vector3(-2.15, 0, 0),
    ];
    const diamondLineGeo = new THREE.BufferGeometry().setFromPoints(diamondPoints);
    const diamondLineMat = new THREE.LineBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.85,
    });
    diamondGroup.add(new THREE.Line(diamondLineGeo, diamondLineMat));

    const axisLinesPoints = [
      new THREE.Vector3(-2.15, 0, 0),
      new THREE.Vector3(2.15, 0, 0),
      new THREE.Vector3(0, 2.15, 0),
      new THREE.Vector3(0, -2.15, 0),
    ];
    const axisGeo = new THREE.BufferGeometry().setFromPoints(axisLinesPoints);
    const axisMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
    });
    diamondGroup.add(new THREE.LineSegments(axisGeo, axisMat));

    const squarePoints = [
      new THREE.Vector3(-1.52, 1.52, 0),
      new THREE.Vector3(1.52, 1.52, 0),
      new THREE.Vector3(1.52, -1.52, 0),
      new THREE.Vector3(-1.52, -1.52, 0),
      new THREE.Vector3(-1.52, 1.52, 0),
    ];
    const squareLineGeo = new THREE.BufferGeometry().setFromPoints(squarePoints);
    const squareLineMat = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.78,
    });
    squareGroup.add(new THREE.Line(squareLineGeo, squareLineMat));

    const diagLinesPoints = [
      new THREE.Vector3(-1.52, 1.52, 0),
      new THREE.Vector3(1.52, -1.52, 0),
      new THREE.Vector3(1.52, 1.52, 0),
      new THREE.Vector3(-1.52, -1.52, 0),
    ];
    const diagGeo = new THREE.BufferGeometry().setFromPoints(diagLinesPoints);
    const diagMat = new THREE.LineBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.35,
    });
    squareGroup.add(new THREE.LineSegments(diagGeo, diagMat));

    // 8. Build the 11 interactive Matrix Nodes (composite orb + collar + halo + sprite + Layer 1 raycast proxy)
    interface RuntimeNode {
      blueprint: NodeBlueprint;
      group: THREE.Group;
      collar: THREE.Mesh;
      halo: THREE.Mesh;
      haloMat: THREE.MeshBasicMaterial;
      spriteMat: THREE.SpriteMaterial;
      proxyMesh: THREE.Mesh;
    }

    const runtimeNodes: RuntimeNode[] = [];
    const proxyMeshes: THREE.Mesh[] = [];
    const updaters: Array<(m: DestinyMatrixData) => void> = [];

    const proxyGeo = new THREE.SphereGeometry(0.42, 10, 10);
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });

    NODE_BLUEPRINTS.forEach((bp) => {
      const nodeGroup = new THREE.Group();
      nodeGroup.position.set(bp.basePos[0], bp.basePos[1], bp.basePos[2]);

      const parentGroup =
        bp.layerGroup === 'diamond'
          ? diamondGroup
          : bp.layerGroup === 'square'
            ? squareGroup
            : bp.layerGroup === 'inner'
              ? innerGroup
              : coreGroup;
      parentGroup.add(nodeGroup);

      // Sphere Orb
      const orbGeo = new THREE.SphereGeometry(bp.radius, 24, 24);
      const orbMat = new THREE.MeshStandardMaterial({
        color: bp.colorHex,
        emissive: bp.emissiveHex,
        emissiveIntensity: bp.id === 'inti' ? 0.95 : 0.65,
        metalness: 0.35,
        roughness: 0.28,
      });
      const orbMesh = new THREE.Mesh(orbGeo, orbMat);
      orbMesh.castShadow = !isSoftwareGl;
      nodeGroup.add(orbMesh);

      // Metallic equatorial collar
      const collarGeo = new THREE.TorusGeometry(bp.radius * 1.28, 0.022, 12, 36);
      const collarMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.92,
        roughness: 0.16,
      });
      const collar = new THREE.Mesh(collarGeo, collarMat);
      collar.rotation.x = Math.PI / 2.4;
      nodeGroup.add(collar);

      // Selection Halo Ring
      const haloGeo = new THREE.RingGeometry(bp.radius * 1.45, bp.radius * 1.65, 36);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      nodeGroup.add(halo);

      // CanvasTexture label sprite
      const initialVal = bp.getValue(matrix);
      const tex = createNodeBadgeTexture(
        initialVal,
        bp.shortCode,
        bp.badgeBg,
        bp.badgeBorder,
        maxAnisotropy,
      );
      const spriteMat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(spriteMat);
      const spriteScale = bp.id === 'inti' ? 0.88 : 0.68;
      sprite.scale.set(spriteScale * 1.35, spriteScale * 0.84, 1);
      sprite.position.set(0, bp.radius + 0.36, 0.18);
      nodeGroup.add(sprite);

      // Dedicated Layer 1 Raycast Proxy
      const proxyMesh = new THREE.Mesh(proxyGeo, proxyMat);
      proxyMesh.layers.set(1);
      proxyMesh.userData = {
        nodeId: bp.id,
        targetKey: bp.targetKey,
        shortCode: bp.shortCode,
      };
      nodeGroup.add(proxyMesh);
      proxyMeshes.push(proxyMesh);

      updaters.push((nextMatrix: DestinyMatrixData) => {
        const nextVal = bp.getValue(nextMatrix);
        const nextTex = createNodeBadgeTexture(
          nextVal,
          bp.shortCode,
          bp.badgeBg,
          bp.badgeBorder,
          maxAnisotropy,
        );
        const oldTex = spriteMat.map;
        spriteMat.map = nextTex;
        spriteMat.needsUpdate = true;
        oldTex?.dispose();
      });

      runtimeNodes.push({
        blueprint: bp,
        group: nodeGroup,
        collar,
        halo,
        haloMat,
        spriteMat,
        proxyMesh,
      });
    });

    spriteUpdatersRef.current = updaters;

    // Pre-warm shaders once on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 9. Pointer & Raycast interaction (Layer 1 only + throttled hover)
    _raycaster.layers.set(1);
    let pointerDownPos = { x: 0, y: 0 };
    let lastMoveTime = 0;

    const updatePointerCoords = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveTime < 32) return;
      lastMoveTime = now;

      updatePointerCoords(e.clientX, e.clientY);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(proxyMeshes, false);

      if (hits.length > 0) {
        const { nodeId, shortCode } = hits[0].object.userData as {
          nodeId: string;
          shortCode: string;
        };
        if (hoveredIdRef.current !== nodeId) {
          hoveredIdRef.current = nodeId;
          setHoveredLabel(shortCode);
        }
        renderer.domElement.style.cursor = 'pointer';
      } else {
        if (hoveredIdRef.current !== null) {
          hoveredIdRef.current = null;
          setHoveredLabel('');
        }
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y,
      );
      if (dist > 6) return; // Dragging camera, not clicking a node

      updatePointerCoords(e.clientX, e.clientY);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(proxyMeshes, false);
      if (hits.length > 0) {
        const { targetKey } = hits[0].object.userData as {
          targetKey: MatrixNodeKey;
        };
        onSelectNodeRef.current(targetKey);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // 10. ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(entry.contentRect.width, 280);
      const nextH = Math.max(entry.contentRect.height, 280);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    });
    resizeObserver.observe(container);

    // 11. Animation loop with Software-WebGL fenceSync pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      // Gentle holographic orbit & gyroscopic core motion
      if (!prefersReducedMotion) {
        if (autoRotateRef.current) {
          holoRoot.rotation.y += delta * 0.22;
        }
        coreCage.rotation.y -= delta * 0.45;
        coreCage.rotation.x += delta * 0.2;
        gyro1.rotation.z += delta * 0.55;
        gyro2.rotation.y -= delta * 0.4;
        gyro3.rotation.z -= delta * 0.12;
        holoRoot.position.y = 0.15 + Math.sin(elapsed * 1.4) * 0.05;
      }

      // Smooth Z-layer exploded separation
      const targetSquareZ = explodedRef.current ? -0.95 : 0;
      const targetDiamondZ = explodedRef.current ? 0.65 : 0;
      const targetInnerZ = explodedRef.current ? 1.15 : 0;

      squareGroup.position.z = THREE.MathUtils.damp(
        squareGroup.position.z,
        targetSquareZ,
        6,
        delta,
      );
      diamondGroup.position.z = THREE.MathUtils.damp(
        diamondGroup.position.z,
        targetDiamondZ,
        6,
        delta,
      );
      innerGroup.position.z = THREE.MathUtils.damp(
        innerGroup.position.z,
        targetInnerZ,
        6,
        delta,
      );

      // Smooth node selection & hover scale + halo glow
      const activeKey = selectedNodeRef.current;
      const hoveredId = hoveredIdRef.current;

      for (let i = 0; i < runtimeNodes.length; i++) {
        const node = runtimeNodes[i];
        const isSelected = node.blueprint.targetKey === activeKey;
        const isHovered = node.blueprint.id === hoveredId;

        const targetScale = isSelected ? 1.24 : isHovered ? 1.14 : 1.0;
        const nextScale = THREE.MathUtils.damp(
          node.group.scale.x,
          targetScale,
          9,
          delta,
        );
        node.group.scale.setScalar(nextScale);

        const targetOpacity = isSelected ? 0.92 : isHovered ? 0.5 : 0.0;
        node.haloMat.opacity = THREE.MathUtils.damp(
          node.haloMat.opacity,
          targetOpacity,
          10,
          delta,
        );
        node.halo.lookAt(camera.position);
        node.collar.rotation.z += delta * (isSelected ? 1.6 : 0.5);
      }

      // Smooth camera reset
      if (resetCamRequestedRef.current) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          _targetCamPos.x,
          6,
          delta,
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          _targetCamPos.y,
          6,
          delta,
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          _targetCamPos.z,
          6,
          delta,
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          _targetLookAt.x,
          6,
          delta,
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          _targetLookAt.y,
          6,
          delta,
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          _targetLookAt.z,
          6,
          delta,
        );
        if (camera.position.distanceTo(_targetCamPos) < 0.03) {
          camera.position.copy(_targetCamPos);
          controls.target.copy(_targetLookAt);
          resetCamRequestedRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    // 12. Clean unmount disposal
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlsStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.LineSegments || obj instanceof THREE.Sprite) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((mat) => {
            if (!mat) return;
            if ('map' in mat && mat.map instanceof THREE.Texture) {
              mat.map.dispose();
            }
            mat.dispose();
          });
        }
      });

      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      spriteUpdatersRef.current = [];
    };
    // Mount WebGL scene once; live updates happen via refs & spriteUpdatersRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative h-[380px] sm:h-[420px] w-full rounded-xl border border-cyan-500/25 bg-[#060b14] overflow-hidden select-none">
      {/* Isolated WebGL canvas mount */}
      <div ref={mountRef} className="w-full h-full" aria-label="Visualisasi 3D Destiny Matrix Interaktif" />

      {/* Minimal Top-Left Hologram Readout (solid rgba, zero backdrop-blur) */}
      <div
        className="pointer-events-none absolute top-3 left-3 px-3 py-1.5 rounded-lg border border-cyan-500/25 text-[11px] font-mono text-cyan-200 flex items-center gap-2"
        style={{ backgroundColor: 'rgba(11, 19, 34, 0.9)' }}
      >
        <span className="font-bold text-amber-400">INTI #{matrix.titikTengah}</span>
        <span className="text-slate-500">·</span>
        <span>{hoveredLabel ? `Simpul ${hoveredLabel}` : 'Seret untuk putar · Klik simpul'}</span>
      </div>

      {/* Top-Right quick toggle to 2D SVG */}
      <button
        type="button"
        onClick={onSwitchTo2D}
        className="absolute top-3 right-3 px-2.5 py-1.5 rounded-lg border border-cyan-500/30 text-[11px] font-semibold text-cyan-200 hover:text-white hover:border-cyan-400 transition-colors flex items-center gap-1.5"
        style={{ backgroundColor: 'rgba(11, 19, 34, 0.92)' }}
      >
        <Grid2x2 className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
        <span>Diagram 2D</span>
      </button>

      {/* Collapsible Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center max-w-[94%]">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          className="px-3 py-1 rounded-t-lg border border-b-0 border-cyan-500/25 text-[11px] font-mono text-cyan-300 hover:text-white flex items-center gap-1 transition-colors"
          style={{ backgroundColor: 'rgba(11, 19, 34, 0.94)' }}
        >
          {dockOpen ? (
            <>
              <ChevronDown className="w-3 h-3" aria-hidden="true" />
              <span>Tutup Kontrol</span>
            </>
          ) : (
            <>
              <ChevronUp className="w-3 h-3" aria-hidden="true" />
              <span>Kontrol 3D</span>
            </>
          )}
        </button>

        {dockOpen && (
          <div
            className="flex flex-wrap items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border border-cyan-500/25"
            style={{ backgroundColor: 'rgba(11, 19, 34, 0.94)' }}
          >
            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                autoRotate
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                  : 'bg-slate-800/80 text-slate-300 border border-slate-700 hover:text-white'
              }`}
            >
              <Orbit className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{autoRotate ? 'Rotasi Aktif' : 'Rotasi Jeda'}</span>
            </button>

            <button
              type="button"
              onClick={() => setExploded((prev) => !prev)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                exploded
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                  : 'bg-slate-800/80 text-slate-300 border border-slate-700 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{exploded ? 'Lapisan Terurai' : 'Urai Lapisan'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                resetCamRequestedRef.current = true;
              }}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800/80 text-slate-300 border border-slate-700 hover:text-white hover:border-cyan-500/40 flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Kamera</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
