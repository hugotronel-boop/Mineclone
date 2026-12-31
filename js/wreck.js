// Section arrière du vol 59. Repère local : u transversal, v vers la queue,
// y=0 au niveau du plancher. Une cellule solide porte ses propres détails.
const Airwreck=(()=>{
  const id=132, pieces=new WeakMap();
  BNAMES[id]='Épave';
  NO_SELF_DROP[id]=true;
  const WHITE=0,ORANGE=1,NAVY=2,ALLOY=3,CHAR=4,RUST=5,STEEL=6,TRIM=7,
        SEAT=8,HEAD=9,CARPET=10,ASH=11,BLACK=12,YELLOW=13,RED=14,BURNT=15;
  let atlas;
  function texture(){
    if(atlas)return atlas;
    const cv=document.createElement('canvas');cv.width=cv.height=128;
    const ctx=cv.getContext('2d');
    const palette=[0xe4e1d4,0xe76426,0x214563,0xb5b9b8,0x413b36,0x915336,0x596573,0xf6efda,
      0x346080,0xc3b69a,0x394251,0x382e27,0x202129,0xffb52b,0xbe372b,0x645346];
    palette.forEach((base,i)=>{
      const a=i%4*32,b=(i>>2)*32;
      for(let y=0;y<32;y++)for(let x=0;x<32;x++){
        const grain=hash(x,y,i),wear=hash(x>>2,y>>2,i+14);
        const painted=i<4||i===15;
        let f=.87+grain*.16+wear*.09;
        if(painted){
          if(x===0||y===0)f*=.61;
          else if(x===1||y===1)f*=1.13;
          if((x===3||x===29)&&y%8===4)f*=.42;
          if((x===3||x===29)&&y%8===3)f*=1.28;
          if(wear<.15&&grain<.33)f*=.64;
          if(i===15)f*=.45+.7*wear;
        }
        if(i===ASH){
          const edge=Math.min(x,y,31-x,31-y);
          f*=.54+wear*.76+grain*.38;
          if(edge<wear*5+grain*2)f*=1.75;
          if((x%11)<2&&wear>.25)f*=.51;
        }
        if(i===CHAR)f*=.38+.72*hash(x>>1,y>>4,98);
        if(i===SEAT||i===CARPET)f*=.87+.13*((x+y)%2);
        ctx.fillStyle='rgb('+[16,8,0].map(n=>Math.round((base>>n&255)*f)).join(',')+')';
        ctx.fillRect(a+x,b+y,1,1);
      }
    });
    atlas=new THREE.CanvasTexture(cv,'metal');
    return atlas;
  }

  function generate(data,ox,oz,idx){
    if(!Airwreck.enabled||!archipelago)return;
    const X=SOLO_START.x+5,Z=SOLO_START.z+9,N=CHUNK_SIZE;
    if(ox>X+15||ox+N<=X-15||oz>Z+43||oz+N<=Z-14)return;
    const deck=getH(SOLO_START.x,SOLO_START.z);
    const cells=new Map();
    pieces.set(data,cells);
    for(let x=ox;x<ox+N;x++)for(let z=oz;z<oz+N;z++){
      const u=x-X,v=z-Z,a=Math.abs(u),s=Math.sign(u);
      // Raccorder le sillon au relief, y compris devant la cassure.
      const distance=Math.max(a-4,-v-5,v-17);
      const approach=Math.max(Math.abs(u+5)-2,Math.abs(v+9)-2);
      const nacelle=Math.abs(u+7)<=1&&v>=-2&&v<=1;
      const d=Math.min(distance,approach,Math.max(Math.abs(u+7)-1,Math.abs(v+.5)-1.5));
      const stabilizer=v>=14&&v<=24&&a<=9;
      const wing=v>=1&&v<=11&&a<=(s<0?10:6);
      // Au-delà de la queue, la double trace de glissade se resserre et
      // se décale sur la pente. Ne jamais creuser la zone de départ.
      const noise=n=>hash(x,z,SEED+n),h=getH(x,z);
      const drift=Math.max(0,v-18)*.14;
      const across=Math.abs(u-drift), width=4.8+noise(17)*1.7-Math.max(0,v-23)*.11;
      const trail=v>=14&&v<=39+noise(18)*4&&across<=width+1;
      const lane=trail&&v>21&&Math.abs(across-2)<.84;
      const berm=trail&&v>22&&across>width&&noise(5)>.32;
      const stump=(u===-8&&v===-6)||(u===5&&v===-3)||(u===-6&&v===10)||
        (u===6&&v===15)||(trail&&v>24&&across>=width-.8&&noise(83)<.18);
      if(d>6&&!stabilizer&&!wing&&!trail&&!stump)continue;
      const at=y=>idx(x-ox,y,z-oz);
      function put(y,block){
        const i=at(y);
        treeStyles.get(data)?.delete(i);
        data[i]=block;
      }
      const ground=Math.round(deck+(h-deck)*Math.min(1,Math.max(0,d)/7))+(berm?1:lane?-1:0);
      const scar=nacelle||trail||v>=-8+noise(9)*3&&v<16&&a<=width;
      if(d<=2||ground!==h||wing||stabilizer||scar||stump){
        for(let y=Math.min(ground,h)-1;y<ground-1;y++)put(y,B_DIRT);
        put(ground-1,scar||stump?(noise(8)<(lane ? .8 : .26)?B_GRAVEL:B_DIRT):B_GRASS);
        for(let y=ground;y<Math.min(CHUNK_HEIGHT,Math.max(ground,h)+20);y++)if(data[at(y)])put(y,B_AIR);
      }
      // Les coordonnées des petites pièces restent locales à leur bloc porteur.
      function box(y,t,l=0,b=0,f=0,r=1,k=1,q=1){
        const iy=deck+y,i=at(iy);
        if(!cells.has(i)){put(iy,id);cells.set(i,{x,y:iy,z,boxes:[]});}
        cells.get(i).boxes.push([t,l,b,f,r,k,q]);
      }
      function seat(){
        box(0,BLACK,.19,0,.24,.81,.41,.8);
        box(0,SEAT,.06,.36,.03,.94,.62,.92);
        box(0,SEAT,.06,.62,.7,.94,1,.96);
        box(0,STEEL,.03,.62,.16,.12,.76,.76);
        box(0,BLACK,.28,.62,.14,.38,.65,.71);
        box(0,ALLOY,.26,.65,.36,.4,.7,.48);
        box(1,SEAT,.06,0,.7,.94,.53,.98);
        box(1,HEAD,.16,.4,.68,.84,.64,1);
      }
      if(v>=-2&&v<=13&&a<=3){
        if(a<=2&&v>=-(a===2?0:1)){
          box(-1,a===0?CARPET:STEEL);
          if(a===0&&v<12)for(const edge of [.04,.92])box(-1,YELLOW,edge,1,0,edge+.04,1.008,1);
          if(a&&v>=2&&v<=10&&v%2===0&&!(u<0&&v===2)&&!(u===2&&v===6))seat();
          if(v===13)for(let y=0;y<=3;y++)box(y,y===1?NAVY:ALLOY);
          // Coffres à bagages et plafonniers.
          if(a===2&&v>1&&v<13)box(3,ALLOY);
        }
        if(a===3){
          for(let y=0;y<=2;y++){
            const start=s<0?[0,2,1][y]:[-1,0,-2][y];
            if(v<start)continue;
            if(v===start){
              box(y,BURNT);
              box(y,STEEL,.15,.13,-.42,.3,.28,.01);
              box(y,RUST,.7,.6,-.26,.78,.95,.01);
            }else if(y===1&&v%2===0&&v<12){
              // Hublot traversant, avec encadrement arrondi par paliers.
              for(const [lo,hi] of [[0,.17],[.83,1]])box(y,WHITE,0,0,lo,1,1,hi);
              for(const [lo,hi] of [[0,.13],[.87,1]])box(y,ALLOY,0,lo,.17,1,hi,.83);
              for(const j of [.13,.78])for(const k of [.17,.74])box(y,STEEL,0,j,k,1,j+.09,k+.09);
            }else box(y,y===0?NAVY:WHITE);
          }
          if(v>=2&&v<=13)box(3,WHITE,s<0?.32:0,0,0,s<0?1:.68,1,1);
          if(v>=1&&v<=13)box(-1,ALLOY);
          if(v>=1&&v<13)box(0,ORANGE,-.012,.72,0,1.012,.96,1);
        }
        if(a<=2&&v>=([2,1,3,2,0][u+2])){
          const torn=v===[2,1,3,2,0][u+2];
          box(4,torn?BURNT:WHITE);
          if(torn){
            box(4,STEEL,.08,.08,-.57,.21,.23,0);
            box(4,ALLOY,.46,.17,-.28,.97,.31,0);
            // Faisceaux sectionnés, suspendus au bord du toit.
            if(a>0)for(let j=0;j<2;j++){
              const end=-.52-noise(j)*1.13;
              box(4,j?RED:BLACK,.29+j*.1,end,-.12,.34+j*.1,.14,.02);
            }
          }else if(!a&&v%3===0)box(4,TRIM,.29,-.06,.12,.71,0,.88);
        }
      }
      // Tronçon conique remontant vers l'empennage.
      if(v>=14&&v<=22){
        const radius=v<17?2:v<20?1:0;
        if(a<=radius){
          for(let y=2-radius;y<=4;y++)box(y,y===2-radius?NAVY:y===3&&v<20?ORANGE:WHITE);
        }else if(a<=9&&v>=15+Math.floor(a*.52)&&v<=19+Math.floor(a*.39)){
          box(3,a===9?ORANGE:ALLOY);
        }
      }
      if(a===0){
        for(let j=0;j<8;j++){
          const lead=13+Math.floor(j*1.12);
          if(v>=lead&&v<=21+Math.floor(j*.53))
            box(5+j,j===7?WHITE:v===lead+1?TRIM:v===lead?NAVY:ORANGE);
        }
      }
      // Une aile brisée au ras du flanc, l'autre déchirée plus loin.
      if(!nacelle&&wing&&a>3&&v>=1+Math.floor((a-3)*.65)&&v<=6+Math.floor((a-3)*.34)){
        const tip=a===(s<0?10:6);
        if(!tip||noise(8)>.45)box(0,tip?BURNT:v===1+Math.floor((a-3)*.65)?STEEL:ALLOY);
      }
      // Nacelle détachée, posée en travers du sillon. Les aubes sont
      // solidaires du moyeu et disparaissent si ce bloc est démonté.
      if(nacelle){
        const column=u+7;
        for(let j=0;j<3;j++){
          const row=j-1,corner=column&&row;
          const l=corner&&column<0?.36:0,r=corner&&column>0?.64:1;
          const b=corner&&row<0?.36:0,k=corner&&row>0?.64:1;
          const tile=v===-2?BLACK:v===1?BURNT:j===0?NAVY:v===-1?ORANGE:ALLOY;
          box(j,tile,l,b,0,r,k,1);
          if(v!==-2)continue;
          if(row)box(j,ALLOY,l,row<0?b:k-.19,-.25,r,row<0?b+.19:k,0);
          if(column)box(j,ALLOY,column<0?l:r-.19,b,-.25,column<0?l+.19:r,k,0);
          if(!row&&!column){
            box(j,STEEL,.21,.21,-.31,.79,.79,0);
            box(j,BLACK,.31,.31,-.42,.69,.69,-.31);
            box(j,TRIM,.43,.43,-.44,.57,.57,-.42);
            cells.get(at(deck+j)).fan=true;
          }
        }
      }
      // Les traces au sol appartiennent au bloc de terre : pas de collision
      // supplémentaire sur le passage, et elles partent avec leur support.
      const offset=ground-deck;
      function scorch(){
        const i=at(ground-1);
        if(!cells.has(i))cells.set(i,{x,y:ground-1,z,boxes:[],support:data[i]});
        const list=cells.get(i).boxes;
        const w=lane ? .98 : .32+.66*noise(81);
        list.push([ASH,.5-w/2,.99,.01,.5+w/2,1.008,.99]);
        if(noise(48)<.35)list.push([CHAR,.16,1.008,.21,.38,1.08,.56]);
      }
      if(scar&&(lane||noise(67)<(v<3 ? .69 : .29))&&!(v>=-1&&v<=13&&a<=3))scorch();

      // Troncs calcinés et échardes à la lisière du couloir d'impact.
      if(stump){
        const height=1+Math.floor(noise(59)*3);
        for(let j=0;j<height;j++)box(offset+j,CHAR,.17,0,.14,.83,1,.86);
        const top=offset+height-1;
        box(top,HEAD,.24,1,.21,.76,1.03,.79);
        for(let j=0;j<5;j++){
          const left=.19+j*.12,front=j%2 ? .17 : .65;
          box(top,j===2?HEAD:BURNT,left,1,front,left+.11,1.1+noise(41+j)*.58,front+.18);
        }
        box(top,CHAR,.4,.18,.38,1.39,.37,.62);
        box(top,RUST,1.32,.19,.4,1.42,.36,.6);
      }
      if(v===-6&&u>=-7&&u<=-5){
        box(offset,CHAR,0,0,.28,1,.39,.66);
        box(offset,RUST,.05,.39,.35,.92,.44,.47);
        if(u===-5)box(offset,HEAD,.97,.04,.32,1.04,.36,.62);
      }
      // Bagages éjectés et siège arraché. Toute l'allée reste libre.
      if((u===-1&&v===-6)||(u===-5&&v===-3)||(u===4&&v===10)){
        box(offset,v===-6?RED:NAVY,.08,0,.18,.92,.43,.83);
        for(const i of [.21,.72])box(offset,BLACK,i,.01,.16,i+.07,.45,.85);
        box(offset,STEEL,.33,.16,.07,.67,.26,.18);
        box(offset,TRIM,.46,.43,.36,.64,.46,.68);
      }
      if(u===3&&v===-6&&ground===deck)seat();
      if((u===0&&v===-3)||(u===-4&&v===1)||(u===3&&v===23)){
        box(offset,BURNT,0,0,.02,1,.24,.98);
        box(offset,RUST,.11,.24,.4,.93,.43,.8);
        box(offset,STEEL,.76,.24,.22,.89,.76,.43);
        cells.get(at(ground)).fire=v===-3 ? .88 : v===1 ? .57 : 1;
      }
      if(u===-7&&v===0)cells.get(at(deck+2)).fire=1.38;
      // Fragments de la livrée sur les bords des ornières.
      if(trail&&!stump&&v>=23&&across>2.8&&noise(87)<.19){
        box(offset,BURNT,.06,0,.04,.92,.17,.94);
        box(offset,noise(42)<.5?ORANGE:ALLOY,.19,.17,.08,.91,.26,.64);
        box(offset,STEEL,.12,.17,.22,.24,.48,.75);
      }
      if(v<0&&v>=-5&&a>=3&&a<=5&&noise(57)<.22&&u>0&&!stump&&ground===deck)
        box(0,noise(7)<.5?BURNT:ALLOY,0,0,.12,.86,.32,.88);
    }
  }

  // Un seul lot texturé par chunk, sans objet Three.js par siège ou rivet.
  function draw(data,bucket){
    const cells=pieces.get(data);
    if(!cells)return;
    for(const [at,{x,y,z,boxes,fan,support=id}] of cells){
      if(data[at]!==support)continue;
      if(fan){
        for(let i=0;i<16;i++){
          if(i===3||i===12)continue;
          const m=bucket(id,'wreck'),n=m.cnt,angle=i*Math.PI/8;
          const outer=(i===4||i===11) ? .72 : 1.21;
          for(const [rad,shift] of [[.28,0],[outer,.19],[outer,.5],[.28,.33]]){
            m.pos.push(x+.5+rad*Math.cos(angle+shift),y+.5+rad*Math.sin(angle+shift),z-.1);
          }
          m.uv.push(.51,.49,.74,.49,.74,.26,.51,.26);
          m.br.push(.38,1.35,.67,.22);
          m.idx.push(n,n+1,n+2,n,n+2,n+3);m.cnt+=4;
        }
      }
      for(const [tile,l,b,f,r,k,q] of boxes){
        const m=bucket(id,'wreck');
        const left=(tile%4*32+.5)/128,top=((tile>>2)*32+.5)/128,w=31/128;
        const L=x+l,R=x+r,B=y+b,T=y+k,F=z+f,Q=z+q;
        function face(br,...points){
          const n=m.cnt;
          m.pos.push(...points);m.br.push(br,br,br,br);
          m.uv.push(left,top+w,left+w,top+w,left+w,top,left,top);
          m.idx.push(n,n+1,n+2,n,n+2,n+3);m.cnt+=4;
        }
        face(.86,L,B,F,L,B,Q,L,T,Q,L,T,F);
        face(.78,R,B,Q,R,B,F,R,T,F,R,T,Q);
        face(.93,R,B,F,L,B,F,L,T,F,R,T,F);
        face(.74,L,B,Q,R,B,Q,R,T,Q,L,T,Q);
        face(1,L,T,Q,R,T,Q,R,T,F,L,T,F);
        face(.56,L,B,F,R,B,F,R,B,Q,L,B,Q);
      }
    }
  }
  // Chaque forme est partagée entre tous les foyers. On n'anime que sa
  // matrice, sans recréer de géométrie ou de texture à chaque image.
  const shapes={};
  function cluster(name,boxes){
    const pos=[];
    for(const [x,y,z,w,h,d] of boxes){
      const p=new THREE.BoxGeometry(w,h,d).attributes.position.array;
      for(let i=0;i<p.length;i+=3)pos.push(p[i]+x,p[i+1]+y,p[i+2]+z);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.shared=true;
    shapes[name]=geo;
  }
  function prepareShapes(){
    if(shapes.flame)return;
    cluster('flame',[
      [0,.17,0,.92,.35,.68],[-.18,.44,.12,.43,.58,.41],
      [-.23,.84,.12,.23,.43,.22],[-.16,1.08,.12,.1,.18,.12],
      [.27,.39,-.09,.29,.69,.33],[.34,.77,-.1,.13,.28,.16],
      [.06,.21,-.37,.32,.49,.21]]);
    cluster('core',[[0,.13,-.03,.82,.29,.82],[-.21,.34,-.29,.21,.65,.19],
      [.24,.32,.31,.17,.44,.19],[.04,.21,-.44,.19,.46,.13],
      [-.4,.15,.17,.18,.36,.25],[.41,.2,-.18,.16,.51,.18]]);
    cluster('sparks',Array.from({length:8},(_,j)=>[
      hash(j,3,6)-.5,j*.19,hash(j,9,7)-.5,.034,.06+hash(j,4,8)*.07,.034]));
    cluster('smoke',[[0,0,0,1,.72,.84],[.28,.21,.23,.65,.59,.65],[-.24,-.14,-.27,.68,.55,.61]]);
  }

  function attach(data,group){
    const cells=pieces.get(data);
    if(!cells)return;
    for(const [at,cell] of cells){
      if(!cell.fire||data[at]!==id||data[at+CHUNK_SIZE]!==B_AIR)continue;
      prepareShapes();
      const plume=new THREE.Group();
      plume.position.set(cell.x+.5,cell.y+(cell.fire>1?1:.35),cell.z+.5);
      group.add(plume);
      function add(name,color,transparent=false){
        const part=new THREE.Mesh(shapes[name],new THREE.MeshBasicMaterial({color,transparent}));
        part.matrix=new Float32Array(16);
        part.matrix[15]=1;
        plume.add(part);
        return part;
      }
      const fx={plume,size:cell.fire,phase:hash(cell.x,cell.z,89)*6.28,
        flame:add('flame',0xff5712),core:add('core',0xffcb42),sparks:add('sparks',0xffaf32),
        smoke:Array.from({length:cell.fire>1?8:5},()=>add('smoke',0x342f2e,true))};
      (group.userData.burns??=[]).push(fx);
      animateFire(fx,performance.now()*.001);
    }
  }

  function transform(mesh,x,y,z,width,height,angle){
    const m=mesh.matrix,cs=Math.cos(angle)*width,sn=Math.sin(angle)*width;
    m[0]=cs;m[2]=sn;m[5]=height;m[8]=-sn;m[10]=cs;
    m[12]=x;m[13]=y;m[14]=z;
  }
  function animateFire(fx,time){
    const {plume,size,phase,flame,core,sparks,smoke}=fx;
    const pos=plume.position;
    const distance=(player.pos.x-pos.x)**2+(player.pos.z-pos.z)**2+(player.pos.y-pos.y)**2;
    if(distance<64)Airwreck.crackling=true;
    plume.visible=distance<65*65;
    if(!plume.visible)return;
    const t=time+phase,dry=1-.56*_rainIntensity;
    const pulse=.98+.19*Math.sin(t*9)+.13*Math.sin(t*16.3)+.09*Math.cos(t*23);
    const h=size*pulse*dry;
    transform(flame,.06*Math.sin(t*8),0,0,size,1.28*h,phase+.26*Math.sin(t*3));
    transform(core,0,0,0,size,.6*h+.48*size*dry,phase+.46*Math.cos(t*4));
    flame.material.color.set(0xff0010+((45+Math.round(pulse*44))<<8));
    const rise=(t*1.25)%1;
    sparks.visible=distance<24*24;
    transform(sparks,-.44*rise,h*(.42+rise),.19*rise,Math.sin(rise*Math.PI)*size,size*.85,t);
    // Le vent déporte toutes les colonnes vers le même côté de la clairière.
    for(let i=0;i<smoke.length;i++){
      const puff=smoke[i],life=(time*.22+phase+i/smoke.length)%1;
      const radius=size*(.55+life*1.7);
      const drift=life*(1.8*life+.3)*size;
      puff.visible=distance<32*32||i%2===0;
      puff.material.opacity=(.09+.16*dry)*Math.sin(Math.PI*life)**.65;
      transform(puff,-drift+.25*Math.sin(t*1.3+i),size*(.6+life*6.6),
        .58*drift+.23*Math.cos(t+i),radius,radius*1.09,t*.32+i);
    }
  }
  return {enabled:false,crackling:false,id,generate,draw,texture,attach,animateFire};
})();
