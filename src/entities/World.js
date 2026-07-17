import * as THREE from 'three';

/**
 * Builds the static environment: lighting, ground plane and a subtle grid.
 */
export class World {
  constructor(scene) {
    this.scene = scene;
    this.size = 40;
    this._build();
  }

  _build() {
    this.scene.background = new THREE.Color(0x0b1020);
    this.scene.fog = new THREE.Fog(0x0b1020, 30, 70);

    const ambient = new THREE.AmbientLight(0x8090b0, 0.7);
    this.scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(12, 20, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 60;
    sun.shadow.camera.left = -25;
    sun.shadow.camera.right = 25;
    sun.shadow.camera.top = 25;
    sun.shadow.camera.bottom = -25;
    this.scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(this.size, this.size),
      new THREE.MeshStandardMaterial({ color: 0x1d2740, roughness: 0.95, metalness: 0.0 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const grid = new THREE.GridHelper(this.size, this.size, 0x3a4a75, 0x27314f);
    grid.position.y = 0.01;
    this.scene.add(grid);
  }

  /** Half-extent players/collectibles should stay within. */
  get bounds() {
    return this.size / 2 - 1;
  }
}
