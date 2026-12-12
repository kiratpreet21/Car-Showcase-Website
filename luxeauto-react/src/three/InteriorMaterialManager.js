import * as THREE from 'three';

const INTERIOR_EXCLUDE_KEYWORDS = [
  'display',
  'decal',
  'glass',
  'window',
  'windshield',
  'windscreen',
  'lens',
  'emissive',
  'light',
  'lamp',
  'bulb',
  'badge',
  'emblem',
  'logo',
  'plate',
  'speaker',
  'body',
  'paint',
  'carpaint',
  'wheel',
  'rim',
  'tire',
  'tyre',
  'brake',
  'caliper',
  'rotor',
  'disc',
  'engine',
  'exhaust',
];

function classifyInteriorZone(matName = '', meshName = '') {
  const m = matName.toLowerCase();
  const c = meshName.toLowerCase();

  if (INTERIOR_EXCLUDE_KEYWORDS.some((kw) => m.includes(kw))) {
    return null;
  }

  // Stitching & seatbelts
  if (
    m.includes('cuciture') ||
    m.includes('stitch') ||
    m.includes('cinture') ||
    m.includes('seatbelt')
  ) {
    return 'stitching';
  }

  // Accent trims (carbon, aluminium)
  if (m.includes('int_carbon') || m.includes('int_metal')) {
    return 'trim';
  }

  // Primary upholstery (seats, door leather, steering/dash leather)
  if (
    m.includes('m4car_interior1') ||
    m.includes('interiortillingcolourzone') ||
    m.includes('interiora_material') ||
    m.includes('int_skin') ||
    m.includes('int_velvet') ||
    m.includes('int_carpet')
  ) {
    return 'upholstery';
  }

  // Dashboard / Center Console / Interior plastics
  if (
    m.includes('interiortillinga_material') ||
    m.includes('int_plastic_black') ||
    m.includes('int_plastic_rubber') ||
    (m.includes('m4car_plast1') && (c.includes('interior') || c.includes('dash') || c.includes('body')))
  ) {
    return 'console_dash';
  }

  return null;
}

function createProceduralTexture(type) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (type === 'carbon') {
    ctx.fillStyle = '#181a1e';
    ctx.fillRect(0, 0, size, size);
    const cell = 8;
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        const diag = ((x / cell + y / cell) % 2) === 0;
        ctx.fillStyle = diag ? '#2d3138' : '#121417';
        ctx.fillRect(x, y, cell - 1, cell - 1);
      }
    }
  } else if (type === 'brushed') {
    ctx.fillStyle = '#b4b8be';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      const v = 165 + Math.floor(Math.random() * 45);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, size, 1);
    }
  } else if (type === 'alcantara') {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const v = 100 + Math.floor(Math.random() * 70);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  } else {
    // Pebble leather grain
    ctx.fillStyle = '#909090';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 1 + Math.random() * 1.8;
      const v = 115 + Math.floor(Math.random() * 55);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.needsUpdate = true;
  return tex;
}

export class InteriorMaterialManager {
  constructor() {
    this.entries = []; // { zone, mat, originalColor, originalMap, originalRoughness, originalMetalness }
    this.textures = {};
  }

  getTexture(type) {
    if (!type || type === 'gloss') return null;
    if (!this.textures[type]) {
      this.textures[type] = createProceduralTexture(type);
    }
    return this.textures[type];
  }

  registerModel(carModel) {
    this.entries = [];
    if (!carModel) return;

    const clonedMap = new Map();

    carModel.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const mats = Array.isArray(child.material)
        ? child.material
        : [child.material];

      const nextMats = mats.map((m) => {
        if (!m || (m.userData && m.userData.isExteriorPaint)) return m;
        if (clonedMap.has(m.uuid)) return clonedMap.get(m.uuid);

        const zone = classifyInteriorZone(m.name || '', child.name || '');
        if (!zone) return m;

        const cloned = new THREE.MeshPhysicalMaterial({
          name: m.name || `interior_${zone}`,
          color: m.color ? m.color.clone() : new THREE.Color('#222222'),
          roughness: typeof m.roughness === 'number' ? m.roughness : 0.55,
          metalness: typeof m.metalness === 'number' ? m.metalness : 0.05,
          clearcoat: 0.1,
          clearcoatRoughness: 0.3,
          map: m.map || null,
          normalMap: m.normalMap || null,
          normalScale: m.normalScale
            ? m.normalScale.clone()
            : new THREE.Vector2(1, 1),
          roughnessMap: m.roughnessMap || null,
          aoMap: m.aoMap || null,
          side: m.side ?? THREE.FrontSide,
        });

        cloned.userData.interiorZone = zone;
        clonedMap.set(m.uuid, cloned);
        this.entries.push({
          zone,
          mat: cloned,
          originalColor: m.color ? m.color.clone() : new THREE.Color('#222222'),
          originalMap: m.map || null,
          originalRoughness: typeof m.roughness === 'number' ? m.roughness : 0.55,
          originalMetalness: typeof m.metalness === 'number' ? m.metalness : 0.05,
        });
        return cloned;
      });

      child.material = Array.isArray(child.material) ? nextMats : nextMats[0];
    });
  }

  applyCustomization({
    interiorColor,
    interiorMaterial,
    interiorZones,
    stitchingColor,
    interiorTrim,
  }) {
    if (this.entries.length === 0) return;

    const colorHex = interiorColor?.hex || '#18191c';
    const matSpec = interiorMaterial || {
      roughness: 0.52,
      metalness: 0.04,
      clearcoat: 0.12,
      textureType: 'leather',
    };
    const activeZones = Array.isArray(interiorZones) ? interiorZones : ['seats'];
    const applyToUpholstery =
      activeZones.includes('seats') ||
      activeZones.includes('doors') ||
      activeZones.includes('steering');
    const applyToConsoleDash =
      activeZones.includes('dashboard') || activeZones.includes('console');

    this.entries.forEach((entry) => {
      const { zone, mat, originalColor, originalMap, originalRoughness, originalMetalness } = entry;

      if (zone === 'upholstery') {
        if (applyToUpholstery) {
          mat.color.set(colorHex);
          mat.roughness = matSpec.roughness;
          mat.metalness = matSpec.metalness;
          mat.clearcoat = matSpec.clearcoat;
          mat.clearcoatRoughness = matSpec.clearcoat > 0.5 ? 0.08 : 0.35;
          mat.map = originalMap;
          const tex = this.getTexture(matSpec.textureType);
          if (tex) {
            mat.bumpMap = tex;
            mat.bumpScale = matSpec.textureType === 'carbon' ? 0.008 : 0.004;
          } else {
            mat.bumpMap = null;
          }
        } else {
          mat.color.copy(originalColor);
          mat.roughness = originalRoughness;
          mat.metalness = originalMetalness;
          mat.clearcoat = 0.1;
          mat.bumpMap = null;
        }
        mat.needsUpdate = true;
      } else if (zone === 'console_dash') {
        if (applyToConsoleDash) {
          mat.color.set(colorHex);
          mat.roughness = matSpec.roughness;
          mat.metalness = matSpec.metalness;
          mat.clearcoat = matSpec.clearcoat;
          const tex = this.getTexture(matSpec.textureType);
          mat.bumpMap = tex;
          mat.bumpScale = 0.004;
        } else {
          mat.color.copy(originalColor);
          mat.roughness = originalRoughness;
          mat.metalness = originalMetalness;
          mat.clearcoat = 0.1;
          mat.bumpMap = null;
        }
        mat.needsUpdate = true;
      } else if (zone === 'stitching') {
        if (stitchingColor) {
          const stHex =
            stitchingColor.id === 'st_matching' ? colorHex : stitchingColor.hex;
          mat.color.set(stHex);
          mat.roughness = 0.65;
          mat.metalness = 0.0;
          mat.needsUpdate = true;
        }
      } else if (zone === 'trim') {
        if (interiorTrim) {
          mat.color.set(interiorTrim.hex);
          mat.roughness = interiorTrim.roughness;
          mat.metalness = interiorTrim.metalness;
          mat.clearcoat = interiorTrim.clearcoat;
          const tex = this.getTexture(interiorTrim.textureType);
          mat.bumpMap = tex;
          mat.bumpScale = interiorTrim.textureType === 'carbon' ? 0.008 : 0.004;
          mat.needsUpdate = true;
        }
      }
    });
  }

  dispose() {
    this.entries.forEach((e) => e.mat.dispose());
    this.entries = [];
    Object.values(this.textures).forEach((t) => t.dispose());
    this.textures = {};
  }
}
