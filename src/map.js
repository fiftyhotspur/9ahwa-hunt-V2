import * as THREE from 'three';
import { createPropMesh, PROP_DEFS } from './props.js';

export const MAPS = [
  { id: 'street', name: 'La Rue du Café' },
  { id: 'karantika', name: 'Karantika Shop' },
];

function makeZelligeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#efe4cf';
  ctx.fillRect(0, 0, 256, 256);

  const colors = ['#1e4fa8', '#239c80', '#c85a32', '#e4a83b'];
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const cx = x * 64 + 32;
      const cy = y * 64 + 32;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = colors[(x + y) % colors.length];
      ctx.fillRect(-16, -16, 32, 32);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#fbf5e8';
      ctx.fillRect(-10, -10, 20, 20);
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCobbleTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#cbb796';
  ctx.fillRect(0, 0, 256, 256);
  const stones = ['#dbc8a8', '#cfb996', '#e2d2b7', '#c4ae8a'];
  for (let r = 0; r < 8; r++) {
    const offset = (r % 2) * 16;
    for (let col = -1; col < 9; col++) {
      ctx.fillStyle = stones[(r * 7 + col * 3 + 16) % stones.length];
      ctx.beginPath();
      ctx.roundRect(col * 32 + offset + 2, r * 32 + 2, 28, 28, 5);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCheckerTexture(a = '#f5ead6', b = '#d2b48c', repeat = 10) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = a;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = b;
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillRect(64, 64, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAwningTexture(stripeA = '#1e4fa8', stripeB = '#fbf5e8') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
    ctx.fillRect(i * 16, 0, 16, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSignTexture(text, bg = '#c83e26', fg = '#ffe484', sub = 'HARISSA • CUMIN • PAIN') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 144);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 124);
  ctx.fillStyle = fg;
  ctx.font = '800 66px "Fredoka", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 60);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(sub, 256, 110);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildMap(scene, mapId = 'street') {
  if (mapId === 'karantika') {
    return buildKarantikaShopMap(scene);
  }
  return buildAlgerianStreetMap(scene);
}

function placeProps(group, worldProps, placements) {
  placements.forEach(([type, x, yOrZ, zOrRot, rotOrColor, maybeColor], idx) => {
    // Support both [type, x, z, rotY, color] (y=0) and [type, x, y, z, rotY, color]
    let y = 0;
    let z = yOrZ;
    let rotY = zOrRot ?? 0;
    let color = rotOrColor ?? null;
    if (placements._withY) {
      y = yOrZ;
      z = zOrRot;
      rotY = rotOrColor ?? 0;
      color = maybeColor ?? null;
    }

    const def = PROP_DEFS[type];
    const mesh = createPropMesh(type, color);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    mesh.userData = {
      isWorldProp: true,
      propId: idx,
      propType: type,
      propLabel: def.label,
      variantColor: color,
    };
    mesh.traverse((child) => {
      if (child.isMesh) {
        child.userData.worldPropRef = mesh;
      }
    });
    group.add(mesh);
    worldProps.push(mesh);
  });
}

function buildKarantikaShopMap(scene) {
  const group = new THREE.Group();
  const colliders = [];
  const worldProps = [];

  const addBox = (w, h, d, x, y, z, color, collide = true, roughness = 0.84) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.05 })
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    if (collide) {
      colliders.push({
        minX: x - w / 2,
        maxX: x + w / 2,
        minZ: z - d / 2,
        maxZ: z + d / 2,
        maxY: y + h / 2,
      });
    }
    return mesh;
  };

  // Checkered shop floor & warm sidewalk outside
  const shopFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.MeshStandardMaterial({
      map: makeCheckerTexture('#f8eed8', '#cfa87a', 14),
      roughness: 0.68,
    })
  );
  shopFloor.rotation.x = -Math.PI / 2;
  shopFloor.receiveShadow = true;
  group.add(shopFloor);

  // Outer perimeter sunlit walls (cozy neighborhood street courtyard)
  const wallH = 6.8;
  addBox(36, wallH, 1.2, 0, wallH / 2, -17.4, 0xf6ead4);
  addBox(36, wallH, 1.2, 0, wallH / 2, 17.4, 0xeedcc0);
  addBox(1.2, wallH, 36, -17.4, wallH / 2, 0, 0xf2e4cc);
  addBox(1.2, wallH, 36, 17.4, wallH / 2, 0, 0xefd8b8);

  // Red & white tiled lower wainscoting on north back wall
  addBox(34.6, 2.2, 0.16, 0, 1.1, -16.7, 0xc84b31, false, 0.55);

  // Big glowing "KARANTIKA" sign behind the main counter!
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(11.5, 3.2),
    new THREE.MeshStandardMaterial({
      map: makeSignTexture('KARANTIKA', '#b83222', '#ffe074', 'CHAUDE • HARISSA • CUMIN • PAIN'),
      emissive: 0x3b1208,
      emissiveIntensity: 0.6,
      roughness: 0.4,
    })
  );
  signMesh.position.set(0, 4.9, -16.68);
  group.add(signMesh);

  // Main Karantika Serving Counter (North)
  addBox(14.5, 1.02, 2.2, 0, 0.51, -10.8, 0xe8d9be, true, 0.52);
  addBox(14.7, 0.1, 2.4, 0, 1.05, -10.8, 0xd1d7de, false, 0.25); // stainless top
  // Front red stripe
  addBox(14.54, 0.28, 0.08, 0, 0.72, -9.68, 0xc83e26, false, 0.5);

  // Big Karantika Baking Oven behind the counter
  addBox(4.8, 2.8, 2.2, -2.5, 1.4, -15.4, 0x3a3f46, true, 0.42);
  addBox(3.8, 0.6, 0.14, -2.5, 1.75, -14.28, 0xff9b36, false, 0.2); // oven glow window
  addBox(3.8, 0.6, 0.14, -2.5, 0.9, -14.28, 0xff8224, false, 0.2);

  // Cold Soda Fridge (East behind counter)
  addBox(2.4, 3.2, 1.5, 5.2, 1.6, -15.6, 0xdde5ed, true, 0.35);
  addBox(1.9, 2.4, 0.12, 5.2, 1.65, -14.8, 0x7fd4e6, false, 0.18);

  // Striped red/cream awning over the storefront counter
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.14, 3.2),
    new THREE.MeshStandardMaterial({
      map: makeAwningTexture('#c83e26', '#fbf5e8'),
      roughness: 0.75,
    })
  );
  awning.position.set(0, 3.55, -10.2);
  awning.rotation.x = 0.22;
  awning.castShadow = true;
  group.add(awning);

  // Storage & Side Dining Divider Walls (great hide-and-seek lanes!)
  addBox(1.2, 3.6, 8.5, -10.2, 1.8, -5.2, 0xf2e2c4);
  addBox(1.2, 3.6, 7.5, 10.2, 1.8, 3.2, 0xe8b878);
  addBox(5.5, 3.0, 1.2, -5.8, 1.5, 8.8, 0xe6d4b5);
  addBox(5.5, 3.0, 1.2, 5.8, 1.5, 8.8, 0xe6d4b5);

  // Cozy Karantika dining tables (low pillars with tabletops)
  const addDiningTable = (x, z) => {
    addBox(1.6, 0.08, 1.6, x, 0.76, z, 0xfaf2e2, true, 0.45);
    addBox(0.22, 0.72, 0.22, x, 0.36, z, 0x3b332d, false, 0.5);
  };
  addDiningTable(-5.2, -3.5);
  addDiningTable(0, -1.8);
  addDiningTable(5.2, -3.5);
  addDiningTable(-5.2, 3.4);
  addDiningTable(5.2, 3.4);
  addDiningTable(0, 12.2);

  // Hanging warm pendant lamps
  const bulbGeo = new THREE.SphereGeometry(0.22, 10, 10);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a0,
    emissive: 0xffab33,
    emissiveIntensity: 0.95,
  });
  const cordMat = new THREE.LineBasicMaterial({ color: 0x2c241e });
  [
    [-5.2, -3.5],
    [0, -1.8],
    [5.2, -3.5],
    [-4.5, -10.4],
    [0, -10.4],
    [4.5, -10.4],
    [0, 5.5],
  ].forEach(([lx, lz]) => {
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(lx, 6.8, lz),
        new THREE.Vector3(lx, 4.4, lz),
      ]),
      cordMat
    );
    group.add(line);
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(lx, 4.35, lz);
    group.add(bulb);
  });

  // Props scattered across the Karantika Shop (floor + tabletops/counter!)
  const placements = [
    // Countertop trays & condiments
    ['karantika_tray', -4.2, 1.1, -10.8, 0.1],
    ['karantika_tray', -1.8, 1.1, -10.8, 0.5],
    ['karantika_tray', 0.8, 1.1, -10.8, -0.2],
    ['karantika_tray', 3.4, 1.1, -10.8, 0.4],
    ['condiment_set', -3.0, 1.1, -10.2, 0.2],
    ['condiment_set', 2.2, 1.1, -10.2, -0.3],
    ['baguette_basket', 5.6, 1.1, -10.6, 0.2],

    // Floor karantika props & kitchen storage
    ['karantika_tray', -8.8, 0, -13.5, 0.4],
    ['gas_cylinder', -14.2, 0, -13.2, 0, 0x1e5cb3],
    ['gas_cylinder', -13.4, 0, -13.2, 0, 0xc83e26],
    ['gas_cylinder', -12.6, 0, -13.2, 0, 0x1e5cb3],
    ['gas_cylinder', 13.8, 0, -12.8, 0, 0x1e5cb3],
    ['gas_cylinder', 14.5, 0, -12.0, 0, 0x239c80],
    ['soda_crate', -13.8, 0, -8.2, 0.1, 0xd83a2e],
    ['soda_crate', -13.8, 0, -7.2, -0.1, 0x1e56a8],
    ['soda_crate', 13.6, 0, -6.5, 0.3, 0x239c80],
    ['soda_crate', 13.6, 0, -5.5, 0, 0xd83a2e],
    ['soda_crate', 13.6, 0, 6.2, 0.2, 0x1e56a8],
    ['soda_crate', -12.5, 0, 10.6, -0.2, 0xd83a2e],
    ['baguette_basket', -7.8, 0, -9.2, 0.2],
    ['baguette_basket', 8.0, 0, -9.4, -0.3],
    ['baguette_basket', -2.4, 0, -8.2, 0.5],
    ['baguette_basket', 11.8, 0, 1.8, 0.4],
    ['condiment_set', -5.2, 0.8, -3.5, 0.1],
    ['condiment_set', 0, 0.8, -1.8, 0.4],
    ['condiment_set', 5.2, 0.8, -3.5, -0.2],
    ['condiment_set', -5.2, 0.8, 3.4, 0.2],
    ['condiment_set', 5.2, 0.8, 3.4, 0.3],
    ['condiment_set', 0, 0.8, 12.2, 0],

    // Dining stools & chairs
    ['cafe_stool', -6.5, 0, -3.5, 0.2, 0xc83e26],
    ['cafe_stool', -3.9, 0, -3.5, -0.4, 0x1e4fa8],
    ['cafe_stool', 3.9, 0, -3.5, 0.3, 0x239c80],
    ['cafe_stool', 6.5, 0, -3.5, 0.1, 0xc83e26],
    ['cafe_stool', -1.3, 0, -1.8, 0.2, 0xe0a526],
    ['cafe_stool', 1.3, 0, -1.8, -0.2, 0x1e4fa8],
    ['cafe_chair', -5.2, 0, 2.0, 0.2, 0x1e56a8],
    ['cafe_chair', -5.2, 0, 4.8, Math.PI, 0xc83e26],
    ['cafe_chair', 5.2, 0, 2.0, -0.1, 0x239c80],
    ['cafe_chair', 5.2, 0, 4.8, Math.PI, 0x1e56a8],
    ['cafe_chair', -1.3, 0, 12.2, Math.PI / 2, 0xc83e26],
    ['cafe_chair', 1.3, 0, 12.2, -Math.PI / 2, 0x239c80],

    // Classic Algerian extra cover
    ['vintage_scooter', -12.6, 0, 13.8, 1.3, 0xc83e26],
    ['vintage_scooter', 12.6, 0, 13.5, -1.4, 0x1e4fa8],
    ['olive_plant', -9.2, 0, 8.8, 0.4],
    ['olive_plant', 9.2, 0, 8.8, 0.9],
    ['terracotta_pot', -2.6, 0, 8.8, 0, 0xc8643c],
    ['terracotta_pot', 2.6, 0, 8.8, 0, 0xc8643c],
    ['wooden_barrel', -14.2, 0, 2.2, 0],
    ['wooden_barrel', -14.2, 0, 3.2, 0.4],
    ['orange_crate', 12.8, 0, -1.5, 0.2],
    ['spice_sack', -12.4, 0, -1.8, 0.1, 0xd89b1c],
    ['spice_sack', -12.4, 0, -0.7, -0.2, 0xc83e26],
    ['spice_sack', 12.4, 0, 9.8, 0.3, 0xd87c24],
    ['brass_lantern', -8.8, 0, -4.6, 0],
    ['brass_lantern', 8.8, 0, -4.6, 0],
    ['karantika_tray', 2.0, 0, 4.2, 0.6],
    ['karantika_tray', -8.5, 0, 1.6, 0.2],
    ['floor_cushion', -11.5, 0, 5.8, 0.1, 0xb83c32],
    ['floor_cushion', 11.4, 0, -9.2, 0.3, 0x1e4fa8],
  ];
  placements._withY = true;
  placeProps(group, worldProps, placements);

  scene.add(group);

  const propSpawns = [
    new THREE.Vector3(-6, 0, 5.5),
    new THREE.Vector3(6, 0, 5.5),
    new THREE.Vector3(-12.5, 0, 5),
    new THREE.Vector3(12.5, 0, -3),
    new THREE.Vector3(0, 0, 2.8),
  ];

  const hunterSpawn = new THREE.Vector3(0, 0, 13.8);

  return {
    group,
    colliders,
    worldProps,
    propSpawns,
    hunterSpawn,
    bounds: 15.8,
  };
}

function buildAlgerianStreetMap(scene) {
  const group = new THREE.Group();
  const colliders = [];
  const worldProps = [];

  const addBox = (w, h, d, x, y, z, color, collide = true, roughness = 0.86) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.04 })
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    if (collide) {
      colliders.push({
        minX: x - w / 2,
        maxX: x + w / 2,
        minZ: z - d / 2,
        maxZ: z + d / 2,
        maxY: y + h / 2,
      });
    }
    return mesh;
  };

  // Warm sunlit ground
  const cobbleTex = makeCobbleTexture();
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(66, 66),
    new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.94 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Zellige center plaza
  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(7.6, 32),
    new THREE.MeshStandardMaterial({
      map: makeZelligeTexture(),
      roughness: 0.75,
    })
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = 0.015;
  plaza.receiveShadow = true;
  group.add(plaza);

  // Central Mediterranean Fountain
  const fountainGroup = new THREE.Group();
  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 2.25, 0.78, 8),
    new THREE.MeshStandardMaterial({ color: 0x1e55a8, roughness: 0.45 })
  );
  basin.position.y = 0.39;
  basin.castShadow = true;
  basin.receiveShadow = true;
  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(1.9, 1.9, 0.08, 16),
    new THREE.MeshStandardMaterial({
      color: 0x3ec4b6,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.85,
    })
  );
  water.position.y = 0.72;
  const centerPillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.42, 1.5, 10),
    new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.75 })
  );
  centerPillar.position.y = 1.05;
  centerPillar.castShadow = true;
  const topBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.25, 0.28, 12),
    new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.65 })
  );
  topBowl.position.y = 1.75;
  fountainGroup.add(basin, water, centerPillar, topBowl);
  group.add(fountainGroup);
  colliders.push({
    minX: -2.15,
    maxX: 2.15,
    minZ: -2.15,
    maxZ: 2.15,
    maxY: 1.9,
  });

  // Perimeter sunlit Mediterranean walls
  const wallH = 7.2;
  addBox(48, wallH, 1.4, 0, wallH / 2, -23, 0xf2e4cc);
  addBox(48, wallH, 1.4, 0, wallH / 2, 23, 0xe8d5b8);
  addBox(1.4, wallH, 48, -23, wallH / 2, 0, 0xeddcc0);
  addBox(1.4, wallH, 48, 23, wallH / 2, 0, 0xf0e0c6);

  const buildFacade = (x, z, w, h, d, wallColor, doorColor = 0x1e4fa8, awningColor = null) => {
    addBox(w, h, d, x, h / 2, z, wallColor, true, 0.88);
    addBox(w + 0.35, 0.42, d + 0.35, x, h + 0.21, z, 0xc35d35, false, 0.82);

    const faceZ = z < 0 ? z + d / 2 + 0.04 : z - d / 2 - 0.04;
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 2.55, 0.14),
      new THREE.MeshStandardMaterial({ color: doorColor, roughness: 0.62 })
    );
    door.position.set(x, 1.28, faceZ);
    group.add(door);

    const win = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 1.35, 0.14),
      new THREE.MeshStandardMaterial({ color: doorColor, roughness: 0.6 })
    );
    win.position.set(x, Math.min(h - 1.5, 4.7), faceZ);
    group.add(win);

    if (awningColor) {
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(w - 0.6, 5.4), 0.12, 2.3),
        new THREE.MeshStandardMaterial({
          map: makeAwningTexture(awningColor, '#fbf5e8'),
          roughness: 0.8,
        })
      );
      awning.position.set(x, 3.05, z < 0 ? z + d / 2 + 1.05 : z - d / 2 - 1.05);
      awning.rotation.x = z < 0 ? 0.22 : -0.22;
      awning.castShadow = true;
      group.add(awning);
    }
  };

  buildFacade(-11.5, -18.5, 9.5, 6.8, 7.2, 0xf6ebd6, 0x1e4fa8, '#1e4fa8');
  buildFacade(10.5, -18.5, 10.0, 7.6, 7.2, 0xe8b878, 0x227f75, '#c85a32');
  buildFacade(-12, 18.5, 9.0, 7.2, 7.0, 0xefd7b6, 0x1c519f, '#239c80');
  buildFacade(11.5, 18.5, 9.2, 6.4, 7.0, 0xf7eee0, 0xc85a32, '#1e4fa8');

  addBox(4.8, 5.8, 4.2, -16.5, 2.9, -4.5, 0xe5b980);
  addBox(5.1, 0.4, 4.5, -16.5, 6.0, -4.5, 0xc35d35, false);
  addBox(4.4, 6.2, 4.8, -16.5, 3.1, 6.5, 0xf5ebd8);
  addBox(4.7, 0.4, 5.1, -16.5, 6.4, 6.5, 0xc35d35, false);
  addBox(4.6, 6.0, 4.6, 16.5, 3.0, -5.2, 0xf2e4cc);
  addBox(4.9, 0.4, 4.9, 16.5, 6.2, -5.2, 0xc35d35, false);
  addBox(4.6, 5.5, 4.2, 16.5, 2.75, 5.8, 0xe2ae72);
  addBox(4.9, 0.4, 4.5, 16.5, 5.7, 5.8, 0xc35d35, false);

  const addStall = (x, z, rotY, colorHex) => {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.96, 1.3),
      new THREE.MeshStandardMaterial({ color: 0x9b6b3e, roughness: 0.85 })
    );
    counter.position.y = 0.48;
    counter.castShadow = true;
    counter.receiveShadow = true;
    sg.add(counter);

    const poleGeo = new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x6b4728 });
    [
      [-1.48, -0.52],
      [1.48, -0.52],
      [-1.48, 0.52],
      [1.48, 0.52],
    ].forEach(([px, pz]) => {
      const p = new THREE.Mesh(poleGeo, poleMat);
      p.position.set(px, 1.3, pz);
      sg.add(p);
    });

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(3.5, 0.14, 1.8),
      new THREE.MeshStandardMaterial({
        map: makeAwningTexture(colorHex, '#fbf5e8'),
        roughness: 0.8,
      })
    );
    roof.position.y = 2.62;
    roof.rotation.x = 0.14;
    roof.castShadow = true;
    sg.add(roof);
    group.add(sg);

    const halfW = Math.abs(Math.cos(rotY)) > 0.5 ? 1.65 : 0.72;
    const halfD = Math.abs(Math.cos(rotY)) > 0.5 ? 0.72 : 1.65;
    colliders.push({
      minX: x - halfW,
      maxX: x + halfW,
      minZ: z - halfD,
      maxZ: z + halfD,
      maxY: 0.96,
    });
  };

  addStall(-9.2, -2.0, Math.PI / 2, '#c85a32');
  addStall(9.4, 2.5, -Math.PI / 2, '#239c80');
  addStall(0, 14.5, 0, '#1e4fa8');

  const addTree = (x, z, scale = 1) => {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    tg.scale.setScalar(scale);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.28, 3.8, 8),
      new THREE.MeshStandardMaterial({ color: 0x7b5b3c, roughness: 0.92 })
    );
    trunk.position.y = 1.9;
    trunk.castShadow = true;
    tg.add(trunk);

    const crownColors = [0x4c8248, 0x5c9655, 0x3d6e3a];
    [
      [0, 4.1, 0, 1.35],
      [0.8, 3.8, 0.5, 0.95],
      [-0.75, 3.9, -0.45, 1.0],
    ].forEach(([cx, cy, cz, r], i) => {
      const c = new THREE.Mesh(
        new THREE.DodecahedronGeometry(r, 1),
        new THREE.MeshStandardMaterial({ color: crownColors[i], roughness: 0.85 })
      );
      c.position.set(cx, cy, cz);
      c.castShadow = true;
      tg.add(c);
    });
    group.add(tg);
    colliders.push({
      minX: x - 0.35 * scale,
      maxX: x + 0.35 * scale,
      minZ: z - 0.35 * scale,
      maxZ: z + 0.35 * scale,
      maxY: 4.5 * scale,
    });
  };

  addTree(-11.5, -10.2, 1.05);
  addTree(11.5, -10.2, 0.95);
  addTree(-11.2, 11.2, 0.92);
  addTree(11.8, 10.8, 1.1);

  const wireMat = new THREE.LineBasicMaterial({ color: 0x3a2e25 });
  const lanternGeo = new THREE.SphereGeometry(0.16, 8, 8);
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xffdf99,
    emissive: 0xffa838,
    emissiveIntensity: 0.95,
  });
  [-8, 0, 8].forEach((z) => {
    const pts = [];
    for (let i = -8; i <= 8; i++) {
      const x = (i / 8) * 14.5;
      const sag = Math.cos((i / 8) * (Math.PI / 2)) * 1.15;
      pts.push(new THREE.Vector3(x, 6.2 - sag, z));
    }
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      wireMat
    );
    group.add(line);
    for (let i = -6; i <= 6; i += 2) {
      const p = pts[i + 8];
      const bulb = new THREE.Mesh(lanternGeo, lanternMat);
      bulb.position.copy(p);
      group.add(bulb);
    }
  });

  const propPlacements = [
    ['mint_tea_table', -9.2, -12.6, 0.1, 0xd8a846],
    ['cafe_stool', -10.3, -12.5, 0.4, 0x1e4fa8],
    ['cafe_stool', -8.1, -12.5, -0.2, 0xc85a32],
    ['mint_tea_table', -12.5, -13.0, 0.5, 0xc89a3e],
    ['cafe_stool', -13.5, -12.2, 0.9, 0x239c80],
    ['mint_tea_table', 8.5, -12.8, 0.2, 0xd8a846],
    ['cafe_stool', 7.4, -12.6, 0.3, 0x239c80],
    ['cafe_stool', 9.6, -12.7, -0.4, 0x1e4fa8],
    ['vintage_scooter', 13.8, -12.4, -1.1, 0x239c80],
    ['vintage_scooter', -14.8, 12.2, 1.2, 0xc85a32],
    ['terracotta_pot', -5.4, -3.5, 0, 0xc8643c],
    ['olive_plant', 5.8, -3.2, 0.5],
    ['terracotta_pot', 5.2, 4.4, 1.2, 0xba5b32],
    ['olive_plant', -5.8, 4.1, 0.8],
    ['brass_lantern', -3.6, -5.2, 0],
    ['brass_lantern', 3.9, 5.1, 0],
    ['cafe_stool', 3.5, -2.5, 0.6, 0xe0a526],
    ['straw_basket', -3.8, 2.8, 0.4, 0x1e4fa8],
    ['orange_crate', -10.8, -4.4, 0.15],
    ['orange_crate', -10.9, -0.1, -0.2],
    ['wooden_barrel', -12.0, -3.4, 0],
    ['straw_basket', -11.6, 1.5, 0.7, 0xc85a32],
    ['rolled_rug', -13.1, -2.1, 0, 0xa8362a],
    ['orange_crate', 11.1, 0.8, -0.1],
    ['wooden_barrel', 12.0, 4.2, 0],
    ['wooden_barrel', 11.8, -2.2, 0],
    ['rolled_rug', 12.8, 1.9, 0, 0x1e4fa8],
    ['brass_lantern', 10.6, -5.4, 0],
    ['straw_basket', 11.5, 7.6, 0.2, 0x239c80],
    ['mint_tea_table', -8.8, 12.8, 0.3, 0xd8a846],
    ['cafe_stool', -7.8, 12.8, -0.5, 0x1e4fa8],
    ['orange_crate', 2.8, 13.6, 0.08],
    ['straw_basket', -2.6, 13.8, -0.3, 0xe0a526],
    ['olive_plant', 8.5, 13.1, 0.4],
    ['terracotta_pot', 6.4, 13.2, 0, 0xc8643c],
    ['wooden_barrel', -6.0, 14.2, 0],
    ['vintage_scooter', 0.2, -14.2, 1.55, 0x1e4fa8],
    ['terracotta_pot', -2.5, -13.8, 0, 0xc8643c],
    ['olive_plant', 3.4, -14.0, 0.2],
    ['spice_sack', -8.0, -3.2, 0.1, 0xd89b1c],
    ['spice_sack', -8.0, -2.1, -0.2, 0xc83e26],
    ['spice_sack', -8.0, -1.0, 0.3, 0x7ca038],
    ['spice_sack', 8.2, 1.4, -0.1, 0xe0a826],
    ['spice_sack', 8.2, 2.5, 0.2, 0xb83828],
    ['spice_sack', 8.2, 3.6, -0.3, 0xd87c24],
    ['amphora_jar', -14.2, -8.5, 0.4, 0xc4683f],
    ['amphora_jar', -13.6, -8.1, -0.3, 0xa85232],
    ['amphora_jar', 14.0, -8.6, 0.2, 0xc4683f],
    ['amphora_jar', 13.8, 9.2, -0.4, 0xb55c38],
    ['amphora_jar', -13.8, 9.8, 0.5, 0xc97044],
    ['amphora_jar', -4.2, -13.8, 0.1, 0xba5e36],
    ['amphora_jar', 4.6, 13.8, 0.2, 0xc4683f],
    ['cafe_chair', -9.2, -11.5, Math.PI, 0x1e56a8],
    ['cafe_chair', -12.5, -11.9, Math.PI + 0.3, 0x239c80],
    ['cafe_chair', 8.5, -11.7, Math.PI - 0.2, 0xc85a32],
    ['cafe_chair', -8.8, 11.7, 0.2, 0x1e56a8],
    ['cafe_chair', -9.8, 12.8, Math.PI / 2, 0xe0a526],
    ['floor_cushion', -5.4, -12.4, 0.2, 0xb83c32],
    ['floor_cushion', -4.5, -12.3, -0.3, 0x1e4fa8],
    ['floor_cushion', 5.2, -12.5, 0.1, 0x239c80],
    ['floor_cushion', 6.1, -12.2, 0.4, 0xe0a526],
    ['floor_cushion', 1.8, 12.2, 0.3, 0xb83c32],
    ['floor_cushion', -1.8, 12.4, -0.2, 0x1e4fa8],
    ['mint_tea_table', -4.9, -11.3, 0.0, 0xd8a846],
    ['mint_tea_table', 5.7, -11.3, 0.4, 0xc89a3e],
    ['wooden_barrel', -13.4, 3.8, 0],
    ['wooden_barrel', -13.5, 2.8, 0.5],
    ['wooden_barrel', 13.4, -3.4, 0],
    ['wooden_barrel', 13.2, -4.4, 0.2],
    ['orange_crate', -7.2, 7.6, 0.4],
    ['orange_crate', 7.4, -7.2, -0.5],
    ['orange_crate', 0.9, 13.4, -0.15],
    ['orange_crate', -1.1, 13.3, 0.2],
    ['brass_lantern', -6.8, 0.5, 0],
    ['brass_lantern', 6.9, -0.6, 0],
    ['brass_lantern', 0.4, -8.2, 0],
    ['brass_lantern', -0.4, 8.2, 0],
    ['straw_basket', 4.4, 3.2, 0.5, 0xc85a32],
    ['straw_basket', -4.5, -2.4, -0.4, 0x239c80],
    ['rolled_rug', -14.2, -0.6, 0.2, 0x1e4fa8],
    ['rolled_rug', 14.0, 0.4, -0.1, 0xa8362a],
    ['terracotta_pot', -7.6, 10.6, 0, 0xc8643c],
    ['terracotta_pot', 7.8, 10.2, 0, 0xba5b32],
    ['olive_plant', -1.6, -7.8, 0.4],
    ['olive_plant', 1.8, -7.8, 1.1],
    ['cafe_stool', 4.6, -4.8, 0.2, 0xc85a32],
    ['cafe_stool', -4.8, 5.2, -0.3, 0x239c80],
    ['vintage_scooter', -12.6, -15.0, 0.7, 0xe0a526],
    ['vintage_scooter', 13.2, 13.8, -2.4, 0x239c80],
  ];

  placeProps(group, worldProps, propPlacements);
  scene.add(group);

  const propSpawns = [
    new THREE.Vector3(-8, 0, 8),
    new THREE.Vector3(8, 0, -8),
    new THREE.Vector3(-12, 0, 2),
    new THREE.Vector3(12, 0, -1),
    new THREE.Vector3(0, 0, -11),
  ];

  const hunterSpawn = new THREE.Vector3(0, 0, 9.5);

  return {
    group,
    colliders,
    worldProps,
    propSpawns,
    hunterSpawn,
    bounds: 21.4,
  };
}
