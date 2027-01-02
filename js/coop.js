// Supabase orders edits and keeps saves. WebRTC only accelerates motion.
// A private device key is never sent over signalling or embedded in invitations.
window.Coop=(()=>{
  'use strict';
  const base='https://frqrqdduljqxxbgqhuvn.supabase.co', apikey='sb_publishable_M5lupSuYsLbCacG4YNGBgg_i7lcRRqc';
  const el=id=>document.getElementById(id), modal=el('multi-info');
  const hex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('');
  const format=s=>s.match(/.{1,5}/g)?.join('-')||'';
  const peers=new Map(), edits=new Set();
  let auth,world,active=false,busy=false,exiting=false,revision=0,lastSave=0,next=0,retries=0;
  // Tchat vocal : micro demandé au tap « Entrer dans le monde » (geste iOS),
  // piste audio ajoutée à chaque connexion pair-à-pair existante, volume
  // selon la distance (plein à moins de 8 blocs, silence à 48 blocs).
  let micStream=null,micOn=false,voiceCtx=null;
  function voiceBtn(){
    const b=el('mc-voice-btn');if(!b)return;
    b.hidden=!active;
    b.textContent=micOn?'🎙️':'🔇';
    b.classList.toggle('on',micOn);
    b.classList.toggle('off',!micOn);
    b.setAttribute('aria-label',micOn?'Micro actif, toucher pour couper':'Micro coupé, toucher pour parler');
  }
  async function initVoice(){
    if(micStream){micOn=true;syncMic();return true;}
    try{
      micStream=await navigator.mediaDevices.getUserMedia({audio:{
        echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
      micOn=true;syncMic();return true;
    }catch(e){micStream=null;micOn=false;voiceBtn();return false;}
  }
  function syncMic(){
    if(micStream)for(const t of micStream.getAudioTracks())t.enabled=micOn;
    voiceBtn();
  }
  function stopVoice(){
    if(micStream)for(const t of micStream.getTracks())t.stop();
    micStream=null;micOn=false;voiceBtn();
  }
  function attachVoice(p,stream){
    if(!p.audio){
      p.audio=document.createElement('audio');
      p.audio.className='mc-voice-audio';
      p.audio.autoplay=true;p.audio.playsInline=true;
      document.body.appendChild(p.audio);
    }
    p.audio.srcObject=stream;
    const play=p.audio.play();if(play&&play.catch)play.catch(()=>{});
    try{
      voiceCtx=voiceCtx||new (window.AudioContext||window.webkitAudioContext)();
      const src=voiceCtx.createMediaStreamSource(stream);
      p.analyser=voiceCtx.createAnalyser();p.analyser.fftSize=256;
      src.connect(p.analyser);
    }catch(e){p.analyser=null;}
  }
  let socket,joined=false,ref=0,wsRetry=0,lastHeartbeat=0;
  const messages={FULL_ROOM:'Ce monde a déjà 8 joueurs en ligne.',UNKNOWN_ROOM:'Code inconnu. Vérifie les 20 caractères.',
    LIMIT:'Limite atteinte. Réessaie plus tard.',SESSION_ENDED:'Session remplacée. Recharge le jeu.',STORAGE:'Active le stockage du navigateur pour garder ton personnage.'};
  const explain=e=>messages[e.message]||'Connexion impossible. Vérifie ton réseau puis réessaie.';
  async function rpc(op,extra={},keepalive=false){
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
    try{
      const response=await fetch(base+'/rest/v1/rpc/mineclone_sync',{
        method:'POST',headers:{apikey,'Content-Type':'application/json'},keepalive,signal:controller.signal,
        body:JSON.stringify({p:{...auth,op,after:revision,...extra}})
      });
      const result=await response.json();
      if(!response.ok)throw Error(result.message);
      return result;
    }finally{clearTimeout(timeout);}
  }
  let lobby=false,polling=false;
  function menu(){
    el('mc-code').value=format(_ls.get('mc_last_room',''));
    el('mc-nick').value=_ls.get('mc_nick','');
    progress('');
    CampLobby.preview(gameMode,SETTINGS.seed||9359);
    modal.showModal();
  }
  function progress(msg){el('mc-message').textContent=msg;}
  async function enter(create){
    if(busy||gameStarted)return;
    const name=el('mc-nick').value.trim(),code=create?hex(10).toUpperCase():el('mc-code').value.replace(/[-\s]/g,'').toUpperCase();
    if(!name){el('mc-nick').focus();return progress('Choisis un pseudo.');}
    if(!/^[A-F0-9]{20}$/.test(code))return progress('Colle le code complet de ton ami.');
    // 3 parties multijoueur max dans la liste locale : une partie déjà
    // connue se rouvre toujours, une 4e est bloquée sans rien écraser.
    const known=multiParties();
    if(!known.some(p=>p.code===code)&&known.length>=MULTI_MAX)
      return progress('3 parties multijoueur maximum — retire une partie dans « Mes parties » pour en ajouter une nouvelle.');
    busy=true;
    modal.querySelectorAll('button').forEach(b=>b.disabled=true);
    progress('Connexion à l’archipel…');
    try{
      const profile='mc_device_'+code+'_'+name.toLowerCase();
      const key=_ls.get(profile,null)||hex(32);
      auth={code,key,sid:crypto.randomUUID()};
      revision=0;
      world=await rpc(create?'new':'join',{name,mode:gameMode,seed:SETTINGS.seed||9359});
      _ls.set(profile,key);
      if(_ls.get(profile,null)!==key)throw Error('STORAGE');
      _ls.set('mc_last_room',code);_ls.set('mc_nick',name);
      rememberMultiParty(code,name);
      el('mc-code').value=format(code);
      world.cells=world.cells||[];
      revision=world.after;
      lobby=true;
      el('mc-form').hidden=true;el('mc-lobby').hidden=false;
      el('mc-invite').textContent=format(code)+' · Copier';
      progress('');
      showLobby();
    }catch(e){progress(explain(e));}
    finally{busy=false;modal.querySelectorAll('button').forEach(b=>b.disabled=false);}
  }
  function showLobby(){
    CampLobby.roster(world,auth.sid);
    progress(window.renderer&&window.camera?'Chacun peut entrer à son rythme.':'WebGL indisponible ici. Ouvre le jeu dans un navigateur compatible pour jouer en 3D.');
  }
  async function pollLobby(){
    const session=auth;
    const page=await rpc('sync');
    if(!lobby||auth!==session)return;
    world.cells.push(...(page.cells||[]));
    revision=page.after;world.players=page.players;world.time=page.time;world.more=page.more;
  }
  setInterval(async()=>{
    if(!lobby||polling||busy||document.hidden)return;
    polling=true;
    try{await pollLobby();if(lobby&&!busy)showLobby();}
    catch(e){if(lobby)progress(explain(e));}
    finally{polling=false;}
  },4500);
  modal.addEventListener('close',()=>{
    if(!lobby)return;
    lobby=false;
    rpc('leave').catch(()=>{});
    el('mc-form').hidden=false;el('mc-lobby').hidden=true;
  });
  modal.querySelector('form').addEventListener('submit',e=>{if(busy)e.preventDefault();});
  el('mc-invite').onclick=async()=>{
    try{await navigator.clipboard.writeText(format(auth.code));el('mc-invite').textContent=format(auth.code)+' · Copié !';}
    catch{prompt('Code à partager',format(auth.code));}
  };
  el('mc-play').onclick=async()=>{
    if(!lobby||busy)return;
    if(!window.renderer||!window.camera)return showLobby();
    busy=true;
    progress('Chargement du monde…');
    try{
      // Micro dans le geste du tap : refus = on joue sans voix, bouton 🔇.
      await initVoice();
      while(polling)await new Promise(r=>setTimeout(r,60));
      do{await pollLobby();}while(world.more);
      lobby=false;
      active=true;
      hideOverlayAndBoot(false);
      modal.close();
      el('deleteSaveBtn').hidden=true;
      el('mc-session').hidden=false;
      el('mc-copy').textContent=format(auth.code)+' · Copier';
      el('mc-online').hidden=false;
      voiceBtn();
      el('s-mode-creative').disabled=el('s-mode-survival').disabled=true;
      document.querySelector('.opt-seed').hidden=true;
      updateRoster(world.players);
      connect();
    }catch(e){
      console.warn('Coop',e.message);
      if(active){alert('Chargement impossible. Rejoins à nouveau ce monde.');location.reload();}
      else progress(explain(e));
    }finally{busy=false;modal.querySelectorAll('button').forEach(b=>b.disabled=false);}
  }
  modal.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Enter'&&e.target.tagName==='INPUT'){
      e.preventDefault();enter(!el('mc-create').hidden);
    }
  });
  modal.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
  el('mc-create').onclick=()=>enter(true);
  el('mc-join').onclick=()=>enter(false);
  el('mc-copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(format(auth.code));el('mc-copy').textContent=format(auth.code)+' · Copié !';}
    catch{prompt('Code à partager',format(auth.code));}
  };

  el('mc-voice-btn').addEventListener('pointerdown',async e=>{
    e.preventDefault();e.stopPropagation();
    if(!active)return;
    if(micStream){micOn=!micOn;syncMic();return;}
    // Micro refusé à l'entrée : nouvel essai, puis reconnexion des pairs
    // pour que la piste audio parte dans les nouvelles offres.
    if(await initVoice()){
      for(const p of peers.values()){dropLink(p);p.retry=0;}
      notify(null,{voice:true});
    }
  });

  function prepare(){
    setGameMode(world.mode);
    // Deterministic landing shared by new arrivals; no solo slot is loaded.
    for(let i=0;i<500;i++){
      const x=-77+(i*53)%401-200,z=290+(i*79)%291-145;
      const h=getH(x,z);
      if(h>SEA_LEVEL&&!isLake(x,z)&&['plain','forest'].includes(getBiome(x,z))){
        _worldSpawn={x:x+.5,y:h+3,z:z+.5};break;
      }
    }
    if(_worldSpawn.x===null)_worldSpawn={x:-77,y:getH(-77,290)+3,z:290};
    if(world.save)loadGame({...world.save,mode:world.mode,seed:world.seed});
    applyCells(world.cells,true);world.cells=null;
  }
  function restore(){
    const s=world.save;
    if(s&&[s.px,s.py,s.pz].every(Number.isFinite)){
      genChunk(Math.floor(s.px/CHUNK_SIZE),Math.floor(s.pz/CHUNK_SIZE));
      player.pos.set(s.px,s.py,s.pz);player.yaw=s.pyaw;player.pitch=s.ppitch;
    }else{
      const {x,y,z}=_worldSpawn;
      const slot=(world.players||[]).length-1;
      const dx=slot?Math.round(Math.cos(slot*2.4)*3):0,dz=slot?Math.round(Math.sin(slot*2.4)*3):0;
      const h=getH(Math.floor(x+dx),Math.floor(z+dz));
      if(slot&&h>SEA_LEVEL&&Math.abs(h+3-y)<4){
        genChunk(Math.floor((x+dx)/CHUNK_SIZE),Math.floor((z+dz)/CHUNK_SIZE));
        player.pos.set(x+dx,h+3,z+dz);
      }else player.pos.set(x,y,z);
      for(let i=0;i<14&&getBlock(Math.floor(player.pos.x),Math.floor(player.pos.y-1),Math.floor(player.pos.z));i++)player.pos.y++;
    }
    dayTime=world.time%DAY_CYCLE_TOTAL;
    syncHotbar();updateChunks();
  }
  function dirty(x,y,z){edits.add([x,y,z].join(','));next=Math.min(next,Date.now()+140);}
  function cell(k){
    const door=_doorState[k];
    return [...k.split(',').map(Number),_modifiedBlocks[k],_buildDir[k],_buildRoot[k],_buildWin[k],_blockDir[k],
      door?[door.dir,!!door.open]:null];
  }
  function applyCells(rows,initial=false){
    if(!rows?.length)return;
    const refresh=new Set();
    for(const row of rows){
      const [x,y,z,id,dir,root,win,orient,door]=row;
      if(![x,y,z,id].every(Number.isInteger)||y<0||y>=CHUNK_HEIGHT||id<0||id>255)continue;
      const k=[x,y,z].join(',');
      if(edits.has(k)||(!initial&&JSON.stringify(cell(k))===JSON.stringify(row)))continue;
      _modifiedBlocks[k]=id;
      for(const map of [_buildDir,_buildRoot,_buildWin,_blockDir,_doorState])delete map[k];
      const valid=n=>Number.isInteger(n)&&n>=0&&n<4;
      if(valid(dir))_buildDir[k]=dir;
      if(typeof root==='string'&&/^-?\d{1,5},\d{1,3},-?\d{1,5}$/.test(root))_buildRoot[k]=root;
      if(win===1)_buildWin[k]=1;
      if(valid(orient))_blockDir[k]=orient;
      if(Array.isArray(door)&&valid(door[0]))_doorState[k]={dir:door[0],open:!!door[1]};
      if(initial)continue;
      // Raw writes avoid local loot, duplicate drops and feedback loops.
      const cx=Math.floor(x/CHUNK_SIZE),cz=Math.floor(z/CHUNK_SIZE),data=chunks.get(ckey(cx,cz));
      if(data){
        const at=x-cx*CHUNK_SIZE+CHUNK_SIZE*(y+CHUNK_HEIGHT*(z-cz*CHUNK_SIZE));
        campParts.get(data)?.delete(at);treeStyles.get(data)?.delete(at);
        setBlockRaw(x,y,z,id);
      }
      for(const dx of [-1,0,1])for(const dz of [-1,0,1])
        refresh.add(ckey(Math.floor((x+dx)/CHUNK_SIZE),Math.floor((z+dz)/CHUNK_SIZE)));
    }
    rebuildBuildCellsFromRoot();
    for(const key of refresh)if(chunkMeshes.has(key))rebuildC(...key.split(',').map(Number));
  }
  // Realtime transports only session signalling and edit notifications.
  // The random room UUID is distinct from the invitation and device key.
  function send(event,payload,topic='realtime:mc-'+world.room){
    if(socket?.readyState===1)socket.send(JSON.stringify({topic,event,payload,ref:String(++ref)}));
  }
  function notify(to,data){
    if(joined)send('broadcast',{type:'broadcast',event:'mc',payload:{from:auth.sid,to,...data}});
  }
  function connect(){
    if(!window.WebSocket||socket||exiting)return;
    wsRetry=Date.now()+15000;
    try{socket=new WebSocket(base.replace('https:','wss:')+'/realtime/v1/websocket?apikey='+apikey+'&vsn=1.0.0');}
    catch{return;}
    socket.onopen=()=>send('phx_join',{config:{broadcast:{self:false,ack:false},presence:{enabled:false},postgres_changes:[],private:false}});
    socket.onclose=()=>{socket=null;joined=false;wsRetry=Date.now()+10000;};
    socket.onmessage=({data})=>{
      if(typeof data!=='string'||data.length>24000)return;
      try{
        const {event,payload,topic}=JSON.parse(data);
        if(topic!=='realtime:mc-'+world.room)return;
        if(event==='phx_reply'&&payload.status==='ok'&&!joined){joined=true;notify(null,{hello:true});}
        if(event==='phx_error'||event==='phx_close')socket.close();
        if(event!=='broadcast')return;
        const msg=payload.payload;
        if(msg.to&&msg.to!==auth.sid)return;
        if(msg.voice){
          const vp=peers.get(msg.from);
          if(vp){dropLink(vp);vp.retry=0;}
          return;
        }
        if(msg.hello||msg.edit){next=Math.min(next,Date.now()+100);return;}
        const peer=peers.get(msg.from);
        if(peer&&msg.sdp)signal(peer,msg.sdp);
      }catch{}
    };
  }
  function dropLink(p){
    p.pc?.close();p.pc=null;p.channel=null;
  }
  async function signal(p,remote){
    if(!joined||!window.RTCPeerConnection)return;
    const initiator=auth.sid<p.id;
    if(remote&&(!['answer','offer'].includes(remote.type)||typeof remote.sdp!=='string'||(remote.type==='answer')!==initiator))return;
    if(!remote&&!initiator)return;
    try{
      if(remote?.type==='answer'){
        if(p.pc?.signalingState==='have-local-offer')await p.pc.setRemoteDescription(remote);
        return;
      }
      dropLink(p);
      p.retry=Date.now()+30000;
      const pc=p.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
      if(micStream)for(const t of micStream.getAudioTracks())pc.addTrack(t,micStream);
      pc.ontrack=e=>{if(e.streams&&e.streams[0])attachVoice(p,e.streams[0]);};
      function attach(ch){
        if(p.pc!==pc)return ch.close();
        p.channel=ch;
        ch.onmessage=e=>{
          if(typeof e.data!=='string'||e.data.length>180)return;
          try{receive(p,JSON.parse(e.data));}catch{}
        };
      }
      if(initiator)attach(pc.createDataChannel('pose',{ordered:false,maxRetransmits:0}));
      else{pc.ondatachannel=e=>attach(e.channel);await pc.setRemoteDescription(remote);}
      await pc.setLocalDescription(initiator?await pc.createOffer():await pc.createAnswer());
      if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
        pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')resolve();};
        setTimeout(resolve,3000);
      });
      if(p.pc===pc)notify(p.id,{sdp:pc.localDescription.toJSON()});
    }catch{p.retry=Date.now()+30000;}
  }
  function pose(){
    return [player.pos.x,player.pos.y,player.pos.z,player.yaw,player.pitch,_crouchY].map(n=>Math.round(n*100)/100);
  }
  function receive(p,a){
    if(!Array.isArray(a)||a.length!==6||!a.every(n=>Number.isFinite(n)&&Math.abs(n)<100000))return;
    if(!p.target)p.body.position.set(a[0],a[1]-1.62,a[2]);
    p.target=a;p.last=Date.now();p.body.visible=true;
  }
  function avatar(id){
    const body=new THREE.Group(),tag=document.createElement('span');
    const jacket=[0xbb5537,0x378988,0xbb9537,0x5876ac,0x647d35,0x935785][parseInt(id.slice(0,2),16)%6];
    function box(c,x,y,z,w,h,d){
      const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:c}));
      o.position.set(x,y,z);body.add(o);return o;
    }
    const legs=[],arms=[];
    box(jacket,0,1,0,.49,.62,.34);box(0x482e1c,0,.78,0,.51,.1,.36);
    box(0x775331,0,1,.23,.42,.49,.22);box(0xb99560,0,1.22,.25,.5,.13,.19);
    box(jacket,0,1.55,0,.5,.5,.5);box(0xe4aa74,0,1.51,-.25,.39,.33,.06);
    box(0x292828,0,1.71,-.25,.45,.09,.09);
    for(const s of [-1,1]){
      box(0x172125,s*.1,1.55,-.29,.055,.06,.025);
      legs.push(box(0x303d49,s*.13,.36,0,.22,.71,.26));
      arms.push(box(jacket,s*.35,1,0,.18,.61,.27));
      box(0x302820,s*.13,.09,-.025,.23,.18,.33);
    }
    tag.className='mc-tag';tag.hidden=true;document.body.appendChild(tag);
    body.visible=false;scene.add(body);
    return {body,tag,legs,arms,id,retry:0,last:0};
  }
  function direct(p){return p.channel?.readyState==='open'&&Date.now()-p.last<3500;}
  function updateRoster(list){
    const alive=new Set();
    for(const [id,name,pos] of list||[]){
      if(id===auth.sid)continue;
      alive.add(id);
      if(!peers.has(id))peers.set(id,avatar(id));
      const p=peers.get(id);
      p.tag.textContent=name;
      if(!direct(p))receive(p,pos);
    }
    for(const [id,p] of peers)if(!alive.has(id)){
      dropLink(p);scene.remove(p.body);p.tag.remove();
      if(p.audio){p.audio.srcObject=null;p.audio.remove();}
      peers.delete(id);
    }
    el('mc-roster').textContent=(peers.size+1)+'/8 · '+(list||[]).map(r=>r[1]).join(' · ');
    el('mc-online').textContent='Coop · '+(peers.size+1)+'/8';
  }
  let previous=0,sent=0;
  function frame(now){
    const dt=Math.min(.1,(now-previous)/1000);previous=now;
    const packet=now-sent>=100?JSON.stringify(pose()):null;
    if(packet)sent=now;
    for(const p of peers.values()){
      if(packet&&p.channel?.readyState==='open'&&p.channel.bufferedAmount<2048){
        try{p.channel.send(packet);}catch{}
      }
      if(!p.target)continue;
      const [x,y,z,yaw,pitch,crouch]=p.target,v=p.body.position;
      const distance=Math.hypot(x-v.x,z-v.z),f=distance>8?1:1-Math.exp(-dt*(direct(p)?14:4));
      v.set(v.x+(x-v.x)*f,v.y+(y-1.62-v.y)*f,v.z+(z-v.z)*f);
      p.body.rotation.y=yaw;p.body.rotation.x=Math.min(.24,Math.max(0,crouch)*.45);
      const swing=Math.sin(now*.012)*Math.min(.5,distance*2);
      p.legs[0].rotation.x=p.arms[1].rotation.x=swing;
      p.legs[1].rotation.x=p.arms[0].rotation.x=-swing;
      const d=Math.hypot(x-player.pos.x,y-player.pos.y,z-player.pos.z);
      // Voix de proximité : pleine à moins de 8 blocs, silence à 48.
      if(p.audio)p.audio.volume=d<=8?1:d>=48?0:1-(d-8)/40;
      if(p.analyser){
        const buf=new Uint8Array(p.analyser.frequencyBinCount);
        p.analyser.getByteTimeDomainData(buf);
        let peak=0;for(const v of buf)peak=Math.max(peak,Math.abs(v-128));
        p.tag.classList.toggle('speaking',peak>12&&d<48);
      }
      p.body.visible=d>.55&&d<125&&Date.now()-p.last<30000;
      const q=new THREE.Vector3(v.x,v.y+2.03,v.z).project(camera);
      p.tag.hidden=!p.body.visible||d>40||q.z>=1||q.z< -1||Math.abs(q.x)>1||Math.abs(q.y)>1;
      if(!p.tag.hidden){p.tag.style.left=(q.x+1)*50+'%';p.tag.style.top=(1-q.y)*50+'%';}
    }
  }
  function snapshot(){
    const save=saveGame(false,true);
    if(!save)throw Error('SAVE');
    // Compact empty chest slots while preserving indices.
    for(const slots of Object.values(save.chests))while(slots.length&&!slots[slots.length-1].i)slots.pop();
    return save;
  }
  async function sync(force=false,leave=false){
    if(busy||!active)return false;
    busy=true;
    const keys=Array.from(edits).slice(0,128);
    keys.forEach(k=>edits.delete(k));
    try{
      const payload={pose:pose(),cells:keys.map(cell)};
      if(force||Date.now()-lastSave>=20000)payload.save=snapshot();
      const page=await rpc(leave?'leave':'sync',payload);
      if(payload.save)lastSave=Date.now();
      if(keys.length||leave)notify(null,{edit:true});
      if(!leave){
        applyCells(page.cells);revision=page.after;
        updateRoster(page.players);dayTime=page.time%DAY_CYCLE_TOTAL;
      }
      retries=0;
      const fallback=[...peers.values()].some(p=>!direct(p));
      next=Date.now()+(page.more||edits.size?50:fallback?850:joined?4500:2000);
      return true;
    }catch(e){
      keys.forEach(k=>edits.add(k));
      retries++;
      next=Date.now()+Math.min(30000,1000*2**retries);
      el('mc-online').textContent='Hors ligne · reconnexion';
      if(e.message==='SESSION_ENDED'||e.message==='FULL_ROOM'){
        active=false;gameStarted=false;alert(explain(e));location.reload();
      }else if(force)el('settings-saved-msg').textContent=explain(e);
      return false;
    }finally{busy=false;}
  }
  async function flush(leave){
    if(exiting||!active)return;
    exiting=true;
    el('settings-saved-msg').textContent='Synchronisation…';
    try{
      while(busy)await new Promise(r=>setTimeout(r,80));
      while(edits.size>128)if(!await sync(true))return;
      if(!await sync(true,leave))return;
      if(leave){stopVoice();active=false;gameStarted=false;socket?.close();location.reload();}
      else{el('settings-saved-msg').textContent='Partie synchronisée';showSaveIndicator('Partie synchronisée');}
    }finally{exiting=false;}
  }
  setInterval(()=>{
    if(!active||exiting||!gameStarted||document.hidden)return;
    const now=Date.now();
    if(!socket&&now>wsRetry)connect();
    if(joined&&now-lastHeartbeat>23000){lastHeartbeat=now;send('heartbeat',{},'phoenix');}
    for(const p of peers.values())if(now>p.retry&&!direct(p)&&p.id>auth.sid&&joined)signal(p);
    if(now>=next&&!busy)sync();
  },150);
  document.addEventListener('visibilitychange',()=>{
    if(!active||exiting)return;
    if(document.hidden){if(!busy)sync(true);}
    else next=0;
  });
  window.addEventListener('pagehide',e=>{
    if(lobby&&!e.persisted){rpc('leave',{},true).catch(()=>{});return;}
    if(!active||exiting||e.persisted||!gameStarted)return;
    rpc('leave',{save:snapshot(),cells:Array.from(edits).slice(0,128).map(cell)},true).catch(()=>{});
  });
  function openRoom(code,nick){
    menu();
    el('mc-code').value=format(code);
    if(nick)el('mc-nick').value=nick;
    CampLobby.preview(gameMode,SETTINGS.seed||9359);
  }
  return {menu,openRoom,prepare,restore,dirty,frame,manual:()=>flush(false),leave:()=>flush(true),
    get active(){return active;},get seed(){return world.seed;}};
})();
