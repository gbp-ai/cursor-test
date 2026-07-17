import * as THREE from 'three';

const SPEED = 12;
const JUMP_VELOCITY = 8;
const GRAVITY = -22;

/**
 * The controllable character. Handles movement, a simple jump with gravity,
 * and stays inside the world bounds.
 */
export class Player {
  constructor(scene) {
    this.mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ color: 0x4ea1ff, roughness: 0.4, metalness: 0.1 }),
    );
    this.mesh.castShadow = true;
    this.mesh.position.set(0, 0.5, 0);
    scene.add(this.mesh);

    this.velocityY = 0;
    this.grounded = true;
    this.radius = 0.6;
  }

  get position() {
    return this.mesh.position;
  }

  update(dt, input, bounds) {
    const axis = input.getMoveAxis();
    const len = Math.hypot(axis.x, axis.z) || 1;
    this.mesh.position.x += (axis.x / len) * SPEED * dt * (axis.x || axis.z ? 1 : 0);
    this.mesh.position.z += (axis.z / len) * SPEED * dt * (axis.x || axis.z ? 1 : 0);

    // Clamp to the playable area.
    this.mesh.position.x = THREE.MathUtils.clamp(this.mesh.position.x, -bounds, bounds);
    this.mesh.position.z = THREE.MathUtils.clamp(this.mesh.position.z, -bounds, bounds);

    if (this.grounded && input.jumpPressed) {
      this.velocityY = JUMP_VELOCITY;
      this.grounded = false;
    }

    this.velocityY += GRAVITY * dt;
    this.mesh.position.y += this.velocityY * dt;

    if (this.mesh.position.y <= 0.5) {
      this.mesh.position.y = 0.5;
      this.velocityY = 0;
      this.grounded = true;
    }

    // A little spin gives visual feedback while moving.
    if (axis.x || axis.z) {
      this.mesh.rotation.y = Math.atan2(axis.x, axis.z);
    }
  }
}
