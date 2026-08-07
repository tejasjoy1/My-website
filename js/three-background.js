/* ==========================================================
   THREE BACKGROUND
   Premium Portfolio
   Part 1
========================================================== */

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/* ==========================================================
   CONFIG
========================================================== */

const CONFIG = {

    model: "assets/shield.glb",

    restPositionX: -1.2,

    cameraZ: 7,

    modelSize: 4.5,

    idleRotationSpeed: 0.35,

    floatAmplitude: 0.12,

    mouseTilt: 0.08,

    pixelRatio: 2

};

/* ==========================================================
   STATE
========================================================== */

let renderer;
let scene;
let camera;

let responsiveGroup;
let heroGroup;
let heroModel;

let clock;

const mouse = {

    x:0,
    y:0

};

const targetTilt = {

    x:0,
    y:0

};

const currentTilt = {

    x:0,
    y:0

};

export const sceneRefs = {

    camera:null,

    torusGroup:null,

    torusMesh:null,

    reducedMotion:window.matchMedia(
        "(prefers-reduced-motion:reduce)"
    ).matches

};

/* ==========================================================
   RENDERER
========================================================== */

function initRenderer(canvas){

    renderer = new THREE.WebGLRenderer({

        canvas,

        alpha:true,

        antialias:true,

        powerPreference:"high-performance"

    });

    renderer.setPixelRatio(

        Math.min(
            window.devicePixelRatio,
            CONFIG.pixelRatio
        )

    );

    renderer.setSize(

        window.innerWidth,

        window.innerHeight

    );

    renderer.outputColorSpace =
        THREE.SRGBColorSpace;

    renderer.toneMapping =
        THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.15;

    renderer.shadowMap.enabled = true;

    renderer.shadowMap.type =
        THREE.PCFSoftShadowMap;

}

/* ==========================================================
   SCENE
========================================================== */

function initScene(){

    scene = new THREE.Scene();

}

/* ==========================================================
   CAMERA
========================================================== */

function initCamera(){

    camera = new THREE.PerspectiveCamera(

        45,

        window.innerWidth /
        window.innerHeight,

        0.1,

        100

    );

    camera.position.set(

        0,

        0,

        CONFIG.cameraZ

    );

}

/* ==========================================================
   LIGHTING
========================================================== */

function initLighting(){

    /* Ambient */

    const hemi = new THREE.HemisphereLight(

        0xffffff,

        0xded6cb,

        1.25

    );

    scene.add(hemi);

    /* Main */

    const key = new THREE.DirectionalLight(

        0xffffff,

        2.2

    );

    key.position.set(

        5,

        8,

        6

    );

    key.castShadow = true;

    key.shadow.mapSize.set(

        2048,

        2048

    );

    key.shadow.radius = 8;

    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 8;
    key.shadow.camera.bottom = -8;

    scene.add(key);

    /* Fill */

    const fill = new THREE.PointLight(

        0xff6f5e,

        5,

        18

    );

    fill.position.set(

        -5,

        -2,

        4

    );

    scene.add(fill);

    /* Rim */

    const rim = new THREE.PointLight(

        0xeaf2ff,

        3,

        15

    );

    rim.position.set(

        0,

        3,

        -6

    );

    scene.add(rim);

}

/* ==========================================================
   GROUPS
========================================================== */

function initGroups(){

    responsiveGroup =
        new THREE.Group();

    heroGroup =
        new THREE.Group();

    responsiveGroup.add(heroGroup);

    responsiveGroup.position.x =
        CONFIG.restPositionX;

    scene.add(responsiveGroup);

}

/* ==========================================================
   HERO MODEL
========================================================== */

async function loadHeroModel(){

    const loader = new GLTFLoader();

    try{

        const gltf = await loader.loadAsync(
            CONFIG.model
        );

        heroModel = gltf.scene;

        /* ---------- Center ---------- */

        const box = new THREE.Box3()
            .setFromObject(heroModel);

        const center =
            box.getCenter(
                new THREE.Vector3()
            );

        const size =
            box.getSize(
                new THREE.Vector3()
            );

        heroModel.position.sub(center);

        const maxDimension = Math.max(
            size.x,
            size.y,
            size.z
        );

        const scale =
            CONFIG.modelSize /
            maxDimension;

        heroModel.scale.setScalar(scale);

        /* ---------- Shadows ---------- */

        heroModel.traverse((child)=>{

            if(!child.isMesh) return;

            child.castShadow = true;
            child.receiveShadow = true;

        });

        heroGroup.add(heroModel);

    }

    catch(error){

        console.error(
            "GLB failed to load",
            error
        );

        heroModel =
            createFallbackObject();

        heroGroup.add(heroModel);

    }

    sceneRefs.camera = camera;
    sceneRefs.torusGroup = heroGroup;
    sceneRefs.torusMesh = heroModel;

}

/* ==========================================================
   FALLBACK
========================================================== */

function createFallbackObject(){

    const group =
        new THREE.Group();

    const geometry =
        new THREE.IcosahedronGeometry(
            1.3,
            1
        );

    const material =
        new THREE.MeshPhysicalMaterial({

            color:0xffffff,

            metalness:0.2,

            roughness:0.15,

            transmission:0.2,

            clearcoat:1

        });

    const mesh =
        new THREE.Mesh(
            geometry,
            material
        );

    mesh.castShadow = true;

    mesh.receiveShadow = true;

    group.add(mesh);

    return group;

}

/* ==========================================================
   SHADOW
========================================================== */

function createShadow(){

    const plane =
        new THREE.Mesh(

            new THREE.PlaneGeometry(
                50,
                50
            ),

            new THREE.ShadowMaterial({

                opacity:0.18

            })

        );

    plane.rotation.x =
        -Math.PI/2;

    plane.position.y =
        -1.4;

    plane.receiveShadow = true;

    scene.add(plane);

}

/* ==========================================================
   RESPONSIVE
========================================================== */

function updateResponsive(){

    const w =
        window.innerWidth;

    if(w < 600){

        responsiveGroup.scale.setScalar(
            0.45
        );

        responsiveGroup.position.x =
            -0.45;

        return;

    }

    if(w < 1024){

        responsiveGroup.scale.setScalar(
            0.7
        );

        responsiveGroup.position.x =
            -0.7;

        return;

    }

    responsiveGroup.scale.setScalar(
        1
    );

    responsiveGroup.position.x =
        CONFIG.restPositionX;

}

function initResize(){

    window.addEventListener(
        "resize",
        ()=>{

            camera.aspect =
                window.innerWidth /
                window.innerHeight;

            camera.updateProjectionMatrix();

            renderer.setSize(

                window.innerWidth,

                window.innerHeight

            );

            updateResponsive();

        }
    );

}

/* ==========================================================
   MOUSE INTERACTION
========================================================== */

function initMouse() {

    window.addEventListener("mousemove", (e) => {

        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = (e.clientY / window.innerHeight) * 2 - 1;

        targetTilt.x = -mouse.y * CONFIG.mouseTilt;
        targetTilt.y = mouse.x * CONFIG.mouseTilt;

    });

}

/* ==========================================================
   ANIMATION
========================================================== */

function animate() {

    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    if (heroModel) {

        /* Smooth Mouse */

        currentTilt.x +=
            (targetTilt.x - currentTilt.x) * 0.05;

        currentTilt.y +=
            (targetTilt.y - currentTilt.y) * 0.05;

        /* Floating */

        heroModel.position.y =
            Math.sin(elapsed * 1.2) *
            CONFIG.floatAmplitude;

        heroModel.position.x =
            Math.sin(elapsed * 0.6) * 0.04;

        /* Horizontal Rotation */

        heroModel.rotation.x = currentTilt.x;

        heroModel.rotation.y =
            elapsed *
            CONFIG.idleRotationSpeed +
            currentTilt.y;

        heroModel.rotation.z = 0;

    }

    renderer.render(scene, camera);

}

/* ==========================================================
   INITIALIZE
========================================================== */

export async function initThreeBackground() {

    const canvas =
        document.getElementById(
            "three-bg-canvas"
        );

    if (!canvas) return;

    clock = new THREE.Clock();

    initRenderer(canvas);

    initScene();

    initCamera();

    initLighting();

    initGroups();

    createShadow();

    await loadHeroModel();

    updateResponsive();

    initResize();

    initMouse();

    animate();

}

/* ==========================================================
   START
========================================================== */

initThreeBackground();

/* ==========================================================
   CLEANUP
========================================================== */

export function disposeThreeBackground() {

    renderer.dispose();

}