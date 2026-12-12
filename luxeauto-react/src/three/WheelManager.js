import * as THREE from 'three';

function isBrakePart(mat, child) {
  const mName = ((mat && mat.name) || '').toLowerCase();
  const cName = ((child && child.name) || '').toLowerCase();
  return (
    mName.includes('caliper') ||
    cName.includes('caliper') ||
    mName.includes('calliper') ||
    cName.includes('calliper') ||
    mName.includes('brake') ||
    cName.includes('brake') ||
    mName.includes('rotor') ||
    cName.includes('rotor') ||
    mName.includes('disc') ||
    cName.includes('disc') ||
    mName.includes('disk') ||
    cName.includes('disk') ||
    mName.includes('brembo') ||
    cName.includes('brembo')
  );
}

function isBadgeOrCenterCap(mat, child) {
  const mName = ((mat && mat.name) || '').toLowerCase();
  const cName = ((child && child.name) || '').toLowerCase();
  return (
    mName.includes('badge') ||
    cName.includes('badge') ||
    mName.includes('emblem') ||
    cName.includes('emblem') ||
    mName.includes('logo') ||
    cName.includes('logo') ||
    mName.includes('shield') ||
    cName.includes('shield') ||
    mName.includes('centercap') ||
    cName.includes('centercap') ||
    mName.includes('hubcap') ||
    cName.includes('hubcap') ||
    mName.includes('plate') ||
    cName.includes('plate')
  );
}

/**
 * Generates a 3D alloy wheel assembly oriented with its axle along the X-axis
 * and outer face pointing toward `outwardSign` (-1 for left, +1 for right).
 */
function buildProceduralWheelGroup(
  designId,
  rimRadius,
  rimWidth,
  outwardSign,
  faceMat,
  barrelMat
) {
  const group = new THREE.Group();
  const r = Math.max(0.16, Math.min(rimRadius, 0.34));
  const w = Math.max(0.16, Math.min(rimWidth, r * 0.95));
  const faceX = outwardSign * (w * 0.42);
  const innerX = -outwardSign * (w * 0.42);

  // Outer stepped barrel (Cylinder rotated so axis is X)
  const outerBarrelGeo = new THREE.CylinderGeometry(r, r * 0.98, w, 40, 1, true);
  outerBarrelGeo.rotateZ(Math.PI / 2);
  const outerBarrel = new THREE.Mesh(outerBarrelGeo, barrelMat);
  group.add(outerBarrel);

  // Outer lip ring
  const lipGeo = new THREE.TorusGeometry(r * 0.985, r * 0.032, 12, 48);
  lipGeo.rotateY(Math.PI / 2);
  const lipMesh = new THREE.Mesh(lipGeo, faceMat);
  lipMesh.position.x = faceX;
  group.add(lipMesh);

  // Inner lip ring
  const innerLipGeo = new THREE.TorusGeometry(r * 0.96, r * 0.025, 10, 40);
  innerLipGeo.rotateY(Math.PI / 2);
  const innerLip = new THREE.Mesh(innerLipGeo, barrelMat);
  innerLip.position.x = innerX;
  group.add(innerLip);

  // Center hub
  const hubRadius = r * 0.24;
  const hubGeo = new THREE.CylinderGeometry(hubRadius, hubRadius * 1.08, w * 0.36, 24);
  hubGeo.rotateZ(Math.PI / 2);
  const hubMesh = new THREE.Mesh(hubGeo, faceMat);
  hubMesh.position.x = faceX * 0.65;
  group.add(hubMesh);

  // Center cap emblem ring
  const capGeo = new THREE.CylinderGeometry(hubRadius * 0.55, hubRadius * 0.55, w * 0.4, 20);
  capGeo.rotateZ(Math.PI / 2);
  const capMesh = new THREE.Mesh(capGeo, barrelMat);
  capMesh.position.x = faceX * 0.72;
  group.add(capMesh);

  // 5 Lug bolts
  const lugGeo = new THREE.CylinderGeometry(r * 0.022, r * 0.022, w * 0.14, 10);
  lugGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, faceMat);
    lug.position.set(
      faceX * 0.8,
      Math.cos(a) * hubRadius * 0.76,
      Math.sin(a) * hubRadius * 0.76
    );
    group.add(lug);
  }

  const addSpoke = (
    angle,
    innerR,
    outerR,
    width,
    thickness,
    tiltX = 0,
    offsetAlongAxis = 0
  ) => {
    const len = outerR - innerR;
    const midR = (innerR + outerR) / 2;
    const spokeGeo = new THREE.BoxGeometry(thickness, len, width);
    const spoke = new THREE.Mesh(spokeGeo, faceMat);
    spoke.position.set(
      faceX * (0.76 + offsetAlongAxis),
      Math.cos(angle) * midR,
      Math.sin(angle) * midR
    );
    spoke.rotation.x = angle;
    if (tiltX !== 0) {
      spoke.rotation.z = outwardSign * tiltX;
    }
    group.add(spoke);
  };

  const spokeOuter = r * 0.96;
  const spokeInner = hubRadius * 0.85;

  switch (designId) {
    case 'multi_spoke': {
      const count = 15;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        addSpoke(a, spokeInner, spokeOuter, r * 0.045, w * 0.14, 0.06);
      }
      break;
    }
    case 'twin_spoke': {
      const pairs = 5;
      for (let i = 0; i < pairs; i++) {
        const base = (i / pairs) * Math.PI * 2;
        addSpoke(base - 0.11, spokeInner, spokeOuter, r * 0.068, w * 0.16, 0.08);
        addSpoke(base + 0.11, spokeInner, spokeOuter, r * 0.068, w * 0.16, 0.08);
      }
      break;
    }
    case 'five_spoke': {
      const count = 5;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        addSpoke(a, spokeInner, spokeOuter, r * 0.15, w * 0.18, 0.09);
      }
      break;
    }
    case 'y_spoke': {
      const arms = 5;
      for (let i = 0; i < arms; i++) {
        const base = (i / arms) * Math.PI * 2;
        const splitR = r * 0.52;
        addSpoke(base, spokeInner, splitR, r * 0.09, w * 0.16, 0.05);
        addSpoke(base - 0.18, splitR * 0.92, spokeOuter, r * 0.058, w * 0.14, 0.08);
        addSpoke(base + 0.18, splitR * 0.92, spokeOuter, r * 0.058, w * 0.14, 0.08);
      }
      break;
    }
    case 'forged_perf': {
      const count = 7;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        addSpoke(a, spokeInner, spokeOuter, r * 0.095, w * 0.17, 0.1);
      }
      const ringGeo = new THREE.TorusGeometry(r * 0.56, r * 0.024, 8, 36);
      ringGeo.rotateY(Math.PI / 2);
      const ring = new THREE.Mesh(ringGeo, faceMat);
      ring.position.x = faceX * 0.78;
      group.add(ring);
      break;
    }
    case 'aero_wheels': {
      const discGeo = new THREE.CylinderGeometry(r * 0.78, r * 0.82, w * 0.08, 36);
      discGeo.rotateZ(Math.PI / 2);
      const disc = new THREE.Mesh(discGeo, barrelMat);
      disc.position.x = faceX * 0.68;
      group.add(disc);

      const blades = 10;
      for (let i = 0; i < blades; i++) {
        const a = (i / blades) * Math.PI * 2;
        addSpoke(a, r * 0.34, spokeOuter, r * 0.11, w * 0.1, 0.14, 0.08);
      }
      break;
    }
    case 'black_edition': {
      const pairs = 6;
      for (let i = 0; i < pairs; i++) {
        const base = (i / pairs) * Math.PI * 2;
        addSpoke(base - 0.09, spokeInner, spokeOuter, r * 0.062, w * 0.16, 0.16);
        addSpoke(base + 0.09, spokeInner, spokeOuter, r * 0.062, w * 0.16, 0.16);
      }
      break;
    }
    default:
      break;
  }

  return group;
}

export class WheelManager {
  constructor() {
    this.carModel = null;
    this.tireRubberMat = new THREE.MeshStandardMaterial({
      name: 'car_tire_black_rubber',
      color: new THREE.Color(0x121212),
      roughness: 0.86,
      metalness: 0.02,
    });
    this.faceMat = new THREE.MeshPhysicalMaterial({
      name: 'wheel_face_material',
      color: new THREE.Color('#cfd4da'),
      metalness: 0.9,
      roughness: 0.18,
      clearcoat: 0.6,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.25,
    });
    this.barrelMat = new THREE.MeshPhysicalMaterial({
      name: 'wheel_barrel_material',
      color: new THREE.Color('#cfd4da'),
      metalness: 0.86,
      roughness: 0.24,
      clearcoat: 0.5,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.1,
    });
    this.stockRimMeshes = [];
    this.wheelHubs = [];
    this.customWheelGroups = [];
    this.currentDesign = 'sport_alloy';
  }

  registerModel(carModel) {
    this.carModel = carModel;
    this.stockRimMeshes = [];
    this.wheelHubs = [];
    this.clearCustomWheels();

    const carBox = new THREE.Box3().setFromObject(carModel);
    const carCenter = carBox.getCenter(new THREE.Vector3());

    // Quadrant bounding boxes computed per-vertex so merged multi-wheel meshes still resolve to 4 hubs!
    const quadBoxes = {
      LF: new THREE.Box3(),
      RF: new THREE.Box3(),
      LR: new THREE.Box3(),
      RR: new THREE.Box3(),
    };
    const rimQuadBoxes = {
      LF: new THREE.Box3(),
      RF: new THREE.Box3(),
      LR: new THREE.Box3(),
      RR: new THREE.Box3(),
    };

    const tempV = new THREE.Vector3();

    carModel.traverse((child) => {
      if (!child.isMesh || !child.geometry) return;
      const mat = Array.isArray(child.material)
        ? child.material[0]
        : child.material;
      if (mat && mat.userData && mat.userData.isExteriorPaint) return;

      const mName = ((mat && mat.name) || '').toLowerCase();
      const cName = (child.name || '').toLowerCase();

      const exclWords = [
        'glass',
        'window',
        'interior',
        'int_',
        'light',
        'lamp',
        'mirror',
        'grill',
        'grille',
        'grid',
        'body',
        'hood',
        'door',
        'bumper',
        'fender',
      ];
      if (exclWords.some((w) => cName.includes(w) || mName.includes(w))) {
        return;
      }

      const wheelWords = [
        'wheel',
        'rim',
        'tire',
        'tyre',
        'rubber',
        'tread',
        'spoke',
        'alloy',
        'caliper',
        'calliper',
      ];
      if (!wheelWords.some((w) => cName.includes(w) || mName.includes(w))) {
        return;
      }

      if (isBrakePart(mat, child)) {
        child.userData.isCarBrake = true;
        return;
      }
      if (isBadgeOrCenterCap(mat, child)) {
        child.userData.isCarBadge = true;
        return;
      }

      const isTire =
        cName.includes('tire') ||
        mName.includes('tire') ||
        cName.includes('tyre') ||
        mName.includes('tyre') ||
        cName.includes('rubber') ||
        mName.includes('rubber') ||
        cName.includes('tread') ||
        mName.includes('tread') ||
        cName.includes('sidewall') ||
        mName.includes('sidewall');

      if (isTire) {
        child.userData.isCarTire = true;
        child.material = this.tireRubberMat;
      } else {
        child.userData.isCarRim = true;
        child.material = this.faceMat;
        this.stockRimMeshes.push(child);
      }

      // Sample vertices in world space into LF/RF/LR/RR quadrants
      const posAttr = child.geometry.attributes.position;
      if (posAttr) {
        const count = posAttr.count;
        const step = Math.max(1, Math.floor(count / 120));
        for (let i = 0; i < count; i += step) {
          tempV.fromBufferAttribute(posAttr, i);
          tempV.applyMatrix4(child.matrixWorld);
          const side = tempV.x < carCenter.x ? 'L' : 'R';
          const frontRear = tempV.z < carCenter.z ? 'F' : 'R';
          const key = side + frontRear;
          quadBoxes[key].expandByPoint(tempV);
          if (!isTire) {
            rimQuadBoxes[key].expandByPoint(tempV);
          }
        }
      }
    });

    Object.entries(quadBoxes).forEach(([key, box]) => {
      if (box.isEmpty()) return;
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const tireRadius = Math.max(size.y, size.z) / 2;

      const rimBox = rimQuadBoxes[key];
      let rimRadius = tireRadius * 0.72;
      let rimWidth = size.x * 0.78;
      if (!rimBox.isEmpty()) {
        const rSize = rimBox.getSize(new THREE.Vector3());
        const rCenter = rimBox.getCenter(new THREE.Vector3());
        center.copy(rCenter);
        rimRadius = Math.max(rSize.y, rSize.z) / 2;
        rimWidth = rSize.x * 0.92;
      }

      this.wheelHubs.push({
        key,
        center,
        rimRadius: Math.max(0.18, Math.min(rimRadius, 0.34)),
        rimWidth: Math.max(0.18, Math.min(rimWidth, 0.32)),
        outwardSign: key.startsWith('L') ? -1 : 1,
      });
    });
  }

  applyFinish(finishPreset) {
    if (!finishPreset) return;
    this.faceMat.color.set(finishPreset.hex);
    this.faceMat.metalness = finishPreset.metalness ?? 0.88;
    this.faceMat.roughness = finishPreset.roughness ?? 0.2;
    this.faceMat.clearcoat = finishPreset.clearcoat ?? 0.6;
    this.faceMat.clearcoatRoughness = 0.08;
    this.faceMat.envMapIntensity = 1.25;
    this.faceMat.needsUpdate = true;

    if (finishPreset.twoTone) {
      this.barrelMat.color.set('#1a1c20');
      this.barrelMat.metalness = 0.7;
      this.barrelMat.roughness = 0.22;
      this.barrelMat.clearcoat = 0.85;
    } else {
      this.barrelMat.color.set(finishPreset.hex);
      this.barrelMat.metalness = Math.max(
        0.2,
        (finishPreset.metalness ?? 0.88) - 0.06
      );
      this.barrelMat.roughness = Math.min(
        0.85,
        (finishPreset.roughness ?? 0.2) + 0.06
      );
      this.barrelMat.clearcoat = finishPreset.clearcoat ?? 0.5;
    }
    this.barrelMat.needsUpdate = true;
  }

  clearCustomWheels() {
    this.customWheelGroups.forEach((grp) => {
      if (grp.parent) grp.parent.remove(grp);
      grp.traverse((obj) => {
        if (obj.isMesh && obj.geometry) {
          obj.geometry.dispose();
        }
      });
    });
    this.customWheelGroups = [];
  }

  setDesign(designId) {
    this.currentDesign = designId || 'sport_alloy';
    if (!this.carModel) return;

    this.clearCustomWheels();

    if (this.currentDesign === 'sport_alloy') {
      this.stockRimMeshes.forEach((m) => {
        m.visible = true;
        m.material = this.faceMat;
      });
      return;
    }

    // Hide stock rim geometry (keep tires, brakes, calipers, badges visible)
    this.stockRimMeshes.forEach((m) => {
      m.visible = false;
    });

    this.wheelHubs.forEach((hub) => {
      const grp = buildProceduralWheelGroup(
        this.currentDesign,
        hub.rimRadius,
        hub.rimWidth,
        hub.outwardSign,
        this.faceMat,
        this.barrelMat
      );
      grp.position.copy(hub.center);
      if (this.carModel.parent) {
        this.carModel.parent.add(grp);
      } else {
        this.carModel.add(grp);
      }
      this.customWheelGroups.push(grp);
    });
  }

  dispose() {
    this.clearCustomWheels();
    this.tireRubberMat.dispose();
    this.faceMat.dispose();
    this.barrelMat.dispose();
  }
}
