// ════════════════════════════════════════════════════════
//  SYSTÈME DE LOOT — Tables par contexte
// ════════════════════════════════════════════════════════

// Coffres déjà ouverts (clé = "x,y,z")
var _openedChests = new Set();

// Tables de loot : [{id, qty, chance}]
var LOOT_TABLES = {

  // Coffre de survie basique (ruines légères, camps)
  survival: [
    {id:ITEM_STEAK,       qty:2, chance:0.7},
    {id:ITEM_CANTEEN,     qty:1, chance:0.5},
    {id:ITEM_BANDAGE,     qty:2, chance:0.6},
    {id:B_COAL,           qty:4, chance:0.65},
    {id:ITEM_TORCH,       qty:3, chance:0.55},
    {id:ITEM_FIBER,       qty:3, chance:0.5},
    {id:ITEM_CANTEEN_WATER,qty:1,chance:0.4},
    {id:ITEM_MUSHROOM,    qty:2, chance:0.3},
    {id:ITEM_BERRY,       qty:3, chance:0.35},
    {id:ITEM_ROPE,        qty:1, chance:0.25},
    {id:ITEM_BOWL,        qty:1, chance:0.2}
  ],

  // Coffre de village cannibale (armes, équipement volé)
  village: [
    {id:ITEM_STEAK,       qty:3, chance:0.8},
    {id:ITEM_COOKED_MEAT, qty:2, chance:0.5},
    {id:ITEM_BANDAGE,     qty:3, chance:0.5},
    {id:ITEM_AXE_STONE,   qty:1, chance:0.45},
    {id:ITEM_SPEAR,       qty:1, chance:0.35},
    {id:ITEM_CLUB,        qty:1, chance:0.3},
    {id:ITEM_LEATHER,     qty:2, chance:0.5},
    {id:ITEM_FUR,         qty:2, chance:0.4},
    {id:ITEM_CANTEEN_WATER,qty:1,chance:0.55},
    {id:ITEM_TORCH,       qty:4, chance:0.6},
    {id:ITEM_ROPE,        qty:2, chance:0.4},
    {id:ITEM_LEATHER_VEST,qty:1, chance:0.15}, // rare
    {id:ITEM_BOW,         qty:1, chance:0.2},
    {id:ITEM_ARROW,       qty:5, chance:0.3}
  ],

  // Coffre de grotte moyen (minerais, utilitaire)
  cave_mid: [
    {id:B_COAL,           qty:6, chance:0.85},
    {id:ITEM_IRON,        qty:3, chance:0.6},
    {id:ITEM_PICK_STONE,  qty:1, chance:0.35},
    {id:ITEM_AXE_STONE,   qty:1, chance:0.3},
    {id:ITEM_TORCH,       qty:5, chance:0.7},
    {id:ITEM_BANDAGE,     qty:2, chance:0.45},
    {id:ITEM_CANTEEN,     qty:1, chance:0.35},
    {id:ITEM_ROPE,        qty:2, chance:0.35},
    {id:ITEM_RESIN,       qty:2, chance:0.4},
    {id:ITEM_WATER_FILTER,qty:1, chance:0.25}
  ],

  // Coffre de grotte profonde (loot rare = dopamine)
  cave_deep: [
    {id:ITEM_IRON,        qty:5, chance:0.9},
    {id:ITEM_AXE_IRON,    qty:1, chance:0.35},
    {id:ITEM_PICK_IRON,   qty:1, chance:0.3},
    {id:ITEM_KNIFE_IRON,  qty:1, chance:0.4},
    {id:ITEM_FUR_COAT,    qty:1, chance:0.2},  // rare
    {id:ITEM_BACKPACK,    qty:1, chance:0.12}, // très rare
    {id:ITEM_BOW,         qty:1, chance:0.3},
    {id:ITEM_ARROW,       qty:8, chance:0.5},
    {id:ITEM_ANTIDOTE,    qty:2, chance:0.35},
    {id:ITEM_BANDAGE,     qty:4, chance:0.6},
    {id:B_COAL,           qty:8, chance:0.75},
    {id:ITEM_SPEAR,       qty:1, chance:0.25},
    {id:ITEM_TORCH,       qty:6, chance:0.65},
    {id:ITEM_CANTEEN_WATER,qty:1,chance:0.5}
  ],

  cave_rare: [
    {id:ITEM_IRON,        qty:6, chance:0.95},
    {id:ITEM_AXE_IRON,    qty:1, chance:0.55},
    {id:ITEM_PICK_IRON,   qty:1, chance:0.5},
    {id:ITEM_KNIFE_IRON,  qty:1, chance:0.45},
    {id:ITEM_FUR_COAT,    qty:1, chance:0.35},
    {id:ITEM_BACKPACK,    qty:1, chance:0.22},
    {id:ITEM_BOW,         qty:1, chance:0.4},
    {id:ITEM_ARROW,       qty:12,chance:0.7},
    {id:ITEM_ANTIDOTE,    qty:3, chance:0.55},
    {id:ITEM_BANDAGE,     qty:5, chance:0.7},
    {id:ITEM_WOOL_CLOAK,  qty:1, chance:0.28},
    {id:ITEM_LEATHER_VEST,qty:1, chance:0.3},
    {id:ITEM_SPEAR,       qty:1, chance:0.4},
    {id:ITEM_TORCH,       qty:8, chance:0.8},
    {id:ITEM_CANTEEN_WATER,qty:1,chance:0.6},
    {id:B_COAL,           qty:10,chance:0.75}
  ],

  // Coffre de temple/ruine (lore + artefacts)
  ruin: [
    {id:ITEM_IRON,        qty:3, chance:0.6},
    {id:ITEM_BONE,        qty:2, chance:0.7},
    {id:ITEM_LEATHER,     qty:3, chance:0.55},
    {id:ITEM_AXE_IRON,    qty:1, chance:0.25},
    {id:ITEM_SPEAR,       qty:1, chance:0.3},
    {id:ITEM_WOOL_CLOAK,  qty:1, chance:0.18}, // rare
    {id:ITEM_ANTIDOTE,    qty:1, chance:0.3},
    {id:ITEM_HERB,        qty:2, chance:0.45},
    {id:ITEM_TORCH,       qty:4, chance:0.55},
    {id:ITEM_RESIN,       qty:3, chance:0.5},
    {id:ITEM_FISHING_ROD, qty:1, chance:0.2}
  ]
};

// Détermine le type de coffre selon le contexte (position)
function getChestType(bx,by,wz){
  var h=getH(bx,wz);
  var relDepth=h-by;
  var ci=typeof caveCellInfo==='function'?caveCellInfo(bx,wz):null;
  if(ci){
    if(ci.room==='loot')return'cave_rare';
    if(ci.room==='camp')return'village';
    if(ci.room==='safe')return'survival';
    if(ci.room==='entrance')return'cave_mid';
    return'cave_mid';
  }
  if(relDepth>h*0.65)return'cave_deep';
  if(relDepth>h*0.35)return'cave_mid';

  // Village : chercher si proche d'un village
  if(genChunk._villages){
    for(var vi=0;vi<genChunk._villages.length;vi++){
      var vx=genChunk._villages[vi].x,vz2=genChunk._villages[vi].z;
      var dx=bx-vx,dz=bx-vz2; // approximation
      var dx2=bx-vx,dz2=wz-vz2;
      if(dx2*dx2+dz2*dz2<400)return'village'; // rayon 20 blocs
    }
  }

  // Ruine/surface
  if(relDepth<3)return'ruin';
  return'survival';
}

function rollLoot(tableKey){
  var table=LOOT_TABLES[tableKey]||LOOT_TABLES.survival;
  var results=[];
  // Tirer chaque item indépendamment
  for(var i=0;i<table.length;i++){
    if(Math.random()<table[i].chance){
      results.push({id:table[i].id,qty:table[i].qty});
    }
  }
  // Garantir au moins 1 item
  if(results.length===0){
    var pick=table[Math.floor(Math.random()*table.length)];
    results.push({id:pick.id,qty:pick.qty});
  }
  return results;
}


var _chestAnim=null;
function rebuildChestCell(wx,wy,wz){
  var cx=Math.floor(wx/CHUNK_SIZE),cz=Math.floor(wz/CHUNK_SIZE);
  rebuildC(cx,cz);
  var lx=((wx%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE,lz=((wz%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE;
  if(lx===0)rebuildC(cx-1,cz);
  if(lx===CHUNK_SIZE-1)rebuildC(cx+1,cz);
  if(lz===0)rebuildC(cx,cz-1);
  if(lz===CHUNK_SIZE-1)rebuildC(cx,cz+1);
}
function stopChestAnim(remove){
  if(!_chestAnim)return;
  var a=_chestAnim;
  if(a.bx!=null){
    try{
      setBlockRaw(a.bx,a.by,a.bz, a.savedType||B_CHEST);
      rebuildChestCell(a.bx,a.by,a.bz);
    }catch(e){}
  }
  if(remove&&a.group){try{scene.remove(a.group);}catch(e){}}
  _chestAnim=null;
}

function vxBox(g,mat,sx,sy,sz,px,py,pz){
  var m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);
  m.position.set(px,py,pz);g.add(m);return m;
}
function addChestModel(g){
  var u=1/16;
  var bark=SurfaceNoise.solid(0x6b4a26,'bark');
  var barkD=SurfaceNoise.solid(0x4a3014,'bark');
  var rope=SurfaceNoise.solid(0xc2a070,'cloth');
  vxBox(g,barkD,2.2*u,12*u,2.2*u, 6*u,6*u, 6*u);
  vxBox(g,barkD,2.2*u,12*u,2.2*u,-6*u,6*u, 6*u);
  vxBox(g,barkD,2.2*u,12*u,2.2*u, 6*u,6*u,-6*u);
  vxBox(g,barkD,2.2*u,12*u,2.2*u,-6*u,6*u,-6*u);
  for(var i=0;i<4;i++){
    var y=(3+i*2.4)*u;
    vxBox(g,bark,13*u,1.6*u,1.8*u,0,y, 6.4*u);
    vxBox(g,bark,13*u,1.6*u,1.8*u,0,y,-6.4*u);
    vxBox(g,bark,1.8*u,1.6*u,13*u, 6.4*u,y,0);
    vxBox(g,bark,1.8*u,1.6*u,13*u,-6.4*u,y,0);
  }
  var lid=vxBox(g,bark,14*u,2*u,14*u,0,13*u,0);
  vxBox(g,barkD,14*u,1.4*u,2*u,0,13.6*u, 3*u);
  vxBox(g,barkD,14*u,1.4*u,2*u,0,13.6*u,-3*u);
  var lock=vxBox(g,rope,2*u,2*u,2*u,0,10*u,7.4*u);
  vxBox(g,rope,12*u,0.8*u,0.8*u,0,8*u,6.6*u);
  return {lid:lid,lock:lock};
}
function addCollectorModel(g,full){
  var u=1/16;
  var wood=SurfaceNoise.solid(0x8b5a2b,'plank');
  var woodD=SurfaceNoise.solid(0x5a3814,'plank');
  var iron=SurfaceNoise.solid(0x6a6a72,'metal');
  var dark=new THREE.MeshBasicMaterial({color:0x1a1008});
  var water=new THREE.MeshBasicMaterial({color:0x3aa8e0,transparent:true,opacity:0.8});
  var glow=new THREE.MeshBasicMaterial({color:0x8ad4ff,transparent:true,opacity:0.55});
  vxBox(g,woodD,2*u,6*u,2*u, 4.5*u,3*u, 4.5*u);
  vxBox(g,woodD,2*u,6*u,2*u,-4.5*u,3*u, 4.5*u);
  vxBox(g,woodD,2*u,6*u,2*u, 4.5*u,3*u,-4.5*u);
  vxBox(g,woodD,2*u,6*u,2*u,-4.5*u,3*u,-4.5*u);
  vxBox(g,wood,10*u,9*u,10*u,0,10*u,0);
  vxBox(g,iron,10.8*u,1.2*u,10.8*u,0,7*u,0);
  vxBox(g,iron,10.8*u,1.2*u,10.8*u,0,13*u,0);
  vxBox(g,woodD,12*u,2*u,12*u,0,15*u,0);
  vxBox(g,wood,14*u,1.2*u,14*u,0,16.2*u,0);
  vxBox(g,dark,10*u,0.6*u,10*u,0,15.2*u,0);
  vxBox(g,iron,1.5*u,2*u,3*u,6.2*u,9*u,0);
  if(full){
    vxBox(g,water,9*u,1.2*u,9*u,0,14.6*u,0);
    vxBox(g,glow,6*u,0.4*u,6*u,0,15.1*u,0);
  }
}
function playChestOpenAnim(bx,by,bz,onDone){
  stopChestAnim(true);
  var saved=getBlock(bx,by,bz);
  if(saved===B_CHEST){
    setBlockRaw(bx,by,bz,B_AIR);
    rebuildChestCell(bx,by,bz);
  }
  var group=new THREE.Group();
  group.position.set(bx+0.5,by,bz+0.5);
  var parts=addChestModel(group);
  scene.add(group);
  _chestAnim={group:group,lid:parts.lid,lock:parts.lock,lidY:parts.lid.position.y,lidZ:parts.lid.position.z,lockY:parts.lock.position.y,lockZ:parts.lock.position.z,t:0,dur:0.5,phase:'open',done:onDone,bx:bx,by:by,bz:bz,savedType:(saved===B_AIR||!saved)?B_CHEST:saved};
  if(typeof playSoundUI==='function')playSoundUI('open');
  if(typeof fbShake==='function')fbShake(0.6);
  if(typeof fbSpawnParticles==='function')fbSpawnParticles(bx+0.5,by+0.9,bz+0.5,'ore',8,{spread:1.2,up:0.5});
}
function playChestCloseAnim(){
  if(!_chestAnim||!_chestAnim.lid){stopChestAnim(true);return;}
  _chestAnim.phase='close';_chestAnim.t=0;_chestAnim.dur=0.55;_chestAnim.done=null;_chestAnim.slammed=false;
  if(typeof playSoundUI==='function')playSoundUI('close');
}
function _chestLidPose(a,openK){
  a.lid.rotation.x=-openK*1.82;
  a.lid.position.y=(a.lidY||0.78)+0.22*openK;
  a.lid.position.z=(a.lidZ||0)-0.28*openK;
  if(a.lock){
    a.lock.rotation.x=-openK*1.82;
    a.lock.position.y=(a.lockY||0.625)+0.22*openK;
    a.lock.position.z=(a.lockZ||0.47)-0.28*openK;
  }
}
function updateChestAnim(dt){
  if(!_chestAnim)return;
  var a=_chestAnim;
  a.t+=dt;
  var k=Math.min(1,a.t/a.dur);
  if(a.phase==='open'){
    var e=k*k*(3-2*k);
    _chestLidPose(a,e);
    if(k>=1 && a.done){var d=a.done;a.done=null;d();}
    return;
  }
  // Fermeture : le couvercle accélère puis claque + rebond
  var closeK;
  if(k<0.72){
    var t=k/0.72;
    closeK=t*t*t;
  } else {
    var t=(k-0.72)/0.28;
    closeK=1-Math.sin(t*Math.PI)*0.16;
  }
  _chestLidPose(a,1-closeK);
  if(!a.slammed && k>=0.72){
    a.slammed=true;
    if(typeof playSoundUI==='function')playSoundUI('drop');
    if(typeof fbShake==='function')fbShake(1.4);
    if(a.group&&typeof fbSpawnParticles==='function'){
      var p=a.group.position;
      fbSpawnParticles(p.x,p.y-0.1,p.z,'wood',10,{spread:1.6,up:0.25});
    }
  }
  if(k>=1) stopChestAnim(true);
}
function openWorldChest(bx,by,bz){
  var key=_chestKey(bx,by,bz);
  if(!_openedChests.has(key)){
    _openedChests.add(key);
    var loot=rollLoot(getChestType(bx,by,bz));
    var inv=getPlayerChest(bx,by,bz);
    var si=0;
    for(var i=0;i<loot.length && si<21;i++){
      if(!loot[i]||!loot[i].id)continue;
      inv[si]={id:loot[i].id,qty:loot[i].qty||1};
      si++;
    }
  }
  openPlayerChest(bx,by,bz);
}

var _sleeping=false,_sleepFade=0,_sleepPhase='idle',_sleepKind='bed';
var _sleepSaved={x:0,y:0,z:0,pitch:0};
var _sleepBed={x:0,y:0,z:0};

function _sleepOverlayEl(){return document.getElementById('sleep-overlay');}
function _sleepMsgEl(){return document.getElementById('sleep-msg');}
function setSleepFade(a){
  var el=_sleepOverlayEl();if(el){el.style.opacity=String(a);if(a>0.02)el.classList.add('active');else el.classList.remove('active');}
  var m=_sleepMsgEl();
  if(m){
    if(a>0.45&&_sleepPhase==='fadeout'){m.style.opacity=String(Math.min(1,(a-0.45)/0.4));m.textContent=_sleepKind==='tent'?'⛺ Repos...':'Zzz...';}
    else if(a>0.25&&_sleepPhase==='fadein'){m.style.opacity=String(Math.min(1,(a-0.15)*1.2));m.textContent='🌄 Aube';}
    else m.style.opacity='0';
  }
}

function canSleepNow(){return phase==='dusk'||phase==='night';}

function monstersNearbySleep(){
  if(typeof animals==='undefined'||!animals)return false;
  for(var i=0;i<animals.length;i++){
    var a=animals[i];if(!a||a.dead||a.dying)continue;
    var def=MOB_DEF[a.type];if(!def||!def.hostile)continue;
    var dx=a.pos.x-player.pos.x,dy=a.pos.y-player.pos.y,dz=a.pos.z-player.pos.z;
    if(dx*dx+dy*dy+dz*dz<64)return true;
  }
  return false;
}

function despawnDistantHostiles(){
  if(typeof animals==='undefined'||!animals)return;
  for(var i=animals.length-1;i>=0;i--){
    var a=animals[i];if(!a)continue;
    var def=MOB_DEF[a.type];if(!def||!def.hostile)continue;
    var dx=a.pos.x-player.pos.x,dz=a.pos.z-player.pos.z;
    if(dx*dx+dz*dz>36){
      if(a.mesh&&typeof scene!=='undefined')scene.remove(a.mesh);
      animals.splice(i,1);
    }
  }
}

function skipNightToDawn(){
  // Début d'aube + un peu de lumière (comme Minecraft : on se réveille au matin)
  dayTime=DAY_DURATION+DUSK_DURATION+NIGHT_DURATION+DAWN_DURATION*0.42;
  if(dayTime>=DAY_CYCLE_TOTAL)dayTime=dayTime%DAY_CYCLE_TOTAL;
}

function finishSleepRest(){
  player.stamina=player.maxStamina;
  player.hp=Math.min(player.maxHp,player.hp+2);
  if(player.temp<8)player.temp=8;
  player.vel.set(0,0,0);
  if(typeof updateBars==='function')updateBars();
  despawnDistantHostiles();
  if(_sleepBed){
    _spawnPoint.x=_sleepBed.x+0.5;_spawnPoint.y=_sleepBed.y+1.7;_spawnPoint.z=_sleepBed.z+0.5;
    _spawnPoint.bx=_sleepBed.x;_spawnPoint.by=_sleepBed.y;_spawnPoint.bz=_sleepBed.z;
    _spawnPoint.kind=_sleepKind||'bed';
    if(typeof saveGame==='function')saveGame(false);
    showPopup(_sleepKind==='tent'?'⛺ Spawn enregistré à la tente':'🛏 Spawn enregistré au lit',
      new THREE.Vector3(_sleepBed.x+0.5,_sleepBed.y+2,_sleepBed.z+0.5));
  }
}

function trySleepAt(bx,by,bz,kind){
  var pos=new THREE.Vector3(bx+0.5,by+2,bz+0.5);
  if(_sleeping)return;
  if(!canSleepNow()){
    showPopup('Vous ne pouvez dormir que la nuit',pos);
    return;
  }
  if(monstersNearbySleep()){
    showPopup('Des monstres sont trop proches !',pos);
    return;
  }
  _sleepKind=kind||'bed';
  _sleepBed={x:bx,y:by,z:bz};
  _sleepSaved={x:player.pos.x,y:player.pos.y,z:player.pos.z,pitch:player.pitch};
  // S'allonger sur le lit / dans la tente
  player.pos.set(bx+0.5,by+1.12,bz+0.5);
  player.vel.set(0,0,0);
  player.pitch=-0.35;
  _sleeping=true;_sleepPhase='fadeout';_sleepFade=0;
  setSleepFade(0);
  showPopup(_sleepKind==='tent'?'⛺ Vous vous allongez...':'🛏 Vous vous allongez...',pos);
}

function updateSleep(dt){
  if(!_sleeping)return;
  if(_sleepPhase==='fadeout'){
    _sleepFade=Math.min(1,_sleepFade+dt*0.72);
    player.pitch=Math.max(-0.95,player.pitch-dt*0.55);
    player.vel.set(0,0,0);
    setSleepFade(_sleepFade);
    if(_sleepFade>=1){
      skipNightToDawn();
      finishSleepRest();
      _sleepPhase='fadein';
    }
  } else if(_sleepPhase==='fadein'){
    _sleepFade=Math.max(0,_sleepFade-dt*0.58);
    player.pitch=Math.min(-0.12,player.pitch+dt*0.5);
    player.vel.set(0,0,0);
    setSleepFade(_sleepFade);
    if(_sleepFade<=0){
      // Se relever à côté du lit
      var sx=_sleepSaved.x,sz=_sleepSaved.z,sy=_sleepSaved.y;
      var dist=Math.abs(sx-(_sleepBed.x+0.5))+Math.abs(sz-(_sleepBed.z+0.5));
      if(dist<0.2){
        var dirs=[[1,0],[-1,0],[0,1],[0,-1]];
        for(var d=0;d<dirs.length;d++){
          var nx=_sleepBed.x+dirs[d][0],nz=_sleepBed.z+dirs[d][1];
          if(!isSolid(nx+0.5,_sleepBed.y+1,nz+0.5)){sx=nx+0.5;sz=nz+0.5;sy=_sleepBed.y+2.7;break;}
        }
      }
      player.pos.set(sx,sy,sz);
      player.pitch=_sleepSaved.pitch;
      player.vel.set(0,0,0);
      _sleeping=false;_sleepPhase='idle';
      setSleepFade(0);
      showPopup('🌄 Aube. Point de réapparition défini.',player.pos.clone().add(new THREE.Vector3(0,1.6,0)));
    }
  }
}


var _collectors={};
function blocksRain(b){
  if(!b||b===B_AIR||b===B_WATER)return false;
  if(b===B_BERRY_BUSH||b===B_BERRY_EMPTY||b===B_HERB_BLOCK||b===B_NETTLES||b===B_SAPLING||b===B_TORCH||b===B_MUSHROOM_BLOCK||b===B_FENCE||b===B_CAMPFIRE||b===B_GRILL||b===B_DOOR)return false;
  return true;
}
function skyBlockedAt(x,y,z){
  var bx=Math.floor(x),by=Math.floor(y),bz=Math.floor(z);
  for(var yy=by+1;yy<CHUNK_HEIGHT;yy++){
    if(blocksRain(getBlock(bx,yy,bz)))return true;
  }
  return false;
}
var _playerSheltered=false,_shelterT=0;
function updatePlayerShelter(dt){
  _shelterT+=dt||0.2;
  if(_shelterT<0.12)return _playerSheltered;
  _shelterT=0;
  if(!player||!player.pos)_playerSheltered=false;
  else _playerSheltered=skyBlockedAt(player.pos.x,player.pos.y,player.pos.z);
  return _playerSheltered;
}
function collectorOpenSky(x,y,z){
  return !skyBlockedAt(x+0.5,y,z+0.5);
}
function tryUseCollector(bx,by,bz,b){
  var pos=new THREE.Vector3(bx+0.5,by+1.4,bz+0.5);
  var full=(b===B_WATER_COLLECTOR_FULL);
  var slot=INV[selectedSlot];
  if(!full){
    showPopup('Collecteur vide — attends la pluie',pos);
    if(typeof fbToast==='function')fbToast('Vide');
    return true;
  }
  if(slot&&slot.id===ITEM_CANTEEN&&slot.qty>0){
    slot.qty--;if(slot.qty<=0)slot.id=0;
    giveItem(ITEM_WATER_RAIN,1);
    setBlock(bx,by,bz,B_WATER_COLLECTOR);
    syncHotbar();
    showPopup('Gourde remplie (eau de pluie)',pos);
    if(typeof fbToast==='function')fbToast('Eau de pluie');
    return true;
  }
  if(slot&&slot.id===ITEM_BOWL&&slot.qty>0){
    slot.id=ITEM_BOWL_WATER;slot.qty=1;slot._charges=5;slot._waterType='rain';
    setBlock(bx,by,bz,B_WATER_COLLECTOR);
    syncHotbar();
    showPopup('Bol rempli (eau de pluie)',pos);
    if(typeof fbToast==='function')fbToast('Bol plein');
    return true;
  }
  if(player.thirst>=player.maxThirst){
    showPopup('Pas soif ! Prends un récipient vide',pos);
    return true;
  }
  player.thirst=Math.min(player.maxThirst,player.thirst+6);
  player.stamina=Math.min(player.maxStamina,player.stamina+2);
  setBlock(bx,by,bz,B_WATER_COLLECTOR);
  updateBars();
  showPopup('Tu bois au collecteur  +6',pos);
  if(typeof playSoundDrink==='function')playSoundDrink();
  if(typeof fbPulse==='function')fbPulse('thirst-row');
  if(typeof fbToast==='function')fbToast('+6 soif');
  return true;
}
function updateCollectors(dt){
  if(!_collectors)return;
  var rain=false;
  try{var m=getWeatherMods();rain=m.rain&&_rainIntensity>0.2;}catch(e){}
  if(!rain)return;
  for(var k in _collectors){
    var p=k.split(','),x=+p[0],y=+p[1],z=+p[2];
    var b=getBlock(x,y,z);
    if(b!==B_WATER_COLLECTOR&&b!==B_WATER_COLLECTOR_FULL){delete _collectors[k];continue;}
    if(b===B_WATER_COLLECTOR_FULL)continue;
    if(!collectorOpenSky(x,y,z))continue;
    _collectors[k].acc=(_collectors[k].acc||0)+dt;
    if(_collectors[k].acc>=16){
      _collectors[k].acc=0;
      setBlock(x,y,z,B_WATER_COLLECTOR_FULL);
      var dx=player.pos.x-x,dz=player.pos.z-z;
      if(dx*dx+dz*dz<400){
        showPopup('Le collecteur est plein',new THREE.Vector3(x+0.5,y+1.5,z+0.5));
        if(typeof fbToast==='function')fbToast('Collecteur plein');
      }
    }
  }
}
function toggleDoor(bx,by,bz){
  if(getBlock(bx,by,bz)===B_DOOR_TOP)by--;
  if(getBlock(bx,by,bz)!==B_DOOR)return false;
  var k=doorKey(bx,by,bz);
  if(!_doorState[k])_doorState[k]={dir:0,open:false};
  _doorState[k].open=!_doorState[k].open;
  if(window.Coop?.active)trackBlockChange(bx,by,bz,B_DOOR);
  rebuildC(Math.floor(bx/CHUNK_SIZE),Math.floor(bz/CHUNK_SIZE));
  if(_ac){_beep(_doorState[k].open?420:280,0.08,'square',0.08);}
  showPopup(_doorState[k].open?'Porte ouverte':'Porte fermée',new THREE.Vector3(bx+0.5,by+1.6,bz+0.5));
  return true;
}
function tryInteractBlock(bx,by,bz){
  var b=getBlock(bx,by,bz);
  if(b===B_DOOR||b===B_DOOR_TOP){toggleDoor(bx,by,bz);return true;}
  if(b===B_GRILL||b===B_CAMPFIRE){
    var cookMap={};cookMap[ITEM_STEAK]=ITEM_COOKED_MEAT;cookMap[ITEM_RABBIT_MEAT]=ITEM_COOKED_RABBIT;cookMap[ITEM_VENISON]=ITEM_COOKED_VENISON;cookMap[ITEM_CHICKEN_RAW]=ITEM_COOKED_CHICKEN;cookMap[ITEM_FISH_RAW]=ITEM_COOKED_FISH;
    var slot=INV[selectedSlot];
    if(slot&&cookMap[slot.id]&&slot.qty>0){var result=cookMap[slot.id];slot.qty--;if(slot.qty<=0)slot.id=0;giveItem(result,1);syncHotbar();showPopup('🍖 Cuit!',new THREE.Vector3(bx+0.5,by+2,bz+0.5));}
    else showPopup('Viande en main pour cuire!',new THREE.Vector3(bx+0.5,by+2,bz+0.5));
    if(b===B_CAMPFIRE){_spawnPoint.x=bx+0.5;_spawnPoint.z=bz+0.5;}
    return true;}
  // campfire handled above with grill
  if(b===B_WATER_COLLECTOR||b===B_WATER_COLLECTOR_FULL){
    tryUseCollector(bx,by,bz,b);return true;
  }
  if(b===B_TENT){trySleepAt(bx,by,bz,'tent');return true;}
  if(b===B_BED){trySleepAt(bx,by,bz,'bed');return true;}
  if(b===B_CHEST){
    var ck=_chestKey(bx,by,bz);
    if(_playerChests[ck]||(_modifiedBlocks&&_modifiedBlocks[ck]===B_CHEST)||_openedChests.has(ck)){
      openPlayerChest(bx,by,bz);
    } else {
      openWorldChest(bx,by,bz);
    }
    return true;
  }
  return false;
}
var _foodTimer=0;
var _thirstTimer=0;
var _tempTimer=0;
var _sleepTimer=0;   // fatigue qui pèse sur l'endurance

function updateSurvival(dt){
  var creative=isCreative();
  if(creative){
    // Faim/soif/endurance figées au plein, température neutre : aucun effet
    // lié. Le reste (air, poison, saignement...) suit les règles normales.
    if(player.food!==player.maxFood||player.thirst!==player.maxThirst||player.stamina!==player.maxStamina||player.temp!==10){
      player.food=player.maxFood;player.thirst=player.maxThirst;
      player.stamina=player.maxStamina;player.temp=10;updateBars();
    }
    _foodTimer=0;_thirstTimer=0;_tempTimer=0;
    var _cv=document.getElementById('cold-vignette');
    if(_cv){_cv.style.opacity='';_cv.classList.remove('active');}
  }
  var headWater=isInWater(player.pos.x,player.pos.y-0.15,player.pos.z);
  if(headWater){
    player.air=Math.max(0,player.air-dt*(player.maxAir/15));
    if(player.air<=0){
      player._drownT=(player._drownT||0)+dt;
      if(player._drownT>=1){
        player._drownT=0;
        hurtPlayer(2,'Noyade !');
        showPopup('😵 Plus d\'air !',player.pos.clone().add(new THREE.Vector3(0,1.4,0)));
      }
    } else player._drownT=0;
  } else {
    if(player.air<player.maxAir)player.air=Math.min(player.maxAir,player.air+dt*18);
    player._drownT=0;
  }
  if(typeof drawAir==='function')drawAir();
  var inWater=isInWater(player.pos.x,player.pos.y-0.5,player.pos.z);
  var isRunning=(_sprintDrainTimer>0);
  var isCold=(player.temp<=4);
  var isHot=(player.temp>=12);
  var wx=getWeatherMods();

  // Faim : plus vite si froid ou pluie (jamais en créatif)
  if(!creative){
    _foodTimer+=dt*(isCold?1.8:wx.rain?1.3:1.0);
    if(_foodTimer>=30){_foodTimer=0;if(player.food>0){player.food=Math.max(0,player.food-1);updateBars();}else hurtPlayer(1,'Vous êtes mort de faim.');}
  }

  // Soif : plus vite si chaud/sprint ; récupérable sous la pluie (jamais en créatif)
  if(!creative){
    _thirstTimer+=dt*(isHot?2.0:isRunning?1.5:1.0);
    if(_thirstTimer>=18){_thirstTimer=0;if(player.thirst>0){player.thirst=Math.max(0,player.thirst-1);updateBars();}
      else{player.stamina=Math.max(0,player.stamina-1);hurtPlayer(1,'Vous êtes mort de soif.');updateBars();}}
  }
  if(wx.rain&&_rainIntensity>0.6){
    for(var ri=0;ri<9;ri++){
      if((INV[ri].id===ITEM_CANTEEN||INV[ri].id===ITEM_BOWL)&&INV[ri].qty>0&&Math.random()<dt*0.008){
        var isB=(INV[ri].id===ITEM_BOWL);
        INV[ri].qty--;if(INV[ri].qty<=0)INV[ri]={id:0,qty:0};
        giveItem(isB?ITEM_BOWL_WATER:ITEM_WATER_RAIN,1);
        showPopup('🌧 '+(isB?'Bol':'Récipient')+' rempli (eau de pluie)!',player.pos.clone().add(new THREE.Vector3(0,2,0)));
        syncHotbar();break;
      }
    }
  }

  // ── Température & Hypothermie (survie seulement) ──────────
  if(!creative){
  var biome=getBiome(Math.floor(player.pos.x),Math.floor(player.pos.z));

  // Température cible selon environnement
  var targetTemp=7;
  if(biome==='mountain')targetTemp=3;
  if(biome==='beach')targetTemp=9;
  if(biome==='ocean')targetTemp=4;
  if(biome==='forest')targetTemp=6;
  if(biome==='plain')targetTemp=7;

  // Nuit → refroidissement fort et rapide
  if(phase==='night')targetTemp=Math.max(1,targetTemp-4);
  else if(phase==='dusk'||phase==='dawn')targetTemp=Math.max(3,targetTemp-2);

  // Facteurs aggravants
  if(inWater)targetTemp=Math.max(1,targetTemp-3);        // mouillé = très froid
  if(wx.rain)targetTemp=Math.max(1,targetTemp-2);         // pluie refroidit
  if(wx.cold)targetTemp=Math.max(0,targetTemp-5);         // météo froide = danger
  if(wx.fog)targetTemp=Math.max(3,targetTemp-1);

  // Protection : vêtement équipé → bonus de chaleur + protection hypothermie
  var clothingWarmth=0;
  var clothingItems={};clothingItems[ITEM_FUR_COAT]=3;clothingItems[ITEM_LEATHER_VEST]=1;clothingItems[ITEM_WOOL_CLOAK]=2;
  if(EQUIP.chest&&EQUIP.chest.id&&clothingItems[EQUIP.chest.id]){
    clothingWarmth=clothingItems[EQUIP.chest.id];
    targetTemp=Math.min(12,targetTemp+clothingWarmth);
    // Durabilité : s'use lentement quand il fait froid
    if(player.temp<=4&&!updateSurvival._clothingTimer)updateSurvival._clothingTimer=0;
    if(player.temp<=4){
      updateSurvival._clothingTimer=(updateSurvival._clothingTimer||0)+dt;
      if(updateSurvival._clothingTimer>=60){updateSurvival._clothingTimer=0;
        EQUIP.chest.durability=Math.max(0,EQUIP.chest.durability-1);
        if(EQUIP.chest.durability<=0){showPopup('🧥 Vêtement usé!',player.pos.clone().add(new THREE.Vector3(0,2,0)));EQUIP.chest={id:0,qty:0,durability:0};}
        else if(EQUIP.chest.durability<=20)showPopup('🧥 Vêtement abîmé ('+(EQUIP.chest.durability)+')',player.pos.clone().add(new THREE.Vector3(0,2,0)));
      }
    }
  }

  // Protection : feu de camp, torche, grille dans un rayon de 6 blocs
  var px0=Math.floor(player.pos.x),py0=Math.floor(player.pos.y),pz0=Math.floor(player.pos.z);
  var nearFire=false;var fireDist=99;
  for(var tx=-6;tx<=6;tx++)for(var ty=-2;ty<=3;ty++)for(var tz=-6;tz<=6;tz++){
    var b=getBlock(px0+tx,py0+ty,pz0+tz);
    if(b===B_CAMPFIRE||b===B_GRILL){
      var fd=Math.sqrt(tx*tx+ty*ty+tz*tz);
      if(fd<fireDist){fireDist=fd;nearFire=true;}
    } else if(b===B_TORCH&&Math.sqrt(tx*tx+ty*ty+tz*tz)<3){nearFire=true;fireDist=Math.min(fireDist,3);}
  }
  if(nearFire){
    // Plus on est proche, plus ça réchauffe (pluie réduit l'efficacité)
    var heatBonus=Math.round(6*(1-fireDist/7));
    if(wx.rain)heatBonus=Math.max(1,Math.round(heatBonus*0.5));
    targetTemp=Math.min(12,targetTemp+heatBonus);
  }

  // Dérive progressive — plus rapide la nuit et sous la pluie
  _tempTimer+=dt;
  var tempRate=(phase==='night'||wx.cold)?1.5:wx.rain?2.0:3.0; // secondes entre chaque tick
  if(_tempTimer>=tempRate){_tempTimer=0;
    if(player.temp<targetTemp)player.temp=Math.min(player.maxTemp,player.temp+1);
    else if(player.temp>targetTemp)player.temp=Math.max(0,player.temp-1);
    updateBars();
  }

  // ── Effets de l'hypothermie (temp ≤ 4) ───────────────────
  var hypothermia=player.temp<=4;
  var severeHypothermia=player.temp<=2;

  if(hypothermia){
    // Drain endurance passif (plus fort si sévère)
    var staminaDrain=severeHypothermia?0.8:0.3;
    player.stamina=Math.max(0,player.stamina-dt*staminaDrain);

    // Faim augmente plus vite au froid
    _foodTimer+=dt*(severeHypothermia?1.5:0.8);

    // Froid : ralentissement seulement (plus de dégâts de cœurs)
  } else {
    updateSurvival._coldTimer=0;
  }

  // ── Vignette bleue hypothermie (via CSS sur le canvas) ────
  var vignetteEl=document.getElementById('cold-vignette');
  if(vignetteEl){
    if(hypothermia){
      var intensity=severeHypothermia?0.9:0.5;
      vignetteEl.style.opacity=intensity;
      vignetteEl.classList.add('active');
    } else {
      vignetteEl.style.opacity='';
      vignetteEl.classList.remove('active');
    }
  }

  } // fin température/hypothermie survie
  // ── Ralentissement (speed mult appliqué dans movePlayer via player.temp) ─
  // movePlayer lit player.temp pour le facteur de vitesse (voir plus bas)

  if(!creative&&player.food>=player.maxFood&&player.hp<player.maxHp){player.hp=Math.min(player.maxHp,player.hp+dt*0.05);updateBars();}

  if(!player.onGround&&player.vel.y<player.fallVelPeak)player.fallVelPeak=player.vel.y;
  if(player.onGround&&!player.wasOnGround){var impact=-player.fallVelPeak;if(impact>12.25&&!creative&&!(typeof _flyFallProtect!=='undefined'&&_flyFallProtect)){var eb=Math.floor((impact-12.25)/2.5);hurtPlayer((eb+1)*2,'Vous avez chuté de trop haut.');drainStamina(3);showPopup('💥 Chute!',player.pos.clone().add(new THREE.Vector3(0,1,0)));}player.fallVelPeak=0;if(typeof _flyFallProtect!=='undefined')_flyFallProtect=false;}
  player.wasOnGround=player.onGround;

  // Empoisonnement
  // Saignement (morsure loup/sanglier)
  if(player_bleeding>0){
    player_bleeding-=dt;
    if(player_bleeding%4<dt){hurtPlayer(1,'Vous saignez!');updateBars();}
    var hud=document.getElementById('info');if(hud)hud.style.color='#ff4444';
    if(player_bleeding<=0){var hud=document.getElementById('info');if(hud)hud.style.color='#fff';}
    // Le bandage arrête le saignement (géré dans tryUseItem)
  }
  // Empoisonnement (baies/champignons/venin)
  if(player_poisoned>0){
    player_poisoned-=dt;
    if(player_poisoned%5<dt){hurtPlayer(1,'Vous êtes empoisonné!');player.stamina=Math.max(0,player.stamina-1);updateBars();}
    var hud=document.getElementById('info');if(hud)hud.style.color='#88ff44';
  }
  // Maladie (eau sale)
  if(player_sick>0){
    player_sick-=dt;
    // Intensité 1 (légère) : perte HP lente + fatigue
    // Intensité 2 (grave) : perte HP plus rapide + faim augmente
    var sickTick=(player_sick_intensity>=2)?3:6;
    if(player_sick%sickTick<dt){
      hurtPlayer(1,'Vous êtes malade!');
      player.stamina=Math.max(0,player.stamina-1);
      if(player_sick_intensity>=2){_foodTimer+=2;} // faim plus rapide
      updateBars();
    }
    var hud=document.getElementById('info');if(hud)hud.style.color='#88ddff'; // teinte bleue = maladie
    if(player_sick<=0){player_sick_intensity=0;var hud=document.getElementById('info');if(hud)hud.style.color='#fff';}
  }
  if(player_poisoned<=0&&player_sick<=0&&player_bleeding<=0){
    var hud=document.getElementById('info');if(hud)hud.style.color='#fff';
  }
  // Contact avec orties
  var px0=Math.floor(player.pos.x),py0=Math.floor(player.pos.y-0.5),pz0=Math.floor(player.pos.z);
  if(getBlock(px0,py0,pz0)===B_NETTLES||getBlock(px0,py0+1,pz0)===B_NETTLES){
    if(!updateSurvival._nettleTimer)updateSurvival._nettleTimer=0;
    updateSurvival._nettleTimer+=dt;
    if(updateSurvival._nettleTimer>=1.5){updateSurvival._nettleTimer=0;hurtPlayer(1,'Brûlé par des orties!');showPopup('🌿 Aïe! Orties!',player.pos.clone().add(new THREE.Vector3(0,1.5,0)));}
  } else updateSurvival._nettleTimer=0;
  // Orties au contact
  var _npx=Math.floor(player.pos.x),_npy=Math.floor(player.pos.y-0.5),_npz=Math.floor(player.pos.z);
  if(getBlock(_npx,_npy,_npz)===B_NETTLES||getBlock(_npx,_npy+1,_npz)===B_NETTLES){
    if(!updateSurvival._nt)updateSurvival._nt=0;updateSurvival._nt+=dt;
    if(updateSurvival._nt>=1.5){updateSurvival._nt=0;hurtPlayer(1,'Brûlé par des orties!');showPopup('🌿 Aïe! Orties!',player.pos.clone().add(new THREE.Vector3(0,1.5,0)));}
  } else{if(!updateSurvival._nt)updateSurvival._nt=0;else updateSurvival._nt=0;}
  var mining=breaking&&breaking.progress>0;
  var idle=!player._moving&&!isRunning&&!mining;
  if(idle)regenStamina(dt);
  else _staminaRegenTimer=0;
}
document.getElementById('respawn-btn').addEventListener('pointerdown',function(){doRespawn();});
function spawnAtBedOrWorld(){
  if(_spawnPoint&&_spawnPoint.x!==null&&_spawnPoint.z!==null){
    var sx=_spawnPoint.x,sz=_spawnPoint.z;
    genChunk(Math.floor(sx/CHUNK_SIZE),Math.floor(sz/CHUNK_SIZE));
    var bx=_spawnPoint.bx!==undefined?_spawnPoint.bx:Math.floor(sx);
    var by=_spawnPoint.by!==undefined?_spawnPoint.by:Math.floor((_spawnPoint.y||0)-1);
    var bz=_spawnPoint.bz!==undefined?_spawnPoint.bz:Math.floor(sz);
    var bb=getBlock(bx,by,bz);
    if(bb!==B_BED&&bb!==B_TENT){
      _spawnPoint={x:null,y:null,z:null};
      return false;
    }
    var sh=(_spawnPoint.y!==undefined&&_spawnPoint.y!==null)?_spawnPoint.y:(by+1.7);
    player.pos.set(sx,sh,sz);player.vel.set(0,0,0);
    return true;
  }
  return false;
}
function spawnPlayer(){_initPlayerShadow();
  if(spawnAtBedOrWorld())return;
  if(_worldSpawn&&_worldSpawn.x!==null){
    genChunk(Math.floor(_worldSpawn.x/CHUNK_SIZE),Math.floor(_worldSpawn.z/CHUNK_SIZE));
    player.pos.set(_worldSpawn.x,_worldSpawn.y,_worldSpawn.z);player.vel.set(0,0,0);return;
  }
  if(_spawnPoint&&_spawnPoint.x!==null&&_spawnPoint.z!==null){
    var sx=_spawnPoint.x,sz=_spawnPoint.z;
    genChunk(Math.floor(sx/CHUNK_SIZE),Math.floor(sz/CHUNK_SIZE));
    var sh=(_spawnPoint.y!==undefined&&_spawnPoint.y!==null)?_spawnPoint.y:(getH(Math.floor(sx),Math.floor(sz))+2);
    player.pos.set(sx,sh+1.6,sz);player.vel.set(0,0,0);
    _worldSpawn={x:player.pos.x,y:player.pos.y,z:player.pos.z};
    return;
  }
  var sx=0,sz=0;for(var a=0;a<100;a++){var angle=Math.random()*Math.PI*2,r=100+Math.random()*500;sx=Math.floor(Math.cos(angle)*r);sz=Math.floor(Math.sin(angle)*r);genChunk(Math.floor(sx/CHUNK_SIZE),Math.floor(sz/CHUNK_SIZE));var biome=getBiome(sx,sz),h=getH(sx,sz);if((biome==='plain'||biome==='forest')&&h>SEA_LEVEL&&!isLake(sx,sz))break;}player.pos.set(sx,getH(sx,sz)+3,sz);player.vel.set(0,0,0);
  _worldSpawn={x:player.pos.x,y:player.pos.y,z:player.pos.z};
}

// ── Popups ─────────────────────────────────────────────────
var popups=[];
function showPopup(text,worldPos){popups.push({text:text,pos:worldPos.clone(),life:1.2});}
function updatePopups(dt){var old=document.querySelectorAll('.wpopup');for(var i=0;i<old.length;i++)old[i].remove();for(var i=popups.length-1;i>=0;i--){var p=popups[i];p.life-=dt;p.pos.y+=dt*1.2;if(p.life<=0){popups.splice(i,1);continue;}var sp=p.pos.clone().project(camera);if(sp.z>=1)continue;var sx=(sp.x*0.5+0.5)*window.innerWidth,sy=(-sp.y*0.5+0.5)*window.innerHeight,el=document.createElement('div');el.className='wpopup';el.style.cssText='position:fixed;left:'+sx+'px;top:'+sy+'px;color:#fff;font-size:13px;font-weight:bold;text-shadow:1px 1px 2px #000;pointer-events:none;z-index:30;transform:translate(-50%,-50%);opacity:'+Math.min(1,p.life);el.textContent=p.text;document.body.appendChild(el);}}

