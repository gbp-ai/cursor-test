import * as THREE from 'three';
import { Input } from './core/Input.js';
import { World } from './entities/World.js';
import { Player } from './entities/Player.js';
import { Collectible } from './entities/Collectible.js';
import { HUD } from './ui/HUD.js';

/**
 * Top-level game object. Owns the renderer, scene, camera, entities and the
 * animation loop. Kept intentionally small so new systems can be added as the
 * game grows.
 */
export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.clock = new THREE.Clock();
    this.score = 0;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);

    this.input = new Input();
    this.hud = new HUD();
    this.world = new World(this.scene);
    this.player = new Player(this.scene);
    this.collectible = new Collectible(this.scene, this.world.bounds);

    this._cameraOffset = new THREE.Vector3(0, 9, 14);
    this._tmp = new THREE.Vector3();

    this._onResize = () => this._resize();
    this._tick = this._tick.bind(this);
  }

  start() {
    this.input.connect();
    window.addEventListener('resize', this._onResize);
    this._resize();
    this.hud.setScore(this.score);
    this.renderer.setAnimationLoop(this._tick);
  }

  stop() {
    this.renderer.setAnimationLoop(null);
    window.removeEventListener('resize', this._onResize);
    this.input.dispose();
  }

  _tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05);

    this.player.update(dt, this.input, this.world.bounds);
    this.collectible.update(dt);
    this._checkPickup();
    this._updateCamera(dt);

    this.renderer.render(this.scene, this.camera);
  }

  _checkPickup() {
    const dist = this.player.position.distanceTo(this.collectible.position);
    if (dist < this.player.radius + 0.5) {
      this.score += 1;
      this.hud.setScore(this.score);
      this.collectible.respawn();
    }
  }

  _updateCamera(dt) {
    this._tmp.copy(this.player.position).add(this._cameraOffset);
    this.camera.position.lerp(this._tmp, 1 - Math.pow(0.001, dt));
    this.camera.lookAt(this.player.position);
  }

  _resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
}
