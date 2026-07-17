import * as THREE from 'three';

/**
 * The controllable character. For now it's just a box; movement, jumping and
 * terrain-following live in the ThirdPersonController.
 */
export class Player {
  constructor(scene) {
    this.height = 1.8;
    this.width = 0.9;

    this.mesh = new THREE.Mesh(
      new THREE.BoxGeometry(this.width, this.height, this.width),
      new THREE.MeshStandardMaterial({ color: 0x4ea1ff, roughness: 0.5, metalness: 0.1 }),
    );
    this.mesh.castShadow = true;
    scene.add(this.mesh);

    // A small "nose" so the facing direction is visible.
    const nose = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.25, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xffd54a, roughness: 0.4 }),
    );
    nose.position.set(0, 0.3, this.width / 2 + 0.15);
    nose.castShadow = true;
    this.mesh.add(nose);
  }

  get position() {
    return this.mesh.position;
  }

  /** Vertical offset from the character's centre to its feet. */
  get halfHeight() {
    return this.height / 2;
  }

  set yaw(value) {
    this.mesh.rotation.y = value;
  }
}
