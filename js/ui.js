// ════════════════════════════════════════════════════════
//  ÉDITEUR HUD — Drag & Drop des boutons mobiles
// ════════════════════════════════════════════════════════
var HUD_EDIT_MODE=false;

// Boutons déplaçables : id -> label
var HUD_BTNS={
  'joystick-zone':'🕹 Joystick',
  'btn-break':'⛏ Casser',
  'btn-jump':'⬆ Sauter',
  "btn-crouch":"S accroupir",
  'btn-place':'✋ Utiliser / Placer',
  'btn-lock':'🔒 Lock',
  'btn-inv-mobile':'🎒 Inventaire',
  'btn-map':'🗺 Carte',
  'btn-settings-hud':'⚙ Paramètres'
};

// Clé localStorage
var HUD_STORAGE_KEY='mc_hud_positions';

function saveHudPositions(){
  var data={};
  for(var id in HUD_BTNS){
    var el=document.getElementById(id);
    if(!el)continue;
    data[id]={left:el.style.left,top:el.style.top,right:el.style.right,bottom:el.style.bottom};
  }
  _ls.set(HUD_STORAGE_KEY,JSON.stringify(data));
}

function clearHudPosition(el){
  for(const key of ['position','left','top','right','bottom'])el.style[key]='';
}

// Les anciennes sauvegardes pouvaient détacher les quatre boutons du groupe
// même sans déplacement. Conserver les positions valides sans écraser la sauvegarde.
function fitMobileHud(){
  if(!isMobile||HUD_EDIT_MODE)return;
  const ids=['btn-break','btn-jump','btn-crouch','btn-place'];
  const controls=ids.map(id=>document.getElementById(id));
  if(!controls.some(el=>el.style.position==='fixed'))return;
  const bar=document.getElementById('hotbar').getBoundingClientRect();
  const gauges=document.getElementById('survival-bars').getBoundingClientRect();
  const bounds=controls.map(el=>el.getBoundingClientRect());
  const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  if(bounds.some((r,i)=>r.left<0||r.right>innerWidth||r.top<0||r.bottom>bar.top-22||
      overlaps(r,gauges)||bounds.slice(i+1).some(other=>overlaps(r,other)))){
    controls.forEach(clearHudPosition);
  }
}
window.addEventListener('resize',()=>requestAnimationFrame(fitMobileHud));

function loadHudPositions(){
  try{
    var raw=_ls.get(HUD_STORAGE_KEY,null);
    if(!raw)return;
    var data=JSON.parse(raw);
    for(var id in data){
      var el=document.getElementById(id);
      if(!el)continue;
      var p=data[id];
      if(!p||![p.top,p.left,p.right,p.bottom].some(v=>v&&v!=='auto'))continue;
      // Passer en position fixed absolue
      el.style.position='fixed';
      if(p.left){el.style.left=p.left;el.style.right='auto';}
      if(p.top){el.style.top=p.top;el.style.bottom='auto';}
      if(p.right&&!p.left){el.style.right=p.right;}
      if(p.bottom&&!p.top){el.style.bottom=p.bottom;}
    }
  }catch(e){}
}

function resetHudPositions(){
  _ls.set(HUD_STORAGE_KEY,'{}');
  // Remettre les positions par défaut sans reload
  for(var rid in HUD_BTNS){
    var rel=document.getElementById(rid);
    if(!rel)continue;
    rel.style.left='';rel.style.top='';rel.style.right='';rel.style.bottom='';rel.style.position='';
  }
  exitHudEdit();
  showPopup('↩ HUD réinitialisé',player.pos?player.pos.clone().add(new THREE.Vector3(0,2,0)):new THREE.Vector3(0,5,0));
}

// ── Neutralisation des actions pendant l'édition ──────────
// Les actions des boutons sont sur pointerdown (touchstart pour le
// joystick) : elles partaient avant/avec l'ancien drag touchstart.
// Ici, en mode édition, tout événement visant un bouton déplaçable est
// intercepté en phase capture sur document, avant les handlers du jeu,
// et le déplacement est géré en pointer events par l'éditeur lui-même.
// Les contrôles de la barre d'édition ne sont pas dans HUD_BTNS : intacts.
var _hudDrag=null,_hudLockedSave=null,_hudRaisedParents=[];

function _hudElOf(target){
  while(target&&target!==document.body){
    if(target.id&&HUD_BTNS[target.id])return target;
    target=target.parentElement;
  }
  return null;
}

// Couper toute action en cours (bouton maintenu en entrant/sortant
// d'édition) pour ne pas laisser d'état collé : saut, joystick,
// caméra, casse, placement répété, charge fronde/arc (annulée, pas tirée).
function _hudResetActions(){
  jumpHeld=false;
  if(typeof player!=='undefined'&&player)player.jumpBuffer=0;
  if(typeof joystick!=='undefined'){joystick.active=false;joystick.dx=0;joystick.dy=0;}
  var knob=document.getElementById('joystick-knob');
  if(knob)knob.style.transform='translate(-50%,-50%)';
  if(typeof camTouches!=='undefined')camTouches={};
  if(typeof stopBreaking==='function')stopBreaking();
  if(typeof placeTimer!=='undefined'&&placeTimer){clearInterval(placeTimer);placeTimer=null;}
  if(typeof cancelAim==='function')cancelAim();
  else{
    if(typeof _slingActive!=='undefined'&&_slingActive){_slingCharge=0;slingRelease(true);}
    if(typeof _bowActive!=='undefined'&&_bowActive){_bowCharge=0;bowRelease(true);}
  }
  if(typeof _mouseRightDown!=='undefined')_mouseRightDown=false;
}

function _hudStop(e){
  if(e.cancelable)e.preventDefault();e.stopPropagation();
  if(e.stopImmediatePropagation)e.stopImmediatePropagation();
}

// touch/mouse/click : bloqués sur les boutons déplaçables en édition
// (le drag passe par les pointer events ci-dessous).
function _hudBlock(e){
  if(!HUD_EDIT_MODE)return;
  if(_hudElOf(e.target))_hudStop(e);
}

function _hudPointerDown(e){
  if(!HUD_EDIT_MODE)return;
  var el=_hudElOf(e.target);
  if(!el)return;
  _hudStop(e);
  if(_hudDrag)return; // un seul drag à la fois
  var rect=el.getBoundingClientRect();
  // Passer en position absolue fixed
  el.style.position='fixed';
  el.style.right='auto';el.style.bottom='auto'; // sinon le right/bottom CSS étire les éléments à taille auto (flèches)
  el.style.left=rect.left+'px';
  el.style.top=rect.top+'px';
  _hudDrag={el:el,id:e.pointerId,offX:e.clientX-rect.left,offY:e.clientY-rect.top,w:rect.width,h:rect.height};
}

function _hudPointerMove(e){
  if(!HUD_EDIT_MODE)return;
  if(_hudElOf(e.target)||(_hudDrag&&e.pointerId===_hudDrag.id))_hudStop(e);
  if(!_hudDrag||e.pointerId!==_hudDrag.id)return;
  var nx=Math.max(0,Math.min(window.innerWidth-_hudDrag.w,e.clientX-_hudDrag.offX));
  var ny=Math.max(0,Math.min(window.innerHeight-_hudDrag.h,e.clientY-_hudDrag.offY));
  _hudDrag.el.style.left=nx+'px';_hudDrag.el.style.top=ny+'px';
}

function _hudPointerEnd(e){
  if(!HUD_EDIT_MODE)return;
  if(_hudElOf(e.target)||(_hudDrag&&e.pointerId===_hudDrag.id))_hudStop(e);
  if(_hudDrag&&e.pointerId===_hudDrag.id)_hudDrag=null;
}

document.addEventListener('pointerdown',_hudPointerDown,true);
document.addEventListener('pointermove',_hudPointerMove,true);
document.addEventListener('pointerup',_hudPointerEnd,true);
document.addEventListener('pointercancel',_hudPointerEnd,true);
['touchstart','touchmove','touchend','touchcancel','mousedown','mousemove','mouseup','click'].forEach(function(t){
  document.addEventListener(t,_hudBlock,true);
});

function enterHudEdit(){
  HUD_EDIT_MODE=true;
  _hudDrag=null;
  _hudResetActions();
  // Joystick verrouillé (avance auto) : pause pendant l'édition, restauré à la sortie
  if(typeof _jLocked!=='undefined'&&_jLocked){
    _hudLockedSave={dx:_jLockedDx,dy:_jLockedDy};_jLockedDx=0;_jLockedDy=0;
  }
  document.getElementById('hud-edit-overlay').classList.add('active');
  document.getElementById('hud-edit-bar').classList.add('active');
  _hudRaisedParents=[];
  for(var id in HUD_BTNS){
    var el=document.getElementById(id);
    if(!el)continue;
    el.classList.add('hud-draggable');
    el.style.pointerEvents='all';
    // Au-dessus de l'overlay (90), sous la barre d'édition (96), sinon
    // les flèches ◄►, recouvertes par la barre, sont indéplaçables.
    if(el._hudPrevZ===undefined)el._hudPrevZ=el.style.zIndex;
    if(getComputedStyle(el).position==='static')el.style.position='relative';
    el.style.zIndex='95';
    var p=el.parentElement;
    while(p&&p!==document.body){
      if(getComputedStyle(p).position!=='static'&&_hudRaisedParents.indexOf(p)<0){
        p._hudPrevZ=p.style.zIndex;p.style.zIndex='95';_hudRaisedParents.push(p);
      }
      p=p.parentElement;
    }
  }
}

function exitHudEdit(){
  HUD_EDIT_MODE=false;
  _hudDrag=null;
  _hudResetActions();
  if(_hudLockedSave&&typeof _jLocked!=='undefined'&&_jLocked){
    _jLockedDx=_hudLockedSave.dx;_jLockedDy=_hudLockedSave.dy;
  }
  _hudLockedSave=null;
  document.getElementById('hud-edit-overlay').classList.remove('active');
  document.getElementById('hud-edit-bar').classList.remove('active');
  for(var id in HUD_BTNS){
    var el=document.getElementById(id);
    if(!el)continue;
    el.classList.remove('hud-draggable');
    if(el._hudPrevZ!==undefined){el.style.zIndex=el._hudPrevZ;delete el._hudPrevZ;}
  }
  for(var i=0;i<_hudRaisedParents.length;i++){
    var p=_hudRaisedParents[i];
    p.style.zIndex=p._hudPrevZ||'';delete p._hudPrevZ;
  }
  _hudRaisedParents=[];
  fitMobileHud();
}

// Boutons éditeur
document.addEventListener('DOMContentLoaded',function(){},false);
(function(){
  var btnEdit=document.getElementById('btn-hud-edit');
  if(btnEdit)btnEdit.addEventListener('pointerdown',function(e){e.stopPropagation();enterHudEdit();});
  var btnSave=document.getElementById('btn-hud-save');
  if(btnSave)btnSave.addEventListener('pointerdown',function(e){e.stopPropagation();saveHudPositions();exitHudEdit();showPopup('✅ HUD sauvegardé!',player.pos?player.pos.clone().add(new THREE.Vector3(0,2,0)):new THREE.Vector3(0,5,0));});
  var btnReset=document.getElementById('btn-hud-reset');
  if(btnReset)btnReset.addEventListener('pointerdown',function(e){e.stopPropagation();resetHudPositions();});
  var btnClose=document.getElementById('btn-hud-close');
  if(btnClose)btnClose.addEventListener('pointerdown',function(e){e.stopPropagation();exitHudEdit();});
})();

// Afficher le bouton d'édition HUD au démarrage du jeu (mobile)
function showHudEditBtn(){
  var el=document.getElementById('btn-hud-edit');
  if(el&&isMobile)el.classList.add('visible');
  loadHudPositions();
  requestAnimationFrame(fitMobileHud);
}


// ════════════════════════════════════════════════════════
//  FEEDBACK MANAGER — visuel + son + physique
// ════════════════════════════════════════════════════════
var FB={
  shake:0,
  particles:[],
  drops:[],
  flashes:[],
  envT:0,
  swingLock:0,
  lastMat:null
};
var _fbGroup=null;
function _fbInit(){
  if(_fbGroup)return;
  _fbGroup=new THREE.Group();
  scene.add(_fbGroup);
}

function fbShake(mag){
  FB.shake=Math.max(FB.shake, mag||1);
}
function fbVibrate(ms){
  try{if(navigator.vibrate)navigator.vibrate(ms||10);}catch(e){}
}
// Pool successive pickups of the same item, with a maximum of three lines.
function fbToast(text,item=0,amount=0){
  const host=document.getElementById('fb-toasts');
  if(!host)return;
  let row=Array.from(host.children).find(n=>item?n._item===item:n._label===text&&!n._item);
  if(!row){
    row=document.createElement('div');row.className='fb-toast';
    row._item=item;row._label=text;row._amount=0;
    if(item){
      const icon=document.createElement('canvas');
      paintItemToCanvas(icon,item,32);
      row.appendChild(icon);
    }
    const label=document.createElement('span');label.textContent=text;
    row.appendChild(label);
    row._count=document.createElement('b');row.appendChild(row._count);
    host.appendChild(row);
    if(host.children.length>3)host.firstElementChild.remove();
  }
  row._amount+=amount;
  if(item)row._count.textContent='+'+row._amount;
  clearTimeout(row._fade);clearTimeout(row._remove);
  row.classList.remove('leaving');
  row._fade=setTimeout(()=>row.classList.add('leaving'),1350);
  row._remove=setTimeout(()=>row.remove(),1600);
}

function fbPulse(id){
  var el=document.getElementById(id);if(!el)return;
  el.classList.remove('fb-pulse');void el.offsetWidth;el.classList.add('fb-pulse');
}
function fbPopEl(el){
  if(!el)return;
  el.classList.remove('fb-pop');void el.offsetWidth;el.classList.add('fb-pop');
}

function fbMat(b){
  if(b===B_WOOD||b===B_FENCE||b===B_DOOR||b===B_STAIRS||b===B_STUMP||b===B_CHEST)return'wood';
  if(b===B_LEAF||b===B_SAPLING||b===B_BERRY_BUSH||b===B_HERB_BLOCK||b===B_NETTLES||b===B_MUSHROOM_BLOCK)return'leaf';
  if(b===B_COAL||b===B_IRON)return'ore';
  if(b===B_STONE||b===B_GRAVEL)return'stone';
  if(b===B_GRASS||b===B_DIRT)return'dirt';
  if(b===B_SAND||b===B_SNOW)return'sand';
  if(b===B_CAMPFIRE||b===B_TORCH||b===B_GRILL)return'fire';
  return'stone';
}
function fbColors(kind){
  if(kind==='wood')return[0x7A5C2A,0xC09050,0x5a3c1a];
  if(kind==='leaf')return[0x3A9020,0x6ad040,0x2E7818];
  if(kind==='ore')return[0x8a7060,0xffe080,0xc87840];
  if(kind==='stone')return[0x888888,0x555555,0xaaaaaa];
  if(kind==='dirt')return[0x8B5E1A,0x6abf3a,0x5a4010];
  if(kind==='sand')return[0xE2D06E,0xD4C45A,0xf0e8b0];
  if(kind==='fire')return[0xff6600,0xffcc44,0xcc2200];
  if(kind==='blood')return[0xaa2020,0xff6644,0x6a1010,0xcc0000];
  if(kind==='spark')return[0xffee88,0xffffff,0xffaa44];
  return[0x888888,0x555555,0xcccccc];
}

function fbSpawnParticles(x,y,z,kind,n,extra){
  _fbInit();
  extra=extra||{};
  var cols=fbColors(kind);
  n=Math.min(n||8, isMobile?8:18);
  if(FB.particles.length>(PERF.maxParticles)){
    var old=FB.particles.shift();
    if(old.mesh&&_fbGroup)_fbGroup.remove(old.mesh);
  }
  for(var i=0;i<n;i++){
    var sz=extra.big?0.14+Math.random()*0.1:0.06+Math.random()*0.08;
    var col=cols[i%cols.length];
    var mesh=new THREE.Mesh(new THREE.BoxGeometry(sz,sz,sz), new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:1}));
    var vx=(Math.random()-0.5)*(extra.spread||3.2);
    var vy=1.6+Math.random()*2.4+(extra.up||0);
    var vz=(Math.random()-0.5)*(extra.spread||3.2);
    mesh.position.set(x+(Math.random()-0.5)*0.35, y+(Math.random()-0.5)*0.35, z+(Math.random()-0.5)*0.35);
    _fbGroup.add(mesh);
    FB.particles.push({mesh:mesh,vx:vx,vy:vy,vz:vz,life:0.45+Math.random()*0.45,max:0.9,g:extra.float?-2.2:-14,spin:(Math.random()-0.5)*8});
  }
}

function fbFlash(x,y,z,color,life){
  _fbInit();
  var m=new THREE.Mesh(new THREE.BoxGeometry(1.04,1.04,1.04), new THREE.MeshBasicMaterial({color:color||0xffffff,transparent:true,opacity:0.28}));
  m.position.set(x,y,z);
  _fbGroup.add(m);
  FB.flashes.push({mesh:m,life:life||0.09,max:life||0.09});
}

function playSoundHit(blockType){
  if(!_ac)return;
  var k=fbMat(blockType);
  if(k==='wood'){_noise(0.06,0.18,{type:'lowpass',freq:700});_beep(170+Math.random()*40,0.06,'sawtooth',0.07);}
  else if(k==='stone'){_noise(0.05,0.22,{type:'highpass',freq:400});_beep(210+Math.random()*50,0.05,'square',0.08);}
  else if(k==='dirt'){_noise(0.08,0.16,{type:'lowpass',freq:320});_beep(90,0.07,'sine',0.04);}
  else if(k==='sand'){_noise(0.09,0.12,{type:'lowpass',freq:800});}
  else if(k==='ore'){_beep(880,0.05,'sine',0.14);_beep(1320,0.07,'triangle',0.08);_noise(0.04,0.1,{type:'highpass',freq:2000});}
  else if(k==='leaf'){_noise(0.07,0.1,{type:'bandpass',freq:900});_beep(320,0.05,'sine',0.03);}
  else if(k==='fire'){_noise(0.08,0.12,{type:'bandpass',freq:600});}
  else{_noise(0.06,0.14,{type:'lowpass',freq:500});}
}
function playSoundEat(){if(!_ac)return;_noise(0.12,0.1,{type:'lowpass',freq:400});_beep(180,0.08,'sine',0.05);setTimeout(function(){_beep(140,0.07,'sine',0.04);},80);if(typeof vmStartSwing==='function')vmStartSwing('eat');}
function playSoundDrink(){if(!_ac)return;_beep(280,0.07,'sine',0.06);setTimeout(function(){_beep(220,0.09,'sine',0.05);},70);setTimeout(function(){_beep(180,0.1,'sine',0.04);},150);}
function playSoundUI(kind){
  if(!_ac)return;
  if(kind==='click'){_beep(520,0.04,'square',0.05);}
  else if(kind==='drop'){_beep(280,0.05,'square',0.05);_noise(0.04,0.06,{type:'lowpass',freq:600});}
  else if(kind==='error'){_beep(180,0.08,'square',0.08);setTimeout(function(){_beep(140,0.1,'square',0.07);},70);}
  else if(kind==='craft'){_beep(520,0.06,'sine',0.1);setTimeout(function(){_beep(780,0.08,'sine',0.1);},70);setTimeout(function(){_beep(1040,0.1,'triangle',0.08);},140);}
  else if(kind==='open'){_beep(360,0.06,'sine',0.06);_beep(520,0.08,'sine',0.04);}
  else if(kind==='close'){_beep(300,0.06,'sine',0.05);}
  else if(kind==='ding'){_beep(880,0.08,'sine',0.12);setTimeout(function(){_beep(1174,0.16,'sine',0.1);},90);}
}
function playSoundSwing(){
  emitNoise(11,'swing');
  if(!_ac)return;
  _noise(0.05,0.08,{type:'highpass',freq:800});
  _beep(140+Math.random()*40,0.05,'sawtooth',0.03);
}

function fbSwing(style){
  var id=INV[selectedSlot]&&INV[selectedSlot].id;
  var cls=style;
  if(!cls){
    if(id===ITEM_AXE_WOOD||id===ITEM_AXE_STONE||id===ITEM_AXE_IRON)cls='axe';
    else if(id===ITEM_CLUB||id===ITEM_SPEAR||id===ITEM_KNIFE_WOOD||id===ITEM_KNIFE_IRON)cls='sword';
    else if(id===ITEM_PICK_WOOD||id===ITEM_PICK_STONE||id===ITEM_PICK_IRON)cls='pick';
    else cls='punch';
  }
  if(typeof vmStartSwing==='function')vmStartSwing(cls);
  if(FB.swingLock>0)return;
  FB.swingLock=0.09;
  playSoundSwing();
}
function fbUpdateToolVM(){
  var cv=document.getElementById('tool-vm-cv');if(!cv)return;
  var id=INV[selectedSlot]&&INV[selectedSlot].id;
  if(id){drawBlockIconCanvas(cv,id);document.getElementById('tool-vm').style.opacity='1';}
  else{
    var ctx=cv.getContext('2d');ctx.clearRect(0,0,64,64);
    ctx.fillStyle='#c8a070';ctx.fillRect(22,18,20,36);
    ctx.fillStyle='#e8c8a0';ctx.fillRect(24,8,16,16);
    document.getElementById('tool-vm').style.opacity='0.85';
  }
}

function fbHit(blockType,bx,by,bz,progress){
  var k=fbMat(blockType);
  var mag=k==='ore'?1.4:k==='stone'?1.1:k==='wood'?0.9:0.6;
  fbShake(mag);
  fbVibrate(k==='ore'?16:8);
  fbSwing();
  playSoundHit(blockType);
  fbSpawnParticles(bx+0.5,by+0.5,bz+0.5,k, k==='ore'?10:6);
  fbFlash(bx+0.5,by+0.5,bz+0.5, k==='ore'?0xffe080:0xffffff, 0.07);
  if(k==='wood'){
    var h=0;
    while(h<12&&getBlock(bx,by+h,bz)===B_WOOD)h++;
    fbSpawnParticles(bx+0.5,by+h+1.2,bz+0.5,'leaf', progress>0.5?8:4, {float:true,spread:2.2,up:0.4});
    if(progress>0.55&&!breaking._creaked){breaking._creaked=true;if(typeof playSoundTreeCrack==='function')playSoundTreeCrack();fbShake(2.2);}
  }
  if(k==='ore'){
    fbSpawnParticles(bx+0.5,by+0.5,bz+0.5,'ore',6,{spread:1.6,up:1.2});
  }
}

function fbBreak(blockType,bx,by,bz){
  var k=fbMat(blockType);
  var mag=k==='ore'?3.2:k==='stone'?2.2:k==='wood'?1.8:1.2;
  fbShake(mag);
  fbVibrate(k==='ore'?24:12);
  fbSpawnParticles(bx+0.5,by+0.5,bz+0.5,k, k==='ore'?16:10, {big:true,spread:4,up:1.5});
  fbFlash(bx+0.5,by+0.5,bz+0.5,0xffffff,0.12);
  // Les quantités sont affichées au ramassage effectif.
}

function fbPlace(px,py,pz,blockId){
  playSoundPlace();
  fbShake(0.55);
  fbVibrate(6);
  fbSwing('place');
  var k=fbMat(blockId);
  fbSpawnParticles(px+0.5,py+0.5,pz+0.5,k,5,{spread:1.4,up:0.2});
  fbFlash(px+0.5,py+0.5,pz+0.5,0xffffff,0.1);
}

// Un seul couple couleur / normales pour chaque objet tenu ou lâché.
var itemTextures=new Map();
function itemSurface(id){
  if(!itemTextures.has(id)){
    const cv=document.createElement('canvas');
    paintItemToCanvas(cv,id,32);
    itemTextures.set(id,new THREE.CanvasTexture(cv,'item'));
  }
  return itemTextures.get(id);
}

// Les blocs utilisent les textures du terrain. Les coordonnées des faces
// latérales du cube sont redressées pour garder l'écorce verticale.
const dropModels=new Map();
function dropModel(id){
  if(dropModels.has(id))return dropModels.get(id);
  const solid=(id>=B_GRASS&&id<=B_IRON&&id!==B_WATER&&id!==B_LEAF)||id===B_STUMP;
  let geometry,map;
  if(solid){
    const faces=TEX[id],cv=document.createElement('canvas');
    cv.width=cv.height=64;
    const ctx=cv.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    [faces.top,faces.bot||faces.top,faces.side].forEach((tex,i)=>{
      ctx.drawImage(tex._cv,(i%2)*32,(i>>1)*32,32,32);
    });
    map=new THREE.CanvasTexture(cv,faces.side.surface||'item');
    geometry=new THREE.BoxGeometry(.32,.32,.32);
    const uv=geometry.attributes.uv.array;
    for(let i=0;i<uv.length;i+=2){
      const face=Math.floor(i/12),u=uv[i],v=uv[i+1];
      uv[i]=(face<2?u+face:v)*.5;
      uv[i+1]=(face<2?v:2-u)*.5;
    }
  }else{
    map=itemSurface(id);
    geometry=new THREE.PlaneGeometry(.42,.42);
  }
  geometry.shared=true;
  const model={geometry,material:new THREE.MeshBasicMaterial({map}),solid};
  dropModels.set(id,model);
  return model;
}

// Une seule silhouette par objet, orientée face à la caméra, même en plongée.
function orientDrops(){
  const view=camera._view.e;
  for(const drop of FB.drops){
    const m=drop.mesh.matrix;
    if(!m)continue;
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)m[i*4+j]=view[j*4+i];
    m[12]=drop.x;m[13]=drop.y;m[14]=drop.z;m[15]=1;
  }
}

function spawnWorldDrop(id,qty,x,y,z){
  if(!id||!qty)return;
  _fbInit();
  if(FB.drops.length>48){
    var old=FB.drops[0];
    if(old&&old.mesh&&_fbGroup)_fbGroup.remove(old.mesh);
    FB.drops.shift();
  }
  const model=dropModel(id);
  const mesh=new THREE.Mesh(model.geometry,model.material);
  if(!model.solid)mesh.matrix=new Float32Array(16);
  mesh.position.set(x,y,z);
  _fbGroup.add(mesh);
  var k=fbMat(id);
  var heavy=(k==='stone'||k==='ore');
  FB.drops.push({
    mesh:mesh,id:id,qty:qty,
    x:x,y:y,z:z,
    vx:(Math.random()-0.5)*1.6, vy:3.2+(heavy?0.4:1.2), vz:(Math.random()-0.5)*1.6,
    life:22, magnet:false, bounce:heavy?0.18:0.42, g:heavy?22:16,
    radius:model.solid ? .16 : .21,spin:model.solid?(Math.random()-.5)*2:0
  });
}

function fbUpdate(dt){
  _fbInit();
  if(FB.swingLock>0)FB.swingLock-=dt;
  FB.shake*=Math.exp(-dt*10);
  if(FB.shake<0.04)FB.shake=0;

  for(var i=FB.particles.length-1;i>=0;i--){
    var p=FB.particles[i];
    p.life-=dt;p.vy+=p.g*dt;
    p.mesh.position.x+=p.vx*dt;p.mesh.position.y+=p.vy*dt;p.mesh.position.z+=p.vz*dt;
    p.mesh.rotation.z=(p.mesh.rotation.z||0)+p.spin*dt;
    if(p.mesh.material)p.mesh.material.opacity=Math.max(0,p.life/p.max);
    if(p.life<=0){if(_fbGroup)_fbGroup.remove(p.mesh);FB.particles.splice(i,1);}
  }
  for(var f=FB.flashes.length-1;f>=0;f--){
    var fl=FB.flashes[f];fl.life-=dt;
    if(fl.mesh.material)fl.mesh.material.opacity=0.28*(fl.life/fl.max);
    if(fl.life<=0){if(_fbGroup)_fbGroup.remove(fl.mesh);FB.flashes.splice(f,1);}
  }

  var ppx=player.pos.x,ppy=player.pos.y-0.6,ppz=player.pos.z;
  for(var d=FB.drops.length-1;d>=0;d--){
    var dr=FB.drops[d];
    dr.life-=dt;
    var dx=ppx-dr.x,dy=ppy-dr.y,dz=ppz-dr.z;
    var dist=Math.sqrt(dx*dx+dy*dy+dz*dz);
    if(dist<2.2&&canFitItem(dr.id))dr.magnet=true;
    else if(dist<2.2)dr.magnet=false;
    if(dr.magnet){
      var sp=14;
      dr.vx=dx*sp;dr.vy=dy*sp;dr.vz=dz*sp;
      dr.x+=dr.vx*dt;dr.y+=dr.vy*dt;dr.z+=dr.vz*dt;
      if(dist<0.45){
        var took=dr.qty, left=leftoverGive(dr.id,dr.qty,true);
        if(left>=took){dr.magnet=false;dr.vx=0;dr.vz=0;continue;}
        fbToast(BNAMES[dr.id]||'Objet',dr.id,took-left);
        if(left>0){dr.qty=left;dr.magnet=false;continue;}
        playSoundPickup();

        if(_fbGroup)_fbGroup.remove(dr.mesh);
        FB.drops.splice(d,1);
        continue;
      }
    } else {
      dr.vy-=dr.g*dt;
      dr.x+=dr.vx*dt;dr.y+=dr.vy*dt;dr.z+=dr.vz*dt;
      var gy;
      (function(){
        var ix=Math.floor(dr.x),iz=Math.floor(dr.z),iy=Math.floor(dr.y);
        gy=iy-8;
        for(var yy=iy;yy>iy-10;yy--){if(typeof isSolid==='function'&&isSolid(ix,yy,iz)){gy=yy+1+dr.radius+.015;break;}}
        if(gy===iy-8)gy=(typeof getH==='function'?getH(ix,iz):dr.y-1)+1+dr.radius+.015;
      })();
      if(dr.y<gy){
        dr.y=gy;dr.vy=Math.abs(dr.vy)*dr.bounce;
        dr.vx*=0.6;dr.vz*=0.6;
        if(Math.abs(dr.vy)<0.8)dr.vy=0;
      }
    }
    dr.mesh.position.set(dr.x,dr.y,dr.z);
    dr.mesh.rotation.y=(dr.mesh.rotation.y||0)+dt*dr.spin;
    if(dr.life<=0){
      if(_fbGroup)_fbGroup.remove(dr.mesh);
      FB.drops.splice(d,1);
    }
  }

  // Feuilles d'ambiance
  FB.envT+=dt;
  if(FB.envT>0.45){
    FB.envT=0;
    var biome=(typeof getBiome==='function')?getBiome(Math.floor(player.pos.x),Math.floor(player.pos.z)):'';
    if(biome==='forest'||biome==='plain'){
      fbSpawnParticles(player.pos.x+(Math.random()-0.5)*10, player.pos.y+3+Math.random()*3, player.pos.z+(Math.random()-0.5)*10, 'leaf', 1, {float:true,spread:0.8,up:0});
    }
    if(_cookActive&&_cookFirePos){
      fbSpawnParticles(_cookFirePos.x, _cookFirePos.y+0.2, _cookFirePos.z, 'fire', 2, {float:true,spread:0.5,up:1.4});
    }
  }
}

function fbApplyCamera(){
  if(FB.shake<=0)return;
  var t=performance.now();
  var m=FB.shake*0.012;
  camera.position.x+=Math.sin(t*0.053)*m;
  camera.position.y+=Math.cos(t*0.071)*m*0.7;
  camera.position.z+=Math.sin(t*0.041)*m*0.5;
  camera.setView(camera.position, player.yaw+Math.sin(t*0.08)*m*0.15, player.pitch+Math.cos(t*0.09)*m*0.1);
}



// ════════════════════════════════════════════════════════
//  VIEWMODEL 1re personne — bras + outil animés
// ════════════════════════════════════════════════════════
var VM={ready:false,group:null,parts:{},anim:'idle',t:0,dur:0.22,style:'punch',itemId:-2,bobT:0};

function _vmTex(base,shade,hi,kind){
  var cv=document.createElement('canvas');cv.width=cv.height=16;
  var ctx=cv.getContext('2d');
  ctx.fillStyle=base;ctx.fillRect(0,0,16,16);
  ctx.fillStyle=shade;ctx.fillRect(0,0,16,4);ctx.fillRect(12,0,4,16);ctx.fillRect(0,12,16,4);
  if(hi){ctx.fillStyle=hi;ctx.fillRect(3,3,6,6);}
  return new THREE.CanvasTexture(SurfaceNoise.paint(cv,kind,775),kind);
}
function _vmBox(w,h,d,tex){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d), new THREE.MeshBasicMaterial({map:tex,depthTest:false}));
  return m;
}
function buildViewmodel(){
  if(VM.ready||typeof scene==='undefined')return;
  var skin=_vmTex('#c4a07a','#8a6048','#e0c4a0','skin');
  var cloth=_vmTex('#3d4a28','#2a3418','#5a6a38','cloth');
  var g=new THREE.Group();
  VM.parts.lUpper=_vmBox(0.10,0.22,0.10,cloth);
  VM.parts.lLower=_vmBox(0.09,0.18,0.09,skin);
  VM.parts.lHand =_vmBox(0.09,0.09,0.10,skin);
  VM.parts.rUpper=_vmBox(0.12,0.24,0.12,cloth);
  VM.parts.rLower=_vmBox(0.10,0.20,0.10,skin);
  VM.parts.rHand =_vmBox(0.10,0.10,0.12,skin);
  VM.parts.tool  =_vmBox(0.16,0.16,0.05,skin);
  var keys=['lUpper','lLower','lHand','rUpper','rLower','rHand','tool'];
  for(var i=0;i<keys.length;i++)g.add(VM.parts[keys[i]]);
  scene.add(g);
  VM.group=g;VM.ready=true;VM.itemId=-2;
}
function vmSetTool(id){
  if(!VM.ready)return;
  if(id===VM.itemId)return;
  VM.itemId=id;
  if(id)VM.parts.tool.material.map=itemSurface(id);
  VM.parts.tool.visible=!!id;
}
function vmStartSwing(style){
  if(!VM.ready)buildViewmodel();
  VM.anim='swing';VM.t=0;VM.style=style||'punch';
  VM.dur=(style==='axe'||style==='pick')?0.26:(style==='sword'?0.18:(style==='place'?0.16:(style==='eat'?0.35:0.22)));
}
function _vmApply(part,x,y,z,rx,ry,rz){
  part.position.set(x,y,z);
  part.rotation.x=rx||0;part.rotation.y=ry||0;part.rotation.z=rz||0;
}
function _vmLerp(a,b,t){return a+(b-a)*t;}
function _vmEase(t){return t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;}

function updateViewmodel(dt){
  if(_sleeping){if(VM.group)VM.group.visible=false;return;}
  if(!gameStarted)return;
  if(!VM.ready)buildViewmodel();
  if(!VM.group)return;
  VM.group.visible=true;

  // Matrice caméra exacte : les bras restent collés à l'écran quand on tourne la tête
  var yaw=player.yaw, pit=player.pitch;
  var sy=Math.sin(yaw), cy=Math.cos(yaw), sp=Math.sin(pit), cp=Math.cos(pit);
  var fx=-sy*cp, fy=sp, fz=-cy*cp;
  var rx=cy, ry=0, rz=-sy;
  var ux=sy*sp, uy=cp, uz=cy*sp;
  var px=camera.position.x, py=camera.position.y, pz=camera.position.z;
  var gm=VM.group.matrix;
  if(!gm){gm=VM.group.matrix=new Float32Array(16);}
  gm[0]=rx; gm[1]=ry; gm[2]=rz; gm[3]=0;
  gm[4]=ux; gm[5]=uy; gm[6]=uz; gm[7]=0;
  gm[8]=-fx;gm[9]=-fy;gm[10]=-fz;gm[11]=0;
  gm[12]=px;gm[13]=py;gm[14]=pz;gm[15]=1;

  // dessiner par-dessus le monde
  var arr=scene._objects,ix=arr.indexOf(VM.group);
  if(ix>=0&&ix!==arr.length-1){arr.splice(ix,1);arr.push(VM.group);}

  var id=INV[selectedSlot]?INV[selectedSlot].id:0;
  vmSetTool(id);

  // bob marche — le corps entier suit le pas
  var moving=Math.abs(player.vel.x)>0.4||Math.abs(player.vel.z)>0.4;
  VM.bobT+=(moving?dt*9:dt*1.6);
  var bob=Math.sin(VM.bobT)*(moving?0.05:0.014);
  var bobx=Math.cos(VM.bobT*0.5)*(moving?0.03:0.008);

  // animation de frappe
  var k=0;
  if(VM.anim==='swing'){
    VM.t+=dt;
    var u=Math.min(1,VM.t/VM.dur);
    if(u>=1){VM.anim='idle';k=0;}
    else{
      if(u<0.28)k=_vmEase(u/0.28)*-0.45;
      else if(u<0.55)k=_vmLerp(-0.45,1.0,_vmEase((u-0.28)/0.27));
      else k=_vmLerp(1.0,0,_vmEase((u-0.55)/0.45));
    }
  }
  var st=VM.style, punch=k;

  // Bras plus petits, coins bas de l'écran. local -Z = devant la caméra
  _vmApply(VM.parts.lUpper, -0.28+bobx, -0.38+bob, -0.38, 0.55, -0.12, -0.22);
  _vmApply(VM.parts.lLower, -0.32+bobx, -0.52+bob*0.7, -0.42, 0.35, -0.08, -0.12);
  _vmApply(VM.parts.lHand,  -0.34+bobx, -0.62+bob*0.45, -0.44, 0.2, 0, 0);

  var rxu=0.50, ryu=0.16, rzu=0.22;
  var xU=0.28+bobx, yU=-0.32+bob, zU=-0.36;
  var xL=0.34+bobx, yL=-0.46+bob*0.55, zL=-0.42;
  var xH=0.38+bobx, yH=-0.56+bob*0.35, zH=-0.48;
  var xT=0.40+bobx, yT=-0.48+bob*0.35, zT=-0.54;
  var rxt=0.95, ryt=0.22, rzt=0.16;

  if(st==='axe'||st==='pick'){
    yU+=punch*0.16; zU+=punch*-0.08; rxu+=punch*1.05; rzu+=punch*-0.45;
    yL+=punch*-0.05; zL+=punch*-0.22;
    yH+=punch*-0.14; zH+=punch*-0.32;
    yT+=punch*-0.16; zT+=punch*-0.36; rxt+=punch*1.2;
  } else if(st==='sword'){
    xU+=punch*-0.10; zU+=punch*-0.12; rzu+=punch*-1.05;
    xL+=punch*-0.14; zL+=punch*-0.24;
    xH+=punch*-0.16; zH+=punch*-0.34; yH+=punch*0.05;
    xT+=punch*-0.18; zT+=punch*-0.38; rzt+=punch*-1.2;
  } else if(st==='place'){
    zU+=punch*-0.10; zL+=punch*-0.16; zH+=punch*-0.20; zT+=punch*-0.22;
    yH+=punch*0.06;
  } else if(st==='eat'){
    xU+=punch*-0.14; yU+=punch*0.18; zU+=punch*0.08;
    xL+=punch*-0.18; yL+=punch*0.28; zL+=punch*0.12;
    xH+=punch*-0.20; yH+=punch*0.34; zH+=punch*0.16;
    VM.parts.tool.visible=id?true:false;
  } else {
    zU+=punch*-0.12; rxu+=punch*0.65;
    zL+=punch*-0.24; yL+=punch*0.05;
    zH+=punch*-0.34; yH+=punch*0.08; xH+=punch*-0.04;
    zT+=punch*-0.38; yT+=punch*0.06; rxt+=punch*0.55;
  }

  _vmApply(VM.parts.rUpper, xU,yU,zU, rxu,ryu,rzu);
  _vmApply(VM.parts.rLower, xL,yL,zL, rxu+0.25, ryu*0.5, rzu*0.4);
  _vmApply(VM.parts.rHand,  xH,yH,zH, rxu+0.15, 0, 0);
  _vmApply(VM.parts.tool,   xT,yT,zT, rxt,ryt,rzt);
}


function updateFlames(){
  if(typeof chunkMeshes==='undefined')return;
  var t=performance.now()*0.001;
  Airwreck.crackling=false;
  chunkMeshes.forEach(function(g){
    if(g.userData?.burns)for(const fx of g.userData.burns)Airwreck.animateFire(fx,t);
    var arr=g.userData&&g.userData.flames;
    if(!arr)return;
    for(var i=0;i<arr.length;i++){
      var f=arr[i], k=f.kind==='camp'?11:17;
      var sfl=0.7+0.3*Math.sin(t*k+f.ph)+0.17*SurfaceNoise.field(t*.12,f.ph,61,7,189);
      if(sfl<0.5)sfl=0.5;
      f.core.position.y=f.cy+(sfl-1)*0.12;
      f.tip.position.y=f.ty+(sfl-1)*0.2;
      f.core.position.x=f.cx+Math.sin(t*8+f.ph)*0.02;
      f.tip.position.x=f.cx+Math.sin(t*11+f.ph)*0.035;
      f.core.position.z=f.cz+Math.cos(t*7+f.ph)*0.015;
      f.tip.position.z=f.cz+Math.cos(t*10+f.ph)*0.03;
      var hot=(sfl-0.5)/0.7;if(hot>1)hot=1;if(hot<0)hot=0;
      f.matO.color.set((255<<16)|((48+(hot*90)|0)<<8)|(8+(hot*24)|0));
      f.matY.color.set((255<<16)|((170+(hot*70)|0)<<8)|(40+(hot*90)|0));
    }
  });
}
const mineRing=document.getElementById('mine-ring'),mineFill=document.getElementById('mine-fill');
function updateMineRing(){
  const amount=breaking.active&&crackMesh.visible&&!invOpen&&!lootModalOpen&&!mapOpen?
    Math.round(breaking.progress*100):0;
  if(mineRing._amount===amount)return;
  mineRing._amount=amount;
  mineRing.classList.toggle('mining',amount>0);
  mineFill.setAttribute('stroke-dashoffset',String(100-amount));
}
function animate(now){
  requestAnimationFrame(animate);
  if(window.Coop?.active)Coop.frame(now);
  if(optionsPanel.open){lastTime=now;return;}
  if(introPlaying){
    // Vidéo d'intro : monde généré derrière, gameplay/temps/jauges figés.
    lastTime=now;
    if(gameStarted){updateChunks();updateChunkVisibility();}
    return;
  }
  if(!gameStarted||((invOpen||lootModalOpen||wallChoiceOpen)&&!_sleeping)){
    if(gameStarted){
      document.getElementById('field-actions').hidden=true;
      mineRing.classList.remove('mining');mineRing._amount=0;
    }
    return;
  }
  var dt=Math.min((now-lastTime)/1000,0.05);lastTime=now;
  fpsBuf.push(1/dt);if(fpsBuf.length>20)fpsBuf.shift();
  if(now-lastFPSt>500){document.getElementById('fps').textContent=Math.round(fpsBuf.reduce(function(a,b){return a+b;},0)/fpsBuf.length);lastFPSt=now;}
  if(typeof updateWaterAnim==='function')updateWaterAnim(dt);
  if(typeof updateFlames==='function')updateFlames();
  var eyeInW=typeof isInWater==='function'&&isInWater(player.pos.x,player.pos.y-0.15,player.pos.z);
  var wo=document.getElementById('water-overlay');
  if(wo){if(eyeInW)wo.classList.add('on');else wo.classList.remove('on');}
  if(!isMobile || !animate._hudT || (now-(animate._hudT||0))>180){animate._hudT=now;document.getElementById('pos').textContent=Math.floor(player.pos.x)+','+Math.floor(player.pos.y)+','+Math.floor(player.pos.z);}
  if(_sleeping){
    updateSleep(dt);
    if(typeof updateAudio==='function')updateAudio(dt);
    updateChunks();updateChunkVisibility();
  } else {
    updateGamepad(dt);updateSling(dt);if(typeof updatePebbles==='function')updatePebbles();updateCooking(dt);movePlayer(dt);updateAutoSave(dt);if(typeof updateAudio==='function')updateAudio(dt);updateChunks();updateChunkVisibility();updateAnimals(dt);updateSurvival(dt);updateBreaking(dt);spawnNightEnemies(dt);updateRegrowth(dt);updateWeather(dt);if(typeof updateCollectors==='function')updateCollectors(dt);renderRain();updateVolFog(_fogIntensity);updateFallingTrees(dt);if(typeof updateRafts==='function'&&!_mountedRaft)updateRafts(dt);if(typeof fbUpdate==='function')fbUpdate(dt);if(typeof updateChestAnim==='function')updateChestAnim(dt);_fogUpdateTimer+=dt;if(_fogUpdateTimer>0.5){_fogUpdateTimer=0;updateFogReveal();}
    var nowCave=typeof playerInCave==='function'&&playerInCave();
    if(nowCave&&!_wasInCave){if(typeof fbToast==='function')fbToast('Grotte');showPopup('Vous entrez dans la grotte...',player.pos.clone().add(new THREE.Vector3(0,1.4,0)));if(mapOpen)renderMap();}
    if(!nowCave&&_wasInCave){if(typeof fbToast==='function')fbToast('Surface');if(mapOpen)renderMap();}
    _wasInCave=nowCave;
    if(mapOpen&&nowCave){_caveMapT=(_caveMapT||0)+dt;if(_caveMapT>0.45){_caveMapT=0;renderMap();}}
  }
  // ── Marqueur de mort : timer + faisceau + récupération ──────
  if(_deathMarker){
    _deathMarker.timer-=dt;
    if(_deathMarker.timer<=0){_deathMarker=null;}
    else{
      // Projeter la position de mort sur l'écran → faisceau
      var dmPos=new THREE.Vector3(_deathMarker.x,_deathMarker.y+10,_deathMarker.z);
      var dmSc=dmPos.clone().project(camera);

      // Joueur proche du marqueur → proposer de ramasser
      var dmDx=player.pos.x-_deathMarker.x,dmDz=player.pos.z-_deathMarker.z;
      var dmDist=Math.sqrt(dmDx*dmDx+dmDz*dmDz);
      if(dmDist<2.5&&_deathMarker.loot&&_deathMarker.loot.length>0){
        _deathMarker.loot.forEach(function(item){giveItem(item.id,item.qty);});
        _deathMarker.loot=[];
        _deathMarker=null;
        showPopup('✅ Loot récupéré!',player.pos.clone().add(new THREE.Vector3(0,1.5,0)));
        syncHotbar();
      }
    }
  }
  camera.position.set(player.pos.x,player.pos.y-_crouchY,player.pos.z);camera.setView(camera.position,player.yaw,player.pitch);
  if(typeof fbApplyCamera==='function')fbApplyCamera();
  if(typeof updateViewmodel==='function')updateViewmodel(dt);
  if(typeof updateStealthHud==='function')updateStealthHud();
  if(typeof updateEquipHud==='function')updateEquipHud();

  // Cycle jour/nuit
  if(!_sleeping)dayTime=(dayTime+dt)%DAY_CYCLE_TOTAL;var t=dayTime,phaseT;
  if(t<DAY_DURATION){phase='day';phaseT=t/DAY_DURATION;}else if(t<DAY_DURATION+DUSK_DURATION){phase='dusk';phaseT=(t-DAY_DURATION)/DUSK_DURATION;}else if(t<DAY_DURATION+DUSK_DURATION+NIGHT_DURATION){phase='night';phaseT=(t-DAY_DURATION-DUSK_DURATION)/NIGHT_DURATION;}else{phase='dawn';phaseT=(t-DAY_DURATION-DUSK_DURATION-NIGHT_DURATION)/DAWN_DURATION;}
  var SD=[0.529,0.808,0.922],SDK=[0.92,0.45,0.18],SN=[0.004,0.005,0.012],SDW=[0.82,0.40,0.22];
  function lC(a,b,k){return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];}
  function lF(a,b,k){return a+(b-a)*k;}
  var sm=phaseT*phaseT*(3-2*phaseT),skyRGB,ambientBoost;
  if(phase==='day'){skyRGB=SD;ambientBoost=0;}
  else if(phase==='dusk'){skyRGB=sm<0.5?lC(SD,SDK,sm*2):lC(SDK,SN,(sm-0.5)*2);ambientBoost=lF(0,-0.94,sm);}
  else if(phase==='night'){skyRGB=SN;ambientBoost=-0.94;}
  else{skyRGB=sm<0.5?lC(SN,SDW,sm*2):lC(SDW,SD,(sm-0.5)*2);ambientBoost=lF(-0.94,0,sm);}
  const daylight=Math.max(0,1+ambientBoost/.94);
  var underwater=isInWater(player.pos.x,player.pos.y,player.pos.z);
  updateCloudLayer(dt,underwater);
  if(underwater){skyRGB=[0.04,0.25,0.50];ambientBoost=-0.45;}

  // Météo : modifie couleur de ciel et brouillard 3D
  var wxR=getWeatherMods();
  if(wxR.rain){
    // Ciel gris-bleu sous la pluie
    var rainSky=[0.45,0.50,0.58];
    skyRGB=lC(skyRGB,rainSky,_rainIntensity*0.65);
    ambientBoost=Math.min(ambientBoost,ambientBoost-_rainIntensity*0.12);
  }
  if(wxR.fog){
    // Ciel blanchâtre dans le brouillard
    var fogSky=[0.78,0.80,0.82];
    skyRGB=lC(skyRGB,fogSky,_fogIntensity*0.7);
  }
  if(wxR.cold){
    // Légère teinte bleutée la nuit froide
    var coldSky=[0.55,0.65,0.80];
    skyRGB=lC(skyRGB,coldSky,0.18);
  }

  var sc=new THREE.Color();sc.r=skyRGB[0];sc.g=skyRGB[1];sc.b=skyRGB[2];renderer._skyColor=sc;

  // Distance de brouillard 3D : réduite par le brouillard météo et la pluie
  var fogMult=1.0-_fogIntensity*0.72-_rainIntensity*0.25;
  renderer._fogNear=RENDER_DIST*CHUNK_SIZE*1.4*fogMult;
  renderer._fogFar=Math.max(camera.far||160, RENDER_DIST*CHUNK_SIZE*2.8)*fogMult;
  renderer._fogColor=skyRGB;
  if(typeof isInWater==='function'&&isInWater(player.pos.x,player.pos.y-0.15,player.pos.z)){
    renderer._fogNear=1.5;
    renderer._fogFar=14;
    renderer._fogColor=[0.07,0.32,0.55];
  }

  // Course du soleil. L'intensité suit les transitions déjà calculées.
  const solarTime=phase==='day'?phaseT:phase==='dusk'?1:0;
  const angle=Math.PI*(.09+.82*solarTime);
  sun.position.set(Math.cos(angle),Math.sin(angle),-.42).normalize();
  renderer.sunDirection.copy(sun.position);
  renderer.sunStrength=Math.min(daylight,Math.max(0,1+ambientBoost/.94))*(1-.55*_rainIntensity)*(1-.68*_fogIntensity);
  renderer.normalRange=isMobile?19:36;

  // Une seule source ponctuelle : en main, sinon la plus influente à proximité.
  // Réutiliser la recherche du jeu, sans deuxième parcours des blocs.
  renderer.lampStrength=0;
  // Torches (boost amplifié dans le brouillard — flamme qui perce)
  var torchBoost=0,px0=Math.floor(player.pos.x),py0=Math.floor(player.pos.y),pz0=Math.floor(player.pos.z);
  var torchFogMult=1.0+_fogIntensity*0.5; // torches brillent plus dans le brouillard
  for(var tx=-8;tx<=8;tx++)for(var ty=-6;ty<=6;ty++)for(var tz=-8;tz<=8;tz++){
    if(tx*tx+ty*ty+tz*tz>80)continue;
    var lb=getBlock(px0+tx,py0+ty,pz0+tz);
    if(lb!==B_TORCH&&lb!==B_CAMPFIRE&&lb!==B_GRILL)continue;
    var d6=Math.sqrt(tx*tx+ty*ty+tz*tz);
    var power=lb===B_TORCH ? .82 : .55;
    var score=power*torchFogMult*(1-d6/8);
    if(score>torchBoost){
      renderer.lamp.set(px0+tx+.5,py0+ty+(lb===B_GRILL?1.3:.85),pz0+tz+.5);
      renderer.lampStrength=power*Math.min(1,score*4);
      torchBoost=score;
    }
  }
  var heldSlot=INV[selectedSlot];
  if(heldSlot&&heldSlot.id===ITEM_TORCH&&heldSlot.qty>0){
    // Légèrement décalée vers la main droite pour faire ressortir les aspérités.
    const yaw=player.yaw,eye=camera.position;
    renderer.lamp.set(eye.x+.34*Math.cos(yaw)-.24*Math.sin(yaw),eye.y-.23,
                      eye.z-.34*Math.sin(yaw)-.24*Math.cos(yaw));
    renderer.lampStrength=1;
    torchBoost=Math.max(torchBoost,0.9*torchFogMult);_heldTorchTimer+=dt;if(_heldTorchTimer>=60){_heldTorchTimer=0;heldSlot.qty--;if(heldSlot.qty<=0){heldSlot.id=0;heldSlot.qty=0;}syncHotbar();if(!heldSlot.qty)showPopup('🔥 Torche consumée!',player.pos.clone().add(new THREE.Vector3(0,1.5,0)));}}else _heldTorchTimer=0;
  var nightDark=(phase==='night')||(phase==='dusk'&&sm>0.45);
  if(nightDark){
    if(torchBoost<0.15){
      renderer._fogNear=1.8;renderer._fogFar=8.5;
      renderer._fogColor=[0.01,0.012,0.03];
    } else {
      renderer._fogNear=3.0;renderer._fogFar=16+torchBoost*12;
      renderer._fogColor=[0.18,0.10,0.03];
    }
  }
  // Réduire la part uniforme, le fragment shader gère la distance et l'angle.
  const fill=renderer.normalMapping ? .36 : 1;
  renderer._ambient=Math.min(ambientBoost+torchBoost*fill,nightDark ? .10 : .35);
  var nd=document.getElementById('night-dark');
  if(nd){
    if(nightDark||phase==='dusk'||phase==='dawn'){
      var o=(phase==='night')?1:Math.max(0.2,sm);
      nd.style.opacity=String(o);
      if(torchBoost>=0.15){
        nd.style.background='radial-gradient(circle at 50% 46%, rgba(255,170,70,0.07) 0%, rgba(0,0,0,0.12) 16%, rgba(0,0,0,0.55) 42%, rgba(0,0,0,0.92) 78%)';
      } else {
        nd.style.background='radial-gradient(circle at 50% 48%, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.78) 24%, rgba(0,0,0,0.96) 58%)';
      }
    } else {nd.style.opacity='0';}
  }

  var pIcon={day:'☀️',dusk:'🌅',night:'🌙',dawn:'🌄'},minLeft=Math.ceil((DAY_CYCLE_TOTAL-dayTime)/60);
  document.getElementById('daytime-hud').textContent=pIcon[phase]+' '+minLeft+'min';
  document.getElementById('weather-hud').textContent=true?getWeatherIcon():'';
  document.getElementById('mode-hud').textContent=isCreative()?'✈️ Créatif':'⚔️ Survie';
  if(!invOpen){var _look=raycast();if(typeof refreshPlaceBtn==='function')refreshPlaceBtn(_look);}
  
  updateMineRing();
  orientDrops();
  renderer.render(scene,camera,now);

  // The target stays in the world. The touch target stays within reach.
  const prompts=document.getElementById('field-actions');
  const blocked=invOpen||lootModalOpen||mapOpen||HUD_EDIT_MODE||document.getElementById('chest-modal').classList.contains('open');
  if(prompts.hidden!==blocked)prompts.hidden=blocked;
  if(blocked)return;
  const cook=document.getElementById('cook-float-btn');
  const raw=INV[selectedSlot]?.id;
  const nearbyFire=!_cookActive&&!_cookReadyId&&raw&&COOK_MAP[raw]&&isNearFire();
  cook.style.display=nearbyFire?'block':'none';
  if(nearbyFire){
    cook._rawId=raw;cook._cookedId=COOK_MAP[raw];cook._firePos=nearbyFire;
  }
  const water=document.getElementById('water-float-btn');
  water.style.display=isNearWater(2)&&nearestWaterPos(2)?'block':'none';

  var floatBtn=document.getElementById('loot-float-btn'),nearestDying=null,nearestDist=Infinity;
  for(var _ai=0;_ai<animals.length;_ai++){var _a=animals[_ai];if(!_a.dying||!_a.loot||_a.loot.length===0)continue;var _dx=player.pos.x-_a.pos.x,_dz=player.pos.z-_a.pos.z,_d=Math.sqrt(_dx*_dx+_dz*_dz);if(_d<8&&_d<nearestDist){nearestDist=_d;nearestDying=_a;}}
  if(nearestDying&&!lootModalOpen){var _wp=new THREE.Vector3(nearestDying.mesh.position.x,nearestDying.mesh.position.y+1.8,nearestDying.mesh.position.z),_sv=_wp.clone().project(camera);if(_sv.z<1){floatBtn.style.display='block';floatBtn._animal=nearestDying;}else floatBtn.style.display='none';}else floatBtn.style.display='none';

  var cfBtn=document.getElementById('chest-float-btn');
  if(cfBtn)cfBtn.style.display='none';
}
requestAnimationFrame(animate);
