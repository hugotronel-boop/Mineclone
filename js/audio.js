var lastTime=0,fpsBuf=[],lastFPSt=0;
// ════════════════════════════════════════════════════════
//  SYSTÈME AUDIO — Web Audio API (SFX/ambiances) + musiques MP3 (audio/)
// ════════════════════════════════════════════════════════
// (declared above)

function initAudio(){
  if(_ac)return;
  try{
    _ac=new(window.AudioContext||window.webkitAudioContext)();
    _masterGain=_ac.createGain();_masterGain.gain.value=SETTINGS.volume/100;_masterGain.connect(_ac.destination);
    _ambiGain=_ac.createGain();_ambiGain.gain.value=0.35;_ambiGain.connect(_masterGain);
    _musicGain=_ac.createGain();_musicGain.gain.value=0.18;_musicGain.connect(_masterGain);
    _sfxGain=_ac.createGain();_sfxGain.gain.value=0.6;_sfxGain.connect(_masterGain);
  }catch(e){}
}
function _vol(){return SETTINGS.volume/100;}

// ── Utilitaires de synthèse ─────────────────────────────
function _beep(freq,dur,type,gain,detune,dest){
  if(!_ac)return null;
  var o=_ac.createOscillator(),g=_ac.createGain();
  o.type=type||'sine';o.frequency.value=freq;
  if(detune)o.detune.value=detune;
  g.gain.setValueAtTime(gain||0.3,_ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,_ac.currentTime+dur);
  o.connect(g);g.connect(dest||_sfxGain);
  o.start();o.stop(_ac.currentTime+dur);
  return o;
}
function _noise(dur,gain,filter,dest){
  if(!_ac)return;
  var buf=_ac.createBuffer(1,Math.ceil(_ac.sampleRate*dur),_ac.sampleRate);
  var d=buf.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  var src=_ac.createBufferSource(),g=_ac.createGain();
  src.buffer=buf;
  g.gain.setValueAtTime(gain||0.2,_ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,_ac.currentTime+dur);
  if(filter){var f=_ac.createBiquadFilter();f.type=filter.type||'lowpass';f.frequency.value=filter.freq||800;src.connect(f);f.connect(g);}
  else src.connect(g);
  g.connect(dest||_sfxGain);src.start();
}

// ════════════════════════════════════════════════════════
//  SFX — EFFETS SONORES
// ════════════════════════════════════════════════════════

// Pas selon le sol
var _stepTimer=0,_stepInterval=0.38;
function playFootstep(blockBelow,vol){
  if(!_ac)return;
  vol=vol==null?1:vol;
  var t=blockBelow;
  if(t===B_GRASS||t===B_DIRT||t===B_HERB_BLOCK||t===B_BERRY_BUSH){
    _noise(0.08,0.12*vol,{type:'lowpass',freq:300});
    _beep(80+Math.random()*30,0.08,'sine',0.04*vol);
  } else if(t===B_STONE||t===B_GRAVEL||t===B_COAL||t===B_IRON){
    _noise(0.06,0.15*vol,{type:'highpass',freq:400});
    _beep(200+Math.random()*50,0.05,'square',0.03*vol);
  } else if(t===B_SAND){
    _noise(0.1,0.08*vol,{type:'lowpass',freq:600});
  } else if(t===B_WOOD||t===B_STAIRS||t===B_FENCE){
    _noise(0.07,0.13*vol,{type:'bandpass',freq:500});
    _beep(150+Math.random()*40,0.06,'sawtooth',0.04*vol);
  } else if(t===B_WATER){
    _noise(0.12,0.1*vol,{type:'lowpass',freq:1200});
    _beep(600,0.1,'sine',0.05*vol);
  } else if(t===B_SNOW){
    _noise(0.09,0.07*vol,{type:'lowpass',freq:400});
  } else {
    _noise(0.07,0.1*vol,{type:'lowpass',freq:500});
  }
}

// Cassage de bloc
function playSoundBreak(blockType){
  emitNoise(14,'break');
  if(!_ac)return;
  if(blockType===B_WOOD||blockType===B_LEAF||blockType===B_STUMP){
    _noise(0.18,0.32,{type:'lowpass',freq:550});
    _beep(110,0.14,'sawtooth',0.1);
    _beep(70,0.22,'sine',0.08);
  } else if(blockType===B_COAL||blockType===B_IRON){
    _noise(0.14,0.28,{type:'highpass',freq:500});
    _beep(980,0.08,'sine',0.16);
    _beep(1460,0.12,'triangle',0.1);
    _beep(220,0.16,'square',0.08);
  } else if(blockType===B_STONE||blockType===B_GRAVEL){
    _noise(0.14,0.34,{type:'highpass',freq:280});
    _beep(160,0.12,'square',0.12);
    _beep(80,0.18,'sine',0.08);
  } else if(blockType===B_GRASS||blockType===B_DIRT){
    _noise(0.12,0.22,{type:'lowpass',freq:360});
    _beep(90,0.1,'sine',0.05);
  } else {
    _noise(0.1,0.22,{type:'lowpass',freq:500});
    _beep(140,0.08,'sine',0.05);
  }
}

// Pose de bloc
function playSoundPlace(){
  emitNoise(8,'place');
  if(!_ac)return;
  _noise(0.08,0.15,{type:'lowpass',freq:500});
  _beep(200,0.06,'sine',0.06);
}

// Dégâts reçus
function playSoundHurt(){
  if(!_ac)return;
  var g=_ac.createGain();g.gain.setValueAtTime(0.4,_ac.currentTime);g.gain.exponentialRampToValueAtTime(0.001,_ac.currentTime+0.3);g.connect(_sfxGain);
  var o=_ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(300,_ac.currentTime);o.frequency.exponentialRampToValueAtTime(80,_ac.currentTime+0.3);o.connect(g);o.start();o.stop(_ac.currentTime+0.3);
}

// Mort
function playSoundDeath(){
  if(!_ac)return;
  var g=_ac.createGain();g.gain.setValueAtTime(0.5,_ac.currentTime);g.gain.linearRampToValueAtTime(0,_ac.currentTime+1.5);g.connect(_sfxGain);
  var o=_ac.createOscillator();o.type='sine';o.frequency.setValueAtTime(220,_ac.currentTime);o.frequency.exponentialRampToValueAtTime(40,_ac.currentTime+1.5);o.connect(g);o.start();o.stop(_ac.currentTime+1.5);
  _noise(1.5,0.15,{type:'lowpass',freq:200},_sfxGain);
}

// Collecte d'item
function playSoundPickup(){
  if(!_ac)return;
  _beep(600,0.05,'sine',0.12);
  setTimeout(function(){_beep(800,0.05,'sine',0.1);},60);
}

// Arbre qui craque
function playSoundTreeCrack(){
  if(!_ac)return;
  _noise(0.3,0.4,{type:'lowpass',freq:400});
  _beep(60,0.4,'sawtooth',0.15);
  setTimeout(function(){_noise(0.5,0.35,{type:'lowpass',freq:300});},300);
}

// Arbre qui tombe (impact)
function playSoundTreeFall(){
  if(!_ac)return;
  _noise(0.6,0.5,{type:'lowpass',freq:250});
  _beep(40,0.5,'sine',0.2);
  var g=_ac.createGain();g.gain.setValueAtTime(0.3,_ac.currentTime);g.gain.exponentialRampToValueAtTime(0.001,_ac.currentTime+0.5);g.connect(_sfxGain);
  var o=_ac.createOscillator();o.type='sine';o.frequency.setValueAtTime(60,_ac.currentTime);o.frequency.exponentialRampToValueAtTime(20,_ac.currentTime+0.5);o.connect(g);o.start();o.stop(_ac.currentTime+0.5);
}

// Ennemi attaque
function playSoundEnemyAttack(label){
  if(!_ac)return;
  var g=_ac.createGain();g.gain.setValueAtTime(0.3,_ac.currentTime);g.gain.exponentialRampToValueAtTime(0.001,_ac.currentTime+0.4);g.connect(_sfxGain);
  var o=_ac.createOscillator();o.type='sawtooth';
  o.frequency.setValueAtTime(120+Math.random()*60,_ac.currentTime);
  o.frequency.exponentialRampToValueAtTime(60,_ac.currentTime+0.4);
  o.connect(g);o.start();o.stop(_ac.currentTime+0.4);
  _noise(0.2,0.2,{type:'lowpass',freq:500});
}

// ════════════════════════════════════════════════════════
//  AMBIANCE — Sons d'environnement
// ════════════════════════════════════════════════════════
// (declared above)

function playWindLoop(){
  if(!_ac||_windNode)return;
  var buf=_ac.createBuffer(1,_ac.sampleRate*4,_ac.sampleRate);
  var d=buf.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  _windNode=_ac.createBufferSource();_windNode.buffer=buf;_windNode.loop=true;
  var f=_ac.createBiquadFilter();f.type='bandpass';f.frequency.value=200;f.Q.value=0.5;
  var g=_ac.createGain();g.gain.value=0;
  _windNode.connect(f);f.connect(g);g.connect(_ambiGain);
  _windNode.start();_windNode._gainNode=g;
}
function setWindVolume(v){if(_windNode&&_windNode._gainNode)_windNode._gainNode.gain.setTargetAtTime(v,_ac.currentTime,1.5);}

function playRainAmbi(intensity){
  if(!_ac)return;
  if(_rainAmbiNode)return;
  var buf=_ac.createBuffer(1,_ac.sampleRate*2,_ac.sampleRate);
  var d=buf.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  _rainAmbiNode=_ac.createBufferSource();_rainAmbiNode.buffer=buf;_rainAmbiNode.loop=true;
  var f=_ac.createBiquadFilter();f.type='lowpass';f.frequency.value=2000;
  var g=_ac.createGain();g.gain.value=0.15*intensity;
  _rainAmbiNode.connect(f);f.connect(g);g.connect(_ambiGain);
  _rainAmbiNode.start();_rainAmbiNode._gainNode=g;
}
function stopRainAmbi(){if(_rainAmbiNode){try{_rainAmbiNode.stop();}catch(e){}}_rainAmbiNode=null;}

// Son de feu de camp (crépitement)
// (declared above)
function updateFireSound(nearFire){
  if(!_ac)return;
  if(nearFire&&!_fireNode){
    var buf=_ac.createBuffer(1,_ac.sampleRate*1,_ac.sampleRate);
    var d=buf.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    _fireNode=_ac.createBufferSource();_fireNode.buffer=buf;_fireNode.loop=true;
    var f=_ac.createBiquadFilter();f.type='bandpass';f.frequency.value=800;f.Q.value=2;
    var g=_ac.createGain();g.gain.value=0.08;
    _fireNode.connect(f);f.connect(g);g.connect(_ambiGain);
    _fireNode.start();_fireNode._gainNode=g;
  } else if(!nearFire&&_fireNode){
    try{_fireNode.stop();}catch(e){}
    _fireNode=null;
  }
}

// ════════════════════════════════════════════════════════
//  MUSIQUES D'AMBIANCE — pistes MP3 (dossier audio/)
//  calme = jour, nuit = nuit/crépuscule/grotte,
//  camp = village cannibale ou camp de grotte proche.
//  Priorité : camp > nuit > calme. Deux pistes par ambiance,
//  jouées en alternance, fondu enchaîné à chaque bascule.
//  Page d'accueil : les deux pistes calme tournent aussi au menu,
//  dès le premier geste sur l'accueil (autoplay sonore interdit
//  avant), et s'arrêtent au lancement d'une partie.
// ════════════════════════════════════════════════════════
var MUSIC_TRACKS={
  calme:['audio/calme1.mp3','audio/calme2.mp3'],
  nuit:['audio/nuit1.mp3','audio/nuit2.mp3'],
  camp:['audio/camp1.mp3','audio/camp2.mp3']
};
var MUSIC_FADE_S=3;          // durée du fondu enchaîné (secondes)
var MUSIC_BASE_VOL=0.45;     // niveau musique (× réglage volume du jeu)
var MUSIC_CAMP_IN=28;        // entrée ambiance camp : < 28 blocs
var MUSIC_CAMP_OUT=38;       // sortie ambiance camp : > 38 blocs (hystérésis)
var _musicEls=[null,null];   // deux lecteurs pour le fondu enchaîné
var _musicCur=0;             // lecteur actif (0 ou 1)
var _musicAmbiance=null;     // ambiance en cours : 'calme' | 'nuit' | 'camp'
var _musicTrackIdx={calme:0,nuit:0,camp:0}; // alternance mémorisée par ambiance
var _musicInCamp=false;
var _musicFade=null;         // {elIn, elOut, start, dur}
var _musicWanted=false;      // musique souhaitée (menu déverrouillé ou partie, onglet visible)
var _menuMusicUnlocked=false; // premier geste sur l'accueil (hors Nouvelle partie/Continuer)
var _musicErrCount=0;        // échecs de piste consécutifs (anti-boucle d'erreurs)

function _musicTargetVol(){
  var v=(typeof SETTINGS!=='undefined'&&SETTINGS.volume!=null)?SETTINGS.volume:80;
  return MUSIC_BASE_VOL*Math.max(0,Math.min(100,v))/100;
}
function _musicEl(i){
  if(!_musicEls[i]){
    var a=new Audio();
    a.preload='auto'; // src posé seulement au moment de jouer : chargement paresseux
    a.volume=0;
    (function(idx){
      a.addEventListener('ended',function(){_musicOnEnded(idx);});
      a.addEventListener('playing',function(){_musicErrCount=0;});
      a.addEventListener('error',function(){_musicOnError(idx);});
    })(i);
    _musicEls[i]=a;
  }
  return _musicEls[i];
}
function _musicNearestCampDist(){
  if(typeof player==='undefined'||!player.pos)return 1e9;
  var best=1e18,px=player.pos.x,py=player.pos.y,pz=player.pos.z;
  // Villages cannibales (surface)
  if(typeof genChunk!=='undefined'&&genChunk._villages){
    for(var i=0;i<genChunk._villages.length;i++){
      var v=genChunk._villages[i];
      var dx=px-v.x,dy=py-(v.h!=null?v.h:py),dz=pz-v.z;
      var d=dx*dx+dy*dy+dz*dz;if(d<best)best=d;
    }
  }
  // Camps de la grotte (souterrain, y = CAVE_NET.Y)
  if(typeof CAVE_NET!=='undefined'&&CAVE_NET.camps){
    for(var j=0;j<CAVE_NET.camps.length;j++){
      var c=CAVE_NET.camps[j];
      var cx=px-c.x,cy=py-(CAVE_NET.Y+1),cz=pz-c.z;
      var cd=cx*cx+cy*cy+cz*cz;if(cd<best)best=cd;
    }
  }
  return Math.sqrt(best);
}
function _musicAmbianceTarget(){
  var d=_musicNearestCampDist();
  if(_musicInCamp){if(d>MUSIC_CAMP_OUT)_musicInCamp=false;}
  else if(d<MUSIC_CAMP_IN)_musicInCamp=true;
  if(_musicInCamp)return'camp';
  if(typeof playerInCave==='function'&&playerInCave())return'nuit';
  if(phase==='night'||phase==='dusk')return'nuit'; // crépuscule → nuit, aube → calme
  return'calme';
}
function _musicPlay(amb){
  var src=MUSIC_TRACKS[amb][_musicTrackIdx[amb]%2];
  var next=1-_musicCur;
  var elIn=_musicEl(next);
  var elOut=_musicEls[_musicCur];
  elIn.src=src;
  elIn.volume=0;
  var p=elIn.play();
  if(p&&p.catch)p.catch(function(){});
  _musicFade={elIn:elIn,elOut:(elOut&&elOut!==elIn&&!elOut.paused)?elOut:null,
              start:(typeof performance!=='undefined'?performance.now():Date.now()),
              dur:MUSIC_FADE_S*1000};
  _musicCur=next;
  _musicAmbiance=amb;
}
function _musicOnEnded(i){
  if(i!==_musicCur||!_musicAmbiance)return;
  _musicTrackIdx[_musicAmbiance]=(_musicTrackIdx[_musicAmbiance]+1)%2;
  if(_musicWanted)_musicPlay(_musicAmbiance);
}
function _musicOnError(i){
  // Piste illisible : passer à l'autre piste de l'ambiance, sans bloquer.
  // Deux échecs d'affilée = silence propre (pas de boucle de requêtes).
  if(i!==_musicCur||!_musicAmbiance||!_musicWanted)return;
  _musicErrCount++;
  if(_musicErrCount>=2){_musicFade=null;return;}
  _musicTrackIdx[_musicAmbiance]=(_musicTrackIdx[_musicAmbiance]+1)%2;
  _musicPlay(_musicAmbiance);
}
// ── Musique de la page d'accueil ────────────────────────────────
// Même lecteur que les ambiances de partie, ambiance forcée « calme » :
// rotation calme1/calme2, fondu 3 s, volume du jeu. Le son ne peut pas
// démarrer avant un geste (iOS/navigateurs) : premier tap/toucher/clavier
// sur l'accueil, sauf Nouvelle partie/Continuer qui lancent la partie
// (pas de démarrage puis coupure). L'arrêt au lancement est assuré par
// _musicTick : intro en cours = pause immédiate, sans chevauchement.
function _menuOverlayVisible(){
  var ov=document.getElementById('overlay');
  return !!ov&&ov.style.display!=='none';
}
function _menuMusicWanted(){
  return _menuMusicUnlocked
    &&(typeof gameStarted==='undefined'||!gameStarted)
    &&(typeof introPlaying==='undefined'||!introPlaying)
    &&!document.hidden
    &&_menuOverlayVisible();
}
function _unlockMenuMusic(e){
  if(_menuMusicUnlocked)return;
  if(typeof gameStarted!=='undefined'&&gameStarted)return;
  if(typeof introPlaying!=='undefined'&&introPlaying)return;
  if(!_menuOverlayVisible())return;
  var t=e&&e.target;
  if(t&&t.closest&&t.closest('#startBtn,#continueBtn,.party-start,.party-continue'))return;
  _menuMusicUnlocked=true;
  if(!_audioInitialized){
    initAudio();
    if(_ac){playWindLoop();_audioInitialized=true;}
  }
  // play() dans le geste même : autorisation autoplay sonore iOS.
  _musicTick();
}
document.addEventListener('pointerdown',_unlockMenuMusic,{passive:true});
document.addEventListener('keydown',_unlockMenuMusic);
// Volume suivi en direct depuis le curseur des paramètres (menu ou partie) :
// le bouton Appliquer reste celui qui sauvegarde le réglage.
(function(){
  var sv=document.getElementById('s-volume');
  if(sv)sv.addEventListener('input',function(){
    if(typeof SETTINGS!=='undefined')SETTINGS.volume=parseInt(sv.value,10);
  });
})();
function _musicTick(){
  var inGame=(typeof gameStarted!=='undefined'&&gameStarted)
             &&(typeof introPlaying==='undefined'||!introPlaying)
             &&(typeof _audioInitialized!=='undefined'&&_audioInitialized)
             &&!document.hidden;
  var inMenu=_menuMusicWanted();
  var wanted=inGame||inMenu;
  _musicWanted=wanted;
  if(!wanted){
    // Intro, mort, onglet caché ou menu pas encore déverrouillé : pause
    // immédiate (aucun chevauchement avec l'intro), reprise propre ensuite.
    for(var i=0;i<2;i++)if(_musicEls[i]&&!_musicEls[i].paused)_musicEls[i].pause();
    _musicFade=null;
    return;
  }
  // Au menu : ambiance calme forcée. Continuer un jour calme enchaîne donc
  // sans coupure sur la même piste, qui devient la musique de partie.
  var amb=inMenu?'calme':_musicAmbianceTarget();
  var cur=_musicEls[_musicCur];
  if(amb!==_musicAmbiance||!cur||!cur.src||(cur.paused&&!_musicFade)){
    var wantSrc=MUSIC_TRACKS[amb][_musicTrackIdx[amb]%2];
    if(amb===_musicAmbiance&&cur&&cur.src&&cur.src.indexOf(wantSrc)>=0&&!cur.ended){
      // Reprise après pause (menu/onglet) : même piste, même position
      cur.volume=_musicTargetVol();
      var p=cur.play();if(p&&p.catch)p.catch(function(){});
    }else{
      _musicPlay(amb);
    }
  }else if(cur&&cur.duration&&isFinite(cur.duration)
           &&cur.duration-cur.currentTime<MUSIC_FADE_S&&!_musicFade){
    // Fin de piste proche : enchaîner sur l'autre piste en fondu
    _musicTrackIdx[amb]=(_musicTrackIdx[amb]+1)%2;
    _musicPlay(amb);
  }
  // Progression du fondu / suivi du réglage de volume
  var now=(typeof performance!=='undefined'?performance.now():Date.now());
  if(_musicFade){
    var k=Math.min(1,(now-_musicFade.start)/_musicFade.dur);
    var tv=_musicTargetVol();
    _musicFade.elIn.volume=tv*Math.sin(k*Math.PI/2);
    if(_musicFade.elOut)_musicFade.elOut.volume=tv*Math.cos(k*Math.PI/2);
    if(k>=1){
      if(_musicFade.elOut)_musicFade.elOut.pause();
      _musicFade=null;
    }
  }else{
    var c2=_musicEls[_musicCur];
    if(c2&&!c2.paused)c2.volume=_musicTargetVol();
  }
}
// Contrôle régulier indépendant de la boucle de jeu :
// gère aussi le retour menu et l'onglet caché (animate() s'y arrête).
setInterval(_musicTick,100);
document.addEventListener('visibilitychange',_musicTick);
function updateMusic(dt){_musicTick();}

// ════════════════════════════════════════════════════════
//  SONS DIRECTIONNELS — ennemi dans rayon 30 blocs
// ════════════════════════════════════════════════════════
// (declared above)
function panDest(wx,wz){
  if(!_ac||!_ac.createStereoPanner)return _sfxGain;
  var p=_ac.createStereoPanner();
  p.pan.value=Math.max(-1,Math.min(1,Math.sin(Math.atan2(wx-player.pos.x,wz-player.pos.z)-player.yaw)));
  p.connect(_sfxGain);return p;
}
function worldVol(wx,wz,maxd){
  var dx=wx-player.pos.x,dz=wz-player.pos.z;
  return Math.max(0,1-Math.sqrt(dx*dx+dz*dz)/(maxd||24));
}
function playWaterAmbi(on){
  if(!_ac)return;
  if(on&&!_waterNode){
    var buf=_ac.createBuffer(1,_ac.sampleRate*3,_ac.sampleRate),d=buf.getChannelData(0);
    for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*0.55+Math.sin(i*0.0018)*0.35;
    _waterNode=_ac.createBufferSource();_waterNode.buffer=buf;_waterNode.loop=true;
    var f=_ac.createBiquadFilter();f.type='lowpass';f.frequency.value=780;
    var g=_ac.createGain();g.gain.value=0.065;
    _waterNode.connect(f);f.connect(g);g.connect(_ambiGain);_waterNode.start();
  } else if(!on&&_waterNode){try{_waterNode.stop();}catch(e){}_waterNode=null;}
}
function playCaveDrone(on){
  if(!_ac)return;
  if(on&&!_caveDrone){
    var o=_ac.createOscillator();o.type='sine';o.frequency.value=44;
    var o2=_ac.createOscillator();o2.type='triangle';o2.frequency.value=55.5;
    var g=_ac.createGain();g.gain.value=0.028;
    o.connect(g);o2.connect(g);g.connect(_ambiGain);o.start();o2.start();
    _caveDrone={o:o,o2:o2};
  } else if(!on&&_caveDrone){try{_caveDrone.o.stop();_caveDrone.o2.stop();}catch(e){}_caveDrone=null;}
}
function playFaunaSound(a){
  if(!_ac||!a||!a.pos)return;
  var v=worldVol(a.pos.x,a.pos.z,28);if(v<0.07)return;
  var dest=panDest(a.pos.x,a.pos.z),t=a.type;
  if(t==='cow'){_beep(88,0.4,'sawtooth',0.07*v,0,dest);setTimeout(function(){if(_ac)_beep(70,0.28,'sawtooth',0.05*v,0,dest);},220);}
  else if(t==='sheep'){_beep(340,0.16,'triangle',0.055*v,0,dest);_beep(290,0.22,'triangle',0.04*v,0,dest);}
  else if(t==='chicken'){for(var k=0;k<3;k++)(function(kk){setTimeout(function(){if(_ac)_beep(900+Math.random()*400,0.045,'square',0.04*v,0,dest);},kk*70);})(k);}
  else if(t==='wolf'||t==='wolfpack'){
    var o=_ac.createOscillator(),g=_ac.createGain();o.type='sine';
    o.frequency.setValueAtTime(280, _ac.currentTime);o.frequency.exponentialRampToValueAtTime(140,_ac.currentTime+0.7);
    g.gain.setValueAtTime(0.07*v,_ac.currentTime);g.gain.exponentialRampToValueAtTime(0.001,_ac.currentTime+0.8);
    o.connect(g);g.connect(dest);o.start();o.stop(_ac.currentTime+0.8);
  }
  else if(t==='deer'||t==='rabbit'){_beep(520+Math.random()*80,0.06,'sine',0.03*v,0,dest);}
  else if(t==='brute'){_noise(0.35,0.1*v,{type:'lowpass',freq:180},dest);_beep(55,0.4,'sawtooth',0.08*v,0,dest);}
  else if(t==='rodeur'||t==='chasseur'||t==='guerrier'||t==='mutant'){_noise(0.22,0.07*v,{type:'bandpass',freq:420},dest);_beep(95+Math.random()*40,0.25,'sawtooth',0.05*v,0,dest);}
}
function updateDirectionalSounds(dt){
  if(!_ac)return;
  _dirSoundTimer-=dt;
  if(_dirSoundTimer>0)return;
  _dirSoundTimer=5+Math.random()*8;
  var best=null,bestD=26;
  for(var i=0;i<animals.length;i++){
    var a=animals[i];if(!MOB_DEF[a.type]||!MOB_DEF[a.type].hostile)continue;
    var ed=Math.sqrt(Math.pow(a.pos.x-player.pos.x,2)+Math.pow(a.pos.z-player.pos.z,2));
    if(ed>4&&ed<bestD){bestD=ed;best=a;}
  }
  if(best)playFaunaSound(best);
}
function updateImmersiveAudio(dt){
  if(!_ac||!_audioInitialized)return;
  var cave=typeof playerInCave==='function'&&playerInCave();
  playWaterAmbi(!cave&&typeof isNearWater==='function'&&isNearWater(8));
  playCaveDrone(!!cave);
  _dripT-=dt;
  if(cave&&_dripT<=0){
    _dripT=1.1+Math.random()*2.8;
    var df=1600+Math.random()*1200;
    _beep(df,0.05,'sine',0.045,0,_ambiGain);
    setTimeout(function(){if(_ac)_beep(df*0.5,0.08,'sine',0.02,0,_ambiGain);},90);
  }
  _faunaT-=dt;
  if(_faunaT<=0){
    _faunaT=2.0+Math.random()*3.2;
    var cand=[];
    for(var i=0;i<animals.length;i++){
      var a=animals[i];if(!a||a.dying||a.dead)continue;
      var d=Math.pow(a.pos.x-player.pos.x,2)+Math.pow(a.pos.z-player.pos.z,2);
      if(d<28*28)cand.push(a);
    }
    if(cand.length)playFaunaSound(cand[Math.floor(Math.random()*cand.length)]);
  }
  _heartT-=dt;
  var hunted=false;
  for(var hi=0;hi<animals.length;hi++){
    var h=animals[hi],hd=MOB_DEF[h.type];
    if(!hd||!hd.hostile)continue;
    if((h.aiState==='attack'||h.aiState==='alert')&&Math.pow(h.pos.x-player.pos.x,2)+Math.pow(h.pos.z-player.pos.z,2)<10*10)hunted=true;
  }
  if((player.hp<=4||hunted)&&_heartT<=0){
    _heartT=hunted?0.52:0.88;
    _beep(52,0.09,'sine',hunted?0.09:0.055);
    setTimeout(function(){if(_ac)_beep(44,0.11,'sine',hunted?0.07:0.04);},130);
  }
}

// ════════════════════════════════════════════════════════
//  UPDATE AUDIO — appelé dans la game loop
// ════════════════════════════════════════════════════════
var _audioInitialized=false;
// (declared above)
function updateAudio(dt){
  if(!_audioInitialized)return;
  if(_ac&&_ac.state==='suspended')_ac.resume();
  // Mettre à jour le volume master
  if(_masterGain)_masterGain.gain.setTargetAtTime(SETTINGS.volume/100,_ac.currentTime,0.1);

  _playerNoise=Math.max(0,(_playerNoise||0)-dt*7);
  // Pas de marche
  _footstepBuf+=dt;
  var isSprinting=(_sprintDrainTimer>0);
  var isCrouch=_crouching||_crouchY>0.28;
  var stepInt=isSprinting?0.28:isCrouch?0.62:0.42;
  if(player.onGround&&(Math.abs(player.vel.x)>0.4||Math.abs(player.vel.z)>0.4)&&_footstepBuf>stepInt){
    _footstepBuf=0;
    var bUnder=getBlock(Math.floor(player.pos.x),Math.floor(player.pos.y-1.55),Math.floor(player.pos.z));
    playFootstep(bUnder,isCrouch?0.35:isSprinting?1.25:1);
    var n=isSprinting?16:isCrouch?2.6:8;
    if(typeof playerInBush==='function'&&playerInBush()){
      n=isCrouch?Math.max(n,2.2):Math.max(n,9);
      _noise(0.1,isCrouch?0.035:0.09,{type:'lowpass',freq:900});
    }
    if(bUnder===B_WATER)n=Math.max(n,11);
    emitNoise(n,isSprinting?'sprint':isCrouch?'sneak':'walk');
  }

  // Vent (toujours présent, plus fort en hauteur)
  var windVol=0.03+Math.max(0,(player.pos.y-SEA_LEVEL-20)*0.003);
  setWindVolume(windVol);

  // Pluie
  var wx=getWeatherMods();
  if(wx.rain&&_rainIntensity>0.1&&!_playerSheltered)playRainAmbi(_rainIntensity);
  else stopRainAmbi();

  // Feu de camp proche
  var pxF=Math.floor(player.pos.x),pyF=Math.floor(player.pos.y),pzF=Math.floor(player.pos.z);
  var nf=false;
  for(var fx=-4;fx<=4&&!nf;fx++)for(var fy=-2;fy<=2&&!nf;fy++)for(var fz=-4;fz<=4&&!nf;fz++){
    var bl=getBlock(pxF+fx,pyF+fy,pzF+fz);
    if(bl===B_CAMPFIRE||bl===B_GRILL)nf=true;
  }
  updateFireSound(nf||Airwreck.crackling);

  // Musique d'ambiance (pistes MP3)
  updateMusic(dt);

  // Sons directionnels ennemis
  updateDirectionalSounds(dt);

  if(typeof updateImmersiveAudio==='function')updateImmersiveAudio(dt);
  // Oiseaux / grillons / forêt
  _ambiTimer+=dt;
  if(_ambiTimer>1.8){
    _ambiTimer=0;
    if(!_ac)return;
    var inCave=typeof playerInCave==='function'&&playerInCave();
    var bio=typeof getBiome==='function'?getBiome(Math.floor(player.pos.x),Math.floor(player.pos.z)):'';
    if(inCave)return;
    if(phase==='day'||phase==='dawn'){
      if(Math.random()<(bio==='forest'?0.7:0.42)){
        var f=1200+Math.random()*1100;
        _beep(f,0.08,'sine',0.04,0,_ambiGain);
        setTimeout(function(){if(_ac)_beep(f*1.15,0.07,'sine',0.03,0,_ambiGain);},70+Math.random()*80);
        if(Math.random()<0.45)setTimeout(function(){if(_ac)_beep(f*0.92,0.06,'sine',0.025,0,_ambiGain);},160);
      }
      if(bio==='forest'&&Math.random()<0.2)_noise(0.35,0.035,{type:'lowpass',freq:280},_ambiGain);
    } else if(phase==='night'){
      if(Math.random()<0.6){
        var cf=3800+Math.random()*1400;
        _beep(cf,0.045,'square',0.02,0,_ambiGain);
        setTimeout(function(){if(_ac)_beep(cf*0.98,0.035,'square',0.014,0,_ambiGain);},110);
      }
      if(Math.random()<0.18)_beep(480+Math.random()*80,0.35,'sine',0.025,0,_ambiGain);
    } else if(phase==='dusk'&&Math.random()<0.4){
      _beep(880+Math.random()*220,0.22,'sine',0.024,0,_ambiGain);
    }
  }
}

// Initialiser l'audio au premier clic (contrainte navigateur)
document.addEventListener('pointerdown',function(){
  if(!_audioInitialized){
    initAudio();
    if(_ac){
      playWindLoop();
      _audioInitialized=true;
    }
  }
},{once:false,passive:true});


