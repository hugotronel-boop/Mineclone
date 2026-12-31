// ═══════════════════════════════════════════════════════
//  CONSTANTS & GLOBALS
// ═══════════════════════════════════════════════════════
var isMobile = ('ontouchstart' in window)||(navigator.maxTouchPoints>0);
var PERF={
  res: isMobile?0.62:1,
  far: isMobile?88:400,
  maxAnimals: isMobile?22:70,
  maxParticles: isMobile?24:90,
  rainN: isMobile?48:200,
  rainRes: isMobile?0.45:1,
  animalDist2: isMobile?28*28:80*80,
  unloadPad: isMobile?1:2
};
var CHUNK_SIZE=16,CHUNK_HEIGHT=256,RENDER_DIST=isMobile?2:4;
var _wasInWater=false;
var GRAVITY=-25,JUMP_FORCE=7.1,MOVE_SPEED=5,SEA_LEVEL=20;
var gameMode='survival'; // 'survival' | 'creative' (switch dans les paramètres)
var introPlaying=false; // vidéo d'intro en cours (Nouvelle partie uniquement, non zappable)
function isCreative(){return gameMode==='creative';}
var SPRINT_SPEED=MOVE_SPEED*1.7,_sprintDrainTimer=0,_actionDrainTimer=0,_heldTorchTimer=0;

// Cycle jour/nuit
var DAY_DURATION=10*60,DUSK_DURATION=1.5*60,NIGHT_DURATION=7*60,DAWN_DURATION=1.5*60;
var DAY_CYCLE_TOTAL=DAY_DURATION+DUSK_DURATION+NIGHT_DURATION+DAWN_DURATION;
var dayTime=0,phase='day';

// ═══════════════════════════════════════════════════════
//  SYSTÈME MÉTÉO
// ═══════════════════════════════════════════════════════
// Séquence : soleil → pluie → brouillard → froid → soleil
var WEATHER_SEQUENCE=['clear','rain','fog','cold'];
var WEATHER_DURATION_MIN=5*60;  // 5 min min
var WEATHER_DURATION_MAX=8*60;  // 8 min max

var weather={
  current:'clear',     // météo active
  next:'rain',         // prochaine météo
  timer:0,             // temps écoulé dans la météo actuelle
  duration:360,        // durée de la météo actuelle (secondes)
  transition:0,        // 0..1 : fondu vers la nouvelle météo
  transitioning:false  // en cours de transition ?
};

var _rainCanvas=null,_rainCtx=null,_rainDrops=[];
var _rainIntensity=0;    // 0..1 lissé
var _fogIntensity=0;     // 0..1 lissé

function initWeatherCanvas(){
  _rainCanvas=document.getElementById('rain-canvas');
  var rr=PERF.rainRes;
  _rainCanvas.width=Math.max(160,window.innerWidth*rr);_rainCanvas.height=Math.max(90,window.innerHeight*rr);
  _rainCtx=_rainCanvas.getContext('2d');
  for(var i=0;i<PERF.rainN;i++){_rainDrops.push({x:Math.random()*_rainCanvas.width,y:Math.random()*_rainCanvas.height,len:8+Math.random()*14,speed:6+Math.random()*8,opacity:0.3+Math.random()*0.5});}
  window.addEventListener('resize',function(){if(!_rainCanvas)return;_rainCanvas.width=Math.max(160,window.innerWidth*PERF.rainRes);_rainCanvas.height=Math.max(90,window.innerHeight*PERF.rainRes);});
}

function weatherDuration(){return WEATHER_DURATION_MIN+(Math.random()*(WEATHER_DURATION_MAX-WEATHER_DURATION_MIN));}

function nextWeather(current){var idx=WEATHER_SEQUENCE.indexOf(current);return WEATHER_SEQUENCE[(idx+1)%WEATHER_SEQUENCE.length];}

function updateWeather(dt){
  // Avance le timer
  weather.timer+=dt;
  // Transition (dernier 20% de la durée)
  var transitionStart=weather.duration*0.8;
  if(weather.timer>=transitionStart&&!weather.transitioning){
    weather.transitioning=true;weather.next=nextWeather(weather.current);
  }
  if(weather.transitioning){
    weather.transition=Math.min(1,(weather.timer-transitionStart)/(weather.duration*0.2));
  }
  // Changement de météo
  if(weather.timer>=weather.duration){
    weather.current=weather.next;weather.timer=0;weather.duration=weatherDuration();
    weather.transitioning=false;weather.transition=0;
  }

  // Calcul des intensités lissées
  var targetRain=(weather.current==='rain')?1:0;
  var targetFog=(weather.current==='fog')?1:0;
  // Pendant la transition, interpoler vers la prochaine météo
  if(weather.transitioning){
    var t=weather.transition;
    targetRain=targetRain*(1-t)+((weather.next==='rain')?1:0)*t;
    targetFog=targetFog*(1-t)+((weather.next==='fog')?1:0)*t;
  }
  _rainIntensity+=(targetRain-_rainIntensity)*dt*0.5;
  _fogIntensity+=(targetFog-_fogIntensity)*dt*0.3;

  // DOM overlays
  updatePlayerShelter(dt);
  var rainEl=document.getElementById('rain-canvas');
  var fogEl=document.getElementById('fog-overlay');
  var coldEl=document.getElementById('cold-vignette');
  if(rainEl)rainEl.classList.toggle('active',_rainIntensity>0.05&&!_playerSheltered);
  if(coldEl)coldEl.classList.toggle('active',weather.current==='cold'||(weather.transitioning&&weather.next==='cold'));
  // Brouillard volumétrique dynamique
  updateVolFog(_fogIntensity);
}

function updateVolFog(intensity){
  var fogEl=document.getElementById('fog-overlay');
  var floorEl=document.getElementById('fog-floor');
  if(!fogEl||!floorEl)return;

  // Couleurs selon phase jour/nuit
  var fogColors={
    day:    {r:180, g:200, b:185},  // vert-gris, forêt brumeuse
    dusk:   {r:120, g:100, b: 90},  // brun orangé crépuscule
    night:  {r: 10, g: 18, b: 38},  // bleu nuit profond
    dawn:   {r:100, g:110, b:130}   // gris bleuté aube
  };

  // Pluie → brouillard plus froid et plus dense
  var wxm=getWeatherMods();
  var col=fogColors[phase]||fogColors.day;
  if(wxm.rain){col={r:Math.max(0,col.r-30),g:Math.max(0,col.g-20),b:Math.min(255,col.b+20)};}
  if(wxm.cold){col={r:Math.max(0,col.r-20),g:Math.max(0,col.g-10),b:Math.min(255,col.b+40)};}

  var r=col.r,g=col.g,b=col.b;

  // Intensité : météo brouillard + nuit + pluie
  var nightBoost=(phase==='night')?0.55:(phase==='dusk'||phase==='dawn')?0.22:0;
  var rainBoost=wxm.rain?0.15:0;
  var effectiveIntensity=Math.min(1, intensity + nightBoost + rainBoost);

  if(effectiveIntensity<0.02){
    fogEl.style.opacity='0';
    floorEl.style.opacity='0';
    return;
  }

  // Overlay principal : vignette radiale, plus dense sur les bords
  var centerAlpha=0;
  var midAlpha=effectiveIntensity*0.3;
  var edgeAlpha=effectiveIntensity*0.72;
  fogEl.style.background=
    'radial-gradient(ellipse at 50% 60%, '+
    'rgba('+r+','+g+','+b+','+centerAlpha+') 0%, '+
    'rgba('+r+','+g+','+b+','+midAlpha+') 45%, '+
    'rgba('+r+','+g+','+b+','+edgeAlpha+') 100%)';
  fogEl.style.opacity='1';

  // Couche sol : gradient linéaire du bas vers le milieu, plus dense
  var floorAlpha=Math.min(0.85, effectiveIntensity*0.65 + nightBoost*0.3);
  var floorMidAlpha=Math.min(0.4, effectiveIntensity*0.2);
  floorEl.style.background=
    'linear-gradient(to top, '+
    'rgba('+r+','+g+','+b+','+floorAlpha+') 0%, '+
    'rgba('+r+','+g+','+b+','+floorMidAlpha+') 60%, '+
    'rgba('+r+','+g+','+b+',0) 100%)';
  floorEl.style.opacity='1';
}

function renderRain(){
  if(!_rainCtx||_rainIntensity<0.02)return;
  updatePlayerShelter(0.2);
  if(_playerSheltered){_rainCtx.clearRect(0,0,_rainCanvas.width,_rainCanvas.height);return;}
  var W=_rainCanvas.width,H=_rainCanvas.height;
  _rainCtx.clearRect(0,0,W,H);
  _rainCtx.save();
  for(var i=0;i<_rainDrops.length;i++){
    var d=_rainDrops[i];
    d.y+=d.speed;if(d.y>H){d.y=-d.len;d.x=Math.random()*W;}
    _rainCtx.beginPath();
    _rainCtx.moveTo(d.x,d.y);
    _rainCtx.lineTo(d.x+d.len*0.18,d.y+d.len); // légère inclinaison
    _rainCtx.strokeStyle='rgba(180,210,255,'+d.opacity*_rainIntensity+')';
    _rainCtx.lineWidth=0.8;_rainCtx.stroke();
  }
  _rainCtx.restore();
}

function getWeatherMods(){
  var isRain=(weather.current==='rain');
  var isFog=(weather.current==='fog');
  var isColdW=(weather.current==='cold');
  if(weather.transitioning){
    var t=weather.transition;
    isRain=isRain||(weather.next==='rain'&&t>0.3);
    isFog=isFog||(weather.next==='fog'&&t>0.3);
    isColdW=isColdW||(weather.next==='cold'&&t>0.3);
  }
  return{rain:isRain,fog:isFog,cold:isColdW};
}

function getWeatherIcon(){
  var icons={clear:'☀️',rain:'🌧',fog:'🌫',cold:'❄️'};
  return icons[weather.current]||'☀️';
}

// IDs blocs
// Audio vars — déclarés tôt pour éviter ReferenceError
// (declared above)
var _ac=null,_masterGain=null,_ambiGain=null,_musicGain=null,_sfxGain=null;
var _windNode=null,_rainAmbiNode=null,_fireNode=null,_waterNode=null,_caveDrone=null;
var _faunaT=0,_dripT=0,_heartT=0;
var _musicNodes=[],_musicTimer=0,_footstepBuf=0;
var _ambiTimer=0,_dirSoundTimer=0;

function isNearWater(radius){
  if(typeof player==='undefined'||typeof getBlock==='undefined'||typeof B_WATER==='undefined')return false;
  var bpx=Math.floor(player.pos.x),bpy=Math.floor(player.pos.y),bpz=Math.floor(player.pos.z);
  for(var dx=-radius;dx<=radius;dx++)for(var dz=-radius;dz<=radius;dz++){
    for(var dy=0;dy>=-4;dy--){
      if(getBlock(bpx+dx,bpy+dy,bpz+dz)===B_WATER)return true;
    }
  }
  return false;
}
function nearestWaterPos(radius){
  if(typeof player==='undefined'||typeof getBlock==='undefined'||typeof B_WATER==='undefined')return null;
  var bpx=Math.floor(player.pos.x),bpy=Math.floor(player.pos.y),bpz=Math.floor(player.pos.z);
  for(var dx=-radius;dx<=radius;dx++)for(var dz=-radius;dz<=radius;dz++){
    for(var dy=0;dy>=-4;dy--){
      if(getBlock(bpx+dx,bpy+dy,bpz+dz)===B_WATER)
        return new THREE.Vector3(bpx+dx+0.5,bpy+dy+1,bpz+dz+0.5);
    }
  }
  return null;
}
var B_AIR=0,B_GRASS=1,B_DIRT=2,B_STONE=3,B_SAND=4,B_WOOD=5,B_LEAF=6,B_WATER=7,B_SNOW=8,B_GRAVEL=9,B_COAL=10,B_IRON=11;
var B_TORCH=12,B_FENCE=13,B_DOOR=14,B_STAIRS=15,B_CAMPFIRE=16,B_CHEST=17,B_GRILL=18,B_TENT=19;
var B_WALL=20,B_FLOOR=21,B_ROOF=22,B_WALL_NARROW=23;
var B_BED=127;
var B_WATER_COLLECTOR=128,B_WATER_COLLECTOR_FULL=129;
var ITEM_WATER_COLLECTOR=91;
var ITEM_PEBBLE=92,ITEM_PEBBLE_POUCH=93,ITEM_QUIVER=94;
var ITEM_WALL=95,ITEM_FLOOR=96,ITEM_ROOF=97,ITEM_WALL_DOOR=98;
var PEBBLE_POUCH_MAX=20,QUIVER_MAX=10;
var B_BERRY_BUSH=120,B_MUSHROOM_BLOCK=121,B_HERB_BLOCK=122,B_NETTLES=123,B_BERRY_EMPTY=130,B_DOOR_TOP=131;
var B_STUMP=124;       // souche d'arbre après coupe
var B_SAPLING=125;     // pousse d'arbre (plantable)
var B_FISHING_ROD=126; // (item, pas bloc)
var BNAMES=['Air','Gazon','Terre','Pierre','Sable','Bois','Feuilles','Eau','Neige','Gravier','Charbon','Minerai de fer','Torche','Clôture','Porte','Escalier'];
var HOTBAR=[0,0,0,0,0,0,0];
var ITEM_STEAK=20,ITEM_WOOL=21,ITEM_FIBER=22,ITEM_RESIN=23,ITEM_IRON=24,ITEM_LEATHER=25,ITEM_BONE=26;
// Ressources animales
var ITEM_RABBIT_MEAT=61,ITEM_VENISON=62,ITEM_CHICKEN_RAW=63,ITEM_FISH_RAW=64,ITEM_FAT=65,ITEM_FEATHER=66,ITEM_FUR=67;
// Vêtements
var ITEM_FUR_COAT=88;    // manteau de fourrure (+3 chaleur, durabilité 200)
var ITEM_LEATHER_VEST=89; // veste de cuir (+1 chaleur, durabilité 300)
var ITEM_WOOL_CLOAK=90;   // cape en laine (+2 chaleur, durabilité 150)
var ITEM_COOKED_RABBIT=68,ITEM_COOKED_VENISON=69,ITEM_COOKED_CHICKEN=70,ITEM_COOKED_FISH=71;
// Plantes sauvages
var ITEM_BERRY=72,ITEM_BERRY_TOXIC=73,ITEM_MUSHROOM=74,ITEM_MUSHROOM_TOXIC=75;
var ITEM_BERRY_SEED=76,ITEM_MUSHROOM_SPORE=77;
// Eau différenciée
var ITEM_WATER_LAKE=78,ITEM_WATER_SEA=79,ITEM_WATER_FILTERED=80,ITEM_WATER_RAIN=81;
var ITEM_BOWL=82,ITEM_BOWL_WATER=83,ITEM_HERB=84;
var ITEM_ANTIDOTE=85;   // antidote contre venin
var ITEM_TREE_SEED=86;  // graine d'arbre (plantable)
var ITEM_FISHING_ROD=87; // canne à pêche
// États
var player_poisoned=0,player_sick=0,player_sick_intensity=0;
var player_bleeding=0;   // saignement (secondes) — perd 1hp/4splayer_sick=0;player_sick_intensity=0;
var ITEM_TO_BLOCK={};

var FDEF={1:{t:'#6abf3a',s:'#8B5E1A',b:'#7a5010'},2:{t:'#8B5E1A',s:'#7a4f14',b:'#6a4008'},3:{t:'#828282',s:'#6e6e6e',b:'#606060'},4:{t:'#E2D06E',s:'#D4C45A',b:'#C8B84E'},5:{t:'#A0804A',s:'#7A5C2A',b:'#A0804A'},6:{t:'#4CB830',s:'#3A9020',b:'#2E7818'},7:{t:'#2E7AE0',s:'#1E60CC',b:'#1850B8'},8:{t:'#EEEEFF',s:'#D4D4EE',b:'#C0C0E0'},9:{t:'#A09080',s:'#8C7A6A',b:'#7A6858'},10:{t:'#525252',s:'#404040',b:'#303030'},11:{t:'#8a7060',s:'#c87840',b:'#7a6050'},12:{t:'#ffee44',s:'#cc8800',b:'#5a3000'},13:{t:'#A0804A',s:'#7A5C2A',b:'#5a3c1a'},14:{t:'#c09050',s:'#8a6030',b:'#5a3c1a'},15:{t:'#A0804A',s:'#7A5C2A',b:'#5a3c1a'}};
var FACE_BR={top:1.0,side:0.72,bot:0.45};

function hexToRgb(h){h=h.replace('#','').padStart(6,'0');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}

// Utilitaire de base (encore utilisé pour blocs secondaires)
function makeTex(hexColor,seed,br){
  var cv=document.createElement('canvas');cv.width=cv.height=16;var ctx=cv.getContext('2d');
  var rgb=hexToRgb(hexColor),r=Math.round(rgb[0]*br),g=Math.round(rgb[1]*br),b=Math.round(rgb[2]*br);
  ctx.fillStyle='rgb('+r+','+g+','+b+')';ctx.fillRect(0,0,16,16);
  for(var py=0;py<16;py++)for(var px=0;px<16;px++){
    var n=ntex(px,py,seed),d=n>0.65?18:n<0.35?-18:0;if(!d)continue;
    ctx.fillStyle='rgb('+Math.max(0,Math.min(255,r+d))+','+Math.max(0,Math.min(255,g+d))+','+Math.max(0,Math.min(255,b+d))+')';ctx.fillRect(px,py,1,1);
  }
  return new THREE.CanvasTexture(cv);
}

// Bruit de valeur périodique. Les coordonnées sont normalisées sur la tuile.
// Aucun appel au générateur aléatoire du monde pour les matières.
function ntex(x,y,seed){
  let h=Math.imul(x,0x1f1f1f1f)^Math.imul(y,0x6c8e9cf5)^Math.imul(seed,0x9e3779b1);
  h=Math.imul(h^(h>>>16),0x7feb352d);
  h=Math.imul(h^(h>>>15),0x846ca68b);
  return ((h^(h>>>16))>>>0)/4294967296;
}

var SurfaceNoise=(function(){
  const swatches=new Map(), terrainMaps=new WeakMap();
  function field(u,v,nx,ny,seed){
    const x=(u-Math.floor(u))*nx, y=(v-Math.floor(v))*ny;
    const i=Math.floor(x), j=Math.floor(y), k=(i+1)%nx, l=(j+1)%ny;
    const fx=x-i, fy=y-j, a=fx*fx*(3-2*fx), b=fy*fy*(3-2*fy);
    const top=ntex(i,j,seed)*(1-a)+ntex(k,j,seed)*a;
    const bot=ntex(i,l,seed)*(1-a)+ntex(k,l,seed)*a;
    return (top+(bot-top)*b)*2-1;
  }
  function fractal(u,v,nx,ny,seed){
    return .57*field(u,v,nx,ny,seed)+.29*field(u,v,nx*2,ny*2,seed+31)
          +.14*field(u,v,nx*4,ny*4,seed+71);
  }
  // Fréquences horizontale / verticale, contraste, décalage chaud-froid.
  const style={
    grass:[4,4,.34,15], leaf:[3,3,.37,12], stone:[3,5,.32,-4],
    soil:[3,4,.30,6], sand:[2,5,.16,5], snow:[4,3,.10,-7],
    bark:[7,2,.34,7], plank:[2,7,.27,7], metal:[4,6,.22,-4],
    wool:[5,5,.23,5], fur:[3,6,.28,5], scales:[5,3,.32,-5],
    cloth:[4,5,.26,4], skin:[3,3,.14,4], item:[4,4,.17,3]
  };
  function tint(d,i,n,profile){
    const factor=1+profile[2]*n, warm=profile[3]*n;
    d[i]=d[i]*factor+warm;
    d[i+1]=d[i+1]*factor;
    d[i+2]=d[i+2]*factor-warm;
  }
  function paint(cv,kind,seed,cell=1){
    const ctx=cv.getContext('2d'), w=cv.width,h=cv.height;
    const img=ctx.getImageData(0,0,w,h), d=img.data, profile=style[kind];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(y*w+x)*4;
      if(!d[i+3])continue;
      const px=Math.floor(x/cell),py=Math.floor(y/cell);
      const n=fractal((px+.5)*cell/w,(py+.5)*cell/h,profile[0],profile[1],seed);
      tint(d,i,n+.26*(ntex(px,py,seed+97)-.5),profile);
    }
    ctx.putImageData(img,0,0);
    return cv;
  }
  // Remplit directement un morceau d'atlas sans lecture du canvas par couleur.
  function fillTile(img,x0,y0,color,kind,seed){
    const d=img.data,profile=style[kind];
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const i=((y0+y)*img.width+x0+x)*4;
      d[i]=color>>>16;d[i+1]=(color>>8)&255;d[i+2]=color&255;d[i+3]=255;
      if(!profile)continue;
      // Sur les faces verticales du bestiaire, U suit la hauteur du modèle.
      let n=fractal((x+.5)/16,(y+.5)/16,profile[0],profile[1],seed);
      if(kind==='scales')n+=((x+((y>>1)&1))%3===0?-.3:.12);
      if(kind==='wool')n=.55*n+.45*(1-2.7*Math.abs(n));
      tint(d,i,n+.32*(ntex(x,y,seed+147)-.5),profile);
    }
  }
  function solid(color,kind){
    const key=kind+':'+color;
    if(!swatches.has(key)){
      const cv=cvTex(),ctx=cv.getContext('2d'),img=ctx.createImageData(16,16);
      fillTile(img,0,0,color,kind,color);
      ctx.putImageData(img,0,0);
      swatches.set(key,new THREE.CanvasTexture(cv,kind,img.data));
    }
    return new THREE.MeshBasicMaterial({map:swatches.get(key)});
  }
  function blockStyle(id,face){
    if(id===B_GRASS&&face==='top')return 'grass';
    if(id===B_SAND)return 'sand';
    if(id===B_SNOW)return 'snow';
    if(id===B_DIRT||id===B_GRASS)return 'soil';
    if(id===B_WOOD||id===B_STUMP)return face==='side'?'bark':'plank';
    if(id===B_STONE||id===B_GRAVEL||id===B_COAL||id===B_IRON)return 'stone';
    if(id===B_LEAF||id===B_BERRY_BUSH||id===B_BERRY_EMPTY||id===B_SAPLING||
       id===B_NETTLES||id===B_HERB_BLOCK)return 'leaf';
    if(id===B_TENT||id===B_BED)return 'cloth';
    if(id===B_GRILL)return 'metal';
    if(id===B_MUSHROOM_BLOCK||id===B_TORCH)return 'item';
    return 'plank';
  }
  function bakeBlocks(textures){
    const seen=new Set();
    textures.forEach((faces,id)=>{
      if(id===B_WATER)return;
      for(const face in faces){
        const tex=faces[face];
        if(!tex||seen.has(tex))continue;
        seen.add(tex);
        const cv=tex._cv;
        tex.surface=blockStyle(id,face);
        paint(cv,tex.surface,id*117+53,cv.width===32?2:1);
      }
    });
  }
  // Huit blocs par période, dont chaque pixel reste à l'échelle voxel.
  // Les grandes faces fusionnées conservent leurs quatre sommets.
  const span=8;
  function terrain(base,id,face){
    if(terrainMaps.has(base))return terrainMaps.get(base);
    const cv=document.createElement('canvas'),s=span*16;
    cv.width=cv.height=s;
    const ctx=cv.getContext('2d'),src=base._cv,profile=style[blockStyle(id,face)];
    const scatter=id===B_LEAF||id===B_STONE||id===B_DIRT||id===B_SAND||id===B_SNOW||
                  id===B_GRAVEL||(id===B_GRASS&&face==='top');
    ctx.imageSmoothingEnabled=false;
    for(let j=0;j<span;j++)for(let i=0;i<span;i++){
      ctx.save();
      ctx.translate(i*16+8,j*16+8);
      if(scatter)ctx.rotate(Math.floor(ntex(i,j,id)*4)*Math.PI/2);
      ctx.drawImage(src,-8,-8,16,16);
      ctx.restore();
    }
    const img=ctx.getImageData(0,0,s,s),d=img.data;
    const ore=id===B_IRON||id===B_COAL;
    const bark=(id===B_WOOD||id===B_STUMP)&&face==='side';
    for(let y=0;y<s;y++)for(let x=0;x<s;x++){
      const i=4*(x+y*s);
      if(!d[i+3])continue;
      const u=x/s,v=y/s;
      const patches=fractal(u,v,3,3,id+280);
      const detail=field(u,v,27,24,id+157);
      if(ore){
        // Des inclusions irrégulières plutôt que le même filon sur chaque bloc.
        const vein=fractal(u,v,31,24,id+118);
        const rock=118+23*detail;
        if(vein>.16){
          const iron=id===B_IRON;
          d[i]=(iron?204:30)+vein*19;
          d[i+1]=(iron?159:27)+vein*13;
          d[i+2]=(iron?126:34)+vein*9;
        }else d[i]=d[i+1]=d[i+2]=rock;
      }
      if(bark){
        const fibre=fractal(u+.012*patches,v,49,6,id+119);
        d[i]=93+fibre*53;d[i+1]=68+fibre*37;d[i+2]=42+fibre*23;
      }
      tint(d,i,patches+.31*detail,profile);
    }
    ctx.putImageData(img,0,0);
    const tex=new THREE.CanvasTexture(cv,blockStyle(id,face),img.data);
    terrainMaps.set(base,tex);
    return tex;
  }
  // Origine en coordonnées monde, y compris pour les régions négatives.
  // On décale par blocs entiers, sans changer l'orientation des dessins.
  function mapChunk(bucket,base,seed){
    const id=bucket.id;
    if(!base||(id>B_IRON&&id!==B_STUMP))return base;
    const pos=bucket.pos,uv=bucket.uv;
    const salt=Math.floor(seed*997);
    const dx=Math.floor(ntex(17,id,salt)*span),dy=Math.floor(ntex(31,id,salt)*span);
    for(let i=0,j=0;i<pos.length;i+=12,j+=8){
      const onX=pos[i]===pos[i+3]&&pos[i]===pos[i+6];
      const side=bucket.face==='side';
      const axis=side&&onX?2:0,other=side?1:2;
      // Calculer le sens depuis les diagonales du quad (faces opposées).
      const uDir=(pos[i+axis+6]-pos[i+axis])*(uv[j+4]-uv[j])<0?-1:1;
      const vDir=(pos[i+other+6]-pos[i+other])*(uv[j+5]-uv[j+1])<0?-1:1;
      const u=(uDir*pos[i+axis]-uv[j]+dx)%span;
      const v=(vDir*pos[i+other]-uv[j+1]+dy)%span;
      for(let q=j;q<j+8;q+=2){
        uv[q]=(uv[q]+u)/span;uv[q+1]=(uv[q+1]+v)/span;
      }
    }
    return terrain(base,id,bucket.face);
  }
  return {field,fractal,paint,fillTile,solid,bakeBlocks,mapChunk};
})();
function px(ctx,x,y,r,g,b){ctx.fillStyle='rgb('+r+','+g+','+b+')';ctx.fillRect(x,y,1,1);}
function cvTex(){var cv=document.createElement('canvas');cv.width=cv.height=16;return cv;}

