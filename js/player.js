// ═══════════════════════════════════════════════════════
//  SURVIVAL & PLAYER
// ═══════════════════════════════════════════════════════
var player={
  pos:new THREE.Vector3(8,CHUNK_HEIGHT,8),vel:new THREE.Vector3(),
  onGround:false,coyoteTime:0,jumpBuffer:0,yaw:0,pitch:0,
  // Santé
  hp:14,maxHp:14,
  // Faim (diminue lentement, plus vite si froid/combat/sprint)
  food:14,maxFood:14,
  // Soif (diminue plus vite que la faim)
  thirst:14,maxThirst:14,
  // Endurance (diminue en sprintant, sautant, combattant, minant)
  stamina:14,maxStamina:14,
  air:20,maxAir:20,_drownT:0,
  // Température (0=glacial, 7=normal, 14=chaud) — cible: 7
  temp:10,maxTemp:14,
  fallVelPeak:0,wasOnGround:false
};

// The same meters serve the compact HUD and the expanded readout.
const fieldHud=document.getElementById('field-hud');
const vitalsToggle=document.getElementById('vitals-toggle');
const vitalRows={};
function paintVital(id,value,max,visible,warning=false){
  const row=vitalRows[id]||(vitalRows[id]=document.getElementById(id+'-row'));
  const pct=Math.max(0,Math.min(100,Math.round(100*value/max)));
  const state=pct+':'+visible+':'+warning;
  if(row._meterState===state)return;
  row._meterState=state;
  row.style.setProperty('--level',pct+'%');
  row.classList.toggle('relevant',visible);
  row.classList.toggle('danger',warning);
  row.setAttribute('aria-valuenow',String(pct));
  const readout=id==='temp'?(value<=4?'Froid':value>=12?'Chaud':'Stable'):pct+' %';
  row.querySelector('b').textContent=readout;
  row.setAttribute('aria-valuetext',readout);
}
function drawAir(){
  const p=player;
  const underwater=p.air<p.maxAir||!!(gameStarted&&typeof isInWater==='function'&&isInWater(p.pos.x,p.pos.y-.15,p.pos.z));
  paintVital('air',p.air,p.maxAir,underwater,p.air<=p.maxAir*.25);
  // Cold can drain stamina independently of the usual regeneration ticks.
  paintVital('stamina',p.stamina,p.maxStamina,p.stamina<p.maxStamina,p.stamina<=3);
  const warning=(player_bleeding>0?1:0)|(player_poisoned>0?2:0)|(player_sick>0?4:0);
  if(fieldHud._warning!==warning){
    fieldHud._warning=warning;
    document.getElementById('vital-warning').textContent=[
      warning&1?'Saignement':'',warning&2?'Poison':'',warning&4?'Maladie':''
    ].filter(Boolean).join(' · ');
  }
}
function updateBars(){
  const p=player;
  fieldHud.classList.toggle('creative',isCreative());
  paintVital('hearts',p.hp,p.maxHp,true,p.hp<=4);
  paintVital('food',p.food,p.maxFood,p.food<=p.maxFood*.4,p.food<=2);
  paintVital('thirst',p.thirst,p.maxThirst,p.thirst<=p.maxThirst*.4,p.thirst<=2);
  paintVital('temp',p.temp,p.maxTemp,p.temp<=4||p.temp>=12,p.temp<=2||p.temp>=12);
  drawAir();
}
function showFieldDetails(open){
  document.body.classList.toggle('hud-details',open);
  vitalsToggle.setAttribute('aria-expanded',String(open));
  if(open)updateBars();
}
function toggleFieldDetails(){
  if(gameStarted&&!HUD_EDIT_MODE&&!optionsPanel.open&&!invOpen)
    showFieldDetails(!document.body.classList.contains('hud-details'));
}
vitalsToggle.addEventListener('click',toggleFieldDetails);
document.addEventListener('keydown',e=>{
  if(e.code==='KeyH'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)toggleFieldDetails();
});
document.addEventListener('pointerdown',e=>{
  if(document.body.classList.contains('hud-details')&&!e.target.closest?.('#field-hud,#block-arrows'))
    showFieldDetails(false);
},true);
document.getElementById('btn-hud-edit').addEventListener('pointerdown',()=>showFieldDetails(false));

// ── Mode de jeu Survie / Créatif ───────────────────────────
function syncModeButtons(){
  var crea=(typeof isCreative==='function'&&isCreative());
  var mh=document.getElementById('mode-hud');
  if(mh)mh.textContent=crea?'✈️ Créatif':'⚔️ Survie';
}
function setGameMode(mode){
  var next=(mode==='creative')?'creative':'survival';
  var changed=(next!==gameMode);
  gameMode=next;
  if(changed){
    // Dans les deux sens, les jauges repartent au plein (température neutre)
    player.food=player.maxFood;player.thirst=player.maxThirst;
    player.stamina=player.maxStamina;player.temp=10;
    if(typeof _foodTimer!=='undefined')_foodTimer=0;
    if(typeof _thirstTimer!=='undefined')_thirstTimer=0;
    if(typeof _tempTimer!=='undefined')_tempTimer=0;
    if(next==='survival'){
      // Vol coupé : la gravité reprend, chute normale si on est en l'air
      if(typeof _flyActive!=='undefined')_flyActive=false;
      if(typeof _flyFallProtect!=='undefined')_flyFallProtect=false;
      player.fallVelPeak=0;
    }
    var vg=document.getElementById('cold-vignette');
    if(vg){vg.style.opacity='';vg.classList.remove('active');}
  }
  syncModeButtons();updateBars();
}
function hurtPlayer(dmg,cause,attacker){if(dmg>0)if(typeof playSoundHurt==='function')playSoundHurt();
  if(false)return;
  player.hp=Math.max(0,player.hp-dmg);updateBars();
  var vg=document.getElementById('dmg-vignette');
  if(vg){vg.classList.add('on');clearTimeout(hurtPlayer._vt);hurtPlayer._vt=setTimeout(function(){vg.classList.remove('on');},140);}
  if(typeof fbShake==='function'){if(!isMobile)fbShake(1.2);fbVibrate(12);fbPulse('hearts-row');}
  if(attacker&&attacker.pos){
    var kdx=player.pos.x-attacker.pos.x,kdz=player.pos.z-attacker.pos.z,kl=Math.sqrt(kdx*kdx+kdz*kdz)||1;
    player.vel.x+=(kdx/kl)*3.2;player.vel.z+=(kdz/kl)*3.2;
    attacker.swingTimer=0.18;
    if(typeof playSoundEnemyAttack==='function')playSoundEnemyAttack((MOB_DEF[attacker.type]&&MOB_DEF[attacker.type].label)||'');
  }
  if(player.hp<=0)killPlayer(cause);
}

// Drain endurance (appelé depuis les actions)
function drainStamina(amount){
  if(isCreative())return; // endurance illimitée en créatif
  player.stamina=Math.max(0,player.stamina-amount);updateBars();
}
// Régénération endurance au repos
var _staminaRegenTimer=0;
function regenStamina(dt){
  if(player.stamina>=player.maxStamina)return;
  _staminaRegenTimer+=dt;
  if(_staminaRegenTimer>=0.4){
    _staminaRegenTimer=0;
    player.stamina=Math.min(player.maxStamina,player.stamina+1);
    updateBars();
  }
}
// ── Paramètres ──────────────────────────────────────────────
var _ls={get:function(k,d){try{var v=localStorage.getItem(k);return v!==null?v:d;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
var SETTINGS={
  renderDist: parseInt(_ls.get('mc_renderDist', isMobile?'3':'4')),
  sensitivity: parseFloat(_ls.get('mc_sensitivity','1.0')),
  stickSensitivity: parseFloat(_ls.get('mc_stickSensitivity',_ls.get('mc_sensitivity','1.0'))),
  invertY:     _ls.get('mc_invertY','0')==='1',
  volume:      parseInt(_ls.get('mc_volume','80')),
  pixelRatio:  parseFloat(_ls.get('mc_pixelRatio', isMobile?'0.75':'1.0')),
  seed:        parseInt(_ls.get('mc_seed','0'))||0
};
if(isMobile && SETTINGS.renderDist>4) SETTINGS.renderDist=4;
if(typeof resizeRenderer==='function') resizeRenderer();

function getResScale(){
  var pr=0.75;
  if(typeof SETTINGS!=='undefined'&&SETTINGS&&SETTINGS.pixelRatio) pr=SETTINGS.pixelRatio;
  else if(!isMobile) pr=1;
  if(isMobile) return Math.max(0.45, Math.min(0.8, pr*0.72));
  return Math.max(0.5, Math.min(1.25, pr));
}
function resizeRenderer(){
  if(!renderer)return;
  var w=window.innerWidth,h=window.innerHeight,sc=getResScale();
  renderer.setPixelRatio(1);
  renderer.setSize(Math.max(1,w*sc),Math.max(1,h*sc),false);
  var cv=document.getElementById('canvas');
  if(cv){cv.style.width='100%';cv.style.height='100%';cv.style.imageRendering='pixelated';}
  camera.aspect=w/Math.max(1,h);
  camera.far=highlands?850:PERF.far;
  camera.updateProjectionMatrix();
}
function applySettings(){
  camera.far=highlands?850:PERF.far;
  RENDER_DIST=Math.max(2,Math.min(8, SETTINGS.renderDist));
  if(renderer&&renderer.setPixelRatio)
    renderer.setPixelRatio(Math.min(SETTINGS.pixelRatio||1, window.devicePixelRatio||1, isMobile?1.25:2));
  if(renderer&&renderer.setSize) renderer.setSize(window.innerWidth,window.innerHeight);
  camera.aspect=window.innerWidth/Math.max(1,window.innerHeight);
  camera.updateProjectionMatrix();
}

function saveSettings(){
  _ls.set('mc_renderDist',SETTINGS.renderDist);
  _ls.set('mc_sensitivity',SETTINGS.sensitivity);
  _ls.set('mc_stickSensitivity',SETTINGS.stickSensitivity);
  _ls.set('mc_invertY',SETTINGS.invertY?'1':'0');
  _ls.set('mc_volume',SETTINGS.volume);
  _ls.set('mc_pixelRatio',SETTINGS.pixelRatio);
  _ls.set('mc_seed',SETTINGS.seed);
}

const optionsPanel=document.getElementById('settings-panel');
const fields={renderDist:'render-dist',sensitivity:'sens',stickSensitivity:'stick',volume:'volume',pixelRatio:'pixel-ratio'};
const optionInput=id=>document.getElementById('s-'+id);
let chosenMode,committedVolume,statusTimer;
function chooseMode(mode){
  chosenMode=mode;
  for(const name of ['survival','creative'])
    optionInput('mode-'+name).setAttribute('aria-pressed',String(name===mode));
  optionInput('mode-hint').textContent=mode==='creative'?
    'Double appui sur Sauter pour voler. Maintiens Sauter pour monter ou Accroupi pour descendre.':
    'Trouve de l’eau, chasse et construis un abri pour survivre au froid et aux ennemis.';
}
function paintRange(el){
  const n=el.valueAsNumber;
  const label=el.id==='s-pixel-ratio'?Math.round(n*100):n;
  const text=label.toLocaleString('fr-FR')+el.dataset.unit;
  document.getElementById(el.id+'-val').textContent=text;
  el.setAttribute('aria-valuetext',text);
  el.style.setProperty('--fill',100*(n-el.min)/(el.max-el.min)+'%');
}
function selectCategory(tab){
  for(const button of optionsPanel.querySelectorAll('[role=tab]')){
    const current=tab===button;
    button.setAttribute('aria-selected',String(current));
    button.tabIndex=current?0:-1;
    document.getElementById(button.getAttribute('aria-controls')).hidden=!current;
  }
  optionsPanel.querySelector('.opt-pages').scrollTop=0;
}
function openSettings(){
  if(optionsPanel.open)return;
  committedVolume=SETTINGS.volume;
  for(const [key,id] of Object.entries(fields)){
    const el=optionInput(id);
    el.value=SETTINGS[key];paintRange(el);
  }
  optionInput('invert-y').checked=SETTINGS.invertY;
  optionInput('seed').value=SETTINGS.seed||'';
  optionsPanel.querySelector('.opt-session').hidden=!gameStarted;
  document.getElementById('settings-saved-msg').textContent='';
  chooseMode(gameMode);
  selectCategory(document.getElementById('opt-play'));
  optionsPanel.showModal();
}
function closeSettings(){
  SETTINGS.volume=committedVolume;
  optionsPanel.close();
}
// ── Marqueur de mort ────────────────────────────────────────
var _deathMarker=null;
var DEATH_LOOT_DURATION=1200;

// ── Brouillard de guerre ─────────────────────────────────────
var FOG_RES=4;
var FOG_W=600,FOG_H=600;
var _fogGrid=new Uint8Array(FOG_W*FOG_H);
var _fogRevealRadius=150;
var _fogMapBounds={wx0:-900,wx1:1400,wz0:-900,wz1:900};

function worldToFog(wx,wz){
  var b=_fogMapBounds;
  var fx=Math.floor((wx-b.wx0)/(b.wx1-b.wx0)*FOG_W);
  var fz=Math.floor((wz-b.wz0)/(b.wz1-b.wz0)*FOG_H);
  return{fx:Math.max(0,Math.min(FOG_W-1,fx)),fz:Math.max(0,Math.min(FOG_H-1,fz))};
}
function revealFog(wx,wz,radius){
  var b=_fogMapBounds;
  var ww=b.wx1-b.wx0,wh=b.wz1-b.wz0;
  var rPx=Math.ceil(radius/ww*FOG_W);
  var rPz=Math.ceil(radius/wh*FOG_H);
  var fp=worldToFog(wx,wz);
  for(var fz=fp.fz-rPz;fz<=fp.fz+rPz;fz++){
    for(var fx=fp.fx-rPx;fx<=fp.fx+rPx;fx++){
      if(fx<0||fx>=FOG_W||fz<0||fz>=FOG_H)continue;
      var nx=(fx-fp.fx)/rPx,nz=(fz-fp.fz)/rPz;
      if(nx*nx+nz*nz<=1)_fogGrid[fz*FOG_W+fx]=1;
    }
  }
}
function updateFogReveal(){revealFog(player.pos.x,player.pos.z,_fogRevealRadius);}
var _fogUpdateTimer=0;

function doRespawn(){
  if(document.getElementById('death-screen').style.display==='none')return;
  player.hp=player.maxHp;player.food=player.maxFood;player.thirst=player.maxThirst;
  player.stamina=player.maxStamina;player.temp=10;
  player.vel.set(0,0,0);player.fallVelPeak=0;
  if(typeof _flyActive!=='undefined')_flyActive=false;
  if(typeof _flyFallProtect!=='undefined')_flyFallProtect=false;
  _foodTimer=0;_thirstTimer=0;_tempTimer=0;_staminaRegenTimer=0;player_poisoned=0;
  player_sick=0;player_sick_intensity=0;player_bleeding=0;
  _deathMarker=null;
  spawnPlayer();updateBars();syncHotbar();
  document.getElementById('death-screen').style.display='none';
  gameStarted=true;if(!isMobile)document.getElementById('canvas').requestPointerLock();
  showPopup('Tu réapparais au camp de départ',player.pos.clone().add(new THREE.Vector3(0,2,0)));
}
function killPlayer(cause){
  if(typeof playSoundDeath==='function')playSoundDeath();
  _deathMarker=null;
  document.getElementById('death-cause').textContent=cause||'Vous avez succombé.';
  var dp=document.getElementById('death-pos');
  if(dp)dp.textContent=(_spawnPoint&&_spawnPoint.x!==null)?'Tu réapparais à ton lit / tente — inventaire conservé':'Tu réapparais au camp de départ — inventaire conservé';
  var dlm=document.getElementById('death-loot-msg');
  if(dlm)dlm.textContent='';
  document.getElementById('death-screen').style.display='flex';
  gameStarted=false;if(mouseLocked)document.exitPointerLock();
  setTimeout(doRespawn,1600);
}

// Items IDs
var ITEM_TORCH=30,ITEM_AXE_WOOD=31,ITEM_AXE_STONE=32,ITEM_AXE_IRON=33,ITEM_PICK_WOOD=34,ITEM_PICK_STONE=35,ITEM_PICK_IRON=36;
var ITEM_BOW=37,ITEM_ARROW=38,ITEM_SPEAR=39,ITEM_CLUB=40,ITEM_SLING=41,ITEM_ROPE=42,ITEM_BED=43,ITEM_BACKPACK=44;
var ITEM_FENCE=45,ITEM_DOOR=46,ITEM_STAIRS=47,ITEM_KNIFE_WOOD=48,ITEM_KNIFE_IRON=49,ITEM_GRILL=50;
var ITEM_WATER_FILTER=51,ITEM_CANTEEN=52,ITEM_CANTEEN_WATER=53,ITEM_CAMPFIRE=54,ITEM_BANDAGE=55;
var ITEM_BOAT=56,ITEM_TENT=57,ITEM_CHEST=58,ITEM_COOKED_MEAT=59,ITEM_FABRIC=60;

ITEM_TO_BLOCK[ITEM_TORCH]=B_TORCH;ITEM_TO_BLOCK[ITEM_FENCE]=B_FENCE;ITEM_TO_BLOCK[ITEM_DOOR]=B_DOOR;ITEM_TO_BLOCK[ITEM_STAIRS]=B_STAIRS;ITEM_TO_BLOCK[ITEM_CAMPFIRE]=B_CAMPFIRE;ITEM_TO_BLOCK[ITEM_CHEST]=B_CHEST;ITEM_TO_BLOCK[ITEM_GRILL]=B_GRILL;ITEM_TO_BLOCK[ITEM_TENT]=B_TENT;ITEM_TO_BLOCK[ITEM_BED]=B_BED;
ITEM_TO_BLOCK[ITEM_WALL]=B_WALL;ITEM_TO_BLOCK[ITEM_FLOOR]=B_FLOOR;ITEM_TO_BLOCK[ITEM_ROOF]=B_ROOF;ITEM_TO_BLOCK[ITEM_WALL_DOOR]=B_WALL_NARROW;
ITEM_TO_BLOCK[ITEM_WATER_COLLECTOR]=B_WATER_COLLECTOR;
ITEM_TO_BLOCK[ITEM_BERRY_SEED]=B_BERRY_BUSH;
ITEM_TO_BLOCK[ITEM_MUSHROOM_SPORE]=B_MUSHROOM_BLOCK;
ITEM_TO_BLOCK[ITEM_TREE_SEED]=B_SAPLING;

BNAMES[ITEM_TORCH]='Torche';BNAMES[ITEM_BONE]='Os';BNAMES[ITEM_AXE_WOOD]='Hache en bois';BNAMES[ITEM_AXE_STONE]='Hache en pierre';BNAMES[ITEM_AXE_IRON]='Hache en fer';BNAMES[ITEM_PICK_WOOD]='Pioche en bois';BNAMES[ITEM_PICK_STONE]='Pioche en pierre';BNAMES[ITEM_PICK_IRON]='Pioche en fer';BNAMES[ITEM_BOW]='Arc';BNAMES[ITEM_ARROW]='Flèche';BNAMES[ITEM_SPEAR]='Lance';BNAMES[ITEM_CLUB]='Massue';BNAMES[ITEM_SLING]='Lance-pierre';BNAMES[ITEM_ROPE]='Corde';BNAMES[ITEM_BED]='Lit';BNAMES[ITEM_BACKPACK]='Sac à dos';BNAMES[ITEM_WALL]='Mur de rondins';BNAMES[ITEM_FLOOR]='Plancher';BNAMES[ITEM_ROOF]='Toit';BNAMES[ITEM_WALL_DOOR]='Mur 1x2';
BNAMES[B_WALL]='Mur de rondins';BNAMES[B_FLOOR]='Plancher';BNAMES[B_ROOF]='Toit';BNAMES[B_WALL_NARROW]='Mur 1x2';
BNAMES[ITEM_FENCE]='Clôture';BNAMES[ITEM_DOOR]='Porte';BNAMES[ITEM_STAIRS]='Escalier';BNAMES[ITEM_KNIFE_WOOD]='Couteau en bois';BNAMES[ITEM_KNIFE_IRON]='Couteau en métal';BNAMES[ITEM_GRILL]='Grille de cuisson';BNAMES[ITEM_WATER_FILTER]='Filtre à eau';BNAMES[ITEM_CANTEEN]='Récipient vide';BNAMES[ITEM_CANTEEN_WATER]="Récipient d'eau";BNAMES[ITEM_CAMPFIRE]='Feu de camp';BNAMES[ITEM_BANDAGE]='Bandage';BNAMES[ITEM_BOAT]='Radeau';BNAMES[ITEM_TENT]='Tente';BNAMES[ITEM_CHEST]='Coffre';BNAMES[ITEM_COOKED_MEAT]='Viande cuite';BNAMES[ITEM_FABRIC]='Tissu';BNAMES[B_CAMPFIRE]='Feu de camp';BNAMES[B_CHEST]='Coffre';BNAMES[B_GRILL]='Grille';BNAMES[B_TENT]='Tente';BNAMES[B_BED]='Lit';BNAMES[B_WATER_COLLECTOR]="Collecteur d'eau";BNAMES[B_WATER_COLLECTOR_FULL]="Collecteur d'eau (plein)";BNAMES[ITEM_WATER_COLLECTOR]="Collecteur d'eau";BNAMES[ITEM_STEAK]='Steak';BNAMES[ITEM_WOOL]='Laine';BNAMES[ITEM_FIBER]='Fibre végétale';BNAMES[ITEM_RESIN]='Résine';BNAMES[ITEM_IRON]='Fer brut';BNAMES[ITEM_LEATHER]='Cuir';
BNAMES[ITEM_WATER_LAKE]="Eau de lac (risque)";BNAMES[ITEM_WATER_SEA]="Eau de mer (danger)";
BNAMES[ITEM_WATER_FILTERED]="Eau filtrée";BNAMES[ITEM_WATER_RAIN]="Eau de pluie";
BNAMES[ITEM_BOWL]='Bol en bois';BNAMES[ITEM_BOWL_WATER]="Bol d'eau";BNAMES[ITEM_HERB]='Herbe médicinale';
BNAMES[B_HERB_BLOCK]='Herbe médicinale';BNAMES[B_NETTLES]='Ortie';
BNAMES[ITEM_FUR_COAT]='Manteau de fourrure';
BNAMES[ITEM_LEATHER_VEST]='Veste de cuir';
BNAMES[ITEM_WOOL_CLOAK]='Cape en laine';
BNAMES[B_STUMP]='Souche';BNAMES[B_SAPLING]='Pousse d\'arbre';
BNAMES[ITEM_TREE_SEED]='Graine d\'arbre';BNAMES[ITEM_FISHING_ROD]='Canne à pêche';
BNAMES[ITEM_ANTIDOTE]='Antidote';
BNAMES[ITEM_PEBBLE]='Caillou';
BNAMES[ITEM_PEBBLE_POUCH]='Pochette a cailloux';
BNAMES[ITEM_QUIVER]='Carquois';

var tC={t:'#d4a84b',s:'#b07830',b:'#8a5820'},sC={t:'#aaaaaa',s:'#888888',b:'#666666'},iC={t:'#dddddd',s:'#aaaaaa',b:'#888888'};
FDEF[ITEM_TORCH]={t:'#ffdd00',s:'#cc8800',b:'#4a2000'};FDEF[ITEM_AXE_WOOD]=tC;FDEF[ITEM_AXE_STONE]=sC;FDEF[ITEM_AXE_IRON]=iC;FDEF[ITEM_PICK_WOOD]=tC;FDEF[ITEM_PICK_STONE]=sC;FDEF[ITEM_PICK_IRON]=iC;FDEF[ITEM_BOW]={t:'#c8a060',s:'#7a5020',b:'#5a3010'};FDEF[ITEM_ARROW]={t:'#e8d080',s:'#888888',b:'#5a3010'};FDEF[ITEM_SPEAR]={t:'#aaaaaa',s:'#8a5820',b:'#5a3010'};FDEF[ITEM_CLUB]={t:'#6B4a10',s:'#4a2a00',b:'#2a1000'};FDEF[ITEM_SLING]={t:'#c8a060',s:'#a07840',b:'#785020'};FDEF[ITEM_ROPE]={t:'#c8a060',s:'#a07840',b:'#785020'};FDEF[ITEM_BED]={t:'#e8e8e8',s:'#cc6666',b:'#8B3010'};FDEF[B_BED]={t:'#e8e8e8',s:'#cc6666',b:'#8B3010'};FDEF[ITEM_BACKPACK]={t:'#8B6914',s:'#6B4a10',b:'#4a2a00'};FDEF[ITEM_WALL_DOOR]={t:'#6b4a26',s:'#c2a070',b:'#4a3014'};FDEF[B_WALL_NARROW]=FDEF[ITEM_WALL_DOOR];
FDEF[ITEM_WALL]={t:'#6b4a26',s:'#4a3014',b:'#c2a070'};FDEF[ITEM_FLOOR]={t:'#8a6234',s:'#6b4a26',b:'#4a3014'};FDEF[ITEM_ROOF]={t:'#6b4a26',s:'#c2a070',b:'#4a3014'};
FDEF[B_WALL]=FDEF[ITEM_WALL];FDEF[B_FLOOR]=FDEF[ITEM_FLOOR];FDEF[B_ROOF]=FDEF[ITEM_ROOF];
FDEF[ITEM_FENCE]={t:'#d4a84b',s:'#b07830',b:'#8a5820'};FDEF[ITEM_DOOR]={t:'#d4a84b',s:'#b07830',b:'#8a5820'};FDEF[ITEM_STAIRS]={t:'#d4a84b',s:'#b07830',b:'#8a5820'};FDEF[ITEM_KNIFE_WOOD]={t:'#d4a84b',s:'#888',b:'#555'};FDEF[ITEM_KNIFE_IRON]={t:'#ddd',s:'#aaa',b:'#888'};FDEF[ITEM_GRILL]={t:'#666',s:'#888',b:'#444'};FDEF[ITEM_WATER_FILTER]={t:'#4a90d9',s:'#888',b:'#333'};FDEF[ITEM_CANTEEN]={t:'#8B6914',s:'#c8a060',b:'#5a3010'};FDEF[ITEM_CANTEEN_WATER]={t:'#4a90d9',s:'#8B6914',b:'#2a5090'};FDEF[ITEM_CAMPFIRE]={t:'#ff6600',s:'#cc4400',b:'#8B5E1A'};FDEF[ITEM_BANDAGE]={t:'#fff',s:'#eee',b:'#ddd'};FDEF[ITEM_BOAT]={t:'#A0804A',s:'#7A5C2A',b:'#5a3c1a'};FDEF[ITEM_TENT]={t:'#8B6914',s:'#6B4a10',b:'#4a2a00'};FDEF[ITEM_CHEST]={t:'#A0804A',s:'#7A5C2A',b:'#5a3c1a'};FDEF[ITEM_COOKED_MEAT]={t:'#8B3010',s:'#6B2000',b:'#4a1000'};FDEF[ITEM_FABRIC]={t:'#e8e8e8',s:'#ccc',b:'#aaa'};FDEF[B_CAMPFIRE]={t:'#ff6600',s:'#cc4400',b:'#8B5E1A'};FDEF[B_CHEST]={t:'#A0804A',s:'#7A5C2A',b:'#5a3c1a'};FDEF[B_GRILL]={t:'#666',s:'#888',b:'#444'};FDEF[B_TENT]={t:'#8B6914',s:'#6B4a10',b:'#4a2a00'};FDEF[ITEM_STEAK]={t:'#8B2500',s:'#6B1A00',b:'#4a1000'};FDEF[ITEM_WOOL]={t:'#e8e8e8',s:'#cccccc',b:'#aaaaaa'};FDEF[ITEM_FIBER]={t:'#5a9e28',s:'#3d7a10',b:'#2e5e08'};FDEF[ITEM_RESIN]={t:'#c8900a',s:'#a07008',b:'#785005'};FDEF[ITEM_IRON]={t:'#d4956a',s:'#b87040',b:'#9a5828'};FDEF[ITEM_LEATHER]={t:'#8B4513',s:'#6B3010',b:'#4a2008'};
FDEF[ITEM_WATER_LAKE]={t:'#3a8ab0',s:'#1a6090',b:'#0a4070'};
FDEF[ITEM_FUR_COAT]={t:'#c8a870',s:'#a07848',b:'#785028'};
FDEF[ITEM_LEATHER_VEST]={t:'#8B4513',s:'#6B3010',b:'#4a2008'};
FDEF[ITEM_WOOL_CLOAK]={t:'#d8d0c0',s:'#b8b098',b:'#989080'};
FDEF[ITEM_FISHING_ROD]={t:'#6B4a10',s:'#4a9a48',b:'#3a7838'};
FDEF[ITEM_WATER_SEA]={t:'#1a5a9a',s:'#0a3a7a',b:'#001a5a'};
FDEF[ITEM_WATER_FILTERED]={t:'#60c8f8',s:'#2090d0',b:'#006090'};
FDEF[ITEM_WATER_RAIN]={t:'#a0d8f8',s:'#60a8d8',b:'#2078a8'};
FDEF[ITEM_BOWL]={t:'#c8a060',s:'#a07840',b:'#785020'};
FDEF[ITEM_BOWL_WATER]={t:'#3a8ab0',s:'#c8a060',b:'#785020'};
FDEF[ITEM_HERB]={t:'#50c820',s:'#308010',b:'#185000'};
FDEF[B_HERB_BLOCK]={t:'#50c820',s:'#3a8818',b:'#185000'};FDEF[B_NETTLES]={t:'#70c030',s:'#50a010',b:'#307000'};
FDEF[ITEM_ANTIDOTE]={t:'#80ff80',s:'#40c840',b:'#208020'};
// Nouvelles ressources
BNAMES[ITEM_RABBIT_MEAT]='Viande de lapin (crue)';BNAMES[ITEM_VENISON]='Venaison (crue)';
BNAMES[ITEM_CHICKEN_RAW]='Poulet (cru)';BNAMES[ITEM_FISH_RAW]='Poisson (cru)';
BNAMES[ITEM_FAT]='Graisse';BNAMES[ITEM_FEATHER]='Plume';BNAMES[ITEM_FUR]='Fourrure';
BNAMES[ITEM_COOKED_RABBIT]='Lapin rôti';BNAMES[ITEM_COOKED_VENISON]='Venaison rôtie';
BNAMES[ITEM_COOKED_CHICKEN]='Poulet rôti';BNAMES[ITEM_COOKED_FISH]='Poisson grillé';
BNAMES[ITEM_BERRY]='Baies';BNAMES[ITEM_BERRY_TOXIC]='Baies toxiques';
BNAMES[ITEM_MUSHROOM]='Champignon';BNAMES[ITEM_MUSHROOM_TOXIC]='Champignon toxique';
BNAMES[ITEM_BERRY_SEED]='Graine de baie';BNAMES[ITEM_MUSHROOM_SPORE]='Spore de champignon';
BNAMES[B_BERRY_BUSH]='Buisson de baies';BNAMES[B_BERRY_EMPTY]='Buisson (vide)';BNAMES[B_MUSHROOM_BLOCK]='Champignon';
FDEF[ITEM_RABBIT_MEAT]={t:'#e8a070',s:'#c07848',b:'#a05830'};
FDEF[ITEM_VENISON]={t:'#c04030',s:'#902010',b:'#701000'};
FDEF[ITEM_CHICKEN_RAW]={t:'#f0d080',s:'#d0a050',b:'#b07830'};
FDEF[ITEM_FISH_RAW]={t:'#80c0e8',s:'#5090b8',b:'#306088'};
FDEF[ITEM_FAT]={t:'#f0e8c0',s:'#d0c898',b:'#b0a870'};
FDEF[ITEM_FEATHER]={t:'#f8f8f8',s:'#e0e0e0',b:'#c0c0c0'};
FDEF[ITEM_FUR]={t:'#c8a870',s:'#a88050',b:'#886030'};
FDEF[ITEM_COOKED_RABBIT]={t:'#c87840',s:'#a05820',b:'#804010'};
FDEF[ITEM_COOKED_VENISON]={t:'#a03020',s:'#801800',b:'#601000'};
FDEF[ITEM_COOKED_CHICKEN]={t:'#e09040',s:'#c07020',b:'#a05010'};
FDEF[ITEM_COOKED_FISH]={t:'#a0d080',s:'#70a850',b:'#508030'};
FDEF[ITEM_BERRY]={t:'#d03070',s:'#a01050',b:'#800030'};
FDEF[ITEM_BERRY_TOXIC]={t:'#180050',s:'#300080',b:'#200060'};
FDEF[ITEM_MUSHROOM]={t:'#e0a860',s:'#c08040',b:'#a06020'};
FDEF[ITEM_MUSHROOM_TOXIC]={t:'#50a820',s:'#308000',b:'#205000'};
FDEF[ITEM_BERRY_SEED]={t:'#80a040',s:'#608020',b:'#406010'};
FDEF[ITEM_MUSHROOM_SPORE]={t:'#c0b080',s:'#a09060',b:'#806840'};
FDEF[B_BERRY_BUSH]={t:'#d03070',s:'#3a8030',b:'#206010'};
FDEF[B_BERRY_EMPTY]={t:'#2a6018',s:'#3a8030',b:'#1a4010'};
FDEF[B_MUSHROOM_BLOCK]={t:'#e0a860',s:'#f8f0e0',b:'#c09060'};

// ── Recettes ───────────────────────────────────────────────
var W=B_WOOD,S=B_STONE,P=B_GRAVEL,Fi=ITEM_FIBER,R=ITEM_RESIN,L=ITEM_WOOL,Ir=ITEM_IRON,C=ITEM_LEATHER,Ro=ITEM_ROPE,Fa=ITEM_FABRIC,Fu=ITEM_FUR;
var RECIPES=[
  {grid:[0,R,0,0,W,0,0,0,0],result:{id:ITEM_TORCH,qty:4}},
  {grid:[W,W,0,W,W,0,0,W,0],result:{id:ITEM_AXE_WOOD,qty:1}},{grid:[S,S,0,S,W,0,0,W,0],result:{id:ITEM_AXE_STONE,qty:1}},
  {grid:[W,W,W,0,W,0,0,W,0],result:{id:ITEM_PICK_WOOD,qty:1}},{grid:[S,S,S,0,W,0,0,W,0],result:{id:ITEM_PICK_STONE,qty:1}},
  {grid:[0,W,Ro,W,0,Ro,0,W,Ro],result:{id:ITEM_BOW,qty:1}},{grid:[0,S,0,0,W,0,0,Fi,0],result:{id:ITEM_ARROW,qty:8}},
  {grid:[0,S,0,0,W,0,0,W,0],result:{id:ITEM_SPEAR,qty:1}},{grid:[0,P,0,0,P,0,0,W,0],result:{id:ITEM_CLUB,qty:1}},
  {grid:[0,Fi,0,0,Fi,0,0,Fi,0],result:{id:ITEM_ROPE,qty:2}},{grid:[0,0,0,L,L,L,W,W,W],result:{id:ITEM_BED,qty:1}},
  {grid:[Fi,R,Fi,Fi,0,Fi,Fi,Fi,Fi],result:{id:ITEM_BACKPACK,qty:1}},
  {grid:[W,W,W,W,W,W,0,0,0],result:{id:ITEM_FENCE,qty:3}},{grid:[W,W,0,W,W,0,W,W,0],result:{id:ITEM_DOOR,qty:1}},{grid:[W,0,0,W,W,0,W,W,W],result:{id:ITEM_STAIRS,qty:4}},
  {grid:[0,L,0,0,L,0,0,L,0],result:{id:ITEM_FABRIC,qty:2}},{grid:[0,Ir,0,0,W,0,0,0,0],result:{id:ITEM_KNIFE_IRON,qty:1}},
  {grid:[S,S,S,W,0,W,0,0,0],result:{id:ITEM_GRILL,qty:1}},{grid:[C,Ro,C,C,0,C,0,0,0],result:{id:ITEM_CANTEEN,qty:1}},{grid:[0,S,0,0,B_COAL,0,0,0,0],result:{id:ITEM_WATER_FILTER,qty:1}},
  {grid:[W,S,W,W,W,W,0,0,0],result:{id:ITEM_CAMPFIRE,qty:1}},{grid:[0,Fi,0,0,Fa,0,0,0,0],result:{id:ITEM_BANDAGE,qty:3}},
  {grid:[W,W,W,Ro,C,Ro,W,W,W],result:{id:ITEM_BOAT,qty:1}},{grid:[Fa,W,Fa,Fa,Fa,Fa,0,0,0],result:{id:ITEM_TENT,qty:1}},{grid:[W,W,W,W,0,W,W,W,W],result:{id:ITEM_CHEST,qty:1}},
  // Vêtements
  {grid:[Fu,Fi,Fu, Fu,Fu,Fu, C,Fu,C],result:{id:ITEM_FUR_COAT,qty:1}},
  // Canne à pêche : bois + fibre + résine
  {grid:[0,0,W, 0,W,Fi, W,R,0],result:{id:ITEM_FISHING_ROD,qty:1}},
  // Lance-pierre : bois + fibre
  {grid:[W,0,W, 0,Fi,0, 0,Fi,0],result:{id:ITEM_SLING,qty:1}},
  // Hache en fer
  {grid:[Ir,Ir,0,Ir,W,0,0,W,0],result:{id:ITEM_AXE_IRON,qty:1}},
  // Pioche en fer
  {grid:[Ir,Ir,Ir,0,W,0,0,W,0],result:{id:ITEM_PICK_IRON,qty:1}},
  // Couteau en bois
  {grid:[0,S,0,0,W,0,0,0,0],result:{id:ITEM_KNIFE_WOOD,qty:1}},
  // Médicament aux herbes : herbe + fibre
  {grid:[0,ITEM_HERB,0,0,Fi,0,0,0,0],result:{id:ITEM_ANTIDOTE,qty:2}},
  // Bol en bois : bois (×4) + fibre
  {grid:[W,0,W,W,Fi,W,0,W,0],result:{id:ITEM_BOWL,qty:1}},
  // Flèches avec plumes (meilleures)
  {grid:[0,S,0,0,W,0,0,ITEM_FEATHER,0],result:{id:ITEM_ARROW,qty:8}},
  // Torches à la graisse
  {grid:[0,ITEM_FAT,0,0,W,0,0,0,0],result:{id:ITEM_TORCH,qty:4}},
  // Veste de cuir
  {grid:[C,C,C,C,0,C,C,C,C],result:{id:ITEM_LEATHER_VEST,qty:1}},
  // Cape en laine
  {grid:[L,L,L,L,Fa,L,0,L,0],result:{id:ITEM_WOOL_CLOAK,qty:1}},
  // Os → 3 flèches (pointes)
  {grid:[0,ITEM_BONE,0,0,W,0,0,Fi,0],result:{id:ITEM_ARROW,qty:6}},
  {grid:[0,W,0,W,ITEM_BOWL,W,W,W,W],result:{id:ITEM_WATER_COLLECTOR,qty:1}},
  {grid:[0,ITEM_LEATHER,0,ITEM_FIBER,ITEM_FIBER,ITEM_FIBER,0,ITEM_LEATHER,0],result:{id:ITEM_PEBBLE_POUCH,qty:1}},
  {grid:[ITEM_FEATHER,ITEM_LEATHER,0,ITEM_FIBER,ITEM_LEATHER,0,ITEM_FEATHER,ITEM_FIBER,0],result:{id:ITEM_QUIVER,qty:1}},
  {grid:[W,W,W,W,Ro,W,W,W,0],result:{id:ITEM_WALL,qty:1}},
  {grid:[W,W,W,W,Ro,W,0,0,0],result:{id:ITEM_FLOOR,qty:1}},
  {grid:[0,W,0,W,Ro,W,W,W,W],result:{id:ITEM_ROOF,qty:1}},
  {grid:[W,0,0,W,Ro,0,W,0,0],result:{id:ITEM_WALL_DOOR,qty:1}}
];

// ── Inventaire ─────────────────────────────────────────────
var INV=[];for(var _s=0;_s<14;_s++)INV.push({id:0,qty:0});
var EQUIP={left:{id:0,qty:0},bag:{id:0,qty:0},chest:{id:0,qty:0,durability:0},right:{id:0,qty:0}};
var heldItem={id:0,qty:0},invOpen=false;
function isClothing(id){return id===ITEM_FUR_COAT||id===ITEM_LEATHER_VEST||id===ITEM_WOOL_CLOAK;}
function clothingDurMax(id){if(id===ITEM_FUR_COAT)return 200;if(id===ITEM_LEATHER_VEST)return 300;if(id===ITEM_WOOL_CLOAK)return 150;return 200;}
function wearClothingFromHand(){
  var it=INV[selectedSlot];if(!it||!isClothing(it.id))return false;
  var id=it.id, old=EQUIP.chest&&EQUIP.chest.id?{id:EQUIP.chest.id,qty:1}:null;
  EQUIP.chest={id:id,qty:1,durability:clothingDurMax(id)};
  it.qty--;if(it.qty<=0){it.id=0;it.qty=0;}
  if(old){
    if(!it.id){it.id=old.id;it.qty=1;}
    else if(typeof giveItem==='function')giveItem(old.id,1);
  }
  if(typeof buildInvUI==='function'&&invOpen)buildInvUI();
  if(typeof syncHotbar==='function')syncHotbar();
  if(typeof updateEquipHud==='function')updateEquipHud();
  showPopup('🧥 Équipé !',player.pos.clone().add(new THREE.Vector3(0,1.4,0)));
  return true;
}


