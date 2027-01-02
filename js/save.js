// ════════════════════════════════════════════════════════
//  SYSTÈME DE SAUVEGARDE — localStorage
// ════════════════════════════════════════════════════════
const CLASSIC_SAVE='mc_save_v1',LOW_SAVE='mc_archipelago_v1',ARCH_SAVE='mc_archipelago_v2';
// 3 parties solo max : la partie 1 garde l'ancienne clé (migration sans
// copie ni perte), les parties 2 et 3 ont leur propre clé.
const SOLO_SLOTS=[ARCH_SAVE,'mc_archipelago_v2_partie2','mc_archipelago_v2_partie3'];
const SOLO_MAX=3,MULTI_MAX=3;
var SAVE_KEY=ARCH_SAVE;

// Méta des parties (dates, liste multijoueur) — les sauvegardes elles-mêmes
// restent dans leurs clés ; la méta ne contient aucune progression.
function partiesMeta(){
  try{
    var m=JSON.parse(_ls.get('mc_parties_meta',null))||{};
    if(!Array.isArray(m.solo))m.solo=[null,null,null];
    if(!Array.isArray(m.multi))m.multi=[];
    return m;
  }catch(e){return{solo:[null,null,null],multi:[]};}
}
function writePartiesMeta(m){_ls.set('mc_parties_meta',JSON.stringify(m));}
// Liste locale des parties multijoueur (3 max). Migration : l'ancien
// mc_last_room devient la première partie de la liste.
function multiParties(){
  var m=partiesMeta();
  if(!m.multi.length){
    var last=_ls.get('mc_last_room','');
    if(/^[A-F0-9]{20}$/.test(last)){
      m.multi=[{code:last,nick:_ls.get('mc_nick',''),last:0}];
      writePartiesMeta(m);
    }
  }
  return m.multi.slice(0,MULTI_MAX);
}
function rememberMultiParty(code,nick){
  var m=partiesMeta();
  m.multi=m.multi.filter(function(p){return p.code!==code;});
  m.multi.unshift({code:code,nick:nick||'',last:Date.now()});
  m.multi=m.multi.slice(0,MULTI_MAX);
  writePartiesMeta(m);
}
function forgetMultiParty(code){
  var m=partiesMeta();
  m.multi=m.multi.filter(function(p){return p.code!==code;});
  writePartiesMeta(m);
}
var _autoSaveTimer=0;
var _saveIndicatorTimeout=null;

function showSaveIndicator(msg){
  var el=document.getElementById('save-indicator');
  if(!el)return;
  el.textContent=msg||'💾 Sauvegardé!';
  el.classList.add('visible');
  if(_saveIndicatorTimeout)clearTimeout(_saveIndicatorTimeout);
  _saveIndicatorTimeout=setTimeout(function(){el.classList.remove('visible');},2500);
}

function saveGame(manual,coopSnapshot=false){
  if(window.Coop?.active&&!coopSnapshot){if(manual)Coop.manual();return false;}
  if(!gameStarted)return;
  try{
    // Blocs modifiés : différentiel vs génération procédurale
    var blockDiff={};
    chunks.forEach(function(data,key){
      var parts=key.split(','),cx=parseInt(parts[0]),cz=parseInt(parts[1]);
      // Regénérer le chunk de référence pour comparer
      var ref=new Uint8Array(CHUNK_SIZE*CHUNK_HEIGHT*CHUNK_SIZE);
      // On ne peut pas regénérer facilement ici — sauvegarder chunks modifiés via _modifiedBlocks
    });

    var save={
      v:1,
      t:Date.now(),
      // Joueur
      px:Math.round(player.pos.x*10)/10,
      py:Math.round(player.pos.y*10)/10,
      pz:Math.round(player.pos.z*10)/10,
      pyaw:Math.round(player.yaw*100)/100,
      ppitch:Math.round(player.pitch*100)/100,
      // Stats
      hp:player.hp,food:player.food,thirst:player.thirst,
      stamina:player.stamina,temp:player.temp,
      // Cycle jour/nuit
      dayTime:Math.round(dayTime),
      spawn:_spawnPoint.x!==null?{x:_spawnPoint.x,y:_spawnPoint.y||null,z:_spawnPoint.z,bx:_spawnPoint.bx,by:_spawnPoint.by,bz:_spawnPoint.bz,kind:_spawnPoint.kind}:null,
      wreck:Airwreck.enabled,
      worldSpawn:_worldSpawn.x!==null?{x:_worldSpawn.x,y:_worldSpawn.y,z:_worldSpawn.z}:null,
      // Inventaire
      inv:INV.map(function(s){return{i:s.id,q:s.qty,a:s.ammo||0};}),
      bags:{pouch:_hasPouch?1:0,pouchAmmo:_pouchAmmo,quiver:_hasQuiver?1:0,quiverAmmo:_quiverAmmo},
      equip:{
        left:{i:EQUIP.left.id,q:EQUIP.left.qty},
        chest:{i:EQUIP.chest.id,q:EQUIP.chest.qty,d:EQUIP.chest.durability||0},
        bag:{i:EQUIP.bag.id,q:EQUIP.bag.qty},
        right:{i:EQUIP.right.id,q:EQUIP.right.qty}
      },
      slot:selectedSlot,
      // Blocs modifiés (différentiel)
      blocks:coopSnapshot?[]:_serializeModifiedBlocks(),
      // Mode de jeu
      mode:(gameMode==='creative'?'creative':'survival'),
      // Seed
      seed:SEED,
      chests:serializeChests(),
      doors:_doorState||{},
      builds:{d:_buildDir,r:_buildRoot,w:_buildWin,b:_blockDir},
      openedChests:(function(){var a=[];if(_openedChests)_openedChests.forEach(function(k){a.push(k);});return a;})()
    };
    if(coopSnapshot){delete save.builds;delete save.doors;return save;}
    const raw=JSON.stringify(save);
    _ls.set(SAVE_KEY,raw);
    if(_ls.get(SAVE_KEY,null)!==raw)throw new Error('Écriture de la sauvegarde impossible');
    var slotIdx=SOLO_SLOTS.indexOf(SAVE_KEY);
    if(slotIdx>=0){
      var meta=partiesMeta();
      meta.solo[slotIdx]={last:Date.now(),mode:save.mode};
      writePartiesMeta(meta);
    }
    if(manual)showSaveIndicator('💾 Sauvegardé!');
    else showSaveIndicator('💾 Sauvegarde auto...');
    return true;
  }catch(e){
    console.warn('Save failed:',e);
    showSaveIndicator('Échec de sauvegarde · Vérifie ton stockage');
    return false;
  }
}

// Sauvegarder les blocs modifiés par rapport à la génération
var _modifiedBlocks={};  // 'wx,wy,wz' -> blockType
var _origSetBlock=null;

function _patchSetBlockForSave(){
  // Intercepter setBlock pour tracker les modifications
  // On compare chaque setBlock avec la valeur générée
  _modifiedBlocksEnabled=true;
}
var _modifiedBlocksEnabled=false;

function trackBlockChange(wx,wy,wz,newType){
  if(!_modifiedBlocksEnabled)return;
  _modifiedBlocks[wx+','+wy+','+wz]=newType;
  if(window.Coop?.active)Coop.dirty(wx,wy,wz);
}

function _serializeModifiedBlocks(){
  var arr=[];
  for(var k in _modifiedBlocks){
    var p=k.split(',');
    arr.push([parseInt(p[0]),parseInt(p[1]),parseInt(p[2]),_modifiedBlocks[k]]);
  }
  // Limiter à 5000 blocs max pour localStorage
  if(arr.length>5000)arr=arr.slice(-5000);
  return arr;
}

function hasSave(key=SAVE_KEY){
  try{
    var raw=_ls.get(key,null);
    if(!raw||raw.length<10)return false;
    var parsed=JSON.parse(raw);
    return parsed&&parsed.v===1&&parsed.px!==undefined;
  }catch(e){return false;}
}

function loadGame(snapshot){
  try{
    var save=snapshot||JSON.parse(_ls.get(SAVE_KEY,null));
    if(!save||save.v!==1)return false;
    Airwreck.enabled=save.wreck===true&&!Coop.active;
    if(save.seed!==undefined&&save.seed!==null)SEED=save.seed;

    // Restaurer position
    player.pos.set(save.px||0,save.py||70,save.pz||0);
    player.vel.set(0,0,0);
    if(save.pyaw!==undefined)player.yaw=save.pyaw;
    if(save.ppitch!==undefined)player.pitch=save.ppitch;

    // Restaurer stats
    if(save.hp!==undefined)player.hp=save.hp;
    if(save.food!==undefined)player.food=save.food;
    if(save.thirst!==undefined)player.thirst=save.thirst;
    if(save.stamina!==undefined)player.stamina=save.stamina;
    if(save.temp!==undefined)player.temp=save.temp;

    // Restaurer cycle jour/nuit
    if(save.dayTime!==undefined)dayTime=save.dayTime;
    if(save.spawn&&save.spawn.x!==undefined){_spawnPoint.x=save.spawn.x;_spawnPoint.y=save.spawn.y||null;_spawnPoint.z=save.spawn.z;_spawnPoint.bx=save.spawn.bx;_spawnPoint.by=save.spawn.by;_spawnPoint.bz=save.spawn.bz;_spawnPoint.kind=save.spawn.kind;}
    if(save.worldSpawn&&save.worldSpawn.x!==undefined){_worldSpawn={x:save.worldSpawn.x,y:save.worldSpawn.y,z:save.worldSpawn.z};}
    else if(_worldSpawn.x===null){_worldSpawn={x:player.pos.x,y:player.pos.y,z:player.pos.z};}

    // Restaurer mode (anciennes sauvegardes sans champ = Survie)
    gameMode=(save.mode==='creative')?'creative':'survival';
    if(gameMode==='creative'){
      player.food=player.maxFood;player.thirst=player.maxThirst;
      player.stamina=player.maxStamina;player.temp=10;
    }
    if(typeof _flyActive!=='undefined')_flyActive=false;
    if(typeof syncModeButtons==='function')syncModeButtons();

    // Restaurer inventaire
    if(save.inv){
      for(var i=0;i<Math.min(save.inv.length,INV.length);i++){
        INV[i]={id:save.inv[i].i||0,qty:save.inv[i].q||0,ammo:save.inv[i].a||0};
      }
    }
    if(save.bags){
      _hasPouch=!!save.bags.pouch;_pouchAmmo=save.bags.pouchAmmo||0;
      _hasQuiver=!!save.bags.quiver;_quiverAmmo=save.bags.quiverAmmo||0;
    }
    migrateBagsFromInv();
    // Restaurer équipement
    if(save.equip){
      if(save.equip.left)EQUIP.left={id:save.equip.left.i||0,qty:save.equip.left.q||0};
      if(save.equip.chest)EQUIP.chest={id:save.equip.chest.i||0,qty:save.equip.chest.q||0,durability:save.equip.chest.d||0};
      if(save.equip.bag)EQUIP.bag={id:save.equip.bag.i||0,qty:save.equip.bag.q||0};
      if(save.equip.right)EQUIP.right={id:save.equip.right.i||0,qty:save.equip.right.q||0};
    }
    if(save.slot!==undefined)selectedSlot=save.slot;

    // Restaurer blocs modifiés dans le dictionnaire — genChunk les appliquera automatiquement
    if(save.blocks&&save.blocks.length){
      for(var b=0;b<save.blocks.length;b++){
        var bl=save.blocks[b];
        if(bl&&bl.length>=4){
          _modifiedBlocks[bl[0]+','+bl[1]+','+bl[2]]=bl[3];
        }
      }
    }

    if(save.chests)deserializeChests(save.chests);
    if(save.doors)_doorState=save.doors;
    if(save.builds){
      _buildDir=save.builds.d||save.builds.dir||{};
      _buildRoot=save.builds.r||save.builds.root||{};
      _buildWin=save.builds.w||save.builds.win||{};
      _blockDir=save.builds.b||{};
    }
    inferMissingBuildMeta();
    rebuildBuildCellsFromRoot();
    if(save.openedChests&&_openedChests){
      save.openedChests.forEach(function(k){_openedChests.add(k);});
    }
    if(save.chests){
      for(var ck in save.chests){if(_openedChests)_openedChests.add(ck);}
    }
    return true;
  }catch(e){console.warn('Load failed:',e);return false;}
}

function deleteSave(){
  if(window.Coop?.active)return;
  _ls.set(SAVE_KEY,'');
  _modifiedBlocks={};
  showSaveIndicator('🗑 Partie supprimée');
}

function updateAutoSave(dt){
  if(!gameStarted)return;
  _autoSaveTimer+=dt;
  if(_autoSaveTimer>=1800){// 30 minutes
    _autoSaveTimer=0;
    saveGame(false);
  }
}

// Sauvegarder aussi quand on quitte la page
var _ccBtn=document.getElementById('chest-close-btn');
if(_ccBtn)_ccBtn.addEventListener('pointerdown',function(e){e.stopPropagation();closePlayerChest();});
document.getElementById('chest-modal').addEventListener('pointerdown',function(e){if(e.target===this)closePlayerChest();});

window.addEventListener('beforeunload',function(){
  if(gameStarted)saveGame(false);
});


