// ════════════════════════════════════════════════════════
//  SUPPORT MANETTE — PS4/PS5 (API Gamepad)
// ════════════════════════════════════════════════════════
// Layout PS4/PS5 :
//  Axes   : 0=stick G horizontal, 1=stick G vertical
//           2=stick D horizontal, 3=stick D vertical
//  Buttons: 0=Croix, 1=Rond, 2=Carré, 3=Triangle
//           4=L1, 5=R1, 6=L2, 7=R2
//           8=Share/Créer, 9=Options/Menu
//           10=L3, 11=R3
//           12=↑ 13=↓ 14=← 15=→ (D-pad)

var _gp=null;
var _gpBreakHeld=false;
var _gpPlaceHeld=false;
var _gpInvPressed=false;
var _gpPausePressed=false;
var _gpSprintHeld=false;
var _gpInteractPressed=false;
var _gpPrevPressed=false;
var _gpNextPressed=false;
var _gpJumpPressed=false,_gpLastJump=0;
var DEADZONE=0.12;

function _gpAxis(v){return Math.abs(v)<DEADZONE?0:v;}

window.addEventListener('gamepadconnected',function(e){
  _gp=e.gamepad;
  showPopup('🎮 Manette connectée: '+e.gamepad.id.slice(0,30),
    player.pos?player.pos.clone().add(new THREE.Vector3(0,2,0)):new THREE.Vector3(0,5,0));
});
window.addEventListener('gamepaddisconnected',function(e){
  _gp=null;
  showPopup('🎮 Manette déconnectée',
    player.pos?player.pos.clone().add(new THREE.Vector3(0,2,0)):new THREE.Vector3(0,5,0));
});

function updateGamepad(dt){
  // Rafraîchir la référence (Chrome nécessite getGamepads() à chaque frame)
  var gpList=navigator.getGamepads?navigator.getGamepads():[];
  _gp=null;
  for(var gi=0;gi<gpList.length;gi++){if(gpList[gi]){_gp=gpList[gi];break;}}
  if(!_gp||!gameStarted||invOpen||lootModalOpen)return;

  var axes=_gp.axes;
  var btns=_gp.buttons;
  var sens=SETTINGS.stickSensitivity*2.2;

  // ── Stick gauche : déplacement ──────────────────────
  var lx=_gpAxis(axes[0]||0);
  var ly=_gpAxis(axes[1]||0);
  var sy=Math.sin(player.yaw),cy=Math.cos(player.yaw);
  if(Math.abs(lx)>0||Math.abs(ly)>0){
    // Injecter dans keys virtuels (non-exclusif avec clavier)
    var spd=MOVE_SPEED*dt;
    // Forward/back
    player.vel.x+=(-ly*sy + lx*cy)*MOVE_SPEED*0.8;
    player.vel.z+=(-ly*cy - lx*sy)*MOVE_SPEED*0.8;
  }

  // ── Stick droit : caméra ─────────────────────────────
  var rx=_gpAxis(axes[2]||0);
  var ry=_gpAxis(axes[3]||0);
  if(Math.abs(rx)>0){
    player.yaw-=rx*sens*dt;
  }
  if(Math.abs(ry)>0){
    var pitch_delta=(SETTINGS.invertY?-1:1)*ry*sens*dt;
    player.pitch=Math.max(-Math.PI/2+0.05,Math.min(Math.PI/2-0.05,player.pitch+pitch_delta));
  }

  // ── Croix (0) : sauter (double-appui = vol en créatif) ──
  jumpHeld=btns[0]&&btns[0].pressed;
  if(jumpHeld&&!_gpJumpPressed){
    _gpJumpPressed=true;
    if(isCreative()){var _nowGp=Date.now();if(_nowGp-_gpLastJump<350){toggleFly();_gpLastJump=0;}else _gpLastJump=_nowGp;}
  }else if(!jumpHeld)_gpJumpPressed=false;
  // ── Rond (1) : descendre en vol créatif ─────────────────
  if(isCreative()&&typeof _flyActive!=='undefined'&&_flyActive)
    _mobileCrouch=!!(btns[1]&&btns[1].pressed);

  // ── R2 (7) : casser bloc (maintenir) ─────────────────
  var r2=btns[7]&&btns[7].pressed;
  if(r2&&!_gpBreakHeld){startBreaking();_gpBreakHeld=true;}
  else if(!r2&&_gpBreakHeld){stopBreaking();_gpBreakHeld=false;}

  // ── R1 (5) : poser/interagir ─────────────────────────
  var r1=btns[5]&&btns[5].pressed;
  if(r1&&!_gpPlaceHeld){
    _gpPlaceHeld=true;
    var h2=raycast();
    if(h2){
      tryInteractBlock(h2.bx,h2.by,h2.bz);
      if(h2.px!==null)doPlace(h2.px,h2.py,h2.pz);
    }
    if(!tryUseItem())tryFillCanteen();
  }else if(!r1)_gpPlaceHeld=false;

  // ── L2 (6) : sprint (maintenir) ──────────────────────
  var l2=btns[6]&&btns[6].pressed;
  if(l2!==_gpSprintHeld){
    _gpSprintHeld=l2;
    setMobileSprint(l2);
  }

  // ── Triangle (3) : inventaire ─────────────────────────
  var tri=btns[3]&&btns[3].pressed;
  if(tri&&!_gpInvPressed){_gpInvPressed=true;toggleInventory();}
  else if(!tri)_gpInvPressed=false;

  // ── Options/Menu (9) : pause ─────────────────────────
  var opt=btns[9]&&btns[9].pressed;
  if(opt&&!_gpPausePressed){
    _gpPausePressed=true;
    var paused=document.getElementById('paused');
    if(paused.style.display==='flex'){
      paused.style.display='none';
      if(!isMobile)document.getElementById('canvas').requestPointerLock();
    }else{
      paused.style.display='flex';
    }
  }else if(!opt)_gpPausePressed=false;

  // ── L1 (4) / R? : changer slot hotbar ────────────────
  var l1=btns[4]&&btns[4].pressed;
  if(l1&&!_gpPrevPressed){_gpPrevPressed=true;selectSlot(selectedSlot-1);}
  else if(!l1)_gpPrevPressed=false;

  var r3=btns[11]&&btns[11].pressed;
  if(r3&&!_gpNextPressed){_gpNextPressed=true;selectSlot(selectedSlot+1);}
  else if(!r3)_gpNextPressed=false;

  // ── D-pad gauche/droite : changer slot ───────────────
  var dpL=btns[14]&&btns[14].pressed;
  var dpR=btns[15]&&btns[15].pressed;
  if(dpL&&!_gpPrevPressed){_gpPrevPressed=true;selectSlot(selectedSlot-1);}
  else if(dpR&&!_gpNextPressed){_gpNextPressed=true;selectSlot(selectedSlot+1);}
  if(!dpL&&!l1)_gpPrevPressed=false;
  if(!dpR&&!r3)_gpNextPressed=false;

  // ── Carré (2) : interaction (E) ──────────────────────
  var sq=btns[2]&&btns[2].pressed;
  if(sq&&!_gpInteractPressed){
    _gpInteractPressed=true;
    var h3=raycast();
    if(h3)tryInteractBlock(h3.bx,h3.by,h3.bz);
  }else if(!sq)_gpInteractPressed=false;
}


// ════════════════════════════════════════════════════════
//  LANCE-PIERRE — Système de tension et tir
// ════════════════════════════════════════════════════════
var _slingActive=false;   // est-ce qu'on est en train de tendre ?
var _slingCharge=0;       // 0 → 1 (charge max)
var _slingMaxTime=1.8;    // secondes pour charge complète
var _slingAmmo=null;      // Pierre en main ?

// Détecter si le joueur a des pierres dans l'inventaire
function _findStoneAmmo(){
  if(hasPebbleAmmo())return 0;
  for(var i=0;i<INV.length;i++){if(INV[i].id===B_STONE||INV[i].id===B_GRAVEL)return i;}
  return -1;
}
function _consumeSlingAmmo(){
  if(consumePebbleAmmo())return true;
  for(var si=0;si<INV.length;si++){
    if(INV[si]&&(INV[si].id===B_STONE||INV[si].id===B_GRAVEL)&&INV[si].qty>0){
      INV[si].qty--;if(INV[si].qty<=0)INV[si]={id:0,qty:0};return true;
    }
  }
  return false;
}

// Commencer à tendre
function _handPebbleReady(){
  var slot=INV[selectedSlot];
  if(slot&&slot.id===ITEM_PEBBLE&&slot.qty>0)return true;
  return hasPebbleAmmo();
}
function _consumeHandPebble(){
  return consumePebbleAmmo();
}
function slingStartCharge(){
  var slot=INV[selectedSlot];
  _handThrow=false;
  if(slot&&slot.id===ITEM_PEBBLE){
    if(!_handPebbleReady()){
      showPopup('Pas de cailloux !',player.pos.clone().add(new THREE.Vector3(0,1.5,0)));
      return false;
    }
    _handThrow=true;_slingActive=true;_slingCharge=0;
    document.getElementById('sling-overlay').classList.add('active');
    return true;
  }
  if(!slot||slot.id!==ITEM_SLING)return false;
  var ammoIdx=_findStoneAmmo();
  if(ammoIdx<0){
    showPopup('Pas de cailloux ! Craft une pochette ou ramasse des cailloux.',player.pos.clone().add(new THREE.Vector3(0,1.5,0)));
    return false;
  }
  _slingActive=true;
  _slingCharge=0;
  _slingAmmo=ammoIdx;
  document.getElementById('sling-overlay').classList.add('active');
  if(typeof playSoundPlace==='function'){
    // Son de tension (corde qui s'étire)
    if(_ac){
      var og=_ac.createGain();og.gain.setValueAtTime(0.05,_ac.currentTime);og.gain.linearRampToValueAtTime(0,_ac.currentTime+_slingMaxTime);og.connect(_sfxGain);
      var oo=_ac.createOscillator();oo.type='sine';oo.frequency.setValueAtTime(200,_ac.currentTime);oo.frequency.linearRampToValueAtTime(600,_ac.currentTime+_slingMaxTime);oo.connect(og);oo.start();oo.stop(_ac.currentTime+_slingMaxTime+0.1);
    }
  }
  return true;
}

// Relâcher et tirer
function slingRelease(){
  if(!_slingActive)return;
  _slingActive=false;
  document.getElementById('sling-overlay').classList.remove('active');
  document.getElementById('sling-charge-fill').style.width='0%';
  document.getElementById('sling-vignette').style.opacity='0';
  var ch=document.getElementById('sling-crosshair');
  if(ch)ch.style.transform='translate(-50%,-50%)';
  if(_slingCharge<0.1){_slingCharge=0;_handThrow=false;return;}
  if(_handThrow){
    if(!_consumeHandPebble()){_slingCharge=0;_handThrow=false;return;}
    syncHotbar();
    _fireSlingProjectile(_slingCharge,false,true);
    _slingCharge=0;_handThrow=false;return;
  }
  if(!_consumeSlingAmmo()){_slingCharge=0;return;}
  syncHotbar();
  _fireSlingProjectile(_slingCharge,false);
  _slingCharge=0;
}

// ── ARC ──────────────────────────────────────────────────
var _bowActive=false,_bowCharge=0,_bowMaxTime=1.4;

function _findArrow(){
  if(hasArrowAmmo())return 0;
  return -1;
}
function _consumeArrow(){
  return consumeArrowAmmo();
}

function bowStartCharge(){
  var slot=INV[selectedSlot];
  if(!slot||slot.id!==ITEM_BOW)return false;
  if(_findArrow()<0){
    showPopup('🏹 Pas de flèches!',player.pos.clone().add(new THREE.Vector3(0,1.5,0)));
    return false;
  }
  _bowActive=true;_bowCharge=0;
  document.getElementById('sling-overlay').classList.add('active');
  if(_ac){
    var og=_ac.createGain();og.gain.setValueAtTime(0.04,_ac.currentTime);og.gain.linearRampToValueAtTime(0,_ac.currentTime+_bowMaxTime);og.connect(_sfxGain);
    var oo=_ac.createOscillator();oo.type='triangle';oo.frequency.setValueAtTime(300,_ac.currentTime);oo.frequency.linearRampToValueAtTime(700,_ac.currentTime+_bowMaxTime);oo.connect(og);oo.start();oo.stop(_ac.currentTime+_bowMaxTime+0.1);
  }
  return true;
}

function bowRelease(){
  if(!_bowActive)return;
  _bowActive=false;
  document.getElementById('sling-overlay').classList.remove('active');
  document.getElementById('sling-charge-fill').style.width='0%';
  document.getElementById('sling-vignette').style.opacity='0';
  var ch=document.getElementById('sling-crosshair');
  if(ch)ch.style.transform='translate(-50%,-50%)';
  if(_bowCharge<0.15){_bowCharge=0;return;}
  if(!_consumeArrow()){_bowCharge=0;return;}
  syncHotbar();
  _fireSlingProjectile(_bowCharge,true);
  _bowCharge=0;
}

// Fonction commune de tir pour fronde ET arc
function _fireSlingProjectile(charge,isArrow,isHand){
  var cp=Math.cos(player.pitch),sp=Math.sin(player.pitch);
  var sy=Math.sin(player.yaw),cy=Math.cos(player.yaw);
  var dirX=-sy*cp,dirY=sp,dirZ=-cy*cp;
  var t=Math.max(0.08,Math.min(1,charge||0));
  var speed=isHand?(3.2+t*5.5+t*t*4):isArrow?(6+t*16+t*t*26):(4.5+t*11+t*t*20);
  var dmg=isHand?1:isArrow?Math.round(1+t*5):Math.round(1+t*3);

  // Son de tir
  if(_ac){
    var tg=_ac.createGain();tg.gain.setValueAtTime(0.35,_ac.currentTime);tg.gain.exponentialRampToValueAtTime(0.001,_ac.currentTime+0.2);tg.connect(_sfxGain);
    var to=_ac.createOscillator();to.type=isArrow?'triangle':'sawtooth';
    to.frequency.setValueAtTime(isArrow?800:500,_ac.currentTime);
    to.frequency.exponentialRampToValueAtTime(80,_ac.currentTime+0.2);
    to.connect(tg);to.start();to.stop(_ac.currentTime+0.2);
  }

  // Mesh
  var mesh;
  if(isArrow){
    mesh=new THREE.Mesh(new THREE.BoxGeometry(0.04,0.04,0.5),SurfaceNoise.solid(0x8B5E1A,'bark'));
    mesh.rotation.x=Math.atan2(dirY,Math.sqrt(dirX*dirX+dirZ*dirZ));
    mesh.rotation.y=Math.atan2(-dirX,-dirZ);
  } else {
    mesh=makePebbleMesh();
  }
  mesh.position.set(
    player.pos.x+dirX*0.9,
    player.pos.y+1.4+dirY*0.9,
    player.pos.z+dirZ*0.9
  );
  scene.add(mesh);

  _slingProjectiles.push({
    mesh:mesh,vx:dirX*speed,vy:dirY*speed+0.6*(1-t*0.4),vz:dirZ*speed,
    dmg:dmg,life:isHand?(0.7+t*1.1):(1.1+t*3.0),done:false,isArrow:isArrow
  });
}
function dropSpentAmmo(p,x,y,z){
  if(!p||!p.mesh)return;
  while(_spentAmmo.length>=40){
    var old=_spentAmmo.shift();
    try{scene.remove(old.mesh);}catch(e){}
  }
  var gy=pebbleGroundY(x,z,y);
  if(p.isArrow){
    p.mesh.position.set(x,gy+0.02,z);
    p.mesh.rotation.x=0.15;p.mesh.rotation.z=1.2;
    _spentAmmo.push({mesh:p.mesh,x:x,y:gy,z:z,id:ITEM_ARROW});
    p.mesh=null;
    return;
  }
  try{scene.remove(p.mesh);}catch(e){}
  var g=makePebbleMesh();
  g.position.set(x,gy,z);
  g.rotation.y=Math.random()*6;
  scene.add(g);
  p.mesh=null;
  _spentAmmo.push({mesh:g,x:x,y:gy,z:z,id:ITEM_PEBBLE});
}

function updateBow(dt){
  if(!_bowActive)return;
  _bowCharge=Math.min(1,_bowCharge+dt/_bowMaxTime);
  var fill=document.getElementById('sling-charge-fill');
  if(fill)fill.style.width=Math.round(_bowCharge*100)+'%';
  var vig=document.getElementById('sling-vignette');
  if(vig)vig.style.opacity=_bowCharge*0.45;
}

// Projectiles actifs
var _slingProjectiles=[],_spentAmmo=[],_handThrow=false;

function slingRelease(){
  if(!_slingActive)return;
  _slingActive=false;
  document.getElementById('sling-overlay').classList.remove('active');
  document.getElementById('sling-charge-fill').style.width='0%';
  document.getElementById('sling-vignette').style.opacity='0';

  if(_slingCharge<0.1){_slingCharge=0;return;}

  // Consommer une pierre
  var ammoIdx=_findStoneAmmo();
  if(ammoIdx<0){_slingCharge=0;return;}
  INV[ammoIdx].qty--;
  if(INV[ammoIdx].qty<=0)INV[ammoIdx]={id:0,qty:0};
  syncHotbar();

  // Direction de tir depuis l'orientation camera actuelle
  var cp=Math.cos(player.pitch),sp=Math.sin(player.pitch);
  var sy=Math.sin(player.yaw),cy=Math.cos(player.yaw);
  var dirX=-sy*cp, dirY=sp, dirZ=-cy*cp;
  var speed=18+_slingCharge*14; // vitesse 18-32 blocs/s
  var dmg=Math.round(1+_slingCharge*3); // dégâts 1-4

  // Son de tir
  if(_ac){
    var tg=_ac.createGain();
    tg.gain.setValueAtTime(0.35,_ac.currentTime);
    tg.gain.exponentialRampToValueAtTime(0.001,_ac.currentTime+0.2);
    tg.connect(_sfxGain);
    var to=_ac.createOscillator();to.type='sawtooth';
    to.frequency.setValueAtTime(500,_ac.currentTime);
    to.frequency.exponentialRampToValueAtTime(80,_ac.currentTime+0.2);
    to.connect(tg);to.start();to.stop(_ac.currentTime+0.2);
    // Whoosh
    _noise(0.15,0.2,{type:'bandpass',freq:800},_sfxGain);
  }

  // Créer le mesh projectile (petite sphère grise)
  var geo=new THREE.BoxGeometry(0.18,0.18,0.18);
  var mat=SurfaceNoise.solid(0x888888,'stone');
  var mesh=new THREE.Mesh(geo,mat);
  mesh.position.set(
    player.pos.x+dirX*0.8,
    player.pos.y+1.4+dirY*0.8,
    player.pos.z+dirZ*0.8
  );
  scene.add(mesh);

  _slingProjectiles.push({
    mesh:mesh,
    vx:dirX*speed, vy:dirY*speed, vz:dirZ*speed,
    dmg:dmg,
    life:2.5, // secondes avant disparition
    done:false
  });

  _slingCharge=0;
}

function updateSlingProjectiles(dt){
  for(var i=_slingProjectiles.length-1;i>=0;i--){
    var p=_slingProjectiles[i];
    if(p.done){if(p.mesh)try{scene.remove(p.mesh);}catch(e){}_slingProjectiles.splice(i,1);continue;}

    p.life-=dt;
    if(p.life<=0){dropSpentAmmo(p,p.mesh.position.x,p.mesh.position.y,p.mesh.position.z);p.done=true;continue;}

    // Gravité sur le projectile
    p.vy-=9.8*dt;

    // Déplacer
    p.mesh.position.x+=p.vx*dt;
    p.mesh.position.y+=p.vy*dt;
    p.mesh.position.z+=p.vz*dt;

    // Rotation visuelle (pierre tourne, flèche pointe dans sa direction)
    if(p.isArrow){
      var speed2=Math.sqrt(p.vx*p.vx+p.vy*p.vy+p.vz*p.vz);
      if(speed2>0.01){
        p.mesh.rotation.x=Math.atan2(p.vy,Math.sqrt(p.vx*p.vx+p.vz*p.vz));
        p.mesh.rotation.y=Math.atan2(-p.vx,-p.vz);
      }
    } else {
      p.mesh.rotation.x+=8*dt;
      p.mesh.rotation.y+=6*dt;
    }

    var px=p.mesh.position.x;
    var py=p.mesh.position.y;
    var pz=p.mesh.position.z;

    // Collision avec animaux
    var hit=false;
    for(var ai=0;ai<animals.length;ai++){
      var a=animals[ai];
      if(a.dead||a.dying)continue;
      var dx=a.pos.x-px,dy=(a.pos.y+0.8)-py,dz=a.pos.z-pz;
      if(Math.sqrt(dx*dx+dy*dy+dz*dz)<1.0){
        // Impact !
        hitAnimal(a,p.dmg);
        showPopup('-'+p.dmg+'❤️ 🪨',a.pos.clone().add(new THREE.Vector3(0,2,0)));
        if(_ac)_noise(0.1,0.35,{type:'highpass',freq:400},_sfxGain);
        dropSpentAmmo(p,a.pos.x+(Math.random()-0.5)*0.6,a.pos.y,a.pos.z+(Math.random()-0.5)*0.6);
        p.done=true;hit=true;break;
      }
    }
    if(hit)continue;

    // Collision avec blocs
    var bx=Math.floor(px),by=Math.floor(py),bz=Math.floor(pz);
    var bl=getBlock(bx,by,bz);
    if(bl&&bl!==B_AIR&&bl!==B_WATER&&bl!==B_LEAF&&bl!==B_BERRY_BUSH&&bl!==B_BERRY_EMPTY&&bl!==B_HERB_BLOCK&&bl!==B_NETTLES&&bl!==B_MUSHROOM_BLOCK&&bl!==B_SAPLING){
      if(_ac)_noise(0.1,0.25,{type:'bandpass',freq:600},_sfxGain);
      dropSpentAmmo(p,px-p.vx*0.04,py-p.vy*0.04,pz-p.vz*0.04);
      p.done=true;
    }

    if(py<-10){if(p.mesh)try{scene.remove(p.mesh);}catch(e){}p.mesh=null;p.done=true;}
  }
}

// Update de la charge (appelé dans la boucle)
function updateSling(dt){
  updateSlingProjectiles(dt);
  updateBow(dt);
  if(!_slingActive)return;
  _slingCharge=Math.min(1,_slingCharge+dt/(_handThrow?0.8:_slingMaxTime));

  // Pendant la tension : mouvements caméra normaux (rien à bloquer)
  // La caméra reste libre pour viser

  // Mettre à jour la jauge
  var fill=document.getElementById('sling-charge-fill');
  if(fill)fill.style.width=Math.round(_slingCharge*100)+'%';
  // Vignette proportionnelle à la charge
  var vig=document.getElementById('sling-vignette');
  if(vig)vig.style.opacity=_slingCharge*0.5;
  // Crosshair tremble quand charge max
  if(_slingCharge>=1){
    var ch=document.getElementById('sling-crosshair');
    if(ch){var shake=(Math.sin(Date.now()*0.025)*3);ch.style.transform='translate(-50%,-50%) rotate('+shake+'deg)';}
  } else {
    var ch2=document.getElementById('sling-crosshair');
    if(ch2)ch2.style.transform='translate(-50%,-50%)';
  }
}


// ════════════════════════════════════════════════════════
//  COFFRES JOUEUR — 27 slots de stockage persistants
// ════════════════════════════════════════════════════════
var _playerChests={};  // clé 'x,y,z' → tableau 27 slots
var _openChestKey=null;

function _chestKey(bx,by,bz){return bx+','+by+','+bz;}

function getPlayerChest(bx,by,bz){
  var k=_chestKey(bx,by,bz);
  if(!_playerChests[k]){
    _playerChests[k]=[];
    for(var i=0;i<21;i++)_playerChests[k].push({id:0,qty:0});
  }
  return _playerChests[k];
}

function openPlayerChest(bx,by,bz){
  _openChestKey=_chestKey(bx,by,bz);
  var inv=getPlayerChest(bx,by,bz);
  playChestOpenAnim(bx,by,bz,function(){
    buildChestUI(inv);
    document.getElementById('chest-modal').classList.add('open');
    if(mouseLocked)document.exitPointerLock();
  });
}

function closePlayerChest(){
  var modal=document.getElementById('chest-modal');
  _openChestKey=null;
  if(modal){
    modal.classList.add('closing');
    setTimeout(function(){
      modal.classList.remove('open');
      modal.classList.remove('closing');
      playChestCloseAnim();
    },200);
  } else playChestCloseAnim();
  if(typeof saveGame==='function')saveGame(false);
}

function _makeChestSlotEl(id,qty,onclick){
  var slot=document.createElement('div');
  slot.className='slot';
  var cv=document.createElement('canvas');cv.width=cv.height=32;
  if(id)drawBlockIconCanvas(cv,id);
  slot.appendChild(cv);
  if(qty>1){var q=document.createElement('span');q.className='hb-qty';q.textContent=qty;slot.appendChild(q);}
  slot.addEventListener('pointerdown',function(e){e.stopPropagation();onclick();});
  return slot;
}

function buildChestUI(inv){
  // Coffre
  var grid=document.getElementById('chest-slots');
  if(!grid)return;
  grid.innerHTML='';
  for(var i=0;i<21;i++){
    (function(idx){
      grid.appendChild(_makeChestSlotEl(inv[idx].id,inv[idx].qty,function(){chestSlotClick(idx);}));
    })(i);
  }
  // Inventaire joueur (slots 0-26, 9 par ligne)
  var pgrid=document.getElementById('chest-player-slots');
  if(!pgrid)return;
  pgrid.innerHTML='';
  for(var j=0;j<7;j++){
    (function(jdx){
      var el=_makeChestSlotEl(INV[jdx].id,INV[jdx].qty,function(){playerSlotChestClick(jdx);});
      if(jdx===selectedSlot)el.classList.add('active');
      pgrid.appendChild(el);
    })(j);
  }
}

function playerSlotChestClick(jdx){
  if(!_openChestKey)return;
  var inv=_playerChests[_openChestKey];
  var pSlot=INV[jdx];

  // Trouver premier slot coffre vide ou avec même item
  var target=-1;
  for(var i=0;i<21;i++){
    if(!inv[i].id){target=i;break;}
    if(inv[i].id===pSlot.id){target=i;break;}
  }
  if(target<0){showPopup('Coffre plein!',player.pos.clone().add(new THREE.Vector3(0,1.5,0)));return;}

  // Transférer 1 item vers le coffre
  if(pSlot.id&&pSlot.qty>0){
    if(inv[target].id===pSlot.id){inv[target].qty++;}
    else{inv[target].id=pSlot.id;inv[target].qty=1;}
    pSlot.qty--;
    if(pSlot.qty<=0){pSlot.id=0;pSlot.qty=0;}
    syncHotbar();
    buildChestUI(inv);
  }
}

function chestSlotClick(idx){
  if(!_openChestKey)return;
  var inv=_playerChests[_openChestKey];
  var handSlot=INV[selectedSlot];
  var chestSlot=inv[idx];

  if(chestSlot&&chestSlot.id&&chestSlot.qty>0){
    var r=giveItem(chestSlot.id,chestSlot.qty);
    if(r===false){buildChestUI(inv);return;}
    if(r===true){chestSlot.id=0;chestSlot.qty=0;}
    else{chestSlot.qty=r;}
    syncHotbar();
    buildChestUI(inv);
    return;
  }
  if(handSlot&&handSlot.id&&handSlot.qty>0){
    chestSlot.id=handSlot.id;
    chestSlot.qty=handSlot.qty;
    handSlot.id=0;handSlot.qty=0;
    syncHotbar();
  }
  buildChestUI(inv);
}

// Sérialiser/désérialiser pour la sauvegarde
function serializeChests(){
  var out={};
  for(var k in _playerChests){
    var slots=_playerChests[k]||[];
    out[k]=slots.map(function(s){return{i:s.id||0,q:s.qty||0};});
  }
  return out;
}
function deserializeChests(data){
  if(!data)return;
  for(var k in data){
    var slots=data[k].map(function(s){return{id:s.i||0,qty:s.q||0};});
    while(slots.length<21)slots.push({id:0,qty:0});
    _playerChests[k]=slots;
  }
}


// ════════════════════════════════════════════════════════
//  SYSTÈME DE CUISSON — Bouton flottant feu de camp
// ════════════════════════════════════════════════════════
var COOK_MAP={};
// raw → cooked
COOK_MAP[20]=ITEM_COOKED_MEAT;      // ITEM_STEAK
COOK_MAP[61]=ITEM_COOKED_RABBIT;    // ITEM_RABBIT_MEAT
COOK_MAP[62]=ITEM_COOKED_VENISON;   // ITEM_VENISON
COOK_MAP[63]=ITEM_COOKED_CHICKEN;   // ITEM_CHICKEN_RAW
COOK_MAP[64]=ITEM_COOKED_FISH;      // ITEM_FISH_RAW

var COOK_TIME=8; // secondes
var _cookActive=false;
var _cookTimer=0;
var _cookRawId=0;
var _cookCookedId=0;
var _cookFirePos=null;
var _cookReadyId=0;

function isNearFire(){
  var bpx=Math.floor(player.pos.x),bpy=Math.floor(player.pos.y),bpz=Math.floor(player.pos.z);
  for(var dx=-3;dx<=3;dx++)for(var dz=-3;dz<=3;dz++)for(var dy=-1;dy<=2;dy++){
    var b=getBlock(bpx+dx,bpy+dy,bpz+dz);
    if(b===B_CAMPFIRE||b===B_GRILL)
      return new THREE.Vector3(bpx+dx+0.5,bpy+dy+1.2,bpz+dz+0.5);
  }
  return null;
}

function startCooking(rawId,cookedId,firePos){
  _cookActive=true;
  _cookTimer=0;
  _cookRawId=rawId;
  _cookCookedId=cookedId;
  _cookFirePos=firePos;
  // Consommer la viande crue
  var slot=INV[selectedSlot];
  slot.qty--;
  if(slot.qty<=0){slot.id=0;slot.qty=0;}
  syncHotbar();
  document.getElementById('cook-progress-bar').style.display='block';
  document.getElementById('cook-progress-bar').classList.add('fb-cook');
  document.getElementById('cook-float-btn').style.display='none';
  if(_ac)_noise(0.3,0.08,{type:'bandpass',freq:800},_sfxGain);
}

function updateCooking(dt){
  if(!_cookActive)return;
  // Annuler si on s'éloigne du feu
  var fp=isNearFire();
  if(!fp){
    _cookActive=false;_cookTimer=0;
    document.getElementById('cook-progress-bar').style.display='none';
    document.getElementById('cook-progress-bar').classList.remove('fb-cook');
    showPopup('🔥 Trop loin du feu!',player.pos.clone().add(new THREE.Vector3(0,1.5,0)));
    return;
  }
  _cookTimer+=dt;
  var pct=Math.min(100,Math.round(_cookTimer/COOK_TIME*100));
  document.getElementById('cook-progress-fill').style.width=pct+'%';
  document.getElementById('cook-progress-label').textContent='🍖 Cuisson... '+pct+'%';
  if(_cookTimer>=COOK_TIME){
    // Cuisson terminée
    _cookActive=false;_cookTimer=0;
    document.getElementById('cook-progress-bar').style.display='none';
    document.getElementById('cook-progress-bar').classList.remove('fb-cook');
    _cookReadyId=_cookCookedId;
    // Positionner le bouton récupérer sur le feu
    var cfBtn=document.getElementById('cook-ready-btn');
    if(cfBtn){cfBtn.style.display='block';}
    cfBtn._cookedId=_cookCookedId;
    cfBtn._firePos=fp;
    showPopup('✅ Cuit!',fp.clone().add(new THREE.Vector3(0,0.5,0)));
    if(cfBtn){cfBtn.classList.remove('fb-ready');void cfBtn.offsetWidth;cfBtn.classList.add('fb-ready');}
    if(typeof playSoundUI==='function')playSoundUI('ding');
    if(typeof fbToast==='function')fbToast('✨ Cuisson terminée');
    if(typeof fbShake==='function'){fbShake(0.9);fbSpawnParticles(fp.x,fp.y,fp.z,'fire',8,{spread:1.4,up:1.6});}
    if(_ac){
      var tg=_ac.createGain();tg.gain.setValueAtTime(0.3,_ac.currentTime);tg.gain.exponentialRampToValueAtTime(0.001,_ac.currentTime+0.4);tg.connect(_sfxGain);
      var to=_ac.createOscillator();to.type='sine';to.frequency.setValueAtTime(600,_ac.currentTime);to.frequency.linearRampToValueAtTime(900,_ac.currentTime+0.2);to.connect(tg);to.start();to.stop(_ac.currentTime+0.4);
    }
  }
}

// ── Game Loop ──────────────────────────────────────────────
