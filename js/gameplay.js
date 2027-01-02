function attackAnimalRaycast(){var cp2=Math.cos(player.pitch),sp2=Math.sin(player.pitch),syw=Math.sin(player.yaw),cyw=Math.cos(player.yaw),dir=new THREE.Vector3(-syw*cp2,sp2,-cyw*cp2);for(var i=0;i<animals.length;i++){var a=animals[i];if(a.dead||a.dying)continue;var dx=a.pos.x-camera.position.x,dy=a.pos.y-camera.position.y,dz=a.pos.z-camera.position.z,dist=Math.sqrt(dx*dx+dy*dy+dz*dz);if(dist>4)continue;if((dx*dir.x+dy*dir.y+dz*dir.z)/dist>0.8)return a;}return null;}
function getWeaponDmg(itemId){if(!itemId)return 2;if(itemId===ITEM_CLUB)return 5;if(itemId===ITEM_SPEAR)return 4;if(itemId===ITEM_BOW)return 3;if(itemId===ITEM_AXE_WOOD)return 3;if(itemId===ITEM_AXE_STONE)return 4;if(itemId===ITEM_AXE_IRON)return 5;if(itemId===ITEM_KNIFE_WOOD)return 3;if(itemId===ITEM_KNIFE_IRON)return 5;return 2;}
function tintMeshTree(root,hex,restore){
  function rec(n){
    if(n.material&&n.material.color){
      if(restore){if(n.userData.origColor!==undefined){n.material.color.setHex(n.userData.origColor);delete n.userData.origColor;}}
      else{if(n.userData.origColor===undefined)n.userData.origColor=n.material.color.getHex();n.material.color.setHex(hex);}
    }
    if(n.children)for(var i=0;i<n.children.length;i++)rec(n.children[i]);
  }
  if(root)rec(root);
}
function hitAnimal(a,forceDmg){
  var def=MOB_DEF[a.type],tool=INV[selectedSlot];
  var dmg=(forceDmg!==undefined)?forceDmg:getWeaponDmg(tool?tool.id:0);
  a.hp-=dmg;a.hitFlash=0.12;
  showPopup('-'+dmg,a.pos.clone().add(new THREE.Vector3(0,2,0)));updateHealthBar(a);drainStamina(1);
  if(typeof fbSwing==='function'){
    fbSwing();if(!isMobile)fbShake(0.8);fbVibrate(8);
    if(!isMobile)fbSpawnParticles(a.pos.x,a.pos.y+1.0,a.pos.z,'blood',4,{spread:1.4,up:0.6});
    var kdx=a.pos.x-player.pos.x,kdz=a.pos.z-player.pos.z,kl=Math.sqrt(kdx*kdx+kdz*kdz)||1;
    a.vel.x+=(kdx/kl)*4;a.vel.z+=(kdz/kl)*4;
    if(_ac){_noise(0.08,0.14,{type:'lowpass',freq:420});}
  }
  if(def.hostile){a.aiState='attack';a.alertTimer=0;}
  else if(a.type==='boar'){
    // Sanglier frappé → entre en rage, charge le joueur
    a.panicTimer=8;showPopup('🐗 Rage!',a.pos.clone().add(new THREE.Vector3(0,2,0)));
  } else if(a.type==='snake'){
    // Serpent frappé → fuit brièvement puis attaque encore plus vite
    a.panicTimer=2;a.wanderTimer=0;
  } else{a.panicTimer=4;if(a.type==='wolf'&&!a.tamed)a.panicTimer=0;}
  if(a.hp<=0){
    a.dying=true;a.deathTimer=20;a.vel.set(0,0,0);a.panicTimer=0;
    a.loot=[];
    if(def.drops)def.drops.forEach(function(d){
      var qty=d.qty+(d.bonus&&Math.random()<0.4?1:0);
      a.loot.push({id:d.id,qty:qty});
    });
    var ktool=INV[selectedSlot];
    if(ktool&&(ktool.id===ITEM_KNIFE_WOOD||ktool.id===ITEM_KNIFE_IRON)){
      var extra=ktool.id===ITEM_KNIFE_IRON?2:1;
      if(def.drops){
        var got=false;
        for(var di=0;di<def.drops.length;di++){
          var did=def.drops[di].id;
          if(did===ITEM_FUR||did===ITEM_LEATHER||did===ITEM_FAT||did===ITEM_FEATHER){
            a.loot.push({id:did,qty:extra});got=true;
          }
        }
        if(!got)a.loot.push({id:ITEM_FAT,qty:extra});
      }
      showPopup('🔪 Dépecé +'+extra,a.pos.clone().add(new THREE.Vector3(0,2.3,0)));
    }
    a.deathRotTarget=Math.PI/2;a.deathRot=0;
    if(a.mesh.userData.hbMesh)a.mesh.userData.hbMesh.visible=false;
  }
}
function tryTameAnimal(a){if(!a.tamed&&a.type==='wolf'){var slot=INV[selectedSlot];if(slot.id===ITEM_STEAK&&slot.qty>0){slot.qty--;if(slot.qty<=0)slot.id=0;a.tamed=true;a.hp=a.maxHp;updateHealthBar(a);if(a.mesh.userData.collarMesh)a.mesh.userData.collarMesh.visible=true;showPopup('Loup apprivoisé! ❤️',a.pos.clone().add(new THREE.Vector3(0,2.5,0)));syncHotbar();selectSlot(selectedSlot);return true;}else showPopup('Donnez du steak!',a.pos.clone().add(new THREE.Vector3(0,2,0)));}return false;}

// Loot modal
var activeLoot=null,lootModalOpen=false,lootSelected={};
function openLootModal(a){activeLoot=a;lootModalOpen=true;lootSelected={};document.getElementById('loot-animal-name').textContent=MOB_DEF[a.type].label;a.loot.forEach(function(_,i){lootSelected[i]=true;});buildLootRows(a);document.getElementById('loot-modal').classList.add('open');document.getElementById('loot-float-btn').style.display='none';if(mouseLocked)document.exitPointerLock();}
function closeLootModal(){lootModalOpen=false;document.getElementById('loot-modal').classList.remove('open');if(!isMobile&&gameStarted)document.getElementById('canvas').requestPointerLock();}
function buildLootRows(a){var rows=document.getElementById('loot-rows');rows.innerHTML='';a.loot.forEach(function(d,i){var row=document.createElement('div');row.className='loot-item-row'+(lootSelected[i]?' selected':'');var cv=document.createElement('canvas');drawBlockIconCanvas(cv,d.id);var name=document.createElement('span');name.textContent=BNAMES[d.id]||'?';var qty=document.createElement('span');qty.className='loot-qty';qty.textContent='x'+d.qty;row.appendChild(cv);row.appendChild(name);row.appendChild(qty);row.addEventListener('pointerdown',function(e){e.stopPropagation();lootSelected[i]=!lootSelected[i];row.classList.toggle('selected',lootSelected[i]);});rows.appendChild(row);});}
document.getElementById('loot-btn-take').addEventListener('pointerdown',function(e){e.stopPropagation();if(!activeLoot)return;var remaining=[];activeLoot.loot.forEach(function(d,i){if(lootSelected[i]){var r=giveItem(d.id,d.qty);if(r===false)remaining.push(d);else if(r!==true)remaining.push({id:d.id,qty:r});else showPopup('+'+d.qty+' '+BNAMES[d.id],activeLoot.pos.clone().add(new THREE.Vector3(0,1,0)));}else remaining.push(d);});activeLoot.loot=remaining;if(remaining.length===0)activeLoot.dead=true;syncHotbar();closeLootModal();activeLoot=null;});
document.getElementById('loot-btn-leave').addEventListener('pointerdown',function(e){e.stopPropagation();closeLootModal();activeLoot=null;});
document.getElementById('cook-float-btn').addEventListener('pointerdown',function(e){
  e.stopPropagation();
  if(!this._rawId||!this._cookedId)return;
  var slot=INV[selectedSlot];
  if(!slot||slot.id!==this._rawId||slot.qty<=0){showPopup('Viande crue en main!',player.pos.clone().add(new THREE.Vector3(0,1.5,0)));return;}
  startCooking(this._rawId,this._cookedId,this._firePos);
});

document.getElementById('cook-ready-btn').addEventListener('pointerdown',function(e){
  e.stopPropagation();
  if(!_cookReadyId)return;
  giveItem(_cookReadyId,1);
  syncHotbar();
  showPopup('+1 '+BNAMES[_cookReadyId],player.pos.clone().add(new THREE.Vector3(0,1.5,0)));
  if(typeof fbToast==='function')fbToast('🍖 '+BNAMES[_cookReadyId]);
  if(typeof playSoundUI==='function')playSoundUI('ding');
  if(typeof fbPulse==='function')fbPulse('food-row');
  _cookReadyId=0;
  document.getElementById('cook-ready-btn').style.display='none';
});

document.getElementById('water-float-btn').addEventListener('pointerdown',function(e){
  e.stopPropagation();
  var pos=player.pos.clone().add(new THREE.Vector3(0,1.5,0));
  var wtype=getWaterType(player.pos.x,player.pos.z);
  // Boire directement — eau non traitée, peu de soif, risque maladie
  var gain,sickChance,label;
  if(wtype==='sea'){
    gain=1;sickChance=0.6;
    label='🧂 Eau salée: +1💧';
  } else {
    gain=2;sickChance=0.25;
    label='💧 Eau brute: +2💧';
  }
  player.thirst=Math.min(player.maxThirst,player.thirst+gain);
  updateBars();
  showPopup(label,pos);
  if(Math.random()<sickChance){
    player_sick=Math.max(player_sick,90);
    player_sick_intensity=Math.max(player_sick_intensity,1);
    showPopup('🤢 Tu te sens mal... (antidote)',pos);
  }
  // Audio
  if(typeof _noise==='function'&&_ac)_noise(0.15,0.08,{type:'lowpass',freq:1200},_sfxGain);
});
document.getElementById('loot-float-btn').addEventListener('pointerdown',function(e){e.stopPropagation();if(this._animal&&this._animal.dying&&this._animal.loot&&this._animal.loot.length>0)openLootModal(this._animal);});
(function(){
  var btn=document.getElementById('chest-float-btn'); if(!btn)return;
  var lock=0;
  function go(e){
    e.stopPropagation(); if(e.cancelable)e.preventDefault();
    var n=Date.now(); if(n-lock<450)return; lock=n;
    var c=btn._chest; if(!c)return;
    if(typeof tryInteractBlock==='function') tryInteractBlock(c.x,c.y,c.z);
  }
  btn.addEventListener('pointerdown',go);
  btn.addEventListener('touchend',go,{passive:false});
})();
(function(){
  var btn=document.getElementById('pebble-float-btn'); if(!btn)return;
  var lock=0;
  function go(e){
    e.stopPropagation(); if(e.cancelable)e.preventDefault();
    var n=Date.now(); if(n-lock<450)return; lock=n;
    if(btn._kind==='berry'&&btn._berry){if(typeof harvestBerryBush==='function')harvestBerryBush(btn._berry.x,btn._berry.y,btn._berry.z);btn.style.display='none';return;}
    if(btn._kind==='mush'&&btn._mush){if(typeof pickupMushroomAt==='function')pickupMushroomAt(btn._mush.x,btn._mush.y,btn._mush.z);btn.style.display='none';return;}
    if(btn._kind==='ammo'&&btn._ammo){
      var am=btn._ammo,ix=_spentAmmo.indexOf(am);
      if(ix>=0){
        if(giveItem(am.id,1)===false)return;
        try{scene.remove(am.mesh);}catch(e){}
        _spentAmmo.splice(ix,1);
      }
      btn.style.display='none';return;
    }
    if(typeof pickupPebble==='function') pickupPebble(btn._pebble);
  }
  btn.addEventListener('pointerdown',go);
  btn.addEventListener('touchend',go,{passive:false});
})();
document.getElementById('loot-modal').addEventListener('pointerdown',function(e){if(e.target===this){closeLootModal();activeLoot=null;}});

// ── Breaking ───────────────────────────────────────────────
var BREAK_TIMES={};BREAK_TIMES[Airwreck.id]=7.5;BREAK_TIMES[B_GRASS]=0.75;BREAK_TIMES[B_DIRT]=0.75;BREAK_TIMES[B_STONE]=7.5;BREAK_TIMES[B_SAND]=0.75;BREAK_TIMES[B_WOOD]=3.0;BREAK_TIMES[B_LEAF]=0.3;BREAK_TIMES[B_WATER]=Infinity;BREAK_TIMES[B_SNOW]=0.15;BREAK_TIMES[B_GRAVEL]=0.9;BREAK_TIMES[B_COAL]=7.5;BREAK_TIMES[B_IRON]=7.5;BREAK_TIMES[B_TORCH]=0.1;BREAK_TIMES[B_FENCE]=2.0;BREAK_TIMES[B_DOOR]=2.0;BREAK_TIMES[B_DOOR_TOP]=2.0;BREAK_TIMES[B_STAIRS]=2.0;BREAK_TIMES[B_CAMPFIRE]=1.0;BREAK_TIMES[B_CHEST]=2.0;BREAK_TIMES[B_GRILL]=1.5;BREAK_TIMES[B_TENT]=1.5;BREAK_TIMES[B_BED]=1.2;
BREAK_TIMES[B_BERRY_BUSH]=0.4;BREAK_TIMES[B_BERRY_EMPTY]=0.4;BREAK_TIMES[B_MUSHROOM_BLOCK]=0.3;BREAK_TIMES[B_HERB_BLOCK]=0.2;BREAK_TIMES[B_NETTLES]=0.2;BREAK_TIMES[B_STUMP]=2.5;BREAK_TIMES[B_SAPLING]=0.3;
var TOOL_HACHE=[B_WOOD,B_LEAF,B_FENCE,B_DOOR,B_STAIRS],TOOL_PIOCHE=[B_STONE,B_COAL,B_IRON,B_TORCH];
function getToolMultiplier(itemId,blockType){if(!itemId)return 1.0;var isH=TOOL_HACHE.indexOf(blockType)>=0,isP=TOOL_PIOCHE.indexOf(blockType)>=0;if(itemId===ITEM_AXE_WOOD)return isH?2.0:1.2;if(itemId===ITEM_AXE_STONE)return isH?4.0:1.5;if(itemId===ITEM_AXE_IRON)return isH?8.0:2.0;if(itemId===ITEM_PICK_WOOD)return isP?2.0:1.2;if(itemId===ITEM_PICK_STONE)return isP?4.0:1.5;if(itemId===ITEM_PICK_IRON)return isP?8.0:2.0;if(itemId===ITEM_SPEAR||itemId===ITEM_CLUB||itemId===ITEM_BOW)return 1.3;return 1.0;}
var breaking={active:false,bx:null,by:null,bz:null,progress:0,resetTimer:0,savedBx:null,savedBy:null,savedBz:null};
var crackCanvas=document.createElement('canvas');crackCanvas.width=crackCanvas.height=16;var crackTex=new THREE.CanvasTexture(crackCanvas),crackMat=new THREE.MeshBasicMaterial({map:crackTex,transparent:true,opacity:0.95,depthTest:false}),crackGeo=new THREE.BoxGeometry(1.008,1.008,1.008),crackMesh=new THREE.Mesh(crackGeo,crackMat);crackMesh.visible=false;scene.add(crackMesh);
function drawCrack(progress,bx,by,bz){
  var overlay=document.getElementById('crack-overlay');
  var ctx3=crackCanvas.getContext('2d');
  if(progress<=0||bx===null||bx===undefined){
    if(overlay)overlay.classList.remove('active');
    crackMesh.visible=false;
    if(ctx3)ctx3.clearRect(0,0,16,16);
    if(crackTex){crackTex._glTex=null;crackTex._dirty=true;}
    drawCrack._b=-1;
    return;
  }
  var bucket=Math.floor(progress*8);
  if(ctx3&&bucket!==drawCrack._b){
    drawCrack._b=bucket;
    ctx3.clearRect(0,0,16,16);
    var rng=function(s){var x=Math.sin((s+1)*127.1+bx*3.1+by*7.3+bz*1.7)*43758.5453;return x-Math.floor(x);};
    var lines=Math.floor(progress*10)+1;
    ctx3.strokeStyle='rgba(10,10,10,0.95)';
    ctx3.lineWidth=1.2;
    for(var n=0;n<lines;n++){
      ctx3.beginPath();
      ctx3.moveTo(rng(n)*16,rng(n+4)*16);
      ctx3.lineTo(rng(n+9)*16,rng(n+13)*16);
      ctx3.stroke();
    }
    if(progress>0.25){ctx3.fillStyle='rgba(0,0,0,0.55)';ctx3.fillRect(rng(1)*14,rng(2)*14,3,1);ctx3.fillRect(rng(3)*14,rng(4)*14,1,4);}
    if(progress>0.5){
      ctx3.fillStyle='rgba(255,255,255,0.25)';
      ctx3.fillRect(7,0,1,16);ctx3.fillRect(0,8,16,1);
      ctx3.strokeStyle='rgba(0,0,0,0.9)';ctx3.beginPath();ctx3.moveTo(1,2);ctx3.lineTo(15,14);ctx3.stroke();
    }
    if(progress>0.78){
      ctx3.fillStyle='rgba(0,0,0,0.85)';
      for(var k=0;k<12;k++)ctx3.fillRect(rng(k+30)*16,rng(k+50)*16,2,2);
      ctx3.strokeStyle='rgba(255,255,255,0.35)';
      ctx3.beginPath();ctx3.moveTo(14,1);ctx3.lineTo(2,15);ctx3.stroke();
    }
    if(crackTex)crackTex._dirty=true;
  }
  var punch=0.035;
  var pdx=bx+0.5-player.pos.x,pdz=bz+0.5-player.pos.z,plen=Math.sqrt(pdx*pdx+pdz*pdz)||1;
  crackMesh.position.set(bx+0.5+(pdx/plen)*punch, by+0.5, bz+0.5+(pdz/plen)*punch);
  crackMesh.visible=true;
  if(crackMat)crackMat.depthTest=true;
  if(overlay)overlay.classList.remove('active');
}
function startBreaking(){breaking.active=true;breaking.hitAcc=0.28;breaking._creaked=false;breaking._stage=-1;}
function stopBreaking(){breaking.active=false;if(breaking.progress>0&&breaking.bx!==null){breaking.savedBx=breaking.bx;breaking.savedBy=breaking.by;breaking.savedBz=breaking.bz;breaking.resetTimer=10;}}
function updateBreaking(dt){
  if(!breaking.active&&breaking.resetTimer>0){breaking.resetTimer-=dt;if(breaking.resetTimer<=0){breaking.progress=0;breaking.savedBx=null;crackMesh.visible=false;hlMesh.visible=false;drawCrack(0,null,null,null);breaking._stage=-1;breaking._creaked=false;}}
  if(!breaking.active)return;var h=raycast();if(!h){crackMesh.visible=false;hlMesh.visible=false;return;}
  var bx=h.bx,by=h.by,bz=h.bz,blockType=getBlock(bx,by,bz);if(blockType===B_WATER||!blockType){crackMesh.visible=false;return;}
  if(blockType===B_WOOD&&true){
    var below=getBlock(bx,by-1,bz);
    var isBase=below===B_GRASS||below===B_DIRT||below===B_SAND||below===B_GRAVEL||below===B_STONE||below===B_STUMP;
    if(!isBase){
      crackMesh.visible=false;
      if(!breaking.hintUntil||performance.now()>breaking.hintUntil){
        breaking.hintUntil=performance.now()+1800;
        fbToast('Coupe à la base du tronc');
      }
      return;
    }
  }
  if(bx!==breaking.bx||by!==breaking.by||bz!==breaking.bz){if(bx===breaking.savedBx&&by===breaking.savedBy&&bz===breaking.savedBz)breaking.resetTimer=0;else{breaking.progress=0;breaking._stage=-1;breaking._creaked=false;drawCrack._b=-1;}breaking.bx=bx;breaking.by=by;breaking.bz=bz;}
  var tool=INV[selectedSlot];breaking.progress+=dt*getToolMultiplier(tool?tool.id:0,blockType)/(BREAK_TIMES[blockType]||1.0);
  breaking.hitAcc=(breaking.hitAcc||0)+dt;
  var stage=Math.min(3,Math.floor(breaking.progress*4));
  if(stage!==breaking._stage&&breaking.progress<1){
    breaking._stage=stage;
    if(typeof fbHit==='function')fbHit(blockType,bx,by,bz,breaking.progress);
  } else if(breaking.hitAcc>=0.32&&breaking.progress<1){
    breaking.hitAcc=0;
    if(typeof fbHit==='function')fbHit(blockType,bx,by,bz,breaking.progress);
  }
  if(breaking.progress>=1){breaking.progress=0;breaking.savedBx=null;breaking.resetTimer=0;breaking._stage=-1;breaking._creaked=false;crackMesh.visible=false;drawCrack(0,null,null,null);if(true){var realTime=(BREAK_TIMES[blockType]||1)/getToolMultiplier(tool?tool.id:0,blockType);if(Math.random()<Math.min(1.0,realTime/10.0)){drainStamina(1);}}var a=attackAnimalRaycast();if(a){hitAnimal(a);return;}if(typeof fbBreak==='function')fbBreak(blockType,bx,by,bz);setBlock(bx,by,bz,B_AIR);if(typeof playSoundBreak==='function')playSoundBreak(blockType);}
  else{drawCrack(breaking.progress,bx,by,bz);}
}

// ── Physics ────────────────────────────────────────────────
function isCamoBlock(b){return b===B_BERRY_BUSH||b===B_BERRY_EMPTY||b===B_HERB_BLOCK||b===B_NETTLES;}
var _crouching=false,_crouchToggled=false,_mobileCrouch=false,_crouchY=0;
function playerInBush(){
  var x=Math.floor(player.pos.x),z=Math.floor(player.pos.z);
  var y0=Math.floor(player.pos.y-_crouchY),y1=Math.floor(player.pos.y-0.85-_crouchY);
  return isCamoBlock(getBlock(x,y0,z))||isCamoBlock(getBlock(x,y1,z));
}
function playerCamouflaged(){return playerInBush();}
function hasLineOfSight(ax,ay,az,bx,by,bz){
  var dx=bx-ax,dy=by-ay,dz=bz-az;
  var len=Math.sqrt(dx*dx+dy*dy+dz*dz);
  if(len<0.9)return true;
  var n=Math.max(2,Math.min(16,Math.floor(len*1.3))),inv=1/n;
  for(var i=1;i<n;i++){
    var t=i*inv;
    var b=getBlock(Math.floor(ax+dx*t),Math.floor(ay+dy*t),Math.floor(az+dz*t));
    if(!b||b===B_AIR||b===B_WATER||b===B_LEAF||b===B_SAPLING||b===B_TORCH||b===B_FENCE||b===B_NETTLES)continue;
    if(typeof isCamoBlock==='function'&&isCamoBlock(b))continue;
    return false;
  }
  return true;
}
function detectPlayer(a,dist,dx,dz){
  var def=MOB_DEF[a.type]||{};
  var shy={rabbit:10,deer:11,chicken:8,boar:7,cow:5.5,sheep:5.5,wolf:8,wolfpack:12};
  var base=def.aggro||shy[a.type]||(def.hostile?12:6);
  var night=(typeof phase!=='undefined'&&(phase==='night'||phase==='dusk'));
  if(night&&def.hostile)base*=1.5;
  if(night&&!def.hostile)base*=0.7;
  var inBush=typeof playerInBush==='function'&&playerInBush();
  var crouch=_crouching||_crouchY>0.28;
  var moving=!!player._moving;
  var sprint=_sprintDrainTimer>0;
  var toAng=Math.atan2(dx,dz);
  var dang=Math.abs(Math.atan2(Math.sin(toAng-(a.yaw||0)),Math.cos(toAng-(a.yaw||0))));
  var fov=1;
  if(dang>2.45)fov=0.18;
  else if(dang>1.2)fov=0.5;
  var eyeY=(a.pos.y||0)+0.55;
  var pEye=player.pos.y-(_crouchY||0);
  var los=hasLineOfSight(a.pos.x,eyeY,a.pos.z,player.pos.x,pEye,player.pos.z);
  var range=base*fov;
  if(!los)range*=0.12;
  if(inBush&&crouch){
    range=(los&&dang<1.15)?1.25:0.45;
  } else {
    if(crouch)range*=0.40;
    if(inBush)range*=0.55;
    if(sprint)range*=1.4;
    else if(moving&&!crouch)range*=1.22;
    else if(crouch&&!moving)range*=0.72;
  }
  var see=0;
  if(dist<=1.05)see=2;
  else if(dist<=range*0.5&&los)see=2;
  else if(dist<=range)see=1;
  var hearMul={rabbit:1.45,deer:1.4,chicken:1.2,wolf:1.3,wolfpack:1.25,chasseur:1.2,rodeur:1.1,brute:0.85,cow:0.8,sheep:0.85};
  var hearRange=(_playerNoise||0)*(hearMul[a.type]||1);
  if(!los)hearRange*=0.5;
  if(inBush&&crouch&&_playerNoise<12)hearRange*=0.22;
  if(dist<=hearRange){
    if(see<1)see=1;
    if(dist<=hearRange*0.35&&_playerNoise>=10)see=Math.max(see,2);
  }
  range=Math.max(range,hearRange*0.9);
  return {see:see,range:range,los:los,heard:dist<=hearRange};
}
var _playerNoise=0,_playerNoiseKind='idle';
function emitNoise(radius,kind){
  if(radius>_playerNoise){_playerNoise=radius;_playerNoiseKind=kind||'';}
}
function syncCrouchBtn(){
  var el=document.getElementById('btn-crouch');
  if(el){if(_crouching||(isCreative()&&typeof _flyActive!=='undefined'&&_flyActive&&_mobileCrouch))el.classList.add('on');else el.classList.remove('on');}
}
function updateEquipHud(){var el=document.getElementById('equip-worn');if(!el)return;var on=EQUIP.chest&&EQUIP.chest.id&&EQUIP.chest.durability>0;el.style.display=on?'flex':'none';if(on){var cv=el.querySelector('canvas');if(cv&&el._id!==EQUIP.chest.id){el._id=EQUIP.chest.id;if(typeof drawBlockIconCanvas==='function')drawBlockIconCanvas(cv,EQUIP.chest.id);}}else el._id=0;}
function updateStealthHud(){
  var eye=document.getElementById('stealth-eye');
  var noi=document.getElementById('stealth-noise');
  if(!eye||!noi)return;
  var inBush=typeof playerInBush==='function'&&playerInBush();
  var crouch=_crouching||_crouchY>0.28;
  var vis=(!crouch&&!inBush)?'vis-open':(inBush&&crouch)?'vis-shut':'vis-half';
  if(eye.className.indexOf(vis)<0)eye.className='stealth-ico '+vis;
  var n=_playerNoise||0;
  var ns=n>=12?'noise-3':n>=5?'noise-2':n>=1.2?'noise-1':'noise-0';
  if(noi.className.indexOf(ns)<0)noi.className='stealth-ico '+ns;
}
function playerLookDir(){
  var lx=-Math.sin(player.yaw), lz=-Math.cos(player.yaw);
  if(Math.abs(lx)>=Math.abs(lz)) return lx>=0?3:1;
  return lz>=0?0:2;
}
function yawFromDir(d){
  return [0,-Math.PI/2,Math.PI,Math.PI/2][d&3];
}
function blockDirAt(x,y,z){
  var k=x+','+y+','+z;
  if(_blockDir[k]!==undefined)return _blockDir[k];
  if(_buildDir[k]!==undefined)return _buildDir[k];
  var rk=_buildRoot[k];
  if(rk&&_buildDir[rk]!==undefined)return _buildDir[rk];
  return 0;
}
var _blockDir={};
var _buildDir={};
var _buildRoot={};
var _buildCells={};
var _buildWin={};
var _clearingBuild=false;
function isBuildBlock(b){return b===B_WALL||b===B_FLOOR||b===B_ROOF||b===B_WALL_NARROW||b===B_STAIRS;}
function _buildIs(x,y,z,b){
  var k=x+','+y+','+z, m=_modifiedBlocks[k];
  if(m===b)return true;
  if(m===0||m===B_AIR)return false;
  if(m!==undefined&&m!==b)return false;
  return getBlock(x,y,z)===b;
}
function _buildFree(x,y,z,b){
  if(_buildRoot[x+','+y+','+z])return false;
  return _buildIs(x,y,z,b);
}
function _stampBuild(cells,dir,win){
  if(!cells||!cells.length)return;
  var root=cells[0].x+','+cells[0].y+','+cells[0].z;
  _buildCells[root]=cells;
  if(win)_buildWin[root]=1;
  for(var i=0;i<cells.length;i++){
    var k=cells[i].x+','+cells[i].y+','+cells[i].z;
    _buildRoot[k]=root;_buildDir[k]=dir;
  }
}
function inferPieceAt(x,y,z,b){
  var k=x+','+y+','+z;
  if(_buildRoot[k]||!b)return;
  if(b===B_WALL){
    if(_buildFree(x+1,y,z,b)&&_buildFree(x,y+1,z,b)&&_buildFree(x+1,y+1,z,b)){
      _stampBuild([{x:x,y:y,z:z},{x:x+1,y:y,z:z},{x:x,y:y+1,z:z},{x:x+1,y:y+1,z:z}],0);
      return;
    }
    if(_buildFree(x,y,z+1,b)&&_buildFree(x,y+1,z,b)&&_buildFree(x,y+1,z+1,b)){
      _stampBuild([{x:x,y:y,z:z},{x:x,y:y,z:z+1},{x:x,y:y+1,z:z},{x:x,y:y+1,z:z+1}],1);
      return;
    }
    if(_buildFree(x,y+1,z,b)){_stampBuild([{x:x,y:y,z:z},{x:x,y:y+1,z:z}],0);return;}
    _stampBuild([{x:x,y:y,z:z}],0);return;
  }
  if(b===B_WALL_NARROW){
    var cells=[{x:x,y:y,z:z}];
    if(_buildFree(x,y+1,z,b))cells.push({x:x,y:y+1,z:z});
    var dir=0;
    if(_buildIs(x,y,z-1,B_WALL)||_buildIs(x,y,z+1,B_WALL))dir=1;
    if(_buildIs(x-1,y,z,B_WALL)||_buildIs(x+1,y,z,B_WALL))dir=0;
    _stampBuild(cells,dir);return;
  }
  if(b===B_FLOOR||b===B_ROOF){
    if(_buildFree(x+1,y,z,b)&&_buildFree(x,y,z+1,b)&&_buildFree(x+1,y,z+1,b)){
      _stampBuild([{x:x,y:y,z:z},{x:x+1,y:y,z:z},{x:x,y:y,z:z+1},{x:x+1,y:y,z:z+1}],0);return;
    }
    if(_buildFree(x+1,y,z,b)){_stampBuild([{x:x,y:y,z:z},{x:x+1,y:y,z:z}],0);return;}
    if(_buildFree(x,y,z+1,b)){_stampBuild([{x:x,y:y,z:z},{x:x,y:y,z:z+1}],1);return;}
    _stampBuild([{x:x,y:y,z:z}],0);return;
  }
  if(b===B_STAIRS){
    for(var d=0;d<4;d++){
      var cs=stairCells(x,y,z,d),ok=true,j;
      for(j=1;j<cs.length;j++)if(!_buildFree(cs[j].x,cs[j].y,cs[j].z,b)){ok=false;break;}
      if(ok){_stampBuild(cs,d);return;}
    }
    _stampBuild([{x:x,y:y,z:z}],0);
  }
}
function inferMissingBuildMeta(){
  var keys=[],k,p,b;
  for(k in _modifiedBlocks){
    b=_modifiedBlocks[k];
    if(!isBuildBlock(b))continue;
    if(_buildRoot[k])continue;
    p=k.split(',');
    keys.push({x:+p[0],y:+p[1],z:+p[2],b:b});
  }
  keys.sort(function(a,c){return a.y-c.y||a.x-c.x||a.z-c.z;});
  for(var i=0;i<keys.length;i++){
    if(!_buildRoot[keys[i].x+','+keys[i].y+','+keys[i].z])inferPieceAt(keys[i].x,keys[i].y,keys[i].z,keys[i].b);
  }
}
function rebuildBuildCellsFromRoot(){
  _buildCells={};
  for(var k in _buildRoot){
    var r=_buildRoot[k];
    if(!_buildCells[r])_buildCells[r]=[];
    var p=k.split(',');
    _buildCells[r].push({x:+p[0],y:+p[1],z:+p[2]});
  }
}
function ensureBuildMeta(wx,wy,wz,b){
  if(!isBuildBlock(b))return;
  if(_buildRoot[wx+','+wy+','+wz])return;
  inferPieceAt(wx,wy,wz,b);
}
var _pendingBuild=null;
var wallChoiceOpen=false;
var _doorState={};


function openWallChoice(){
  wallChoiceOpen=true;
  var el=document.getElementById('wall-choice');
  if(el)el.classList.add('open');
}
function closeWallChoice(){
  wallChoiceOpen=false;_pendingBuild=null;
  var el=document.getElementById('wall-choice');
  if(el)el.classList.remove('open');
}

function isWallB(b){return b===B_WALL||b===B_WALL_NARROW;}
function isFloorB(b){return b===B_FLOOR;}
function isRoofB(b){return b===B_ROOF;}
function snapWallY(px,py,pz){
  if(isFloorB(getBlock(px,py-1,pz)))return py-1;
  if(isFloorB(getBlock(px+1,py-1,pz))||isFloorB(getBlock(px-1,py-1,pz))||isFloorB(getBlock(px,py-1,pz+1))||isFloorB(getBlock(px,py-1,pz-1)))return py-1;
  return py;
}
function wallDirNear(px,py,pz){
  var n=[[1,0],[-1,0],[0,1],[0,-1]],i,a;
  for(i=0;i<4;i++){
    a=typeof wallAlongXAt==='function'?null:null;
    if(!isWallB(getBlock(px+n[i][0],py,pz+n[i][1]))&&!isWallB(getBlock(px+n[i][0],py-1,pz+n[i][1])))continue;
    var k=(px+n[i][0])+','+py+','+(pz+n[i][1]);
    var d=_buildDir[_buildRoot[k]||k];
    if(d===undefined)d=_buildDir[k];
    if(d!==undefined)return d;
    if(n[i][0]!==0)return 0;
    return 1;
  }
  return -1;
}
function wallCellsOverlap(cells){
  var i,c,occ,n=0;
  for(i=0;i<cells.length;i++){
    c=cells[i];occ=getBlock(c.x,c.y,c.z);
    if(occ&&occ!==B_AIR&&occ!==B_WATER&&!isFloorB(occ))n++;
  }
  return n;
}
function alignWallCells(px,py,pz,dir){
  py=snapWallY(px,py,pz);
  var alongX=dir===0||dir===2;
  var cells=buildPieceCells(px,py,pz,dir,'wall');
  if(wallCellsOverlap(cells)===0)return cells;
  var deltas=[1,-1,2,-2],d,i,sh,cs,c;
  for(d=0;d<deltas.length;d++){
    sh=deltas[d];cs=[];
    for(i=0;i<cells.length;i++){
      c=cells[i];
      cs.push(alongX?{x:c.x+sh,y:c.y,z:c.z}:{x:c.x,y:c.y,z:c.z+sh});
    }
    if(wallCellsOverlap(cs)===0)return cs;
  }
  return cells;
}
function wallPieceBox(bk,wwx,wy,wwz,alongX){
  var pcs=_buildCells[bk]||_buildCells[_buildRoot[bk]||bk], minx=wwx,maxx=wwx,minz=wwz,maxz=wwz,i;
  if(pcs&&pcs.length){
    minx=pcs[0].x;maxx=pcs[0].x;minz=pcs[0].z;maxz=pcs[0].z;
    for(i=1;i<pcs.length;i++){
      if(pcs[i].x<minx)minx=pcs[i].x;if(pcs[i].x>maxx)maxx=pcs[i].x;
      if(pcs[i].z<minz)minz=pcs[i].z;if(pcs[i].z>maxz)maxz=pcs[i].z;
    }
  } else {
    if(alongX)maxx=wwx+1; else maxz=wwz+1;
  }
  var spanX=maxx-minx+1, spanZ=maxz-minz+1;
  var span=alongX?spanX:spanZ;
  var extL=0,extR=0;
  if(alongX){
    if(isWallB(getBlock(minx-1,wy,minz))||isWallB(getBlock(minx-1,wy+1,minz)))extL=0.12;
    if(isWallB(getBlock(maxx+1,wy,minz))||isWallB(getBlock(maxx+1,wy+1,minz)))extR=0.12;
  } else {
    if(isWallB(getBlock(minx,wy,minz-1))||isWallB(getBlock(minx,wy+1,minz-1)))extL=0.12;
    if(isWallB(getBlock(minx,wy,maxz+1))||isWallB(getBlock(minx,wy+1,maxz+1)))extR=0.12;
  }
  return {minx:minx,maxx:maxx,minz:minz,maxz:maxz,span:span,spanX:spanX,spanZ:spanZ,extL:extL,extR:extR};
}
function wallCellOK(c){
  var occ=getBlock(c.x,c.y,c.z);
  if(!occ||occ===B_AIR)return true;
  if(isFloorB(occ))return true;
  return false;
}
function wallSitY(wx,wy,wz){
  if(isFloorB(getBlock(wx,wy-1,wz))||isFloorB(getBlock(wx+1,wy-1,wz))||isFloorB(getBlock(wx-1,wy-1,wz))||isFloorB(getBlock(wx,wy-1,wz+1))||isFloorB(getBlock(wx,wy-1,wz-1)))return wy-1;
  return wy;
}
function nearHas(x,y,z,test,y0,y1){
  for(var yy=y0;yy<=y1;yy++)for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){
    if(test(getBlock(x+dx,y+yy,z+dz)))return true;
  }
  return false;
}
function wallTopY(x,y,z){
  if(!isWallB(getBlock(x,y,z))){
    if(isWallB(getBlock(x,y-1,z)))y=y-1;
    else return -1;
  }
  while(isWallB(getBlock(x,y+1,z)))y++;
  return y;
}
function adjFloorY(px,py,pz){
  for(var dy=-1;dy<=1;dy++){
    var y=py+dy;
    if(isFloorB(getBlock(px,y,pz)))return y;
    for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){
      if(!dx&&!dz)continue;
      if(isFloorB(getBlock(px+dx,y,pz+dz)))return y;
    }
  }
  return -1;
}
function snapFloorY(px,py,pz){
  var fy=adjFloorY(px,py,pz);
  if(fy>=0)return fy;
  var t=wallTopY(px,py,pz);
  if(t<0)t=wallTopY(px,py-1,pz);
  if(t<0){
    var d=[[1,0],[-1,0],[0,1],[0,-1]],i,t2;
    for(i=0;i<4;i++){
      t2=wallTopY(px+d[i][0],py,pz+d[i][1]);
      if(t2>t)t=t2;
      t2=wallTopY(px+d[i][0],py-1,pz+d[i][1]);
      if(t2>t)t=t2;
    }
  }
  if(t>=0)return t+1;
  return py;
}
function floorCellFree(x,y,z){
  var occ=getBlock(x,y,z);
  if(occ&&occ!==B_AIR&&occ!==B_WATER)return false;
  if(isRoofB(getBlock(x,y-1,z)))return false;
  return true;
}
function floorHasSupport(x,y,z){
  var below=getBlock(x,y-1,z);
  if(isWallB(below)||isWallB(getBlock(x,y-2,z)))return true;
  if(below===B_STAIRS||isFloorB(below))return true;
  if(below&&below!==B_AIR&&below!==B_WATER&&below!==B_LEAF)return true;
  if(nearHas(x,y,z,isFloorB,0,0))return true;
  if(nearHas(x,y-1,z,isWallB,0,0)||nearHas(x,y,z,isWallB,0,0))return true;
  return false;
}
function validateBuild(blockId,cells){
  var i,c,below,walls=0,terrain=0,floorOk=0,w=0,f=0,r=0,botY=cells[0].y,sup=0;
  if(blockId===B_FLOOR){
    if(!cells.length)return {ok:false,msg:'Pas assez de place !'};
    for(i=0;i<cells.length;i++){
      c=cells[i];
      if(floorHasSupport(c.x,c.y,c.z))floorOk++;
    }
    if(floorOk>=1)return {ok:true};
    return {ok:false,msg:'Plancher : sur le sol, sur des murs, ou collé à un autre plancher'};
  }
  if(blockId===B_WALL||blockId===B_WALL_NARROW){
    for(i=0;i<cells.length;i++)if(cells[i].y<botY)botY=cells[i].y;
    for(i=0;i<cells.length;i++){
      c=cells[i];if(c.y!==botY)continue;
      below=getBlock(c.x,c.y-1,c.z);
      if(isFloorB(below)||isWallB(below)||below===B_STAIRS)sup++;
      else if(below&&below!==B_AIR&&below!==B_WATER&&below!==B_LEAF)sup++;
    }
    if(sup<1)return {ok:false,msg:'Mur : pose sur le sol, un plancher ou un autre mur'};
    return {ok:true};
  }
  if(blockId===B_ROOF){
    for(i=0;i<cells.length;i++){
      c=cells[i];
      if(isRoofB(getBlock(c.x,c.y-1,c.z)))r++;
      if(isWallB(getBlock(c.x,c.y-1,c.z))||nearHas(c.x,c.y-1,c.z,isWallB,0,0))w++;
      if(isFloorB(getBlock(c.x,c.y-1,c.z))||isFloorB(getBlock(c.x,c.y-2,c.z))||nearHas(c.x,c.y-2,c.z,isFloorB,0,1))f++;
    }
    if(r)return {ok:false,msg:'Déjà un toit'};
    if(!f)return {ok:false,msg:'Il faut un plancher pour poser un toit'};
    if(!w)return {ok:false,msg:'Il faut des murs pour poser un toit'};
    return {ok:true};
  }
  return {ok:true};
}
function finishBuildPiece(px,py,pz,blockId,withWin){
  if(blockId===B_FLOOR)py=snapFloorY(px,py,pz);
  if(blockId===B_WALL||blockId===B_WALL_NARROW)py=snapWallY(px,py,pz);
  var ddir=playerLookDir();
  if(blockId===B_WALL){
    var nd=wallDirNear(px,py,pz);
    if(nd>=0)ddir=nd;
  }
  var kind=blockId===B_WALL?'wall':(blockId===B_WALL_NARROW?'wall1':(blockId===B_FLOOR?'floor':'roof'));
  var cells=(blockId===B_WALL)?alignWallCells(px,py,pz,ddir):buildPieceCells(px,py,pz,ddir,kind);
  if(blockId===B_WALL&&wallCellsOverlap(cells)>0){showPopup('Place le mur collé à côté !',player.pos.clone().add(new THREE.Vector3(0,1.2,0)));return false;}
  var placed=[];
  for(var ci=0;ci<cells.length;ci++){
    var c=cells[ci],occ=getBlock(c.x,c.y,c.z);
    if(c.y<0||c.y>=CHUNK_HEIGHT)continue;
    if(blockId===B_WALL||blockId===B_WALL_NARROW){
      if(!wallCellOK(c))continue;
      if(isFloorB(occ))continue;
      placed.push(c);
    } else if(blockId===B_FLOOR){
      if(!floorCellFree(c.x,c.y,c.z))continue;
      placed.push(c);
    } else if(blockId===B_STAIRS){
      if(isFloorB(occ))continue;
      if(occ&&occ!==B_AIR&&occ!==B_WATER){showPopup('Pas assez de place !',player.pos.clone().add(new THREE.Vector3(0,1.2,0)));return false;}
      placed.push(c);
    } else {
      if(occ&&occ!==B_AIR&&occ!==B_WATER){showPopup('Pas assez de place !',player.pos.clone().add(new THREE.Vector3(0,1.2,0)));return false;}
      placed.push(c);
    }
  }
  if(!placed.length){showPopup('Pas assez de place !',player.pos.clone().add(new THREE.Vector3(0,1.2,0)));return false;}
  var valb=validateBuild(blockId,placed);
  if(!valb.ok){showPopup(valb.msg,player.pos.clone().add(new THREE.Vector3(0,1.2,0)));return false;}
  var root=placed[0].x+','+placed[0].y+','+placed[0].z;
  _buildCells[root]=placed;
  if(withWin)_buildWin[root]=1;
  for(var ci=0;ci<placed.length;ci++){
    var c=placed[ci],k=c.x+','+c.y+','+c.z;
    setBlock(c.x,c.y,c.z,blockId);
    _buildDir[k]=ddir;_buildRoot[k]=root;
  }
  var fcx=Math.floor(px/CHUNK_SIZE),fcz=Math.floor(pz/CHUNK_SIZE);
  rebuildC(fcx-1,fcz);rebuildC(fcx+1,fcz);rebuildC(fcx,fcz-1);rebuildC(fcx,fcz+1);
  if(typeof fbPlace==='function')fbPlace(px,py,pz,blockId);
  return true;
}
function confirmWall(withWin){
  var p=_pendingBuild;closeWallChoice();
  if(!p)return;
  var it=INV[p.slot];
  if(!it||it.id!==ITEM_WALL){showPopup('Plus de mur',player.pos.clone().add(new THREE.Vector3(0,1.2,0)));return;}
  if(!finishBuildPiece(p.px,p.py,p.pz,B_WALL,withWin))return;
  it.qty--;if(it.qty<=0){it.id=0;it.qty=0;}syncHotbar();if(true)drainStamina(0.5);
}
function buildPieceCells(px,py,pz,dir,kind){
  var sx=player.pos.x<px+0.5?0:-1,sz=player.pos.z<pz+0.5?0:-1;
  var ox=px+sx,oz=pz+sz,oy=py;
  if(kind==='wall'){
    if(dir===0||dir===2) return [{x:ox,y:oy,z:pz},{x:ox+1,y:oy,z:pz},{x:ox,y:oy+1,z:pz},{x:ox+1,y:oy+1,z:pz}];
    return [{x:px,y:oy,z:oz},{x:px,y:oy,z:oz+1},{x:px,y:oy+1,z:oz},{x:px,y:oy+1,z:oz+1}];
  }
  if(kind==='wall1') return [{x:px,y:oy,z:pz},{x:px,y:oy+1,z:pz}];
  return [{x:ox,y:oy,z:oz},{x:ox+1,y:oy,z:oz},{x:ox,y:oy,z:oz+1},{x:ox+1,y:oy,z:oz+1}];
}
function stairFwd(dir){
  if(dir===0)return {x:0,z:1};if(dir===1)return {x:-1,z:0};if(dir===2)return {x:0,z:-1};return {x:1,z:0};
}
function stairCells(px,py,pz,dir){
  var f=stairFwd(dir);
  return [{x:px,y:py,z:pz},{x:px+f.x,y:py,z:pz+f.z},{x:px+f.x,y:py+1,z:pz+f.z}];
}
function finishStairs(px,py,pz){
  var dir=playerLookDir();
  var cells=stairCells(px,py,pz,dir);
  for(var i=0;i<cells.length;i++){
    var c=cells[i],occ=getBlock(c.x,c.y,c.z);
    if(c.y<0||c.y>=CHUNK_HEIGHT||(occ&&occ!==B_AIR)){
      showPopup('Pas assez de place pour l\'escalier',player.pos.clone().add(new THREE.Vector3(0,1.2,0)));return false;
    }
  }
  var root=cells[0].x+','+cells[0].y+','+cells[0].z;
  _buildCells[root]=cells;
  for(var i=0;i<cells.length;i++){
    var c=cells[i],k=c.x+','+c.y+','+c.z;
    setBlock(c.x,c.y,c.z,B_STAIRS);
    _buildDir[k]=dir;_buildRoot[k]=root;
  }
  var fcx=Math.floor(px/CHUNK_SIZE),fcz=Math.floor(pz/CHUNK_SIZE);
  rebuildC(fcx-1,fcz);rebuildC(fcx+1,fcz);rebuildC(fcx,fcz-1);rebuildC(fcx,fcz+1);
  return true;
}
function doorKey(x,y,z){return x+','+y+','+z;}
function isDoorOpen(x,y,z){
  if(getBlock(x,y,z)===B_DOOR_TOP)y--;
  var st=_doorState[doorKey(x,y,z)];
  return !!(st&&st.open);
}
function fenceConnects(b){
  if(b===B_FENCE||b===B_DOOR||b===B_DOOR_TOP)return true;
  if(!b||b===B_AIR||b===B_WATER||b===B_TORCH)return false;
  if(b===B_LEAF||b===B_BERRY_BUSH||b===B_BERRY_EMPTY||b===B_HERB_BLOCK||b===B_NETTLES||b===B_SAPLING||b===B_MUSHROOM_BLOCK)return false;
  return true;
}
function stairOriginAt(fx,fy,fz){
  var k=fx+','+fy+','+fz, rk=_buildRoot[k], dir, cells, p;
  if(rk){
    dir=_buildDir[rk]||_buildDir[k]||0;
    cells=_buildCells[rk];
    if(cells&&cells.length)return {x:cells[0].x,y:cells[0].y,z:cells[0].z,dir:dir};
    p=rk.split(',');
    return {x:+p[0],y:+p[1],z:+p[2],dir:dir};
  }
  var d,f;
  for(d=0;d<4;d++){
    f=stairFwd(d);
    if(getBlock(fx+f.x,fy,fz+f.z)===B_STAIRS&&getBlock(fx+f.x,fy+1,fz+f.z)===B_STAIRS)return {x:fx,y:fy,z:fz,dir:d};
    if(getBlock(fx-f.x,fy,fz-f.z)===B_STAIRS&&getBlock(fx,fy+1,fz)===B_STAIRS)return {x:fx-f.x,y:fy,z:fz-f.z,dir:d};
    if(getBlock(fx,fy-1,fz)===B_STAIRS&&getBlock(fx-f.x,fy-1,fz-f.z)===B_STAIRS)return {x:fx-f.x,y:fy-1,z:fz-f.z,dir:d};
  }
  return {x:fx,y:fy,z:fz,dir:_buildDir[k]||0};
}
function stairAlongSide(x,z,o){
  var dir=o.dir, along, side;
  if(dir===0){along=z-o.z;side=x-o.x;}
  else if(dir===1){along=(o.x+1)-x;side=z-o.z;}
  else if(dir===2){along=(o.z+1)-z;side=x-o.x;}
  else {along=x-o.x;side=z-o.z;}
  return {along:along,side:side};
}
function stairSurfY(x,z,o){
  var ls=stairAlongSide(x,z,o);
  if(ls.side<0.08||ls.side>0.92)return null;
  if(ls.along<-0.05||ls.along>2.08)return null;
  return o.y+Math.max(0,Math.min(2,ls.along))*1.08;
}
function stairTreadY(o,along,side){
  if(side<0.02||side>0.98)return null;
  if(along<-0.12||along>2.2)return null;
  var steps=Math.min(4,Math.max(0,Math.floor(along*2+0.001)));
  var h=o.y+steps*0.5;
  if(along>=1.9)h=o.y+2.16;
  return h;
}
function stairStepY(x,z,hintY){
  var best=null,dy,yy,b,o,ls,h;
  for(dy=-1;dy<=3;dy++){
    yy=Math.floor(hintY)+dy;
    b=getBlock(Math.floor(x),yy,Math.floor(z));
    if(b!==B_STAIRS)continue;
    o=stairOriginAt(Math.floor(x),yy,Math.floor(z));
    ls=stairAlongSide(x,z,o);
    h=stairTreadY(o,ls.along,ls.side);
    if(h===null)continue;
    if(best===null||h>best)best=h;
  }
  return best;
}
function walkUpSurface(x,z,feetY){
  var h=stairStepY(x,z,feetY);
  if(h!==null&&h>=feetY-0.12&&h<=feetY+0.55)return h;
  var best=null,dy,yy,b;
  for(dy=-1;dy<=2;dy++){
    yy=Math.floor(feetY)+dy;
    b=getBlock(Math.floor(x),yy,Math.floor(z));
    if(b===B_FLOOR){
      h=yy+0.16;
      if(h>=feetY-0.08&&h<=feetY+0.55){if(best===null||h>best)best=h;}
    }
  }
  return best;
}
function isSolid(x,y,z){
  var fx=Math.floor(x),fy=Math.floor(y),fz=Math.floor(z);
  var b=getBlock(fx,fy,fz);
  if(b===B_DOOR||b===B_DOOR_TOP)return !isDoorOpen(fx,fy,fz);
  if(b===B_FLOOR)return (y-fy)<0.18;
  if(b===B_STAIRS){
    var o=stairOriginAt(fx,fy,fz);
    var ls=stairAlongSide(x,z,o);
    if(ls.side<0.02||ls.side>0.98)return true;
    if(ls.along<-0.08)return true;
    var surf=stairTreadY(o,ls.along,ls.side);
    if(surf===null)return true;
    return y<surf;
  }
  return b&&b!==B_WATER&&b!==B_LEAF&&b!==B_AIR&&b!==B_BERRY_BUSH&&b!==B_BERRY_EMPTY&&b!==B_HERB_BLOCK&&b!==B_SAPLING&&b!==B_NETTLES&&b!==B_MUSHROOM_BLOCK&&b!==B_TORCH;
}
function isInWater(x,y,z){return getBlock(Math.floor(x),Math.floor(y),Math.floor(z))===B_WATER;}

function waterTopY(x,z){
  var ix=Math.floor(x),iz=Math.floor(z);
  if(archipelago&&Atlas.at(ix,iz).wood&&getBlock(ix,20,iz)===B_WOOD)return null;
  var y0=Math.min(CHUNK_HEIGHT-2,archipelago?Math.max(32,Atlas.at(ix,iz).fall):SEA_LEVEL+12);
  for(var y=y0;y>=1;y--){
    if(getBlock(ix,y,iz)===B_WATER&&getBlock(ix,y+1,iz)!==B_WATER)return y+0.875;
  }
  return null;
}
var _rafts=[];
var _mountedRaft=null;
function makeRaftMesh(){
  var g=new THREE.Group();
  var mat=new THREE.MeshBasicMaterial({map:(TEX[B_WOOD]&&TEX[B_WOOD].side)||null,color:TEX[B_WOOD]?0xffffff:0x7A5C2A});
  function plank(w,h,d,x,y,z){
    var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);g.add(m);return m;
  }
  plank(2.3,0.16,1.5,0,0,0);
  plank(0.16,0.32,1.4,-1.1,0.12,0);
  plank(0.16,0.32,1.4, 1.1,0.12,0);
  plank(2.1,0.08,0.18,0,0.12,-0.7);
  plank(2.1,0.08,0.18,0,0.12, 0.7);
  return g;
}
function tryPlaceRaft(){
  var fx=-Math.sin(player.yaw)*2.2,fz=-Math.cos(player.yaw)*2.2;
  var wx=player.pos.x+fx,wz=player.pos.z+fz;
  var wy=waterTopY(wx,wz);
  if(wy==null){wx=player.pos.x;wz=player.pos.z;wy=waterTopY(wx,wz);}
  if(wy==null){showPopup("Il faut de l'eau pour le radeau!",player.pos.clone().add(new THREE.Vector3(0,1.2,0)));return false;}
  var mesh=makeRaftMesh();
  mesh.position.set(wx,wy,wz);mesh.rotation.y=player.yaw;scene.add(mesh);
  var r={mesh:mesh,pos:new THREE.Vector3(wx,wy,wz)};
  _rafts.push(r);_mountedRaft=r;
  if(typeof refreshPlaceBtn==='function')refreshPlaceBtn();
  showPopup('Radeau ! Joystick pour ramer, bouton ⛵ pour descendre',player.pos.clone().add(new THREE.Vector3(0,1.4,0)));
  if(typeof fbToast==='function')fbToast('Radeau');
  return true;
}
function nearestRaft(maxD){
  var best=null,bd=maxD||2.6;
  for(var i=0;i<_rafts.length;i++){
    var dx=_rafts[i].pos.x-player.pos.x,dz=_rafts[i].pos.z-player.pos.z;
    var d=Math.sqrt(dx*dx+dz*dz);
    if(d<bd){bd=d;best=_rafts[i];}
  }
  return best;
}
function dismountRaft(){
  if(!_mountedRaft)return;
  var r=_mountedRaft;
  _mountedRaft=null;
  var ox=Math.sin(player.yaw)*1.5,oz=Math.cos(player.yaw)*1.5;
  player.pos.x=r.pos.x+ox;player.pos.z=r.pos.z+oz;player.pos.y=r.pos.y+1.35;
  player.vel.set(0,0,0);
  showPopup('Tu descends du radeau',player.pos.clone().add(new THREE.Vector3(0,1,0)));
  if(typeof refreshPlaceBtn==='function')refreshPlaceBtn();
}
function tryRaftInteract(){
  if(_mountedRaft){dismountRaft();return true;}
  var r=nearestRaft(2.8);
  if(!r)return false;
  _mountedRaft=r;
  if(typeof refreshPlaceBtn==='function')refreshPlaceBtn();
  showPopup('A bord du radeau',player.pos.clone().add(new THREE.Vector3(0,1.2,0)));
  return true;
}
function punchRaft(){
  if(_mountedRaft)return false;
  var r=nearestRaft(3.0);if(!r)return false;
  var dx=r.pos.x-player.pos.x,dz=r.pos.z-player.pos.z,dist=Math.sqrt(dx*dx+dz*dz)||1;
  var sy=Math.sin(player.yaw),cy=Math.cos(player.yaw);
  if((dx*(-sy)+dz*(-cy))/dist<0.35)return false;
  scene.remove(r.mesh);
  for(var i=0;i<_rafts.length;i++)if(_rafts[i]===r){_rafts.splice(i,1);break;}
  giveItem(ITEM_BOAT,1);syncHotbar();
  showPopup('Radeau recupere',player.pos.clone().add(new THREE.Vector3(0,1.2,0)));
  return true;
}
function performUseAction(){
  if(_mountedRaft){dismountRaft();return true;}
  var slot=INV[selectedSlot],id=slot&&slot.id;
  if(id===ITEM_SLING||id===ITEM_BOW||id===ITEM_PEBBLE)return false;
  if(id&&tryUseItem())return true;
  if(typeof tryRaftInteract==='function'&&tryRaftInteract())return true;
  var a=attackAnimalRaycast();
  if(a&&a.type==='wolf'&&!a.tamed){tryTameAnimal(a);return true;}
  tryFillCanteen();
  var h=raycast();
  if(h){
    if(h.bx!==null&&tryInteractBlock(h.bx,h.by,h.bz))return true;
    if(h.px!==null){doPlace(h.px,h.py,h.pz);return true;}
  }
  return false;
}
function performBreakAction(){
  if(typeof punchRaft==='function'&&punchRaft())return true;
  var a=attackAnimalRaycast();
  if(a){hitAnimal(a);return true;}
  startBreaking();
  return false;
}
// The displayed action follows the priority of the use handler.
const fieldActions=new Map();
function registerAction(symbol,title,...ids){
  for(const id of ids)fieldActions.set(id,[symbol,title]);
}
registerAction('bow','Tirer',ITEM_BOW);
registerAction('sling','Lancer',ITEM_SLING,ITEM_PEBBLE);
registerAction('food','Manger',ITEM_STEAK,ITEM_COOKED_MEAT,ITEM_BERRY,ITEM_BERRY_TOXIC,ITEM_MUSHROOM,ITEM_MUSHROOM_TOXIC,ITEM_FAT,ITEM_COOKED_RABBIT,ITEM_COOKED_VENISON,ITEM_COOKED_CHICKEN,ITEM_COOKED_FISH);
registerAction('water','Boire',ITEM_WATER_RAIN,ITEM_WATER_FILTERED,ITEM_WATER_LAKE,ITEM_WATER_SEA,ITEM_CANTEEN_WATER,ITEM_BOWL_WATER);
registerAction('filter','Filtrer',ITEM_WATER_FILTER);
registerAction('heal','Se soigner',ITEM_HERB,ITEM_BANDAGE,ITEM_ANTIDOTE);
registerAction('boat','Poser le radeau',ITEM_BOAT);
registerAction('sprout','Fertiliser',ITEM_BONE);
registerAction('fish','Pêcher',ITEM_FISHING_ROD);
const blockActions=new Map([
  [B_DOOR,['door','Ouvrir ou fermer']],[B_DOOR_TOP,['door','Ouvrir ou fermer']],
  [B_CHEST,['chest','Ouvrir le coffre']],[B_TENT,['sleep','Dormir']],[B_BED,['sleep','Dormir']],
  [B_GRILL,['fire','Cuire']],[B_CAMPFIRE,['fire','Utiliser le feu']],
  [B_WATER_COLLECTOR,['water','Collecteur']],[B_WATER_COLLECTOR_FULL,['water','Collecteur']]
]);
function fieldIcon(node,symbol,title){
  if(node.dataset.symbol!==symbol){
    node.dataset.symbol=symbol;
    node.querySelector('.hud-icon').dataset.icon=symbol;
  }
  if(node.title!==title){node.title=title;node.setAttribute('aria-label',title);}
}
function refreshPlaceBtn(look){
  const id=INV[selectedSlot]?.id;
  const ammo=id===ITEM_BOW?'bow':id===ITEM_SLING?'sling':'';
  if(fieldHud.dataset.ammo!==ammo)fieldHud.dataset.ammo=ammo;
  if(typeof updateAmmoHud==='function')updateAmmoHud();
  const button=document.getElementById('btn-place');
  if(_mountedRaft)return fieldIcon(button,'boat','Descendre du radeau');
  const held=fieldActions.get(id);
  if(held)return fieldIcon(button,...held);
  const target=look?.bx!=null&&blockActions.get(getBlock(look.bx,look.by,look.bz));
  if(target)return fieldIcon(button,...target);
  if(id===ITEM_CANTEEN||id===ITEM_BOWL)return fieldIcon(button,'water','Remplir');
  if(id===ITEM_FUR_COAT||id===ITEM_LEATHER_VEST||id===ITEM_WOOL_CLOAK)return fieldIcon(button,'wear','Porter');
  if(id&&(ITEM_TO_BLOCK[id]||id<20))return fieldIcon(button,'block','Placer');
  fieldIcon(button,'hand','Utiliser');
}

function updateRafts(dt){
  for(var i=0;i<_rafts.length;i++){
    var r=_rafts[i], wy=waterTopY(r.pos.x,r.pos.z);
    if(wy!=null)r.pos.y=wy;
    r.mesh.position.copy(r.pos);
  }
  if(!_mountedRaft)return;
  var r=_mountedRaft;
  var sy=Math.sin(player.yaw),cy=Math.cos(player.yaw);
  var dirx=0,dirz=0;
  if(keys['KeyW']||keys['ArrowUp']){dirx+=-sy;dirz+=-cy;}
  if(keys['KeyS']||keys['ArrowDown']){dirx+=sy;dirz+=cy;}
  if(keys['KeyA']||keys['ArrowLeft']){dirx+=-cy;dirz+=sy;}
  if(keys['KeyD']||keys['ArrowRight']){dirx+=cy;dirz+=-sy;}
  if(joystick.active){dirx+=-sy*(-joystick.dy)+cy*joystick.dx;dirz+=-cy*(-joystick.dy)+(-sy)*joystick.dx;}
  var len=Math.sqrt(dirx*dirx+dirz*dirz);
  if(len>0.001){dirx/=len;dirz/=len;}
  var sp=7.4;
  var nx=r.pos.x+dirx*sp*dt, nz=r.pos.z+dirz*sp*dt;
  var wy2=waterTopY(nx,nz);
  if(wy2!=null){r.pos.x=nx;r.pos.z=nz;r.pos.y=wy2;}
  r.mesh.position.copy(r.pos);
  r.mesh.rotation.y=player.yaw;
  player.pos.set(r.pos.x,r.pos.y+1.58,r.pos.z);
  player.vel.set(0,0,0);player.onGround=true;
}


var pts=[[-0.3,-0.3],[0.3,-0.3],[-0.3,0.3],[0.3,0.3],[0,-0.3],[0,0.3],[-0.3,0],[0.3,0]];
function movePlayer(dt){
  if(_mountedRaft){updateRafts(dt);return;}
  var sy=Math.sin(player.yaw),cy=Math.cos(player.yaw),fwd=new THREE.Vector3(-sy,0,-cy),right=new THREE.Vector3(cy,0,-sy),dir=new THREE.Vector3();
  if(keys['KeyW']||keys['ArrowUp'])dir.add(fwd);if(keys['KeyS']||keys['ArrowDown'])dir.sub(fwd);if(keys['KeyA']||keys['ArrowLeft'])dir.sub(right);if(keys['KeyD']||keys['ArrowRight'])dir.add(right);
  if(joystick.active&&(Math.abs(joystick.dx)>0.05||Math.abs(joystick.dy)>0.05)){dir.addScaledVector(fwd,-joystick.dy);dir.addScaledVector(right,joystick.dx);}else if(_jLocked){dir.addScaledVector(fwd,-_jLockedDy);dir.addScaledVector(right,_jLockedDx);}
  if(dir.lengthSq()>0.001)dir.normalize();
  player._moving=dir.lengthSq()>0.001;
  if(_mobileSprint&&!isCreative()&&player.stamina<=2)setMobileSprint(false);
  var wantSprint=((keys['ShiftLeft']||keys['ShiftRight'])||_mobileSprint)&&dir.lengthSq()>0.001&&(isCreative()||player.stamina>2);
  var foodRatio=isCreative()?1.0:player.stamina/player.maxStamina,speedFactor=foodRatio>0.7?1.0:foodRatio>0.35?0.75:foodRatio>0.07?0.50:0.30;
  // Hypothermie → ralentissement progressif
  if(!isCreative()&&player.temp<=4){
    var hasClothing=(EQUIP.chest&&EQUIP.chest.id&&EQUIP.chest.durability>0);
    if(!hasClothing) speedFactor*=(player.temp<=2?0.48:0.68);
  }
  var wantCrouch=(_crouchToggled||_mobileCrouch||keys['ControlLeft']||keys['ControlRight'])&&player.onGround&&!wantSprint;
  _crouching=!!wantCrouch;
  var crouchTgt=_crouching?0.58:0;
  _crouchY+= (crouchTgt-_crouchY)*Math.min(1,dt*10);
  if(Math.abs(_crouchY-crouchTgt)<0.01)_crouchY=crouchTgt;
  syncCrouchBtn();
  var currentSpeed=wantSprint?SPRINT_SPEED*speedFactor:(_crouching?MOVE_SPEED*speedFactor*0.48:MOVE_SPEED*speedFactor);
  if(wantSprint&&dir.lengthSq()>0.001&&true){_sprintDrainTimer+=dt;if(_sprintDrainTimer>=2.0){_sprintDrainTimer=0;drainStamina(1);// Sprint draine aussi la soif légèrement
    if(!isCreative())_thirstTimer+=0.8;}}else _sprintDrainTimer=0;
  var hiW=isInWater(player.pos.x,player.pos.y-0.1,player.pos.z),fiW=isInWater(player.pos.x,player.pos.y-1.4,player.pos.z),inW=hiW||fiW,jp=keys['Space']||jumpHeld;
  var flying=isCreative()&&_flyActive;
  if(flying){
    // Vol créatif : pas de gravité, hauteur constante sans sauter/accroupi,
    // collisions normales ci-dessous (murs, plafond, sol conservés)
    var flySpeed=_mobileSprint?SPRINT_SPEED*1.2:MOVE_SPEED*1.7;
    player.vel.x=dir.x*flySpeed;player.vel.z=dir.z*flySpeed;
    var descend=_mobileCrouch||_crouchToggled||keys['ControlLeft']||keys['ControlRight']||keys['ShiftLeft']||keys['ShiftRight'];
    player.vel.y=jp?8:(descend?-8:0);
    player.onGround=false;player.coyoteTime=0;player.fallVelPeak=0;_wasInWater=inW;
  } else if(inW){
    var sprintW=keys['ShiftLeft']||keys['ShiftRight']||(typeof _sprintDrainTimer==='number'&&_sprintDrainTimer>0);
    var SS=currentSpeed*(sprintW?0.72:0.48);
    player.vel.x=dir.x*SS;player.vel.z=dir.z*SS;
    player.vel.y+=GRAVITY*0.1*dt;
    if(player.vel.y<-3.2)player.vel.y=-3.2;
    if(jp){
      player.vel.y=Math.min(player.vel.y+20*dt,3.4);
      var wt=typeof waterTopY==='function'?waterTopY(player.pos.x,player.pos.z):null;
      if(wt!==null&&player.pos.y>wt-0.4&&player.pos.y<wt+1.0)player.vel.y=JUMP_FORCE*0.95;
      var canClimb=false,cd=[[1,0],[-1,0],[0,1],[0,-1]];
      for(var ci2=0;ci2<cd.length;ci2++){
        if(isSolid(player.pos.x+cd[ci2][0]*0.6,player.pos.y-1.4,player.pos.z+cd[ci2][1]*0.6)&&!isSolid(player.pos.x+cd[ci2][0]*0.6,player.pos.y+0.3,player.pos.z+cd[ci2][1]*0.6)){canClimb=true;break;}
      }
      if(canClimb)player.vel.y=JUMP_FORCE;
    }
    player.vel.y*=Math.pow(0.86,dt*20);
    if(!_wasInWater){
      _wasInWater=true;
      if(typeof fbSpawnParticles==='function'&&!isMobile)fbSpawnParticles(player.pos.x,player.pos.y-0.4,player.pos.z,'sand',6,{spread:1.4,up:1.2});
      if(_ac)_noise(0.12,0.12,{type:'lowpass',freq:900});
    }
  } else {
    _wasInWater=false;
    player.vel.x=dir.x*currentSpeed;player.vel.z=dir.z*currentSpeed;player.vel.y+=GRAVITY*dt;if(player.onGround)player.coyoteTime=0.12;else player.coyoteTime=Math.max(0,player.coyoteTime-dt);if(jp&&(player.onGround||player.coyoteTime>0)){player.vel.y=JUMP_FORCE;player.onGround=false;player.coyoteTime=0;drainStamina(0.5);emitNoise(10,'jump');}if(player.jumpBuffer>0&&player.onGround){player.vel.y=JUMP_FORCE;player.onGround=false;player.jumpBuffer=0;drainStamina(0.5);emitNoise(10,'jump');}}
  var nx=player.pos.x+player.vel.x*dt,ny=player.pos.y+player.vel.y*dt,nz=player.pos.z+player.vel.z*dt;
  var canX=true,canZ=true,yF=player.pos.y-1.62,yW=player.pos.y-0.9-_crouchY*0.4,yH=player.pos.y-0.1-_crouchY;
  for(var pi=0;pi<pts.length;pi++)if(isSolid(nx+pts[pi][0],yF,player.pos.z+pts[pi][1])||isSolid(nx+pts[pi][0],yW,player.pos.z+pts[pi][1])||isSolid(nx+pts[pi][0],yH,player.pos.z+pts[pi][1])){canX=false;break;}
  for(var pi2=0;pi2<pts.length;pi2++)if(isSolid(player.pos.x+pts[pi2][0],yF,nz+pts[pi2][1])||isSolid(player.pos.x+pts[pi2][0],yW,nz+pts[pi2][1])||isSolid(player.pos.x+pts[pi2][0],yH,nz+pts[pi2][1])){canZ=false;break;}
  if((!canX||!canZ)&&player.onGround&&!flying){
    var feet0=player.pos.y-1.72;
    if(!canX){
      var upX=walkUpSurface(nx,player.pos.z,feet0);
      if(upX!==null){player.pos.y=upX+1.72;canX=true;}
    }
    if(!canZ){
      var upZ=walkUpSurface(player.pos.x,nz,feet0);
      if(upZ!==null){player.pos.y=upZ+1.72;canZ=true;}
    }
  }
  if(canX)player.pos.x=nx;else player.vel.x=0;if(canZ)player.pos.z=nz;else player.vel.z=0;
  var onStair=false;
  var follow=stairStepY(player.pos.x,player.pos.z,player.pos.y-1.72);
  if(follow!==null&&!flying){
    var dyS=follow-(player.pos.y-1.72);
    if(dyS>-0.2&&dyS<=0.55){
      player.pos.y+=(follow+1.72-player.pos.y)*Math.min(1,dt*22);
      player.vel.y=0;player.onGround=true;onStair=true;
    }
  }
  var canY=true;
  if(onStair){canY=false;}
  else {player.onGround=false;
  if(player.vel.y<=0){for(var pi3=0;pi3<pts.length;pi3++)if(isSolid(player.pos.x+pts[pi3][0],ny-1.72,player.pos.z+pts[pi3][1])){canY=false;player.onGround=true;break;}}
  else if(player.vel.y>0){for(var pi4=0;pi4<pts.length;pi4++)if(isSolid(player.pos.x+pts[pi4][0],ny+0.2,player.pos.z+pts[pi4][1])){canY=false;break;}}
  }
  if(canY)player.pos.y=ny;
  else {
    player.vel.y=0;
    if(player.onGround&&!flying){
      var stand=walkUpSurface(player.pos.x,player.pos.z,player.pos.y-1.72);
      if(stand!==null)player.pos.y=stand+1.72;
    }
    if(flying&&player.onGround){
      // Contact sol en descente : le vol se coupe (façon Minecraft mobile)
      _flyActive=false;_flyFallProtect=false;
      _mobileCrouch=false;_crouchToggled=false;syncCrouchBtn();
    }
  }
}
function updateChunks(){
  const px=Math.floor(player.pos.x/CHUNK_SIZE),pz=Math.floor(player.pos.z/CHUNK_SIZE);
  // Préparer les données voisines avant les faces pour éviter des coutures
  // dépendantes de l'ordre de chargement, y compris au croisement de 4 régions.
  const pending=[];
  for(let dx=-RENDER_DIST;dx<=RENDER_DIST;dx++)for(let dz=-RENDER_DIST;dz<=RENDER_DIST;dz++){
    const x=px+dx,z=pz+dz;
    if(chunkMeshes.has(ckey(x,z)))continue;
    genChunk(x,z);
    pending.push([x,z]);
  }
  for(const [x,z] of pending)buildMesh(x,z);
  chunkMeshes.forEach((mesh,key)=>{
    const {cx,cz,refreshBorder}=mesh.userData;
    if(Math.abs(cx-px)>RENDER_DIST+2||Math.abs(cz-pz)>RENDER_DIST+2){
      scene.remove(mesh);
      chunkMeshes.delete(key);
      chunks.delete(key);
    }else if(refreshBorder){
      rebuildC(cx,cz,true);
    }
  });
}

// ── Controls ───────────────────────────────────────────────
var keys={},mouseLocked=false,gameStarted=false,jumpHeld=false,_flyActive=false,_lastSpaceTime=0;
var _flyFallProtect=false; // atterrissage depuis le vol : pas de dégâts de chute
function toggleFly(){
  if(!isCreative())return;
  _flyActive=!_flyActive;
  _mobileCrouch=false;_crouchToggled=false;syncCrouchBtn();
  player.vel.y=0;player.fallVelPeak=0;
  _flyFallProtect=!_flyActive;
  if(_flyActive)player.onGround=false;
}
var _mouseRightDown=false,_lastMouseX=-1,_lastMouseY=-1,_trackingActive=false;
var _wLastTap=0;
function setTracking(on){_trackingActive=on;_lastMouseX=-1;_lastMouseY=-1;document.getElementById('canvas').style.cursor=on?'none':'default';document.getElementById('tracking-hint').style.display=on?'none':'block';}
document.addEventListener('keydown',function(e){keys[e.code]=true;if(_sleeping){e.preventDefault();return;}if(e.code==='KeyC'&&gameStarted){_crouchToggled=!_crouchToggled;_mobileCrouch=_crouchToggled;}
  if(e.code==='KeyE'&&gameStarted)toggleInventory();if(e.code==='Escape'&&invOpen)closeInventory();if(e.code==='Escape'&&!invOpen&&_trackingActive){setTracking(false);document.getElementById('tracking-hint').style.display='block';}if(e.code==='Space'){if(_mountedRaft){dismountRaft();return;}jumpHeld=true;if(isCreative()&&!e.repeat){var now3=e.timeStamp||Date.now();if(now3-_lastSpaceTime<350){toggleFly();_lastSpaceTime=0;}else _lastSpaceTime=now3;}}if(!invOpen){for(var i=0;i<9;i++)if(e.code==='Digit'+(i+1))selectSlot(i);if(e.code==='KeyF'&&gameStarted){performUseAction();}if(e.code==='KeyW'&&gameStarted){var now2=Date.now();if(now2-_wLastTap<300)setMobileSprint(!_mobileSprint);_wLastTap=now2;}}});
document.addEventListener('keyup',function(e){keys[e.code]=false;if(e.code==='Space')jumpHeld=false;});
document.addEventListener('mousemove',function(e){if(invOpen||lootModalOpen)return;if(mouseLocked){var _s=SETTINGS.sensitivity*0.002;player.yaw-=e.movementX*_s;var _py=(SETTINGS.invertY?-1:1)*e.movementY*_s;player.pitch=Math.max(-Math.PI/2+0.05,Math.min(Math.PI/2-0.05,player.pitch+_py));}else if(_mouseRightDown&&gameStarted&&!isMobile){var dx=e.clientX-_lastMouseX,dy=e.clientY-_lastMouseY;var _s2=SETTINGS.sensitivity*0.003;player.yaw-=dx*_s2;var _py2=(SETTINGS.invertY?1:-1)*dy*_s2;player.pitch=Math.max(-Math.PI/2+0.05,Math.min(Math.PI/2-0.05,player.pitch+_py2));_lastMouseX=e.clientX;_lastMouseY=e.clientY;}});
document.addEventListener('contextmenu',function(e){if(!invOpen)e.preventDefault();});
document.addEventListener('pointerlockchange',function(){mouseLocked=!!document.pointerLockElement;if(mouseLocked){setTracking(false);document.getElementById('tracking-hint').style.display='none';}if(!isMobile)document.getElementById('paused').style.display=mouseLocked?'none':(gameStarted&&!invOpen?'flex':'none');});

function raycast(){var cp=Math.cos(player.pitch),sp=Math.sin(player.pitch),sy2=Math.sin(player.yaw),cy2=Math.cos(player.yaw),rdx=-sy2*cp,rdy=sp,rdz=-cy2*cp,px=player.pos.x,py=player.pos.y,pz=player.pos.z,step=0.05,maxD=6,lbx=Math.floor(px),lby=Math.floor(py),lbz=Math.floor(pz);for(var t=0;t<maxD;t+=step){var bx=Math.floor(px+rdx*t),by=Math.floor(py+rdy*t),bz=Math.floor(pz+rdz*t),bl=getBlock(bx,by,bz);if(bl&&bl!==B_WATER){hlMesh.visible=true;hlMesh.position.set(bx+0.5,by+0.5,bz+0.5);return{bx:bx,by:by,bz:bz,px:lbx,py:lby,pz:lbz};}lbx=bx;lby=by;lbz=bz;}hlMesh.visible=false;return null;}
function doPlace(px2,py2,pz2){var it=INV[selectedSlot];if(!it||!it.id)return;var itemId=it.id,blockId=itemId;
  if(typeof isClothing==='function'&&isClothing(itemId)){wearClothingFromHand();return;}
  if(itemId>15){blockId=ITEM_TO_BLOCK[itemId];if(!blockId)return;}
  // Graine d'arbre → pose une pousse + programme la croissance
  if(itemId===ITEM_TREE_SEED){
    var belowP=getBlock(px2,py2-1,pz2);
    if(belowP!==B_GRASS&&belowP!==B_DIRT){showPopup('Plante sur de la terre!',player.pos.clone().add(new THREE.Vector3(0,1,0)));return;}
  }var ppx=Math.floor(player.pos.x),ppz=Math.floor(player.pos.z),ppy1=Math.floor(player.pos.y-1.7),ppy2=Math.floor(player.pos.y);if(px2===ppx&&pz2===ppz&&(py2===ppy1||py2===ppy2))return;
  if(blockId===B_FENCE){
    setBlock(px2,py2,pz2,B_FENCE);
    it.qty--;if(it.qty<=0){it.id=0;it.qty=0;}syncHotbar();
    var fcx=Math.floor(px2/CHUNK_SIZE),fcz=Math.floor(pz2/CHUNK_SIZE);
    rebuildC(fcx-1,fcz);rebuildC(fcx+1,fcz);rebuildC(fcx,fcz-1);rebuildC(fcx,fcz+1);
    if(typeof fbPlace==='function')fbPlace(px2,py2,pz2,B_FENCE);
    return;
  }
  if(blockId===B_DOOR){
    var d0=getBlock(px2,py2,pz2),d1=getBlock(px2,py2+1,pz2);
    function _doorSpace(b){return !b||b===B_AIR||b===B_WATER||b===B_WALL_NARROW||b===B_DOOR||b===B_DOOR_TOP;}
    if(!_doorSpace(d0)||!_doorSpace(d1)){showPopup('Pas assez de place pour la porte (2 de haut)',player.pos.clone().add(new THREE.Vector3(0,1.2,0)));return;}
    if(d0===B_WALL_NARROW||d1===B_WALL_NARROW){
      var nk=px2+','+py2+','+pz2, rk=_buildRoot[nk]||_buildRoot[px2+','+(py2+1)+','+pz2];
      if(rk&&_buildCells[rk]){
        var cs=_buildCells[rk];
        for(var ci=0;ci<cs.length;ci++){
          var ck=cs[ci].x+','+cs[ci].y+','+cs[ci].z;
          delete _buildDir[ck];delete _buildRoot[ck];
        }
        delete _buildCells[rk];delete _buildWin[rk];
      }
    }
    var ddir=playerLookDir();
    setBlock(px2,py2,pz2,B_DOOR);
    setBlock(px2,py2+1,pz2,B_DOOR_TOP);
    _doorState[doorKey(px2,py2,pz2)]={dir:ddir,open:false};
    it.qty--;if(it.qty<=0){it.id=0;it.qty=0;}syncHotbar();
    if(typeof fbPlace==='function')fbPlace(px2,py2,pz2,B_DOOR);
    return;
  }
  if(blockId===B_WALL){
    var ddir=playerLookDir();
    var cells=buildPieceCells(px2,py2,pz2,ddir,'wall');
    for(var ci=0;ci<cells.length;ci++){
      var c=cells[ci];
      if(c.y<0||c.y>=CHUNK_HEIGHT||!wallCellOK(c)){
        showPopup('Pas assez de place (2x2) !',player.pos.clone().add(new THREE.Vector3(0,1.2,0)));return;
      }
    }
    var vw=validateBuild(B_WALL,cells);
    if(!vw.ok){showPopup(vw.msg,player.pos.clone().add(new THREE.Vector3(0,1.2,0)));return;}
    _pendingBuild={px:px2,py:py2,pz:pz2,slot:selectedSlot};
    openWallChoice();
    return;
  }
  if(blockId===B_WALL_NARROW||blockId===B_FLOOR||blockId===B_ROOF){
    if(!finishBuildPiece(px2,py2,pz2,blockId,false))return;
    it.qty--;if(it.qty<=0){it.id=0;it.qty=0;}syncHotbar();if(true)drainStamina(0.5);
    return;
  }
  if(blockId===B_STAIRS){
    if(!finishStairs(px2,py2,pz2))return;
    it.qty--;if(it.qty<=0){it.id=0;it.qty=0;}syncHotbar();if(true)drainStamina(0.5);
    return;
  }
  setBlock(px2,py2,pz2,blockId);
  if(blockId===B_CHEST||blockId===B_CAMPFIRE||blockId===B_TENT||blockId===B_BED||blockId===B_GRILL||blockId===B_WATER_COLLECTOR||blockId===B_WATER_COLLECTOR_FULL){
    _blockDir[px2+','+py2+','+pz2]=playerLookDir();
  }
  it.qty--;if(it.qty<=0){it.id=0;it.qty=0;}syncHotbar();if(true)drainStamina(0.5);
  if(typeof fbPlace==='function')fbPlace(px2,py2,pz2,blockId);
  if(typeof fbUpdateToolVM==='function')fbUpdateToolVM();
  if(itemId===ITEM_TREE_SEED){scheduleSaplingGrowth(px2,py2,pz2);showPopup('🌱 Graine plantée! (~5 min)',player.pos.clone().add(new THREE.Vector3(0,1,0)));}
}

// ── Joystick ───────────────────────────────────────────────
var joystick={active:false,dx:0,dy:0,id:-1,bx:0,by:0},jZone=document.getElementById('joystick-zone'),jBase=document.getElementById('joystick-base'),jKnob=document.getElementById('joystick-knob'),jBR=jBase.getBoundingClientRect();
var _mobileSprint=false,_jLastTap=0,_jLocked=false,_jLockedDx=0,_jLockedDy=0;
function setJoyLock(on){_jLocked=on;var btn=document.getElementById('btn-lock');if(on){_jLockedDx=joystick.dx;_jLockedDy=joystick.dy;fieldIcon(btn,'lock','Déverrouiller la marche');btn.classList.add('locked');}else{_jLockedDx=0;_jLockedDy=0;fieldIcon(btn,'unlock','Verrouiller la marche');btn.classList.remove('locked');btn.style.display='none';joystick.dx=0;joystick.dy=0;jKnob.style.transform='translate(-50%,-50%)';}}
document.getElementById('btn-lock').addEventListener('pointerdown',function(e){e.stopPropagation();setJoyLock(!_jLocked);});
function setMobileSprint(on){_mobileSprint=on;jBase.style.borderColor=on?'rgba(255,180,0,0.8)':'rgba(255,255,255,0.25)';jBase.style.background=on?'rgba(255,150,0,0.15)':'rgba(255,255,255,0.1)';}
function endJoy(){joystick.active=false;if(!_jLocked){joystick.dx=0;joystick.dy=0;jKnob.style.transform='translate(-50%,-50%)';document.getElementById('btn-lock').style.display='none';}}
jZone.addEventListener('touchstart',function(e){if(!gameStarted)return;e.preventDefault();for(var ti=0;ti<e.changedTouches.length;ti++){var t=e.changedTouches[ti];if(!joystick.active){var now=e.timeStamp||Date.now();if(now-_jLastTap<300)setMobileSprint(!_mobileSprint);_jLastTap=now;if(_jLocked){setJoyLock(false);return;}joystick.active=true;joystick.id=t.identifier;jBR=jBase.getBoundingClientRect();joystick.bx=jBR.left+jBR.width/2;joystick.by=jBR.top+jBR.height/2;}}},{passive:false});
jZone.addEventListener('touchmove',function(e){e.preventDefault();for(var ti=0;ti<e.changedTouches.length;ti++){var t=e.changedTouches[ti];if(t.identifier===joystick.id){var dx=t.clientX-joystick.bx,dy=t.clientY-joystick.by,dist=Math.sqrt(dx*dx+dy*dy),max=40;if(dist>max){dx=dx/dist*max;dy=dy/dist*max;}joystick.dx=dx/max;joystick.dy=dy/max;jKnob.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))';var lb=document.getElementById('btn-lock');if(!_jLocked)lb.style.display='flex';}}},{passive:false});
jZone.addEventListener('touchend',endJoy,{passive:false});jZone.addEventListener('touchcancel',endJoy,{passive:false});
var camTouches={},camZone=document.getElementById('camera-zone');
function endCam(e){for(var ti=0;ti<e.changedTouches.length;ti++)delete camTouches[e.changedTouches[ti].identifier];}
camZone.addEventListener('touchstart',function(e){if(!gameStarted)return;e.preventDefault();for(var ti=0;ti<e.changedTouches.length;ti++){var t=e.changedTouches[ti];camTouches[t.identifier]={x:t.clientX,y:t.clientY};}},{passive:false});
camZone.addEventListener('touchmove',function(e){e.preventDefault();for(var ti=0;ti<e.changedTouches.length;ti++){var t=e.changedTouches[ti],prev=camTouches[t.identifier];if(prev){player.yaw-=(t.clientX-prev.x)*0.004*SETTINGS.sensitivity;player.pitch=Math.max(-Math.PI/2+0.05,Math.min(Math.PI/2-0.05,player.pitch-(t.clientY-prev.y)*0.004*SETTINGS.sensitivity*(SETTINGS.invertY?-1:1)));camTouches[t.identifier]={x:t.clientX,y:t.clientY};}}},{passive:false});
camZone.addEventListener('touchend',endCam,{passive:false});camZone.addEventListener('touchcancel',endCam,{passive:false});

// Mouse events
var _mobileActionUsed=false,placeTimer=null;
document.addEventListener('mousedown',function(e){
  if(!gameStarted||optionsPanel.open||e.target.closest?.('#field-hud,#hotbar,#btn-map,#btn-settings-hud,#btn-inv-mobile,#action-btns,#field-actions,#btn-lock'))return;
  if(invOpen||lootModalOpen)return;if(_mobileActionUsed){_mobileActionUsed=false;return;}if(e.button===0){performBreakAction();}if(e.button===2){if(!mouseLocked){_mouseRightDown=true;_lastMouseX=e.clientX;_lastMouseY=e.clientY;
    var _curSlotNL=INV[selectedSlot];
    if(_curSlotNL&&(_curSlotNL.id===ITEM_SLING||_curSlotNL.id===ITEM_PEBBLE)){slingStartCharge();return;}
    if(_curSlotNL&&_curSlotNL.id===ITEM_BOW){bowStartCharge();return;}
  }else{
    var _curSlot=INV[selectedSlot];
    if(_curSlot&&(_curSlot.id===ITEM_SLING||_curSlot.id===ITEM_PEBBLE)){slingStartCharge();return;}
    if(_curSlot&&_curSlot.id===ITEM_BOW){bowStartCharge();return;}
    performUseAction();}}});
document.addEventListener('mouseup',function(e){if(e.button===0)stopBreaking();if(e.button===2){_mouseRightDown=false;if(_slingActive)slingRelease();else if(_bowActive)bowRelease();}});
var _lastJumpTap=0;
document.getElementById('btn-crouch').addEventListener('pointerdown',function(e){e.stopPropagation();_mobileActionUsed=true;if(isCreative()&&_flyActive){_mobileCrouch=true;_crouchToggled=false;}else{_mobileCrouch=!_mobileCrouch;_crouchToggled=_mobileCrouch;}syncCrouchBtn();});
document.getElementById('btn-crouch').addEventListener('pointerup',function(){if(isCreative()&&_flyActive){_mobileCrouch=false;syncCrouchBtn();}});
document.getElementById('btn-crouch').addEventListener('pointercancel',function(){if(isCreative()&&_flyActive){_mobileCrouch=false;syncCrouchBtn();}});
document.getElementById('btn-jump').addEventListener('pointerdown',function(e){e.stopPropagation();_mobileActionUsed=true;if(_mountedRaft){dismountRaft();return;}jumpHeld=true;player.jumpBuffer=0.2;if(isCreative()){var now4=e.timeStamp||Date.now();if(now4-_lastJumpTap<350){toggleFly();_lastJumpTap=0;}else _lastJumpTap=now4;}});
document.getElementById('btn-jump').addEventListener('pointerup',function(){jumpHeld=false;});
document.getElementById('btn-jump').addEventListener('pointercancel',function(){jumpHeld=false;});
document.getElementById('btn-break').addEventListener('pointerdown',function(e){e.stopPropagation();_mobileActionUsed=true;if(e.pointerType==='touch')camTouches[e.pointerId]={x:e.clientX,y:e.clientY};performBreakAction();});
document.getElementById('btn-break').addEventListener('pointermove',function(e){if(e.pointerType!=='touch')return;var id=e.pointerId;if(camTouches[id]){player.yaw-=(e.clientX-camTouches[id].x)*0.004*SETTINGS.sensitivity;player.pitch=Math.max(-Math.PI/2+0.05,Math.min(Math.PI/2-0.05,player.pitch-(e.clientY-camTouches[id].y)*0.004*SETTINGS.sensitivity*(SETTINGS.invertY?-1:1)));}camTouches[id]={x:e.clientX,y:e.clientY};});
document.getElementById('btn-break').addEventListener('pointerup',function(e){delete camTouches[e.pointerId];stopBreaking();});
document.getElementById('btn-break').addEventListener('pointercancel',function(e){delete camTouches[e.pointerId];stopBreaking();});
// Visée lance-pierre / arc : maintenir le bouton tirer charge l'arme,
// glisser le même doigt vise (sensibilité fine, ~55 % du drag caméra),
// relâcher tire. Glisser franchement vers le bas (>90 px) puis
// relâcher annule sans tirer ni consommer de munition.
var _aimPointer=null;
function _aimStart(e){
  _aimPointer={id:e.pointerId,x:e.clientX,y:e.clientY,startY:e.clientY,cancel:false};
  try{document.getElementById('btn-place').setPointerCapture(e.pointerId);}catch(err){}
}
document.getElementById('btn-place').addEventListener('pointerdown',function(e){
  e.stopPropagation();_mobileActionUsed=true;
  var _cs=INV[selectedSlot];
  if(_cs&&(_cs.id===ITEM_SLING||_cs.id===ITEM_PEBBLE)){if(slingStartCharge())_aimStart(e);return;}
  if(_cs&&_cs.id===ITEM_BOW){if(bowStartCharge())_aimStart(e);return;}
  performUseAction();
  placeTimer=setInterval(function(){
    var it=INV[selectedSlot];
    if(!it||!it.id)return;
    if(ITEM_TO_BLOCK[it.id]||it.id<20){var h=raycast();if(h&&h.px!==null)doPlace(h.px,h.py,h.pz);}
  },400);
});
document.getElementById('btn-place').addEventListener('pointermove',function(e){
  if(!_aimPointer||e.pointerId!==_aimPointer.id)return;
  if(!_slingActive&&!_bowActive)return;
  var dx=e.clientX-_aimPointer.x,dy=e.clientY-_aimPointer.y;
  _aimPointer.x=e.clientX;_aimPointer.y=e.clientY;
  var sens=0.0022*SETTINGS.sensitivity;
  player.yaw-=dx*sens;
  player.pitch=Math.max(-Math.PI/2+0.05,Math.min(Math.PI/2-0.05,
    player.pitch-dy*sens*(SETTINGS.invertY?-1:1)));
  _aimPointer.cancel=(e.clientY-_aimPointer.startY)>90;
  var ov=document.getElementById('sling-overlay');
  ov.classList.toggle('aim-cancel',_aimPointer.cancel);
  var hint=document.getElementById('sling-aim-hint');
  if(hint)hint.textContent=_aimPointer.cancel?'Relâche pour annuler':
    'Glisse pour viser · relâche pour tirer · glisse vers le bas pour annuler';
});
document.getElementById('btn-place').addEventListener('pointerup',function(e){
  clearInterval(placeTimer);
  var cancelled=!!(_aimPointer&&e.pointerId===_aimPointer.id&&_aimPointer.cancel);
  if(_aimPointer&&e.pointerId===_aimPointer.id)_aimPointer=null;
  if(_slingActive)slingRelease(cancelled);if(_bowActive)bowRelease(cancelled);
});
document.getElementById('btn-place').addEventListener('pointercancel',function(e){
  clearInterval(placeTimer);
  if(_aimPointer&&e.pointerId===_aimPointer.id)_aimPointer=null;
  if(typeof cancelAim==='function')cancelAim();
});

// ── Start / Pause ──────────────────────────────────────────

(function(){
  const click=(id,fn)=>document.getElementById(id).addEventListener('click',fn);
  click('btn-settings-open',openSettings);
  click('btn-settings-hud',openSettings);
  click('btn-settings-close',closeSettings);
  optionsPanel.addEventListener('cancel',e=>{e.preventDefault();closeSettings();});
  const tabs=Array.from(optionsPanel.querySelectorAll('[role=tab]'));
  optionsPanel.addEventListener('keydown',e=>{
    e.stopPropagation();
    const i=tabs.indexOf(e.target);
    if(i<0)return;
    const dest={ArrowLeft:i-1,ArrowUp:i-1,ArrowRight:i+1,ArrowDown:i+1,Home:0,End:tabs.length-1}[e.key];
    if(dest===undefined)return;
    e.preventDefault();
    const tab=tabs[(dest+tabs.length)%tabs.length];
    selectCategory(tab);tab.focus();
  });
  tabs.forEach(tab=>tab.addEventListener('click',()=>selectCategory(tab)));
  for(const id of Object.values(fields)){
    optionInput(id).addEventListener('input',e=>paintRange(e.target));
  }
  for(const mode of ['survival','creative'])click('s-mode-'+mode,()=>chooseMode(mode));
  function status(text){
    const msg=document.getElementById('settings-saved-msg');
    clearTimeout(statusTimer);msg.textContent=text;
    statusTimer=setTimeout(()=>{msg.textContent='';},2400);
  }
  click('btn-settings-apply',()=>{
    const seed=optionInput('seed');
    if(!seed.validity.valid){
      selectCategory(tabs[0]);seed.reportValidity();return;
    }
    for(const [key,id] of Object.entries(fields))SETTINGS[key]=optionInput(id).valueAsNumber;
    committedVolume=SETTINGS.volume;
    SETTINGS.invertY=optionInput('invert-y').checked;
    SETTINGS.seed=seed.valueAsNumber||0;
    if(chosenMode!==gameMode)setGameMode(chosenMode);
    applySettings();saveSettings();
    status('Réglages appliqués');
  });
  click('btn-settings-save',()=>{
    if(Coop.active){Coop.manual();return;}
    if(saveGame(true))closeSettings();
    else status('Échec de la sauvegarde');
  });
  click('btn-settings-mainmenu',()=>{
    if(Coop.active){Coop.leave();return;}
    if(!saveGame(false)){status('Échec de la sauvegarde');return;}
    gameStarted=false;
    window.location.reload();
  });
})();

// Fonction centrale : met à jour les boutons de la page d'accueil selon l'état de la save

function _partyDate(ts){
  if(!ts)return'';
  try{return new Date(ts).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})+' '+
    new Date(ts).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});}catch(e){return'';}
}
function _saveInfo(key){
  try{
    var s=JSON.parse(_ls.get(key,null));
    if(!s||s.v!==1||s.px===undefined)return null;
    return{mode:s.mode==='creative'?'creative':'survival',t:s.t||0};
  }catch(e){return null;}
}
var _pendingDelete=null; // {kind:'solo',idx} | {kind:'multi',code} | {kind:'legacy'}
function _askDelete(pending,text){
  _pendingDelete=pending;
  var sub=document.getElementById('delete-confirm-sub');
  if(sub)sub.textContent=text;
  var modal=document.getElementById('delete-confirm-modal');
  if(modal)modal.style.display='flex';
}
function startSoloParty(idx){
  SAVE_KEY=SOLO_SLOTS[idx];archipelago=highlands=true;
  window.startGame();
}
function continueSoloParty(idx){
  SAVE_KEY=SOLO_SLOTS[idx];archipelago=highlands=true;
  window.continueGame();
}
function refreshMenuButtons(){
  const meta=partiesMeta();
  const soloBox=document.getElementById('solo-parties');
  const multiBox=document.getElementById('multi-parties');
  soloBox.replaceChildren();multiBox.replaceChildren();
  let soloCount=0;
  SOLO_SLOTS.forEach(function(key,idx){
    const info=_saveInfo(key);
    const row=document.createElement('div');row.className='party-row';
    const main=document.createElement('button');main.type='button';
    if(info){
      soloCount++;
      const last=(meta.solo[idx]&&meta.solo[idx].last)||info.t;
      main.className='party-main party-continue';
      main.innerHTML='▶ Partie '+(idx+1)+' · '+(info.mode==='creative'?'✈ Créatif':'⚔ Survie')+
        '<small>'+(_partyDate(last)?'Dernière fois : '+_partyDate(last):'En cours')+'</small>';
      main.addEventListener('click',function(){continueSoloParty(idx);});
      const del=document.createElement('button');del.type='button';del.className='party-del';
      del.textContent='🗑';del.setAttribute('aria-label','Supprimer la partie '+(idx+1));
      del.addEventListener('click',function(){
        _askDelete({kind:'solo',idx:idx},'Supprimer la partie '+(idx+1)+' ? Cette action est irréversible, les autres parties ne sont pas touchées.');
      });
      row.append(main,del);
    }else{
      main.className='party-main party-free party-start';
      main.innerHTML='＋ Emplacement libre '+(idx+1)+'<small>Nouvelle partie</small>';
      main.addEventListener('click',function(){startSoloParty(idx);});
      row.append(main);
    }
    soloBox.append(row);
  });
  const rooms=multiParties();
  rooms.forEach(function(room){
    const row=document.createElement('div');row.className='party-row';
    const main=document.createElement('button');main.type='button';main.className='party-main';
    main.innerHTML='🌐 '+(room.nick?room.nick+' · ':'')+room.code.replace(/.{1,5}/g,'$&-').slice(0,-1)+
      '<small>'+(_partyDate(room.last)?'Dernière fois : '+_partyDate(room.last):'Partie multijoueur')+'</small>';
    main.addEventListener('click',function(){Coop.openRoom(room.code,room.nick);});
    const del=document.createElement('button');del.type='button';del.className='party-del';
    del.textContent='🗑';del.setAttribute('aria-label','Retirer cette partie multijoueur de la liste');
    del.addEventListener('click',function(){
      _askDelete({kind:'multi',code:room.code},'Retirer cette partie de ta liste ? Le monde de tes amis n’est pas supprimé, tu pourras revenir avec le code.');
    });
    row.append(main,del);
    multiBox.append(row);
  });
  for(let i=rooms.length;i<MULTI_MAX;i++){
    const row=document.createElement('div');row.className='party-row';
    const main=document.createElement('button');main.type='button';main.className='party-main party-free';
    main.innerHTML='＋ Emplacement libre '+(i+1)+'<small>Créer ou rejoindre un monde</small>';
    main.addEventListener('click',function(){Coop.menu();});
    row.append(main);multiBox.append(row);
  }
  document.getElementById('solo-count').textContent=soloCount;
  document.getElementById('multi-count').textContent=rooms.length;
  document.getElementById('parties-count').textContent=(soloCount+rooms.length)+'/6';
  // Anciens mondes (avant l'archipel) : toujours accessibles, hors des 3+3.
  const picker=document.getElementById('world-slot');
  const available={low:hasSave(LOW_SAVE),classic:hasSave(CLASSIC_SAVE)};
  const legacy=Object.keys(available).filter(key=>available[key]);
  document.getElementById('legacy-saves').hidden=!legacy.length;
  for(const opt of picker.options)opt.hidden=opt.disabled=!available[opt.value];
  if(!available[picker.value])picker.value=legacy[0]||'low';
  picker.style.display=legacy.length>1?'block':'none';
  document.getElementById('continueBtn').style.display=legacy.length?'block':'none';
  document.getElementById('deleteSaveMenuBtn').style.display=legacy.length?'block':'none';
}

function initTitleArt(){
  var cv=document.getElementById('overlay-fx');
  if(!cv)return;
  var W=320,H=180;
  cv.width=W;cv.height=H;
  var ctx=cv.getContext('2d');
  var stars=[],bugs=[],t0=performance.now();
  for(var i=0;i<90;i++)stars.push({x:Math.random()*W,y:Math.random()*H*0.58,s:Math.random()*1.2+0.25,p:Math.random()*6.28,sp:0.6+Math.random()*1.4});
  for(var i=0;i<22;i++)bugs.push({x:30+Math.random()*260,y:70+Math.random()*90,p:Math.random()*6.28,sp:0.4+Math.random(),a:0.4+Math.random()*0.6});
  function px(x,y,c){ctx.fillStyle=c;ctx.fillRect(x|0,y|0,1,1);}
  function pine(x,base,h,col,col2){
    ctx.fillStyle='#1a1208';
    ctx.fillRect((x-1)|0,(base-h*0.18)|0,3,(h*0.22)|0);
    var layers=Math.max(4,(h/9)|0);
    for(var k=0;k<layers;k++){
      var yy=base-h*0.12-k*(h/layers*0.85);
      var ww=((layers-k)*(h/22)+2)|0;
      ctx.fillStyle=k%2?col2:col;
      for(var row=0;row<(h/layers)|0+2;row++){
        var hw=Math.max(1,(ww*(1-row/((h/layers)+2)))|0);
        ctx.fillRect((x-hw)|0,(yy-row)|0,hw*2,1);
      }
    }
  }
  function hill(y,amp,seed,col){
    ctx.fillStyle=col;
    ctx.beginPath();
    ctx.moveTo(0,H);
    for(var x=0;x<=W;x++){
      var n=Math.sin(x*0.04+seed)*amp+Math.sin(x*0.11+seed*1.7)*amp*0.45;
      ctx.lineTo(x,y+n);
    }
    ctx.lineTo(W,H);ctx.closePath();ctx.fill();
  }
  var _raf=0;
  function frame(now){
    var ov=document.getElementById('overlay');
    if(!ov||ov.style.display==='none'){_raf=0;return;}
    _raf=requestAnimationFrame(frame);
    var t=(now-t0)/1000;
    ctx.imageSmoothingEnabled=false;
    var g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#070b16');g.addColorStop(0.42,'#152038');g.addColorStop(0.7,'#1c2a22');g.addColorStop(1,'#0c1410');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    for(var i=0;i<stars.length;i++){
      var st=stars[i],tw=0.45+0.55*Math.abs(Math.sin(t*st.sp+st.p));
      ctx.globalAlpha=tw;
      ctx.fillStyle=st.s>1.1?'#fff6d0':'#d8e4ff';
      ctx.fillRect(st.x,st.y,st.s>1.0?2:1,st.s>1.0?2:1);
    }
    ctx.globalAlpha=1;
    var mx=252,my=28;
    ctx.fillStyle='#f4e8c0';
    ctx.beginPath();ctx.arc(mx,my,16,0,6.28);ctx.fill();
    ctx.fillStyle='#e6d4a4';
    ctx.beginPath();ctx.arc(mx-4,my-2,4,0,6.28);ctx.fill();
    ctx.fillStyle='#dcc890';
    ctx.beginPath();ctx.arc(mx+5,my+4,3,0,6.28);ctx.fill();
    ctx.globalAlpha=0.18;ctx.fillStyle='#fff6c8';
    ctx.beginPath();ctx.arc(mx,my,28,0,6.28);ctx.fill();
    ctx.globalAlpha=1;
    hill(118,7,1.1,'#0b1610');
    hill(128,5,2.4,'#102018');
    var cols=[['#0d1c12','#0a160e'],['#132616','#0e1e12'],['#18301a','#122414']];
    var trees=[[18,168,70,0],[42,170,88,1],[68,172,62,0],[96,174,50,2],[248,170,78,1],[272,172,64,0],[298,174,90,2],[222,176,48,0],[8,176,54,2],[310,176,46,1]];
    for(var i=0;i<trees.length;i++){
      var tr=trees[i],sw=Math.sin(t*0.6+i)*1.2;
      pine(tr[0]+sw,tr[1],tr[2],cols[tr[3]][0],cols[tr[3]][1]);
    }
    ctx.fillStyle='#0a120c';
    ctx.fillRect(0,168,W,12);
    var flicker=0.75+0.25*Math.sin(t*14)+0.1*Math.sin(t*31);
    ctx.globalAlpha=0.35*flicker;
    ctx.fillStyle='#ff8020';
    ctx.beginPath();ctx.arc(160,166,22,0,6.28);ctx.fill();
    ctx.globalAlpha=1;
    ctx.fillStyle='#3a2210';ctx.fillRect(154,168,12,4);
    ctx.fillStyle='#c04010';ctx.fillRect(157,160,6,9);
    ctx.fillStyle='#ffb030';ctx.fillRect(158,156,4,7);
    ctx.fillStyle='#ffe080';ctx.fillRect(159,154,2,4);
    for(var i=0;i<bugs.length;i++){
      var b=bugs[i];
      var bx=b.x+Math.sin(t*b.sp+b.p)*18;
      var by=b.y+Math.cos(t*b.sp*0.7+b.p)*8;
      var al=b.a*(0.25+0.75*Math.abs(Math.sin(t*2.2+b.p)));
      ctx.globalAlpha=al;
      ctx.fillStyle='#d8ff80';
      ctx.fillRect(bx|0,by|0,2,2);
      ctx.globalAlpha=al*0.35;
      ctx.fillRect((bx-1)|0,(by-1)|0,4,4);
    }
    ctx.globalAlpha=1;
  }
  requestAnimationFrame(frame);
  window._titleArtStart=function(){if(!_raf)requestAnimationFrame(frame);};
}
window.addEventListener('load',function(){if(typeof initTitleArt==='function')initTitleArt();});

window.addEventListener("load",function(){
  document.getElementById('world-slot').addEventListener('change',refreshMenuButtons);
  refreshMenuButtons();
});

// Bouton supprimer sauvegarde (page d'accueil)
(function(){
  var dsmb=document.getElementById('deleteSaveMenuBtn');
  var modal=document.getElementById('delete-confirm-modal');
  var yes=document.getElementById('confirmDeleteYes');
  var no=document.getElementById('confirmDeleteNo');
  if(dsmb)dsmb.addEventListener('pointerdown',function(e){
    e.stopPropagation();
    _askDelete({kind:'legacy'},'Supprimer cette ancienne sauvegarde ? Cette action est irréversible.');
  });
  if(yes)yes.addEventListener('pointerdown',function(e){
    e.stopPropagation();
    var p=_pendingDelete;_pendingDelete=null;
    if(p&&p.kind==='solo'){
      _ls.set(SOLO_SLOTS[p.idx],'');
      var meta=partiesMeta();meta.solo[p.idx]=null;writePartiesMeta(meta);
      showSaveIndicator('🗑 Partie '+(p.idx+1)+' supprimée');
    }else if(p&&p.kind==='multi'){
      forgetMultiParty(p.code);
      showSaveIndicator('🗑 Partie retirée de ta liste');
    }else{
      var picker=document.getElementById('world-slot');
      SAVE_KEY=picker.value==='classic'?CLASSIC_SAVE:LOW_SAVE;
      deleteSave();
      showSaveIndicator('🗑 Partie supprimée');
    }
    if(modal)modal.style.display='none';
    refreshMenuButtons();
  });
  if(no)no.addEventListener('pointerdown',function(e){
    e.stopPropagation();
    _pendingDelete=null;
    if(modal)modal.style.display='none';
  });
})();

// Petite île de l’ouest, repère (79, 515) sur la carte 1188 × 832.
const SOLO_START={name:'ouest',x:-1175,z:235,yaw:-Math.PI+Math.atan2(5,11)};
var _spawnChoice=null;
function pickNewGameSpawn(){
  var p=SOLO_START;
  var lastChunk=null;
  // Colonne dégagée au plus près du point : terre ferme hors lac, pente
  // douce, rien au-dessus de la tête (pas de tronc ni de canopée basse).
  for(var r=0;r<=24;r++){
    for(var dz=-r;dz<=r;dz++)for(var dx=-r;dx<=r;dx++){
      if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
      var x=p.x+dx,z=p.z+dz,h=getH(x,z);
      if(h<=SEA_LEVEL||isLake(x,z))continue;
      if(Math.abs(getH(x+1,z)-h)>2||Math.abs(getH(x-1,z)-h)>2||
         Math.abs(getH(x,z+1)-h)>2||Math.abs(getH(x,z-1)-h)>2)continue;
      var ck=Math.floor(x/CHUNK_SIZE)+','+Math.floor(z/CHUNK_SIZE);
      if(ck!==lastChunk){genChunk(Math.floor(x/CHUNK_SIZE),Math.floor(z/CHUNK_SIZE));lastChunk=ck;}
      var ground=getBlock(x,h-1,z);
      if(!ground||ground===B_WATER||ground===B_LEAF||ground===B_WOOD)continue;
      var clear=true;
      for(var y=h;y<=h+4;y++)if(getBlock(x,y,z)){clear=false;break;}
      if(!clear)continue;
      _worldSpawn={x:x+0.5,y:h+3,z:z+0.5};
      _spawnChoice={name:p.name,x:x,z:z,h:h,dx:dx,dz:dz};
      player.yaw=p.yaw;player.pitch=0;
      return true;
    }
  }
  // Si toute la zone est encombrée, rester au-dessus du repère ouest.
  genChunk(Math.floor(p.x/CHUNK_SIZE),Math.floor(p.z/CHUNK_SIZE));
  var top=Math.max(SEA_LEVEL,getH(p.x,p.z));
  for(var y=CHUNK_HEIGHT-1;y>=top;y--){
    if(getBlock(p.x,y,p.z)){top=y+1;break;}
  }
  _worldSpawn={x:p.x+0.5,y:top+3,z:p.z+0.5};
  player.yaw=p.yaw;player.pitch=0;
  return true;
}

function hideOverlayAndBoot(loadSave){
  pauseMenuBg();
  if(gameStarted){
    var ov0=document.getElementById('overlay');
    if(ov0)ov0.style.display='none';
    return;
  }
  var ov=document.getElementById('overlay');
  if(ov){ov.style.display='none';ov.style.pointerEvents='none';}
  if(document.body)document.body.classList.add('ingame');
  gameStarted=true;
  try{
  if(!loadSave&&!Coop.active){
    // Nouvelle partie solo : garder l'emplacement choisi dans Mes parties.
    if(SOLO_SLOTS.indexOf(SAVE_KEY)<0)SAVE_KEY=ARCH_SAVE;
    archipelago=highlands=true;
  }
  CHUNK_HEIGHT=highlands?256:128;
  applySettings();
  _fogMapBounds=archipelago?{wx0:-1360,wx1:1440,wz0:-980,wz1:980}:{wx0:-900,wx1:1400,wz0:-900,wz1:900};
  if(!loadSave){
    SEED=Coop.active?Coop.seed:(SETTINGS.seed&&SETTINGS.seed>0)?SETTINGS.seed:9359;
    CAVE_NET.ready=false;
    CAVE_NET.open={};CAVE_NET.conn={};CAVE_NET.rooms={};
    CAVE_NET.entrances=[];CAVE_NET.camps=[];CAVE_NET.safes=[];CAVE_NET.loots=[];CAVE_NET.campSpawns=[];
    genChunk._villages=null;genChunk._villageSpawns=null;
    Airwreck.enabled=!Coop.active;
    if(Airwreck.enabled)pickNewGameSpawn();
  }
  var saveLoaded=false;
  if(loadSave){
    saveLoaded=loadGame();
    if(!saveLoaded)throw new Error('Sauvegarde illisible');
  }
  _modifiedBlocksEnabled=true;
  if(Coop.active)Coop.prepare();
  spawnPlayer();showHudEditBtn();
  if(Coop.active)Coop.restore();
  spawnInitialAnimals();updateBars();initWeatherCanvas();
  if(saveLoaded){
    var raw=_ls.get(SAVE_KEY,null);
    if(raw){try{var sv=JSON.parse(raw);player.pos.set(sv.px,sv.py,sv.pz);player.yaw=sv.pyaw||0;player.pitch=sv.ppitch||0;}catch(e){}}
    updateBars();syncHotbar();
    showSaveIndicator('↩ Partie chargée!');
    updateChunks();
  }
  revealFog(player.pos.x,player.pos.z,_fogRevealRadius);
  var hb=document.getElementById('btn-settings-hud');if(hb)hb.classList.add('visible');
  weather.duration=weatherDuration();
  var sb=document.getElementById('survival-bars');if(sb)sb.style.display='flex';
  if(!isMobile){var th=document.getElementById('tracking-hint');if(th)th.style.display='block';}
  }catch(err){
    gameStarted=false;
    if(ov){ov.style.display='flex';ov.style.pointerEvents='auto';}
    if(document.body)document.body.classList.remove('ingame');
    playMenuBg();
    throw err;
  }
}
// ── Fond vidéo du menu : boucle muette derrière les boutons ──
// En pause dès que la partie (ou l'intro) démarre et quand l'onglet est
// caché ; reprise au retour au menu. Si la vidéo échoue, le poster en
// fond CSS garde le menu utilisable.
function pauseMenuBg(){
  var v=document.getElementById('menu-bg-video');
  if(v){try{v.pause();}catch(e){}}
}
function playMenuBg(){
  var v=document.getElementById('menu-bg-video');
  if(!v||gameStarted||introPlaying||document.hidden)return;
  v.muted=true;
  var p=null;
  try{p=v.play();}catch(e){p=null;}
  if(p&&p.catch)p.catch(function(){});
}
document.addEventListener('visibilitychange',function(){
  if(document.hidden)pauseMenuBg();
  else playMenuBg();
});
window.addEventListener('load',playMenuBg);

// ── Vidéo d'intro : Nouvelle partie uniquement, non zappable ──
// Le monde se génère derrière, gameplay et musique en pause (introPlaying,
// voir animate() dans ui.js et _musicTick() dans audio.js). Filet
// anti-écran-noir : si la vidéo échoue, la partie démarre quand même.
var _introWatchdog=null,_introLastT=0,_introStuckSince=0;
function _introFinish(){
  if(!introPlaying)return;
  introPlaying=false;
  if(_introWatchdog){clearInterval(_introWatchdog);_introWatchdog=null;}
  var ov=document.getElementById('intro-overlay');
  var v=document.getElementById('intro-video');
  if(v){try{v.pause();}catch(e){}}
  if(ov){
    ov.classList.add('fade');
    setTimeout(function(){ov.classList.remove('on');ov.classList.remove('fade');},480);
  }
  if(typeof _musicTick==='function')_musicTick();
}
function playIntroThenBoot(){
  if(introPlaying)return;
  var ov=document.getElementById('intro-overlay');
  var v=document.getElementById('intro-video');
  if(!ov||!v){hideOverlayAndBoot(false);return;}
  introPlaying=true;
  ov.classList.remove('fade');
  ov.classList.add('on');
  v.controls=false;
  v.muted=false;
  v.volume=1;
  if(!v.getAttribute('src'))v.setAttribute('src','video/intro.mp4');
  try{v.currentTime=0;}catch(e){}
  // play() enchaîné dans le geste du tap : autorisation autoplay sonore iOS.
  var p=null;
  try{p=v.play();}catch(e){p=null;_introFinish();}
  if(p&&p.catch)p.catch(function(){_introFinish();});
  // Monde généré derrière la vidéo, gameplay figé tant qu'introPlaying.
  hideOverlayAndBoot(false);
  // Filet : lecture bloquée (réseau/format) → on ne reste pas sur du noir.
  _introLastT=0;_introStuckSince=Date.now();
  _introWatchdog=setInterval(function(){
    if(!introPlaying||document.hidden)return;
    if(v.currentTime>_introLastT+0.05){_introLastT=v.currentTime;_introStuckSince=Date.now();}
    else if(Date.now()-_introStuckSince>20000)_introFinish();
  },1000);
}
(function(){
  var ov=document.getElementById('intro-overlay');
  var v=document.getElementById('intro-video');
  if(!ov||!v)return;
  v.addEventListener('ended',_introFinish);
  v.addEventListener('error',_introFinish);
  // Non zappable : aucun tap/clic/drag ne met en pause ni ne saute.
  ['touchstart','touchmove','touchend','pointerdown','pointerup','mousedown','click','contextmenu'].forEach(function(ev){
    ov.addEventListener(ev,function(e){e.preventDefault();e.stopPropagation();},{passive:false});
  });
  document.addEventListener('keydown',function(e){
    if(!introPlaying)return;
    e.preventDefault();e.stopPropagation();
  },true);
  document.addEventListener('visibilitychange',function(){
    if(!introPlaying)return;
    if(document.hidden){try{v.pause();}catch(e){}}
    else{
      _introStuckSince=Date.now();
      var p=null;
      try{p=v.play();}catch(e){_introFinish();}
      if(p&&p.catch)p.catch(function(){_introFinish();});
    }
  });
})();
window.startGame=function(e){
  try{
    if(e&&e.preventDefault){e.preventDefault();e.stopPropagation();}
    if(introPlaying)return;
    playIntroThenBoot();
  }catch(err){
    introPlaying=false;
    if(_introWatchdog){clearInterval(_introWatchdog);_introWatchdog=null;}
    var ov=document.getElementById('intro-overlay');
    if(ov)ov.classList.remove('on');
    var iv=document.getElementById('intro-video');
    if(iv){try{iv.pause();}catch(e2){}}
    try{alert('Erreur lancement: '+err.message);}catch(e2){}
    console.error(err);
  }
};
window.continueGame=function(e){
  try{
    if(e&&e.preventDefault){e.preventDefault();e.stopPropagation();}
    hideOverlayAndBoot(true);
  }catch(err){
    try{alert('Erreur chargement: '+err.message);}catch(e2){}
    console.error(err);
  }
};
bindMenuBtn('wc-solid',function(){confirmWall(false);});
bindMenuBtn('wc-win',function(){confirmWall(true);});
bindMenuBtn('wc-cancel',function(){closeWallChoice();});
function bindMenuBtn(id,fn){
  var el=document.getElementById(id); if(!el)return;
  var lock=0;
  function go(e){ if(e){e.preventDefault();e.stopPropagation();} var n=Date.now(); if(n-lock<400)return; lock=n; fn(); }
  el.addEventListener('touchend',go,{passive:false});
  el.addEventListener('click',go);
  el.addEventListener('pointerup',go);
}
// Une seule activation par clic, tap ou touche Entrée.
document.getElementById('startBtn').addEventListener('click',function(e){
  var free=SOLO_SLOTS.findIndex(function(key){return !_saveInfo(key);});
  if(free<0){
    var saves=document.getElementById('menu-saves');
    saves.open=true;
    alert('3 parties solo maximum — supprime une partie dans « Mes parties » pour en créer une nouvelle.');
    return;
  }
  startSoloParty(free);
});
document.getElementById('continueBtn').addEventListener('click',function(){
  var picker=document.getElementById('world-slot');
  SAVE_KEY=picker.value==='classic'?CLASSIC_SAVE:LOW_SAVE;
  archipelago=SAVE_KEY!==CLASSIC_SAVE;highlands=false;
  window.continueGame();
});
document.getElementById('multiBtn').addEventListener('click',function(){
  Coop.menu();
});
document.getElementById('canvas').addEventListener('click',function(){if(!gameStarted||invOpen||isMobile)return;if(mouseLocked)return;document.getElementById('canvas').requestPointerLock();});
document.addEventListener('pointerlockerror',function(){setTracking(true);});
var _sb=document.getElementById('saveBtn');
if(_sb)_sb.addEventListener('pointerdown',function(e){
  e.stopPropagation();saveGame(true);
});
var _dsb=document.getElementById('deleteSaveBtn');
if(_dsb)_dsb.addEventListener('pointerdown',function(e){
  e.stopPropagation();deleteSave();
});
document.getElementById('resumeBtn').addEventListener('pointerdown',function(){document.getElementById('paused').style.display='none';document.getElementById('canvas').requestPointerLock();});
document.getElementById('paused').addEventListener('pointerdown',function(){if(!isMobile)document.getElementById('canvas').requestPointerLock();});
window.addEventListener('resize',function(){camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();if(renderer)renderer.setSize(window.innerWidth,window.innerHeight);});


