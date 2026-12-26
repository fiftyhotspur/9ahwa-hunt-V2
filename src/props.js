import * as THREE from 'three';

const matCache = new Map();
const textureLoader = new THREE.TextureLoader();
const avatarTextureCache = new Map();

function mat(color, roughness = 0.72, metalness = 0.05) {
  const key = `${color}_${roughness}_${metalness}`;
  if (!matCache.has(key)) {
    matCache.set(
      key,
      new THREE.MeshStandardMaterial({ color, roughness, metalness })
    );
  }
  return matCache.get(key);
}

function addShadows(obj) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return obj;
}

export const PROP_DEFS = {
  mint_tea_table: {
    id: 'mint_tea_table',
    label: 'Mint Tea Table',
    radius: 0.62,
    height: 0.92,
  },
  cafe_stool: {
    id: 'cafe_stool',
    label: 'Café Stool',
    radius: 0.32,
    height: 0.56,
  },
  terracotta_pot: {
    id: 'terracotta_pot',
    label: 'Terracotta Pot',
    radius: 0.36,
    height: 0.85,
  },
  olive_plant: {
    id: 'olive_plant',
    label: 'Potted Olive',
    radius: 0.42,
    height: 1.55,
  },
  orange_crate: {
    id: 'orange_crate',
    label: 'Orange Crate',
    radius: 0.48,
    height: 0.62,
  },
  vintage_scooter: {
    id: 'vintage_scooter',
    label: 'Vintage Scooter',
    radius: 0.82,
    height: 1.25,
  },
  straw_basket: {
    id: 'straw_basket',
    label: 'Woven Basket',
    radius: 0.34,
    height: 0.52,
  },
  brass_lantern: {
    id: 'brass_lantern',
    label: 'Brass Lantern',
    radius: 0.25,
    height: 0.72,
  },
  wooden_barrel: {
    id: 'wooden_barrel',
    label: 'Market Barrel',
    radius: 0.42,
    height: 0.96,
  },
  rolled_rug: {
    id: 'rolled_rug',
    label: 'Rolled Rug',
    radius: 0.24,
    height: 1.15,
  },
  spice_sack: {
    id: 'spice_sack',
    label: 'Spice Sack',
    radius: 0.36,
    height: 0.62,
  },
  amphora_jar: {
    id: 'amphora_jar',
    label: 'Clay Amphora',
    radius: 0.34,
    height: 1.05,
  },
  cafe_chair: {
    id: 'cafe_chair',
    label: 'Café Chair',
    radius: 0.36,
    height: 0.92,
  },
  floor_cushion: {
    id: 'floor_cushion',
    label: 'Floor Cushion',
    radius: 0.42,
    height: 0.28,
  },
  karantika_tray: {
    id: 'karantika_tray',
    label: 'Karantika Tray',
    radius: 0.56,
    height: 0.28,
  },
  soda_crate: {
    id: 'soda_crate',
    label: 'Soda Crate',
    radius: 0.42,
    height: 0.48,
  },
  baguette_basket: {
    id: 'baguette_basket',
    label: 'Baguette Basket',
    radius: 0.36,
    height: 0.85,
  },
  condiment_set: {
    id: 'condiment_set',
    label: 'Harissa & Cumin',
    radius: 0.24,
    height: 0.36,
  },
  gas_cylinder: {
    id: 'gas_cylinder',
    label: 'Gas Cylinder',
    radius: 0.28,
    height: 0.78,
  },
};

export function createPropMesh(type, variantColor = null) {
  const g = new THREE.Group();
  g.userData.propType = type;

  switch (type) {
    case 'mint_tea_table': {
      // Ornate round brass/wood café table with silver teapot & mint tea glasses
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.28, 0.08, 12),
        mat(0x2a2420, 0.45, 0.65)
      );
      base.position.y = 0.04;
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 0.64, 10),
        mat(0x2f2824, 0.4, 0.7)
      );
      stem.position.y = 0.36;
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.54, 0.06, 18),
        mat(variantColor ?? 0xd7a84b, 0.35, 0.6)
      );
      top.position.y = 0.68;
      // Silver tray
      const tray = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.26, 0.025, 16),
        mat(0xdce2e8, 0.25, 0.85)
      );
      tray.position.y = 0.72;
      // Teapot (berrad)
      const potBody = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 12, 10),
        mat(0xe3e8ee, 0.2, 0.9)
      );
      potBody.scale.set(1, 1.18, 1);
      potBody.position.set(-0.04, 0.82, 0);
      const potLid = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.09, 10),
        mat(0xe3e8ee, 0.2, 0.9)
      );
      potLid.position.set(-0.04, 0.94, 0);
      const spout = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.028, 0.14, 8),
        mat(0xe3e8ee, 0.2, 0.9)
      );
      spout.rotation.z = -0.7;
      spout.position.set(0.07, 0.85, 0);
      // 2 mint tea glasses
      for (let i = 0; i < 2; i++) {
        const glass = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.028, 0.09, 10),
          new THREE.MeshStandardMaterial({
            color: 0x62b886,
            transparent: true,
            opacity: 0.78,
            roughness: 0.15,
            metalness: 0.1,
          })
        );
        glass.position.set(0.14, 0.77, i === 0 ? -0.09 : 0.09);
        g.add(glass);
      }
      g.add(base, stem, top, tray, potBody, potLid, spout);
      break;
    }

    case 'cafe_stool': {
      const seatColor = variantColor ?? 0x2266a8;
      const seat = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.07, 0.46),
        mat(seatColor, 0.6, 0.1)
      );
      seat.position.y = 0.5;
      g.add(seat);
      const legOffsets = [
        [-0.17, -0.17],
        [0.17, -0.17],
        [-0.17, 0.17],
        [0.17, 0.17],
      ];
      for (const [lx, lz] of legOffsets) {
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.025, 0.5, 8),
          mat(0x8e5d34, 0.78)
        );
        leg.position.set(lx, 0.25, lz);
        g.add(leg);
      }
      const rail1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.03, 0.03),
        mat(0x8e5d34, 0.78)
      );
      rail1.position.set(0, 0.18, 0.17);
      const rail2 = rail1.clone();
      rail2.position.z = -0.17;
      g.add(rail1, rail2);
      break;
    }

    case 'terracotta_pot': {
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.18, 0.58, 14),
        mat(variantColor ?? 0xc8643c, 0.88)
      );
      pot.position.y = 0.29;
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.045, 8, 18),
        mat(variantColor ?? 0xb85630, 0.85)
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.58;
      const soil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.04, 12),
        mat(0x4c3525, 0.95)
      );
      soil.position.y = 0.56;
      // Cute cactus / agave tuft
      for (let i = 0; i < 5; i++) {
        const leaf = new THREE.Mesh(
          new THREE.ConeGeometry(0.07, 0.34, 6),
          mat(0x4d8c4d, 0.7)
        );
        const angle = (i / 5) * Math.PI * 2;
        leaf.position.set(Math.cos(angle) * 0.07, 0.72, Math.sin(angle) * 0.07);
        leaf.rotation.z = -Math.cos(angle) * 0.35;
        leaf.rotation.x = Math.sin(angle) * 0.35;
        g.add(leaf);
      }
      g.add(pot, rim, soil);
      break;
    }

    case 'olive_plant': {
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.22, 0.52, 14),
        mat(0x1f599e, 0.55)
      );
      pot.position.y = 0.26;
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.04, 8, 16),
        mat(0x184780, 0.5)
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.52;
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.07, 0.72, 8),
        mat(0x6e5138, 0.92)
      );
      trunk.position.y = 0.82;
      const foliageColors = [0x4c7e47, 0x5c9154, 0x3f6e3b];
      const puffs = [
        [0, 1.28, 0, 0.34],
        [0.18, 1.18, 0.14, 0.24],
        [-0.2, 1.2, -0.1, 0.25],
        [0.08, 1.44, -0.12, 0.22],
      ];
      puffs.forEach(([x, y, z, r], i) => {
        const puff = new THREE.Mesh(
          new THREE.DodecahedronGeometry(r, 1),
          mat(foliageColors[i % foliageColors.length], 0.82)
        );
        puff.position.set(x, y, z);
        g.add(puff);
      });
      g.add(pot, rim, trunk);
      break;
    }

    case 'orange_crate': {
      const wood = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.46, 0.58),
        mat(0xb8844c, 0.86)
      );
      wood.position.y = 0.23;
      const band = new THREE.Mesh(
        new THREE.BoxGeometry(0.88, 0.08, 0.62),
        mat(0x8e5f30, 0.85)
      );
      band.position.y = 0.42;
      g.add(wood, band);
      // Oranges stacked inside
      for (let ix = -1; ix <= 1; ix++) {
        for (let iz = -1; iz <= 1; iz++) {
          const orange = new THREE.Mesh(
            new THREE.SphereGeometry(0.095, 10, 8),
            mat(ix === 0 && iz === 0 ? 0xf2a52a : 0xe87b1e, 0.55)
          );
          orange.position.set(
            ix * 0.22,
            0.5 + ((ix + iz) & 1) * 0.03,
            iz * 0.16
          );
          g.add(orange);
        }
      }
      break;
    }

    case 'vintage_scooter': {
      const bodyColor = variantColor ?? 0x2a9c82;
      // Wheels
      const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.11, 14);
      const frontWheel = new THREE.Mesh(wheelGeo, mat(0x1f1f1f, 0.9));
      frontWheel.rotation.z = Math.PI / 2;
      frontWheel.position.set(0, 0.24, 0.58);
      const backWheel = frontWheel.clone();
      backWheel.position.z = -0.56;
      // Floor deck
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.12, 0.96),
        mat(bodyColor, 0.35, 0.25)
      );
      deck.position.set(0, 0.32, 0);
      // Rear rounded chassis
      const rear = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.44, 0.62),
        mat(bodyColor, 0.32, 0.25)
      );
      rear.position.set(0, 0.56, -0.42);
      // Seat
      const seat = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.12, 0.48),
        mat(0x6e3d21, 0.8)
      );
      seat.position.set(0, 0.83, -0.32);
      // Front leg shield
      const shield = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.68, 0.16),
        mat(bodyColor, 0.32, 0.25)
      );
      shield.position.set(0, 0.66, 0.46);
      shield.rotation.x = -0.18;
      // Handlebar column & bars
      const column = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.055, 0.32, 8),
        mat(bodyColor, 0.35, 0.3)
      );
      column.position.set(0, 1.05, 0.4);
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.72, 8),
        mat(0xdce2e8, 0.25, 0.85)
      );
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 1.18, 0.4);
      // Headlight
      const light = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.08, 12),
        new THREE.MeshStandardMaterial({
          color: 0xfff3c4,
          emissive: 0xffd770,
          emissiveIntensity: 0.45,
        })
      );
      light.rotation.x = Math.PI / 2;
      light.position.set(0, 1.16, 0.5);
      g.add(frontWheel, backWheel, deck, rear, seat, shield, column, bar, light);
      break;
    }

    case 'straw_basket': {
      const basket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.29, 0.21, 0.44, 14),
        mat(0xd8b16a, 0.92)
      );
      basket.position.y = 0.22;
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.275, 0.26, 0.08, 14),
        mat(variantColor ?? 0xc84f32, 0.8)
      );
      band.position.y = 0.34;
      const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.025, 6, 14, Math.PI),
        mat(0xb88f4c, 0.9)
      );
      handle.position.y = 0.43;
      g.add(basket, band, handle);
      break;
    }

    case 'brass_lantern': {
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.22, 0.08, 8),
        mat(0xb58632, 0.35, 0.78)
      );
      base.position.y = 0.04;
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.42, 6),
        new THREE.MeshStandardMaterial({
          color: 0xffdfa0,
          emissive: 0xffa833,
          emissiveIntensity: 0.75,
          transparent: true,
          opacity: 0.86,
        })
      );
      glass.position.y = 0.29;
      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 0.24, 6),
        mat(0xb58632, 0.35, 0.78)
      );
      cap.position.y = 0.62;
      g.add(base, glass, cap);
      break;
    }

    case 'wooden_barrel': {
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.32, 0.92, 14),
        mat(0x8a5832, 0.86)
      );
      body.position.y = 0.46;
      const hoop1 = new THREE.Mesh(
        new THREE.TorusGeometry(0.355, 0.022, 6, 16),
        mat(0x2d2926, 0.45, 0.75)
      );
      hoop1.rotation.x = Math.PI / 2;
      hoop1.position.y = 0.72;
      const hoop2 = hoop1.clone();
      hoop2.scale.set(0.95, 0.95, 0.95);
      hoop2.position.y = 0.22;
      g.add(body, hoop1, hoop2);
      break;
    }

    case 'rolled_rug': {
      const roll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.19, 1.12, 12),
        mat(variantColor ?? 0xa8362a, 0.9)
      );
      roll.position.y = 0.56;
      const stripe1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.186, 0.186, 0.12, 12),
        mat(0xe4b243, 0.86)
      );
      stripe1.position.y = 0.82;
      const stripe2 = stripe1.clone();
      stripe2.position.y = 0.3;
      g.add(roll, stripe1, stripe2);
      break;
    }

    case 'spice_sack': {
      const sack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.32, 0.46, 12),
        mat(0xd3b282, 0.94)
      );
      sack.position.y = 0.23;
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.045, 7, 14),
        mat(0xc4a06c, 0.94)
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.46;
      const spice = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.22, 12),
        mat(variantColor ?? 0xd89b1c, 0.88)
      );
      spice.position.y = 0.52;
      g.add(sack, rim, spice);
      break;
    }

    case 'amphora_jar': {
      const clayColor = variantColor ?? 0xc4683f;
      const base = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 14, 12),
        mat(clayColor, 0.86)
      );
      base.scale.set(0.95, 1.3, 0.95);
      base.position.y = 0.42;
      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.16, 0.34, 12),
        mat(clayColor, 0.84)
      );
      neck.position.y = 0.84;
      const lip = new THREE.Mesh(
        new THREE.TorusGeometry(0.13, 0.03, 7, 14),
        mat(clayColor, 0.8)
      );
      lip.rotation.x = Math.PI / 2;
      lip.position.y = 1.0;
      const h1 = new THREE.Mesh(
        new THREE.TorusGeometry(0.11, 0.022, 6, 12, Math.PI),
        mat(clayColor, 0.82)
      );
      h1.position.set(0.22, 0.68, 0);
      h1.rotation.z = -Math.PI / 2;
      const h2 = h1.clone();
      h2.position.x = -0.22;
      h2.rotation.z = Math.PI / 2;
      g.add(base, neck, lip, h1, h2);
      break;
    }

    case 'cafe_chair': {
      const paint = variantColor ?? 0x1e56a8;
      const seat = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.06, 0.46),
        mat(0xd8b47c, 0.8)
      );
      seat.position.y = 0.45;
      g.add(seat);
      const legOffsets = [
        [-0.18, -0.18],
        [0.18, -0.18],
        [-0.18, 0.18],
        [0.18, 0.18],
      ];
      for (const [lx, lz] of legOffsets) {
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.028, 0.024, 0.45, 8),
          mat(paint, 0.55, 0.15)
        );
        leg.position.set(lx, 0.225, lz);
        g.add(leg);
      }
      const postL = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, 0.48, 8),
        mat(paint, 0.55, 0.15)
      );
      postL.position.set(-0.18, 0.7, -0.18);
      const postR = postL.clone();
      postR.position.x = 0.18;
      const back = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.16, 0.05),
        mat(paint, 0.55, 0.15)
      );
      back.position.set(0, 0.82, -0.18);
      g.add(postL, postR, back);
      break;
    }

    case 'floor_cushion': {
      const c = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.24, 0.76),
        mat(variantColor ?? 0xb83c32, 0.9)
      );
      c.position.y = 0.12;
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(0.78, 0.05, 0.78),
        mat(0xe4b243, 0.82)
      );
      trim.position.y = 0.12;
      g.add(c, trim);
      break;
    }

    case 'karantika_tray': {
      // Round aluminum baking pan with golden-brown karantika crust!
      const pan = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.48, 0.12, 20),
        mat(0xcad1d8, 0.25, 0.86)
      );
      pan.position.y = 0.06;
      const filling = new THREE.Mesh(
        new THREE.CylinderGeometry(0.47, 0.47, 0.09, 20),
        mat(0xe8be54, 0.72)
      );
      filling.position.y = 0.12;
      // Golden blistered crust patch
      const crust = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.36, 0.03, 14),
        mat(0xb86d24, 0.85)
      );
      crust.position.set(0.06, 0.17, -0.04);
      g.add(pan, filling, crust);
      break;
    }

    case 'soda_crate': {
      const crateColor = variantColor ?? 0xd83a2e;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.32, 0.48),
        mat(crateColor, 0.55)
      );
      body.position.y = 0.16;
      g.add(body);
      const bottleColors = [0x2a9c4a, 0xd89b1c, 0x2a9c4a];
      for (let ix = -1; ix <= 1; ix++) {
        for (let iz = -1; iz <= 1; iz += 2) {
          const b = new THREE.Mesh(
            new THREE.CylinderGeometry(0.055, 0.06, 0.28, 8),
            mat(bottleColors[ix + 1], 0.28, 0.1)
          );
          b.position.set(ix * 0.18, 0.36, iz * 0.11);
          g.add(b);
        }
      }
      break;
    }

    case 'baguette_basket': {
      const basket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.22, 0.48, 12),
        mat(0xcfa563, 0.9)
      );
      basket.position.y = 0.24;
      g.add(basket);
      for (let i = 0; i < 4; i++) {
        const bread = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.065, 0.54, 4, 8),
          mat(0xd79a44, 0.82)
        );
        bread.position.set((i - 1.5) * 0.09, 0.56, (i % 2 ? 0.07 : -0.07));
        bread.rotation.z = (i - 1.5) * 0.12;
        bread.rotation.x = i % 2 ? 0.08 : -0.08;
        g.add(bread);
      }
      break;
    }

    case 'condiment_set': {
      const tray = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.2, 0.04, 12),
        mat(0xd0d6dc, 0.3, 0.8)
      );
      tray.position.y = 0.02;
      const harissa = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.22, 10),
        mat(0xd42c24, 0.35)
      );
      harissa.position.set(-0.07, 0.15, 0);
      const cumin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.18, 10),
        mat(0xb88628, 0.5)
      );
      cumin.position.set(0.08, 0.13, 0.04);
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10),
        mat(0xe0e4e8, 0.3, 0.8)
      );
      cap.position.set(0.08, 0.24, 0.04);
      g.add(tray, harissa, cumin, cap);
      break;
    }

    case 'gas_cylinder': {
      const tankColor = variantColor ?? 0x1e5cb3;
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.56, 14),
        mat(tankColor, 0.45, 0.35)
      );
      body.position.y = 0.28;
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        mat(tankColor, 0.45, 0.35)
      );
      dome.position.y = 0.56;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.11, 0.024, 7, 14),
        mat(0xd8dfe6, 0.3, 0.8)
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.72;
      const valve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.045, 0.09, 8),
        mat(0xd4a438, 0.3, 0.85)
      );
      valve.position.y = 0.76;
      g.add(body, dome, ring, valve);
      break;
    }

    default: {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.6, 0.6),
        mat(0xc85a32)
      );
      box.position.y = 0.3;
      g.add(box);
    }
  }

  return addShadows(g);
}

/**
 * Stylized 3D character mesh matching the selected prebuilt portrait colors.
 */
export function createCharacterMesh(charDef, isHunter = false) {
  const g = new THREE.Group();

  // Legs
  const legGeo = new THREE.CapsuleGeometry(0.11, 0.42, 4, 8);
  const pantsMat = mat(isHunter ? 0x262932 : 0x3b4859, 0.8);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.14, 0.36, 0);
  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.14;

  // Torso
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.24, 0.46, 6, 10),
    mat(charDef.shirtColor, 0.68)
  );
  torso.position.y = 0.96;

  // Trim collar / scarf
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.17, 0.055, 8, 14),
    mat(isHunter ? 0xc85a32 : charDef.trimColor, 0.6)
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.24;

  // Head
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 14, 12),
    mat(charDef.skinColor, 0.6)
  );
  head.position.y = 1.54;

  // Hair cap
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.252, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    mat(charDef.hairColor, 0.85)
  );
  hair.position.y = 1.56;

  // Simple eyes
  const eyeGeo = new THREE.SphereGeometry(0.028, 6, 6);
  const eyeMat = mat(0x1b1512, 0.3);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.08, 1.54, 0.21);
  const rightEye = leftEye.clone();
  rightEye.position.x = 0.08;

  // Arms
  const armGeo = new THREE.CapsuleGeometry(0.078, 0.36, 4, 8);
  const armMat = mat(charDef.shirtColor, 0.7);
  const leftArm = new THREE.Mesh(armGeo, armMat);
  leftArm.position.set(-0.34, 0.98, 0);
  leftArm.rotation.z = -0.14;
  const rightArm = leftArm.clone();
  rightArm.position.x = 0.34;
  rightArm.rotation.z = 0.14;

  // Hunter holds a stylized wood-and-brass rifle
  if (isHunter) {
    const rifle = createHunterRifleMesh();
    rifle.position.set(0.36, 0.96, 0.28);
    rifle.rotation.y = Math.PI;
    g.add(rifle);
  }

  g.add(leftLeg, rightLeg, torso, collar, head, hair, leftEye, rightEye, leftArm, rightArm);
  return addShadows(g);
}

/**
 * Stylized low-poly wood, steel & brass rifle used for both the Hunter's 3D character
 * and the first-person viewmodel attached to the camera.
 */
export function createHunterRifleMesh() {
  const r = new THREE.Group();

  // Wooden stock & forend
  const stock = new THREE.Mesh(
    new THREE.BoxGeometry(0.075, 0.13, 0.42),
    mat(0x7c4824, 0.72)
  );
  stock.position.set(0, -0.04, 0.28);

  const grip = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.14, 0.08),
    mat(0x693b1d, 0.75)
  );
  grip.position.set(0, -0.09, 0.1);
  grip.rotation.x = 0.32;

  const forend = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.075, 0.42),
    mat(0x885229, 0.7)
  );
  forend.position.set(0, -0.015, -0.2);

  // Steel receiver & barrel
  const receiver = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.09, 0.26),
    mat(0x2f343c, 0.36, 0.78)
  );
  receiver.position.set(0, 0.02, -0.02);

  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.024, 0.78, 10),
    mat(0x2a2f36, 0.32, 0.85)
  );
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.032, -0.46);

  // Brass barrel bands & bolt handle
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.038, 0.045, 10),
    mat(0xd7a33d, 0.3, 0.82)
  );
  band.rotation.x = Math.PI / 2;
  band.position.set(0, 0.02, -0.34);

  const muzzleRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.05, 10),
    mat(0xd7a33d, 0.3, 0.85)
  );
  muzzleRing.rotation.x = Math.PI / 2;
  muzzleRing.position.set(0, 0.032, -0.83);

  const bolt = new THREE.Mesh(
    new THREE.SphereGeometry(0.024, 8, 8),
    mat(0xe0b44b, 0.25, 0.85)
  );
  bolt.position.set(0.068, 0.035, 0.02);

  // Top scope
  const scopeMount = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.045, 0.14),
    mat(0x262a30, 0.4, 0.75)
  );
  scopeMount.position.set(0, 0.085, -0.04);

  const scopeTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.028, 0.34, 12),
    mat(0x21252a, 0.28, 0.82)
  );
  scopeTube.rotation.x = Math.PI / 2;
  scopeTube.position.set(0, 0.115, -0.04);

  const scopeLens = new THREE.Mesh(
    new THREE.CircleGeometry(0.026, 12),
    new THREE.MeshBasicMaterial({ color: 0x62d9e8 })
  );
  scopeLens.position.set(0, 0.115, -0.212);
  scopeLens.rotation.y = Math.PI;

  r.add(stock, grip, forend, receiver, barrel, band, muzzleRing, bolt, scopeMount, scopeTube, scopeLens);
  return addShadows(r);
}

/**
 * Floating 3D nameplate sprite displaying the character's prebuilt circular portrait + name.
 */
export function createNameplateSprite(charDef, roleLabel = '') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const spriteMat = new THREE.SpriteMaterial({
    map: tex,
    depthTest: false,
    transparent: true,
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(1.65, 0.72, 1);
  sprite.renderOrder = 10;

  let loadedImg = avatarTextureCache.get(charDef.avatar) || null;

  const draw = () => {
    ctx.clearRect(0, 0, 256, 112);
    // Pill background
    ctx.fillStyle = 'rgba(22, 18, 15, 0.82)';
    ctx.strokeStyle = roleLabel === 'HUNTER' ? '#e0663b' : charDef.accent;
    ctx.lineWidth = 4;
    roundRect(ctx, 22, 18, 212, 76, 38);
    ctx.fill();
    ctx.stroke();

    // Circular avatar
    ctx.save();
    ctx.beginPath();
    ctx.arc(62, 56, 30, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    if (loadedImg) {
      ctx.drawImage(loadedImg, 32, 26, 60, 60);
    } else {
      ctx.fillStyle = charDef.accent;
      ctx.fillRect(32, 26, 60, 60);
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(62, 56, 30, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Name
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 30px "Fredoka", system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(charDef.name, 104, roleLabel ? 46 : 56);

    if (roleLabel) {
      ctx.fillStyle = roleLabel === 'HUNTER' ? '#ff9d78' : '#7ae6c4';
      ctx.font = '800 15px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(roleLabel, 104, 72);
    }
    tex.needsUpdate = true;
  };

  draw();

  if (!loadedImg) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImg = img;
      avatarTextureCache.set(charDef.avatar, img);
      draw();
    };
    img.src = charDef.avatar;
  }

  return sprite;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function disposeObject(obj) {
  obj.traverse((child) => {
    if (child.isSprite && child.material?.map) {
      child.material.map.dispose();
      child.material.dispose();
    }
  });
}
