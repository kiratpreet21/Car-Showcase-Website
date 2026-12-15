import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js';
import JSZip from 'jszip';
import { WheelManager } from '../three/WheelManager';
import { InteriorMaterialManager } from '../three/InteriorMaterialManager';
import { assetUrl } from '../utils/assetUrl';

const PAINT_PRESETS = {
  // Shades
  '#f5f6f8': { color: '#f2f3f5', metalness: 0.08, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.04, reflectivity: 0.92, envMapIntensity: 1.15 },
  '#d8d6d0': { color: '#d2d0c8', metalness: 0.05, roughness: 0.22, clearcoat: 1.0, clearcoatRoughness: 0.05, reflectivity: 0.90, envMapIntensity: 1.05 },
  '#111215': { color: '#101216', metalness: 0.45, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.03, reflectivity: 0.95, envMapIntensity: 1.35 },
  '#08090b': { color: '#07080a', metalness: 0.25, roughness: 0.07, clearcoat: 1.0, clearcoatRoughness: 0.02, reflectivity: 0.98, envMapIntensity: 1.45 },
  '#b0b5ba': { color: '#adb3b8', metalness: 0.82, roughness: 0.20, clearcoat: 1.0, clearcoatRoughness: 0.04, reflectivity: 0.95, envMapIntensity: 1.30 },
  '#4a4d53': { color: '#484c52', metalness: 0.68, roughness: 0.20, clearcoat: 1.0, clearcoatRoughness: 0.04, reflectivity: 0.95, envMapIntensity: 1.25 },
  // Premium
  '#d4001a': { color: '#c40018', metalness: 0.35, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.03, reflectivity: 0.96, envMapIntensity: 1.25 },
  '#b80014': { color: '#9e0012', metalness: 0.48, roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.03, reflectivity: 0.96, envMapIntensity: 1.30 },
  '#0055b3': { color: '#00499e', metalness: 0.72, roughness: 0.19, clearcoat: 1.0, clearcoatRoughness: 0.035, reflectivity: 0.96, envMapIntensity: 1.35 },
  '#0b532c': { color: '#0a4726', metalness: 0.65, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.035, reflectivity: 0.95, envMapIntensity: 1.35 },
  '#ffcc00': { color: '#f2be00', metalness: 0.22, roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.03, reflectivity: 0.92, envMapIntensity: 1.15 },
  // Exclusive
  '#00a3cc': { color: '#0098bf', metalness: 0.32, roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.03, reflectivity: 0.95, envMapIntensity: 1.20 },
  '#ff5500': { color: '#e64900', metalness: 0.38, roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.03, reflectivity: 0.96, envMapIntensity: 1.25 },
  '#4a154b': { color: '#4e1854', metalness: 0.76, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.035, reflectivity: 0.96, envMapIntensity: 1.40 },
};

const NON_PAINT_MATERIAL_KEYWORDS = [
  'plast', 'carbon', 'chrome', 'matte', 'glass', 'window', 'windshield',
  'windscreen', 'lens', 'light', 'emissive', 'lamp', 'bulb', 'interior',
  'int_', 'cabin', 'seat', 'belt', 'carpet', 'leather', 'velvet', 'dash',
  'display', 'console', 'grill', 'grille', 'grid', 'radiator', 'exhaust',
  'pipe', 'diffuser', 'engine', 'mechanical', 'tire', 'tyre', 'rubber',
  'tread', 'sidewall', 'blur', 'caliper', 'calliper', 'brake', 'rotor',
  'disc', 'disk', 'badge', 'emblem', 'logo', 'plate', 'decal', 'sticker',
  'mirror', 'detail', 'coloured_material', 'base_material', 'carpaint_black',
  'phong', 'rim', 'wheel', 'spoke', 'alloy',
];

const EXACT_PAINT_MATERIAL_NAMES = new Set([
  'm4car_body1',
  'm4car_hood1',
  'm4car_bodykit1',
  'm4car_spoiler1',
  'ferrari_812gtsrewardrecycled_2020paint_material',
  'carpaint',
]);

function isExteriorPaintMaterial(mat) {
  if (!mat) return false;
  const mName = (mat.name || '').trim().toLowerCase();
  if (!mName) return false;
  if (EXACT_PAINT_MATERIAL_NAMES.has(mName)) return true;
  if (NON_PAINT_MATERIAL_KEYWORDS.some((kw) => mName.includes(kw))) return false;
  if (mat.transparent && mat.opacity < 0.85) return false;
  return (
    mName.includes('paint_material') ||
    mName.includes('car_paint') ||
    mName.includes('exterior_paint') ||
    mName.includes('paint_body') ||
    mName.includes('body_paint')
  );
}

function upgradeToAutomotivePaintMaterial(originalMat) {
  const physical = new THREE.MeshPhysicalMaterial({
    name: originalMat.name || 'automotive_paint',
    color: originalMat.color ? originalMat.color.clone() : new THREE.Color('#ffffff'),
    metalness: 0.35,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    reflectivity: 0.95,
    ior: 1.5,
    envMapIntensity: 1.25,
    normalMap: originalMat.normalMap || null,
    normalScale: originalMat.normalScale
      ? originalMat.normalScale.clone()
      : new THREE.Vector2(1, 1),
    roughnessMap: originalMat.roughnessMap || null,
    metalnessMap: originalMat.metalnessMap || null,
    aoMap: originalMat.aoMap || null,
    aoMapIntensity:
      typeof originalMat.aoMapIntensity === 'number'
        ? originalMat.aoMapIntensity
        : 1.0,
    bumpMap: originalMat.bumpMap || null,
    bumpScale:
      typeof originalMat.bumpScale === 'number' ? originalMat.bumpScale : 1.0,
    side: originalMat.side ?? THREE.FrontSide,
  });
  physical.userData.isExteriorPaint = true;
  return physical;
}

function applyPaintPresetToMaterial(mat, hex) {
  if (!mat) return;
  const key = (hex || '#f5f6f8').toLowerCase();
  const preset = PAINT_PRESETS[key] || {
    color: hex,
    metalness: 0.35,
    roughness: 0.17,
    clearcoat: 1.0,
    clearcoatRoughness: 0.035,
    reflectivity: 0.95,
    envMapIntensity: 1.25,
  };
  mat.color.set(preset.color);
  mat.metalness = preset.metalness;
  mat.roughness = preset.roughness;
  mat.clearcoat = preset.clearcoat;
  mat.clearcoatRoughness = preset.clearcoatRoughness;
  mat.reflectivity = preset.reflectivity;
  mat.envMapIntensity = preset.envMapIntensity;
  mat.needsUpdate = true;
}

export default function CarViewer3D({
  carName,
  selectedColorHex,
  wheelDesignId,
  wheelFinishPreset,
  interiorColor,
  interiorMaterial,
  interiorZones,
  stitchingColor,
  interiorTrim,
}) {
  const wrapperRef = useRef(null);
  const containerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadError, setLoadError] = useState('');
  const [cameraMode, setCameraMode] = useState('exterior');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const cameraRef = useRef(null);
  const controlsRef = useRef(null);

  const latestPropsRef = useRef({
    selectedColorHex,
    wheelDesignId,
    wheelFinishPreset,
    interiorColor,
    interiorMaterial,
    interiorZones,
    stitchingColor,
    interiorTrim,
  });

  latestPropsRef.current = {
    selectedColorHex,
    wheelDesignId,
    wheelFinishPreset,
    interiorColor,
    interiorMaterial,
    interiorZones,
    stitchingColor,
    interiorTrim,
  };

  const paintUpdaterRef = useRef(null);
  const wheelManagerRef = useRef(null);
  const interiorManagerRef = useRef(null);

  useEffect(() => {
    if (paintUpdaterRef.current && selectedColorHex) {
      paintUpdaterRef.current(selectedColorHex);
    }
  }, [selectedColorHex]);

  useEffect(() => {
    if (wheelManagerRef.current && wheelFinishPreset) {
      wheelManagerRef.current.applyFinish(wheelFinishPreset);
    }
  }, [wheelFinishPreset]);

  useEffect(() => {
    if (wheelManagerRef.current && wheelDesignId) {
      wheelManagerRef.current.setDesign(wheelDesignId);
    }
  }, [wheelDesignId]);

  useEffect(() => {
    if (interiorManagerRef.current) {
      interiorManagerRef.current.applyCustomization({
        interiorColor,
        interiorMaterial,
        interiorZones,
        stitchingColor,
        interiorTrim,
      });
    }
  }, [
    interiorColor,
    interiorMaterial,
    interiorZones,
    stitchingColor,
    interiorTrim,
  ]);

  const setCameraPreset = useCallback((mode) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    if (mode === 'interior') {
      setCameraMode('interior');
      ctrl.autoRotate = false;
      ctrl.minDistance = 0.15;
      ctrl.maxDistance = 1.6;
      ctrl.maxPolarAngle = Math.PI * 0.75;
      cam.position.set(0.28, 1.04, 0.22);
      ctrl.target.set(0.05, 0.92, -0.55);
      ctrl.update();
    } else {
      setCameraMode('exterior');
      ctrl.minDistance = 2.8;
      ctrl.maxDistance = 9.5;
      ctrl.maxPolarAngle = Math.PI / 2 - 0.02;
      cam.position.set(4.5, 1.8, 4.8);
      ctrl.target.set(0, 0.75, 0);
      ctrl.autoRotate = true;
      ctrl.update();
    }
  }, []);

  const handleZoom = useCallback((factor) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const dir = new THREE.Vector3().subVectors(cam.position, ctrl.target);
    const nextLen = Math.max(
      ctrl.minDistance,
      Math.min(ctrl.maxDistance, dir.length() * factor)
    );
    dir.setLength(nextLen);
    cam.position.copy(ctrl.target).add(dir);
    ctrl.update();
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = wrapperRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let animationFrameId = null;
    let idleResumeTimer = null;
    const createdBlobUrls = [];

    setLoading(true);
    setLoadProgress(0);
    setLoadError('');
    setCameraMode('exterior');

    const scene = new THREE.Scene();
    const getW = () => container.clientWidth || 800;
    const getH = () => container.clientHeight || 520;

    const camera = new THREE.PerspectiveCamera(45, getW() / getH(), 0.05, 100);
    camera.position.set(4.5, 1.8, 4.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(getW(), getH());
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    let envRenderTarget = null;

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

    const onControlStart = () => {
      controls.autoRotate = false;
      clearTimeout(idleResumeTimer);
    };
    const onControlEnd = () => {
      clearTimeout(idleResumeTimer);
      idleResumeTimer = setTimeout(() => {
        if (!disposed && controls.minDistance >= 2.0) {
          controls.autoRotate = true;
        }
      }, 3500);
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // Showroom Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.38);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(6, 7, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe8f0ff, 0.55);
    fillLight.position.set(-6, 5, -3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.9);
    rimLight.position.set(0, 6, -6);
    scene.add(rimLight);

    const frontLight = new THREE.DirectionalLight(0xfff5ea, 0.45);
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

    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(6.2, 3.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = 0.005;
    scene.add(shadowMesh);

    new RGBELoader().load(
      assetUrl('/model/BMW M4.hdr'),
      (texture) => {
        if (disposed) {
          texture.dispose();
          return;
        }
        envRenderTarget = pmremGenerator.fromEquirectangular(texture);
        scene.environment = envRenderTarget.texture;
        texture.dispose();
      },
      undefined,
      () => {
        console.warn('HDR not loaded, studio lights active');
      }
    );

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(
      'https://www.gstatic.com/draco/versioned/decoders/1.5.6/'
    );

    const paintMaterials = [];
    const wheelManager = new WheelManager();
    const interiorManager = new InteriorMaterialManager();
    wheelManagerRef.current = wheelManager;
    interiorManagerRef.current = interiorManager;

    const updateCarColor = (hex) => {
      paintMaterials.forEach((mat) => applyPaintPresetToMaterial(mat, hex));
    };
    paintUpdaterRef.current = updateCarColor;

    const onModelSuccess = (gltf) => {
      if (disposed) return;
      setLoadProgress(100);
      setLoading(false);

      const carModel = gltf && gltf.scene ? gltf.scene : gltf;

      const box = new THREE.Box3().setFromObject(carModel);
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const scaleFactor = 5.0 / (maxDim || 1);
      carModel.scale.set(scaleFactor, scaleFactor, scaleFactor);

      const boxScaled = new THREE.Box3().setFromObject(carModel);
      const center = boxScaled.getCenter(new THREE.Vector3());
      carModel.position.x = -center.x;
      carModel.position.y = -boxScaled.min.y;
      carModel.position.z = -center.z;

      scene.add(carModel);
      carModel.updateMatrixWorld(true);

      // 1. Exterior Paint Materials
      const upgradedMatMap = new Map();
      carModel.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const mats = Array.isArray(child.material)
          ? child.material
          : [child.material];

        const nextMats = mats.map((m) => {
          if (!m) return m;
          if (upgradedMatMap.has(m.uuid)) return upgradedMatMap.get(m.uuid);
          if (isExteriorPaintMaterial(m)) {
            const physicalMat = upgradeToAutomotivePaintMaterial(m);
            upgradedMatMap.set(m.uuid, physicalMat);
            paintMaterials.push(physicalMat);
            return physicalMat;
          }
          return m;
        });

        child.material = Array.isArray(child.material) ? nextMats : nextMats[0];
      });

      // 2. Wheels & Tires
      wheelManager.registerModel(carModel);

      // 3. Interior Materials
      interiorManager.registerModel(carModel);

      // Apply current configurator state
      const props = latestPropsRef.current;
      updateCarColor(props.selectedColorHex || '#f5f6f8');
      wheelManager.applyFinish(props.wheelFinishPreset);
      wheelManager.setDesign(props.wheelDesignId || 'sport_alloy');
      interiorManager.applyCustomization({
        interiorColor: props.interiorColor,
        interiorMaterial: props.interiorMaterial,
        interiorZones: props.interiorZones,
        stitchingColor: props.stitchingColor,
        interiorTrim: props.interiorTrim,
      });
    };

    const onModelProgress = (xhr) => {
      if (disposed || !xhr.total) return;
      const pct = Math.min(98, Math.round((xhr.loaded / xhr.total) * 100));
      setLoadProgress(pct);
    };

    const onModelError = (err) => {
      if (disposed) return;
      console.warn('3D model load notice:', err);
      setLoading(false);
      setLoadError('3D MODEL UNAVAILABLE');
    };

    async function loadModelFromZip(zipPath) {
      const response = await fetch(zipPath);
      if (!response.ok) {
        throw new Error(`Could not fetch ${zipPath} (${response.status})`);
      }
      const buffer = await response.arrayBuffer();
      if (!disposed) setLoadProgress(45);
      const zip = await JSZip.loadAsync(buffer);

      const glbFiles = [];
      const gltfFiles = [];
      const objFiles = [];
      const blobUrls = {};
      const filePromises = [];

      const registerBlob = (path, url) => {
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
      };

      zip.forEach((path, entry) => {
        if (!entry.dir) {
          const lower = path.toLowerCase();
          if (lower.endsWith('.glb')) glbFiles.push(path);
          else if (lower.endsWith('.gltf')) gltfFiles.push(path);
          else if (lower.endsWith('.obj')) objFiles.push(path);

          filePromises.push(
            entry.async('blob').then((blob) => {
              const url = URL.createObjectURL(blob);
              createdBlobUrls.push(url);
              registerBlob(path, url);
            })
          );
        }
      });

      await Promise.all(filePromises);
      if (!disposed) setLoadProgress(75);

      let mainModelFile = null;
      let modelType = 'gltf';

      if (glbFiles.length > 0) {
        mainModelFile =
          glbFiles.find((p) => /p1|mclaren|570|scene|car/i.test(p)) ||
          glbFiles[0];
        modelType = 'glb';
      } else if (gltfFiles.length > 0) {
        mainModelFile =
          gltfFiles.find((p) => /scene\.gltf|p1|mclaren|570|car/i.test(p)) ||
          gltfFiles[0];
        modelType = 'gltf';
      } else if (objFiles.length > 0) {
        mainModelFile =
          objFiles.find((p) => /p1|mclaren|570|car/i.test(p)) || objFiles[0];
        modelType = 'obj';
      }

      if (!mainModelFile) {
        throw new Error(`No 3D model found inside ${zipPath}`);
      }

      const resolveCleanPath = (rawUrl) => {
        let s = decodeURIComponent(rawUrl);
        s = s.split('?')[0].split('#')[0];
        s = s.replace(/^blob:/i, '');
        s = s.replace(/^https?:\/\/[^/]+\/?/i, '');
        s = s.replace(/^(\.\/|\/)+/, '');
        return s;
      };

      const manager = new THREE.LoadingManager();
      const modelDir = mainModelFile.includes('/')
        ? mainModelFile.substring(0, mainModelFile.lastIndexOf('/') + 1)
        : '';

      manager.setURLModifier((url) => {
        const clean = resolveCleanPath(url);
        const base = clean.split(/[/\\]/).pop();
        if (blobUrls[clean]) return blobUrls[clean];
        if (blobUrls[clean.toLowerCase()]) return blobUrls[clean.toLowerCase()];
        if (modelDir) {
          if (blobUrls[modelDir + clean]) return blobUrls[modelDir + clean];
          if (blobUrls[(modelDir + clean).toLowerCase()]) {
            return blobUrls[(modelDir + clean).toLowerCase()];
          }
        }
        if (blobUrls[base]) return blobUrls[base];
        if (blobUrls[base.toLowerCase()]) return blobUrls[base.toLowerCase()];
        return url;
      });

      if (modelType === 'glb' || modelType === 'gltf') {
        const zipLoader = new GLTFLoader(manager);
        zipLoader.setDRACOLoader(dracoLoader);
        try {
          const buf = await zip.file(mainModelFile).async('arraybuffer');
          zipLoader.parse(
            buf,
            '',
            (gltf) => onModelSuccess(gltf),
            () => {
              zipLoader.load(
                blobUrls[mainModelFile],
                onModelSuccess,
                onModelProgress,
                onModelError
              );
            }
          );
        } catch {
          zipLoader.load(
            blobUrls[mainModelFile],
            onModelSuccess,
            onModelProgress,
            onModelError
          );
        }
      } else if (modelType === 'obj') {
        const mtlFile = Object.keys(blobUrls).find((p) =>
          p.toLowerCase().endsWith('.mtl')
        );
        if (mtlFile) {
          const mtlLoader = new MTLLoader(manager);
          mtlLoader.load(
            blobUrls[mtlFile],
            (materials) => {
              materials.preload();
              const objLoader = new OBJLoader(manager);
              objLoader.setMaterials(materials);
              objLoader.load(
                blobUrls[mainModelFile],
                onModelSuccess,
                onModelProgress,
                onModelError
              );
            },
            undefined,
            () => {
              const objLoader = new OBJLoader(manager);
              objLoader.load(
                blobUrls[mainModelFile],
                onModelSuccess,
                onModelProgress,
                onModelError
              );
            }
          );
        } else {
          const objLoader = new OBJLoader(manager);
          objLoader.load(
            blobUrls[mainModelFile],
            onModelSuccess,
            onModelProgress,
            onModelError
          );
        }
      }
    }

    function loadModelWithFallback(paths, zipPaths) {
      const loader = new GLTFLoader();
      loader.setDRACOLoader(dracoLoader);
      let index = 0;
      const zipList = Array.isArray(zipPaths)
        ? zipPaths
        : zipPaths
          ? [zipPaths]
          : [];
      let zipIndex = 0;

      function tryNextZip() {
        if (disposed) return;
        if (zipIndex < zipList.length) {
          const zip = zipList[zipIndex++];
          loadModelFromZip(zip).catch(() => tryNextZip());
        } else {
          onModelError(new Error('All 3D model paths and archives failed.'));
        }
      }

      function tryNext() {
        if (disposed) return;
        if (index < paths.length) {
          const path = paths[index++];
          loader.load(path, onModelSuccess, onModelProgress, () => tryNext());
        } else if (zipList.length > 0) {
          tryNextZip();
        } else {
          onModelError(new Error('All 3D model paths failed.'));
        }
      }

      tryNext();
    }

    const nameLower = (carName || '').toLowerCase();
    const isFerrari = nameLower.includes('812') || nameLower.includes('ferrari');
    const isMcLaren =
      nameLower.includes('570') ||
      nameLower.includes('mclaren') ||
      nameLower.includes('p1');

    if (isFerrari) {
      loadModelWithFallback(
        [assetUrl('/model/2020_ferrari_812_gts/scene.gltf')],
        assetUrl('/model/2020_ferrari_812_gts.zip')
      );
    } else if (isMcLaren) {
      loadModelWithFallback(
        [assetUrl('/model/mclaren_p1__www.vecarz.com/scene.gltf')],
        [assetUrl('/model/mclaren_p1__www.vecarz.com.zip')]
      );
    } else {
      loadModelWithFallback(
        [assetUrl('/model/BMW M4/scene.gltf')],
        assetUrl('/model/2025_bmw_m4_competition.zip')
      );
    }

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let isCanvasVisible = true;
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isCanvasVisible = entry.isIntersecting;
          if (isCanvasVisible && !disposed && !animationFrameId) {
            animationFrameId = requestAnimationFrame(animate);
          }
        });
      },
      { threshold: 0.05 }
    );
    visibilityObserver.observe(container);

    const animate = () => {
      if (disposed || !isCanvasVisible) {
        animationFrameId = null;
        return;
      }
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animationFrameId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      visibilityObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      clearTimeout(idleResumeTimer);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      controls.dispose();
      dracoLoader.dispose();
      pmremGenerator.dispose();
      if (envRenderTarget) envRenderTarget.dispose();
      shadowTexture.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      wheelManager.dispose();
      interiorManager.dispose();
      paintMaterials.forEach((m) => m.dispose());
      renderer.dispose();
      createdBlobUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [carName]);

  return (
    <div
      ref={wrapperRef}
      className="config-main-img"
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        background: '#0a0a0a',
      }}
    >
      {/* Top-Right Status Badge */}
      <div
        style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          zIndex: 25,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(15,15,15,0.84)',
          border: '1px solid rgba(255,255,255,0.14)',
          borderRadius: '30px',
          padding: '6px 14px',
          backdropFilter: 'blur(8px)',
        }}
      >
        <span
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: '#E60000',
            display: 'inline-block',
          }}
        />
        <span
          style={{
            fontFamily: 'Montserrat, sans-serif',
            fontSize: '0.72rem',
            fontWeight: 600,
            color: '#fff',
            letterSpacing: '1px',
            textTransform: 'uppercase',
          }}
        >
          3D Showroom &bull; {cameraMode === 'interior' ? 'Cabin' : '360°'}
        </span>
      </div>

      {/* Top-Left Camera Mode & Viewer Controls */}
      <div className="viewer-controls-bar">
        <button
          type="button"
          className={`viewer-ctrl-btn${cameraMode === 'exterior' ? ' active' : ''}`}
          onClick={() => setCameraPreset('exterior')}
          aria-label="Switch to Exterior View"
        >
          Exterior View
        </button>
        <button
          type="button"
          className={`viewer-ctrl-btn${cameraMode === 'interior' ? ' active' : ''}`}
          onClick={() => setCameraPreset('interior')}
          aria-label="Switch to Interior View"
        >
          Interior View
        </button>
        <button
          type="button"
          className="viewer-ctrl-btn"
          onClick={() => setCameraPreset(cameraMode)}
          title="Reset Camera"
          aria-label="Reset Camera"
        >
          Reset Camera
        </button>
        <button
          type="button"
          className="viewer-ctrl-btn viewer-ctrl-icon"
          onClick={() => handleZoom(0.85)}
          title="Zoom In"
          aria-label="Zoom In"
        >
          +
        </button>
        <button
          type="button"
          className="viewer-ctrl-btn viewer-ctrl-icon"
          onClick={() => handleZoom(1.18)}
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          &minus;
        </button>
        <button
          type="button"
          className="viewer-ctrl-btn"
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? 'Exit Full' : 'Fullscreen'}
        </button>
      </div>

      <div
        ref={containerRef}
        id="canvas-container"
        style={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          top: 0,
          left: 0,
          cursor: 'grab',
          zIndex: 10,
          opacity: 1,
          pointerEvents: 'auto',
        }}
      />

      {(loading || loadError) && (
        <div
          id="loading3D"
          style={{
            position: 'absolute',
            bottom: '16px',
            left: '16px',
            zIndex: 20,
            fontFamily: 'Montserrat, sans-serif',
            fontSize: '0.72rem',
            color: '#ccc',
            background: 'rgba(12,12,12,0.88)',
            padding: '7px 15px',
            borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.12)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backdropFilter: 'blur(6px)',
            letterSpacing: '0.5px',
          }}
        >
          {loading ? (
            <>
              <div
                className="loader-spinner"
                style={{
                  width: '12px',
                  height: '12px',
                  border: '2px solid #555',
                  borderTop: '2px solid #E60000',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                }}
              />
              <span>
                LOADING 3D MODEL{loadProgress > 0 ? ` (${loadProgress}%)` : '...'}
              </span>
            </>
          ) : (
            <>
              <span
                style={{
                  display: 'inline-block',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#E60000',
                  marginRight: '4px',
                }}
              />
              <span>{loadError}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
