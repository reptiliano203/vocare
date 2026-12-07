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
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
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
  // Theme-specific materials for the 10 environments
  sandTerrain: THREE.MeshStandardMaterial;
  sandRoad: THREE.MeshStandardMaterial;
  grassTerrain: THREE.MeshStandardMaterial;
  cobbleRoad: THREE.MeshStandardMaterial;
  whiteMarble: THREE.MeshStandardMaterial;
  lapisBlue: THREE.MeshStandardMaterial;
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
  // Dedicated untextured PBR materials for skinnable gameplay objects & obstacles
  objWood: THREE.MeshStandardMaterial;
  objWoodDark: THREE.MeshStandardMaterial;
  objFabric: THREE.MeshStandardMaterial;
  objBookPrimary: THREE.MeshStandardMaterial;
  objBookSecondary: THREE.MeshStandardMaterial;
  objBookTertiary: THREE.MeshStandardMaterial;
  objMetal: THREE.MeshStandardMaterial;
  objGold: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMaterialLibrary(textures: ProceduralTextureSet): MaterialLibrary {
  const floor = new THREE.MeshStandardMaterial({
    map: textures.floorTexture,
    roughness: 0.42,
    metalness: 0.05,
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
    roughness: 0.62,
    metalness: 0.05,
  });

  const oakDark = new THREE.MeshStandardMaterial({
    color: 0x3b2213,
    roughness: 0.55,
    metalness: 0.08,
  });

  const stone = new THREE.MeshStandardMaterial({
    map: textures.stoneWallTexture,
    roughness: 0.85,
    metalness: 0.02,
  });

  const stoneTrim = new THREE.MeshStandardMaterial({
    color: 0xc8b89d,
    roughness: 0.78,
    metalness: 0.04,
  });

  const stainedGlass = new THREE.MeshStandardMaterial({
    map: textures.stainedGlassTexture,
    emissive: new THREE.Color(0xffb85c),
    emissiveMap: textures.stainedGlassTexture,
    emissiveIntensity: 0.85,
    roughness: 0.25,
    metalness: 0.1,
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xd4a442,
    roughness: 0.24,
    metalness: 0.88,
  });

  const gold = new THREE.MeshStandardMaterial({
    color: 0xf4c44e,
    emissive: new THREE.Color(0x523400),
    emissiveIntensity: 0.35,
    roughness: 0.18,
    metalness: 0.92,
  });

  const crimsonVelvet = new THREE.MeshStandardMaterial({
    color: 0x8a1824,
    roughness: 0.9,
    metalness: 0.02,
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
    emissiveIntensity: 2.2,
    roughness: 0.2,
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
    emissiveIntensity: 0.8,
    roughness: 0.2,
    metalness: 0.85,
  });

  const magnetAura = new THREE.MeshStandardMaterial({
    color: 0xff6b6b,
    emissive: new THREE.Color(0xb81d2c),
    emissiveIntensity: 0.75,
    roughness: 0.22,
    metalness: 0.8,
  });

  const bootsAura = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: new THREE.Color(0x0284c7),
    emissiveIntensity: 0.75,
    roughness: 0.22,
    metalness: 0.8,
  });

  const sandTerrain = new THREE.MeshStandardMaterial({
    color: 0xd6b07c,
    roughness: 0.92,
    metalness: 0.0,
  });

  const sandRoad = new THREE.MeshStandardMaterial({
    color: 0xc29863,
    roughness: 0.85,
    metalness: 0.02,
  });

  const grassTerrain = new THREE.MeshStandardMaterial({
    color: 0x567a46,
    roughness: 0.9,
    metalness: 0.0,
  });

  const cobbleRoad = new THREE.MeshStandardMaterial({
    color: 0x5c5855,
    roughness: 0.78,
    metalness: 0.04,
  });

  const whiteMarble = new THREE.MeshStandardMaterial({
    color: 0xf1ece4,
    roughness: 0.28,
    metalness: 0.08,
  });

  const lapisBlue = new THREE.MeshStandardMaterial({
    color: 0x1d4b8f,
    roughness: 0.55,
    metalness: 0.14,
  });

  const purpleVelvet = new THREE.MeshStandardMaterial({
    color: 0x581c6e,
    roughness: 0.88,
    metalness: 0.04,
  });

  const terracotta = new THREE.MeshStandardMaterial({
    color: 0xb55a3b,
    roughness: 0.8,
    metalness: 0.03,
  });

  const cypressGreen = new THREE.MeshStandardMaterial({
    color: 0x2d5432,
    roughness: 0.88,
    metalness: 0.0,
  });

  const orangeFruit = new THREE.MeshStandardMaterial({
    color: 0xf5821f,
    roughness: 0.45,
    metalness: 0.05,
  });

  const romanBrick = new THREE.MeshStandardMaterial({
    color: 0x8e4c3a,
    roughness: 0.85,
    metalness: 0.02,
  });

  const darkMarble = new THREE.MeshStandardMaterial({
    color: 0x2a242b,
    roughness: 0.3,
    metalness: 0.12,
  });

  const waterPool = new THREE.MeshStandardMaterial({
    color: 0x3b91b8,
    roughness: 0.12,
    metalness: 0.35,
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
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.85,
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
 * Composite 10-part Seminarista runner rig grounded at y = 0
 */
export function createSeminaristaModel(mats: MaterialLibrary): CharacterRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), mats.shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  const makeLeg = (xOffset: number) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(xOffset, 0.56, 0);
    const trouser = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.44, 10), mats.cassockBlack);
    trouser.position.y = -0.22;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.28), mats.seminaristaShoe);
    shoe.position.set(0, -0.49, -0.05);
    legGroup.add(trouser, shoe);
    return legGroup;
  };
  const leftLeg = makeLeg(-0.14);
  const rightLeg = makeLeg(0.14);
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

  // Congregation Scapular (front & back vertical panels over torso/skirt)
  const scapularGroup = new THREE.Group();
  const scapYoke = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.50), mats.semScapular);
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

  // Choral Mantle / Dominican & Carmelite Cappa (draped over shoulders & back, open at front)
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

  // Lowered Monastic Hood / Cowl resting around shoulders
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
  const cordHang = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.56, 8), mats.sashBurgundy);
  cordHang.position.set(-0.24, 0.68, -0.08);
  rosaryGroup.add(cordHang);
  for (const ky of [0.76, 0.62, 0.48]) {
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), mats.sashBurgundy);
    knot.position.set(-0.24, ky, -0.08);
    rosaryGroup.add(knot);
  }
  const rosaryStrand = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.52, 8), mats.semRosary);
  rosaryStrand.position.set(0.25, 0.7, -0.1);
  const rCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.085, 0.018), mats.semRosary);
  rCrossV.position.set(0.25, 0.41, -0.1);
  const rCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.018), mats.semRosary);
  rCrossH.position.set(0.25, 0.43, -0.1);
  rosaryGroup.add(rosaryStrand, rCrossV, rCrossH);
  rosaryGroup.visible = false;
  bodyPivot.add(rosaryGroup);

  // Cassock front button row (Jesuit / Diocesan)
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

  // Raised Monastic Hood (Carthusian)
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

  const makeArm = (xOffset: number) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(xOffset, 1.44, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.078, 0.44, 10), mats.cassockBlack);
    sleeve.position.y = -0.2;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), mats.skin);
    hand.position.y = -0.46;
    armGroup.add(sleeve, hand);
    return armGroup;
  };
  const leftArm = makeArm(-0.32);
  const rightArm = makeArm(0.32);
  bodyPivot.add(leftArm, rightArm);

  enableShadows(bodyPivot, true, true);
  return {
    group,
    bodyPivot,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    cassockSkirt,
    shadow,
    collarMesh: collar,
    scapularGroup,
    mantleGroup,
    hoodCollarGroup,
    hoodUpGroup,
    rosaryGroup,
    buttonsGroup,
  };
}

/**
 * Composite 12-part allegorical "Desidia Espiritual" pursuer rig
 * (Hooded shadow cloak, glowing ember eyes, heavy iron chain & leaden hourglass)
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

  const makeLeg = (xOffset: number) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(xOffset, 0.56, 0);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.08, 0.44, 10), mats.desidiaCloak);
    leg.position.y = -0.22;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.3), mats.desidiaIron);
    boot.position.set(0, -0.49, -0.05);
    legGroup.add(leg, boot);
    return legGroup;
  };
  const leftLeg = makeLeg(-0.15);
  const rightLeg = makeLeg(0.15);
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

  // Heavy draped hood-mantle and iron chain sash across torso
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

  const makeArm = (xOffset: number) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(xOffset, 1.44, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.12, 0.46, 10), mats.desidiaHood);
    sleeve.position.y = -0.21;
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 12), mats.desidiaIron);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.42;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), mats.desidiaSkin);
    hand.position.y = -0.47;
    armGroup.add(sleeve, cuff, hand);
    return armGroup;
  };
  const leftArm = makeArm(-0.35);
  const rightArm = makeArm(0.35);
  bodyPivot.add(leftArm, rightArm);

  // Heavy hourglass of wasted time held in right hand
  const hourglass = new THREE.Group();
  hourglass.position.set(0, -0.52, -0.14);
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12), mats.desidiaIron);
  topCap.position.y = 0.16;
  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12), mats.desidiaIron);
  botCap.position.y = -0.16;
  const topBulb = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 10), mats.desidiaGlow);
  topBulb.rotation.x = Math.PI;
  topBulb.position.y = 0.07;
  const botBulb = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 10), mats.desidiaGlow);
  botBulb.position.y = -0.07;
  hourglass.add(topCap, botCap, topBulb, botBulb);
  rightArm.add(hourglass);

  // Trailing heavy iron chain link from left wrist
  const chainLink = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 8), mats.desidiaIron);
  chainLink.position.set(0, -0.62, 0.06);
  const shackleWeight = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mats.desidiaIron);
  shackleWeight.position.set(0, -0.82, 0.08);
  leftArm.add(chainLink, shackleWeight);

  // Subtle ember aura ring around Desidia's feet
  const footAura = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.025, 8, 24),
    mats.desidiaGlow,
  );
  footAura.rotation.x = Math.PI / 2;
  footAura.position.y = 0.04;
  group.add(footAura);

  // Crisp compact 3D nameplate directly over Desidia Espiritual's hood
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
    leftLeg,
    rightLeg,
    cassockSkirt,
    shadow,
    labelSprite,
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
    // Extended outdoor terrain so there is never a floating rectangle in a void
    const terrain = new THREE.Mesh(new THREE.PlaneGeometry(78, len), wideTerrainMat);
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.set(0, -0.05, 0);
    terrain.receiveShadow = true;
    seg.add(terrain);
  }

  const road = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.2, len), floorMat);
  road.position.set(0, -0.1, 0);
  road.receiveShadow = true;
  seg.add(road);

  // Raised lateral road curbs framing the 3 lanes
  const sideCurbGeo = new THREE.BoxGeometry(0.28, 0.12, len);
  for (const sx of [-3.92, 3.92]) {
    const sideCurb = new THREE.Mesh(sideCurbGeo, trimMat);
    sideCurb.position.set(sx, 0.06, 0);
    sideCurb.receiveShadow = true;
    seg.add(sideCurb);
  }

  // Center aisle runner + gilded outer framing
  const runner = new THREE.Mesh(new THREE.PlaneGeometry(2.15, len), runnerMat);
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0, 0.025, 0);
  runner.receiveShadow = true;
  seg.add(runner);

  const stripGeo = new THREE.PlaneGeometry(0.09, len);
  const studGeo = new THREE.BoxGeometry(0.11, 0.03, 0.36);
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

function addCypressTree(seg: THREE.Group, mats: MaterialLibrary, x: number, z: number, height = 5.2): void {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.4, 8), mats.oakDark);
  trunk.position.set(x, 0.7, z);
  const foliage1 = new THREE.Mesh(new THREE.ConeGeometry(0.95, height * 0.75, 10), mats.cypressGreen);
  foliage1.position.set(x, 1.2 + height * 0.35, z);
  const foliage2 = new THREE.Mesh(new THREE.ConeGeometry(0.65, height * 0.45, 10), mats.cypressGreen);
  foliage2.position.set(x, 1.5 + height * 0.62, z);
  seg.add(trunk, foliage1, foliage2);
}

function addSanctuaryLamp(
  seg: THREE.Group,
  mats: MaterialLibrary,
  x: number,
  y: number,
  z: number,
): void {
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 6), mats.brass);
  chain.position.set(x, y + 0.5, z);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.1, 0.2, 10), mats.brass);
  bowl.position.set(x, y, z);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mats.candleFlame);
  glow.position.set(x, y + 0.14, z);
  seg.add(chain, bowl, glow);
}

/**
 * Builds one of 10 distinct 3D environment segments matching each catechetical level
 */
export function createEnvironmentSegment(theme: EnvironmentTheme, mats: MaterialLibrary): THREE.Group {
  const seg = new THREE.Group();
  const len = CORRIDOR_SEGMENT_LENGTH;
  const halfW = 4.65;

  switch (theme) {
    // 1. KERIGMA: Camino de Emaús (Open golden-hour desert stone road, stone wayside arches, cypresses, amphorae)
    case 'desert_road': {
      addLaneTracks(seg, mats, mats.sandRoad, mats.terracotta, mats.stoneTrim, len, mats.sandTerrain);
      for (const side of [-1, 1]) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, len), mats.stoneTrim);
        curb.position.set(side * (halfW + 0.15), 0.17, 0);
        seg.add(curb);

        // Roman/Judean milestone & clay amphora + wayside oil lantern post
        const milestone = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.55, 10), mats.stone);
        milestone.position.set(side * (halfW + 0.65), 0.77, -3);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mats.stoneTrim);
        cap.position.set(side * (halfW + 0.65), 1.55, -3);
        const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.75, 10), mats.terracotta);
        jar.position.set(side * (halfW + 0.65), 0.37, 2.6);

        // Distant desert sandstone arch pillar
        const outerPillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.2, 1.1), mats.stone);
        outerPillar.position.set(side * (halfW + 7.5), 2.1, -2);
        const outerBoulder = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 0), mats.sandRoad);
        outerBoulder.position.set(side * (halfW + 10.5), 0.55, 3.0);
        seg.add(milestone, cap, jar, outerPillar, outerBoulder);

        addCypressTree(seg, mats, side * (halfW + 2.6), -1.5, 5.6);
        addCypressTree(seg, mats, side * (halfW + 5.8), 3.2, 4.6);
      }
      break;
    }

    // 2. SACRAMENTOS: Nave Bautismal (Marble nave, stained glass, stone baptismal fonts, hanging sanctuary lamps)
    case 'baptistry_nave': {
      addLaneTracks(seg, mats, mats.floor, mats.carpet, mats.brass, len);
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.8, len), mats.stone);
        wall.position.set(side * (halfW + 0.25), 3.4, 0);
        const wainscot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.5, len), mats.oak);
        wainscot.position.set(side * (halfW + 0.23), 0.75, 0);
        const cornice = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, len), mats.stoneTrim);
        cornice.position.set(side * (halfW + 0.18), 1.56, 0);
        const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.4, 2.2), mats.stoneTrim);
        windowFrame.position.set(side * (halfW - 0.04), 3.7, 0);
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.95), mats.stainedGlass);
        glass.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
        glass.position.set(side * (halfW - 0.14), 3.7, 0);

        // Stone baptismal font / holy water basin
        const fontPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.9, 10), mats.whiteMarble);
        fontPedestal.position.set(side * (halfW - 0.55), 0.45, 2.2);
        const fontBasin = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.34, 0.28, 12), mats.whiteMarble);
        fontBasin.position.set(side * (halfW - 0.55), 0.98, 2.2);
        const water = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 12), mats.waterPool);
        water.position.set(side * (halfW - 0.55), 1.11, 2.2);

        const col = new THREE.Mesh(new THREE.BoxGeometry(0.62, 6.2, 0.68), mats.stoneTrim);
        col.position.set(side * (halfW - 0.2), 3.1, -len / 2);
        const colCap = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.28, 0.88), mats.gold);
        colCap.position.set(side * (halfW - 0.2), 5.9, -len / 2);

        seg.add(wall, wainscot, cornice, windowFrame, glass, fontPedestal, fontBasin, water, col, colCap);
        addSanctuaryLamp(seg, mats, side * (halfW - 1.05), 4.7, 0);
      }
      const arch = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.5, 0.75, 0.68), mats.stoneTrim);
      arch.position.set(0, 6.25, -len / 2);
      const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2 + 0.6, len), mats.oakDark);
      ceiling.rotation.x = Math.PI / 2;
      ceiling.position.set(0, 6.65, 0);
      seg.add(arch, ceiling);
      break;
    }

    // 3. MANDAMIENTOS Y MORAL: Claustro de los Naranjos (Open-air sunny courtyard, tiled cloister eaves, orange trees)
    case 'cloister_courtyard': {
      addLaneTracks(seg, mats, mats.floor, mats.stoneTrim, mats.brass, len, mats.grassTerrain);
      for (const side of [-1, 1]) {
        for (const pz of [-4, 2]) {
          const base = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.3, 0.66), mats.stoneTrim);
          base.position.set(side * (halfW + 0.15), 0.78, pz);
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.3, 10), mats.stoneTrim);
          pillar.position.set(side * (halfW + 0.15), 2.3, pz);
          const capital = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 0.68), mats.stone);
          capital.position.set(side * (halfW + 0.15), 3.92, pz);
          seg.add(base, pillar, capital);
        }
        const arcadeLintel = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, len), mats.stone);
        arcadeLintel.position.set(side * (halfW + 0.15), 4.25, 0);
        const roofEave = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.24, len), mats.terracotta);
        roofEave.position.set(side * (halfW + 0.65), 4.62, 0);
        roofEave.rotation.z = side * -0.18;
        const lowParapet = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.72, len), mats.stoneTrim);
        lowParapet.position.set(side * (halfW + 0.15), 0.36, 0);
        seg.add(arcadeLintel, roofEave, lowParapet);

        // Orange tree in stone planter outside arcade
        const planter = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 1.4), mats.terracotta);
        planter.position.set(side * (halfW + 2.4), 0.275, -1);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.6, 8), mats.oakDark);
        trunk.position.set(side * (halfW + 2.4), 1.2, -1);
        const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.18, 10, 10), mats.cypressGreen);
        canopy.position.set(side * (halfW + 2.4), 2.5, -1);
        seg.add(planter, trunk, canopy);
        for (const [ox, oy, oz] of [
          [0.5, 2.35, 0.4],
          [-0.45, 2.65, -0.35],
          [0.2, 2.95, -0.5],
          [-0.25, 2.15, 0.55],
        ]) {
          const orange = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), mats.orangeFruit);
          orange.position.set(side * (halfW + 2.4) + ox, oy, -1 + oz);
          seg.add(orange);
        }

        addCypressTree(seg, mats, side * (halfW + 6.4), 3.0, 5.2);
      }
      break;
    }

    // 4. SAGRADA ESCRITURA: Gran Scriptorium (Tall oak bookshelves filled with sacred codices, lamps & hanging lanterns)
    case 'scriptorium_gallery': {
      addLaneTracks(seg, mats, mats.oak, mats.carpet, mats.gold, len);
      const bookMats = [mats.bookCrimson, mats.bookNavy, mats.bookBlack, mats.paper];
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.8, len), mats.oakDark);
        wall.position.set(side * (halfW + 0.35), 3.4, 0);
        seg.add(wall);

        // Towering oak bookcase bays + carved gold cornice
        const bookcaseBack = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.4, len - 1.2), mats.oak);
        bookcaseBack.position.set(side * (halfW - 0.1), 2.7, 0);
        const topCrown = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.25, len - 1.0), mats.gold);
        topCrown.position.set(side * (halfW - 0.2), 5.5, 0);
        seg.add(bookcaseBack, topCrown);

        for (let shelfIdx = 0; shelfIdx < 4; shelfIdx++) {
          const sy = 0.8 + shelfIdx * 1.25;
          const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.1, len - 1.2), mats.oakDark);
          shelf.position.set(side * (halfW - 0.2), sy, 0);
          seg.add(shelf);

          for (let b = -4; b <= 4; b += 2) {
            const bookBlock = new THREE.Mesh(
              new THREE.BoxGeometry(0.52, 0.82, 1.35),
              bookMats[(Math.abs(b) + shelfIdx) % bookMats.length],
            );
            bookBlock.position.set(side * (halfW - 0.22), sy + 0.46, b * 1.05);
            seg.add(bookBlock);
          }
        }

        const brassLamp = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.26, 10), mats.brass);
        brassLamp.position.set(side * (halfW - 0.85), 3.6, -len / 2 + 1.2);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mats.candleFlame);
        bulb.position.set(side * (halfW - 0.85), 3.45, -len / 2 + 1.2);
        seg.add(brassLamp, bulb);
      }
      addSanctuaryLamp(seg, mats, 0, 5.1, 0);
      const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2 + 0.6, len), mats.oakDark);
      ceiling.rotation.x = Math.PI / 2;
      ceiling.position.set(0, 6.65, 0);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.5, 0.65, 0.65), mats.oak);
      beam.position.set(0, 6.3, -len / 2);
      seg.add(ceiling, beam);
      break;
    }

    // 5. LITURGIA: Presbiterio de Vísperas (Candlelit dark marble, purple liturgical banners, tall candelabra, hanging censer)
    case 'candle_sanctuary': {
      addLaneTracks(seg, mats, mats.darkMarble, mats.purpleVelvet, mats.gold, len);
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.8, len), mats.darkMarble);
        wall.position.set(side * (halfW + 0.25), 3.4, 0);
        const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.5, 0.6), mats.stoneTrim);
        pilaster.position.set(side * (halfW - 0.15), 3.25, -len / 2);
        const banner = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.6, 1.6), mats.purpleVelvet);
        banner.position.set(side * (halfW - 0.1), 3.6, 0);
        const bannerTrim = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 1.68), mats.gold);
        bannerTrim.position.set(side * (halfW - 0.1), 1.85, 0);

        // Tall standing 3-candle liturgical candelabrum
        for (const cz of [-3, 3]) {
          const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 1.9, 10), mats.brass);
          stand.position.set(side * (halfW - 0.55), 0.95, cz);
          const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.72), mats.brass);
          crossbar.position.set(side * (halfW - 0.55), 1.9, cz);
          seg.add(stand, crossbar);
          for (const dz of [-0.26, 0, 0.26]) {
            const cBody = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 8), mats.paper);
            cBody.position.set(side * (halfW - 0.55), 2.1, cz + dz);
            const flame = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.17, 8), mats.candleFlame);
            flame.position.set(side * (halfW - 0.55), 2.34, cz + dz);
            seg.add(cBody, flame);
          }
        }
        seg.add(wall, pilaster, banner, bannerTrim);
      }
      addSanctuaryLamp(seg, mats, 0, 5.1, 0);
      const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2 + 0.6, len), mats.darkMarble);
      ceiling.rotation.x = Math.PI / 2;
      ceiling.position.set(0, 6.65, 0);
      const rib = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.5, 0.6, 0.6), mats.gold);
      rib.position.set(0, 6.3, -len / 2);
      seg.add(ceiling, rib);
      break;
    }

    // 6. DOGMAS MARIANOS: Basílica Mariana Celestial (White alabaster marble, lapis blue runner & dome)
    case 'marian_basilica': {
      addLaneTracks(seg, mats, mats.whiteMarble, mats.lapisBlue, mats.gold, len);
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.8, len), mats.whiteMarble);
        wall.position.set(side * (halfW + 0.25), 3.4, 0);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 6.2, 14), mats.whiteMarble);
        col.position.set(side * (halfW - 0.22), 3.1, -len / 2);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.3, 0.82), mats.gold);
        cap.position.set(side * (halfW - 0.22), 6.05, -len / 2);

        const niche = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 3.0), mats.lapisBlue);
        niche.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
        niche.position.set(side * (halfW - 0.04), 3.5, 0);
        const nicheFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, 1.95), mats.gold);
        nicheFrame.position.set(side * (halfW - 0.02), 3.5, 0);

        // White marble floral urn
        const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.22, 0.9, 12), mats.whiteMarble);
        urn.position.set(side * (halfW - 0.52), 0.45, 2.0);
        const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), mats.paper);
        bloom.position.set(side * (halfW - 0.52), 1.02, 2.0);

        seg.add(wall, col, cap, nicheFrame, niche, urn, bloom);
      }
      addSanctuaryLamp(seg, mats, 0, 5.2, 0);
      const vault = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2 + 0.6, len), mats.lapisBlue);
      vault.rotation.x = Math.PI / 2;
      vault.position.set(0, 6.65, 0);
      const arch = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.5, 0.65, 0.65), mats.whiteMarble);
      arch.position.set(0, 6.3, -len / 2);
      seg.add(vault, arch);
      break;
    }

    // 7. FILOSOFÍA ARISTOTÉLICO-TOMISTA: Pórtico de Aquino (Open-air classical marble colonnade & geometric plinths)
    case 'athenian_portico': {
      addLaneTracks(seg, mats, mats.whiteMarble, mats.stoneTrim, mats.gold, len, mats.grassTerrain);
      for (const side of [-1, 1]) {
        for (const cz of [-4.5, 1.5]) {
          const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.9), mats.whiteMarble);
          plinth.position.set(side * (halfW + 0.25), 0.175, cz);
          const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 4.4, 12), mats.whiteMarble);
          shaft.position.set(side * (halfW + 0.25), 2.55, cz);
          const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 0.95), mats.stoneTrim);
          abacus.position.set(side * (halfW + 0.25), 4.88, cz);
          seg.add(plinth, shaft, abacus);
        }
        const entablature = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, len), mats.whiteMarble);
        entablature.position.set(side * (halfW + 0.25), 5.34, 0);
        const goldFrieze = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.14, len), mats.gold);
        goldFrieze.position.set(side * (halfW + 0.25), 5.1, 0);
        seg.add(entablature, goldFrieze);

        // Philosophical brass armillary sphere on marble pedestal
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.15, 0.85), mats.stoneTrim);
        ped.position.set(side * (halfW + 2.2), 0.575, -1.5);
        const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 8, 20), mats.brass);
        ring1.position.set(side * (halfW + 2.2), 1.65, -1.5);
        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 8, 20), mats.gold);
        ring2.rotation.y = Math.PI / 2;
        ring2.position.set(side * (halfW + 2.2), 1.65, -1.5);
        const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), mats.lapisBlue);
        coreSphere.position.set(side * (halfW + 2.2), 1.65, -1.5);
        seg.add(ped, ring1, ring2, coreSphere);

        addCypressTree(seg, mats, side * (halfW + 5.2), 3.0, 5.6);
      }
      break;
    }

    // 8. TEOLOGÍA CATÓLICA: Galería Alta Gótica (High-gothic stained glass & crimson liturgical tapestries)
    case 'cathedral_catwalk': {
      addLaneTracks(seg, mats, mats.floor, mats.crimsonVelvet, mats.gold, len);
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7.2, len), mats.darkMarble);
        wall.position.set(side * (halfW + 0.25), 3.6, 0);
        const glassFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.45, 2.85), mats.stoneTrim);
        glassFrame.position.set(side * (halfW - 0.02), 4.0, 0);
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 4.15), mats.stainedGlass);
        glass.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
        glass.position.set(side * (halfW - 0.12), 4.0, 0);
        const tapestry = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.2, 1.4), mats.crimsonVelvet);
        tapestry.position.set(side * (halfW - 0.14), 1.25, 3.2);
        const tapestryTrim = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 1.44), mats.gold);
        tapestryTrim.position.set(side * (halfW - 0.14), 0.2, 3.2);
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 6.8, 0.66), mats.stoneTrim);
        pillar.position.set(side * (halfW - 0.2), 3.4, -len / 2);
        seg.add(wall, glassFrame, glass, tapestry, tapestryTrim, pillar);
      }
      addSanctuaryLamp(seg, mats, 0, 5.3, 0);
      const arch = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.5, 0.8, 0.66), mats.stoneTrim);
      arch.position.set(0, 6.65, -len / 2);
      const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2 + 0.6, len), mats.darkMarble);
      ceiling.rotation.x = Math.PI / 2;
      ceiling.position.set(0, 7.05, 0);
      seg.add(arch, ceiling);
      break;
    }

    // 9. HISTORIA DE LA IGLESIA: Vía Romana (Basalt cobble road, Roman brick arches & blazing braziers)
    case 'roman_via': {
      addLaneTracks(seg, mats, mats.cobbleRoad, mats.romanBrick, mats.stoneTrim, len, mats.grassTerrain);
      for (const side of [-1, 1]) {
        const brickWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.6, 3.2), mats.romanBrick);
        brickWall.position.set(side * (halfW + 0.5), 1.8, -3);
        const brickWall2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.6, 3.2), mats.romanBrick);
        brickWall2.position.set(side * (halfW + 0.5), 1.8, 3);
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.9, len), mats.stoneTrim);
        lintel.position.set(side * (halfW + 0.5), 4.0, 0);
        const crest = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.25, len), mats.romanBrick);
        crest.position.set(side * (halfW + 0.5), 4.55, 0);

        // Roman torch brazier
        const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.18, 1.35, 10), mats.brass);
        brazier.position.set(side * (halfW - 0.35), 0.675, 0);
        const fire = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.48, 8), mats.candleFlame);
        fire.position.set(side * (halfW - 0.35), 1.55, 0);

        seg.add(brickWall, brickWall2, lintel, crest, brazier, fire);
        addCypressTree(seg, mats, side * (halfW + 3.2), 0, 5.8);
      }
      break;
    }

    // 10. APOSTOLADO Y MISIÓN: Plaza Misionera (Grand open plaza, wooden mission crosses, festive banners & garlands)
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

        // Tall wooden mission cross overlooking the plaza
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 0.95), mats.stoneTrim);
        ped.position.set(side * (halfW + 2.2), 0.225, 2.5);
        const crossPost = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.6, 0.24), mats.oakDark);
        crossPost.position.set(side * (halfW + 2.2), 2.0, 2.5);
        const crossArm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.22), mats.oakDark);
        crossArm.position.set(side * (halfW + 2.2), 3.05, 2.5);

        seg.add(pole, finial, banner, bannerGold, ped, crossPost, crossArm);
        addCypressTree(seg, mats, side * (halfW + 4.8), -3.5, 4.8);
      }
      // Overhead festive pennant beam spanning high above plaza
      const bannerCord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, halfW * 2 + 0.6, 6), mats.gold);
      bannerCord.rotation.z = Math.PI / 2;
      bannerCord.position.set(0, 4.85, -2.5);
      seg.add(bannerCord);
      break;
    }
  }

  return seg;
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
 * Builds a distinctive 3D celebratory emblem tailored to each of the 10 catechetical levels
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

  switch (levelId) {
    // 1. Kerigma: Pentecostal Flame & Golden Solar Halo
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
      pulseGroup.add(centerFlame, leftFlame, rightFlame);

      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const ray = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), mats.gold);
        ray.position.set(Math.cos(angle) * 1.16, Math.sin(angle) * 1.16, 0);
        orbitGroup.add(ray);
      }
      break;
    }

    // 2. Sacramentos: Crown of Seven Luminous Sacramental Orbs + Chalice Core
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

    // 3. Mandamientos y Moral: Twin Golden Decalogue Tablets & Laurel Halo
    case 3: {
      for (const sx of [-0.28, 0.28]) {
        const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.1), mats.whiteMarble);
        tablet.position.set(sx, 0, 0);
        const topArc = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.1, 14), mats.whiteMarble);
        topArc.rotation.x = Math.PI / 2;
        topArc.position.set(sx, 0.36, 0);
        const border = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.76, 0.06), mats.gold);
        border.position.set(sx, 0, -0.03);
        pulseGroup.add(tablet, topArc, border);
      }
      const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.055, 10, 28), mats.cypressGreen);
      const goldBand = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.028, 8, 28), mats.gold);
      ringGroup.add(wreath, goldBand);
      break;
    }

    // 4. Sagrada Escritura: Radiant Open Gospel Codex & Golden Halo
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
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.58 + i * 0.22, 0.025, 8, 24), mats.purpleVelvet);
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
      const glassDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.08, 24), mats.stainedGlass);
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
