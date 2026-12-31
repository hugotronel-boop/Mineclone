// Section arrière du vol 59. Repère local : u transversal, v vers la queue,
// y=0 au niveau du plancher. Une cellule solide porte ses propres détails.
const Airwreck=(()=>{
  const id=132, pieces=new WeakMap();
  BNAMES[id]='Épave';
  NO_SELF_DROP[id]=true;
  const WHITE=0,ORANGE=1,NAVY=2,ALLOY=3,CHAR=4,RUST=5,STEEL=6,TRIM=7,
        SEAT=8,HEAD=9,CARPET=10,BLACK=12,YELLOW=13,RED=14,BURNT=15;
  let atlas;
  function texture(){
    if(atlas)return atlas;
    const cv=document.createElement('canvas');cv.width=cv.height=128;
    const ctx=cv.getContext('2d');
    const palette=[0xe4e1d4,0xe76426,0x214563,0xb5b9b8,0x413b36,0x915336,0x596573,0xf6efda,
      0x346080,0xc3b69a,0x394251,0xd39844,0x202129,0xffb52b,0xbe372b,0x645346];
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
    if(ox>X+15||ox+N<=X-15||oz>Z+29||oz+N<=Z-14)return;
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
      if(d>6&&!stabilizer&&!wing)continue;
      const noise=n=>hash(x,z,SEED+n),h=getH(x,z);
      const at=y=>idx(x-ox,y,z-oz);
      function put(y,block){
        const i=at(y);
        treeStyles.get(data)?.delete(i);
        data[i]=block;
      }
      const ground=Math.round(deck+(h-deck)*Math.min(1,Math.max(0,d)/7));
      if(d<=2||ground!==h||wing||stabilizer){
        for(let y=Math.min(ground,h)-1;y<ground-1;y++)put(y,B_DIRT);
        const scar=nacelle||v>=-5&&v<16&&a<=4+noise(17)*2;
        put(ground-1,scar?(noise(8)<.33?B_GRAVEL:B_DIRT):B_GRASS);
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
      if(v<0&&v>=-5&&a>=3&&a<=5&&noise(57)<.22&&u>0&&ground===deck)
        box(0,noise(7)<.5?BURNT:ALLOY,0,0,.12,.86,.32,.88);
    }
  }

  // Un seul lot texturé par chunk, sans objet Three.js par siège ou rivet.
  function draw(data,bucket){
    const cells=pieces.get(data);
    if(!cells)return;
    for(const [at,{x,y,z,boxes,fan}] of cells){
      if(data[at]!==id)continue;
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
  return {enabled:false,id,generate,draw,texture};
})();
