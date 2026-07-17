import * as THREE from 'three';

/**
 * Environment: sky colour, fog and lighting. The ground itself is provided by
 * the Terrain entity.
 */
export class World {
  constructor(scene) {
    this.scene = scene;
    this._build();
  }

  _build() {
    const sky = new THREE.Color(0x8fbce8);
    this.scene.background = sky;
    this.scene.fog = new THREE.Fog(sky, 120, 260);

    const hemi = new THREE.HemisphereLight(0xbfd8ff, 0x4a5a3a, 0.9);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(60, 90, 40);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 250;
    sun.shadow.camera.left = -60;
    sun.shadow.camera.right = 60;
    sun.shadow.camera.top = 60;
    sun.shadow.camera.bottom = -60;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);
  }
}
