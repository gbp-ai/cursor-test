import * as THREE from 'three';
import { Input } from './core/Input.js';
import { ThirdPersonController } from './core/ThirdPersonController.js';
import { World } from './entities/World.js';
import { Terrain } from './entities/Terrain.js';
import { Player } from './entities/Player.js';
import { HUD } from './ui/HUD.js';

/**
 * Top-level game object. Owns the renderer, scene, camera, entities and the
 * animation loop.
 */
export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.clock = new THREE.Clock();

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 500);

    this.input = new Input(canvas);
    this.hud = new HUD();
    this.world = new World(this.scene);
    this.terrain = new Terrain(this.scene);
    this.player = new Player(this.scene);
    this.controller = new ThirdPersonController(
      this.player,
      this.camera,
      this.terrain,
      this.input,
    );

    this._onResize = () => this._resize();
    this._tick = this._tick.bind(this);
  }

  start() {
    this.input.connect();
    window.addEventListener('resize', this._onResize);
    this._resize();
    this.renderer.setAnimationLoop(this._tick);
  }

  stop() {
    this.renderer.setAnimationLoop(null);
    window.removeEventListener('resize', this._onResize);
    this.input.dispose();
  }

  _tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.controller.update(dt);
    this.hud.update(this.player.position);
    this.renderer.render(this.scene, this.camera);
  }

  _resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
}
