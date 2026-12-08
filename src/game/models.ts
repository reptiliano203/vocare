import * as THREE from 'three';
import type { DesidiaSkin, ObjectSkin, SeminaristaSkin } from './skins';
import type { ProceduralTextureSet } from './textures';
import {
  CORRIDOR_SEGMENT_LENGTH,
  LANE_WIDTH,
  type EnvironmentTheme,
  type ObstacleKind,
  type PowerupKind,
} from './types';

export interface CharacterRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin: THREE.Group;
  rightShin: THREE.Group;
  cassockSkirt: THREE.Mesh;
  shadow: THREE.Mesh;
  labelSprite?: THREE.Sprite;
  collarMesh?: THREE.Mesh;
  scapularGroup?: THREE.Group;
  mantleGroup?: THREE.Group;
  hoodCollarGroup?: THREE.Group;
  hoodUpGroup?: THREE.Group;
  rosaryGroup?: THREE.Group;
  buttonsGroup?: THREE.Group;
  sashTail?: THREE.Mesh;
  hourglassGroup?: THREE.Group;
  footAura?: THREE.Mesh;
  chasubleGroup?: THREE.Group;
  priestChalice?: THREE.Group;
}

export interface MaterialLibrary {
  floor: THREE.MeshStandardMaterial;
  carpet: THREE.MeshStandardMaterial;
  oak: THREE.MeshStandardMaterial;
  oakDark: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  stoneTrim: THREE.MeshStandardMaterial;
  stainedGlass: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  crimsonVelvet: THREE.MeshStandardMaterial;
  cassockBlack: THREE.MeshStandardMaterial;
  sashBurgundy: THREE.MeshStandardMaterial;
  whiteCollar: THREE.MeshStandardMaterial;
  semScapular: THREE.MeshStandardMaterial;
  semMantle: THREE.MeshStandardMaterial;
  semHood: THREE.MeshStandardMaterial;
  semRosary: THREE.MeshStandardMaterial;
  semButtons: THREE.MeshStandardMaterial;
  seminaristaShoe: THREE.MeshStandardMaterial;
  skin: THREE.MeshStandardMaterial;
  hairDark: THREE.MeshStandardMaterial;
  hairSilver: THREE.MeshStandardMaterial;
  bookCrimson: THREE.MeshStandardMaterial;
  bookNavy: THREE.MeshStandardMaterial;
  bookBlack: THREE.MeshStandardMaterial;
  paper: THREE.MeshStandardMaterial;
  candleFlame: THREE.MeshStandardMaterial;
  shadowMat: THREE.MeshBasicMaterial;
  shieldAura: THREE.MeshStandardMaterial;
  magnetAura: THREE.MeshStandardMaterial;
  bootsAura: THREE.MeshStandardMaterial;
  sandTerrain: THREE.MeshStandardMaterial;
  sandRoad: THREE.MeshStandardMaterial;
  grassTerrain: THREE.MeshStandardMaterial;
  cobbleRoad: THREE.MeshStandardMaterial;
  whiteMarble: THREE.MeshStandardMaterial;
  lapisBlue: THREE.MeshStandardMaterial;
  lapisVault: THREE.MeshStandardMaterial;
  purpleVelvet: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshStandardMaterial;
  cypressGreen: THREE.MeshStandardMaterial;
  orangeFruit: THREE.MeshStandardMaterial;
  romanBrick: THREE.MeshStandardMaterial;
  darkMarble: THREE.MeshStandardMaterial;
  waterPool: THREE.MeshStandardMaterial;
  desidiaCloak: THREE.MeshStandardMaterial;
  desidiaHood: THREE.MeshStandardMaterial;
  desidiaSkin: THREE.MeshStandardMaterial;
  desidiaGlow: THREE.MeshStandardMaterial;
  desidiaIron: THREE.MeshStandardMaterial;
  desidiaLabelMat: THREE.SpriteMaterial;
  laneStudMat: THREE.MeshStandardMaterial;
  objWood: THREE.MeshStandardMaterial;
  objWoodDark: THREE.MeshStandardMaterial;
  objFabric: THREE.MeshStandardMaterial;
  objBookPrimary: THREE.MeshStandardMaterial;
  objBookSecondary: THREE.MeshStandardMaterial;
  objBookTertiary: THREE.MeshStandardMaterial;
  objMetal: THREE.MeshStandardMaterial;
  objGold: THREE.MeshStandardMaterial;
  chasubleSilk: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMaterialLibrary(textures: ProceduralTextureSet): MaterialLibrary {
  const floor = new THREE.MeshStandardMaterial({
    map: textures.floorTexture,
    roughness: 0.36,
    metalness: 0.08,
  });

  const carpet = new THREE.MeshStandardMaterial({
    map: textures.carpetTexture,
    roughness: 0.88,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const oak = new THREE.MeshStandardMaterial({
    map: textures.oakTexture,
    roughness: 0.58,
    metalness: 0.06,
  });

  const oakDark = new THREE.MeshStandardMaterial({
    color: 0x3b2213,
    roughness: 0.52,
    metalness: 0.08,
  });

  const stone = new THREE.MeshStandardMaterial({
    map: textures.stoneWallTexture,
    roughness: 0.82,
    metalness: 0.03,
  });

  const stoneTrim = new THREE.MeshStandardMaterial({
    color: 0xc8b89d,
    roughness: 0.74,
    metalness: 0.05,
  });

  const stainedGlass = new THREE.MeshStandardMaterial({
    map: textures.stainedGlassTexture,
    emissive: new THREE.Color(0xffbe66),
    emissiveMap: textures.stainedGlassTexture,
    emissiveIntensity: 1.05,
    roughness: 0.2,
    metalness: 0.12,
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xd4a442,
    roughness: 0.22,
    metalness: 0.9,
  });

  const gold = new THREE.MeshStandardMaterial({
    color: 0xf4c44e,
    emissive: new THREE.Color(0x523400),
    emissiveIntensity: 0.38,
    roughness: 0.16,
    metalness: 0.94,
  });

  const crimsonVelvet = new THREE.MeshStandardMaterial({
    color: 0x8a1824,
    roughness: 0.88,
    metalness: 0.03,
  });

  const cassockBlack = new THREE.MeshStandardMaterial({
    color: 0x18171a,
    roughness: 0.82,
    metalness: 0.04,
  });

  const sashBurgundy = new THREE.MeshStandardMaterial({
    color: 0x7c1423,
    roughness: 0.52,
    metalness: 0.12,
  });

  const whiteCollar = new THREE.MeshStandardMaterial({
    color: 0xf6f3ec,
    roughness: 0.45,
    metalness: 0.02,
  });

  const semScapular = new THREE.MeshStandardMaterial({
    color: 0x18171a,
    roughness: 0.84,
    metalness: 0.03,
  });

  const semMantle = new THREE.MeshStandardMaterial({
    color: 0x18171a,
    roughness: 0.84,
    metalness: 0.03,
  });

  const semHood = new THREE.MeshStandardMaterial({
    color: 0x18171a,
    roughness: 0.85,
    metalness: 0.03,
  });

  const semRosary = new THREE.MeshStandardMaterial({
    color: 0xa62626,
    roughness: 0.55,
    metalness: 0.08,
  });

  const semButtons = new THREE.MeshStandardMaterial({
    color: 0x0c0c0e,
    roughness: 0.35,
    metalness: 0.25,
  });

  const seminaristaShoe = new THREE.MeshStandardMaterial({
    color: 0x3b2213,
    roughness: 0.55,
    metalness: 0.08,
  });

  const skin = new THREE.MeshStandardMaterial({
    color: 0xe6b898,
    roughness: 0.68,
    metalness: 0.0,
  });

  const hairDark = new THREE.MeshStandardMaterial({
    color: 0x261a14,
    roughness: 0.88,
    metalness: 0.02,
  });

  const hairSilver = new THREE.MeshStandardMaterial({
    color: 0xc8c3ba,
    roughness: 0.78,
    metalness: 0.05,
  });

  const bookCrimson = new THREE.MeshStandardMaterial({
    map: textures.bookCoverTexture,
    roughness: 0.52,
    metalness: 0.15,
  });

  const bookNavy = new THREE.MeshStandardMaterial({
    color: 0x1e3252,
    roughness: 0.56,
    metalness: 0.12,
  });

  const bookBlack = new THREE.MeshStandardMaterial({
    color: 0x201d22,
    roughness: 0.48,
    metalness: 0.16,
  });

  const paper = new THREE.MeshStandardMaterial({
    color: 0xf3ead4,
    roughness: 0.9,
    metalness: 0.0,
  });

  const candleFlame = new THREE.MeshStandardMaterial({
    color: 0xffe28a,
    emissive: new THREE.Color(0xff9d2e),
    emissiveIntensity: 2.4,
    roughness: 0.18,
    metalness: 0.0,
  });

  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowTexture,
    transparent: true,
    depthWrite: false,
    opacity: 0.7,
  });

  const shieldAura = new THREE.MeshStandardMaterial({
    color: 0xffe07d,
    emissive: new THREE.Color(0xd99b26),
    emissiveIntensity: 0.85,
    roughness: 0.2,
    metalness: 0.85,
  });

  const magnetAura = new THREE.MeshStandardMaterial({
    color: 0xff6b6b,
    emissive: new THREE.Color(0xb81d2c),
    emissiveIntensity: 0.8,
    roughness: 0.22,
    metalness: 0.8,
  });

  const bootsAura = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: new THREE.Color(0x0284c7),
    emissiveIntensity: 0.8,
    roughness: 0.22,
    metalness: 0.8,
  });

  const sandTerrain = new THREE.MeshStandardMaterial({
    map: textures.sandTerrainTexture,
    roughness: 0.9,
    metalness: 0.0,
  });

  const sandRoad = new THREE.MeshStandardMaterial({
    map: textures.sandRoadTexture,
    roughness: 0.82,
    metalness: 0.03,
  });

  const grassTerrain = new THREE.MeshStandardMaterial({
    map: textures.grassTerrainTexture,
    roughness: 0.88,
    metalness: 0.0,
  });

  const cobbleRoad = new THREE.MeshStandardMaterial({
    map: textures.cobbleRoadTexture,
    roughness: 0.7,
    metalness: 0.08,
  });

  const whiteMarble = new THREE.MeshStandardMaterial({
    map: textures.whiteMarbleTexture,
    roughness: 0.24,
    metalness: 0.1,
  });

  const lapisBlue = new THREE.MeshStandardMaterial({
    color: 0x1d4b8f,
    roughness: 0.5,
    metalness: 0.16,
  });

  const lapisVault = new THREE.MeshStandardMaterial({
    map: textures.lapisVaultTexture,
    emissive: new THREE.Color(0x163161),
    emissiveIntensity: 0.45,
    roughness: 0.45,
    metalness: 0.15,
  });

  const purpleVelvet = new THREE.MeshStandardMaterial({
    color: 0x581c6e,
    roughness: 0.86,
    metalness: 0.05,
  });

  const terracotta = new THREE.MeshStandardMaterial({
    map: textures.terracottaTexture,
    roughness: 0.78,
    metalness: 0.04,
  });

  const cypressGreen = new THREE.MeshStandardMaterial({
    color: 0x2d5432,
    roughness: 0.86,
    metalness: 0.0,
  });

  const orangeFruit = new THREE.MeshStandardMaterial({
    color: 0xf5821f,
    roughness: 0.42,
    metalness: 0.06,
  });

  const romanBrick = new THREE.MeshStandardMaterial({
    color: 0x8e4c3a,
    roughness: 0.84,
    metalness: 0.03,
  });

  const darkMarble = new THREE.MeshStandardMaterial({
    map: textures.darkMarbleTexture,
    roughness: 0.26,
    metalness: 0.15,
  });

  const waterPool = new THREE.MeshStandardMaterial({
    color: 0x3b91b8,
    emissive: new THREE.Color(0x164e63),
    emissiveIntensity: 0.28,
    roughness: 0.1,
    metalness: 0.4,
  });

  const desidiaCloak = new THREE.MeshStandardMaterial({
    color: 0x201d2b,
    roughness: 0.9,
    metalness: 0.08,
  });

  const desidiaHood = new THREE.MeshStandardMaterial({
    color: 0x362d47,
    roughness: 0.86,
    metalness: 0.06,
  });

  const desidiaSkin = new THREE.MeshStandardMaterial({
    color: 0x5c5766,
    roughness: 0.85,
    metalness: 0.05,
  });

  const desidiaGlow = new THREE.MeshStandardMaterial({
    color: 0xffb35c,
    emissive: new THREE.Color(0xe05d1c),
    emissiveIntensity: 1.9,
    roughness: 0.25,
    metalness: 0.1,
  });

  const desidiaIron = new THREE.MeshStandardMaterial({
    color: 0x4b515e,
    roughness: 0.42,
    metalness: 0.78,
  });

  const desidiaLabelMat = new THREE.SpriteMaterial({
    map: textures.desidiaLabelTexture,
    transparent: true,
    depthWrite: false,
    depthTest: true,
  });

  const laneStudMat = new THREE.MeshStandardMaterial({
    color: 0xf7d06b,
    emissive: new THREE.Color(0x8a5b14),
    emissiveIntensity: 0.5,
    roughness: 0.22,
    metalness: 0.88,
  });

  const objWood = new THREE.MeshStandardMaterial({
    color: 0x7a4826,
    roughness: 0.56,
    metalness: 0.06,
  });

  const objWoodDark = new THREE.MeshStandardMaterial({
    color: 0x3b2213,
    roughness: 0.52,
    metalness: 0.08,
  });

  const objFabric = new THREE.MeshStandardMaterial({
    color: 0x8a1824,
    roughness: 0.86,
    metalness: 0.04,
  });

  const objBookPrimary = new THREE.MeshStandardMaterial({
    color: 0x8f1d28,
    roughness: 0.46,
    metalness: 0.14,
  });

  const objBookSecondary = new THREE.MeshStandardMaterial({
    color: 0x1e3a6d,
    roughness: 0.5,
    metalness: 0.14,
  });

  const objBookTertiary = new THREE.MeshStandardMaterial({
    color: 0x262228,
    roughness: 0.46,
    metalness: 0.16,
  });

  const objMetal = new THREE.MeshStandardMaterial({
    color: 0xd4a442,
    roughness: 0.24,
    metalness: 0.88,
  });

  const objGold = new THREE.MeshStandardMaterial({
    color: 0xf4c44e,
    emissive: new THREE.Color(0x523400),
    emissiveIntensity: 0.35,
    roughness: 0.18,
    metalness: 0.92,
  });

  const chasubleSilk = new THREE.MeshStandardMaterial({
    color: 0xfbf6e8,
    emissive: new THREE.Color(0x2a1f0a),
    emissiveIntensity: 0.16,
    roughness: 0.42,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });

  const all: THREE.Material[] = [
    floor,
    carpet,
    oak,
    oakDark,
    stone,
    stoneTrim,
    stainedGlass,
    brass,
    gold,
    crimsonVelvet,
    cassockBlack,
    sashBurgundy,
    whiteCollar,
    semScapular,
    semMantle,
    semHood,
    semRosary,
    semButtons,
    seminaristaShoe,
    skin,
    hairDark,
    hairSilver,
    bookCrimson,
    bookNavy,
    bookBlack,
    paper,
    candleFlame,
    shadowMat,
    shieldAura,
    magnetAura,
    bootsAura,
    sandTerrain,
    sandRoad,
    grassTerrain,
    cobbleRoad,
    whiteMarble,
    lapisBlue,
    lapisVault,
    purpleVelvet,
    terracotta,
    cypressGreen,
    orangeFruit,
    romanBrick,
    darkMarble,
    waterPool,
    desidiaCloak,
    desidiaHood,
    desidiaSkin,
    desidiaGlow,
    desidiaIron,
    desidiaLabelMat,
    laneStudMat,
    objWood,
    objWoodDark,
    objFabric,
    objBookPrimary,
    objBookSecondary,
    objBookTertiary,
    objMetal,
    objGold,
    chasubleSilk,
  ];

  return {
    floor,
    carpet,
    oak,
    oakDark,
    stone,
    stoneTrim,
    stainedGlass,
    brass,
    gold,
    crimsonVelvet,
    cassockBlack,
    sashBurgundy,
    whiteCollar,
    semScapular,
    semMantle,
    semHood,
    semRosary,
    semButtons,
    seminaristaShoe,
    skin,
    hairDark,
    hairSilver,
    bookCrimson,
    bookNavy,
    bookBlack,
    paper,
    candleFlame,
    shadowMat,
    shieldAura,
    magnetAura,
    bootsAura,
    sandTerrain,
    sandRoad,
    grassTerrain,
    cobbleRoad,
    whiteMarble,
    lapisBlue,
    lapisVault,
    purpleVelvet,
    terracotta,
    cypressGreen,
    orangeFruit,
    romanBrick,
    darkMarble,
    waterPool,
    desidiaCloak,
    desidiaHood,
    desidiaSkin,
    desidiaGlow,
    desidiaIron,
    desidiaLabelMat,
    laneStudMat,
    objWood,
    objWoodDark,
    objFabric,
    objBookPrimary,
    objBookSecondary,
    objBookTertiary,
    objMetal,
    objGold,
    chasubleSilk,
    dispose: () => {
      all.forEach((m) => m.dispose());
    },
  };
}

function enableShadows(group: THREE.Object3D, cast = true, receive = true): void {
  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

export function applySeminaristaSkin(
  mats: MaterialLibrary,
  skin: SeminaristaSkin,
  rig?: CharacterRig,
): void {
  mats.cassockBlack.color.setHex(skin.cassockHex);
  mats.sashBurgundy.color.setHex(skin.sashHex);
  mats.whiteCollar.color.setHex(skin.collarHex);
  mats.semScapular.color.setHex(skin.scapularHex);
  mats.semMantle.color.setHex(skin.mantleHex);
  mats.semHood.color.setHex(skin.hoodHex);
  mats.semRosary.color.setHex(skin.rosaryHex);
  mats.semButtons.color.setHex(skin.buttonHex);
  mats.seminaristaShoe.color.setHex(skin.shoeHex);
  mats.skin.color.setHex(skin.skinHex);
  mats.hairDark.color.setHex(skin.hairHex);

  if (rig) {
    if (rig.collarMesh) rig.collarMesh.visible = skin.showCollar;
    if (rig.scapularGroup) rig.scapularGroup.visible = skin.showScapular;
    if (rig.mantleGroup) rig.mantleGroup.visible = skin.showMantle;
    if (rig.hoodCollarGroup) rig.hoodCollarGroup.visible = skin.showHood && !skin.hoodUp;
    if (rig.hoodUpGroup) rig.hoodUpGroup.visible = skin.showHood && skin.hoodUp;
    if (rig.rosaryGroup) rig.rosaryGroup.visible = skin.showRosary;
    if (rig.buttonsGroup) rig.buttonsGroup.visible = skin.showButtons;
  }
}

export function applyDesidiaSkin(mats: MaterialLibrary, skin: DesidiaSkin): void {
  mats.desidiaCloak.color.setHex(skin.cloakHex);
  mats.desidiaHood.color.setHex(skin.hoodHex);
  mats.desidiaSkin.color.setHex(skin.skinHex);
  mats.desidiaGlow.color.setHex(skin.glowHex);
  mats.desidiaGlow.emissive.setHex(skin.emissiveHex);
  mats.desidiaIron.color.setHex(skin.ironHex);
}

export function applyObjectSkin(mats: MaterialLibrary, skin: ObjectSkin): void {
  mats.objWood.color.setHex(skin.woodHex);
  mats.objWoodDark.color.setHex(skin.woodDarkHex);
  mats.objFabric.color.setHex(skin.fabricHex);
  mats.objBookPrimary.color.setHex(skin.bookPrimaryHex);
  mats.objBookSecondary.color.setHex(skin.bookSecondaryHex);
  mats.objBookTertiary.color.setHex(skin.bookTertiaryHex);
  mats.objMetal.color.setHex(skin.metalHex);
  mats.objGold.color.setHex(skin.goldHex);
}

/**
 * Composite articulated Seminarista runner rig grounded at y = 0
 * with elbow & knee joints + secondary habit cloth pivots
 */
export function createSeminaristaModel(mats: MaterialLibrary): CharacterRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 1.32), mats.shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  const makeArticulatedLeg = (xOffset: number) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(xOffset, 0.58, 0);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.078, 0.25, 10),
      mats.cassockBlack,
    );
    thigh.position.y = -0.125;

    const shinGroup = new THREE.Group();
    shinGroup.position.set(0, -0.25, 0);
    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.074, 0.064, 0.24, 10),
      mats.cassockBlack,
    );
    shin.position.y = -0.12;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.095, 0.28), mats.seminaristaShoe);
    shoe.position.set(0, -0.26, -0.05);
    shinGroup.add(shin, shoe);

    legGroup.add(thigh, shinGroup);
    return { legGroup, shinGroup };
  };

  const { legGroup: leftLeg, shinGroup: leftShin } = makeArticulatedLeg(-0.14);
  const { legGroup: rightLeg, shinGroup: rightShin } = makeArticulatedLeg(0.14);
  bodyPivot.add(leftLeg, rightLeg);

  const cassockSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.37, 0.72, 16),
    mats.cassockBlack,
  );
  cassockSkirt.position.y = 0.62;
  bodyPivot.add(cassockSkirt);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.23, 0.56, 14),
    mats.cassockBlack,
  );
  torso.position.y = 1.24;
  bodyPivot.add(torso);

  const sash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.248, 0.252, 0.12, 14),
    mats.sashBurgundy,
  );
  sash.position.y = 0.99;
  const sashTail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.03), mats.sashBurgundy);
  sashTail.position.set(-0.2, 0.78, 0.12);
  sashTail.rotation.z = 0.08;
  bodyPivot.add(sash, sashTail);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.155, 0.09, 14),
    mats.whiteCollar,
  );
  collar.position.y = 1.54;
  bodyPivot.add(collar);

  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.02), mats.gold);
  crossV.position.set(0, 1.33, -0.275);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.026, 0.02), mats.gold);
  crossH.position.set(0, 1.36, -0.275);
  bodyPivot.add(crossV, crossH);

  // Congregation Scapular
  const scapularGroup = new THREE.Group();
  const scapYoke = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.5), mats.semScapular);
  scapYoke.position.set(0, 1.525, 0);
  const scapFrontTop = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.56, 0.035), mats.semScapular);
  scapFrontTop.position.set(0, 1.24, -0.245);
  const scapFrontBot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.66, 0.035), mats.semScapular);
  scapFrontBot.position.set(0, 0.63, -0.302);
  scapFrontBot.rotation.x = -0.16;
  const scapBackTop = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.56, 0.035), mats.semScapular);
  scapBackTop.position.set(0, 1.24, 0.245);
  const scapBackBot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.66, 0.035), mats.semScapular);
  scapBackBot.position.set(0, 0.63, 0.302);
  scapBackBot.rotation.x = 0.16;
  scapularGroup.add(scapYoke, scapFrontTop, scapFrontBot, scapBackTop, scapBackBot);
  scapularGroup.visible = false;
  bodyPivot.add(scapularGroup);

  // Choral Mantle
  const mantleGroup = new THREE.Group();
  const shoulderCape = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.39, 0.28, 16),
    mats.semMantle,
  );
  shoulderCape.position.set(0, 1.43, 0.04);
  const backCloak = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.12, 0.06), mats.semMantle);
  backCloak.position.set(0, 0.84, 0.315);
  backCloak.rotation.x = 0.09;
  const sideWingL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.08, 0.32), mats.semMantle);
  sideWingL.position.set(-0.31, 0.84, 0.14);
  sideWingL.rotation.z = -0.07;
  const sideWingR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.08, 0.32), mats.semMantle);
  sideWingR.position.set(0.31, 0.84, 0.14);
  sideWingR.rotation.z = 0.07;
  mantleGroup.add(shoulderCape, backCloak, sideWingL, sideWingR);
  mantleGroup.visible = false;
  bodyPivot.add(mantleGroup);

  // Lowered Monastic Hood
  const hoodCollarGroup = new THREE.Group();
  const hoodRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.06, 10, 18), mats.semHood);
  hoodRing.rotation.x = Math.PI / 2 + 0.18;
  hoodRing.position.set(0, 1.53, 0.02);
  const hoodTail = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.28, 10), mats.semHood);
  hoodTail.position.set(0, 1.41, 0.24);
  hoodTail.rotation.x = -Math.PI * 0.62;
  hoodCollarGroup.add(hoodRing, hoodTail);
  hoodCollarGroup.visible = false;
  bodyPivot.add(hoodCollarGroup);

  // Franciscan / Augustinian knotted cord & hanging rosary
  const rosaryGroup = new THREE.Group();
  const cordHang = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.56, 8),
    mats.sashBurgundy,
  );
  cordHang.position.set(-0.24, 0.68, -0.08);
  rosaryGroup.add(cordHang);
  for (const ky of [0.76, 0.62, 0.48]) {
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), mats.sashBurgundy);
    knot.position.set(-0.24, ky, -0.08);
    rosaryGroup.add(knot);
  }
  const rosaryStrand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.52, 8),
    mats.semRosary,
  );
  rosaryStrand.position.set(0.25, 0.7, -0.1);
  const rCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.085, 0.018), mats.semRosary);
  rCrossV.position.set(0.25, 0.41, -0.1);
  const rCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.018), mats.semRosary);
  rCrossH.position.set(0.25, 0.43, -0.1);
  rosaryGroup.add(rosaryStrand, rCrossV, rCrossH);
  rosaryGroup.visible = false;
  bodyPivot.add(rosaryGroup);

  // Cassock front button row
  const buttonsGroup = new THREE.Group();
  const btnGeo = new THREE.SphereGeometry(0.018, 6, 6);
  for (let i = 0; i < 6; i++) {
    const btn = new THREE.Mesh(btnGeo, mats.semButtons);
    btn.position.set(0, 1.44 - i * 0.13, -0.258 - (i > 3 ? 0.025 : 0));
    buttonsGroup.add(btn);
  }
  bodyPivot.add(buttonsGroup);

  const head = new THREE.Group();
  head.position.set(0, 1.72, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), mats.skin);
  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.198, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    mats.hairDark,
  );
  hairTop.rotation.x = 0.15;
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.16), mats.hairDark);
  hairBack.position.set(0, -0.02, 0.1);
  head.add(skull, hairTop, hairBack);

  const hoodUpGroup = new THREE.Group();
  const hoodDome = new THREE.Mesh(new THREE.SphereGeometry(0.232, 14, 12), mats.semHood);
  hoodDome.position.set(0, 0.03, 0.045);
  const hoodPeak = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.28, 12), mats.semHood);
  hoodPeak.position.set(0, 0.18, 0.1);
  hoodPeak.rotation.x = -0.35;
  const hoodRim = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.035, 8, 16), mats.semHood);
  hoodRim.position.set(0, 0.01, -0.09);
  hoodUpGroup.add(hoodDome, hoodPeak, hoodRim);
  hoodUpGroup.visible = false;
  head.add(hoodUpGroup);
  bodyPivot.add(head);

  const makeArticulatedArm = (xOffset: number) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(xOffset, 1.44, 0);

    const upperSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.08, 0.23, 10),
      mats.cassockBlack,
    );
    upperSleeve.position.y = -0.115;

    const forearmGroup = new THREE.Group();
    forearmGroup.position.set(0, -0.22, 0);
    const lowerSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.078, 0.072, 0.22, 10),
      mats.cassockBlack,
    );
    lowerSleeve.position.y = -0.11;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), mats.skin);
    hand.position.y = -0.24;
    forearmGroup.add(lowerSleeve, hand);

    armGroup.add(upperSleeve, forearmGroup);
    return { armGroup, forearmGroup };
  };

  const { armGroup: leftArm, forearmGroup: leftForearm } = makeArticulatedArm(-0.32);
  const { armGroup: rightArm, forearmGroup: rightForearm } = makeArticulatedArm(0.32);
  bodyPivot.add(leftArm, rightArm);

  // Wearable Priestly Chasuble & Stole (vested during Level 10 Ordination Finale)
  const chasubleGroup = createChasubleMeshGroup(mats);
  chasubleGroup.visible = false;
  bodyPivot.add(chasubleGroup);

  // Golden Eucharistic Chalice held in right hand after ordination
  const priestChalice = new THREE.Group();
  priestChalice.position.set(0, -0.24, -0.09);
  const chFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.085, 0.14, 12), mats.gold);
  chFoot.position.y = -0.03;
  const chCup = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.04, 0.13, 14), mats.gold);
  chCup.position.y = 0.085;
  const chHost = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.018, 16), mats.paper);
  chHost.rotation.x = Math.PI / 2;
  chHost.position.y = 0.21;
  priestChalice.add(chFoot, chCup, chHost);
  priestChalice.visible = false;
  rightForearm.add(priestChalice);

  enableShadows(bodyPivot, true, true);
  return {
    group,
    bodyPivot,
    head,
    leftArm,
    rightArm,
    leftForearm,
    rightForearm,
    leftLeg,
    rightLeg,
    leftShin,
    rightShin,
    cassockSkirt,
    shadow,
    collarMesh: collar,
    scapularGroup,
    mantleGroup,
    hoodCollarGroup,
    hoodUpGroup,
    rosaryGroup,
    buttonsGroup,
    sashTail,
    chasubleGroup,
    priestChalice,
  };
}

export function createChasubleMeshGroup(mats: MaterialLibrary): THREE.Group {
  const chasuble = new THREE.Group();

  // Golden neckband collar
  const neckGold = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.032, 8, 20), mats.gold);
  neckGold.rotation.x = Math.PI / 2;
  neckGold.position.y = 1.545;
  chasuble.add(neckGold);

  // Draped shoulder yoke
  const shoulderCape = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.4, 0.19, 18, 1, false),
    mats.chasubleSilk,
  );
  shoulderCape.position.set(0, 1.46, 0);
  shoulderCape.scale.z = 0.84;
  chasuble.add(shoulderCape);

  // Front & back curved gothic panels (sides open for arms)
  const frontPanel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.265, 0.405, 0.94, 16, 1, false, Math.PI * 0.72, Math.PI * 0.56),
    mats.chasubleSilk,
  );
  frontPanel.position.y = 1.07;
  const backPanel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.265, 0.405, 0.94, 16, 1, false, -Math.PI * 0.28, Math.PI * 0.56),
    mats.chasubleSilk,
  );
  backPanel.position.y = 1.07;
  chasuble.add(frontPanel, backPanel);

  // Front & back golden hem trim arcs
  const frontTrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.408, 0.055, 16, 1, true, Math.PI * 0.72, Math.PI * 0.56),
    mats.gold,
  );
  frontTrim.position.y = 0.625;
  const backTrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.408, 0.055, 16, 1, true, -Math.PI * 0.28, Math.PI * 0.56),
    mats.gold,
  );
  backTrim.position.y = 0.625;
  chasuble.add(frontTrim, backTrim);

  // Front golden liturgical cross orphrey (tilted cleanly to match panel slope)
  const frontOrphreyV = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.84, 0.03), mats.gold);
  frontOrphreyV.position.set(0, 1.05, -0.34);
  frontOrphreyV.rotation.x = 0.145;
  const frontOrphreyH = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.075, 0.03), mats.gold);
  frontOrphreyH.position.set(0, 1.29, -0.305);
  frontOrphreyH.rotation.x = 0.145;
  chasuble.add(frontOrphreyV, frontOrphreyH);

  // Back golden cross orphrey
  const backOrphreyV = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.84, 0.03), mats.gold);
  backOrphreyV.position.set(0, 1.05, 0.34);
  backOrphreyV.rotation.x = -0.145;
  const backOrphreyH = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.075, 0.03), mats.gold);
  backOrphreyH.position.set(0, 1.29, 0.305);
  backOrphreyH.rotation.x = -0.145;
  chasuble.add(backOrphreyV, backOrphreyH);

  // Priestly stole ribbons peeking below the front hem
  for (const sx of [-0.11, 0.11]) {
    const stoleEnd = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.025), mats.gold);
    stoleEnd.position.set(sx, 0.54, -0.34);
    stoleEnd.rotation.z = sx < 0 ? 0.08 : -0.08;
    chasuble.add(stoleEnd);
  }

  return chasuble;
}

/**
 * Composite articulated "Desidia Espiritual" pursuer rig
 * with elbow & knee joints, swinging iron chain, and pulsing hourglass
 */
export function createDesidiaModel(mats: MaterialLibrary): CharacterRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);
  group.scale.setScalar(1.16);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), mats.shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  const makeArticulatedLeg = (xOffset: number) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(xOffset, 0.58, 0);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.084, 0.25, 10),
      mats.desidiaCloak,
    );
    thigh.position.y = -0.125;

    const shinGroup = new THREE.Group();
    shinGroup.position.set(0, -0.25, 0);
    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.068, 0.24, 10),
      mats.desidiaCloak,
    );
    shin.position.y = -0.12;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.3), mats.desidiaIron);
    boot.position.set(0, -0.26, -0.05);
    shinGroup.add(shin, boot);

    legGroup.add(thigh, shinGroup);
    return { legGroup, shinGroup };
  };

  const { legGroup: leftLeg, shinGroup: leftShin } = makeArticulatedLeg(-0.15);
  const { legGroup: rightLeg, shinGroup: rightShin } = makeArticulatedLeg(0.15);
  bodyPivot.add(leftLeg, rightLeg);

  const cassockSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.44, 0.78, 16),
    mats.desidiaCloak,
  );
  cassockSkirt.position.y = 0.62;
  bodyPivot.add(cassockSkirt);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.25, 0.58, 14),
    mats.desidiaCloak,
  );
  torso.position.y = 1.24;
  bodyPivot.add(torso);

  const mantle = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.34, 14, 1, true),
    mats.desidiaHood,
  );
  mantle.position.y = 1.44;
  const chainSash = new THREE.Mesh(
    new THREE.TorusGeometry(0.29, 0.04, 8, 18),
    mats.desidiaIron,
  );
  chainSash.position.y = 1.06;
  chainSash.rotation.set(Math.PI / 2 + 0.28, 0, 0.22);
  bodyPivot.add(mantle, chainSash);

  const head = new THREE.Group();
  head.position.set(0, 1.72, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), mats.desidiaSkin);
  const hoodBack = new THREE.Mesh(new THREE.SphereGeometry(0.245, 14, 12), mats.desidiaHood);
  hoodBack.position.set(0, 0.02, 0.05);
  const hoodPeak = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.36, 12), mats.desidiaHood);
  hoodPeak.position.set(0, 0.22, 0.12);
  hoodPeak.rotation.x = -0.42;

  const eyeGeo = new THREE.SphereGeometry(0.036, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, mats.desidiaGlow);
  eyeL.position.set(-0.07, 0.02, -0.17);
  const eyeR = new THREE.Mesh(eyeGeo, mats.desidiaGlow);
  eyeR.position.set(0.07, 0.02, -0.17);
  head.add(skull, hoodBack, hoodPeak, eyeL, eyeR);
  bodyPivot.add(head);

  const makeArticulatedArm = (xOffset: number) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(xOffset, 1.44, 0);

    const upperSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.11, 0.24, 10),
      mats.desidiaHood,
    );
    upperSleeve.position.y = -0.12;

    const forearmGroup = new THREE.Group();
    forearmGroup.position.set(0, -0.23, 0);
    const lowerSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.12, 0.23, 10),
      mats.desidiaHood,
    );
    lowerSleeve.position.y = -0.11;
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 12), mats.desidiaIron);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.2;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), mats.desidiaSkin);
    hand.position.y = -0.25;
    forearmGroup.add(lowerSleeve, cuff, hand);

    armGroup.add(upperSleeve, forearmGroup);
    return { armGroup, forearmGroup };
  };

  const { armGroup: leftArm, forearmGroup: leftForearm } = makeArticulatedArm(-0.35);
  const { armGroup: rightArm, forearmGroup: rightForearm } = makeArticulatedArm(0.35);
  bodyPivot.add(leftArm, rightArm);

  // Heavy hourglass of wasted time held in right hand
  const hourglassGroup = new THREE.Group();
  hourglassGroup.position.set(0, -0.3, -0.14);
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12), mats.desidiaIron);
  topCap.position.y = 0.16;
  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12), mats.desidiaIron);
  botCap.position.y = -0.16;
  const topBulb = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 10), mats.desidiaGlow);
  topBulb.rotation.x = Math.PI;
  topBulb.position.y = 0.07;
  const botBulb = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 10), mats.desidiaGlow);
  botBulb.position.y = -0.07;
  hourglassGroup.add(topCap, botCap, topBulb, botBulb);
  rightForearm.add(hourglassGroup);

  // Trailing heavy iron chain link from left wrist
  const chainLink = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.36, 8),
    mats.desidiaIron,
  );
  chainLink.position.set(0, -0.4, 0.06);
  const shackleWeight = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mats.desidiaIron);
  shackleWeight.position.set(0, -0.6, 0.08);
  leftForearm.add(chainLink, shackleWeight);

  const footAura = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.025, 8, 24),
    mats.desidiaGlow,
  );
  footAura.rotation.x = Math.PI / 2;
  footAura.position.y = 0.04;
  group.add(footAura);

  const labelSprite = new THREE.Sprite(mats.desidiaLabelMat);
  labelSprite.position.set(0, 2.18, 0);
  labelSprite.scale.set(1.08, 0.27, 1);
  group.add(labelSprite);

  enableShadows(bodyPivot, true, true);
  return {
    group,
    bodyPivot,
    head,
    leftArm,
    rightArm,
    leftForearm,
    rightForearm,
    leftLeg,
    rightLeg,
    leftShin,
    rightShin,
    cassockSkirt,
    shadow,
    labelSprite,
    hourglassGroup,
    footAura,
  };
}

function addLaneTracks(
  seg: THREE.Group,
  mats: MaterialLibrary,
  floorMat: THREE.Material,
  runnerMat: THREE.Material,
  trimMat: THREE.Material,
  len: number,
  wideTerrainMat?: THREE.Material,
): void {
  if (wideTerrainMat) {
    const terrain = new THREE.Mesh(new THREE.PlaneGeometry(92, len), wideTerrainMat);
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.set(0, -0.05, 0);
    terrain.receiveShadow = true;
    seg.add(terrain);
  }

  const road = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.2, len), floorMat);
  road.position.set(0, -0.1, 0);
  road.receiveShadow = true;
  seg.add(road);

  const sideCurbGeo = new THREE.BoxGeometry(0.32, 0.14, len);
  for (const sx of [-3.94, 3.94]) {
    const sideCurb = new THREE.Mesh(sideCurbGeo, trimMat);
    sideCurb.position.set(sx, 0.07, 0);
    sideCurb.receiveShadow = true;
    seg.add(sideCurb);
  }

  const runner = new THREE.Mesh(new THREE.PlaneGeometry(2.15, len), runnerMat);
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0, 0.025, 0);
  runner.receiveShadow = true;
  seg.add(runner);

  const stripGeo = new THREE.PlaneGeometry(0.1, len);
  const studGeo = new THREE.BoxGeometry(0.12, 0.035, 0.38);
  for (const x of [-1.25, 1.25]) {
    const strip = new THREE.Mesh(stripGeo, trimMat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(x, 0.022, 0);
    seg.add(strip);

    for (const sz of [-4.0, 0, 4.0]) {
      const stud = new THREE.Mesh(studGeo, mats.laneStudMat);
      stud.position.set(x, 0.03, sz);
      seg.add(stud);
    }
  }
}

function addCypressTree(
  seg: THREE.Group,
  mats: MaterialLibrary,
  x: number,
  z: number,
  height = 5.2,
): void {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.4, 8), mats.oakDark);
  trunk.position.set(x, 0.7, z);
  const foliage1 = new THREE.Mesh(
    new THREE.ConeGeometry(0.95, height * 0.72, 10),
    mats.cypressGreen,
  );
  foliage1.position.set(x, 1.2 + height * 0.34, z);
  const foliage2 = new THREE.Mesh(
    new THREE.ConeGeometry(0.65, height * 0.48, 10),
    mats.cypressGreen,
  );
  foliage2.position.set(x, 1.55 + height * 0.62, z);
  seg.add(trunk, foliage1, foliage2);
}

function addVaultArch(
  seg: THREE.Group,
  mat: THREE.Material,
  spanWidth: number,
  baseY: number,
  z: number,
  thickness = 0.55,
): void {
  const archGroup = new THREE.Group();
  const radius = spanWidth / 2;
  const arc = new THREE.Mesh(
    new THREE.TorusGeometry(radius, thickness * 0.52, 10, 22, Math.PI),
    mat,
  );
  arc.position.set(0, baseY, z);
  archGroup.add(arc);
  seg.add(archGroup);
}

function addSanctuaryLamp(
  seg: THREE.Group,
  mats: MaterialLibrary,
  x: number,
  y: number,
  z: number,
): void {
  const lampGroup = new THREE.Group();
  lampGroup.name = 'sway_lamp';
  lampGroup.position.set(x, y + 1.0, z);

  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 6), mats.brass);
  chain.position.set(0, -0.5, 0);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.1, 0.2, 10), mats.brass);
  bowl.position.set(0, -1.0, 0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.024, 6, 16), mats.gold);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, -0.92, 0);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mats.candleFlame);
  glow.name = 'flicker_flame';
  glow.position.set(0, -0.84, 0);
  lampGroup.add(chain, bowl, ring, glow);
  seg.add(lampGroup);
}

/**
 * Builds one of 10 distinct high-detail 3D environment segments matching each catechetical level
 */
export function createEnvironmentSegment(
  theme: EnvironmentTheme,
  mats: MaterialLibrary,
): THREE.Group {
  const seg = new THREE.Group();
  const len = CORRIDOR_SEGMENT_LENGTH;
  const halfW = 4.65;

  switch (theme) {
    // 1. KERIGMA: Camino de Emaús (Sunlit Judean stone road, wayside lantern shrines, dunes, cypresses)
    case 'desert_road': {
      addLaneTracks(
        seg,
        mats,
        mats.sandRoad,
        mats.terracotta,
        mats.stoneTrim,
        len,
        mats.sandTerrain,
      );
      for (const side of [-1, 1]) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.34, len), mats.stoneTrim);
        curb.position.set(side * (halfW + 0.16), 0.17, 0);
        seg.add(curb);

        // Wayside stone lantern shrine
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.65, 0.42), mats.stone);
        post.position.set(side * (halfW + 0.72), 0.825, -3);
        const lanternBox = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.24, 0.36, 8),
          mats.candleFlame,
        );
        lanternBox.name = 'flicker_flame';
        lanternBox.position.set(side * (halfW + 0.72), 1.82, -3);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.32, 4), mats.terracotta);
        cap.rotation.y = Math.PI / 4;
        cap.position.set(side * (halfW + 0.72), 2.15, -3);

        // Clustered clay amphorae & desert sandstone dunes/boulders
        const jar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.75, 10), mats.terracotta);
        jar1.position.set(side * (halfW + 0.65), 0.37, 2.5);
        const jar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.52, 10), mats.stoneTrim);
        jar2.position.set(side * (halfW + 1.05), 0.26, 2.9);

        const dune = new THREE.Mesh(
          new THREE.SphereGeometry(4.2, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45),
          mats.sandTerrain,
        );
        dune.scale.set(1.4, 0.45, 1.8);
        dune.position.set(side * (halfW + 11.5), -0.35, -1.5);

        const ruinPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 4.4, 10), mats.stone);
        ruinPillar.position.set(side * (halfW + 7.2), 2.2, -2.5);
        const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5, 0), mats.sandRoad);
        boulder.position.set(side * (halfW + 9.8), 0.55, 3.0);

        seg.add(post, lanternBox, cap, jar1, jar2, dune, ruinPillar, boulder);
        addCypressTree(seg, mats, side * (halfW + 2.7), -1.5, 5.8);
        addCypressTree(seg, mats, side * (halfW + 5.6), 3.4, 4.9);
      }
      break;
    }

    // 2. SACRAMENTOS: Nave Bautismal (Arched rib vaults, stained-glass lancets, carved marble fonts)
    case 'baptistry_nave': {
      addLaneTracks(seg, mats, mats.floor, mats.carpet, mats.brass, len);
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7.2, len), mats.stone);
        wall.position.set(side * (halfW + 0.25), 3.6, 0);
        const wainscot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.55, len), mats.oak);
        wainscot.position.set(side * (halfW + 0.23), 0.775, 0);
        const cornice = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.22, len), mats.stoneTrim);
        cornice.position.set(side * (halfW + 0.18), 1.62, 0);
        const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 2.3), mats.stoneTrim);
        windowFrame.position.set(side * (halfW - 0.04), 3.9, 0);
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 3.15), mats.stainedGlass);
        glass.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
        glass.position.set(side * (halfW - 0.15), 3.9, 0);

        // Octagonal marble baptismal font with golden rim & glowing water
        const fontPedestal = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.34, 0.9, 8),
          mats.whiteMarble,
        );
        fontPedestal.position.set(side * (halfW - 0.58), 0.45, 2.2);
        const fontBasin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.54, 0.36, 0.3, 8),
          mats.whiteMarble,
        );
        fontBasin.position.set(side * (halfW - 0.58), 1.0, 2.2);
        const fontRim = new THREE.Mesh(
          new THREE.TorusGeometry(0.52, 0.035, 6, 16),
          mats.gold,
        );
        fontRim.rotation.x = Math.PI / 2;
        fontRim.position.set(side * (halfW - 0.58), 1.15, 2.2);
        const water = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.04, 12), mats.waterPool);
        water.position.set(side * (halfW - 0.58), 1.13, 2.2);

        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 5.2, 12), mats.stoneTrim);
        col.position.set(side * (halfW - 0.22), 2.6, -len / 2);
        const colCap = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.28, 0.88), mats.gold);
        colCap.position.set(side * (halfW - 0.22), 5.25, -len / 2);

        seg.add(
          wall,
          wainscot,
          cornice,
          windowFrame,
          glass,
          fontPedestal,
          fontBasin,
          fontRim,
          water,
          col,
          colCap,
        );
        addSanctuaryLamp(seg, mats, side * (halfW - 1.05), 4.6, 0);
      }
      addVaultArch(seg, mats.stoneTrim, halfW * 2 - 0.4, 5.25, -len / 2, 0.52);
      const vaultRoof = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2 + 0.8, len), mats.oakDark);
      vaultRoof.rotation.x = Math.PI / 2;
      vaultRoof.position.set(0, 7.2, 0);
      seg.add(vaultRoof);
      break;
    }

    // 3. MANDAMIENTOS Y MORAL: Claustro de los Naranjos (Arched colonnade, tiled terracotta roof, orange grove)
    case 'cloister_courtyard': {
      addLaneTracks(seg, mats, mats.floor, mats.stoneTrim, mats.brass, len, mats.grassTerrain);
      for (const side of [-1, 1]) {
        for (const pz of [-4, 2]) {
          const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.3, 0.68), mats.stoneTrim);
          base.position.set(side * (halfW + 0.15), 0.78, pz);
          const pillar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.24, 0.28, 3.2, 12),
            mats.whiteMarble,
          );
          pillar.position.set(side * (halfW + 0.15), 2.3, pz);
          const capital = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 0.68), mats.stone);
          capital.position.set(side * (halfW + 0.15), 3.92, pz);
          seg.add(base, pillar, capital);
        }

        // Curved arcade arch between cloister columns along Z
        const archRing = new THREE.Mesh(
          new THREE.TorusGeometry(2.75, 0.22, 8, 16, Math.PI),
          mats.stoneTrim,
        );
        archRing.rotation.y = Math.PI / 2;
        archRing.position.set(side * (halfW + 0.15), 3.7, -1);
        seg.add(archRing);

        const arcadeLintel = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.5, len), mats.stone);
        arcadeLintel.position.set(side * (halfW + 0.15), 4.4, 0);
        const roofEave = new THREE.Mesh(
          new THREE.BoxGeometry(2.05, 0.24, len),
          mats.terracotta,
        );
        roofEave.position.set(side * (halfW + 0.72), 4.78, 0);
        roofEave.rotation.z = side * -0.22;
        const lowParapet = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.72, len), mats.stoneTrim);
        lowParapet.position.set(side * (halfW + 0.15), 0.36, 0);
        seg.add(arcadeLintel, roofEave, lowParapet);

        // Lush orange tree in terracotta planter outside arcade
        const planter = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.55, 1.45), mats.terracotta);
        planter.position.set(side * (halfW + 2.45), 0.275, -1);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.6, 8), mats.oakDark);
        trunk.position.set(side * (halfW + 2.45), 1.2, -1);
        const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.22, 12, 10), mats.cypressGreen);
        canopy.position.set(side * (halfW + 2.45), 2.55, -1);
        seg.add(planter, trunk, canopy);
        for (const [ox, oy, oz] of [
          [0.52, 2.38, 0.42],
          [-0.48, 2.68, -0.35],
          [0.22, 2.98, -0.52],
          [-0.25, 2.18, 0.55],
          [0.05, 2.45, 0.68],
        ]) {
          const orange = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), mats.orangeFruit);
          orange.position.set(side * (halfW + 2.45) + ox, oy, -1 + oz);
          seg.add(orange);
        }

        addCypressTree(seg, mats, side * (halfW + 6.4), 3.0, 5.4);
      }
      break;
    }

    // 4. SAGRADA ESCRITURA: Gran Scriptorium (Vaulted oak gallery, tall codex bays, brass ladders & reading lamps)
    case 'scriptorium_gallery': {
      addLaneTracks(seg, mats, mats.oak, mats.carpet, mats.gold, len);
      const bookMats = [mats.bookCrimson, mats.bookNavy, mats.bookBlack, mats.paper];
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7.0, len), mats.oakDark);
        wall.position.set(side * (halfW + 0.35), 3.5, 0);
        seg.add(wall);

        const bookcaseBack = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 5.4, len - 1.2),
          mats.oak,
        );
        bookcaseBack.position.set(side * (halfW - 0.1), 2.7, 0);
        const topCrown = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.25, len - 1.0),
          mats.gold,
        );
        topCrown.position.set(side * (halfW - 0.2), 5.5, 0);
        seg.add(bookcaseBack, topCrown);

        for (let shelfIdx = 0; shelfIdx < 4; shelfIdx++) {
          const sy = 0.8 + shelfIdx * 1.25;
          const shelf = new THREE.Mesh(
            new THREE.BoxGeometry(0.85, 0.1, len - 1.2),
            mats.oakDark,
          );
          shelf.position.set(side * (halfW - 0.2), sy, 0);
          seg.add(shelf);

          for (let b = -4; b <= 4; b += 2) {
            const bookBlock = new THREE.Mesh(
              new THREE.BoxGeometry(0.52, 0.78 + ((Math.abs(b) + shelfIdx) % 2) * 0.14, 1.35),
              bookMats[(Math.abs(b) + shelfIdx) % bookMats.length],
            );
            bookBlock.position.set(side * (halfW - 0.22), sy + 0.46, b * 1.05);
            seg.add(bookBlock);
          }
        }

        // Brass library ladder rail & leaning stile
        const ladderRail = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.035, len - 1.4, 8),
          mats.brass,
        );
        ladderRail.rotation.x = Math.PI / 2;
        ladderRail.position.set(side * (halfW - 0.72), 4.65, 0);
        seg.add(ladderRail);

        for (const railX of [-0.18, 0.18]) {
          const stile = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.03, 4.7, 8),
            mats.oak,
          );
          stile.position.set(side * (halfW - 0.88), 2.35, 2.4 + railX);
          stile.rotation.z = side * -0.07;
          seg.add(stile);
        }

        const brassLamp = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.26, 10), mats.brass);
        brassLamp.position.set(side * (halfW - 0.9), 3.6, -len / 2 + 1.2);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mats.candleFlame);
        bulb.name = 'flicker_flame';
        bulb.position.set(side * (halfW - 0.9), 3.45, -len / 2 + 1.2);
        seg.add(brassLamp, bulb);
      }
      addSanctuaryLamp(seg, mats, 0, 5.1, 0);
      addVaultArch(seg, mats.oak, halfW * 2 - 0.4, 5.35, -len / 2, 0.48);
      const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2 + 0.8, len), mats.oakDark);
      ceiling.rotation.x = Math.PI / 2;
      ceiling.position.set(0, 7.0, 0);
      seg.add(ceiling);
      break;
    }

    // 5. LITURGIA: Presbiterio de Vísperas (Candlelit dark marble, gilded arches, purple liturgical banners)
    case 'candle_sanctuary': {
      addLaneTracks(seg, mats, mats.darkMarble, mats.purpleVelvet, mats.gold, len);
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7.2, len), mats.darkMarble);
        wall.position.set(side * (halfW + 0.25), 3.6, 0);
        const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.4, 0.6), mats.stoneTrim);
        pilaster.position.set(side * (halfW - 0.15), 2.7, -len / 2);
        const banner = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.6, 1.6), mats.purpleVelvet);
        banner.position.set(side * (halfW - 0.1), 3.6, 0);
        const bannerTrim = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 1.68), mats.gold);
        bannerTrim.position.set(side * (halfW - 0.1), 1.85, 0);
        const bannerCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.14), mats.gold);
        bannerCrossV.position.set(side * (halfW - 0.12), 3.8, 0);
        const bannerCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.56), mats.gold);
        bannerCrossH.position.set(side * (halfW - 0.12), 4.0, 0);

        for (const cz of [-3, 3]) {
          const stand = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.22, 1.9, 10),
            mats.brass,
          );
          stand.position.set(side * (halfW - 0.55), 0.95, cz);
          const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.72), mats.brass);
          crossbar.position.set(side * (halfW - 0.55), 1.9, cz);
          seg.add(stand, crossbar);
          for (const dz of [-0.26, 0, 0.26]) {
            const cBody = new THREE.Mesh(
              new THREE.CylinderGeometry(0.045, 0.045, 0.34, 8),
              mats.paper,
            );
            cBody.position.set(side * (halfW - 0.55), 2.1, cz + dz);
            const flame = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.17, 8), mats.candleFlame);
            flame.name = 'flicker_flame';
            flame.position.set(side * (halfW - 0.55), 2.34, cz + dz);
            seg.add(cBody, flame);
          }
        }
        seg.add(wall, pilaster, banner, bannerTrim, bannerCrossV, bannerCrossH);
      }
      addSanctuaryLamp(seg, mats, 0, 5.1, 0);
      addVaultArch(seg, mats.gold, halfW * 2 - 0.4, 5.3, -len / 2, 0.44);
      const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2 + 0.8, len), mats.darkMarble);
      ceiling.rotation.x = Math.PI / 2;
      ceiling.position.set(0, 7.1, 0);
      seg.add(ceiling);
      break;
    }

    // 6. DOGMAS MARIANOS: Basílica Mariana Celestial (Veined marble columns, starry lapis vault, lily urns)
    case 'marian_basilica': {
      addLaneTracks(seg, mats, mats.whiteMarble, mats.lapisBlue, mats.gold, len);
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7.2, len), mats.whiteMarble);
        wall.position.set(side * (halfW + 0.25), 3.6, 0);
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.36, 5.3, 14),
          mats.whiteMarble,
        );
        col.position.set(side * (halfW - 0.22), 2.65, -len / 2);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.3, 0.82), mats.gold);
        cap.position.set(side * (halfW - 0.22), 5.35, -len / 2);

        const niche = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 3.0), mats.lapisVault);
        niche.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
        niche.position.set(side * (halfW - 0.05), 3.5, 0);
        const nicheFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, 1.95), mats.gold);
        nicheFrame.position.set(side * (halfW - 0.02), 3.5, 0);

        const urn = new THREE.Mesh(
          new THREE.CylinderGeometry(0.38, 0.22, 0.9, 12),
          mats.whiteMarble,
        );
        urn.position.set(side * (halfW - 0.52), 0.45, 2.0);
        const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), mats.paper);
        bloom.position.set(side * (halfW - 0.52), 1.02, 2.0);

        seg.add(wall, col, cap, nicheFrame, niche, urn, bloom);
      }
      addSanctuaryLamp(seg, mats, 0, 5.1, 0);
      addVaultArch(seg, mats.whiteMarble, halfW * 2 - 0.4, 5.35, -len / 2, 0.52);
      const vault = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2 + 0.8, len), mats.lapisVault);
      vault.rotation.x = Math.PI / 2;
      vault.position.set(0, 7.15, 0);
      seg.add(vault);
      break;
    }

    // 7. FILOSOFÍA ARISTOTÉLICO-TOMISTA: Pórtico de Aquino (Classical marble portico & rotating armillary spheres)
    case 'athenian_portico': {
      addLaneTracks(
        seg,
        mats,
        mats.whiteMarble,
        mats.stoneTrim,
        mats.gold,
        len,
        mats.grassTerrain,
      );
      for (const side of [-1, 1]) {
        const stylobate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.26, len), mats.stoneTrim);
        stylobate.position.set(side * (halfW + 0.25), 0.13, 0);
        seg.add(stylobate);

        for (const cz of [-4.5, 1.5]) {
          const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.32, 0.92), mats.whiteMarble);
          plinth.position.set(side * (halfW + 0.25), 0.36, cz);
          const shaft = new THREE.Mesh(
            new THREE.CylinderGeometry(0.28, 0.35, 4.3, 14),
            mats.whiteMarble,
          );
          shaft.position.set(side * (halfW + 0.25), 2.65, cz);
          const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.28, 0.98), mats.stoneTrim);
          abacus.position.set(side * (halfW + 0.25), 4.92, cz);
          seg.add(plinth, shaft, abacus);
        }
        const entablature = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.65, len),
          mats.whiteMarble,
        );
        entablature.position.set(side * (halfW + 0.25), 5.38, 0);
        const goldFrieze = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.14, len), mats.gold);
        goldFrieze.position.set(side * (halfW + 0.25), 5.12, 0);
        seg.add(entablature, goldFrieze);

        // Philosophical brass armillary sphere on marble pedestal
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.15, 0.85), mats.stoneTrim);
        ped.position.set(side * (halfW + 2.2), 0.575, -1.5);
        const armillaryGroup = new THREE.Group();
        armillaryGroup.name = 'spin_armillary';
        armillaryGroup.position.set(side * (halfW + 2.2), 1.65, -1.5);
        const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 8, 20), mats.brass);
        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 8, 20), mats.gold);
        ring2.rotation.y = Math.PI / 2;
        const coreSphere = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mats.lapisBlue);
        armillaryGroup.add(ring1, ring2, coreSphere);
        seg.add(ped, armillaryGroup);

        addCypressTree(seg, mats, side * (halfW + 5.2), 3.0, 5.6);
      }
      break;
    }

    // 8. TEOLOGÍA CATÓLICA: Galería Alta Gótica (Soaring pointed gothic ribs, stained-glass rose & lancets)
    case 'cathedral_catwalk': {
      addLaneTracks(seg, mats, mats.floor, mats.crimsonVelvet, mats.gold, len);
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7.6, len), mats.darkMarble);
        wall.position.set(side * (halfW + 0.25), 3.8, 0);
        const glassFrame = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.55, 2.9), mats.stoneTrim);
        glassFrame.position.set(side * (halfW - 0.02), 4.1, 0);
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 4.2), mats.stainedGlass);
        glass.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
        glass.position.set(side * (halfW - 0.14), 4.1, 0);
        const tapestry = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.2, 1.4), mats.crimsonVelvet);
        tapestry.position.set(side * (halfW - 0.14), 1.25, 3.2);
        const tapestryTrim = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 1.44), mats.gold);
        tapestryTrim.position.set(side * (halfW - 0.14), 0.2, 3.2);
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 5.6, 8), mats.stoneTrim);
        pillar.position.set(side * (halfW - 0.2), 2.8, -len / 2);
        seg.add(wall, glassFrame, glass, tapestry, tapestryTrim, pillar);
      }
      addSanctuaryLamp(seg, mats, 0, 5.4, 0);
      addVaultArch(seg, mats.stoneTrim, halfW * 2 - 0.4, 5.5, -len / 2, 0.5);
      const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2 + 0.8, len), mats.darkMarble);
      ceiling.rotation.x = Math.PI / 2;
      ceiling.position.set(0, 7.5, 0);
      seg.add(ceiling);
      break;
    }

    // 9. HISTORIA DE LA IGLESIA: Vía Romana (Basalt cobbles, Roman brick arcade arches, blazing braziers)
    case 'roman_via': {
      addLaneTracks(
        seg,
        mats,
        mats.cobbleRoad,
        mats.romanBrick,
        mats.stoneTrim,
        len,
        mats.grassTerrain,
      );
      for (const side of [-1, 1]) {
        const brickWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.6, 3.2), mats.romanBrick);
        brickWall.position.set(side * (halfW + 0.5), 1.8, -3);
        const brickWall2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.6, 3.2), mats.romanBrick);
        brickWall2.position.set(side * (halfW + 0.5), 1.8, 3);
        const archHalf = new THREE.Mesh(
          new THREE.TorusGeometry(1.4, 0.32, 8, 14, Math.PI),
          mats.romanBrick,
        );
        archHalf.rotation.y = Math.PI / 2;
        archHalf.position.set(side * (halfW + 0.5), 2.9, 0);
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, len), mats.stoneTrim);
        lintel.position.set(side * (halfW + 0.5), 4.1, 0);
        const crest = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.25, len), mats.romanBrick);
        crest.position.set(side * (halfW + 0.5), 4.58, 0);

        const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.18, 1.35, 10), mats.brass);
        brazier.position.set(side * (halfW - 0.35), 0.675, 0);
        const fire = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.52, 8), mats.candleFlame);
        fire.name = 'flicker_flame';
        fire.position.set(side * (halfW - 0.35), 1.56, 0);

        seg.add(brickWall, brickWall2, archHalf, lintel, crest, brazier, fire);
        addCypressTree(seg, mats, side * (halfW + 3.2), 0, 5.8);
      }
      break;
    }

    // 10. APOSTOLADO Y MISIÓN: Plaza Misionera (Grand mission plaza, wooden mission crosses, festive banners)
    case 'mission_plaza': {
      addLaneTracks(seg, mats, mats.floor, mats.crimsonVelvet, mats.gold, len, mats.sandTerrain);
      for (const side of [-1, 1]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.9, 8), mats.brass);
        pole.position.set(side * (halfW + 0.3), 2.45, -2.5);
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mats.gold);
        finial.position.set(side * (halfW + 0.3), 4.95, -2.5);
        const banner = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2, 0.85), mats.crimsonVelvet);
        banner.position.set(side * (halfW + 0.3), 3.6, -1.9);
        const bannerGold = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.25, 0.88), mats.gold);
        bannerGold.position.set(side * (halfW + 0.3), 2.5, -1.9);

        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 0.95), mats.stoneTrim);
        ped.position.set(side * (halfW + 2.2), 0.225, 2.5);
        const crossPost = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.6, 0.24), mats.oakDark);
        crossPost.position.set(side * (halfW + 2.2), 2.0, 2.5);
        const crossArm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.22), mats.oakDark);
        crossArm.position.set(side * (halfW + 2.2), 3.05, 2.5);

        seg.add(pole, finial, banner, bannerGold, ped, crossPost, crossArm);
        addCypressTree(seg, mats, side * (halfW + 4.8), -3.5, 4.8);
      }
      const bannerCord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, halfW * 2 + 0.6, 6),
        mats.gold,
      );
      bannerCord.rotation.z = Math.PI / 2;
      bannerCord.position.set(0, 4.85, -2.5);
      seg.add(bannerCord);

      for (const px of [-3.2, -1.6, 0, 1.6, 3.2]) {
        const pennant = new THREE.Mesh(
          new THREE.ConeGeometry(0.26, 0.52, 3),
          Math.abs(px) === 1.6 ? mats.gold : mats.crimsonVelvet,
        );
        pennant.rotation.x = Math.PI;
        pennant.position.set(px, 4.58, -2.5);
        seg.add(pennant);
      }
      break;
    }
  }

  return seg;
}

/**
 * Builds a monumental far-horizon sacred landmark at z = -88 tailored to each level
 */
export function createLevelHorizonLandmark(
  theme: EnvironmentTheme,
  mats: MaterialLibrary,
): THREE.Group {
  const g = new THREE.Group();

  switch (theme) {
    case 'desert_road': {
      // Distant Judean sunlit arch & twin hilltop mesas
      const mesaL = new THREE.Mesh(new THREE.ConeGeometry(16, 15, 7), mats.sandRoad);
      mesaL.position.set(-22, 7.5, -6);
      const mesaR = new THREE.Mesh(new THREE.ConeGeometry(14, 13, 7), mats.sandRoad);
      mesaR.position.set(22, 6.5, -6);
      const sunGateL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 9, 2.2), mats.stoneTrim);
      sunGateL.position.set(-4.2, 4.5, 0);
      const sunGateR = new THREE.Mesh(new THREE.BoxGeometry(2.2, 9, 2.2), mats.stoneTrim);
      sunGateR.position.set(4.2, 4.5, 0);
      const sunArch = new THREE.Mesh(new THREE.TorusGeometry(4.2, 1.1, 10, 20, Math.PI), mats.stoneTrim);
      sunArch.position.set(0, 8.8, 0);
      g.add(mesaL, mesaR, sunGateL, sunGateR, sunArch);
      break;
    }

    case 'baptistry_nave':
    case 'marian_basilica':
    case 'cathedral_catwalk': {
      // Grand Cathedral Sanctuary Apse + Rose Window + Dome/Spire
      const apseMat = theme === 'marian_basilica' ? mats.whiteMarble : mats.stoneTrim;
      const domeMat = theme === 'marian_basilica' ? mats.lapisBlue : mats.gold;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(10, 12, 4), apseMat);
      tower.position.set(0, 6, 0);
      const rose = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.6, 24), mats.stainedGlass);
      rose.rotation.x = Math.PI / 2;
      rose.position.set(0, 7.2, 2.1);
      const roseRim = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.25, 10, 28), mats.gold);
      roseRim.position.set(0, 7.2, 2.2);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(4.4, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
        domeMat,
      );
      dome.position.set(0, 12, 0);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.2, 0.4), mats.gold);
      crossV.position.set(0, 17.5, 0);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 0.4), mats.gold);
      crossH.position.set(0, 18.2, 0);
      g.add(tower, rose, roseRim, dome, crossV, crossH);
      break;
    }

    case 'athenian_portico': {
      // Classical Temple Pediment of Aquinas
      const base = new THREE.Mesh(new THREE.BoxGeometry(14, 1.2, 4), mats.whiteMarble);
      base.position.set(0, 0.6, 0);
      for (const cx of [-5, -2.5, 0, 2.5, 5]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 7.5, 12), mats.whiteMarble);
        col.position.set(cx, 4.95, 0);
        g.add(col);
      }
      const frieze = new THREE.Mesh(new THREE.BoxGeometry(13.5, 1.2, 3), mats.gold);
      frieze.position.set(0, 9.2, 0);
      const pediment = new THREE.Mesh(new THREE.ConeGeometry(9.6, 3.8, 3), mats.whiteMarble);
      pediment.rotation.y = Math.PI / 2;
      pediment.rotation.z = 0;
      pediment.scale.set(0.35, 1, 1.45);
      pediment.position.set(0, 11.4, 0);
      g.add(base, frieze, pediment);
      break;
    }

    case 'roman_via': {
      // Monumental Roman Triumphal Arch
      for (const sx of [-4.8, 4.8]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(3.2, 9.5, 3.2), mats.romanBrick);
        pier.position.set(sx, 4.75, 0);
        g.add(pier);
      }
      const attic = new THREE.Mesh(new THREE.BoxGeometry(13.8, 3.0, 3.4), mats.stoneTrim);
      attic.position.set(0, 10.6, 0);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.9, 10, 18, Math.PI), mats.romanBrick);
      arch.position.set(0, 7.2, 0);
      g.add(attic, arch);
      break;
    }

    default: {
      // Grand Luminous Altar Cross & Bell-Gable Arch (Cloister, Scriptorium, Sanctuary, Mission Plaza)
      const hill = new THREE.Mesh(
        new THREE.SphereGeometry(14, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.4),
        theme === 'cloister_courtyard' ? mats.grassTerrain : mats.stoneTrim,
      );
      hill.scale.set(1.6, 0.35, 0.8);
      hill.position.set(0, -0.5, 0);
      const pillarL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 10, 1.4), mats.stoneTrim);
      pillarL.position.set(-3.6, 5, 0);
      const pillarR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 10, 1.4), mats.stoneTrim);
      pillarR.position.set(3.6, 5, 0);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.4, 1.6), mats.gold);
      beam.position.set(0, 10.2, 0);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.2, 0.65), mats.gold);
      crossV.position.set(0, 13.4, 0);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.65, 0.65), mats.gold);
      crossH.position.set(0, 14.3, 0);
      g.add(hill, pillarL, pillarR, beam, crossV, crossH);
      break;
    }
  }

  return g;
}

function buildPewLow(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const sideGeo = new THREE.BoxGeometry(0.14, 1.02, 0.78);
  for (const sx of [-0.94, 0.94]) {
    const side = new THREE.Mesh(sideGeo, mats.objWoodDark);
    side.position.set(sx, 0.51, 0);
    g.add(side);
    const armrest = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.62), mats.objWood);
    armrest.position.set(sx, 0.72, -0.04);
    g.add(armrest);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mats.objMetal);
    finial.position.set(sx, 1.07, 0.25);
    g.add(finial);
  }
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 0.56), mats.objWood);
  seat.position.set(0, 0.48, 0.04);
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.07, 0.48), mats.objFabric);
  cushion.position.set(0, 0.56, 0.04);
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.52, 0.1), mats.objWood);
  backrest.position.set(0, 0.78, 0.28);
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.08, 0.14), mats.objWoodDark);
  topRail.position.set(0, 1.04, 0.28);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.02), mats.objGold);
  crossV.position.set(0, 0.78, 0.34);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.02), mats.objGold);
  crossH.position.set(0, 0.82, 0.34);
  const kneeler = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.09, 0.24), mats.objFabric);
  kneeler.position.set(0, 0.16, 0.42);
  g.add(seat, cushion, backrest, topRail, crossV, crossH, kneeler);
  enableShadows(g, true, true);
  return g;
}

function buildPewArch(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const postGeo = new THREE.BoxGeometry(0.22, 2.85, 0.36);
  for (const sx of [-1.02, 1.02]) {
    const post = new THREE.Mesh(postGeo, mats.objWoodDark);
    post.position.set(sx, 1.425, 0);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.44), mats.objMetal);
    cap.position.set(sx, 2.88, 0);
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.46), mats.objWood);
    basePlinth.position.set(sx, 0.1, 0);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), mats.candleFlame);
    lantern.position.set(sx * 0.78, 1.56, 0.22);
    g.add(post, cap, basePlinth, lantern);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.95, 0.55), mats.objWood);
  beam.position.set(0, 2.15, 0);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.14, 0.62), mats.objGold);
  crown.position.set(0, 2.66, 0);
  const banner = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.34, 0.08), mats.objFabric);
  banner.position.set(0, 1.54, 0.26);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.06, 0.1), mats.objGold);
  trim.position.set(0, 1.38, 0.26);
  g.add(beam, crown, banner, trim);
  enableShadows(g, true, true);
  return g;
}

function buildPewTall(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const bottomPew = buildPewLow(mats);
  const topPew = buildPewLow(mats);
  topPew.position.set(0, 1.04, 0);
  topPew.rotation.y = Math.PI;
  g.add(bottomPew, topPew);
  return g;
}

function buildBooksLow(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const bookSpecs = [
    { w: 1.55, h: 0.24, d: 1.05, mat: mats.objBookPrimary, rot: 0.05 },
    { w: 1.38, h: 0.22, d: 0.94, mat: mats.objBookSecondary, rot: -0.09 },
    { w: 1.24, h: 0.21, d: 0.86, mat: mats.objBookTertiary, rot: 0.08 },
    { w: 1.08, h: 0.2, d: 0.78, mat: mats.objBookPrimary, rot: -0.05 },
  ];
  let yCursor = 0;
  bookSpecs.forEach((spec) => {
    const bookGroup = new THREE.Group();
    bookGroup.position.set(0, yCursor + spec.h / 2, 0);
    bookGroup.rotation.y = spec.rot;
    const cover = new THREE.Mesh(new THREE.BoxGeometry(spec.w, spec.h, spec.d), spec.mat);
    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w - 0.08, spec.h - 0.05, spec.d - 0.06),
      mats.paper,
    );
    pages.position.x = 0.03;
    const spineGold = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, spec.h + 0.005, spec.d * 0.72),
      mats.objGold,
    );
    spineGold.position.x = -spec.w / 2 + 0.02;
    const clasp = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, spec.h * 0.65, 0.14),
      mats.objMetal,
    );
    clasp.position.set(spec.w / 2 - 0.01, 0, 0);
    bookGroup.add(cover, pages, spineGold, clasp);
    g.add(bookGroup);
    yCursor += spec.h;
  });
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.56, 0.03), mats.objFabric);
  ribbon.position.set(0.22, 0.58, 0.44);
  ribbon.rotation.x = -0.18;
  g.add(ribbon);
  enableShadows(g, true, true);
  return g;
}

function buildLecternTall(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 1.15), mats.objWoodDark);
  base.position.y = 0.11;
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 1.35, 12), mats.objWood);
  plinth.position.y = 0.88;
  const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 18), mats.objMetal);
  brassRing.rotation.x = Math.PI / 2;
  brassRing.position.y = 1.48;
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 0.92), mats.objWoodDark);
  desk.position.set(0, 1.65, 0);
  desk.rotation.x = 0.35;
  const deskCrest = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.08), mats.objGold);
  deskCrest.position.set(0, 1.85, -0.38);
  const leftPage = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.14, 0.78), mats.paper);
  leftPage.position.set(-0.34, 1.75, 0.03);
  leftPage.rotation.set(0.35, 0, 0.08);
  const rightPage = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.14, 0.78), mats.paper);
  rightPage.position.set(0.34, 1.75, 0.03);
  rightPage.rotation.set(0.35, 0, -0.08);
  const openCover = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.06, 0.82), mats.objBookPrimary);
  openCover.position.set(0, 1.71, 0.02);
  openCover.rotation.x = 0.35;
  g.add(base, plinth, brassRing, desk, deskCrest, openCover, leftPage, rightPage);

  for (const sx of [-0.88, 0.88]) {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.85, 8), mats.objMetal);
    stand.position.set(sx, 0.925, 0);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.32, 8), mats.paper);
    candle.position.set(sx, 2.0, 0);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 8), mats.candleFlame);
    flame.position.set(sx, 2.23, 0);
    g.add(stand, candle, flame);
  }
  enableShadows(g, true, true);
  return g;
}

function buildBookCart(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const wheelGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12);
  for (const wx of [-0.72, 0.72]) {
    for (const wz of [-0.95, 0.95]) {
      const wheel = new THREE.Mesh(wheelGeo, mats.objMetal);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.14, wz);
      g.add(wheel);
    }
  }
  const bottomShelf = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.1, 2.2), mats.objWood);
  bottomShelf.position.y = 0.3;
  const midShelf = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 2.2), mats.objWood);
  midShelf.position.y = 0.92;
  const handleFrame = new THREE.Mesh(new THREE.BoxGeometry(1.64, 1.35, 0.12), mats.objWoodDark);
  handleFrame.position.set(0, 0.96, 1.08);
  const frontFrame = new THREE.Mesh(new THREE.BoxGeometry(1.64, 1.35, 0.12), mats.objWoodDark);
  frontFrame.position.set(0, 0.96, -1.08);
  const pushHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 8), mats.objMetal);
  pushHandle.rotation.z = Math.PI / 2;
  pushHandle.position.set(0, 1.7, 1.12);
  g.add(bottomShelf, midShelf, handleFrame, frontFrame, pushHandle);

  const stack1 = buildBooksLow(mats);
  stack1.scale.set(0.82, 0.85, 0.82);
  stack1.position.set(0, 0.96, -0.4);
  const stack2 = buildBooksLow(mats);
  stack2.scale.set(0.78, 0.75, 0.78);
  stack2.position.set(0, 0.96, 0.45);
  stack2.rotation.y = 0.4;
  g.add(stack1, stack2);
  enableShadows(g, true, true);
  return g;
}

export function createObstacleModel(kind: ObstacleKind, mats: MaterialLibrary): THREE.Group {
  switch (kind) {
    case 'pew_low':
      return buildPewLow(mats);
    case 'pew_arch':
      return buildPewArch(mats);
    case 'pew_tall':
      return buildPewTall(mats);
    case 'books_low':
      return buildBooksLow(mats);
    case 'lectern_tall':
      return buildLecternTall(mats);
    case 'book_cart':
      return buildBookCart(mats);
  }
}

export function createMedalModel(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 20), mats.objGold);
  disc.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.045, 8, 20), mats.objMetal);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.11), mats.objFabric);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.11), mats.objFabric);
  crossH.position.y = 0.05;
  g.add(disc, rim, crossV, crossH);
  g.position.y = 0.75;
  return g;
}

export function createPowerupModel(kind: PowerupKind, mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const auraMat =
    kind === 'shield' ? mats.shieldAura : kind === 'magnet' ? mats.magnetAura : mats.bootsAura;
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.045, 10, 24), auraMat);
  g.add(halo);

  if (kind === 'shield') {
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), mats.objGold);
    const dome = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.34, 12), mats.objMetal);
    dome.position.y = 0.25;
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.35, 8), mats.objGold);
    chain.position.y = 0.54;
    g.add(bowl, dome, chain);
  } else if (kind === 'magnet') {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 10, 20), mats.magnetAura);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.26, 0.05), mats.objGold);
    crossV.position.y = -0.34;
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.05), mats.objGold);
    crossH.position.y = -0.29;
    g.add(loop, crossV, crossH);
  } else {
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.06), mats.bootsAura);
    wingL.position.set(-0.22, 0.08, 0);
    wingL.rotation.z = 0.32;
    const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.06), mats.bootsAura);
    wingR.position.set(0.22, 0.08, 0);
    wingR.rotation.z = -0.32;
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.42), mats.objGold);
    sole.position.y = -0.08;
    g.add(wingL, wingR, sole);
  }

  g.position.y = 1.05;
  return g;
}

export function createTurboPadModel(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.04, 2.8), mats.objGold);
  base.position.y = 0.03;
  g.add(base);

  for (const dz of [-0.7, 0, 0.7]) {
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.055, 0.16), mats.objFabric);
    leftBar.position.set(-0.24, 0.055, dz);
    leftBar.rotation.y = 0.52;
    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.055, 0.16), mats.objFabric);
    rightBar.position.set(0.24, 0.055, dz);
    rightBar.rotation.y = -0.52;
    g.add(leftBar, rightBar);
  }

  return g;
}

/**
 * Live 3D showcase trio (miniature chapel pew, prayer-book stack & medal) displayed in the Skins tab
 */
export function createObjectSkinShowcaseGroup(mats: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.98, 0.12, 24), mats.stoneTrim);
  plinth.position.y = 0.06;
  const plinthTrim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.03, 8, 24), mats.objMetal);
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = 0.12;
  group.add(plinth, plinthTrim);

  const miniPew = buildPewLow(mats);
  miniPew.scale.setScalar(0.46);
  miniPew.position.set(-0.34, 0.12, 0.04);
  miniPew.rotation.y = 0.28;
  group.add(miniPew);

  const miniBooks = buildBooksLow(mats);
  miniBooks.scale.setScalar(0.46);
  miniBooks.position.set(0.38, 0.12, 0.12);
  miniBooks.rotation.y = -0.35;
  group.add(miniBooks);

  const medal = createMedalModel(mats);
  medal.name = 'showcase_medal';
  medal.scale.setScalar(0.95);
  medal.position.set(0.05, 1.08, 0.15);
  group.add(medal);

  enableShadows(group, true, true);
  return group;
}

/**
 * Builds a rich multi-part celebratory emblem + radiating floor pedestal tailored to each of the 10 levels
 */
export function createLevelVictoryEmblem(levelId: number, mats: MaterialLibrary): THREE.Group {
  const root = new THREE.Group();
  const orbitGroup = new THREE.Group();
  orbitGroup.name = 'victory_orbit';
  root.add(orbitGroup);

  const ringGroup = new THREE.Group();
  ringGroup.name = 'victory_rings';
  root.add(ringGroup);

  const pulseGroup = new THREE.Group();
  pulseGroup.name = 'victory_pulse';
  root.add(pulseGroup);

  const stageGroup = new THREE.Group();
  stageGroup.name = 'victory_stage';
  stageGroup.position.y = -2.5;
  const stageRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.05, 8, 32),
    mats.gold,
  );
  stageRing.rotation.x = Math.PI / 2;
  const stageRingInner = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.035, 8, 28),
    mats.brass,
  );
  stageRingInner.rotation.x = Math.PI / 2;
  stageGroup.add(stageRing, stageRingInner);
  root.add(stageGroup);

  switch (levelId) {
    // 1. Kerigma: Pentecostal Flame, Emmaus Cross & Golden Solar Rays
    case 1: {
      const sunHalo = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.05, 12, 32), mats.gold);
      const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.035, 10, 28), mats.brass);
      ringGroup.add(sunHalo, innerHalo);

      const centerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.85, 12), mats.candleFlame);
      centerFlame.position.y = 0.1;
      const leftFlame = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.58, 10), mats.candleFlame);
      leftFlame.position.set(-0.28, -0.02, 0);
      leftFlame.rotation.z = 0.25;
      const rightFlame = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.58, 10), mats.candleFlame);
      rightFlame.position.set(0.28, -0.02, 0);
      rightFlame.rotation.z = -0.25;
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.06), mats.gold);
      crossV.position.set(0, -0.35, 0.14);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.06), mats.gold);
      crossH.position.set(0, -0.24, 0.14);
      pulseGroup.add(centerFlame, leftFlame, rightFlame, crossV, crossH);

      for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;
        const ray = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), mats.gold);
        ray.position.set(Math.cos(angle) * 1.18, Math.sin(angle) * 1.18, 0);
        orbitGroup.add(ray);
      }
      break;
    }

    // 2. Sacramentos: Crown of Seven Luminous Sacramental Orbs + Eucharistic Chalice
    case 2: {
      const chaliceFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.34, 0.48, 14), mats.gold);
      chaliceFoot.position.y = -0.25;
      const chaliceCup = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.16, 0.45, 16), mats.gold);
      chaliceCup.position.y = 0.16;
      const host = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 20), mats.whiteMarble);
      host.rotation.x = Math.PI / 2;
      host.position.y = 0.62;
      pulseGroup.add(chaliceFoot, chaliceCup, host);

      const crownRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.03, 8, 32), mats.brass);
      crownRing.rotation.x = Math.PI / 2 - 0.28;
      ringGroup.add(crownRing);

      for (let i = 0; i < 7; i++) {
        const angle = (i / 7) * Math.PI * 2;
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mats.candleFlame);
        orb.position.set(Math.cos(angle) * 1.05, Math.sin(angle) * 0.32, Math.sin(angle) * 0.95);
        orbitGroup.add(orb);
      }
      break;
    }

    // 3. Mandamientos y Moral: Twin Golden Decalogue Tablets & Virtue Laurel Wreath
    case 3: {
      for (const sx of [-0.28, 0.28]) {
        const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.1), mats.whiteMarble);
        tablet.position.set(sx, 0, 0);
        const topArc = new THREE.Mesh(
          new THREE.CylinderGeometry(0.23, 0.23, 0.1, 14),
          mats.whiteMarble,
        );
        topArc.rotation.x = Math.PI / 2;
        topArc.position.set(sx, 0.36, 0);
        const border = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.76, 0.06), mats.gold);
        border.position.set(sx, 0, -0.03);
        pulseGroup.add(tablet, topArc, border);
      }
      const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.055, 10, 28), mats.cypressGreen);
      const goldBand = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.028, 8, 28), mats.gold);
      ringGroup.add(wreath, goldBand);

      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const virtueGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), mats.orangeFruit);
        virtueGem.position.set(Math.cos(angle) * 1.15, Math.sin(angle) * 1.15, 0);
        orbitGroup.add(virtueGem);
      }
      break;
    }

    // 4. Sagrada Escritura: Radiant Open Gospel Codex + 4 Evangelist Stars
    case 4: {
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.85), mats.gold);
      const coverL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.82), mats.bookCrimson);
      coverL.position.set(-0.34, 0.04, 0);
      coverL.rotation.z = 0.25;
      const coverR = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.82), mats.bookCrimson);
      coverR.position.set(0.34, 0.04, 0);
      coverR.rotation.z = -0.25;
      const pageL = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.74), mats.paper);
      pageL.position.set(-0.32, 0.09, 0);
      pageL.rotation.z = 0.25;
      const pageR = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.74), mats.paper);
      pageR.position.set(0.32, 0.09, 0);
      pageR.rotation.z = -0.25;
      const lightBeacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), mats.candleFlame);
      lightBeacon.position.y = 0.56;
      pulseGroup.add(spine, coverL, coverR, pageL, pageR, lightBeacon);

      const codexHalo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.035, 8, 28), mats.gold);
      ringGroup.add(codexHalo);

      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const evangStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mats.gold);
        evangStar.position.set(Math.cos(angle) * 1.1, Math.sin(angle) * 1.1, 0);
        orbitGroup.add(evangStar);
      }
      break;
    }

    // 5. Liturgia y Año Litúrgico: Paschal Candelabrum & Rising Incense Rings
    case 5: {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.96, 14), mats.paper);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.22, 14), mats.brass);
      base.position.y = -0.55;
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.04), mats.gold);
      crossV.position.set(0, 0.06, 0.16);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.04), mats.gold);
      crossH.position.set(0, 0.14, 0.16);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 10), mats.candleFlame);
      flame.position.y = 0.68;
      pulseGroup.add(pillar, base, crossV, crossH, flame);

      for (let i = 0; i < 3; i++) {
        const r = new THREE.Mesh(
          new THREE.TorusGeometry(0.58 + i * 0.22, 0.028, 8, 24),
          mats.purpleVelvet,
        );
        r.rotation.x = Math.PI / 2;
        r.position.y = -0.2 + i * 0.36;
        ringGroup.add(r);
      }
      break;
    }

    // 6. Dogmas de la Iglesia: Marian Crown of 12 Golden Stars
    case 6: {
      const marianCore = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 16), mats.lapisBlue);
      const goldBand = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 8, 24), mats.gold);
      pulseGroup.add(marianCore, goldBand);

      const starRing = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.03, 8, 32), mats.whiteMarble);
      ringGroup.add(starRing);

      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), mats.gold);
        star.position.set(Math.cos(angle) * 1.02, Math.sin(angle) * 1.02, 0);
        orbitGroup.add(star);
      }
      break;
    }

    // 7. Filosofía Aristotélico-Tomista: Brass Armillary Sphere of Being
    case 7: {
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 1), mats.lapisBlue);
      pulseGroup.add(core);

      const g1 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.04, 10, 28), mats.gold);
      const g2 = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.04, 10, 28), mats.brass);
      g2.rotation.y = Math.PI / 3;
      g2.rotation.x = Math.PI / 5;
      const g3 = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.04, 10, 32), mats.gold);
      g3.rotation.x = Math.PI / 2.2;
      ringGroup.add(g1, g2, g3);
      break;
    }

    // 8. Teología Católica: Gothic Rose Window Mandala
    case 8: {
      const glassDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.76, 0.76, 0.08, 24),
        mats.stainedGlass,
      );
      glassDisc.rotation.x = Math.PI / 2;
      const outerFrame = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.07, 10, 28), mats.gold);
      pulseGroup.add(glassDisc, outerFrame);

      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.56, 0.1), mats.brass);
        spoke.rotation.z = angle;
        ringGroup.add(spoke);
        const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), mats.crimsonVelvet);
        jewel.position.set(Math.cos(angle) * 0.98, Math.sin(angle) * 0.98, 0);
        orbitGroup.add(jewel);
      }
      break;
    }

    // 9. Historia de la Iglesia y Santos: Roman Triumphal Arch & Twin Torches
    case 9: {
      for (const sx of [-0.56, 0.56]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.15, 0.24), mats.romanBrick);
        col.position.set(sx, -0.05, 0);
        const torchFlame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 8), mats.candleFlame);
        torchFlame.position.set(sx, 0.72, 0);
        pulseGroup.add(col, torchFlame);
      }
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.26, 0.3), mats.stoneTrim);
      lintel.position.y = 0.58;
      const crest = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.12, 0.34), mats.gold);
      crest.position.y = 0.76;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.035, 8, 28), mats.brass);
      pulseGroup.add(lintel, crest);
      ringGroup.add(halo);
      break;
    }

    // 10. Apostolado y Misión: Golden Missionary Cross & Globe Beacon
    default: {
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 16), mats.lapisBlue);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.05, 0.13), mats.gold);
      crossV.position.y = 0.42;
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.13, 0.13), mats.gold);
      crossH.position.y = 0.62;
      pulseGroup.add(globe, crossV, crossH);

      const meridian1 = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.035, 8, 28), mats.gold);
      const meridian2 = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.035, 8, 28), mats.brass);
      meridian2.rotation.y = Math.PI / 2;
      ringGroup.add(meridian1, meridian2);

      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), mats.candleFlame);
        star.position.set(Math.cos(angle) * 1.18, Math.sin(angle) * 1.18, 0);
        orbitGroup.add(star);
      }
      break;
    }
  }

  return root;
}

export function laneIndexToX(lane: number): number {
  return (lane - 1) * LANE_WIDTH;
}

export interface OrdinationCrowdMember {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  head: THREE.Group;
  baseY: number;
  phase: number;
  isClergy: boolean;
}

export interface OrdinationBishopRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
}

export interface OrdinationAcolyteRig {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  head: THREE.Group;
  chaliceProp?: THREE.Group;
}

export interface OrdinationStageRefs {
  root: THREE.Group;
  bishop: OrdinationBishopRig;
  acolyteLeft: OrdinationAcolyteRig;
  acolyteRight: OrdinationAcolyteRig;
  descendingChasuble: THREE.Group;
  blessingHalo: THREE.Mesh;
  crowd: OrdinationCrowdMember[];
  sunbeams: THREE.Mesh[];
  extraMaterials: THREE.Material[];
}

/**
 * Full 3D Cathedral Sanctuary stage for the Priestly Ordination finale (Level 10 victory):
 * High altar, stained glass, golden light beams, ordaining Bishop with mitre & crosier,
 * assisting clergy, descending priestly chasuble, and 36 celebrating faithful in the nave pews.
 */
export function createOrdinationStage(mats: MaterialLibrary): OrdinationStageRefs {
  const root = new THREE.Group();
  const extraMaterials: THREE.Material[] = [];

  const sunbeamMat = new THREE.MeshBasicMaterial({
    color: 0xffe49c,
    transparent: true,
    opacity: 0.11,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  extraMaterials.push(sunbeamMat);

  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffdf78,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  extraMaterials.push(haloMat);

  const crowdPaletteHex = [
    0x274c77, // navy blue
    0x8b2635, // deep burgundy
    0x2d6a4f, // forest green
    0x6b4c35, // warm brown
    0x4a3b69, // plum violet
    0xb5833d, // ochre gold
    0x334155, // slate
    0xd6cbb8, // cream linen
  ];
  const crowdMats = crowdPaletteHex.map((hex) => {
    const m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.78, metalness: 0.04 });
    extraMaterials.push(m);
    return m;
  });

  // 1. Cathedral Nave Floor & Crimson Processional Runner
  const naveFloor = new THREE.Mesh(new THREE.PlaneGeometry(24, 34), mats.whiteMarble);
  naveFloor.rotation.x = -Math.PI / 2;
  naveFloor.position.set(0, 0, -1);
  naveFloor.receiveShadow = true;
  root.add(naveFloor);

  const centerCarpet = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 22), mats.carpet);
  centerCarpet.rotation.x = -Math.PI / 2;
  centerCarpet.position.set(0, 0.014, 1.5);
  centerCarpet.receiveShadow = true;
  root.add(centerCarpet);

  // Golden border strips along the processional runner
  for (const sx of [-1.62, 1.62]) {
    const border = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 22), mats.gold);
    border.position.set(sx, 0.015, 1.5);
    root.add(border);
  }

  // 2. Sanctuary Presbytery Steps & High Altar
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.18, 9.2), mats.whiteMarble);
  step1.position.set(0, 0.09, -6.2);
  step1.receiveShadow = true;
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.18, 7.6), mats.whiteMarble);
  step2.position.set(0, 0.27, -6.9);
  step2.receiveShadow = true;
  const sanctuaryCarpet = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 7.2), mats.crimsonVelvet);
  sanctuaryCarpet.rotation.x = -Math.PI / 2;
  sanctuaryCarpet.position.set(0, 0.368, -6.9);
  root.add(step1, step2, sanctuaryCarpet);

  // High Altar Mensa
  const altarBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.05, 1.45), mats.whiteMarble);
  altarBase.position.set(0, 0.88, -7.8);
  const altarFrontal = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.82, 0.08), mats.crimsonVelvet);
  altarFrontal.position.set(0, 0.85, -7.06);
  const altarCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 0.1), mats.gold);
  altarCrossV.position.set(0, 0.88, -7.03);
  const altarCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.1), mats.gold);
  altarCrossH.position.set(0, 0.96, -7.03);
  const altarTop = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.12, 1.68), mats.paper);
  altarTop.position.set(0, 1.44, -7.8);
  root.add(altarBase, altarFrontal, altarCrossV, altarCrossH, altarTop);

  // Golden Tabernacle & Altar Cross
  const tabernacle = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.82, 0.58), mats.gold);
  tabernacle.position.set(0, 1.9, -8.15);
  const tabDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    mats.gold,
  );
  tabDome.position.set(0, 2.31, -8.15);
  const tabCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.95, 0.09), mats.gold);
  tabCrossV.position.set(0, 2.9, -8.15);
  const tabCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.11, 0.09), mats.gold);
  tabCrossH.position.set(0, 3.12, -8.15);
  root.add(tabernacle, tabDome, tabCrossV, tabCrossH);

  // 6 Altar Candlesticks with flickering flames
  for (const cx of [-1.85, -1.35, -0.88, 0.88, 1.35, 1.85]) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.12, 0.46, 10), mats.brass);
    stick.position.set(cx, 1.72, -8.05);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.34, 8), mats.paper);
    candle.position.set(cx, 2.1, -8.05);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.16, 8), mats.candleFlame);
    flame.name = 'flicker_flame';
    flame.position.set(cx, 2.34, -8.05);
    root.add(stick, candle, flame);
  }

  // 3. Cathedral Architecture: Apse Wall, Rose & Lancet Stained Glass, Nave Colonade & Overhead Arches
  const apseWall = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 0.8), mats.stone);
  apseWall.position.set(0, 6, -12.4);
  root.add(apseWall);

  for (const wx of [-4.2, 0, 4.2]) {
    const wH = wx === 0 ? 5.6 : 4.6;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.3, wH + 0.35, 0.25), mats.gold);
    frame.position.set(wx, 5.2, -11.95);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.95, wH), mats.stainedGlass);
    glass.position.set(wx, 5.2, -11.8);
    root.add(frame, glass);
  }

  // Rose window high in the apse
  const roseGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.2, 24), mats.stainedGlass);
  roseGlass.rotation.x = Math.PI / 2;
  roseGlass.position.set(0, 9.6, -11.85);
  const roseRing = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.16, 10, 28), mats.gold);
  roseRing.position.set(0, 9.6, -11.8);
  root.add(roseGlass, roseRing);

  // Side walls, stained glass bays & marble pillars enclosing the entire church
  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.7, 11.5, 34), mats.stone);
    sideWall.position.set(side * 9.4, 5.75, -1);
    root.add(sideWall);

    for (let pz = -9; pz <= 11; pz += 5) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 7.6, 14), mats.whiteMarble);
      col.position.set(side * 7.6, 3.8, pz);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.38, 1.05), mats.gold);
      cap.position.set(side * 7.6, 7.75, pz);
      root.add(col, cap);

      if (pz < 11) {
        const bayGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.4), mats.stainedGlass);
        bayGlass.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
        bayGlass.position.set(side * 8.95, 4.8, pz + 2.5);
        const bayFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.7, 2.9), mats.stoneTrim);
        bayFrame.position.set(side * 9.0, 4.8, pz + 2.5);
        root.add(bayFrame, bayGlass);
      }
    }
  }

  // Overhead Vault Arches & Ceiling
  for (let az = -10; az <= 10; az += 5) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(7.6, 0.34, 8, 22, Math.PI), mats.stoneTrim);
    arch.position.set(0, 7.6, az);
    root.add(arch);
  }
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(19.5, 34), mats.lapisVault);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 11.4, -1);
  root.add(ceiling);

  // Slanting Golden Sunbeams
  const sunbeams: THREE.Mesh[] = [];
  for (const bx of [-2.4, -0.7, 0.9, 2.6]) {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.65, 11.5, 12, 1, true), sunbeamMat);
    beam.position.set(bx, 4.8, -2.5);
    beam.rotation.set(0.32, 0, bx * -0.06);
    root.add(beam);
    sunbeams.push(beam);
  }

  // Glowing floor blessing halo under the candidate
  const blessingHalo = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.45, 32), haloMat);
  blessingHalo.rotation.x = -Math.PI / 2;
  blessingHalo.position.set(0, 0.03, -0.2);
  root.add(blessingHalo);

  // 4. Ordaining Bishop (white alb, golden chasuble, tall golden mitre, pastoral crosier)
  const bishopGroup = new THREE.Group();
  bishopGroup.position.set(0.95, 0.18, -2.5);
  const bBody = new THREE.Group();
  bishopGroup.add(bBody);

  const bAlbSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.39, 0.78, 16), mats.paper);
  bAlbSkirt.position.y = 0.42;
  const bTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.25, 0.62, 14), mats.gold);
  bTorso.position.y = 1.12;
  const bChasubleFront = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.88, 0.08), mats.gold);
  bChasubleFront.position.set(0, 1.0, 0.25);
  const bChasubleTrim = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.84, 0.1), mats.crimsonVelvet);
  bChasubleTrim.position.set(0, 1.0, 0.27);
  bBody.add(bAlbSkirt, bTorso, bChasubleFront, bChasubleTrim);

  const bHead = new THREE.Group();
  bHead.position.set(0, 1.66, 0);
  const bSkull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), mats.skin);
  const bBeard = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.2, 10), mats.hairSilver);
  bBeard.position.set(0, -0.14, 0.12);
  bBeard.rotation.x = Math.PI - 0.2;
  const bMitreBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.195, 0.16, 14), mats.paper);
  bMitreBase.position.y = 0.14;
  const bMitrePeak = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 4), mats.gold);
  bMitrePeak.position.y = 0.39;
  bMitrePeak.rotation.y = Math.PI / 4;
  bHead.add(bSkull, bBeard, bMitreBase, bMitrePeak);
  bBody.add(bHead);

  const makeBishopArm = (xOff: number) => {
    const arm = new THREE.Group();
    arm.position.set(xOff, 1.38, 0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.24, 10), mats.gold);
    upper.position.y = -0.12;
    const forearm = new THREE.Group();
    forearm.position.set(0, -0.23, 0);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.22, 10), mats.paper);
    lower.position.y = -0.11;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), mats.skin);
    hand.position.y = -0.24;
    forearm.add(lower, hand);
    arm.add(upper, forearm);
    return { arm, forearm };
  };
  const { arm: bLeftArm, forearm: bLeftForearm } = makeBishopArm(-0.33);
  const { arm: bRightArm, forearm: bRightForearm } = makeBishopArm(0.33);
  bBody.add(bLeftArm, bRightArm);

  // Pastoral Crosier (Báculo) in Bishop's left hand
  const crosierStaff = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.05, 8), mats.gold);
  crosierStaff.position.set(0, 0.2, 0.14);
  const crosierHook = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 8, 16, Math.PI * 1.45), mats.gold);
  crosierHook.position.set(0, 1.24, 0.14);
  crosierHook.rotation.y = Math.PI / 2;
  bLeftForearm.add(crosierStaff, crosierHook);

  enableShadows(bishopGroup, true, true);
  root.add(bishopGroup);

  // 5. Two Assisting Clergy / Acolytes on the Sanctuary Steps
  const makeAcolyte = (xPos: number, yPos: number, zPos: number, withChalice: boolean): OrdinationAcolyteRig => {
    const ag = new THREE.Group();
    ag.position.set(xPos, yPos, zPos);
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.33, 0.72, 14), mats.paper);
    skirt.position.y = 0.36;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.56, 12), mats.paper);
    torso.position.y = 1.0;
    const stole = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.48), mats.gold);
    stole.position.y = 0.96;
    const aHead = new THREE.Group();
    aHead.position.set(0, 1.48, 0);
    const aSkull = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), mats.skin);
    const aHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.176, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      mats.hairDark,
    );
    aHead.add(aSkull, aHair);

    const lArm = new THREE.Group();
    lArm.position.set(-0.27, 1.24, 0);
    const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.42, 8), mats.paper);
    lMesh.position.y = -0.21;
    lArm.add(lMesh);

    const rArm = new THREE.Group();
    rArm.position.set(0.27, 1.24, 0);
    const rMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.42, 8), mats.paper);
    rMesh.position.y = -0.21;
    rArm.add(rMesh);

    let chaliceProp: THREE.Group | undefined;
    if (withChalice) {
      chaliceProp = new THREE.Group();
      chaliceProp.position.set(0, -0.35, 0.25);
      const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.04, 14), mats.crimsonVelvet);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.04, 0.18, 12), mats.gold);
      cup.position.y = 0.12;
      chaliceProp.add(tray, cup);
      ag.add(chaliceProp);
    }

    ag.add(skirt, torso, stole, aHead, lArm, rArm);
    enableShadows(ag, true, true);
    root.add(ag);
    return { group: ag, leftArm: lArm, rightArm: rArm, head: aHead, chaliceProp };
  };

  const acolyteLeft = makeAcolyte(-1.3, 0.18, -2.55, true);
  const acolyteRight = makeAcolyte(2.15, 0.0, -1.6, false);

  // 6. Descending Ceremonial Chasuble (lowers onto Candidate in Act 2)
  const descendingChasuble = createChasubleMeshGroup(mats);
  descendingChasuble.position.set(0, 1.4, -0.2);
  descendingChasuble.visible = false;
  root.add(descendingChasuble);

  // 7. Church Pews & 36 Celebrating Congregation Members + Fellow Seminarians
  const crowd: OrdinationCrowdMember[] = [];
  const spawnCrowdPerson = (
    x: number,
    y: number,
    z: number,
    rotY: number,
    clothMat: THREE.Material,
    isClergy: boolean,
    idx: number,
  ) => {
    const pg = new THREE.Group();
    pg.position.set(x, y, z);
    pg.rotation.y = rotY;

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.66, 10), clothMat);
    lower.position.y = 0.33;
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.52, 10), clothMat);
    upper.position.y = 0.92;
    if (isClergy) {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.06, 10), mats.paper);
      collar.position.y = 1.2;
      pg.add(collar);
    }

    const pHead = new THREE.Group();
    pHead.position.set(0, 1.36, 0);
    const pSkull = new THREE.Mesh(new THREE.SphereGeometry(0.155, 10, 10), mats.skin);
    const pHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.162, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
      idx % 4 === 0 ? mats.hairSilver : mats.hairDark,
    );
    pHead.add(pSkull, pHair);

    const pLeftArm = new THREE.Group();
    pLeftArm.position.set(-0.24, 1.12, 0);
    const pLeftMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.4, 8), clothMat);
    pLeftMesh.position.y = -0.2;
    pLeftArm.add(pLeftMesh);

    const pRightArm = new THREE.Group();
    pRightArm.position.set(0.24, 1.12, 0);
    const pRightMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.4, 8), clothMat);
    pRightMesh.position.y = -0.2;
    if (idx % 3 === 0) {
      // Celebratory white/gold ribbon handkerchief
      const hanky = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.02), mats.paper);
      hanky.position.set(0, -0.44, 0);
      pRightArm.add(hanky);
    }
    pRightArm.add(pRightMesh);

    pg.add(lower, upper, pHead, pLeftArm, pRightArm);
    root.add(pg);
    crowd.push({
      group: pg,
      leftArm: pLeftArm,
      rightArm: pRightArm,
      head: pHead,
      baseY: y,
      phase: idx * 0.71,
      isClergy,
    });
  };

  let personIdx = 0;

  // Side nave wooden pews + 24 congregation members (left & right flanks)
  const pewZs = [-1.2, 1.1, 3.4, 5.7, 8.0];
  for (const pz of pewZs) {
    for (const side of [-1, 1]) {
      const pewX = side * 4.55;
      const pewSeat = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.56), mats.oak);
      pewSeat.position.set(pewX, 0.44, pz);
      const pewBack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.62, 0.12), mats.oakDark);
      pewBack.position.set(pewX, 0.72, pz + 0.24);
      root.add(pewSeat, pewBack);

      for (const offset of [-1.05, 0, 1.05]) {
        const mat = crowdMats[personIdx % crowdMats.length];
        spawnCrowdPerson(
          pewX + offset,
          0.0,
          pz - 0.05,
          side === -1 ? Math.PI * 0.86 : -Math.PI * 0.86,
          mat,
          false,
          personIdx++,
        );
      }
    }
  }

  // Center-rear choir/nave faithful (6 people across the nave behind the center aisle)
  for (const rowZ of [5.2, 7.6]) {
    for (const cx of [-1.45, 0, 1.45]) {
      const mat = crowdMats[personIdx % crowdMats.length];
      spawnCrowdPerson(cx, 0, rowZ, Math.PI, mat, false, personIdx++);
    }
  }

  // 6 Fellow Seminarians in front sanctuary choir stalls
  for (const side of [-1, 1]) {
    for (const cz of [-4.1, -5.3, -6.5]) {
      spawnCrowdPerson(
        side * 3.85,
        0.18,
        cz,
        side === -1 ? Math.PI * 0.35 : -Math.PI * 0.35,
        mats.cassockBlack,
        true,
        personIdx++,
      );
    }
  }

  return {
    root,
    bishop: {
      group: bishopGroup,
      bodyPivot: bBody,
      head: bHead,
      leftArm: bLeftArm,
      rightArm: bRightArm,
      leftForearm: bLeftForearm,
      rightForearm: bRightForearm,
    },
    acolyteLeft,
    acolyteRight,
    descendingChasuble,
    blessingHalo,
    crowd,
    sunbeams,
    extraMaterials,
  };
}
