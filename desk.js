
import * as THREE from "three";

import { OrbitControls } from
    "three/addons/controls/OrbitControls.js";

import { RoundedBoxGeometry } from
    "three/addons/geometries/RoundedBoxGeometry.js";


// ==========================================
// 01 — SCENE
// ==========================================

const container = document.getElementById("desk-container");
const canvas = document.getElementById("desk-canvas");

const scene = new THREE.Scene();

scene.background = new THREE.Color("#e6bfce");

const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / container.clientHeight,
    0.1,
    100
);

camera.position.set(8, 8, 10);

const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true
});

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

renderer.setSize(
    container.clientWidth,
    container.clientHeight,
    false
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

renderer.outputColorSpace = THREE.SRGBColorSpace;


// ==========================================
// 02 — CAMERA
// ==========================================

const controls = new OrbitControls(camera, canvas);

controls.target.set(0, 2, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.08;

controls.minDistance = 2;
controls.maxDistance = 24;
controls.maxPolarAngle = Math.PI * 0.49;

controls.update();

const originalCamera = camera.position.clone();
const originalTarget = controls.target.clone();


// ==========================================
// 03 — LIGHTS
// ==========================================

const ambient = new THREE.HemisphereLight(
    "#fff5e8",
    "#806b88",
    1.6
);

scene.add(ambient);

const sunlight = new THREE.DirectionalLight(
    "#fff0df",
    2.4
);

sunlight.position.set(4, 10, 5);
sunlight.castShadow = true;

sunlight.shadow.mapSize.set(2048, 2048);

sunlight.shadow.camera.left = -8;
sunlight.shadow.camera.right = 8;
sunlight.shadow.camera.top = 8;
sunlight.shadow.camera.bottom = -8;

sunlight.shadow.normalBias = 0.025;

scene.add(sunlight);

const fillLight = new THREE.DirectionalLight(
    "#c5b5ff",
    0.7
);

fillLight.position.set(-5, 5, -4);

scene.add(fillLight);


// ==========================================
// 04 — MATERIALS
// ==========================================

function mat(color, roughness = 0.6, metalness = 0) {

    return new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness
    });

}

const cream = mat("#fff4dc");
const paper = mat("#f7f0df");
const black = mat("#242329", 0.4);
const silver = mat("#bfc3c9", 0.3, 0.75);
const gold = mat("#c9a45b", 0.3, 0.65);
const pink = mat("#d98ba7");
const red = mat("#ba3443", 0.3);
const green = mat("#48684c");
const purple = mat("#8566a8");


// ==========================================
// 05 — WOOD TEXTURE
// ==========================================

const woodCanvas = document.createElement("canvas");

woodCanvas.width = 1024;
woodCanvas.height = 512;

const woodCtx = woodCanvas.getContext("2d");

woodCtx.fillStyle = "#ba916e";
woodCtx.fillRect(0, 0, 1024, 512);

for (let i = 0; i < 2000; i++) {

    const y = Math.random() * 512;

    woodCtx.strokeStyle = Math.random() > 0.5
        ? "rgba(80,40,20,0.07)"
        : "rgba(255,230,190,0.1)";

    woodCtx.lineWidth = Math.random() * 2 + 0.2;

    woodCtx.beginPath();
    woodCtx.moveTo(0, y);

    woodCtx.bezierCurveTo(
        350, y + Math.random() * 15,
        700, y - Math.random() * 15,
        1024, y
    );

    woodCtx.stroke();

}

const woodTexture = new THREE.CanvasTexture(woodCanvas);

woodTexture.colorSpace = THREE.SRGBColorSpace;

const wood = new THREE.MeshStandardMaterial({
    map: woodTexture,
    roughness: 0.75
});

const darkWood = mat("#936748");


// ==========================================
// 06 — GEOMETRY HELPERS
// ==========================================

function mesh(geometry, material, x = 0, y = 0, z = 0) {

    const object = new THREE.Mesh(geometry, material);

    object.position.set(x, y, z);

    object.castShadow = true;
    object.receiveShadow = true;

    return object;

}

function box(w, h, d, material, x = 0, y = 0, z = 0) {

    return mesh(
        new THREE.BoxGeometry(w, h, d),
        material,
        x, y, z
    );

}

function rounded(w, h, d, material, x = 0, y = 0, z = 0) {

    return mesh(
        new RoundedBoxGeometry(
            w, h, d,
            3,
            Math.min(w, h, d) * 0.15
        ),
        material,
        x, y, z
    );

}

function cylinder(rt, rb, h, material, x = 0, y = 0, z = 0) {

    return mesh(
        new THREE.CylinderGeometry(rt, rb, h, 32),
        material,
        x, y, z
    );

}

function sphere(radius, material, x = 0, y = 0, z = 0) {

    return mesh(
        new THREE.SphereGeometry(radius, 24, 16),
        material,
        x, y, z
    );

}

function rod(start, end, radius, material) {

    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);

    const direction = b.clone().sub(a);

    const object = cylinder(
        radius,
        radius,
        direction.length(),
        material
    );

    object.position.copy(
        a.clone().add(b).multiplyScalar(0.5)
    );

    object.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.normalize()
    );

    return object;

}


// ==========================================
// 07 — PRINTED TEXTURES
// ==========================================

function textTexture(background, foreground, lines) {

    const c = document.createElement("canvas");

    c.width = 512;
    c.height = 512;

    const ctx = c.getContext("2d");

    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = foreground;
    ctx.textAlign = "center";

    lines.forEach((line, i) => {

        ctx.font = i === 0
            ? "bold 62px Arial"
            : "30px Arial";

        ctx.fillText(
            line,
            256,
            130 + i * 75,
            460
        );

    });

    const texture = new THREE.CanvasTexture(c);

    texture.colorSpace = THREE.SRGBColorSpace;

    return texture;

}

function printedMaterial(bg, fg, lines) {

    return new THREE.MeshStandardMaterial({
        map: textTexture(bg, fg, lines),
        roughness: 0.75
    });

}


// ==========================================
// 08 — FLOOR AND DESK
// ==========================================

scene.add(
    box(
        200, 0.1, 200,
        mat("#dfb4c5"),
        0, -0.06, 0
    )
);

const desk = new THREE.Group();

desk.add(
    rounded(7.6, 0.18, 4.5, wood, 0, 2, 0)
);

const deskHeight = 2.09;

for (const x of [-3.45, 3.45]) {

    for (const z of [-1.9, 1.9]) {

        desk.add(
            rounded(
                0.22, 1.9, 0.22,
                darkWood,
                x, 0.95, z
            )
        );

    }

}

desk.add(
    box(7.1, 0.22, 0.12, darkWood, 0, 1.8, -2)
);

scene.add(desk);


// ==========================================
// 09 — INTERACTIVE OBJECT SYSTEM
// ==========================================

const objects = [];

function register(
    object,
    name,
    position,
    rotation = 0,
    options = {}
) {

    object.position.set(...position);
    object.rotation.y = rotation;

    object.userData.interactive = true;
    object.userData.name = name;
    object.userData.movable = options.movable !== false;
    object.userData.action = options.action || null;
    object.userData.link = options.link || null;

    const parent = options.parent || scene;

    parent.add(object);

    object.userData.originalPosition =
        object.position.clone();

    object.userData.originalRotation =
        object.rotation.clone();

    objects.push(object);

    return object;

}


// ==========================================
// 10 — LAPTOP
// ==========================================

const laptop = new THREE.Group();

laptop.add(
    rounded(1.95, 0.08, 1.3, silver, 0, 0.04, 0)
);

laptop.add(
    rounded(1.7, 0.018, 0.68, black, 0, 0.09, -0.15)
);

// Keyboard

for (let row = 0; row < 5; row++) {

    for (let col = 0; col < 13; col++) {

        laptop.add(
            rounded(
                0.105, 0.025, 0.095,
                black,
                -0.75 + col * 0.125,
                0.108,
                -0.42 + row * 0.125
            )
        );

    }

}

// Trackpad

laptop.add(
    rounded(
        0.65, 0.015, 0.35,
        mat("#a5a9ae"),
        0, 0.088, 0.39
    )
);

const laptopHinge = new THREE.Group();

laptopHinge.position.set(0, 0.09, -0.61);

laptopHinge.add(
    rounded(1.95, 1.2, 0.065, silver, 0, 0.6, 0)
);

laptopHinge.add(
    rounded(1.83, 1.08, 0.025, black, 0, 0.6, 0.042)
);

const screenMaterial = new THREE.MeshBasicMaterial({
    map: textTexture(
        "#e9b3cb",
        "#482a42",
        ["MARTA", "Creative world", "Web projects"]
    )
});

const laptopScreen = box(
    1.73, 0.98, 0.008,
    screenMaterial,
    0, 0.6, 0.06
);

laptopHinge.add(laptopScreen);

laptopHinge.add(
    sphere(0.018, black, 0, 1.15, 0.06)
);

laptopHinge.rotation.x = -0.15;

laptop.add(laptopHinge);

let laptopOpen = true;

register(
    laptop,
    "Laptop — Websites",
    [0.35, deskHeight, -0.95],
    -0.08,
    {
        link: "work.html",
        action: () => {

            laptopOpen = !laptopOpen;

        }
    }
);


// ==========================================
// 11 — DESK LAMP
// ==========================================

const lamp = new THREE.Group();

lamp.add(
    cylinder(0.34, 0.4, 0.09, red, 0, 0.045, 0)
);

lamp.add(
    rod(
        [0, 0.09, 0],
        [0, 1.05, 0],
        0.045,
        red
    )
);

lamp.add(
    rod(
        [0, 1.05, 0],
        [0.55, 1.65, 0.15],
        0.045,
        red
    )
);

lamp.add(
    sphere(0.09, gold, 0, 1.05, 0)
);

lamp.add(
    cylinder(
        0.15, 0.38, 0.4,
        red,
        0.55, 1.65, 0.15
    )
);

const bulbMaterial = new THREE.MeshStandardMaterial({
    color: "#fff2cc",
    emissive: "#ffe4b5",
    emissiveIntensity: 2
});

lamp.add(
    sphere(
        0.12,
        bulbMaterial,
        0.55, 1.43, 0.15
    )
);

const lampLight = new THREE.SpotLight(
    "#ffe4b5",
    35,
    8,
    Math.PI / 3,
    0.65,
    2
);

lampLight.position.set(0.55, 1.4, 0.15);

lampLight.target.position.set(1, 0, 0.4);

lampLight.castShadow = true;
lampLight.shadow.mapSize.set(1024, 1024);

lamp.add(lampLight);
lamp.add(lampLight.target);

let lightOn = true;

function toggleLight() {

    lightOn = !lightOn;

    lampLight.intensity = lightOn ? 35 : 0;

    bulbMaterial.emissiveIntensity =
        lightOn ? 2 : 0;

}

register(
    lamp,
    "Desk lamp",
    [-2.9, deskHeight, -1.45],
    0,
    {
        action: toggleLight
    }
);


// ==========================================
// 12 — BOOKS AND MAGAZINE
// ==========================================

function createBook(
    title,
    color,
    width,
    depth,
    thickness
) {

    const book = new THREE.Group();

    const coverMaterial = mat(color);

    book.add(
        rounded(
            width - 0.04,
            thickness,
            depth - 0.05,
            paper,
            0, thickness / 2 + 0.025, 0
        )
    );

    book.add(
        box(
            width, 0.035, depth,
            coverMaterial,
            0, 0.018, 0
        )
    );

    book.add(
        box(
            0.045,
            thickness + 0.045,
            depth,
            coverMaterial,
            -width / 2 + 0.02,
            thickness / 2 + 0.02,
            0
        )
    );

    const cover = new THREE.Group();

    cover.position.set(
        -width / 2,
        thickness + 0.04,
        0
    );

    const printed = printedMaterial(
        color,
        "#fff6df",
        [title, "Marta"]
    );

    const top = box(
        width, 0.035, depth,
        [
            coverMaterial,
            coverMaterial,
            printed,
            coverMaterial,
            coverMaterial,
            coverMaterial
        ],
        width / 2, 0, 0
    );

    cover.add(top);

    book.add(cover);

    // Page details

    for (let i = 0; i < 12; i++) {

        book.add(
            box(
                width - 0.06,
                0.002,
                0.005,
                mat("#c9bda8"),
                0,
                0.04 + i * thickness / 13,
                depth / 2 - 0.023
            )
        );

    }

    book.userData.cover = cover;
    book.userData.open = false;

    return book;

}

const animatedBooks = [];

function addBook(
    title,
    color,
    size,
    position,
    rotation,
    link
) {

    const book = createBook(title, color, ...size);

    register(
        book,
        title,
        position,
        rotation,
        {
            link,
            action: () => {

                book.userData.open =
                    !book.userData.open;

            }
        }
    );

    animatedBooks.push(book);

    return book;

}

addBook(
    "SKETCHBOOK",
    "#657e55",
    [1.35, 1.65, 0.16],
    [-1.8, deskHeight, 0.6],
    -0.23,
    "sketches.html"
);

addBook(
    "EDITORIAL",
    "#b84461",
    [1.25, 1.6, 0.08],
    [2.4, deskHeight, 0.65],
    0.18,
    "work.html"
);

addBook(
    "VISUAL IDENTITY",
    "#68568d",
    [1.05, 1.35, 0.12],
    [2.7, deskHeight, -1.25],
    -0.12,
    "work.html"
);


// ==========================================
// 13 — PENCILS AND PENS
// ==========================================

function createPencil(color) {

    const pencil = new THREE.Group();

    const body = mesh(
        new THREE.CylinderGeometry(
            0.035, 0.035, 0.75, 6
        ),
        mat(color),
        0, 0, 0
    );

    pencil.add(body);

    pencil.add(
        cylinder(
            0, 0.035, 0.12,
            mat("#e0bd88"),
            0, 0.435, 0
        )
    );

    pencil.add(
        cylinder(
            0, 0.012, 0.05,
            black,
            0, 0.51, 0
        )
    );

    pencil.add(
        cylinder(
            0.036, 0.036, 0.065,
            silver,
            0, -0.4, 0
        )
    );

    pencil.add(
        cylinder(
            0.036, 0.036, 0.065,
            pink,
            0, -0.46, 0
        )
    );

    const group = new THREE.Group();

    pencil.rotation.z = Math.PI / 2;
    pencil.position.y = 0.038;

    group.add(pencil);

    return group;

}

const pencilColors = [
    "#edc343",
    "#c64363",
    "#5771ac",
    "#63935b",
    "#c477a7"
];

pencilColors.forEach((color, i) => {

    register(
        createPencil(color),
        "Colored pencil",
        [
            -0.7 + i * 0.25,
            deskHeight,
            1.35 + (i % 2) * 0.15
        ],
        -0.8 + i * 0.3
    );

});

function createPen(color) {

    const pen = new THREE.Group();

    pen.add(
        cylinder(
            0.04, 0.04, 0.7,
            mat(color)
        )
    );

    pen.add(
        cylinder(
            0.005, 0.04, 0.12,
            silver,
            0, 0.41, 0
        )
    );

    pen.add(
        cylinder(
            0.045, 0.045, 0.18,
            black,
            0, -0.32, 0
        )
    );

    pen.add(
        rounded(
            0.018, 0.2, 0.035,
            silver,
            0.05, -0.28, 0
        )
    );

    const group = new THREE.Group();

    pen.rotation.z = Math.PI / 2;
    pen.position.y = 0.045;

    group.add(pen);

    return group;

}

register(
    createPen("#252525"),
    "Black ink pen",
    [-2.6, deskHeight, 1.5],
    0.65
);

register(
    createPen("#bd4264"),
    "Pink pen",
    [1.25, deskHeight, 1.6],
    -0.8
);


// ==========================================
// 14 — CRYSTALS
// ==========================================

function createCrystal(color, height) {

    const group = new THREE.Group();

    const crystalMaterial =
        new THREE.MeshPhysicalMaterial({
            color,
            roughness: 0.2,
            metalness: 0.05,
            clearcoat: 1,
            flatShading: true
        });

    const crystal = mesh(
        new THREE.CylinderGeometry(
            0.13, 0.19, height * 0.7, 6
        ),
        crystalMaterial,
        0, height * 0.35, 0
    );

    group.add(crystal);

    group.add(
        mesh(
            new THREE.ConeGeometry(
                0.13, height * 0.3, 6
            ),
            crystalMaterial,
            0, height * 0.85, 0
        )
    );

    return group;

}

register(
    createCrystal("#9d78ce", 0.55),
    "Amethyst",
    [-3.15, deskHeight, 0.25],
    0.4
);

register(
    createCrystal("#e7a5bc", 0.38),
    "Rose quartz",
    [-2.8, deskHeight, 0.4],
    -0.5
);

register(
    createCrystal("#dce8e7", 0.45),
    "Clear quartz",
    [-3.05, deskHeight, 0.7],
    0.7
);


// ==========================================
// 15 — ANALOG CAMERA
// ==========================================

const analogCamera = new THREE.Group();

analogCamera.add(
    rounded(
        0.95, 0.58, 0.38,
        black,
        0, 0.29, 0
    )
);

analogCamera.add(
    rounded(
        0.96, 0.13, 0.39,
        silver,
        0, 0.55, 0
    )
);

analogCamera.add(
    rounded(
        0.96, 0.07, 0.39,
        silver,
        0, 0.035, 0
    )
);

function lensPart(radius, depth, material, z) {

    const part = cylinder(
        radius, radius, depth,
        material,
        0.05, 0.29, z
    );

    part.rotation.x = Math.PI / 2;

    analogCamera.add(part);

}

lensPart(0.24, 0.12, silver, 0.23);
lensPart(0.21, 0.25, black, 0.38);
lensPart(0.19, 0.05, silver, 0.52);

lensPart(
    0.155,
    0.015,
    new THREE.MeshPhysicalMaterial({
        color: "#293e52",
        roughness: 0.08,
        metalness: 0.6,
        clearcoat: 1
    }),
    0.55
);

// Viewfinder

analogCamera.add(
    rounded(
        0.17, 0.09, 0.015,
        black,
        -0.3, 0.52, 0.2
    )
);

// Shutter

analogCamera.add(
    cylinder(
        0.065, 0.065, 0.035,
        silver,
        0.32, 0.635, 0
    )
);

// Film advance dial

analogCamera.add(
    cylinder(
        0.1, 0.1, 0.045,
        black,
        -0.32, 0.64, 0
    )
);

register(
    analogCamera,
    "Analog camera",
    [1.9, deskHeight, -1.65],
    -0.35,
    {
        link: "sketches.html"
    }
);


// ==========================================
// 16 — 35MM PHOTOGRAPHIC FILM
// ==========================================

function createFilmRoll(name, color, foreground) {

    const roll = new THREE.Group();

    const labelMaterial =
        new THREE.MeshStandardMaterial({
            map: textTexture(
                color,
                foreground,
                [name, "35 mm", "36 EXP"]
            ),
            roughness: 0.45
        });

    // Metal film cartridge

    roll.add(
        cylinder(
            0.145, 0.145, 0.43,
            labelMaterial,
            0, 0.235, 0
        )
    );

    // Metal caps

    roll.add(
        cylinder(
            0.153, 0.153, 0.035,
            silver,
            0, 0.465, 0
        )
    );

    roll.add(
        cylinder(
            0.153, 0.153, 0.035,
            silver,
            0, 0.018, 0
        )
    );

    // Spool

    roll.add(
        cylinder(
            0.055, 0.055, 0.075,
            black,
            0, 0.51, 0
        )
    );

    // Film cartridge opening

    roll.add(
        rounded(
            0.055, 0.4, 0.08,
            black,
            0.145, 0.24, 0
        )
    );

    // Small film leader

    roll.add(
        box(
            0.14, 0.31, 0.008,
            mat("#654b35", 0.3),
            0.23, 0.24, 0
        )
    );

    return roll;

}

register(
    createFilmRoll(
        "GOLD 200",
        "#e6b62b",
        "#a92b27"
    ),
    "35mm — Gold 200",
    [2.95, deskHeight, 1.5],
    0.5,
    {
        link: "sketches.html"
    }
);

register(
    createFilmRoll(
        "COLOR 400",
        "#477b4c",
        "#ffffff"
    ),
    "35mm — Color 400",
    [3.25, deskHeight, 1.2],
    -0.4,
    {
        link: "sketches.html"
    }
);


// ==========================================
// 17 — PHOTOGRAPHIC NEGATIVES
// ==========================================

function createNegative() {

    const group = new THREE.Group();

    const c = document.createElement("canvas");

    c.width = 1024;
    c.height = 220;

    const ctx = c.getContext("2d");

    ctx.fillStyle = "#503827";
    ctx.fillRect(0, 0, 1024, 220);

    // Film frames

    for (let i = 0; i < 6; i++) {

        const x = 15 + i * 168;

        ctx.fillStyle = "#a57850";
        ctx.fillRect(x, 35, 150, 150);

        ctx.fillStyle = "#795b42";
        ctx.fillRect(x + 6, 41, 138, 138);

    }

    // Sprocket holes

    ctx.fillStyle = "#e7d5bb";

    for (let i = 0; i < 32; i++) {

        ctx.fillRect(i * 32 + 5, 6, 15, 19);
        ctx.fillRect(i * 32 + 5, 195, 15, 19);

    }

    const texture = new THREE.CanvasTexture(c);

    texture.colorSpace = THREE.SRGBColorSpace;

    const strip = box(
        1.45, 0.008, 0.31,
        [
            black,
            black,
            new THREE.MeshStandardMaterial({
                map: texture,
                roughness: 0.35
            }),
            black,
            black,
            black
        ],
        0, 0.006, 0
    );

    group.add(strip);

    return group;

}

register(
    createNegative(),
    "Photographic negatives",
    [2.15, deskHeight, 1.85],
    -0.18,
    {
        link: "sketches.html"
    }
);


// ==========================================
// 18 — PHOTOGRAPHIC PRINTS
// ==========================================

// Placeholder surfaces.
// Later we will use your original photographs.

function createPhoto(color) {

    const photo = new THREE.Group();

    photo.add(
        box(
            0.68, 0.012, 0.88,
            cream,
            0, 0.006, 0
        )
    );

    photo.add(
        box(
            0.57, 0.003, 0.64,
            mat(color),
            0, 0.014, -0.065
        )
    );

    return photo;

}

register(
    createPhoto("#a9a28d"),
    "Analog photograph",
    [0.65, deskHeight, 0.65],
    0.3,
    {
        link: "sketches.html"
    }
);

register(
    createPhoto("#9b777b"),
    "Photographic print",
    [1.3, deskHeight, 0.8],
    -0.25,
    {
        link: "sketches.html"
    }
);


// ==========================================
// 19 — DRAWER
// ==========================================

const drawerHousing = new THREE.Group();

drawerHousing.add(
    box(1.75, 0.08, 1.65, darkWood, 0, -0.3, 0)
);

drawerHousing.add(
    box(0.08, 0.4, 1.65, darkWood, -0.86, -0.1, 0)
);

drawerHousing.add(
    box(0.08, 0.4, 1.65, darkWood, 0.86, -0.1, 0)
);

drawerHousing.position.set(2.35, 1.8, 1.35);

scene.add(drawerHousing);

const drawer = new THREE.Group();

drawer.add(
    box(1.55, 0.07, 1.45, wood, 0, -0.22, 0)
);

drawer.add(
    box(1.7, 0.38, 0.12, wood, 0, -0.04, 0.78)
);

drawer.add(
    box(0.07, 0.27, 1.45, darkWood, -0.75, -0.08, 0)
);

drawer.add(
    box(0.07, 0.27, 1.45, darkWood, 0.75, -0.08, 0)
);

drawer.add(
    box(1.55, 0.27, 0.07, darkWood, 0, -0.08, -0.7)
);

// Brass handle

drawer.add(
    rod(
        [-0.2, -0.04, 0.88],
        [0.2, -0.04, 0.88],
        0.035,
        gold
    )
);

drawer.add(
    rod(
        [-0.2, -0.04, 0.8],
        [-0.2, -0.04, 0.88],
        0.025,
        gold
    )
);

drawer.add(
    rod(
        [0.2, -0.04, 0.8],
        [0.2, -0.04, 0.88],
        0.025,
        gold
    )
);

let drawerOpen = false;

register(
    drawer,
    "Photography drawer",
    [2.35, 1.8, 1.35],
    0,
    {
        movable: false,
        action: () => {

            drawerOpen = !drawerOpen;

        }
    }
);

// Film rolls inside the drawer

function drawerFilm(name, color, x, z) {

    const roll = createFilmRoll(
        name,
        color,
        "#ffffff"
    );

    const holder = new THREE.Group();

    roll.rotation.z = Math.PI / 2;
    roll.position.set(0.25, 0.15, 0);

    holder.add(roll);

    register(
        holder,
        "Film roll — " + name,
        [x, -0.185, z],
        0.3,
        {
            parent: drawer,
            link: "sketches.html"
        }
    );

}

drawerFilm("COLOR 400", "#437849", -0.4, -0.2);
drawerFilm("GOLD 200", "#d9a92e", 0.2, 0.15);
drawerFilm("B&W 400", "#444444", -0.3, 0.45);

register(
    createPhoto("#847f78"),
    "Photograph from drawer",
    [0.35, -0.18, -0.35],
    0.15,
    {
        parent: drawer,
        link: "sketches.html"
    }
);


// ==========================================
// 20 — RAYCASTER
// ==========================================

const raycaster = new THREE.Raycaster();

const pointer = new THREE.Vector2();

function updatePointer(event) {

    const rect = canvas.getBoundingClientRect();

    pointer.x =
        ((event.clientX - rect.left) / rect.width) * 2 - 1;

    pointer.y =
        -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);

}

function findInteractive(event) {

    updatePointer(event);

    const hits = raycaster.intersectObjects(
        scene.children,
        true
    );

    if (!hits.length) return null;

    // Respect objects that obstruct the view.

    let current = hits[0].object;

    while (current) {

        if (current.userData.interactive) {

            return current;

        }

        current = current.parent;

    }

    return null;

}


// ==========================================
// 21 — DRAG OBJECTS
// ==========================================

let selected = null;
let dragging = false;
let moved = false;

let startX = 0;
let startY = 0;

let dragPlane = new THREE.Plane();

const intersection = new THREE.Vector3();
const dragOffset = new THREE.Vector3();

canvas.addEventListener("pointerdown", event => {

    if (event.button !== 0) return;

    selected = findInteractive(event);

    if (!selected) return;

    controls.enabled = false;

    startX = event.clientX;
    startY = event.clientY;

    moved = false;
    dragging = false;

    if (!selected.userData.movable) return;

    const worldPosition = new THREE.Vector3();

    selected.getWorldPosition(worldPosition);

    dragPlane.setFromNormalAndCoplanarPoint(
        new THREE.Vector3(0, 1, 0),
        worldPosition
    );

    if (raycaster.ray.intersectPlane(
        dragPlane,
        intersection
    )) {

        dragOffset.copy(intersection)
            .sub(worldPosition);

        dragging = true;

        canvas.setPointerCapture(event.pointerId);

    }

}, true);

canvas.addEventListener("pointermove", event => {

    if (selected) {

        const distance = Math.hypot(
            event.clientX - startX,
            event.clientY - startY
        );

        if (distance > 5) moved = true;

    }

    if (dragging && selected && moved) {

        updatePointer(event);

        // Take items out of the drawer.

        if (selected.parent === drawer) {

            scene.attach(selected);

            selected.position.y = deskHeight;

            dragPlane.setFromNormalAndCoplanarPoint(
                new THREE.Vector3(0, 1, 0),
                new THREE.Vector3(0, deskHeight, 0)
            );

            dragOffset.set(0, 0, 0);

        }

        if (raycaster.ray.intersectPlane(
            dragPlane,
            intersection
        )) {

            const position = intersection.clone()
                .sub(dragOffset);

            selected.position.x = THREE.MathUtils.clamp(
                position.x, -3.4, 3.4
            );

            selected.position.z = THREE.MathUtils.clamp(
                position.z, -1.95, 1.95
            );

            selected.position.y = deskHeight;

        }

        canvas.style.cursor = "grabbing";

        window.hideObjectLabel?.();

        return;

    }

    if (selected) return;

    const hovered = findInteractive(event);

    if (hovered) {

        canvas.style.cursor = "pointer";

        const rect = container.getBoundingClientRect();

        window.showObjectLabel?.(
            hovered.userData.name,
            event.clientX - rect.left,
            event.clientY - rect.top
        );

    } else {

        canvas.style.cursor = "grab";

        window.hideObjectLabel?.();

    }

});

let clickTimer = null;

canvas.addEventListener("pointerup", event => {

    if (selected && !moved) {

        const object = selected;

        clearTimeout(clickTimer);

        clickTimer = setTimeout(() => {

            object.userData.action?.();

        }, 280);

    }

    if (canvas.hasPointerCapture(event.pointerId)) {

        canvas.releasePointerCapture(event.pointerId);

    }

    dragging = false;
    selected = null;

    controls.enabled = true;

    canvas.style.cursor = "grab";

});

canvas.addEventListener("pointercancel", () => {

    dragging = false;
    selected = null;

    controls.enabled = true;

});

canvas.addEventListener("pointerleave", () => {

    window.hideObjectLabel?.();

});


// ==========================================
// 22 — INSPECT OBJECTS IN 360 DEGREES
// ==========================================

const viewer = document.getElementById("object-viewer");
const viewerContent = document.getElementById("viewer-content");
const viewerTitle = document.getElementById("viewer-title");
const viewerLink = document.getElementById("viewer-link");

let inspectionRenderer = null;
let inspectionControls = null;
let inspectionScene = null;
let inspectionCamera = null;

function inspectObject(object) {

    if (!viewer) return;

    viewerTitle.textContent = object.userData.name;

    viewerContent.replaceChildren();

    const preview = document.createElement("div");

    preview.style.width = "100%";
    preview.style.height = "min(48vh, 420px)";
    preview.style.background = "#ead4dd";
    preview.style.borderRadius = "4px";

    viewerContent.appendChild(preview);

    const instructions = document.createElement("p");

    instructions.textContent =
        "Drag to rotate • Scroll to zoom";

    instructions.style.marginTop = "15px";
    instructions.style.fontSize = "12px";

    viewerContent.appendChild(instructions);

    if (object.userData.link) {

        viewerLink.href = object.userData.link;
        viewerLink.textContent = "Explore project ↗";
        viewerLink.target = "_self";
        viewerLink.hidden = false;

    } else {

        viewerLink.hidden = true;

    }

    if (!viewer.open) viewer.showModal();

    document.body.style.overflow = "hidden";

    inspectionScene = new THREE.Scene();

    inspectionScene.background =
        new THREE.Color("#ead4dd");

    const clone = object.clone(true);

    clone.position.set(0, 0, 0);

    inspectionScene.add(clone);

    // Center the object.

    const bounds = new THREE.Box3()
        .setFromObject(clone);

    const center = bounds.getCenter(
        new THREE.Vector3()
    );

    const size = bounds.getSize(
        new THREE.Vector3()
    );

    clone.position.sub(center);

    const maxSize = Math.max(
        size.x, size.y, size.z
    );

    const width = preview.clientWidth;
    const height = preview.clientHeight;

    inspectionCamera = new THREE.PerspectiveCamera(
        40,
        width / height,
        0.01,
        100
    );

    const distance = Math.max(maxSize * 2.7, 0.5);

    inspectionCamera.position.set(
        distance * 0.7,
        distance * 0.55,
        distance
    );

    inspectionRenderer = new THREE.WebGLRenderer({
        antialias: true
    });

    inspectionRenderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    inspectionRenderer.setSize(width, height);

    inspectionRenderer.toneMapping =
        THREE.ACESFilmicToneMapping;

    preview.appendChild(
        inspectionRenderer.domElement
    );

    inspectionControls = new OrbitControls(
        inspectionCamera,
        inspectionRenderer.domElement
    );

    inspectionControls.enableDamping = true;
    inspectionControls.enablePan = false;

    inspectionControls.minDistance = maxSize * 0.7;
    inspectionControls.maxDistance = maxSize * 8;

    inspectionControls.update();

    inspectionScene.add(
        new THREE.HemisphereLight(
            "#ffffff",
            "#a18a9a",
            2
        )
    );

    const light = new THREE.DirectionalLight(
        "#fff1df",
        3
    );

    light.position.set(3, 5, 4);

    inspectionScene.add(light);

}

canvas.addEventListener("dblclick", event => {

    clearTimeout(clickTimer);

    const object = findInteractive(event);

    if (object) {

        inspectObject(object);

    }

});

viewer?.addEventListener("close", () => {

    inspectionControls?.dispose();

    inspectionRenderer?.dispose();

    inspectionRenderer?.forceContextLoss();

    inspectionRenderer = null;
    inspectionControls = null;
    inspectionScene = null;
    inspectionCamera = null;

    document.body.style.overflow = "";

});


// ==========================================
// 23 — LIGHT CONTROLS
// ==========================================

document.getElementById("toggle-light")
    ?.addEventListener("click", toggleLight);

document.querySelectorAll(".color-button")
    .forEach(button => {

        button.addEventListener("click", () => {

            const color = button.dataset.color;

            lampLight.color.set(color);

            bulbMaterial.emissive.set(color);

            if (!lightOn) toggleLight();

        });

    });


// ==========================================
// 24 — RESET CAMERA AND OBJECTS
// ==========================================

document.getElementById("reset-camera")
    ?.addEventListener("click", () => {

        camera.position.copy(originalCamera);

        controls.target.copy(originalTarget);

        controls.update();

    });

// Remember original parent of every object.

objects.forEach(object => {

    object.userData.originalParent = object.parent.uuid;

});

document.getElementById("reset-objects")
    ?.addEventListener("click", () => {

        objects.forEach(object => {

            const parent = scene.getObjectByProperty(
                "uuid",
                object.userData.originalParent
            );

            if (parent) parent.add(object);

            object.position.copy(
                object.userData.originalPosition
            );

            object.rotation.copy(
                object.userData.originalRotation
            );

        });

        animatedBooks.forEach(book => {

            book.userData.open = false;

        });

        drawerOpen = false;
        laptopOpen = true;

    });


// ==========================================
// 25 — RESPONSIVE CANVAS
// ==========================================

function resize() {

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);

}

const resizeObserver = new ResizeObserver(resize);

resizeObserver.observe(container);


// ==========================================
// 26 — ANIMATION LOOP
// ==========================================

function animate() {

    requestAnimationFrame(animate);

    controls.update();

    // Drawer animation

    drawer.position.z = THREE.MathUtils.lerp(
        drawer.position.z,
        drawerOpen ? 2.5 : 1.35,
        0.09
    );

    // Laptop animation

    laptopHinge.rotation.x = THREE.MathUtils.lerp(
        laptopHinge.rotation.x,
        laptopOpen ? -0.15 : Math.PI / 2,
        0.08
    );

    // Opening books

    animatedBooks.forEach(book => {

        book.userData.cover.rotation.z =
            THREE.MathUtils.lerp(
                book.userData.cover.rotation.z,
                book.userData.open ? Math.PI * 0.85 : 0,
                0.08
            );

    });

    renderer.render(scene, camera);

    // Individual 360-degree viewer

    if (inspectionRenderer && viewer?.open) {

        inspectionControls.update();

        inspectionRenderer.render(
            inspectionScene,
            inspectionCamera
        );

    }

}

animate();


// ==========================================
// 27 — REMOVE LOADING SCREEN
// ==========================================

document.getElementById("loading-screen")
    ?.classList.add("hidden");
