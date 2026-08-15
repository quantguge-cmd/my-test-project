import './style.css';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';

// 1. Setup Three.js Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // Sky blue background

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
dirLight.position.set(20, 20, 20);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
scene.add(dirLight);

// 2. Setup Cannon-es Physics World
const world = new CANNON.World({
    gravity: new CANNON.Vec3(0, -9.82, 0), // m/s²
});
world.broadphase = new CANNON.SAPBroadphase(world);
world.solver.iterations = 10;
world.defaultContactMaterial.friction = 0.5;

// 3. Build Environment (Ground Plane)
const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.8 });
const groundGeometry = new THREE.PlaneGeometry(1000, 1000);
const groundMesh = new THREE.Mesh(groundGeometry, groundMaterial);
groundMesh.rotation.x = -Math.PI / 2;
groundMesh.receiveShadow = true;
scene.add(groundMesh);

// Physics ground
const groundShape = new CANNON.Plane();
const physicsMaterial = new CANNON.Material('ground');
const groundBody = new CANNON.Body({ mass: 0, material: physicsMaterial });
groundBody.addShape(groundShape);
groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
world.addBody(groundBody);

const contactMaterial = new CANNON.ContactMaterial(
    world.defaultContactMaterial,
    physicsMaterial,
    { friction: 0.8, restitution: 0.1 }
);
world.addContactMaterial(contactMaterial);

// 4. Create the Player Vehicle
const carGroup = new THREE.Group();
scene.add(carGroup);

// Car body visual
const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000 });
const bodyGeometry = new THREE.BoxGeometry(2, 0.5, 4);
const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
bodyMesh.position.y = 0.5;
bodyMesh.castShadow = true;
carGroup.add(bodyMesh);

// Car cockpit visual
const cockpitGeometry = new THREE.BoxGeometry(1.5, 0.5, 2);
const cockpitMaterial = new THREE.MeshStandardMaterial({ color: 0x0000ff });
const cockpitMesh = new THREE.Mesh(cockpitGeometry, cockpitMaterial);
cockpitMesh.position.y = 1.0;
cockpitMesh.position.z = -0.5;
cockpitMesh.castShadow = true;
carGroup.add(cockpitMesh);

// Wheels visuals
const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
const wheelGeometry = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 32);
wheelGeometry.rotateZ(Math.PI / 2); // Rotate cylinder to face right

const wheelPositions = [
    [-1.2, 0.4, 1.5], // Front Left
    [ 1.2, 0.4, 1.5], // Front Right
    [-1.2, 0.4, -1.5], // Rear Left
    [ 1.2, 0.4, -1.5]  // Rear Right
];

const wheelMeshes = [];
wheelPositions.forEach(pos => {
    const wheelMesh = new THREE.Mesh(wheelGeometry, wheelMaterial);
    wheelMesh.position.set(...pos);
    wheelMesh.castShadow = true;
    carGroup.add(wheelMesh);
    wheelMeshes.push(wheelMesh);
});

// Car physics body
const carShape = new CANNON.Box(new CANNON.Vec3(1, 0.25, 2)); // Half extents of the main body
const carBody = new CANNON.Body({ mass: 1500, material: world.defaultContactMaterial });
carBody.addShape(carShape, new CANNON.Vec3(0, 0.5, 0)); // Offset to match visual body mesh
carBody.position.set(0, 5, 0); // Start slightly above ground
world.addBody(carBody);

// 5. Implement Vehicle Controls
const keys = { w: false, a: false, s: false, d: false, space: false };

window.addEventListener('keydown', (e) => {
    switch (e.code) {
        case 'KeyW': keys.w = true; break;
        case 'KeyA': keys.a = true; break;
        case 'KeyS': keys.s = true; break;
        case 'KeyD': keys.d = true; break;
        case 'Space': keys.space = true; break;
    }
});

window.addEventListener('keyup', (e) => {
    switch (e.code) {
        case 'KeyW': keys.w = false; break;
        case 'KeyA': keys.a = false; break;
        case 'KeyS': keys.s = false; break;
        case 'KeyD': keys.d = false; break;
        case 'Space': keys.space = false; break;
    }
});

// Adding linear damping to simulate air resistance / friction
carBody.linearDamping = 0.5;
carBody.angularDamping = 0.5;

// Vectors for camera to avoid GC overhead
const cameraOffsetBase = new THREE.Vector3(0, 5, -10);
const cameraOffset = new THREE.Vector3();
const targetCameraPos = new THREE.Vector3();
const lookAtOffset = new THREE.Vector3(0, 1, 0);
const lookAtPos = new THREE.Vector3();

// Main animation loop
const timeStep = 1 / 60;
let lastCallTime = performance.now();

function animate() {
    requestAnimationFrame(animate);

    const time = performance.now() / 1000;
    const dt = time - lastCallTime;
    lastCallTime = time;

    // Control logic
    const engineForce = 8000;
    const steeringTorque = 4000;
    const brakeForce = 20000;

    // Apply engine force (forward/backward)
    if (keys.w) {
        // Force is applied in the forward direction of the car
        const force = new CANNON.Vec3(0, 0, engineForce);
        carBody.applyLocalForce(force, new CANNON.Vec3(0, 0, 0));
    }
    if (keys.s) {
        const force = new CANNON.Vec3(0, 0, -engineForce);
        carBody.applyLocalForce(force, new CANNON.Vec3(0, 0, 0));
    }

    // Apply steering torque
    if (keys.a) {
        carBody.applyTorque(new CANNON.Vec3(0, steeringTorque, 0));
    }
    if (keys.d) {
        carBody.applyTorque(new CANNON.Vec3(0, -steeringTorque, 0));
    }

    // Apply brakes
    if (keys.space) {
        // Increase linear and angular damping dynamically
        carBody.linearDamping = 0.95;
        carBody.angularDamping = 0.95;
    } else {
        // Reset to normal damping
        carBody.linearDamping = 0.5;
        carBody.angularDamping = 0.5;
    }

    // Step physics
    world.step(timeStep, dt, 3);

    // Sync Three.js objects with Cannon-es bodies
    carGroup.position.copy(carBody.position);
    carGroup.quaternion.copy(carBody.quaternion);

    // Rotate wheels based on car's local velocity
    const localVelocity = carBody.quaternion.inverse().vmult(carBody.velocity);
    const speed = localVelocity.z; // Speed along the local Z axis
    const wheelRotationSpeed = speed * dt * 2.0; // Simplistic rotation scaling

    // Front wheel steering visuals
    const maxSteerVisual = 0.5; // radians
    let steerAngle = 0;
    if (keys.a) steerAngle = maxSteerVisual;
    if (keys.d) steerAngle = -maxSteerVisual;

    wheelMeshes.forEach((wheel, index) => {
        wheel.rotation.order = 'YXZ'; // allow steering on Y and rolling on X without gimble lock issues
        if (index === 0 || index === 1) {
            wheel.rotation.y = steerAngle;
        }
        wheel.rotation.x += wheelRotationSpeed;
    });

    // 6. Update 3rd-Person Follow Camera
    // Transform offset to car's local space based on its rotation
    cameraOffset.copy(cameraOffsetBase).applyQuaternion(carGroup.quaternion);
    targetCameraPos.copy(carGroup.position).add(cameraOffset);

    // Smoothly interpolate current camera position to target position
    camera.position.lerp(targetCameraPos, 0.1);

    // Always look at the car
    lookAtPos.copy(carGroup.position).add(lookAtOffset);
    camera.lookAt(lookAtPos);

    renderer.render(scene, camera);
}

animate();
