import * as THREE from 'three';

const ROTATE_SPEED = 0.0045; // radians per pixel of mouse drag
const KEY_TURN_SPEED = 2.0; // radians per second (A/D, arrows)
const MOVE_SPEED = 16; // units per second
const ZOOM_SPEED = 0.02; // distance per wheel unit
const JUMP_VELOCITY = 12;
const GRAVITY = -30;

const MIN_DISTANCE = 3;
const MAX_DISTANCE = 40;
const MIN_PITCH = -0.15;
const MAX_PITCH = 1.4;

/**
 * World-of-Warcraft-style third person controls.
 *
 *   right button (hold) + drag  -> steer the character (camera follows behind)
 *   left button (hold) + drag   -> orbit the camera only (free look)
 *   both buttons held           -> auto-run forward
 *   mouse wheel                 -> zoom in / out
 *   W/S                         -> forward / back      A/D or arrows -> turn
 *   Q/E                         -> strafe              Space         -> jump
 */
export class ThirdPersonController {
  constructor(player, camera, terrain, input) {
    this.player = player;
    this.camera = camera;
    this.terrain = terrain;
    this.input = input;

    this.charYaw = 0; // direction the character faces
    this.cameraYaw = 0; // azimuth the camera looks along
    this.cameraPitch = 0.5;
    this.distance = 12;

    this.velocityY = 0;
    this.grounded = true;

    this._forward = new THREE.Vector3();
    this._right = new THREE.Vector3();
    this._target = new THREE.Vector3();

    // Start the character on the ground.
    const y = this.terrain.getHeightAt(0, 0) + this.player.halfHeight;
    this.player.position.set(0, y, 0);
  }

  update(dt) {
    this._applyMouseLook();
    this._applyZoom();
    this._applyMovement(dt);
    this._applyGravity(dt);
    this.player.yaw = this.charYaw;
    this._updateCamera();
  }

  _applyMouseLook() {
    const { dx, dy } = this.input.consumePointerDelta();
    if (dx === 0 && dy === 0) return;

    if (this.input.rightDown) {
      // Right button (incl. both-button auto-run) steers the character and the
      // camera together, keeping the camera behind the character.
      this.charYaw -= dx * ROTATE_SPEED;
      this.cameraYaw -= dx * ROTATE_SPEED;
      this.cameraPitch = clampPitch(this.cameraPitch + dy * ROTATE_SPEED);
    } else if (this.input.leftDown) {
      // Left button orbits the camera only; the character keeps its facing.
      this.cameraYaw -= dx * ROTATE_SPEED;
      this.cameraPitch = clampPitch(this.cameraPitch + dy * ROTATE_SPEED);
    }
  }

  _applyZoom() {
    const wheel = this.input.consumeWheel();
    if (wheel !== 0) {
      this.distance = THREE.MathUtils.clamp(
        this.distance + wheel * ZOOM_SPEED,
        MIN_DISTANCE,
        MAX_DISTANCE,
      );
    }
  }

  _applyMovement(dt) {
    const input = this.input;

    // Keyboard turning also rotates camera + character together.
    let turn = 0;
    if (input.isDown('KeyA') || input.isDown('ArrowLeft')) turn += 1;
    if (input.isDown('KeyD') || input.isDown('ArrowRight')) turn -= 1;
    if (turn !== 0) {
      const delta = turn * KEY_TURN_SPEED * dt;
      this.charYaw += delta;
      this.cameraYaw += delta;
    }

    let forward = 0;
    if (input.isDown('KeyW') || input.isDown('ArrowUp')) forward += 1;
    if (input.isDown('KeyS') || input.isDown('ArrowDown')) forward -= 1;
    if (input.bothButtons) {
      // Both mouse buttons: snap the character to face the camera, then run
      // forward (away from the camera).
      forward = 1;
      this.charYaw = this.cameraYaw;
    }

    let strafe = 0;
    if (input.isDown('KeyQ')) strafe -= 1;
    if (input.isDown('KeyE')) strafe += 1;

    if (forward === 0 && strafe === 0) return;

    this._forward.set(Math.sin(this.charYaw), 0, Math.cos(this.charYaw));
    this._right.set(Math.cos(this.charYaw), 0, -Math.sin(this.charYaw));

    const move = this._forward
      .multiplyScalar(forward)
      .addScaledVector(this._right, strafe);
    if (move.lengthSq() > 1) move.normalize();

    const b = this.terrain.bounds;
    const p = this.player.position;
    p.x = THREE.MathUtils.clamp(p.x + move.x * MOVE_SPEED * dt, -b, b);
    p.z = THREE.MathUtils.clamp(p.z + move.z * MOVE_SPEED * dt, -b, b);
  }

  _applyGravity(dt) {
    const p = this.player.position;
    const groundY = this.terrain.getHeightAt(p.x, p.z) + this.player.halfHeight;

    if (this.grounded && this.input.isDown('Space')) {
      this.velocityY = JUMP_VELOCITY;
      this.grounded = false;
    }

    this.velocityY += GRAVITY * dt;
    p.y += this.velocityY * dt;

    if (p.y <= groundY) {
      p.y = groundY;
      this.velocityY = 0;
      this.grounded = true;
    }
  }

  _updateCamera() {
    this._target.copy(this.player.position);
    this._target.y += 0.5;

    const horiz = this.distance * Math.cos(this.cameraPitch);
    const vert = this.distance * Math.sin(this.cameraPitch);
    const camForwardX = Math.sin(this.cameraYaw);
    const camForwardZ = Math.cos(this.cameraYaw);

    const camX = this._target.x - camForwardX * horiz;
    const camZ = this._target.z - camForwardZ * horiz;
    let camY = this._target.y + vert;

    // Don't let the camera sink beneath the terrain.
    const floor = this.terrain.getHeightAt(camX, camZ) + 1.2;
    if (camY < floor) camY = floor;

    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(this._target);
  }
}

function clampPitch(p) {
  return THREE.MathUtils.clamp(p, MIN_PITCH, MAX_PITCH);
}
