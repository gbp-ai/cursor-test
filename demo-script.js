(() => {
  const g = window.__game;
  const canvas = document.getElementById('game-canvas');
  const sleep = ms => new Promise(r=>setTimeout(r,ms));
  const drag = async (button, mx, frames) => {
    if (button==='left') g.input.leftDown=true; else g.input.rightDown=true;
    for (let i=0;i<frames;i++){ window.dispatchEvent(new MouseEvent('mousemove',{movementX:mx,movementY:0})); await sleep(30); }
    g.input.leftDown=false; g.input.rightDown=false;
  };
  window.__runDemo = async () => {
    g.player.position.set(0, g.terrain.getHeightAt(0,0)+g.player.halfHeight, 0);
    g.controller.charYaw=0; g.controller.cameraYaw=0; g.controller.distance=12; g.controller.cameraPitch=0.5;
    await sleep(2600);
    await drag('left', 6, 40);          // orbit camera right
    await drag('left', -6, 40);         // orbit camera back
    for (let i=0;i<28;i++){ canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:45,cancelable:true})); await sleep(25);} // zoom out
    for (let i=0;i<28;i++){ canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:-45,cancelable:true})); await sleep(25);} // zoom in
    await drag('right', 5, 30);         // steer character right
    g.input.leftDown=true; g.input.rightDown=true; await sleep(3500); g.input.leftDown=false; g.input.rightDown=false; // autorun
    await drag('right', -6, 34);        // steer character left
    g.input.leftDown=true; g.input.rightDown=true; await sleep(3000); g.input.leftDown=false; g.input.rightDown=false; // autorun
    for (let j=0;j<2;j++){ g.input.keys.add('Space'); await sleep(80); g.input.keys.delete('Space'); await sleep(1100);} // jump x2
    console.log('DEMO DONE pos', g.player.position.x.toFixed(1), g.player.position.y.toFixed(1), g.player.position.z.toFixed(1));
  };
  window.__runDemo();
})();
