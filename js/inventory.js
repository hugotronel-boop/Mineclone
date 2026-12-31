function drawBlockIconCanvas(cv,blockId){paintItemToCanvas(cv,blockId,32);}

function refreshSlot(el,slot){var cv=el.querySelector('canvas');if(!cv){cv=document.createElement('canvas');el.appendChild(cv);}var qEl=el.querySelector('.qty');drawBlockIconCanvas(cv,slot.id);var showQ=(slot.id===ITEM_PEBBLE_POUCH||slot.id===ITEM_QUIVER)?(slot.ammo||0):slot.qty;var force=slot.id===ITEM_PEBBLE_POUCH||slot.id===ITEM_QUIVER;if(showQ>1||force){if(!qEl){qEl=document.createElement('span');qEl.className='qty';el.appendChild(qEl);}qEl.textContent=showQ;}else if(qEl)qEl.textContent='';}
var invTipEl=document.getElementById('inv-tip');
function showTip(txt,x,y){invTipEl.textContent=txt;invTipEl.style.display='block';invTipEl.style.left=x+'px';invTipEl.style.top=(y-28)+'px';}
function hideTip(){invTipEl.style.display='none';}
var invCurEl=document.getElementById('inv-cursor');
function updateCursor(){var cv=invCurEl.querySelector('canvas');if(!cv){cv=document.createElement('canvas');invCurEl.appendChild(cv);}if(heldItem.id){drawBlockIconCanvas(cv,heldItem.id);invCurEl.style.display='block';}else invCurEl.style.display='none';var sb=document.getElementById('btn-split-mobile');if(sb)sb.classList.toggle('visible',heldItem.id!==0&&heldItem.qty>1);}
// giveItem defined below
// syncHotbar defined below
function hasBag(){return EQUIP.bag.id===ITEM_BACKPACK;}

var splitPending=null;
function showSplitBar(slotIdx,totalQty){splitPending={slotIdx:slotIdx};var bar=document.getElementById('split-bar'),range=document.getElementById('split-range'),disp=document.getElementById('split-qty-display');range.max=totalQty;range.min=1;range.value=Math.ceil(totalQty/2);disp.textContent=range.value;bar.classList.add('visible');}
function hideSplitBar(){document.getElementById('split-bar').classList.remove('visible');splitPending=null;}
document.getElementById('split-range').addEventListener('input',function(){document.getElementById('split-qty-display').textContent=this.value;});
document.getElementById('split-confirm').addEventListener('pointerdown',function(e){e.stopPropagation();if(!splitPending)return;var qty=parseInt(document.getElementById('split-range').value);if(splitPending.slotIdx===-1){qty=Math.min(qty,heldItem.qty);var surplus=heldItem.qty-qty;heldItem.qty=qty;if(surplus>0)giveItem(heldItem.id,surplus);}else{var slot=INV[splitPending.slotIdx];if(!slot||!slot.id){hideSplitBar();return;}qty=Math.min(qty,slot.qty);heldItem={id:slot.id,qty:qty};slot.qty-=qty;if(slot.qty<=0)slot.id=0;}hideSplitBar();buildInvUI();if(document.getElementById('inv-page-craft').classList.contains('active'))buildCraftUI();updateCursor();syncHotbar();});
document.getElementById('split-cancel').addEventListener('pointerdown',function(e){e.stopPropagation();hideSplitBar();});

function slotClick(e,idx){
  if(splitPending)hideSplitBar();var slot=INV[idx];
  if(e.button===2||e.pointerType==='touch'&&e._longPress){if(heldItem.id!==0){if(slot.id===0||slot.id===heldItem.id){slot.id=heldItem.id;slot.qty=(slot.qty||0)+1;heldItem.qty--;if(heldItem.qty<=0)heldItem={id:0,qty:0};}}else if(slot.id!==0){if(slot.qty===1){heldItem={id:slot.id,qty:1};slot.id=0;slot.qty=0;}else showSplitBar(idx,slot.qty);}}
  else{if(heldItem.id===0){if(slot.id){heldItem={id:slot.id,qty:slot.qty};slot.id=0;slot.qty=0;}}else if(slot.id===0){slot.id=heldItem.id;slot.qty=heldItem.qty;heldItem={id:0,qty:0};}else if(slot.id===heldItem.id&&slot.qty<64){var add=Math.min(heldItem.qty,64-slot.qty);slot.qty+=add;heldItem.qty-=add;if(heldItem.qty<=0)heldItem={id:0,qty:0};}else{showPopup('Slot occupé',player.pos.clone().add(new THREE.Vector3(0,1.2,0)));}}
  buildInvUI();if(document.getElementById('inv-page-craft').classList.contains('active'))buildCraftUI();updateCursor();syncHotbar();
  if(typeof playSoundUI==='function')playSoundUI(heldItem.id?'click':'drop');
}
function makeSlotEl(slotIdx){
  var el=document.createElement('div');el.className='isl';var lpt=null,pdt=0;
  el.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();pdt=Date.now();if(e.pointerType==='touch')lpt=setTimeout(function(){lpt=null;e._longPress=true;slotClick(e,slotIdx);},500);});
  el.addEventListener('pointerup',function(e){e.stopPropagation();if(lpt){clearTimeout(lpt);lpt=null;}if(Date.now()-pdt<400)slotClick(e,slotIdx);});
  el.addEventListener('pointercancel',function(){if(lpt){clearTimeout(lpt);lpt=null;}});
  el.addEventListener('pointermove',function(e){if(INV[slotIdx].id)showTip(BNAMES[INV[slotIdx].id]||'?',e.clientX,e.clientY);else hideTip();});
  el.addEventListener('pointerleave',hideTip);return el;
}
function refreshEquipSlot(el,item,slotKey){el.innerHTML='';el.classList.toggle('has-item',item.id!==0);if(item.id&&item.id!==0){var cv=document.createElement('canvas');drawBlockIconCanvas(cv,item.id);el.appendChild(cv);if(item.qty>1){var q=document.createElement('span');q.className='qty';q.textContent=item.qty;el.appendChild(q);}}else{var ph=document.createElement('span');ph.style.cssText='font-size:18px;opacity:0.3;';ph.textContent=slotKey==='bag'?'🎒':slotKey==='chest'?'🧥':slotKey==='left'?'✋':'🤚';el.appendChild(ph);}}
function buildEquipUI(){refreshEquipSlot(document.getElementById('eq-left'),EQUIP.left,'left');refreshEquipSlot(document.getElementById('eq-bag'),EQUIP.bag,'bag');refreshEquipSlot(document.getElementById('eq-chest'),EQUIP.chest,'chest');refreshEquipSlot(document.getElementById('eq-right'),EQUIP.right,'right');}
function buildInvUI(){
  var grid=document.getElementById('inv-grid'),hb=document.getElementById('inv-hotbar');
  grid.innerHTML='';hb.innerHTML='';buildEquipUI();
  var bag=hasBag();
  // Sac (slots 7-13) : visible seulement avec le sac
  var lbl=document.getElementById('inv-label-grid');if(lbl)lbl.style.display=bag?'':'none';
  if(bag){for(var i=7;i<14;i++){var el=makeSlotEl(i);refreshSlot(el,INV[i]);grid.appendChild(el);}}
  // Hotbar (slots 0-6) : toujours visible dans l'inventaire
  for(var j=0;j<7;j++){var el2=makeSlotEl(j);refreshSlot(el2,INV[j]);hb.appendChild(el2);}
  var slots={left:'eq-left',bag:'eq-bag',chest:'eq-chest',right:'eq-right'};
  for(var k in slots){(function(key,elId){var eEl=document.getElementById(elId),clone=eEl.cloneNode(true);eEl.parentNode.replaceChild(clone,eEl);document.getElementById(elId).addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();clickEquipSlot(key);});})(k,slots[k]);}
}
function clickEquipSlot(key){var slot=EQUIP[key];if(heldItem.id){
  if(key==='bag'&&heldItem.id!==ITEM_BACKPACK){showPopup('Seulement un sac ici!',player.pos.clone().add(new THREE.Vector3(0,1,0)));return;}
  if(key==='chest'&&heldItem.id!==ITEM_FUR_COAT&&heldItem.id!==ITEM_LEATHER_VEST&&heldItem.id!==ITEM_WOOL_CLOAK){showPopup('Slot vêtement uniquement!',player.pos.clone().add(new THREE.Vector3(0,1,0)));return;}
  if(key==='chest'&&heldItem.id){// Init durabilité
    var maxDur={};maxDur[ITEM_FUR_COAT]=200;maxDur[ITEM_LEATHER_VEST]=300;maxDur[ITEM_WOOL_CLOAK]=150;
    if(!slot.id)slot.durability=maxDur[heldItem.id]||200;
  }if(slot.id){var tmp={id:slot.id,qty:slot.qty};slot.id=heldItem.id;slot.qty=heldItem.qty;heldItem.id=tmp.id;heldItem.qty=tmp.qty;}else{slot.id=heldItem.id;slot.qty=heldItem.qty;heldItem={id:0,qty:0};}}else if(slot.id){heldItem={id:slot.id,qty:slot.qty};slot.id=0;slot.qty=0;}buildEquipUI();buildInvUI();updateCursor();syncHotbar();}

function getIngredients(rec){var ing={};for(var ci=0;ci<9;ci++){var id=rec.grid[ci];if(!id)continue;ing[id]=(ing[id]||0)+1;}return ing;}
function canCraft(rec){var ing=getIngredients(rec);for(var id in ing){var need=ing[id],have=INV.reduce(function(a,s){return s.id==id?a+s.qty:a;},0);if(have<need)return false;}return true;}
var selectedRecipeIdx=-1;

// Descriptions des effets par item (affichées dans le craft)
var ITEM_DESC={};
ITEM_DESC[ITEM_FUR_COAT]='🧥 +3°C · Ralentissement froid réduit · Durabilité 200 · Se pose sur le slot Torse';
ITEM_DESC[ITEM_LEATHER_VEST]='🧥 +1°C · Durabilité 300 · Résistant, mais protection modeste · Slot Torse';
ITEM_DESC[ITEM_WOOL_CLOAK]='🧥 +2°C · Durabilité 150 · Léger et chaud · Slot Torse';
ITEM_DESC[ITEM_BANDAGE]='🩹 +½ ❤️ ou arrête le saignement · À utiliser en main';
ITEM_DESC[ITEM_CANTEEN]='💧 Récipient vide · Se remplit dans l\'eau (clic droit)';
ITEM_DESC[ITEM_WATER_FILTER]='🔬 Clic droit : filtre une gourde d\'eau brute (5 usages) → eau filtrée';
ITEM_DESC[ITEM_WATER_COLLECTOR]="🌧️ Place-le à ciel ouvert. La pluie le remplit (1 unité). Utilise-le pour boire ou remplir un récipient / bol vide.";
ITEM_DESC[ITEM_BOAT]='🪵 Clic droit près de l\'eau : pose un radeau · F pour monter/descendre · Tape-le pour le récupérer';
ITEM_DESC[ITEM_BONE]='🦴 Engrais : clic droit sur une pousse (arbre instantané) ou un buisson (récolte extra)';
ITEM_DESC[ITEM_FAT]='🧈 Manger (+2🍖 +chaleur) ou crafter en torches avec un bâton';
ITEM_DESC[ITEM_FEATHER]='🪶 Craft de flèches (pierre + bois + plume)';
ITEM_DESC[ITEM_KNIFE_WOOD]='🔪 3 dégâts · Dépecer : loot bonus sur les animaux';
ITEM_DESC[ITEM_KNIFE_IRON]='🔪 5 dégâts · Dépecer : loot bonus sur les animaux';
ITEM_DESC[ITEM_CAMPFIRE]='🔥 Zone de chaleur +6°C · Point de spawn · Cuisine viande';
ITEM_DESC[ITEM_GRILL]='🍳 Cuit toutes les viandes au feu de camp';
ITEM_DESC[ITEM_TORCH]='🕯 Éclaire · Réchauffe légèrement · Se consomme en 60s';
ITEM_DESC[ITEM_BED]='🛏 Pose-le, puis clic droit la nuit : tu t\'allonges, la nuit passe jusqu\'à l\'aube · Point de réapparition';
ITEM_DESC[ITEM_TENT]='⛺ Passe la nuit et réinitialise le point de spawn';
ITEM_DESC[ITEM_BACKPACK]='🎒 Débloque 9 slots supplémentaires dans l\'inventaire · Slot Sac';
ITEM_DESC[ITEM_FISHING_ROD]='🎣 Utiliser près de l\'eau pour pêcher · 70% chance au départ';
ITEM_DESC[ITEM_ANTIDOTE]='💊 Guérit le venin du serpent et l\'empoisonnement';
ITEM_DESC[ITEM_BOWL]='🥣 Contenant · 5 portions d\'eau · Craft: Bois×4 + Fibre · Clic droit près de l\'eau';
ITEM_DESC[ITEM_BOW]='🏹 Arme de distance · 3 dégâts · Nécessite des flèches';
ITEM_DESC[ITEM_SPEAR]='🗡 Arme mêlée · 4 dégâts';
ITEM_DESC[ITEM_CLUB]='🪵 Arme contondante · 5 dégâts · Craft simple';
ITEM_DESC[ITEM_AXE_IRON]='🪓 Hache de fer · 5 dégâts · Coupe les arbres rapidement';
ITEM_DESC[ITEM_TREE_SEED]='🌱 Planter sur de la terre · Pousse en arbre après ~5 min';

function buildCraftCatalogue(){
  var cat=document.getElementById('craft-catalogue');if(!cat)return;cat.innerHTML='';
  // Grouper les recettes par catégorie
  var CATS=[
    {label:'🧥 Vêtements',ids:[ITEM_FUR_COAT,ITEM_LEATHER_VEST,ITEM_WOOL_CLOAK]},
    {label:'⚔️ Outils & Armes',ids:[ITEM_AXE_WOOD,ITEM_AXE_STONE,ITEM_AXE_IRON,ITEM_PICK_WOOD,ITEM_PICK_STONE,ITEM_PICK_IRON,ITEM_BOW,ITEM_ARROW,ITEM_SPEAR,ITEM_CLUB,ITEM_SLING,ITEM_FISHING_ROD,ITEM_KNIFE_WOOD,ITEM_KNIFE_IRON]},
    {label:'🏕 Survie',ids:[ITEM_BANDAGE,ITEM_ANTIDOTE,ITEM_CAMPFIRE,ITEM_TORCH,ITEM_BED,ITEM_TENT,ITEM_BACKPACK,ITEM_BOWL,ITEM_CANTEEN,ITEM_WATER_FILTER,ITEM_BOAT]},
    {label:'🏗 Construction',ids:[ITEM_FENCE,ITEM_DOOR,ITEM_STAIRS,ITEM_CHEST,ITEM_GRILL]},
    {label:'🌿 Ressources',ids:[ITEM_ROPE,ITEM_FABRIC]}
  ];
  var shown=new Set();
  CATS.forEach(function(cat2){
    var catRecipes=[];
    for(var ri=0;ri<RECIPES.length;ri++){if(cat2.ids.indexOf(RECIPES[ri].result.id)>=0){catRecipes.push(ri);shown.add(ri);}}
    if(!catRecipes.length)return;
    // Header catégorie
    var hdr=document.createElement('div');hdr.style.cssText='grid-column:1/-1;font-size:9px;color:#ddd;padding:4px 2px 2px;border-top:1px solid #555;margin-top:2px;letter-spacing:0.5px;font-weight:bold;background:#5a5a5a;';hdr.textContent=cat2.label;cat.appendChild(hdr);
    catRecipes.forEach(function(idx){
      var rec=RECIPES[idx],el=document.createElement('div');
      el.className='craft-cat-item'+(canCraft(rec)?' craftable':'')+(idx===selectedRecipeIdx?' selected':'');
      var cv=document.createElement('canvas');drawBlockIconCanvas(cv,rec.result.id);el.appendChild(cv);
      var nm=document.createElement('div');nm.className='cat-name';nm.textContent=BNAMES[rec.result.id]||'';el.appendChild(nm);
      el.addEventListener('pointerdown',function(e){e.stopPropagation();selectRecipe(idx);});cat.appendChild(el);
    });
  });
  // Recettes non catégorisées
  for(var ri=0;ri<RECIPES.length;ri++){if(shown.has(ri))continue;
    (function(idx){var rec=RECIPES[idx],el=document.createElement('div');el.className='craft-cat-item'+(canCraft(rec)?' craftable':'')+(idx===selectedRecipeIdx?' selected':'');var cv=document.createElement('canvas');drawBlockIconCanvas(cv,rec.result.id);el.appendChild(cv);var nm=document.createElement('div');nm.className='cat-name';nm.textContent=BNAMES[rec.result.id]||'';el.appendChild(nm);el.addEventListener('pointerdown',function(e){e.stopPropagation();selectRecipe(idx);});cat.appendChild(el);})(ri);
  }
}
function selectRecipe(idx){
  selectedRecipeIdx=idx;buildCraftCatalogue();var rec=RECIPES[idx],detail=document.getElementById('craft-detail');if(!detail)return;detail.style.display='block';
  drawBlockIconCanvas(document.getElementById('craft-detail-icon'),rec.result.id);
  document.getElementById('craft-detail-result-name').textContent=(BNAMES[rec.result.id]||'?')+' ×'+rec.result.qty;

  var ing=getIngredients(rec),ingDiv=document.getElementById('craft-ingredients');ingDiv.innerHTML='';
  for(var id in ing){var need=ing[id],have=INV.reduce(function(a,s){return s.id==id?a+s.qty:a;},0),row=document.createElement('div');row.className='craft-ing '+(have>=need?'ok':'missing');var cv2=document.createElement('canvas');drawBlockIconCanvas(cv2,parseInt(id));row.appendChild(cv2);var info=document.createElement('div');info.className='craft-ing-info';var nm2=document.createElement('div');nm2.className='craft-ing-name';nm2.textContent=BNAMES[parseInt(id)]||'?';var qty2=document.createElement('div');qty2.className='craft-ing-qty';qty2.textContent=(have>=need?'✓ ':'')+have+' / '+need+(have<need?' (manque '+(need-have)+')':'');info.appendChild(nm2);info.appendChild(qty2);row.appendChild(info);ingDiv.appendChild(row);}
  var btn=document.getElementById('craft-do-btn'),craftable=canCraft(rec);btn.className='craft-do-btn '+(craftable?'ready':'not-ready');btn.textContent=craftable?'⚒ Crafter ×'+rec.result.qty:'✗ Ingrédients manquants';btn._recipeIdx=idx;
}
function buildCraftUI(){buildCraftCatalogue();if(selectedRecipeIdx>=0)selectRecipe(selectedRecipeIdx);}
function switchTab(tab){document.getElementById('tab-inv').classList.toggle('active',tab==='inv');document.getElementById('tab-craft').classList.toggle('active',tab==='craft');document.getElementById('inv-page-inv').classList.toggle('active',tab==='inv');document.getElementById('inv-page-craft').classList.toggle('active',tab==='craft');if(tab==='craft')buildCraftUI();else buildInvUI();}
function openInventory(){invOpen=true;var tvm=document.getElementById('tool-vm');if(tvm)tvm.style.display='none';buildInvUI();_lastMouseX=-1;_lastMouseY=-1;if(_trackingActive){setTracking(false);document.getElementById('tracking-hint').style.display='none';}document.getElementById('inv-backdrop').classList.add('open');if(mouseLocked)document.exitPointerLock();if(typeof playSoundUI==='function')playSoundUI('open');}
function closeInventory(){invOpen=false;heldItem={id:0,qty:0};updateCursor();hideTip();_lastMouseX=-1;_lastMouseY=-1;document.getElementById('inv-backdrop').classList.remove('open');var tvm=document.getElementById('tool-vm');if(tvm)tvm.style.display='block';if(typeof playSoundUI==='function')playSoundUI('close');if(!isMobile&&gameStarted){document.getElementById('canvas').requestPointerLock();if(!mouseLocked)document.getElementById('tracking-hint').style.display='block';}}
function toggleInventory(){if(invOpen)closeInventory();else openInventory();}

document.getElementById('inv-backdrop').addEventListener('pointerdown',function(e){if(e.target===this)closeInventory();});
document.getElementById('inv-close-btn').addEventListener('pointerdown',function(e){e.stopPropagation();closeInventory();});
document.getElementById('btn-inv-mobile').addEventListener('pointerdown',function(e){e.stopPropagation();if(gameStarted)toggleInventory();});
document.getElementById('btn-map').addEventListener('pointerdown',function(e){e.stopPropagation();if(gameStarted)toggleMap();});
document.getElementById('map-close').addEventListener('pointerdown',function(e){e.stopPropagation();closeMap();});
document.getElementById('inv-panel').addEventListener('contextmenu',function(e){e.preventDefault();});
document.getElementById('tab-inv').addEventListener('pointerdown',function(e){e.stopPropagation();switchTab('inv');});
document.getElementById('tab-craft').addEventListener('pointerdown',function(e){e.stopPropagation();switchTab('craft');});
document.getElementById('craft-do-btn').addEventListener('pointerdown',function(e){
  e.stopPropagation();var idx=this._recipeIdx;if(idx===undefined||idx<0)return;var rec=RECIPES[idx];
  if(!rec||!canCraft(rec)){
    this.classList.remove('fb-shake');void this.offsetWidth;this.classList.add('fb-shake');
    if(typeof playSoundUI==='function')playSoundUI('error');
    showPopup('Matériaux insuffisants',player.pos.clone().add(new THREE.Vector3(0,1.4,0)));
    return;
  }
  var ing=getIngredients(rec);for(var id in ing){var need=ing[id];for(var si=0;si<INV.length&&need>0;si++){if(INV[si].id==id){var take=Math.min(INV[si].qty,need);INV[si].qty-=take;need-=take;if(INV[si].qty<=0)INV[si]={id:0,qty:0};}}}
  giveItem(rec.result.id,rec.result.qty);showPopup('+'+rec.result.qty+' '+(BNAMES[rec.result.id]||''),new THREE.Vector3(player.pos.x,player.pos.y+1,player.pos.z));syncHotbar();buildCraftUI();
  if(typeof playSoundUI==='function')playSoundUI('craft');
  if(typeof fbToast==='function')fbToast('✨ '+(BNAMES[rec.result.id]||'Craft'));
  this.classList.remove('fb-crafted');void this.offsetWidth;this.classList.add('fb-crafted');
  if(typeof fbShake==='function'){fbShake(0.8);fbSpawnParticles(player.pos.x,player.pos.y+0.4,player.pos.z,'ore',6,{spread:1.2,up:0.8});}
});
document.getElementById('btn-split-mobile').addEventListener('pointerdown',function(e){e.stopPropagation();if(!heldItem.id||heldItem.qty<=1)return;var bar=document.getElementById('split-bar'),range=document.getElementById('split-range'),disp=document.getElementById('split-qty-display');range.max=heldItem.qty;range.min=1;range.value=Math.floor(heldItem.qty/2);disp.textContent=range.value;splitPending={slotIdx:-1};bar.classList.add('visible');});
document.addEventListener('mousemove',function(e){if(heldItem.id){invCurEl.style.left=e.clientX+'px';invCurEl.style.top=e.clientY+'px';}});
document.addEventListener('touchmove',function(e){if(heldItem.id&&e.touches.length){invCurEl.style.left=e.touches[0].clientX+'px';invCurEl.style.top=e.touches[0].clientY+'px';}},{passive:true});

// ── Carte ──────────────────────────────────────────────────
var mapOpen=false;

function toggleMap(){if(mapOpen)closeMap();else openMap();}
function closeMap(){mapOpen=false;document.getElementById('map-panel').classList.remove('open');}
function openMap(){mapOpen=true;document.getElementById('map-panel').classList.add('open');renderMap();}
// Mémoïsation des couleurs dévoilées, sans changer le brouillard.
const terrainInk=new Uint32Array(700*490);
function mapTint(x,z){
  const t=Atlas.at(x,z),h=t.h;
  if(t.wood)return 0x9b5b2b;
  if(t.path)return 0xe7be78;
  if(!t.island)return t.fresh?0x277f9c:h>=17?0x3eafba:0x104769;
  const r=hash(x,z,SEED+56);
  let color=t.biome==='beach'?0xeac88c:t.biome==='forest'?0x568447:0x98b65b;
  if(t.biome==='mountain')color=(t.massif?t.snow:t.alpine&&h>64)?0xf0f0ee:
    h>48?0x89887e:0x798456;
  if((t.biome==='forest'&&r<.48)||(t.biome==='plain'&&r<.2)||
    (t.biome==='mountain'&&h<48&&r<.18))color=r<.11?0x214f39:0x366739;
  const light=Math.max(.56,Math.min(1.25,.98+(h-getH(x-8,z-8))*.046+(r-.5)*.11));
  function lit(c){return Math.min(255,Math.round((c&255)*light));}
  return (lit(color>>16)<<16)|(lit(color>>8)<<8)|lit(color);
}
function renderMap(){
  var canvas=document.getElementById('map-canvas'),ctx=canvas.getContext('2d'),W=archipelago?700:400,H=archipelago?490:400;
  canvas.width=W;canvas.height=H;
  const {wx0,wx1,wz0,wz1}=_fogMapBounds,ww=wx1-wx0,wh=wz1-wz0;
  function toS(wx,wz){return{sx:Math.floor((wx-wx0)/ww*W),sy:Math.floor((wz-wz0)/wh*H)};}
  var BC={ocean:'#1a4a8a',beach:'#e8d090',plain:'#6abf3a',forest:'#2a7a20',mountain:'#888888'};

  // ── 1. Dessiner le terrain ──────────────────────────────────
  var img=ctx.createImageData(W,H);
  for(var py=0;py<H;py++)for(var px=0;px<W;px++){
    var wx=Math.floor(wx0+px/W*ww),wz=Math.floor(wz0+py/H*wh);
    // Vérifier si exploré dans la grille fog
    var ffx=Math.floor(px/W*FOG_W),ffz=Math.floor(py/H*FOG_H);
    var explored=_fogGrid[ffz*FOG_W+ffx]===1;
    var ii=(py*W+px)*4;
    if(!explored){
      // Inexploré : noir
      img.data[ii]=8;img.data[ii+1]=8;img.data[ii+2]=12;img.data[ii+3]=255;
    } else {
      if(archipelago){
        const p=py*W+px;
        const rgb=terrainInk[p]||(terrainInk[p]=mapTint(wx,wz));
        img.data[ii]=rgb>>16;img.data[ii+1]=(rgb>>8)&255;img.data[ii+2]=rgb&255;img.data[ii+3]=255;
        continue;
      }
      var isl=getIsland(wx,wz),biome=isl===0?'ocean':getBiome(wx,wz),h=getH(wx,wz);
      var col=BC[biome]||'#888',shade=isl===0?1.0:Math.min(1.2,0.7+h/80);
      var r=parseInt(col.slice(1,3),16),g=parseInt(col.slice(3,5),16),b=parseInt(col.slice(5,7),16);
      img.data[ii]=Math.min(255,r*shade);img.data[ii+1]=Math.min(255,g*shade);img.data[ii+2]=Math.min(255,b*shade);img.data[ii+3]=255;
    }
  }
  ctx.putImageData(img,0,0);

  // ── 2. Bord brumeux autour des zones explorées ──────────────
  // (léger dégradé pour un rendu plus doux)
  for(var py2=1;py2<H-1;py2++)for(var px2=1;px2<W-1;px2++){
    var ffx2=Math.floor(px2/W*FOG_W),ffz2=Math.floor(py2/H*FOG_H);
    if(_fogGrid[ffz2*FOG_W+ffx2]===1){
      // Vérifier voisins — si un voisin est inexploré, dessin halo
      var hasUnknownNeighbor=false;
      for(var dn=-2;dn<=2&&!hasUnknownNeighbor;dn++)for(var dm=-2;dm<=2&&!hasUnknownNeighbor;dm++){
        var nfx=Math.floor((px2+dm)/W*FOG_W),nfz=Math.floor((py2+dn)/H*FOG_H);
        if(nfx>=0&&nfx<FOG_W&&nfz>=0&&nfz<FOG_H&&_fogGrid[nfz*FOG_W+nfx]===0)hasUnknownNeighbor=true;
      }
      if(hasUnknownNeighbor){ctx.fillStyle='rgba(0,0,0,0.35)';ctx.fillRect(px2,py2,1,1);}
    }
  }

  // ── 3. Points d'intérêt (seulement si explorés) ────────────
  ctx.strokeStyle='rgba(255,255,255,0.3)';ctx.lineWidth=1;
  if(!archipelago){
  var cA=toS(ISLE_A.cx,ISLE_A.cz);
  var cAfog=worldToFog(ISLE_A.cx,ISLE_A.cz);
  if(_fogGrid[cAfog.fz*FOG_W+cAfog.fx]){ctx.beginPath();ctx.arc(cA.sx,cA.sy,ISLE_A.r/ww*W,0,Math.PI*2);ctx.stroke();}
  var cB=toS(ISLE_B.cx,ISLE_B.cz);
  var cBfog=worldToFog(ISLE_B.cx,ISLE_B.cz);
  if(_fogGrid[cBfog.fz*FOG_W+cBfog.fx]){ctx.beginPath();ctx.arc(cB.sx,cB.sy,ISLE_B.r/ww*W,0,Math.PI*2);ctx.stroke();}
  var cC=toS(ISLE_C.cx,ISLE_C.cz);
  var cCfog=worldToFog(ISLE_C.cx,ISLE_C.cz);
  if(_fogGrid[cCfog.fz*FOG_W+cCfog.fx]){ctx.beginPath();ctx.arc(cC.sx,cC.sy,ISLE_C.r/ww*W,0,Math.PI*2);ctx.stroke();}

  }else{
    const marker=(x,z,text,color)=>{
      const f=worldToFog(x,z);
      if(!_fogGrid[f.fz*FOG_W+f.fx])return;
      const p=toS(x,z);
      ctx.beginPath();ctx.arc(p.sx,p.sy,10,0,Math.PI*2);
      ctx.fillStyle='#122434';ctx.fill();ctx.strokeStyle=color;ctx.stroke();
      ctx.fillStyle=color;ctx.font='bold 14px monospace';ctx.textAlign='center';
      if(text==='△'){
        ctx.beginPath();ctx.moveTo(p.sx,p.sy-6);ctx.lineTo(p.sx-6,p.sy+4);
        ctx.lineTo(p.sx+6,p.sy+4);ctx.closePath();ctx.lineWidth=2;ctx.stroke();ctx.lineWidth=1;
      }else ctx.fillText(text,p.sx,p.sy+5);
      ctx.textAlign='left';
    };
    for(const e of CAVE_NET.entrances||[])marker(e.wx,e.wz,'△','#85e4ff');
    for(const [k,r] of genChunk._villages?.ruins||[]){
      const [x,z]=k.split(',').map(Number);
      marker(x*16+8,z*16+8,String(r.kind+1),'#ffdf78');
    }
    for(const v of genChunk._villages||[])marker(v.x,v.z,'ABCDE'[v.plan],'#ff8b67');
  }
  // Villages : visibles seulement si explorés
  if(!archipelago&&genChunk._villages)for(var vi=0;vi<genChunk._villages.length;vi++){
    var vfog=worldToFog(genChunk._villages[vi].x,genChunk._villages[vi].z);
    if(!_fogGrid[vfog.fz*FOG_W+vfog.fx])continue;
    var vp=toS(genChunk._villages[vi].x,genChunk._villages[vi].z);
    ctx.fillStyle='#ffdd00';ctx.fillRect(vp.sx-3,vp.sy-1,6,2);ctx.fillRect(vp.sx-1,vp.sy-3,2,6);
    ctx.font='9px monospace';ctx.fillStyle='#ffee88';ctx.fillText(genChunk._villages[vi].name||'Campement',vp.sx+5,vp.sy-3);
  }

  // ── 4. Marqueur de mort — point rouge toujours visible ──────
  if(_deathMarker){
    var dp2=toS(_deathMarker.x,_deathMarker.z);
    var timeLeft=Math.ceil(_deathMarker.timer/60);
    // Halo rouge pulsé (simulé par double cercle)
    ctx.fillStyle='rgba(255,0,0,0.25)';
    ctx.beginPath();ctx.arc(dp2.sx,dp2.sy,14,0,Math.PI*2);ctx.fill();
    // Gros point rouge
    ctx.fillStyle='#ff0000';
    ctx.beginPath();ctx.arc(dp2.sx,dp2.sy,8,0,Math.PI*2);ctx.fill();
    // Contour blanc pour contraste sur fond sombre
    ctx.strokeStyle='#ffffff';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(dp2.sx,dp2.sy,8,0,Math.PI*2);ctx.stroke();
    // Point central blanc
    ctx.fillStyle='#ffffff';
    ctx.beginPath();ctx.arc(dp2.sx,dp2.sy,2.5,0,Math.PI*2);ctx.fill();
    // Label
    ctx.fillStyle='rgba(0,0,0,0.8)';ctx.fillRect(dp2.sx+14,dp2.sy-11,90,20);
    ctx.fillStyle='#ffaaaa';ctx.font='bold 9px monospace';
    ctx.fillText('\u2620 Loot ('+timeLeft+'min)',dp2.sx+17,dp2.sy+2);
  }

  // ── 4b. Position joueur (toujours visible) ──────────────────
  var pp=toS(player.pos.x,player.pos.z);
  ctx.save();ctx.translate(pp.sx,pp.sy);ctx.rotate(player.yaw);
  ctx.fillStyle='rgba(255,210,70,0.32)';
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-18,-34);ctx.quadraticCurveTo(0,-40,18,-34);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,230,120,0.85)';ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle='#1e90ff';
  ctx.beginPath();ctx.arc(0,0,6,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#fff';
  ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(5,-7);ctx.lineTo(0,-9);ctx.lineTo(-5,-7);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#0b1a33';ctx.lineWidth=1;ctx.stroke();
  ctx.restore();

  // Cercle autour du joueur = rayon de vision actuel
  ctx.strokeStyle='rgba(255,255,255,0.2)';ctx.lineWidth=1;ctx.beginPath();
  var visR=_fogRevealRadius/ww*W;ctx.arc(pp.sx,pp.sy,visR,0,Math.PI*2);ctx.stroke();

  // ── 5. Légende ──────────────────────────────────────────────
  ctx.fillStyle='rgba(0,0,0,0.65)';ctx.fillRect(4,H-70,130,66);
  var leg=[['#1a4a8a','Océan'],['#e8d090','Plage'],['#6abf3a','Plaine'],['#2a7a20','Forêt'],['#888888','Montagne'],['#ffdd00','Campement']];
  for(var li=0;li<leg.length;li++){var lx2=6+(li%2)*65,ly2=H-68+Math.floor(li/2)*20;ctx.fillStyle=leg[li][0];ctx.fillRect(lx2,ly2,12,12);ctx.fillStyle='#fff';ctx.font='9px monospace';ctx.fillText(leg[li][1],lx2+15,ly2+10);}

  if(archipelago){
    ctx.fillStyle='#102536';ctx.fillRect(4,H-76,177,73);
    ctx.font='bold 14px monospace';
    for(const [i,t] of ['A–E  Campements','1–6  Abris en ruine','     Grottes'].entries()){
      ctx.fillStyle=['#ff8b67','#ffdf78','#85e4ff'][i];ctx.fillText(t,12,H-56+i*21);
    }
  }
  if(archipelago){
    ctx.strokeStyle='#85e4ff';ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(22,H-25);ctx.lineTo(15,H-13);ctx.lineTo(29,H-13);ctx.closePath();ctx.stroke();
  }
  // Compteur exploration
  var totalPx=FOG_W*FOG_H,exploredPx=0;
  for(var fi=0;fi<_fogGrid.length;fi++)if(_fogGrid[fi])exploredPx++;
  var pct=Math.round(exploredPx/totalPx*100);
  ctx.fillStyle='rgba(0,0,0,0.65)';ctx.fillRect(4,4,140,22);
  ctx.fillStyle='#aaffaa';ctx.font='bold 11px monospace';ctx.fillText('Exploré : '+pct+'%',8,18);

  // Rose des vents
  ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(W-32,4,28,28);
  ctx.fillStyle='#ff4444';ctx.font='bold 10px monospace';ctx.fillText('N',W-22,16);
  ctx.fillStyle='#aaa';ctx.fillText('S',W-22,30);ctx.fillText('O',W-30,23);ctx.fillText('E',W-12,23);
}

// ── Hotbar ─────────────────────────────────────────────────
// ── Inventaire ─────────────────────────────────────────────
// Structure :
//   INV[0..8]   = hotbar (visible en bas)
//   INV[9..17]  = sac à dos (visible dans l'inventaire seulement si sac équipé)
//   INV[18..26] = réservé futur
// EQUIP = slots d'équipement (main gauche, sac, main droite)

var INV=[];for(var _s=0;_s<14;_s++)INV.push({id:0,qty:0});
var EQUIP={left:{id:0,qty:0},bag:{id:0,qty:0},chest:{id:0,qty:0,durability:0},right:{id:0,qty:0}};
var heldItem={id:0,qty:0};var invOpen=false;

function hasBag(){return EQUIP.bag.id===ITEM_BACKPACK;}

// Donne un item : hotbar d'abord, puis sac si équipé, sinon plein
function pourLooseIntoPouch(pouchId){
  var ammoId=pouchId===ITEM_QUIVER?ITEM_ARROW:ITEM_PEBBLE;
  var mx=pouchId===ITEM_QUIVER?QUIVER_MAX:PEBBLE_POUCH_MAX;
  for(var i=0;i<INV.length;i++){
    if(!INV[i]||INV[i].id!==ammoId||!INV[i].qty)continue;
    for(var p=0;p<INV.length&&INV[i].qty>0;p++){
      if(INV[p]&&INV[p].id===pouchId){
        var a=INV[p].ammo||0, add=Math.min(mx-a,INV[i].qty);
        if(add>0){INV[p].ammo=a+add;INV[i].qty-=add;}
      }
    }
    if(INV[i].qty<=0)INV[i]={id:0,qty:0};
  }
}
function giveItem(id,qty,silent){
  if(!id||!(qty>0))return false;
  if(id===ITEM_PEBBLE_POUCH){grantBag('pouch');return true;}
  if(id===ITEM_QUIVER){grantBag('quiver');return true;}
  if(!silent&&typeof _audioInitialized!=='undefined'&&_audioInitialized)playSoundPickup();
  var bag=hasBag();
  var left=qty;
  if(id===ITEM_PEBBLE&&_hasPouch){
    var add=Math.min(PEBBLE_POUCH_MAX-_pouchAmmo,left);
    if(add>0){_pouchAmmo+=add;left-=add;}
    if(left<=0){if(typeof updateAmmoHud==='function')updateAmmoHud();syncHotbar();return true;}
    if(_pouchAmmo>=PEBBLE_POUCH_MAX&&left>0){
      /* overflow to loose */
    }
  }
  if(id===ITEM_ARROW&&_hasQuiver){
    var addA=Math.min(QUIVER_MAX-_quiverAmmo,left);
    if(addA>0){_quiverAmmo+=addA;left-=addA;}
    if(left<=0){if(typeof updateAmmoHud==='function')updateAmmoHud();syncHotbar();return true;}
  }
  var pouchId=(id===ITEM_ARROW||id===ITEM_PEBBLE)?1:0;
  var hasPouch=false;
  if(pouchId){
    var have=0;
    for(var ci=0;ci<INV.length;ci++)if(INV[ci]&&INV[ci].id===id)have+=INV[ci].qty||0;
    var room=Math.max(0,5-have);
    if(room<=0){
      showPopup(id===ITEM_ARROW?'Max 5 fleches sans carquois':'Max 5 cailloux sans pochette',player.pos.clone().add(new THREE.Vector3(0,1.6,0)));
      return qty;
    }
    if(left>room)left=room;
  }
  function stackRange(a,b){
    var cap=(id===ITEM_PEBBLE||id===ITEM_ARROW)?5:64;
    for(var i=a;i<b&&left>0;i++){
      if(INV[i]&&INV[i].id===id&&INV[i].qty<cap){
        var add=Math.min(cap-INV[i].qty,left);
        INV[i].qty+=add;left-=add;
      }
    }
  }
  function emptyRange(a,b){
    for(var i=a;i<b&&left>0;i++){
      if(!INV[i]||!INV[i].id){
        var add=Math.min(64,left);
        INV[i]={id:id,qty:add,ammo:(id===ITEM_PEBBLE_POUCH||id===ITEM_QUIVER)?0:0};left-=add;
        if(id===ITEM_PEBBLE_POUCH||id===ITEM_QUIVER)pourLooseIntoPouch(id);
      }
    }
  }
  stackRange(0,7);
  if(bag)stackRange(7,14);
  emptyRange(0,7);
  if(bag)emptyRange(7,14);
  syncHotbar();
  if(left===qty){
    showPopup('Inventaire plein !',player.pos.clone().add(new THREE.Vector3(0,2,0)));
    return false;
  }
  if(left>0)return left;
  return true;
}
function canFitItem(id){
  if(!id)return false;
  if(id===ITEM_PEBBLE&&_hasPouch&&_pouchAmmo<PEBBLE_POUCH_MAX)return true;
  if(id===ITEM_ARROW&&_hasQuiver&&_quiverAmmo<QUIVER_MAX)return true;
  var cap=(id===ITEM_PEBBLE||id===ITEM_ARROW)?5:64;
  var max=(typeof hasBag==='function'&&hasBag())?14:7;
  for(var i=0;i<max;i++){
    if(!INV[i]||!INV[i].id)return true;
    if(INV[i].id===id&&INV[i].qty<cap)return true;
  }
  return false;
}
function leftoverGive(id,qty,silent){
  var r=giveItem(id,qty,silent);
  if(r===true)return 0;
  if(r===false)return qty;
  return r;
}
function giveOrDrop(id,qty,x,y,z){
  var left=leftoverGive(id,qty);
  if(left>0&&typeof spawnWorldDrop==='function')spawnWorldDrop(id,left,x,y,z);
}

// Synchronise les icônes de la hotbar (INV 0-6)
function syncHotbar(){if(typeof updateAmmoHud==='function')updateAmmoHud();if(typeof refreshPlaceBtn==='function')refreshPlaceBtn();
  if(typeof fbUpdateToolVM==='function')fbUpdateToolVM();
  for(var h=0;h<7;h++){
    var itemId=INV[h].id;
    HOTBAR[h]=itemId;
    drawIcon(itemId,'icon'+h);
    // Quantité
    var slotEl=document.querySelector('.slot[data-slot="'+h+'"]');
    if(slotEl){
      slotEl.classList.toggle('vacant',!itemId);
      var qEl=slotEl.querySelector('.hb-qty');
      var qty=INV[h].qty;
      if(INV[h].id===ITEM_PEBBLE_POUCH||INV[h].id===ITEM_QUIVER)qty=INV[h].ammo||0;
      if(qty>0&&(qty>1||INV[h].id===ITEM_PEBBLE_POUCH||INV[h].id===ITEM_QUIVER)){
        if(!qEl){qEl=document.createElement('span');qEl.className='hb-qty';qEl.style.cssText='position:absolute;bottom:1px;right:2px;font-size:8px;color:#fff;text-shadow:1px 1px 0 #000;font-weight:bold;pointer-events:none;';slotEl.appendChild(qEl);}
        qEl.textContent=qty;
      } else if(qEl){qEl.textContent='';}
    }
  }
}

var selectedSlot=0;
function selectSlot(n){
  n=((n%7)+7)%7;
  document.querySelectorAll('.slot').forEach(function(s){s.classList.remove('active');});
  var el=document.querySelector('.slot[data-slot="'+n+'"]');if(el){el.classList.add('active');if(typeof fbPopEl==='function')fbPopEl(el);}
  selectedSlot=n;if(typeof fbUpdateToolVM==='function')fbUpdateToolVM();if(typeof refreshPlaceBtn==='function')refreshPlaceBtn();
  var bn=document.getElementById('block-name');
  var itemId=INV[selectedSlot]?INV[selectedSlot].id:0;
  if(bn)clearTimeout(bn._fade);
  if(itemId&&bn){bn.textContent=BNAMES[itemId]||'';bn.style.opacity=1;bn._fade=setTimeout(function(){bn.style.opacity=0;},1500);}
  else if(bn)bn.style.opacity=0;
}
document.querySelectorAll('.slot').forEach(function(s){
  s.addEventListener('pointerdown',function(){selectSlot(parseInt(s.dataset.slot));});
});
window.addEventListener('wheel',function(e){if(!invOpen)selectSlot(selectedSlot+(e.deltaY>0?1:-1));});

// ── Survival helpers ───────────────────────────────────────
function tryUseItem(){
  var slot=INV[selectedSlot];if(!slot||!slot.id||slot.qty<=0)return false;var id=slot.id,pos=player.pos.clone().add(new THREE.Vector3(0,1.2,0));
  if(id===ITEM_STEAK){
    if(player.food>=player.maxFood&&player.stamina>=player.maxStamina){showPopup('Pas faim!',pos);return true;}
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.food=Math.min(player.maxFood,player.food+3);
    player.stamina=Math.min(player.maxStamina,player.stamina+2);
    player.hp=Math.min(player.maxHp,player.hp+1);
    updateBars();showPopup('🥩 +3🍖 +2⚡',pos);if(typeof playSoundEat==='function'){playSoundEat();fbPulse('food-row');fbToast('🍖 +3');}
  } else if(id===ITEM_COOKED_MEAT){
    if(player.food>=player.maxFood&&player.stamina>=player.maxStamina){showPopup('Pas faim!',pos);return true;}
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.food=Math.min(player.maxFood,player.food+6);
    player.stamina=Math.min(player.maxStamina,player.stamina+4);
    player.hp=Math.min(player.maxHp,player.hp+3);
    updateBars();showPopup('🍖 +6🍖 +4⚡',pos);if(typeof playSoundEat==='function'){playSoundEat();fbPulse('food-row');fbToast('🍖 +6');}
  } else if(id===ITEM_CANTEEN_WATER||id===ITEM_WATER_RAIN){
    if(player.thirst>=player.maxThirst){showPopup('Pas soif!',pos);return true;}
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.thirst=Math.min(player.maxThirst,player.thirst+6);
    player.stamina=Math.min(player.maxStamina,player.stamina+2);
    updateBars();showPopup('💧 +6💧 +2⚡ (eau propre)',pos);if(typeof playSoundDrink==='function'){playSoundDrink();fbPulse('thirst-row');fbToast('💧 +6');}
    if(id===ITEM_CANTEEN_WATER||id===ITEM_WATER_RAIN)giveItem(ITEM_CANTEEN,1);
  } else if(id===ITEM_WATER_LAKE){
    if(player.thirst>=player.maxThirst){showPopup('Pas soif!',pos);return true;}
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.thirst=Math.min(player.maxThirst,player.thirst+4);updateBars();
    if(Math.random()<0.10){player_sick=90;player_sick_intensity=1;showPopup('🤢 Eau de lac… tu te sens mal',pos);}
    else showPopup('💧 +4💧 (eau de lac)',pos);if(typeof playSoundDrink==='function'){playSoundDrink();fbPulse('thirst-row');}
    giveItem(ITEM_CANTEEN,1);
  } else if(id===ITEM_WATER_SEA){
    if(player.thirst>=player.maxThirst){showPopup('Pas soif!',pos);return true;}
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.thirst=Math.min(player.maxThirst,player.thirst+2);updateBars();
    if(Math.random()<0.40){player_sick=120;player_sick_intensity=2;showPopup('🤮 Eau salée! Très mauvaise idée.',pos);}
    else showPopup('🧂 +2💧 (eau salée)',pos);if(typeof playSoundDrink==='function'){playSoundDrink();fbPulse('thirst-row');}
    giveItem(ITEM_CANTEEN,1);
  } else if(id===ITEM_WATER_FILTERED){
    if(player.thirst>=player.maxThirst){showPopup('Pas soif!',pos);return true;}
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.thirst=Math.min(player.maxThirst,player.thirst+5);
    player.stamina=Math.min(player.maxStamina,player.stamina+1);updateBars();
    if(Math.random()<0.04){player_sick=60;player_sick_intensity=1;showPopup('💧 +5💧 (filtrée, léger risque)',pos);}
    else showPopup('💧 +5💧 (eau filtrée)',pos);
    giveItem(ITEM_CANTEEN,1);
  } else if(id===ITEM_BOWL_WATER){
    if(player.thirst>=player.maxThirst){showPopup('Déjà désaltéré!',pos);return true;}
    var charges=slot._charges||5;
    var wt=slot._waterType||'lake';
    var gain=(wt==='rain')?3:(wt==='sea')?1:2;
    player.thirst=Math.min(player.maxThirst,player.thirst+gain);
    updateBars();
    charges--;
    if(charges<=0){
      // Bol vide — revenir à ITEM_BOWL
      slot.id=ITEM_BOWL;slot.qty=1;slot._charges=0;slot._waterType='';
      showPopup('🥣 +'+gain+'💧 — Bol vide',pos);
    } else {
      slot._charges=charges;
      showPopup('🥣 +'+gain+'💧 ('+charges+'/5 restantes)',pos);
    }
    if(wt==='sea'&&Math.random()<0.4){player_sick=120;player_sick_intensity=2;showPopup('🤮 Eau salée!',pos);}
    else if(wt==='lake'&&Math.random()<0.1){player_sick=60;player_sick_intensity=1;showPopup('🤢 Eau brute...',pos);}
    syncHotbar();
  } else if(id===ITEM_HERB){
    slot.qty--;if(slot.qty<=0)slot.id=0;
    if(player_poisoned>0||player_sick>0||player_bleeding>0){
      player_poisoned=0;player_sick=0;player_sick_intensity=0;player_bleeding=0;if(EQUIP.chest&&!EQUIP.chest.durability)EQUIP.chest={id:0,qty:0,durability:0};
      var hud=document.getElementById('info');if(hud)hud.style.color='#fff';
      showPopup('🌿 Tous les effets négatifs guéris!',pos);
    } else if(player.hp<player.maxHp){
      player.hp=Math.min(player.maxHp,player.hp+2);updateBars();showPopup('🌿 +2❤️',pos);
    } else {showPopup('🌿 Tu es en bonne santé!',pos);}
  } else if(id===ITEM_BANDAGE){
    if(player.hp>=player.maxHp&&player_bleeding<=0){showPopup('Déjà en pleine santé!',pos);return true;}
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.hp=Math.min(player.maxHp,player.hp+2);
    if(player_bleeding>0){player_bleeding=0;showPopup('🩹 Saignement arrêté! +2❤️',pos);}
    else showPopup('🩹 +2❤️',pos);
    updateBars();
  } else if(id===ITEM_ANTIDOTE){
    slot.qty--;if(slot.qty<=0)slot.id=0;
    if(player_poisoned>0){player_poisoned=0;showPopup('💚 Venin neutralisé!',pos);}
    else if(player_sick>0){player_sick=Math.max(0,player_sick-60);showPopup('💚 Antidote appliqué.',pos);}
    else showPopup('💚 Pas besoin maintenant.',pos);
    var hud=document.getElementById('info');if(hud)hud.style.color='#fff';
    updateBars();
  } else if(id===ITEM_BERRY){
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.food=Math.min(player.maxFood,player.food+1);player.thirst=Math.min(player.maxThirst,player.thirst+1);
    player.stamina=Math.min(player.maxStamina,player.stamina+1);
    updateBars();showPopup('🫐 +1🍖 +1💧',pos);if(typeof playSoundEat==='function'){playSoundEat();fbPulse('food-row');fbToast('🫐 +1');}
  } else if(id===ITEM_BERRY_TOXIC){
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player_poisoned=30;hurtPlayer(1,'Empoisonné par des baies toxiques!');
    showPopup('☠️ Toxique!',pos);
  } else if(id===ITEM_MUSHROOM){
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.food=Math.min(player.maxFood,player.food+2);player.stamina=Math.min(player.maxStamina,player.stamina+2);
    updateBars();showPopup('🍄 +2🍖 +2⚡',pos);
  } else if(id===ITEM_MUSHROOM_TOXIC){
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player_poisoned=60;hurtPlayer(2,'Empoisonné par un champignon toxique!');
    showPopup('☠️ Très toxique!',pos);
  } else if(id===ITEM_RABBIT_MEAT||id===ITEM_VENISON||id===ITEM_CHICKEN_RAW||id===ITEM_FISH_RAW||id===ITEM_STEAK){
    // Viande crue : nourrit peu + risque maladie
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.food=Math.min(player.maxFood,player.food+1);player.stamina=Math.min(player.maxStamina,player.stamina+1);
    if(Math.random()<0.4){player_poisoned=20;showPopup('🤢 Viande crue… mauvaise idée',pos);}
    else{updateBars();showPopup('🥩 +1🍖 (cru)',pos);}
    updateBars();
  } else if(id===ITEM_COOKED_RABBIT){
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.food=Math.min(player.maxFood,player.food+3);player.stamina=Math.min(player.maxStamina,player.stamina+2);
    player.hp=Math.min(player.maxHp,player.hp+1);updateBars();showPopup('🍖 +3🍖 +2⚡',pos);if(typeof playSoundEat==='function'){playSoundEat();fbPulse('food-row');fbToast('🍖 +3');}
  } else if(id===ITEM_COOKED_VENISON){
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.food=Math.min(player.maxFood,player.food+5);player.stamina=Math.min(player.maxStamina,player.stamina+3);
    player.hp=Math.min(player.maxHp,player.hp+2);updateBars();showPopup('🍖 +5🍖 +3⚡',pos);if(typeof playSoundEat==='function'){playSoundEat();fbPulse('food-row');fbToast('🍖 +5');}
  } else if(id===ITEM_COOKED_CHICKEN){
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.food=Math.min(player.maxFood,player.food+4);player.stamina=Math.min(player.maxStamina,player.stamina+2);
    player.hp=Math.min(player.maxHp,player.hp+1);updateBars();showPopup('🍗 +4🍖 +2⚡',pos);if(typeof playSoundEat==='function'){playSoundEat();fbPulse('food-row');fbToast('🍗 +4');}
  } else if(id===ITEM_COOKED_FISH){
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.food=Math.min(player.maxFood,player.food+3);player.thirst=Math.min(player.maxThirst,player.thirst+2);
    player.stamina=Math.min(player.maxStamina,player.stamina+2);
    player.hp=Math.min(player.maxHp,player.hp+1);updateBars();showPopup('🐟 +3🍖 +2💧',pos);
  } else if(id===ITEM_FISHING_ROD){
    // Vérifier qu'on est près de l'eau
    var nearWater=isNearWater(3);
    if(!nearWater){showPopup('🎣 Pêche près de l\'eau!',pos);return true;}
    // Chance de pêche selon densité (pêche trop → moins de poissons)
    var fishChance=Math.max(0.1,0.7-_ecoFishTaken*0.05);
    if(Math.random()<fishChance){
      _ecoFishTaken++;
      giveItem(ITEM_FISH_RAW,1);syncHotbar();
      showPopup('🐟 Poisson pêché! (+1)',pos);
      // Repousse des poissons après 3-5 min
      if(_ecoFishTaken>0)setTimeout(function(){_ecoFishTaken=Math.max(0,_ecoFishTaken-1);},180000+Math.random()*120000);
    } else {
      showPopup('🎣 Rien… essaie ailleurs.',pos);
    }
    return true;
  } else if(id===ITEM_SLING){
    return true;
  } else if(id===ITEM_BOW){
    return true;
  } else if(id===ITEM_FAT){
    if(player.food>=player.maxFood&&player.temp>=10){showPopup('Pas faim!',pos);return true;}
    slot.qty--;if(slot.qty<=0)slot.id=0;
    player.food=Math.min(player.maxFood,player.food+2);
    player.stamina=Math.min(player.maxStamina,player.stamina+1);
    player.temp=Math.min(12,(player.temp||6)+2);
    updateBars();showPopup('🧈 +2🍖 +chaleur',pos);
    if(typeof playSoundEat==='function')playSoundEat();
  } else if(id===ITEM_WATER_FILTER){
    var dirty=[ITEM_WATER_LAKE,ITEM_WATER_SEA,ITEM_CANTEEN_WATER];
    var found=-1;
    for(var fi=0;fi<INV.length;fi++)if(INV[fi]&&dirty.indexOf(INV[fi].id)>=0&&INV[fi].qty>0){found=fi;break;}
    if(found<0){showPopup('Pas d\'eau brute à filtrer (lac/mer/gourde)!',pos);return true;}
    INV[found].qty--;if(INV[found].qty<=0)INV[found].id=0;
    giveItem(ITEM_WATER_FILTERED,1);
    slot._uses=(slot._uses==null?5:slot._uses)-1;
    if(slot._uses<=0){slot.qty--;if(slot.qty<=0)slot.id=0;showPopup('🔬 Filtre usé — eau filtrée obtenue',pos);}
    else showPopup('🔬 Eau filtrée ('+slot._uses+'/5)',pos);
  } else if(id===ITEM_BONE){
    var hb=typeof raycast==='function'?raycast():null;
    if(!hb||hb.bx===null){showPopup('Vise une pousse ou un buisson!',pos);return true;}
    var bb=getBlock(hb.bx,hb.by,hb.bz);
    if(bb===B_SAPLING){
      slot.qty--;if(slot.qty<=0)slot.id=0;
      setBlock(hb.bx,hb.by,hb.bz,B_AIR);
      if(typeof growTreeAt==='function')growTreeAt(hb.bx,hb.bz);
      showPopup('🌳 Engrais — arbre poussé!',pos);
    } else if(bb===B_BERRY_BUSH||bb===B_MUSHROOM_BLOCK||bb===B_HERB_BLOCK){
      slot.qty--;if(slot.qty<=0)slot.id=0;
      var drop=bb===B_BERRY_BUSH?ITEM_BERRY:(bb===B_MUSHROOM_BLOCK?ITEM_MUSHROOM:ITEM_HERB);
      if(typeof spawnWorldDrop==='function')spawnWorldDrop(drop,2,hb.bx+0.5,hb.by+0.8,hb.bz+0.5);
      else giveItem(drop,2);
      showPopup('🌱 Récolte boostée!',pos);
    } else {showPopup('Ça ne pousse pas là',pos);return true;}
  } else if(id===ITEM_BOAT){
    if(typeof tryPlaceRaft==='function'&&tryPlaceRaft()){
      slot.qty--;if(slot.qty<=0)slot.id=0;
    } else return true;
  } else return false;
  syncHotbar();return true;
}
// Détermine le type d'eau à la position du joueur
function getWaterType(wx,wz){
  if(archipelago)return Atlas.at(Math.floor(wx),Math.floor(wz)).fresh?'lake':'sea';
  var isl=getIsland(Math.floor(wx),Math.floor(wz));
  if(isl===0)return'sea';      // océan → eau salée
  if(isLake(Math.floor(wx),Math.floor(wz)))return'lake'; // lac
  return'lake'; // eau de rivière = traiter comme lac
}

function tryFillCanteen(){
  var slot=INV[selectedSlot];
  var isBowl=(slot&&slot.id===ITEM_BOWL);
  var isBowlFull=(slot&&slot.id===ITEM_BOWL_WATER);
  var isCanteen=(slot&&slot.id===ITEM_CANTEEN);
  if(!isBowl&&!isBowlFull&&!isCanteen)return;
  // Bol déjà plein → message
  if(isBowlFull){showPopup('🥣 Bol déjà plein ('+(slot._charges||5)+'/5)!',player.pos.clone().add(new THREE.Vector3(0,1,0)));return;}
  var inW=isNearWater(2);
  var wxMods=getWeatherMods();
  var pos=player.pos.clone().add(new THREE.Vector3(0,1,0));
  // Pluie
  if(wxMods.rain&&_rainIntensity>0.5){
    if(isBowl){
      slot.id=ITEM_BOWL_WATER;slot._charges=5;slot._waterType='rain';
      showPopup('🌧 Bol rempli ×5 (eau de pluie)',pos);
    } else {
      slot.qty--;if(slot.qty<=0)slot.id=0;
      giveItem(ITEM_WATER_RAIN,1);
      showPopup('🌧 Gourde remplie (eau de pluie)',pos);
    }
    syncHotbar();return;
  }
  if(!inW){showPopup("Approche-toi de l'eau!",pos);return;}
  var px=player.pos.x,pz=player.pos.z;
  var wtype=getWaterType(px,pz);
  if(isBowl){
    // Transformer bol vide → bol plein avec 5 charges
    slot.id=ITEM_BOWL_WATER;
    slot._charges=5;
    slot._waterType=wtype;
    var wtxt=(wtype==='sea')?'eau salée':'eau de lac';
    showPopup('🥣 Bol rempli ×5 ('+wtxt+')',pos);
    syncHotbar();
  } else {
    // Gourde
    slot.qty--;if(slot.qty<=0)slot.id=0;
    var result=(wtype==='sea')?ITEM_WATER_SEA:ITEM_WATER_LAKE;
    var label=(wtype==='sea')?'🧂 Gourde : eau salée!':'💧 Gourde : eau de lac!';
    giveItem(result,1);syncHotbar();
    showPopup(label,pos);
  }
}
var _spawnPoint={x:null,z:null};
var _worldSpawn={x:null,y:null,z:null};
// ── Icônes hotbar (ligne déplacée depuis la fin de js/textures.js,
//    voir l'explication là-bas) ─────────────────────────────
for(var _i=0;_i<HOTBAR.length;_i++)drawIcon(HOTBAR[_i],'icon'+_i);
