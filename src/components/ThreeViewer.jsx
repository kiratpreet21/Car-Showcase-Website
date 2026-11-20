import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js';
import JSZip from 'jszip';

export default function ThreeViewer({
  carName = 'BMW M4 Competition',
  selectedColor = '#f5f6f8',
  selectedWheelColor = '#c8c8c8',
  onModelLoaded
}) {
  const containerRef = useRef(null);
  const [loadingText, setLoadingText] = useState('INITIALIZING 3D ENGINE...');
  const [isLoading, setIsLoading] = useState(true);

  // References for Three.js state (NOT in React state)
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const animFrameIdRef = useRef(null);
  const carModelRef = useRef(null);
  const masterBodyPaintMatRef = useRef(null);
  const masterRimMatRef = useRef(null);
  const tireRubberMatRef = useRef(null);
  const hdrTextureRef = useRef(null);
  const shadowResourcesRef = useRef(null);
  const isLoadedRef = useRef(false);

  // 1. Identify Tires & Rubber
  function isTirePart(mat, child) {
    if (child && child.userData) {
      if (child.userData.isCarTire) return true;
      if (child.userData.isCarRim || child.userData.isCarBrake || child.userData.isCarBadge || child.userData.isCarBody || child.userData.isCarExcluded) return false;
    }

    const mName = ((mat && mat.name) || '').toLowerCase();
    const cName = ((child && child.name) || '').toLowerCase();

    if (mName.includes('tire') || cName.includes('tire') ||
        mName.includes('tyre') || cName.includes('tyre') ||
        mName.includes('rubber') || cName.includes('rubber') ||
        mName.includes('tread') || cName.includes('tread') ||
        mName.includes('sidewall') || cName.includes('sidewall') ||
        mName.includes('blur') || cName.includes('blur')) {
      return true;
    }

    const isBodyWord = mName.includes('arch') || cName.includes('arch') ||
                       mName.includes('quarter') || cName.includes('quarter') ||
                       mName.includes('fender') || cName.includes('fender') ||
                       mName.includes('house') || cName.includes('house') ||
                       mName.includes('well') || cName.includes('well') ||
                       mName.includes('haunch') || cName.includes('haunch') ||
                       mName.includes('body') || cName.includes('body') ||
                       mName.includes('panel') || cName.includes('panel') ||
                       mName.includes('hood') || cName.includes('hood') ||
                       mName.includes('door') || cName.includes('door') ||
                       mName.includes('bumper') || cName.includes('bumper') ||
                       mName.includes('skirt') || cName.includes('skirt');
    if (isBodyWord) return false;

    if (isBrakePart(mat, child) || isBadgeOrCenterCap(mat, child)) return false;

    const hasRimKeyword = mName.includes('rim') || cName.includes('rim') ||
                          mName.includes('spoke') || cName.includes('spoke') ||
                          mName.includes('alloy') || cName.includes('alloy');
    if (hasRimKeyword) return false;

    return false;
  }

  // 2. Identify Brake Calipers & Rotors
  function isBrakePart(mat, child) {
    const mName = ((mat && mat.name) || '').toLowerCase();
    const cName = ((child && child.name) || '').toLowerCase();

    return mName.includes('caliper') || cName.includes('caliper') ||
           mName.includes('brake') || cName.includes('brake') ||
           mName.includes('rotor') || cName.includes('rotor') ||
           mName.includes('disc') || cName.includes('disc') ||
           mName.includes('disk') || cName.includes('disk') ||
           mName.includes('brakepad') || cName.includes('brakepad') ||
           mName.includes('brembo') || cName.includes('brembo');
  }

  // 3. Identify Badges, Emblems & Center Caps
  function isBadgeOrCenterCap(mat, child) {
    const mName = ((mat && mat.name) || '').toLowerCase();
    const cName = ((child && child.name) || '').toLowerCase();

    return mName.includes('badge') || cName.includes('badge') ||
           mName.includes('emblem') || cName.includes('emblem') ||
           mName.includes('logo') || cName.includes('logo') ||
           mName.includes('shield') || cName.includes('shield') ||
           mName.includes('horse') || cName.includes('horse') ||
           mName.includes('prancing') || cName.includes('prancing') ||
           mName.includes('scuderia') || cName.includes('scuderia') ||
           mName.includes('centercap') || cName.includes('centercap') ||
           mName.includes('center_cap') || cName.includes('center_cap') ||
           mName.includes('hubcap') || cName.includes('hubcap') ||
           mName.includes('hub_cap') || cName.includes('hub_cap') ||
           mName.includes('wheel_cap') || cName.includes('wheel_cap') ||
           (cName.includes('cap') && !cName.includes('fuel') && !cName.includes('gas') && !cName.includes('filler')) ||
           (mName.includes('cap') && !mName.includes('fuel') && !mName.includes('gas') && !mName.includes('filler')) ||
           mName.includes('decal') || cName.includes('decal') ||
           mName.includes('sticker') || cName.includes('sticker') ||
           mName.includes('lettering') || cName.includes('lettering') ||
           mName.includes('plate') || cName.includes('plate');
  }

  // 4. Identify Other Excluded Parts
  function isExcludedComponent(mat, child) {
    if (isTirePart(mat, child)) return true;
    if (isBrakePart(mat, child)) return true;
    if (isBadgeOrCenterCap(mat, child)) return true;

    const mName = ((mat && mat.name) || '').toLowerCase();
    const cName = ((child && child.name) || '').toLowerCase();

    const isExplicitBody =
      mName.includes('car_body') || mName.includes('car_hood') ||
      mName.includes('car_bodykit') || mName.includes('car_spoiler') ||
      mName.includes('carpaint') || mName.includes('car_paint') ||
      mName.includes('bodywork') || mName.includes('body1') ||
      mName.includes('hood1') || mName.includes('bodykit1') ||
      mName.includes('spoiler1') || mName.includes('carmaint') ||
      mName.includes('exterior_paint') || mName.includes('paint_body');
    if (isExplicitBody) return false;

    if (mat && mat.transparent && mat.opacity < 0.85) return true;

    if (mName.includes('glass') || cName.includes('glass') ||
        mName.includes('windshield') || cName.includes('windshield') ||
        mName.includes('windscreen') || cName.includes('windscreen') ||
        mName.includes('window') || cName.includes('window') ||
        mName.includes('lens') || cName.includes('lens')) {
      return true;
    }

    if (mName.includes('headlight') || cName.includes('headlight') ||
        mName.includes('taillight') || cName.includes('taillight') ||
        mName.includes('rearlight') || cName.includes('rearlight') ||
        mName.includes('turn_signal') || cName.includes('turn_signal') ||
        mName.includes('indicator') || cName.includes('indicator') ||
        mName.includes('drl') || cName.includes('drl') ||
        mName.includes('emissive') || mName.includes('reflector') ||
        mName.includes('glow') || mName.includes('lamp') || mName.includes('bulb')) {
      return true;
    }

    const hasBodyWord = mName.includes('body') || cName.includes('body') ||
                        mName.includes('hood') || cName.includes('hood') ||
                        mName.includes('spoiler') || cName.includes('spoiler') ||
                        mName.includes('door') || cName.includes('door') ||
                        mName.includes('fender') || cName.includes('fender') ||
                        mName.includes('arch') || cName.includes('arch') ||
                        mName.includes('quarter') || cName.includes('quarter') ||
                        mName.includes('bumper') || cName.includes('bumper');

    if (mName.includes('interior') || (!hasBodyWord && cName.includes('interior')) ||
        mName.includes('cabin') || cName.includes('cabin') ||
        mName.includes('cockpit') || cName.includes('cockpit') ||
        mName.includes('seat') || cName.includes('seat') ||
        mName.includes('steering') || cName.includes('steering') ||
        mName.includes('dashboard') || cName.includes('dashboard') ||
        mName.includes('dash') || cName.includes('dash') ||
        mName.includes('gauge') || cName.includes('speedometer') ||
        mName.includes('pedal') || cName.includes('gear') ||
        mName.includes('leather') || cName.includes('alcantara') ||
        mName.includes('carpet') || cName.includes('cluster') ||
        mName.includes('console') || cName.includes('display')) {
      return true;
    }

    if (mName.includes('grill') || cName.includes('grill') ||
        mName.includes('grille') || cName.includes('grille') ||
        mName.includes('radiator') || cName.includes('radiator') ||
        mName.includes('exhaust') || cName.includes('exhaust') ||
        mName.includes('pipe') || cName.includes('pipe') ||
        mName.includes('tailpipe') || cName.includes('diffuser') ||
        mName.includes('engine') || cName.includes('underbody') ||
        mName.includes('undercarriage') ||
        (mName.includes('mesh') && !mName.includes('body') && !mName.includes('hood') && !mName.includes('spoiler'))) {
      return true;
    }

    if (!hasBodyWord) {
      if (mName.includes('plast') || cName.includes('plast')) return true;
    }

    return false;
  }

  // 5. Identify Wheel Rims
  function isRimPart(mat, child) {
    if (child && child.userData) {
      if (child.userData.isCarRim) return true;
      if (child.userData.isCarTire || child.userData.isCarBrake || child.userData.isCarBadge || child.userData.isCarBody || child.userData.isCarExcluded) return false;
    }

    if (isTirePart(mat, child)) return false;
    if (isBrakePart(mat, child)) return false;
    if (isBadgeOrCenterCap(mat, child)) return false;

    const mName = ((mat && mat.name) || '').toLowerCase();
    const cName = ((child && child.name) || '').toLowerCase();

    const isBodyWord = mName.includes('arch') || cName.includes('arch') ||
                       mName.includes('quarter') || cName.includes('quarter') ||
                       mName.includes('fender') || cName.includes('fender') ||
                       mName.includes('house') || cName.includes('house') ||
                       mName.includes('well') || cName.includes('well') ||
                       mName.includes('haunch') || cName.includes('haunch') ||
                       mName.includes('panel') || cName.includes('panel') ||
                       mName.includes('body') || cName.includes('body') ||
                       mName.includes('hood') || cName.includes('hood') ||
                       mName.includes('door') || cName.includes('door') ||
                       mName.includes('bumper') || cName.includes('bumper') ||
                       mName.includes('wing') || cName.includes('wing') ||
                       mName.includes('flank') || cName.includes('flank') ||
                       mName.includes('deck') || cName.includes('deck') ||
                       mName.includes('buttress') || cName.includes('buttress') ||
                       mName.includes('skirt') || cName.includes('skirt') ||
                       mName.includes('roof') || cName.includes('roof') ||
                       mName.includes('pillar') || cName.includes('pillar') ||
                       mName.includes('mirror') || cName.includes('mirror') ||
                       mName.includes('bonnet') || cName.includes('bonnet') ||
                       mName.includes('trunk') || cName.includes('trunk') ||
                       mName.includes('boot') || cName.includes('boot') ||
                       mName.includes('fuel') || cName.includes('fuel');
    if (isBodyWord) return false;

    if (mName.includes('glass') || cName.includes('glass') ||
        mName.includes('interior') || cName.includes('interior') ||
        mName.includes('light') || cName.includes('light') ||
        mName.includes('grill') || cName.includes('grill')) {
      return false;
    }

    if (mName.includes('rim') || cName.includes('rim') ||
        mName.includes('spoke') || cName.includes('spoke') ||
        mName.includes('alloy') || cName.includes('alloy')) {
      return true;
    }

    return false;
  }

  // 6. Identify Exterior Car Bodywork
  function isBodyPart(mat, child) {
    if (isTirePart(mat, child)) return false;
    if (isBrakePart(mat, child)) return false;
    if (isBadgeOrCenterCap(mat, child)) return false;
    if (isRimPart(mat, child)) return false;
    if (isExcludedComponent(mat, child)) return false;

    const mName = ((mat && mat.name) || '').toLowerCase();
    const cName = ((child && child.name) || '').toLowerCase();

    const matchesBodyKeyword =
      mName.includes('paint') || cName.includes('paint') ||
      mName.includes('body') || cName.includes('body') ||
      mName.includes('car_body') || cName.includes('car_body') ||
      mName.includes('car_hood') || cName.includes('car_hood') ||
      mName.includes('car_bodykit') || cName.includes('car_bodykit') ||
      mName.includes('car_spoiler') || cName.includes('car_spoiler') ||
      mName.includes('carpaint') || cName.includes('carpaint') ||
      mName.includes('body1') || cName.includes('body1') ||
      mName.includes('hood1') || cName.includes('hood1') ||
      mName.includes('bodykit1') || cName.includes('bodykit1') ||
      mName.includes('spoiler1') || cName.includes('spoiler1') ||
      mName.includes('exterior') || cName.includes('exterior') ||
      mName.includes('chassis') || cName.includes('chassis') ||
      mName.includes('fender') || cName.includes('fender') ||
      mName.includes('quarter') || cName.includes('quarter') ||
      mName.includes('arch') || cName.includes('arch') ||
      mName.includes('wheelarch') || cName.includes('wheelarch') ||
      mName.includes('wheel_arch') || cName.includes('wheel_arch') ||
      mName.includes('wheelhouse') || cName.includes('wheelhouse') ||
      mName.includes('wheel_well') || cName.includes('wheel_well') ||
      mName.includes('haunch') || cName.includes('haunch') ||
      mName.includes('buttress') || cName.includes('buttress') ||
      mName.includes('deck') || cName.includes('deck') ||
      mName.includes('tonneau') || cName.includes('tonneau') ||
      mName.includes('hood') || cName.includes('hood') ||
      mName.includes('bonnet') || cName.includes('bonnet') ||
      mName.includes('door') || cName.includes('door') ||
      mName.includes('bumper') || cName.includes('bumper') ||
      mName.includes('trunk') || cName.includes('trunk') ||
      mName.includes('boot') || cName.includes('boot') ||
      mName.includes('spoiler') || cName.includes('spoiler') ||
      mName.includes('wing') || cName.includes('wing') ||
      mName.includes('flank') || cName.includes('flank') ||
      mName.includes('panel') || cName.includes('panel') ||
      mName.includes('mirror') || cName.includes('mirror') ||
      mName.includes('handle') || cName.includes('handle') ||
      mName.includes('fuel_cap') || cName.includes('fuel_cap') ||
      mName.includes('gas_cap') || cName.includes('gas_cap') ||
      mName.includes('filler') || cName.includes('filler') ||
      mName.includes('fuel') || cName.includes('fuel') ||
      mName.includes('lacquer') || cName.includes('lacquer') ||
      mName.includes('roof') || cName.includes('roof') ||
      mName.includes('shell') || cName.includes('shell') ||
      mName.includes('bodywork') || cName.includes('bodywork') ||
      mName.includes('mclaren') || cName.includes('mclaren') ||
      mName.includes('p1') || cName.includes('p1') ||
      mName.includes('570s') || cName.includes('570s') ||
      mName.includes('570') || cName.includes('570') ||
      mName.includes('m4') || cName.includes('m4') ||
      mName.includes('monocoque') || cName.includes('monocoque') ||
      mName.includes('carmaint') || cName.includes('carmaint');

    if (matchesBodyKeyword) return true;

    if (mat && mat.color && typeof mat.color.r === 'number') {
      if (mat.color.r > 0.4 && mat.color.g < 0.35 && mat.color.b < 0.35) return true;
      if (mat.color.r > 0.55 && mat.color.g > 0.15 && mat.color.g < 0.55 && mat.color.b < 0.25) return true;
    }

    return false;
  }

  function applyPaintPreset(mat, hex) {
    if (!mat) return;
    const hexLow = hex.toLowerCase();
    let metalnessVal = 0.25;
    let roughnessVal = 0.14;
    if (hexLow.includes('f5f6f8') || hexLow === '#ffffff' || hexLow.includes('d8d9dc')) {
      metalnessVal = 0.06;
      roughnessVal = 0.12;
    } else if (hexLow.includes('111215') || hexLow === '#08090a' || hexLow === '#000000') {
      metalnessVal = 0.20;
      roughnessVal = 0.08;
    } else if (hexLow.includes('b0b5ba') || hexLow.includes('8a8e94') || hexLow.includes('silver')) {
      metalnessVal = 0.70;
      roughnessVal = 0.16;
    } else if (hexLow.includes('ff5500') || hexLow.includes('ffcc00') || hexLow.includes('d4001a')) {
      metalnessVal = 0.20;
      roughnessVal = 0.12;
    }
    mat.color.set(hex);
    mat.metalness = metalnessVal;
    mat.roughness = roughnessVal;
    mat.clearcoat = 1.0;
    mat.clearcoatRoughness = 0.03;
    mat.reflectivity = 0.95;
    mat.envMapIntensity = 0.85;
    mat.map = null;
    mat.needsUpdate = true;
  }

  function applyRimPreset(mat, hex) {
    if (!mat) return;
    const hexLow = hex.toLowerCase();
    let metalnessVal = 0.88;
    let roughnessVal = 0.22;
    if (hexLow === '#111111' || hexLow === '#161616' || hexLow === '#000000') {
      metalnessVal = 0.85;
      roughnessVal = 0.18;
    } else if (hexLow.includes('8a') || hexLow.includes('9d') || hexLow.includes('75') || hexLow.includes('4c')) {
      metalnessVal = 0.72;
      roughnessVal = 0.30;
    }
    mat.color.set(hex);
    mat.metalness = metalnessVal;
    mat.roughness = roughnessVal;
    mat.needsUpdate = true;
  }

  // --- Initialize Scene & Load Model ---
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let isDisposed = false;

    const getW = () => container.clientWidth || 800;
    const getH = () => container.clientHeight || 520;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, getW() / getH(), 0.1, 100);
    camera.position.set(4.5, 1.8, 4.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(getW(), getH());
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    rendererRef.current = renderer;
    window.__threeRenderer = renderer;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.target.set(0, 0.75, 0);
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.9;
    controls.minDistance = 2.8;
    controls.maxDistance = 9.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controls.update();
    controlsRef.current = controls;

    let idleResumeTimer = null;
    controls.addEventListener('start', () => {
      controls.autoRotate = false;
      clearTimeout(idleResumeTimer);
    });
    controls.addEventListener('end', () => {
      clearTimeout(idleResumeTimer);
      idleResumeTimer = setTimeout(() => {
        if (!isDisposed && controlsRef.current) {
          controlsRef.current.autoRotate = true;
        }
      }, 3500);
    });

    // Studio Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.32);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
    keyLight.position.set(6, 7, 5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xe8f0ff, 0.45);
    fillLight.position.set(-6, 5, -3);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.80);
    rimLight.position.set(0, 6, -6);
    scene.add(rimLight);
    const frontLight = new THREE.DirectionalLight(0xfff5ea, 0.40);
    frontLight.position.set(0, 2, 6);
    scene.add(frontLight);

    // Contact Shadow Plane
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    const grad = sCtx.createRadialGradient(128, 128, 10, 128, 128, 120);
    grad.addColorStop(0, 'rgba(0,0,0,0.65)');
    grad.addColorStop(0.35, 'rgba(0,0,0,0.3)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 256, 256);

    const shadowGeo = new THREE.PlaneGeometry(6.2, 3.2);
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = 0.005;
    scene.add(shadowMesh);
    shadowResourcesRef.current = { shadowGeo, shadowMat, shadowTexture };

    // Dedicated Rubber Material
    const tireRubberMat = new THREE.MeshStandardMaterial({
      name: 'car_tire_black_rubber',
      color: new THREE.Color(0x121212),
      roughness: 0.86,
      metalness: 0.02
    });
    tireRubberMatRef.current = tireRubberMat;

    // Load HDR
    const loadHDR = (url, fallbackUrl) => {
      new RGBELoader().load(
        url,
        (texture) => {
          if (isDisposed) { texture.dispose(); return; }
          texture.mapping = THREE.EquirectangularReflectionMapping;
          scene.environment = texture;
          hdrTextureRef.current = texture;
        },
        undefined,
        () => {
          if (fallbackUrl && !isDisposed) {
            new RGBELoader().load(fallbackUrl, (texture) => {
              if (isDisposed) { texture.dispose(); return; }
              texture.mapping = THREE.EquirectangularReflectionMapping;
              scene.environment = texture;
              hdrTextureRef.current = texture;
            });
          }
        }
      );
    };
    loadHDR('/BMW%20M4.hdr', '/BMW M4.hdr');

    // Setup DRACO
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');

    function onModelSuccess(gltf) {
      if (isDisposed) return;
      setIsLoading(false);
      isLoadedRef.current = true;

      const model = (gltf && gltf.scene) ? gltf.scene : gltf;
      carModelRef.current = model;

      // Auto-scale to 5.0m
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const targetSize = 5.0;
      const scaleFactor = targetSize / (maxDim || 1);
      model.scale.set(scaleFactor, scaleFactor, scaleFactor);

      // Center horizontally and ground tires exactly on y = 0
      const boxScaled = new THREE.Box3().setFromObject(model);
      const center = boxScaled.getCenter(new THREE.Vector3());
      model.position.x = -center.x;
      model.position.y = -boxScaled.min.y;
      model.position.z = -center.z;

      scene.add(model);

      // Body Paint Material
      const colorToApply = selectedColor || '#d8d9dc';
      const masterBodyPaintMat = new THREE.MeshPhysicalMaterial({
        name: 'master_car_body_paint',
        color: new THREE.Color(colorToApply),
        metalness: 0.28,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        reflectivity: 0.9,
        envMapIntensity: 0.65,
        map: null
      });
      applyPaintPreset(masterBodyPaintMat, colorToApply);
      masterBodyPaintMatRef.current = masterBodyPaintMat;

      // Rim Material
      const wheelToApply = selectedWheelColor || '#c8c8c8';
      const masterRimMat = new THREE.MeshStandardMaterial({
        name: 'master_wheel_rim',
        color: new THREE.Color(wheelToApply),
        metalness: 0.88,
        roughness: 0.20
      });
      applyRimPreset(masterRimMat, wheelToApply);
      masterRimMatRef.current = masterRimMat;

      model.updateMatrixWorld(true);

      // Collect wheel candidate meshes
      const wheelCandidates = [];
      model.traverse(child => {
        if (child.isMesh && child.geometry) {
          const mName = ((child.material && child.material.name) || '').toLowerCase();
          const cName = (child.name || '').toLowerCase();

          const isBodyWord = cName.includes('arch') || mName.includes('arch') ||
                             cName.includes('quarter') || mName.includes('quarter') ||
                             cName.includes('fender') || mName.includes('fender') ||
                             cName.includes('house') || mName.includes('house') ||
                             cName.includes('well') || mName.includes('well') ||
                             cName.includes('haunch') || mName.includes('haunch') ||
                             cName.includes('panel') || mName.includes('panel') ||
                             cName.includes('body') || mName.includes('body') ||
                             cName.includes('hood') || mName.includes('hood') ||
                             cName.includes('door') || mName.includes('door') ||
                             cName.includes('bumper') || mName.includes('bumper') ||
                             cName.includes('skirt') || mName.includes('skirt') ||
                             cName.includes('roof') || mName.includes('roof') ||
                             cName.includes('pillar') || mName.includes('pillar') ||
                             cName.includes('trunk') || mName.includes('trunk') ||
                             cName.includes('bonnet') || mName.includes('bonnet') ||
                             cName.includes('boot') || mName.includes('boot') ||
                             cName.includes('wing') || mName.includes('wing') ||
                             cName.includes('deck') || mName.includes('deck') ||
                             cName.includes('buttress') || mName.includes('buttress');
          if (isBodyWord) return;

          if (cName.includes('glass') || mName.includes('glass') ||
              cName.includes('interior') || mName.includes('interior') ||
              cName.includes('light') || mName.includes('light') ||
              cName.includes('lamp') || mName.includes('lamp') ||
              cName.includes('mirror') || mName.includes('mirror') ||
              cName.includes('grill') || mName.includes('grill')) return;

          if (cName.includes('wheel') || mName.includes('wheel') ||
              cName.includes('rim') || mName.includes('rim') ||
              cName.includes('tire') || mName.includes('tire') ||
              cName.includes('tyre') || mName.includes('tyre') ||
              cName.includes('rubber') || mName.includes('rubber') ||
              cName.includes('tread') || mName.includes('tread') ||
              cName.includes('spoke') || mName.includes('spoke') ||
              cName.includes('alloy') || mName.includes('alloy') ||
              cName.includes('caliper') || mName.includes('caliper') ||
              cName.includes('calliper') || mName.includes('calliper')) {
            wheelCandidates.push(child);
          }
        }
      });

      // Cluster into 4 wheel assemblies
      const wheelGroups = { 'LF': [], 'RF': [], 'LR': [], 'RR': [] };
      const carBox = new THREE.Box3().setFromObject(model);
      const carCenter = carBox.getCenter(new THREE.Vector3());

      wheelCandidates.forEach(child => {
        const b = new THREE.Box3().setFromObject(child);
        const c = b.getCenter(new THREE.Vector3());
        const side = c.x < carCenter.x ? 'L' : 'R';
        const frontRear = c.z < carCenter.z ? 'F' : 'R';
        wheelGroups[side + frontRear].push(child);
      });

      Object.values(wheelGroups).forEach(group => {
        if (group.length === 0) return;
        const groupBBox = new THREE.Box3();
        group.forEach(child => groupBBox.expandByObject(child));
        const wheelCenter = groupBBox.getCenter(new THREE.Vector3());
        const wheelSize = groupBBox.getSize(new THREE.Vector3());
        const maxWheelRadius = Math.max(wheelSize.y, wheelSize.z) / 2;

        group.forEach(child => {
          const cName = (child.name || '').toLowerCase();
          const mName = ((child.material && child.material.name) || '').toLowerCase();

          // 1. Calipers / Brakes: Preserve original material
          if (cName.includes('caliper') || mName.includes('caliper') ||
              cName.includes('calliper') || mName.includes('calliper') ||
              cName.includes('brembo') || mName.includes('brembo')) {
            child.userData.isCarBrake = true;
            return;
          }

          let maxR = 0;
          const posAttr = child.geometry.attributes.position;
          if (posAttr) {
            const v = new THREE.Vector3();
            const count = posAttr.count;
            const step = Math.max(1, Math.floor(count / 40));
            for (let i = 0; i < count; i += step) {
              v.fromBufferAttribute(posAttr, i);
              v.applyMatrix4(child.matrixWorld);
              const dy = v.y - wheelCenter.y;
              const dz = v.z - wheelCenter.z;
              const r = Math.sqrt(dy * dy + dz * dz);
              if (r > maxR) maxR = r;
            }
          }

          let avgU = 0.5, avgV = 0.5;
          const uvAttr = child.geometry.attributes.uv;
          if (uvAttr && uvAttr.count > 0) {
            let sumU = 0, sumV = 0;
            const count = uvAttr.count;
            const step = Math.max(1, Math.floor(count / 20));
            let sampled = 0;
            for (let i = 0; i < count; i += step) {
              sumU += uvAttr.getX(i);
              sumV += uvAttr.getY(i);
              sampled++;
            }
            avgU = sumU / (sampled || 1);
            avgV = sumV / (sampled || 1);
          }

          // 2. Badges & Center Caps: Preserve original material
          const isCenterCap = cName.includes('badge') || mName.includes('badge') ||
                              cName.includes('emblem') || mName.includes('emblem') ||
                              cName.includes('logo') || mName.includes('logo') ||
                              cName.includes('shield') || mName.includes('shield') ||
                              cName.includes('centercap') || mName.includes('centercap') ||
                              (cName.includes('cap') && !cName.includes('fuel')) ||
                              (maxR <= maxWheelRadius * 0.18) ||
                              (avgU <= 0.25 && avgV >= 0.50);
          if (isCenterCap) {
            child.userData.isCarBadge = true;
            return;
          }

          // 3. Brake Disc
          if (cName.includes('rotor') || mName.includes('rotor') ||
              cName.includes('disc') || mName.includes('disc') ||
              cName.includes('disk') || mName.includes('disk')) {
            child.userData.isCarBrake = true;
            return;
          }

          // 4. Tire (Rubber)
          const isTire = cName.includes('tire') || mName.includes('tire') ||
                         cName.includes('tyre') || mName.includes('tyre') ||
                         cName.includes('rubber') || mName.includes('rubber') ||
                         cName.includes('tread') || mName.includes('tread') ||
                         cName.includes('sidewall') || mName.includes('sidewall') ||
                         (maxR >= maxWheelRadius * 0.74);
          if (isTire) {
            child.userData.isCarTire = true;
            child.material = tireRubberMat;
            return;
          }

          // 5. Rim / Spokes / Alloy
          child.userData.isCarRim = true;
          child.material = masterRimMat;
        });
      });

      // Exterior body panels & general components traversal
      model.traverse(child => {
        if (child.isMesh && child.material) {
          if (child.userData.isCarTire || child.userData.isCarRim || child.userData.isCarBrake || child.userData.isCarBadge) {
            return;
          }
          if (isExcludedComponent(child.material, child)) {
            child.userData.isCarExcluded = true;
            return;
          }
          if (isBodyPart(child.material, child)) {
            child.userData.isCarBody = true;
            child.material = masterBodyPaintMat;
          }
        }
      });

      if (onModelLoaded) onModelLoaded(model);
    }

    function onModelError(error) {
      if (isDisposed) return;
      console.warn('3D model load notice:', error);
      setIsLoading(false);
      setLoadingText('RUN START-SERVER.BAT TO VIEW 3D SHOWROOM');
    }

    async function loadModelFromZip(zipPath) {
      const response = await fetch(zipPath);
      if (!response.ok) throw new Error('Could not fetch ' + zipPath + ' (Status: ' + response.status + ')');
      const buffer = await response.arrayBuffer();
      const zip = await JSZip.loadAsync(buffer);

      let glbFiles = [];
      let gltfFiles = [];
      let objFiles = [];
      let fbxFiles = [];
      const blobUrls = {};
      const filePromises = [];

      function registerBlob(path, url) {
        blobUrls[path] = url;
        blobUrls[path.toLowerCase()] = url;
        const dec = decodeURIComponent(path);
        blobUrls[dec] = url;
        blobUrls[dec.toLowerCase()] = url;

        const filename = path.split(/[/\\]/).pop();
        blobUrls[filename] = url;
        blobUrls[filename.toLowerCase()] = url;
        const decFn = decodeURIComponent(filename);
        blobUrls[decFn] = url;
        blobUrls[decFn.toLowerCase()] = url;

        const noDot = path.replace(/^\.\//, '');
        blobUrls[noDot] = url;
        blobUrls[noDot.toLowerCase()] = url;
      }

      zip.forEach((path, entry) => {
        if (!entry.dir) {
          const lower = path.toLowerCase();
          if (lower.endsWith('.glb')) glbFiles.push(path);
          else if (lower.endsWith('.gltf')) gltfFiles.push(path);
          else if (lower.endsWith('.obj')) objFiles.push(path);
          else if (lower.endsWith('.fbx')) fbxFiles.push(path);

          filePromises.push(
            entry.async('blob').then(blob => {
              const url = URL.createObjectURL(blob);
              registerBlob(path, url);
            })
          );
        }
      });

      await Promise.all(filePromises);

      let mainModelFile = null;
      let modelType = 'gltf';

      if (glbFiles.length > 0) {
        mainModelFile = glbFiles.find(p => /p1|mclaren|570|scene|car/i.test(p)) || glbFiles[0];
        modelType = 'glb';
      } else if (gltfFiles.length > 0) {
        mainModelFile = gltfFiles.find(p => /scene\.gltf|p1|mclaren|570|car/i.test(p)) || gltfFiles[0];
        modelType = 'gltf';
      } else if (objFiles.length > 0) {
        mainModelFile = objFiles.find(p => /p1|mclaren|570|car/i.test(p)) || objFiles[0];
        modelType = 'obj';
      } else if (fbxFiles.length > 0) {
        mainModelFile = fbxFiles[0];
        modelType = 'fbx';
      }

      if (!mainModelFile) {
        throw new Error('No 3D model (.glb, .gltf, .obj, .fbx) found inside ' + zipPath);
      }

      function resolveCleanPath(rawUrl) {
        let s = decodeURIComponent(rawUrl);
        s = s.split('?')[0].split('#')[0];
        s = s.replace(/^blob:/i, '');
        s = s.replace(/^https?:\/\/[^\/]+\/?/i, '');
        s = s.replace(/^(\.\/|\/)+/, '');
        return s;
      }

      const manager = new THREE.LoadingManager();
      const modelDir = mainModelFile.includes('/') ? mainModelFile.substring(0, mainModelFile.lastIndexOf('/') + 1) : '';

      manager.setURLModifier((url) => {
        const clean = resolveCleanPath(url);
        const base = clean.split(/[/\\]/).pop();

        if (blobUrls[clean]) return blobUrls[clean];
        if (blobUrls[clean.toLowerCase()]) return blobUrls[clean.toLowerCase()];

        if (modelDir) {
          if (blobUrls[modelDir + clean]) return blobUrls[modelDir + clean];
          if (blobUrls[(modelDir + clean).toLowerCase()]) return blobUrls[(modelDir + clean).toLowerCase()];
        }

        if (blobUrls[base]) return blobUrls[base];
        if (blobUrls[base.toLowerCase()]) return blobUrls[base.toLowerCase()];

        return url;
      });

      const zipLoader = new GLTFLoader(manager);
      zipLoader.setDRACOLoader(dracoLoader);

      if (modelType === 'glb' || modelType === 'gltf') {
        try {
          const buffer = await zip.file(mainModelFile).async('arraybuffer');
          zipLoader.parse(buffer, '', (gltf) => onModelSuccess(gltf), (err) => {
            zipLoader.load(blobUrls[mainModelFile], onModelSuccess, undefined, onModelError);
          });
        } catch {
          zipLoader.load(blobUrls[mainModelFile], onModelSuccess, undefined, onModelError);
        }
      } else if (modelType === 'obj') {
        const mtlFile = Object.keys(blobUrls).find(p => p.toLowerCase().endsWith('.mtl'));
        if (mtlFile) {
          const mtlLoader = new MTLLoader(manager);
          mtlLoader.load(blobUrls[mtlFile], (materials) => {
            materials.preload();
            const objLoader = new OBJLoader(manager);
            objLoader.setMaterials(materials);
            objLoader.load(blobUrls[mainModelFile], onModelSuccess, undefined, onModelError);
          }, undefined, () => {
            const objLoader = new OBJLoader(manager);
            objLoader.load(blobUrls[mainModelFile], onModelSuccess, undefined, onModelError);
          });
        } else {
          const objLoader = new OBJLoader(manager);
          objLoader.load(blobUrls[mainModelFile], onModelSuccess, undefined, onModelError);
        }
      }
    }

    function loadModelWithFallback(paths, zipPaths) {
      const loader = new GLTFLoader();
      loader.setDRACOLoader(dracoLoader);
      let index = 0;
      const zipList = Array.isArray(zipPaths) ? zipPaths : (zipPaths ? [zipPaths] : []);
      let zipIndex = 0;

      function tryNextZip() {
        if (isDisposed) return;
        if (zipIndex < zipList.length) {
          const zip = zipList[zipIndex++];
          loadModelFromZip(zip).catch(() => {
            tryNextZip();
          });
        } else {
          onModelError(new Error('All 3D model paths and archives failed to load.'));
        }
      }

      function tryNext() {
        if (isDisposed) return;
        if (index < paths.length) {
          const path = paths[index++];
          loader.load(path, onModelSuccess, undefined, () => {
            tryNext();
          });
        } else if (zipList.length > 0) {
          tryNextZip();
        } else {
          onModelError(new Error('All 3D model paths failed to load.'));
        }
      }

      tryNext();
    }

    const nameLower = (carName || '').toLowerCase();
    const isFerrari = nameLower.includes('812') || nameLower.includes('ferrari');
    const isMcLaren = nameLower.includes('570s') || nameLower.includes('mclaren') || nameLower.includes('p1') || nameLower.includes('570');

    if (isFerrari) {
      loadModelWithFallback([
        '/Ferrari 812/scene.gltf',
        '/2020_ferrari_812_gts/scene.gltf',
        '/Ferrari 812/2020_ferrari_812_gts.glb',
        '/2020_ferrari_812_gts.glb'
      ], '/2020_ferrari_812_gts.zip');
    } else if (isMcLaren) {
      loadModelWithFallback([
        '/mclaren_p1__www.vecarz.com/scene.gltf',
        '/mclaren_p1__www.vecarz.com/source/scene.gltf',
        '/mclaren_p1__www.vecarz.com.glb',
        '/mclaren_p1__www.vecarz.com/mclaren_p1.glb',
        '/McLaren/scene.gltf',
        '/mclaren_570s.glb'
      ], ['/mclaren_p1__www.vecarz.com.zip', '/mclaren_p1.zip', '/mclaren_570s.zip']);
    } else {
      loadModelWithFallback([
        '/BMW%20M4/scene.gltf',
        '/BMW M4/scene.gltf'
      ], null);
    }

    // Animation Loop
    function animate() {
      if (isDisposed) return;
      animFrameIdRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    function handleResize() {
      if (isDisposed || !container || !renderer || !camera) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    }
    window.addEventListener('resize', handleResize);

    // Full unmount cleanup
    return () => {
      isDisposed = true;
      clearTimeout(idleResumeTimer);
      window.removeEventListener('resize', handleResize);

      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }

      if (controlsRef.current) {
        controlsRef.current.dispose();
      }

      if (sceneRef.current) {
        sceneRef.current.traverse((child) => {
          if (child.isMesh) {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
              if (Array.isArray(child.material)) {
                child.material.forEach((m) => m.dispose());
              } else {
                child.material.dispose();
              }
            }
          }
        });
      }

      if (shadowResourcesRef.current) {
        const { shadowGeo, shadowMat, shadowTexture } = shadowResourcesRef.current;
        if (shadowTexture) shadowTexture.dispose();
        if (shadowMat) shadowMat.dispose();
        if (shadowGeo) shadowGeo.dispose();
      }

      if (hdrTextureRef.current) {
        hdrTextureRef.current.dispose();
      }

      if (masterBodyPaintMatRef.current) {
        masterBodyPaintMatRef.current.dispose();
      }

      if (masterRimMatRef.current) {
        masterRimMatRef.current.dispose();
      }

      if (tireRubberMatRef.current) {
        tireRubberMatRef.current.dispose();
      }

      if (rendererRef.current) {
        window.__threeRenderer = null;
        rendererRef.current.dispose();
        if (rendererRef.current.domElement && rendererRef.current.domElement.parentNode) {
          rendererRef.current.domElement.parentNode.removeChild(rendererRef.current.domElement);
        }
      }
    };
  }, [carName]);

  // Imperatively update Paint Color
  useEffect(() => {
    if (!selectedColor || !carModelRef.current) return;
    const model = carModelRef.current;

    let mat = masterBodyPaintMatRef.current;
    if (!mat) {
      mat = new THREE.MeshPhysicalMaterial({
        name: 'master_car_body_paint',
        color: new THREE.Color(selectedColor),
        metalness: 0.28,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        reflectivity: 0.9,
        envMapIntensity: 0.65,
        map: null
      });
      masterBodyPaintMatRef.current = mat;
    }

    applyPaintPreset(mat, selectedColor);

    model.traverse((child) => {
      if (child.isMesh) {
        if (child.userData.isCarTire || child.userData.isCarRim || child.userData.isCarBrake || child.userData.isCarBadge || child.userData.isCarExcluded) {
          return;
        }
        if (child.userData.isCarBody) {
          if (child.material !== mat) {
            child.material = mat;
            child.material.needsUpdate = true;
          }
          return;
        }
        if (isBodyPart(child.material, child)) {
          child.userData.isCarBody = true;
          child.material = mat;
          child.material.needsUpdate = true;
        }
      }
    });
  }, [selectedColor]);

  // Imperatively update Wheel Rim Color
  useEffect(() => {
    if (!selectedWheelColor || !carModelRef.current) return;
    const model = carModelRef.current;

    let mat = masterRimMatRef.current;
    if (!mat) {
      mat = new THREE.MeshStandardMaterial({
        name: 'master_wheel_rim',
        color: new THREE.Color(selectedWheelColor),
        metalness: 0.88,
        roughness: 0.20
      });
      masterRimMatRef.current = mat;
    }

    applyRimPreset(mat, selectedWheelColor);

    const tireMat = tireRubberMatRef.current;

    model.traverse((child) => {
      if (child.isMesh) {
        if (child.userData.isCarTire) {
          if (tireMat && child.material !== tireMat) {
            child.material = tireMat;
          }
          return;
        }
        if (child.userData.isCarRim) {
          if (child.material !== mat) {
            child.material = mat;
            child.material.needsUpdate = true;
          }
        }
      }
    });
  }, [selectedWheelColor]);

  return (
    <div className="config-main-img" style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: '#0a0a0a' }}>
      {/* 3D Showroom Live Badge */}
      <div style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 25, display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(15,15,15,0.82)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '30px', padding: '6px 16px', backdropFilter: 'blur(8px)' }}>
        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#E60000', boxShadow: '0 0 8px #E60000', display: 'inline-block' }}></span>
        <span style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.72rem', fontWeight: 600, color: '#fff', letterSpacing: '1px', textTransform: 'uppercase' }}>
          3D Showroom &bull; 360&deg;
        </span>
      </div>

      {/* 3D Canvas Container */}
      <div
        ref={containerRef}
        id="canvas-container"
        style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, cursor: 'grab', zIndex: 10, opacity: 1, pointerEvents: 'auto' }}
      ></div>

      {/* Loading Status Badge */}
      {isLoading && (
        <div id="loading3D" style={{ position: 'absolute', bottom: '16px', left: '16px', zIndex: 20, fontFamily: 'Montserrat, sans-serif', fontSize: '0.72rem', color: '#ccc', background: 'rgba(12,12,12,0.85)', padding: '7px 15px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', gap: '8px', backdropFilter: 'blur(6px)', letterSpacing: '0.5px' }}>
          <div className="loader-spinner" style={{ width: '12px', height: '12px', border: '2px solid #555', borderTop: '2px solid #E60000', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <span id="loading3DText">{loadingText}</span>
        </div>
      )}
    </div>
  );
}
