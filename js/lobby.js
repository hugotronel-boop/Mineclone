// Lobby artwork runs independently of the WebGL world.
const CampLobby=(()=>{
  const $=id=>document.getElementById('mc-'+id);
  const palette=['#bb5537','#378988','#bb9537','#5876ac','#647d35','#935785'];
  const color=id=>id?palette[parseInt(id.slice(0,2),16)%palette.length]:'#487e50';
  const nick=()=>$('nick').value.trim()||'Explorateur';
  let previous='',inside=false;
  function tabs(join){
    $('key').hidden=$('join').hidden=!join;
    $('create').hidden=join;
    $('new-tab').setAttribute('aria-pressed',String(!join));
    $('join-tab').setAttribute('aria-pressed',String(join));
    $('message').textContent='';
    if(!inside)$('mode').textContent=join?'Accès par code':creation;
  }
  $('new-tab').onclick=()=>tabs(false);
  $('join-tab').onclick=()=>tabs(true);
  $('nick').oninput=()=>{if(!inside)render([],null);};
  let creation='';
  function render(players,sid){
    const me=players.find(p=>p[0]===sid)||['',nick()];
    const rows=[me,...players.filter(p=>p!==me).sort((a,b)=>a[0].localeCompare(b[0]))];
    const stamp=JSON.stringify(rows.map(([id,n,pos])=>[id,n,!!pos]));
    if(stamp===previous)return;
    previous=stamp;
    $('count').textContent=rows.length+' / 8';
    $('banner').textContent=me[1];
    $('list').replaceChildren();
    for(let i=0;i<8;i++){
      const row=document.createElement('li'),icon=document.createElement('i'),label=document.createElement('span');
      row.append(icon,label);
      if(rows[i]){
        const [id,name,pos]=rows[i];
        row.className='occupied';
        icon.style.setProperty('--coat',color(id));
        label.textContent=name;
        const state=document.createElement('small');
        state.textContent=i===0?'Toi':pos?'En jeu':'Salon';
        row.append(state);
      }else{
        icon.textContent='+';
        label.textContent='Place libre';
      }
      $('list').append(row);
    }
    portrait(color(me[0]));
  }
  function preview(mode,seed){
    inside=false;
    creation=(mode==='creative'?'Créatif':'Survie')+'   /   Graine '+seed;
    $('title').textContent='Salon privé';
    $('back').textContent='Retour';
    tabs(!!$('code').value);
    render([],null);
  }
  function roster(world,sid){
    inside=true;
    $('mode').textContent=(world.mode==='creative'?'Créatif':'Survie')+'   /   Graine '+world.seed;
    $('title').textContent='Monde partagé';
    $('back').textContent='Quitter le salon';
    render(world.players,sid);
  }

  // Orthographic projection. Draw back to front and light each face separately.
  function portrait(coat){
    const c=$('hero').getContext('2d');
    c.clearRect(0,0,640,800);
    function point(x,y,z){return [320+18*x-8*z,704-19*y+1.6*x+3.6*z];}
    function shade(hex,k){
      return '#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*k)).toString(16).padStart(2,'0')).join('');
    }
    function face(col,...pts){
      c.beginPath();for(const p of pts)c.lineTo(...point(...p));
      c.closePath();c.fillStyle=c.strokeStyle=col;c.lineWidth=.85;c.fill();c.stroke();
    }
    function box(col,x,y,z,w,h,d){
      const X=x+w,Y=y+h,Z=z+d;
      face(shade(col,.6),[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]);
      face(col,[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]);
      face(shade(col,1.34),[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]);
    }
    const dark='#222326',leather='#70412b',tan='#ae7943',gold='#eab864',skin='#c78658';
    const shadow=c.createRadialGradient(320,715,12,320,715,216);
    shadow.addColorStop(0,'#000d');shadow.addColorStop(1,'#0000');
    c.save();c.translate(0,500);c.scale(1,.3);c.fillStyle=shadow;c.fillRect(60,490,520,450);c.restore();
    // Bedroll and canvas pack
    box(leather,-5,13,-8,11,11,6);box(tan,-6,22,-8,14,4,4);
    for(const x of [-4,5])box('#52311f',x,21.8,-8.2,1.3,4.4,4.4);
    for(const x of [-4.6,.6]){
      box('#333b42',x,2,-2,4,11,4);
      box('#475059',x,6,2,4,2,.4);
      box('#432a22',x-.15,.6,-2.4,4.3,4,5);
      box(leather,x-.2,.6,2,4.4,2,2);
      box('#171b1b',x-.25,0,-2.45,4.5,.9,6.6);
      box(tan,x,3.3,2.6,4,.6,.2);
    }
    box(coat,-4.6,11,-2.6,9.2,12,5.2);
    for(const x of [-8,4.8]){
      box(coat,x,14,-2,3.4,8,4.3);
      box(shade(coat,1.24),x,20,-2,3.4,1.2,4.5);
      box('#392c26',x-.15,12,-2.15,3.7,3.6,4.7);
      box(tan,x-.2,14.2,-2.2,3.8,.65,4.85);
      box(skin,x,10,-1.7,3.4,2.5,4.1);
      box('#483329',x,10,2.4,3.4,1.65,.4);
    }
    // Belt, straps, buckle, red scarf
    for(const x of [-3.9,2.5]){
      box(leather,x,13,2.6,1.4,9,.65);
      box(gold,x,17,3.25,1.4,.75,.22);
    }
    box('#463023',-4.8,11.5,-2.75,9.6,1.9,6);
    box(gold,-1.3,11.45,3.25,2.6,2,.6);box(dark,-.7,11.95,3.85,1.4,1,.1);
    box(tan,2,10.6,3.3,2.9,2.8,1.4);box(leather,2,12,4.7,2.9,1.2,.25);
    box('#893326',-4.6,20,-3,9.2,3,6.8);
    box('#c25029',-3,19.5,3.8,6,2.3,.6);box('#ae4021',-2,18.5,3.8,3,1,.6);
    // Hood with raised seams
    box(shade(coat,.75),-5.8,22,-5.3,11.6,10.8,10.6);
    box('#362820',-4.9,22.4,5.3,9.8,9,.6);
    box(skin,-4.1,23.1,5.9,8.2,6.5,.6);
    box('#e0a16c',-3.8,24.5,6.5,7.6,4,.15);
    for(const x of [-3,1.65]){
      box('#2c1e19',x,25.6,6.7,1.35,1.65,.22);
      box('#fff5cc',x,26.6,6.94,.5,.5,.08);
      box('#432e23',x-.2,27.7,6.7,1.8,.55,.2);
    }
    box('#82442a',-1.1,23.9,6.6,2.2,.5,.15);
    box('#573321',-4.2,28.8,6.5,8.4,1.6,.35);
    box('#573321',-3.6,27.9,6.5,1.4,1.6,.35);
    for(const x of [-5.8,4.4])box(coat,x,23,5.3,1.4,8.1,2);
    box(coat,-5.8,30.2,5.3,11.6,2.6,2.2);
    box(shade(coat,1.14),-4.7,32.8,-4.5,9.4,.65,11);
    for(const [x,y,z] of [[-5.5,28,7.35],[3.3,31,7.54],[-4.7,31.8,7.54],[5,26,7.34],[.5,30.4,7.54],[-7.6,18,2.36],[5,16,2.36]]){
      box(shade(coat,.8),x,y,z,.7,.6,.1);
    }
    // Steel axe
    box(tan,-7.2,6,3,1.1,14,1.1);box('#53311f',-7.3,9,3,1.3,4,1.25);
    box('#594234',-8,10,4.2,3.1,2.1,1);
    box('#52636c',-11,17,2.6,6.5,3,2);
    box('#8b9ca1',-12.5,16.3,2.5,3,4,2.3);
    box('#dae2d9',-13.4,15.8,2.4,1.3,5,2.5);
    box('#33444d',-7.6,17.2,4.6,2,2.6,.45);
  }
  return {preview,roster};
})();
