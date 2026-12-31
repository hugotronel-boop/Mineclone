// ── Animals ─────────────────────────────────────────────────
var MOB_DEF={
  // Gibier
  rabbit:{color:0xc8a870,legColor:0xa08050,eyeColor:0xff6060,w:0.4,h:0.35,d:0.55,legH:0.2,label:'Lapin',hp:3,speed:3.5,drops:[{id:ITEM_RABBIT_MEAT,qty:1},{id:ITEM_FUR,qty:1}],tameable:false,hostile:false,flee:true},
  deer:{color:0xc07838,legColor:0x906028,eyeColor:0x201000,w:0.7,h:1.1,d:1.5,legH:0.65,label:'Cerf',hp:12,speed:3.0,drops:[{id:ITEM_VENISON,qty:2},{id:ITEM_LEATHER,qty:1}],tameable:false,hostile:false,flee:true},
  chicken:{color:0xf8f0d0,legColor:0xf0a020,eyeColor:0xff4000,w:0.35,h:0.5,d:0.5,legH:0.25,label:'Poule',hp:4,speed:2.0,drops:[{id:ITEM_CHICKEN_RAW,qty:1},{id:ITEM_FEATHER,qty:2}],tameable:false,hostile:false,flee:false},
  boar:{color:0x604838,legColor:0x402818,eyeColor:0xff2000,w:0.85,h:0.75,d:1.3,legH:0.4,label:'Sanglier',hp:18,speed:2.8,dmg:2,aggro:6,drops:[{id:ITEM_STEAK,qty:2},{id:ITEM_FAT,qty:1},{id:ITEM_LEATHER,qty:1}],tameable:false,hostile:false,aggressive:true},
  cow:{color:0x8B6914,legColor:0x5a4010,eyeColor:0x111111,w:0.9,h:1.0,d:1.6,legH:0.55,label:'Vache',hp:10,speed:1.8,drops:[{id:ITEM_STEAK,qty:2},{id:ITEM_LEATHER,qty:1}],tameable:false,hostile:false},
  wolf:{color:0x888888,legColor:0x555555,eyeColor:0xffdd00,w:0.7,h:0.75,d:1.2,legH:0.4,label:'Loup',hp:8,speed:2.8,drops:[],tameable:true,hostile:false},
  sheep:{color:0xdddddd,legColor:0x888855,eyeColor:0x111111,w:0.85,h:0.95,d:1.4,legH:0.5,label:'Mouton',hp:8,speed:2.0,drops:[{id:ITEM_WOOL,qty:1},{id:ITEM_STEAK,qty:1},{id:ITEM_LEATHER,qty:1}],tameable:false,hostile:false},
  // ── Rôdeur : mince, furtif, accroupi ──────────────────────
  rodeur:{color:0x2a2a3a,legColor:0x1a1a2a,eyeColor:0x00ffaa,
    w:0.65,h:0.85,d:0.65,legH:0.35,  // petit, bas sur pattes
    label:'Sauvage',hp:8,speed:3.6,dmg:1,aggro:16,
    drops:[{id:ITEM_FIBER,qty:2}],
    tameable:false,hostile:true,lightShy:true,groupSpawn:true},
  // ── Chasseur : grand, élancé, menaçant ─────────────────
  chasseur:{color:0x6a3a1a,legColor:0x3a1a08,eyeColor:0xff6600,
    w:0.85,h:1.4,d:0.85,legH:0.75,  // très grand, jambes longues
    label:'Chasseur pale',hp:20,speed:4.2,dmg:3,aggro:20,
    drops:[{id:ITEM_BONE,qty:1},{id:ITEM_LEATHER,qty:1}],
    tameable:false,hostile:true,lightAttracted:true,tracker:true},
  // ── Brute : massif, large, imposant ────────────────────
  brute:{color:0x1a1a1a,legColor:0x0a0a0a,eyeColor:0xff0000,
    w:1.6,h:1.7,d:1.6,legH:0.65,    // très large, trapu
    label:'Chef cannibale',hp:60,speed:1.6,dmg:5,aggro:12,
    drops:[{id:ITEM_IRON,qty:2},{id:ITEM_BONE,qty:2},{id:ITEM_FAT,qty:1}],
    tameable:false,hostile:true,unstoppable:true},
  // ── Mutant : difforme, asymétrique ─────────────────────
  mutant:{color:0x4a7a3a,legColor:0x2a5a1a,eyeColor:0xff2200,
    w:1.15,h:1.5,d:1.0,legH:0.65,   // corps asymétrique (large d'un côté)
    label:'Difforme',hp:24,speed:2.2,dmg:3,aggro:14,
    drops:[{id:ITEM_RESIN,qty:1}],tameable:false,hostile:true},
  // ── Guerrier : trapu, armé, compact ────────────────────
  guerrier:{color:0x8a4a2a,legColor:0x5a2a0a,eyeColor:0xff8800,
    w:1.0,h:1.1,d:1.0,legH:0.55,    // trapu, les bras larges
    label:'Guerrier tribal',hp:16,speed:3.2,dmg:2,aggro:10,
    drops:[{id:ITEM_BONE,qty:1}],tameable:false,hostile:true},
  // Serpent : neutre → attaque si on s'approche trop, venin
  snake:{color:0x2a6a18,legColor:0x1a4a08,eyeColor:0xff2200,w:0.25,h:0.2,d:0.7,legH:0.1,label:'Serpent',hp:5,speed:2.4,dmg:1,aggro:2.5,drops:[{id:ITEM_ANTIDOTE,qty:1,chance:0.4}],tameable:false,hostile:false,venomous:true,aggressive:true},
  // Loup agressif (la nuit) : attaque à vue dans un grand rayon
  wolfpack:{color:0x555555,legColor:0x333333,eyeColor:0xff4400,w:0.7,h:0.75,d:1.2,legH:0.4,label:'Loup sauvage',hp:10,speed:3.5,dmg:3,aggro:14,drops:[{id:ITEM_FUR,qty:1}],tameable:false,hostile:true,bleed:true}
};

// ── Bestiaire voxel ─────────────────────────────────────────
// Les pièces rigides sont fusionnées par articulation. Un modèle partage ses
// géométries et sa palette entre individus, mais chacun garde sa propre pose.
var creatureModels=Object.create(null);
function makeCreatureModel(type){
  const def=MOB_DEF[type], parts=[];
  const unit=1/({rabbit:32,chicken:28,snake:32}[type]||20);
  const atlas=document.createElement('canvas');
  atlas.width=atlas.height=256;
  const ctx=atlas.getContext('2d'), tiles=new Map();
  const pixels=ctx.createImageData(256,256);
  const animalStyle=type==='snake'?'scales':type==='sheep'?'wool':
                    type==='wolfpack'||!def.hostile?'fur':'cloth';
  const patternSeed=Array.from(type).reduce((h,ch)=>Math.imul(h,31)+ch.charCodeAt(0),1753);
  let active,top=0;
  // Ombres peintes par face : la lumière nocturne du moteur est additive.
  function tile(color,side){
    const shade=light[side], pigment=color;
    const protectedDetail=color===ink||color===def.eyeColor||color===0xff542b||color===0xfff9f0;
    color=(Math.round((color>>16)*shade)<<16)|
          (Math.round(((color>>8)&255)*shade)<<8)|Math.round((color&255)*shade);
    if(tiles.has(color))return tiles.get(color);
    const n=tiles.size, x=(n%16)*16, y=Math.floor(n/16)*16;
    const profile=protectedDetail?null:pigment===steel?'metal':animalStyle;
    SurfaceNoise.fillTile(pixels,x,y,color,profile,patternSeed^pigment^side);
    const uv=[x,y];tiles.set(color,uv);return uv;
  }
  // Coordonnées en pixels, +Z vers le museau. Chaque pièce a son propre pivot.
  function part(name,x=0,y=0,z=0){
    active={name,x:x*unit,y:y*unit,z:z*unit,pos:[],uv:[],br:[]};
    parts.push(active);
  }
  const cube=new THREE.BoxGeometry(1,1,1).attributes;
  const light=[1,.47,.68,.78,.70,.87];
  function box(color,x,y,z,w,h,d,roll=0,pitch=0){
    const c=Math.cos(roll),s=Math.sin(roll),a=Math.cos(pitch),b=Math.sin(pitch);
    const v=cube.position.array, uv=cube.uv.array;
    const glow=def.hostile && (color===def.eyeColor || (type==='wolfpack' && color===0xff542b));
    let t;
    for(let i=0;i<36;i++){
      const side=Math.floor(i/6), px=v[i*3]*w,py=v[i*3+1]*h,pz=v[i*3+2]*d;
      if(i%6===0)t=tile(color,side);
      const ry=px*s+py*c, vy=(y+ry*a-pz*b)*unit;
      top=Math.max(top,vy+active.y);
      active.pos.push((x+px*c-py*s)*unit,vy,(z+ry*b+pz*a)*unit);
      const uSize=side<2?w:h,vSize=side<4?d:w;
      active.uv.push((t[0]+.25+uv[2*i]*Math.min(15.5,uSize))/256,
                     (t[1]+.25+uv[2*i+1]*Math.min(15.5,vSize))/256);
      active.br.push(glow?1.98:1.04+light[side]*(def.hostile? .21:.12));
    }
  }
  const sides=[-1,1], ink=0x241d29, cream=0xffefd0, bone=0xf5dfb1, hoof=0x402c30,
        rose=0xe88980, gold=0xffb538, leather=0x6a3c30, steel=0x667380;
  function pair(col,x,y,z,w,h,d,roll=0,pitch=0){
    for(const k of sides)box(col,k*x,y,z,w,h,d,k*roll,pitch);
  }
  // Un seul œil en relief à cheval sur le coin avant et le profil.
  function eyes(edge,y,z,size,ring){
    const x=edge-size*.45;
    if(ring)pair(ring,x-.52,y,z-.73,size+1.25,size+1.25,2.4);
    pair(ink,x+.09,y,z-.43,size+.18,size*1.22,2.2);
    pair(0xfff9f0,x-.2*size,y+.25*size,z+.72,size*.38,size*.38,.15);
  }
  function hooves(x,z,height,width,fur,sock,foot=hoof){
    for(const k of sides){
      part('leg',k*x,height,z);
      box(fur,0,-height*.25,0,width+1,height*.66,width+1);
      box(sock,0,-height*.69,0,width,height*.47,width);
      box(foot,0,1.15-height,.35,width+.45,2.3,width+1);
    }
  }
  part('body');
  if(type==='rabbit'){
    const fur=0xcf8d57, lightFur=0xf9c688;
    box(fur,0,10,-1,11.8,11,15);
    box(cream,0,7.5,4,10,7,6.3);
    box(0xfff8e3,0,11,-9,5,5,5);
    for(const k of sides){
      part('leg',k*3,8,4);
      box(lightFur,0,-3,0,3,7,3);
      box(cream,0,-6.5,1,3.2,3,4);
    }
    for(const k of sides){
      part('leg',k*4.6,10,-4);
      box(fur,0,-2,0,5,9,8);
      box(lightFur,0,-7,1,4,5,5);
      box(cream,0,-8.5,3,4.2,3,8);
    }
    part('head',0,14,5);
    box(lightFur,0,2,1,12,10,10);
    pair(fur,3.8,11,0,3.6,12,3,-.17);
    pair(rose,3.8,11,1.52,1.9,8.5,.4,-.17);
    pair(0x875341,4.7,16.5,0,3.65,2.4,3.1,-.17);
    box(cream,0,3,6,2,7,.35);
    pair(cream,1.9,-.6,6.1,4,3.5,2);
    eyes(6,2.3,6,1.9);
    pair(rose,4.9,.25,6,1.65,.85,.45);
    box(0xca6366,0,.7,7.2,2,1.4,1);
    box(ink,0,-.55,7.13,.45,1.25,.25);
  }else if(type==='deer'){
    const fur=0xc0753e, dark=0x834632, antler=0x754532;
    box(fur,0,20,-1,12,12,25);
    box(dark,0,25.6,-2,6,2,22);
    box(bone,0,15,0,10,4,20);
    box(fur,0,25,9,9,17,9,0,.28);
    box(cream,0,24,13,6,14,2.6,0,.28);
    for(const [y,z] of [[23,-10],[21,-7],[24,-5],[22,-2],[20,1],[23,4]])
      pair(cream,6,y,z,.42,1.45,1.9);
    hooves(4,7.5,17,2.5,fur,dark);
    hooves(4,-9,17,2.7,fur,dark);
    part('tail',0,24,-13);
    box(cream,0,-1,-1.8,4,6,3,0,.49);
    part('head',0,31,11);
    box(fur,0,2,1.5,9,9,10);
    box(bone,0,.1,7,6,4.8,5);
    box(ink,0,1.1,9.3,4.5,2.7,2);
    pair(cream,3.5,4.9,6.52,2.1,1,.4);
    eyes(4.5,3.2,6.55,1.65);
    pair(fur,5.9,6.2,0,3.2,6.5,2.3,-1.05);
    pair(rose,6,6.3,1.18,1.9,4,.4,-1.05);
    pair(antler,4.9,10.3,1.7,1.7,11,1.8,-.4,-.2);
    pair(antler,8.5,13,1.2,5.6,1.55,1.6,.38);
    pair(antler,10.8,15.2,1.2,1.5,4.3,1.5,-.17);
    pair(antler,3.7,11.3,2,1.5,5,1.5,.32);
    pair(0xd19a5c,7.25,16,0.5,1.65,3,1.8,-.22);
  }else if(type==='chicken'){
    const rust=0xba4b25,red=0xe63531;
    box(0xffdb94,0,9,0,10,10,13);
    box(cream,0,10,4,9,10,7);
    box(0x254556,0,14,-7,6,9,3,0,-.56);
    box(0x39716b,0,15,-5.7,4.6,10,2,0,-.44);
    for(const k of sides){
      part('wing',k*5,12,1);
      box(rust,0,-2,-1,2.6,6,10,0,.19);
      box(0xf3943d,k*.25,-1,0,2.7,4.5,8,0,.19);
      box(cream,k*.18,-3,-5,2.6,3,4,0,.19);
      part('leg',k*2.7,6,0);
      box(gold,0,-2.5,0,1.3,5.5,1.3);
      box(0xe88724,0,-5.35,.8,2.4,1.3,4);
    }
    part('head',0,13,5);
    box(cream,0,3,0,8,8,8);
    box(red,0,7.6,0,2,2.5,7);
    box(red,0,9,1,2.1,2,2.6);
    box(red,0,.05,4.7,2.3,3,1.8);
    box(gold,0,2.9,5,3.5,2,3);
    box(0xe47823,0,1.8,5,2.7,.8,2.3);
    eyes(4,4.3,4,1.4);
  }else if(type==='boar'){
    const fur=0x73463b, dark=0x452833;
    box(fur,0,15,-1,16,14,24);
    box(0x925439,0,18,6,17,13,13);
    box(dark,0,22,1,7,5.3,19);
    for(let i=0;i<5;i++)box(dark,0,23+i*.65,-6+i*4,4,4,3.5,0,-.38);
    pair(0xb87545,8.5,18,6,.45,7,2,0,-.36);
    pair(0xb87545,8.5,18,2,.45,5,1.5,0,-.36);
    hooves(5.5,7,11,4,fur,dark);
    hooves(5.5,-8,11,4,fur,dark);
    part('tail',0,19,-13);
    box(dark,0,-2,-1,1.8,6,2,0,.3);
    part('head',0,16,11);
    box(fur,0,0,3,14,12,11);
    pair(dark,5.3,6.4,1,4,5,3,-.42);
    pair(0xb86852,5.3,6.4,2.55,2.3,3,.4,-.42);
    box(0xac6c53,0,-2,9,9,6,6);
    box(0x452a31,0,-2,12,8,4.8,2);
    pair(ink,2,-1.7,13,1.5,2.2,.4);
    pair(gold,6,1,8.05,2.4,1.6,1.95);
    pair(ink,5.75,1,9.1,.75,1.5,.3);
    pair(dark,4.5,2.55,8.5,5,1.65,1.3,.22);
    pair(dark,7,2.5,6.8,.7,1.5,4,0,.22);
    pair(bone,5.3,-4.2,10,4.4,2.3,2,.25);
    pair(cream,7.1,-2.1,10,1.75,4.6,2,-.18);
  }else if(type==='cow'){
    const milk=0xfff2d8, cocoa=0x533437;
    box(milk,0,20,0,17,18,30);
    box(cocoa,0,22,-9,17.3,14.4,10);
    box(cocoa,0,25,-4,17.35,8.4,7);
    box(cocoa,0,17,6,17.35,8,9);
    box(cocoa,0,19,10,17.45,10,4);
    box(rose,0,11,-7,9,6,9);
    pair(0xc86a6b,2.6,7.7,-8,1.7,2.6,1.7);
    hooves(5.6,10,14,4.3,cocoa,milk);
    hooves(5.6,-10,14,4.3,milk,cocoa);
    part('tail',0,25,-15);
    box(cocoa,0,-6,-1,1.75,14,2);
    box(ink,0,-13,-1,3,4,3);
    part('head',0,23,14);
    box(cocoa,0,1,2,14,13,12);
    box(milk,0,3,8,4,9,.6);
    box(milk,0,6,5,7,3.5,6.4);
    pair(cocoa,8.4,4,1,5,3.2,3,-.35);
    pair(rose,8.45,4,2.6,3.5,1.8,.4,-.35);
    pair(bone,6.4,7.2,2,3.7,3,3,.24);
    pair(cream,7.9,9,2,1.8,3.7,2,-.25);
    eyes(7,2,8,2.5,milk);
    box(0xf8a59a,0,-3,8,12,5.5,6);
    pair(0x743c46,3.2,-2.4,11,2.2,1.6,.5);
    box(0xc76a6b,0,-4.4,11,5,.55,.3);
  }else if(type==='sheep'){
    const wool=0xfff6df, shade=0xe4cfb2, face=0x594044;
    box(shade,0,18,0,16,16,25);
    box(wool,0,21,0,17,14,24);
    for(let i=0;i<4;i++){
      const z=-9+6*i;
      pair(i%2?wool:cream,7.5,18+(i%2),z,4,11,6.2);
      box(i%2?cream:wool,0,26+(i%2),z,13,5,6.3);
    }
    hooves(5,8,13,3.5,shade,face);
    hooves(5,-8,13,3.5,shade,face);
    part('tail',0,21,-12);
    box(wool,0,-1,-1,5,5,5);
    part('head',0,21,12);
    box(face,0,0,2.5,11,11,10);
    pair(face,7,2,3,4,2.6,3,-.5);
    pair(rose,7.3,1.7,4.55,2.9,1.3,.5,-.5);
    box(wool,0,5,2.5,13,5,11);
    box(cream,-2,4,7.8,5,4,2);
    box(wool,2.6,4.5,7.8,4.5,3.2,2);
    eyes(5.5,.45,7.5,2,bone);
    box(0xae7862,0,-3,7.6,6,4.1,3);
    box(ink,0,-2.4,9.15,2.5,1.25,.6);
    box(ink,0,-3.6,9.15,.55,1.5,.5);
  }else if(type==='wolf'||type==='wolfpack'){
    const wild=type==='wolfpack', coat=wild?0x40435b:0x9ca5b1,
          back=wild?0x23253a:0x535f73, bib=wild?0x938792:0xfff3da;
    box(coat,0,13,0,11,10,22);
    box(back,0,17,0,8,4,21);
    box(coat,0,16,7,13,13,10);
    box(bib,0,13,11,9,10,4);
    pair(bib,5.8,14,9,2,7,5,0,.4);
    for(let i=0;i<3;i++)box(back,0,19+i,2+i*3,8-i,5,4,0,-.52);
    hooves(4,7,11,3,coat,coat,bib);
    hooves(4,-8,11,3.3,back,coat,bib);
    part('tail',0,16,-10);
    box(back,0,-2,-4,4.5,5,10,0,-.45);
    box(bib,0,-4.7,-9.6,4,4.6,4,0,-.45);
    if(!wild){
      part('collar',0,17.4,8);
      box(0xc63535,0,0,0,14.2,2.4,11.5);
      box(gold,0,-2.1,5.9,3,3.8,1);
    }
    part('head',0,18,11);
    box(coat,0,2,2,12,10,10);
    pair(back,4.1,8.5,1,3.8,6,3,-.13);
    pair(wild?0x9d5260:0xea9b8c,4.1,8.5,2.54,2,3.8,.45,-.13);
    pair(bib,4.4,-.5,5,4.5,4.7,5,.25);
    box(back,0,5,5.7,3,4,3);
    box(bib,0,-.45,8,6,4.5,6);
    box(ink,0,.65,10.8,4,2.4,2);
    box(ink,0,-1.9,10.9,5.9,.65,.6);
    pair(ink,4.6,2.7,6.3,3.55,2.6,2.45);
    pair(wild?0xff542b:gold,4.95,2.7,6.68,3,1.45,2.15);
    pair(ink,4.45,2.7,7.82,.68,1.45,.2);
    pair(back,4.1,4.3,6.85,5.3,1.5,2.7,wild? .35:.09);
    if(wild){
      pair(bone,2.3,-2.4,11.3,1,2.1,.7);
      pair(0x9e3b37,5.25,.25,7.6,.7,2.7,.45,.3);
    }
  }else if(type==='snake'){
    const jade=0x35876c, pine=0x18414a;
    box(jade,0,4,8,7.4,5,6,0,-.32);
    part('head',0,5,10);
    box(jade,0,1.4,2,10,5.5,8);
    box(0xf6d476,0,-.6,2.5,9.5,2,8);
    pair(pine,3.8,2.1,5.9,2.8,2.8,.7);
    pair(gold,3.8,2.1,6.32,2.2,2,.4);
    pair(ink,3.8,2.1,6.58,.65,2,.2);
    pair(pine,1.6,1,6.05,1,.65,.5);
    box(0xde3a56,0,-.5,8.3,.8,.42,4.2);
    pair(0xde3a56,.6,-.5,11,.48,.42,2);
    for(let i=0;i<7;i++){
      const w=7.6-i*.85;
      part('segment',0,w*.38,4-i*3.9);
      box(i%2?pine:jade,0,0,0,w,w*.75,5.6);
      box(i%2?gold:0x8dd16b,0,w*.37,0,w*.66,.5,2);
    }
  }else{
    // Équipement et proportions des cinq silhouettes nocturnes.
    const scout=type==='rodeur', hunter=type==='chasseur', chief=type==='brute',
          mutant=type==='mutant', warrior=type==='guerrier';
    const [width,height,depth,arm,length,skin,cloth,trim]={
      rodeur:   [8,10,6,3,12,0x899e99,0x24414b,0x50c9ad],
      chasseur: [10,15,7,3.4,15,0xd1b7a4,0x453544,0xb35434],
      brute:    [19,17,12,6,17,0xa86652,0x472431,0xd64132],
      mutant:   [13,14,9,4,16,0x779473,0x343d42,0xd9e94e],
      guerrier: [12,12,8,4,12,0xb06a44,0x573233,0xdf4828]
    }[type];
    const hip=def.legH/unit+1, shoulder=hip+height-2, front=depth/2;
    const mask=chief?0xd4ad72:hunter?0xffefd6:warrior?0xb33e28:scout?0x426577:skin;
    const crouch=scout||mutant;
    box(cloth,0,hip+height*.45,0,width-1,height,depth);
    box(mutant?skin:cloth,0,shoulder-1,0,width+1,height*.48,depth+.6);
    box(leather,0,hip+.7,0,width+.4,2.8,depth+1);
    box(gold,0,hip+.75,front+.7,3,2.1,.8);
    box(cloth,0,hip-1.6,front,5,3.8,1);
    box(trim,0,hip-3,front+.56,4.8,.8,.45);
    box(leather,-width*.36,hip,front+.25,2.8,3.3,2);
    box(bone,-width*.36,hip+.5,front+1.3,.8,.8,.3);
    box(skin,0,shoulder+2,1,5,5,5);
    if(scout||hunter){
      // Capuchon et cape à pans décalés
      box(cloth,0,shoulder,-2,width+1.7,5,depth+1);
      box(cloth,0,shoulder-height*.47,-front-1,width,height,2,0,.12);
      pair(cloth,width*.28,hip-2,-front-1.7,width*.38,5,1.6);
      box(trim,0,shoulder,0,width+2,2.4,depth+3);
      box(trim,2.5,shoulder-3,front+1,2.4,6,1,-.28);
      box(bone,-2,shoulder,front+1.7,2.2,2.2,.65,.785);
    }
    if(chief||warrior){
      box(skin,0,shoulder-2,0,width,height*.57,depth+1);
      box(leather,0,shoulder-3,front+.75,3,height*.82,1,-.63);
      box(trim,0,shoulder,0,width+1.5,3,depth+2);
      for(let j=-2;j<=2;j++){
        const h=5-Math.abs(j);
        box(bone,j*1.9,shoulder-h*.5,front+1.5,1.35,h,1.1,j*.14);
      }
    }
    if(mutant){
      box(skin,-4,shoulder+1,-1,9,10,10,.23);
      for(let i=0;i<3;i++){
        box(0xb8cc51,-6+i*2.7,shoulder+5,-1,1.8,6-i,2,.42);
        box(bone,-1,shoulder-2-i*2.25,front+.25,9-i,1,1.3,-.18);
      }
      box(trim,-5,shoulder+2,4,3.2,2.7,1);
    }
    // Tête, regard encastré et masque
    const size=chief?12:scout?8:9, f=size*.5, headY=shoulder+(crouch?3.7:6.4);
    part('head',mutant?2.7:0,headY,crouch?4:1.6);
    box(scout?cloth:skin,0,0,0,size,size,size);
    box(mask,0,.2,f,size-.4,size-.6,1.3);
    pair(ink,size*.245,.6,f+.65,size*.39,2.9,.75,.16);
    pair(def.eyeColor,size*.245,.65,f+1.1,size*.215,1.1,.45,.16);
    if(scout){
      box(cloth,0,4,0,10,3.5,10);
      pair(cloth,4.25,.2,-.25,2.2,8,9.5);
      box(0x162b39,0,-2.45,4.8,8.6,3.3,2);
      for(let i=-1;i<=1;i++)box(trim,i*1.6,-2.4,5.85,.65,1.75,.4);
    }else if(hunter){
      box(cloth,0,4,0,10,2.6,10);
      pair(cloth,4.3,-.5,-1,2,10,8);
      box(bone,0,-2,5.3,3.6,6,2.4);
      pair(ink,.85,-3.3,6.6,.65,2,.4);
      pair(0x9f462e,3,-2.35,5.3,.8,2.7,.55);
      pair(bone,5.2,6.3,1.6,1.6,8,1.9,-.47);
      pair(bone,7,10.5,1.6,1.45,4,1.6);
      pair(bone,4.8,9,1.6,1.25,4,1.45,.28);
    }else if(chief){
      box(ink,0,5.6,0,13,4,12.5);
      box(trim,0,4.1,0,13.5,2.2,13);
      box(gold,0,4.1,6.7,3,3,.8,.785);
      pair(bone,7.3,6,0,5.5,3.5,4,.4);
      pair(cream,10,9,0,2.6,7,3,-.24);
      box(ink,0,-3.4,6.6,10,4.4,2);
      for(let j=-2;j<=2;j++)box(bone,j*1.85,-3.5,7.6,1.15,2.8,.6);
      pair(cream,5.25,-2.8,7.5,1.7,6,1.8,-.25);
    }else if(warrior){
      box(ink,0,4,0,10,2.6,10);
      for(let i=0;i<4;i++)box(i%2?0xf05727:0xff9a34,0,6.5-i*.45,3-i*2.6,3,6-i*.35,2.8,0,-.28);
      box(gold,0,3.5,5,8.8,1.6,1);
      box(bone,0,0,5.5,1.25,7,.7);
      pair(cream,2.8,-2,5.35,2.5,.9,.6,.35);
      pair(gold,5,-2,1,1.3,3,1.7);
    }else{
      box(0x455b52,-1,4,0,8,3,9.4,.15);
      box(ink,0,-2.65,5,7,2.7,1.5,-.2);
      for(let j=-1;j<=1;j++)box(bone,j*1.8,-2.6-j*.35,5.8,1,1.6,.6);
      box(trim,3.2,3.3,5.2,1.6,2.1,.5);
    }
    for(const k of sides){
      const size=chief?5.8:arm;
      part('leg',k*width*.255,hip,0);
      box(cloth,0,-hip*.27,0,size,hip*.69,size);
      box(skin,0,-hip*.65,.1,size-.6,hip*.48,size-.5);
      box(leather,0,2-hip,.1,size+.25,4,size+.3);
      box(hoof,0,1.1-hip,1,size+.5,2.2,size+2.6);
      box(trim,0,hip*-.5,0,size+.45,1.4,size+.5);
      box(bone,0,hip*-.5,size*.55,size*.65,2.2,1);
    }
    for(const k of sides){
      const heavy=mutant&&k===-1, r=heavy?7:arm, len=heavy?21:length;
      part('arm',k*(width+r)*.5,shoulder,0);
      box(skin,0,-len*.39,0,r,len*.95,r);
      box(heavy?skin:cloth,0,0,0,r+1.6,5,r+1.8);
      box(trim,0,-2,0,r+1.9,1.5,r+2);
      box(leather,0,-len*.69,0,r+.75,4,r+.75);
      box(bone,0,-len*.76,0,r+.85,1,r+.85);
      box(skin,0,-len*.9,1,r+1,r+1,r+1);
      if(chief||heavy){
        for(let j=-1;j<=1;j++)box(heavy?trim:bone,k*1.6,3,j*2.6,1.65,5,1.65,-k*.43);
      }
      if(heavy){
        for(let j=-1;j<=1;j++)box(bone,j*2.5,-len-2,2,1.4,5,1.8,0,-.17);
      }
      // Arme solidaire du bras. Manche incliné vers l'avant (+Z).
      if(k===1){
        const hand=-len*.9, reach=scout?13:hunter?10:8;
        box(leather,0,hand+reach*.22,2+reach*.42,1.7,reach*1.77,1.7,0,1.08);
        box(gold,0,hand+reach*.39,2+reach*.73,2,2.5,2,0,1.08);
        const y=hand+reach*.54,z=2+reach;
        if(scout){
          box(steel,0,y,z,1.4,6,2.5,0,1.08);
          box(cream,0,y+1.8,z+3.3,1,3,1.3,0,1.08);
        }else if(chief){
          box(hoof,0,y,z,6,9,6,0,1.08);
          box(steel,0,y,z,6.6,3.8,6.6,0,1.08);
          pair(bone,3.8,y,z,3,1.7,1.8);
          box(bone,0,y+3,z-1.6,1.7,3,1.7,0,-.5);
        }else{
          box(steel,1,y,z,5,3.2,3.3,0,1.08);
          box(0xb8c9cd,3.5,y,z,2.5,4.2,4.8,0,1.08);
          box(0xe4ebe2,4.9,y,z,1,4.2,6,0,1.08);
        }
      }
    }
    if(mutant){
      part('arm',-5,shoulder,-4);
      box(skin,-3,-3,-2,3,10,3,-.67,.43);
      box(skin,-6,-6,-4,4,4,4);
      pair(bone,1,-1,-1,1,3,1);
    }
  }
  for(const p of parts){
    const g=p.geometry=new THREE.BufferGeometry();
    g.shared=true;
    g.setAttribute('position',new THREE.Float32BufferAttribute(p.pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(p.uv,2));
    g.setAttribute('brightness',new THREE.Float32BufferAttribute(p.br,1));
    delete p.pos;delete p.uv;delete p.br;
  }
  ctx.putImageData(pixels,0,0);
  return {parts,top,texture:new THREE.CanvasTexture(atlas,'creature',pixels.data)};
}

function buildAnimalMesh(type){
  const model=creatureModels[type]||(creatureModels[type]=makeCreatureModel(type));
  const group=new THREE.Group(), rig=group.userData;
  rig.legs=[];rig.arms=[];rig.segments=[];rig.wings=[];
  rig.offset=0;rig.stride=0;rig.motion=0;rig.nod=0;
  for(const p of model.parts){
    const mesh=new THREE.Mesh(p.geometry,new THREE.MeshBasicMaterial({map:model.texture}));
    mesh.position.set(p.x,p.y,p.z);
    group.add(mesh);
    if(p.name==='collar'){rig.collarMesh=mesh;mesh.visible=false;}
    else if(rig[p.name+'s'])rig[p.name+'s'].push(mesh);
    else rig[p.name]=mesh;
  }
  const cv=document.createElement('canvas');cv.width=64;cv.height=8;
  rig.hbCanvas=cv;rig.hbTex=new THREE.CanvasTexture(cv);
  const bar=rig.hbMesh=new THREE.Mesh(new THREE.PlaneGeometry(1,.12),
    new THREE.MeshBasicMaterial({map:rig.hbTex,transparent:true}));
  bar.position.y=model.top+.19;
  group.add(bar);
  return group;
}

function animateCreature(a,dt){
  const rig=a.mesh.userData, type=a.type;
  const speed=Math.hypot(a.vel.x,a.vel.z), blend=Math.min(1,dt*10);
  rig.motion+=(Math.min(1,speed*.9)-rig.motion)*blend;
  rig.stride+=dt*(4+speed*1.7)*(type==='rabbit'?1.5:1);
  rig.nod+=((a.aiState==='eat'||a.aiState==='sleep'?1:0)-rig.nod)*blend;
  const t=legPhase*.36+rig.offset, step=Math.sin(rig.stride)*rig.motion;
  const strike=Math.max(0,a.swingTimer||0)/.18;
  // Le moteur utilise une rotation Y inverse de celle du déplacement.
  const facing=a.aiState==='wander'&&speed>.05?Math.atan2(a.vel.x,a.vel.z):a.yaw;
  a.mesh.rotation.y=-facing;
  for(let i=0;i<rig.legs.length;i++){
    const sign=type==='rabbit'?(i<2?1:-1):(i===0||i===3?1:-1);
    rig.legs[i].rotation.x=step*sign*(type==='brute'? .27:.42);
  }
  for(let i=0;i<rig.arms.length;i++)
    rig.arms[i].rotation.x=i===1?step*.32-.21-strike*1.05:-step*.38-.08;
  for(let i=0;i<rig.wings.length;i++)
    rig.wings[i].rotation.z=(i?1:-1)*(.08+Math.abs(step)*.36);
  if(rig.tail){
    const wag=Math.sin(t*2.4);
    rig.tail.rotation.y=wag*(a.tamed? .56:.19);
    rig.tail.rotation.z=wag*.16;
  }
  const head=rig.head;
  head.rotation.x=.034*Math.sin(t)+.062*Math.abs(step)+rig.nod*(.57+.09*Math.sin(t*4));
  head.rotation.y=(a.aiState==='attack'?0:.115)*Math.sin(t*.62);
  if(type==='rabbit')a.mesh.position.y=a.pos.y+Math.max(0,step)*.11;
  if(type==='snake'){
    for(let i=0;i<rig.segments.length;i++)
      rig.segments[i].position.x=Math.sin(t*2.4-i*.64)*(.025+rig.motion*.083);
    head.position.x=Math.sin(t*2.4+.9)*.035;
  }
  if(!rig.arms.length)head.rotation.x-=.33*strike;
  rig.hbMesh.rotation.y=facing-Math.atan2(camera.position.x-a.pos.x,camera.position.z-a.pos.z);
}

function updateHealthBar(a){var def=MOB_DEF[a.type],hbCanvas=a.mesh.userData.hbCanvas;if(!hbCanvas)return;var ctx=hbCanvas.getContext('2d');ctx.clearRect(0,0,64,8);ctx.fillStyle='#333';ctx.fillRect(0,0,64,8);var frac=Math.max(0,a.hp/def.hp);ctx.fillStyle=frac>0.5?'#4f4':'#fa0';if(frac<0.25)ctx.fillStyle='#f44';ctx.fillRect(1,1,Math.round(62*frac),6);if(a.mesh.userData.hbTex)a.mesh.userData.hbTex._dirty=true;}
var animals=[];
var _playerShadowMesh=null;function _initPlayerShadow(){}
function spawnAnimal(type,wx,wy,wz){var def=MOB_DEF[type],mesh=buildAnimalMesh(type);mesh.position.set(wx,wy,wz);scene.add(mesh);var initYaw=Math.random()*Math.PI*2,a={type:type,mesh:mesh,pos:new THREE.Vector3(wx,wy,wz),vel:new THREE.Vector3(),hp:def.hp,maxHp:def.hp,onGround:false,tamed:false,yaw:initYaw,wanderTimer:0,wanderDir:new THREE.Vector3(Math.sin(initYaw),0,Math.cos(initYaw)),panicTimer:0,hitFlash:0,dead:false,dying:false,deathTimer:0,deathRot:0,deathRotTarget:0,loot:null,aiState:'wander',attackTimer:0,alertTimer:0,hunger:10+Math.random()*4,hungerTimer:0,eatTimer:0,sleepTimer:0,warnTimer:0,preyTarget:null,patrolRoute:null,patrolIdx:0,patrolWaitTimer:0,groupId:null};mesh.userData.offset=initYaw;mesh.rotation.y=-initYaw;animals.push(a);updateHealthBar(a);return a;}
var spawnedChunks=new Set();
function trySpawnAnimalsInChunk(cx,cz){
  if(animals.length>=PERF.maxAnimals)return;
  var key=ckey(cx,cz);
  if(spawnedChunks.has(key))return;
  var chunkCx=cx*CHUNK_SIZE+8,chunkCz=cz*CHUNK_SIZE+8,isl=getIsland(chunkCx,chunkCz);
  if(isl===0){spawnedChunks.add(key);return;}
  spawnedChunks.add(key);
  if(hash(cx*7.3,cz*4.9,SEED+321)>0.62)return;
  var types=isl===1
    ?['cow','cow','sheep','sheep','sheep','sheep','sheep','rabbit','rabbit','rabbit','deer','deer','chicken','chicken','boar','wolf']
    :['cow','sheep','sheep','sheep','rabbit','rabbit','chicken'];
  var n=1+Math.floor(hash(cx,cz,SEED+888)*2);
  if(!isMobile&&hash(cx,cz,SEED+889)>0.55)n++;
  for(var si=0;si<n;si++){
    if(animals.length>=PERF.maxAnimals)break;
    var type=types[Math.floor(hash(cx*3.1+si,cz*6.7,SEED+555)*types.length)];
    var lx=2+Math.floor(hash(cx,cz+si,SEED+111)*12),lz=2+Math.floor(hash(cx+si,cz,SEED+222)*12);
    var ax=cx*CHUNK_SIZE+lx,az=cz*CHUNK_SIZE+lz,ay=getH(Math.floor(ax),Math.floor(az));
    if(ay<SEA_LEVEL||ay>SEA_LEVEL+60||isLake(ax,az))continue;
    spawnAnimal(type,ax,ay+2,az);
  }
}
var _pebbles=[],_pebbleSpawned={};
var _hasPouch=false,_pouchAmmo=0,_hasQuiver=false,_quiverAmmo=0;
function pourLooseAmmo(){
  if(_hasPouch){
    for(var i=0;i<INV.length&&_pouchAmmo<PEBBLE_POUCH_MAX;i++){
      if(!INV[i]||INV[i].id!==ITEM_PEBBLE||!INV[i].qty)continue;
      var add=Math.min(PEBBLE_POUCH_MAX-_pouchAmmo,INV[i].qty);
      _pouchAmmo+=add;INV[i].qty-=add;if(INV[i].qty<=0)INV[i]={id:0,qty:0};
    }
  }
  if(_hasQuiver){
    for(var j=0;j<INV.length&&_quiverAmmo<QUIVER_MAX;j++){
      if(!INV[j]||INV[j].id!==ITEM_ARROW||!INV[j].qty)continue;
      var add2=Math.min(QUIVER_MAX-_quiverAmmo,INV[j].qty);
      _quiverAmmo+=add2;INV[j].qty-=add2;if(INV[j].qty<=0)INV[j]={id:0,qty:0};
    }
  }
}
function migrateBagsFromInv(){
  for(var i=0;i<INV.length;i++){
    var it=INV[i];if(!it)continue;
    if(it.id===ITEM_PEBBLE_POUCH){
      _hasPouch=true;_pouchAmmo=Math.min(PEBBLE_POUCH_MAX,_pouchAmmo+(it.ammo||0));
      INV[i]={id:0,qty:0,ammo:0};
    } else if(it.id===ITEM_QUIVER){
      _hasQuiver=true;_quiverAmmo=Math.min(QUIVER_MAX,_quiverAmmo+(it.ammo||0));
      INV[i]={id:0,qty:0,ammo:0};
    }
  }
  pourLooseAmmo();
  if(typeof updateAmmoHud==='function')updateAmmoHud();
}
function grantBag(kind){
  if(kind==='pouch'){
    if(_hasPouch)showPopup('Pochette déjà équipée',player.pos.clone().add(new THREE.Vector3(0,1.5,0)));
    else { _hasPouch=true; showPopup('Pochette équipée — stockage extra',player.pos.clone().add(new THREE.Vector3(0,1.5,0))); }
  } else {
    if(_hasQuiver)showPopup('Carquois déjà équipé',player.pos.clone().add(new THREE.Vector3(0,1.5,0)));
    else { _hasQuiver=true; showPopup('Carquois équipé — stockage extra',player.pos.clone().add(new THREE.Vector3(0,1.5,0))); }
  }
  pourLooseAmmo();
  if(typeof updateAmmoHud==='function')updateAmmoHud();
  if(typeof syncHotbar==='function')syncHotbar();
  if(typeof saveGame==='function')saveGame(false);
}
function hasPebbleAmmo(){
  if(_hasPouch&&_pouchAmmo>0)return true;
  for(var i=0;i<INV.length;i++)if(INV[i]&&INV[i].id===ITEM_PEBBLE&&INV[i].qty>0)return true;
  return false;
}
function hasArrowAmmo(){
  if(_hasQuiver&&_quiverAmmo>0)return true;
  for(var i=0;i<INV.length;i++)if(INV[i]&&INV[i].id===ITEM_ARROW&&INV[i].qty>0)return true;
  return false;
}
function consumePebbleAmmo(){
  if(_hasPouch&&_pouchAmmo>0){_pouchAmmo--;if(typeof updateAmmoHud==='function')updateAmmoHud();return true;}
  for(var i=0;i<INV.length;i++){
    if(INV[i]&&INV[i].id===ITEM_PEBBLE&&INV[i].qty>0){
      INV[i].qty--;if(INV[i].qty<=0)INV[i]={id:0,qty:0};
      return true;
    }
  }
  return false;
}
function consumeArrowAmmo(){
  if(_hasQuiver&&_quiverAmmo>0){_quiverAmmo--;if(typeof updateAmmoHud==='function')updateAmmoHud();return true;}
  for(var i=0;i<INV.length;i++){
    if(INV[i]&&INV[i].id===ITEM_ARROW&&INV[i].qty>0){
      INV[i].qty--;if(INV[i].qty<=0)INV[i]={id:0,qty:0};
      return true;
    }
  }
  return false;
}
// Total de munitions réellement utilisables (pochette/carquois + vrac
// + blocs Pierre/Gravier pour le lance-pierre, comme _consumeSlingAmmo).
function countSlingAmmo(){
  var n=_hasPouch?_pouchAmmo:0;
  for(var i=0;i<INV.length;i++){
    var it=INV[i];if(!it||!it.qty)continue;
    if(it.id===ITEM_PEBBLE||it.id===B_STONE||it.id===B_GRAVEL)n+=it.qty;
  }
  return n;
}
function countArrowAmmo(){
  var n=_hasQuiver?_quiverAmmo:0;
  for(var i=0;i<INV.length;i++){
    var it=INV[i];if(it&&it.id===ITEM_ARROW&&it.qty)n+=it.qty;
  }
  return n;
}
function updateAmmoHud(){
  var p=document.getElementById('ammo-pouch'),q=document.getElementById('ammo-quiver');
  if(p){
    p.style.display=_hasPouch?'flex':'none';
    var b=p.querySelector('b');if(b)b.textContent=String(_pouchAmmo);
    var cv=p.querySelector('canvas');
    if(cv&&_hasPouch&&typeof paintItemToCanvas==='function')paintItemToCanvas(cv,ITEM_PEBBLE_POUCH,32);
    p.style.opacity=_pouchAmmo>0?'1':'0.45';
  }
  if(q){
    q.style.display=_hasQuiver?'flex':'none';
    var b2=q.querySelector('b');if(b2)b2.textContent=String(_quiverAmmo);
    var cv2=q.querySelector('canvas');
    if(cv2&&_hasQuiver&&typeof paintItemToCanvas==='function')paintItemToCanvas(cv2,ITEM_QUIVER,32);
    q.style.opacity=_quiverAmmo>0?'1':'0.45';
  }
  // Compteur sur le bouton tirer : visible arme de tir en main,
  // total utilisable, rouge à 0.
  var badge=document.getElementById('ammo-count');
  if(badge){
    var held=(typeof INV!=='undefined'&&typeof selectedSlot!=='undefined'&&INV[selectedSlot])?INV[selectedSlot].id:0;
    var total=null;
    if(held===ITEM_SLING||held===ITEM_PEBBLE)total=countSlingAmmo();
    else if(held===ITEM_BOW)total=countArrowAmmo();
    if(total===null){badge.hidden=true;}
    else{
      badge.hidden=false;
      badge.textContent=String(total);
      badge.classList.toggle('empty',total<=0);
      badge.title=held===ITEM_BOW?'Flèches':'Cailloux / pierres';
    }
  }
}
// Retour clair quand on tente de tirer sans munition.
function ammoRefusedFeedback(){
  if(typeof updateAmmoHud==='function')updateAmmoHud();
  var badge=document.getElementById('ammo-count');
  if(badge){badge.classList.remove('refused');void badge.offsetWidth;badge.classList.add('refused');}
  if(typeof _ac!=='undefined'&&_ac&&typeof _sfxGain!=='undefined'&&_sfxGain){
    var og=_ac.createGain();og.gain.setValueAtTime(0.12,_ac.currentTime);
    og.gain.exponentialRampToValueAtTime(0.001,_ac.currentTime+0.16);og.connect(_sfxGain);
    var oo=_ac.createOscillator();oo.type='square';
    oo.frequency.setValueAtTime(160,_ac.currentTime);
    oo.frequency.exponentialRampToValueAtTime(90,_ac.currentTime+0.16);
    oo.connect(og);oo.start();oo.stop(_ac.currentTime+0.18);
  }
}
function makePebbleMesh(){
  var g=new THREE.Group();
  var a=SurfaceNoise.solid(0x8a8680,'stone');
  var b=SurfaceNoise.solid(0x6a6660,'stone');
  var c=SurfaceNoise.solid(0xa8a298,'stone');
  var m1=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.08,0.13),a);
  m1.position.set(0,0.04,0);
  var m2=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.06,0.10),b);
  m2.position.set(0.07,0.03,0.04);
  var m3=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.05,0.07),c);
  m3.position.set(-0.05,0.025,-0.03);
  g.add(m1);g.add(m2);g.add(m3);
  return g;
}
function pebbleGroundY(x,z,fallback){
  var wx=Math.floor(x),wz=Math.floor(z);
  var start=70;
  if(typeof getH==='function')start=getH(wx,wz)+6;
  if(typeof CHUNK_HEIGHT==='number'&&start>CHUNK_HEIGHT-1)start=CHUNK_HEIGHT-1;
  for(var y=start;y>=0;y--){
    var b=getBlock(wx,y,wz);
    if(!b||b===B_AIR||b===B_WATER||b===B_LEAF)continue;
    if(b===B_BERRY_BUSH||b===B_BERRY_EMPTY||b===B_HERB_BLOCK||b===B_NETTLES||b===B_MUSHROOM_BLOCK||b===B_SAPLING)return y;
    return y;
  }
  if(typeof getH==='function')return getH(wx,wz);
  return Math.floor(fallback||0);
}
function spawnPebblesInChunk(cx,cz){
  var key=ckey(cx,cz);
  if(_pebbleSpawned[key])return;
  _pebbleSpawned[key]=1;
  var ox=cx*CHUNK_SIZE,oz=cz*CHUNK_SIZE;
  if(getIsland(ox+8,oz+8)===0)return;
  var data=chunks.get(key);if(!data)return;
  var CS=CHUNK_SIZE,CH=CHUNK_HEIGHT;
  for(var lx=0;lx<CS;lx++)for(var lz=0;lz<CS;lz++){
    if(hash(ox+lx,oz+lz,SEED+6008)<=0.987)continue;
    var sy=-1,ground=0;
    for(var y=CH-1;y>=0;y--){
      var b=data[lx+CS*(y+CH*lz)];
      if(!b||b===B_AIR||b===B_LEAF)continue;
      if(b===B_WATER)break;
      if(b===B_BERRY_BUSH||b===B_BERRY_EMPTY||b===B_HERB_BLOCK||b===B_NETTLES||b===B_MUSHROOM_BLOCK||b===B_SAPLING)continue;
      ground=b;sy=y;break;
    }
    if(sy<1)continue;
    if(ground!==B_GRASS&&ground!==B_DIRT&&ground!==B_SAND&&ground!==B_GRAVEL)continue;
    var wx=ox+lx+0.35+hash(ox+lx,oz+lz,SEED+4121)*0.3;
    var wz=oz+lz+0.35+hash(oz+lz,ox+lx,SEED+4122)*0.3;
    var py=sy+1;
    var g=makePebbleMesh();
    g.position.set(wx,py,wz);
    g.rotation.y=hash(ox+lx,oz+lz,SEED+4113)*6.28;
    scene.add(g);
    _pebbles.push({mesh:g,x:wx,y:py,z:wz});
  }
}
function pickupPebble(pb){
  if(!pb)return;
  var i=_pebbles.indexOf(pb);
  if(i<0)return;
  var r=giveItem(ITEM_PEBBLE,1);
  if(r===false||(typeof r==='number'&&r>=1))return;
  try{scene.remove(pb.mesh);}catch(e){}
  _pebbles.splice(i,1);
  var btn=document.getElementById('pebble-float-btn');
  if(btn){btn.style.display='none';btn._pebble=null;}
}
function harvestBerryBush(x,y,z){
  if(getBlock(x,y,z)!==B_BERRY_BUSH)return false;
  setBlock(x,y,z,B_BERRY_EMPTY);
  var n=1+(Math.random()<0.5?1:0);
  var bid=(Math.random()<0.22)?ITEM_BERRY_TOXIC:ITEM_BERRY;
  giveOrDrop(bid,bid===ITEM_BERRY?n:1,x+0.5,y+0.4,z+0.5);
  showPopup('Baies cueillies',new THREE.Vector3(x+0.5,y+1.2,z+0.5));
  _regrowQueue.push({type:'berryRipe',wx:x,wy:y,wz:z,timer:80+Math.random()*100});
  return true;
}
function pickupMushroomAt(x,y,z){
  if(getBlock(x,y,z)!==B_MUSHROOM_BLOCK)return false;
  setBlock(x,y,z,B_AIR);
  var mid=(Math.random()<0.35)?ITEM_MUSHROOM_TOXIC:ITEM_MUSHROOM;
  giveOrDrop(mid,1,x+0.5,y+0.2,z+0.5);
  return true;
}
function updatePebbles(){
  var btn=document.getElementById('pebble-float-btn');
  var px=player.pos.x,pz=player.pos.z,py=player.pos.y;
  var best=null,bestD=2.4*2.4,kind='pebble';
  for(var i=_pebbles.length-1;i>=0;i--){
    var pb=_pebbles[i];
    if(pb.mesh)pb.mesh.position.y=pb.y;
    var dx=pb.x-px,dz=pb.z-pz;
    var d2=dx*dx+dz*dz;
    if(d2<bestD){bestD=d2;best=pb;kind='pebble';}
  }
  for(var si=0;si<_spentAmmo.length;si++){
    var am=_spentAmmo[si];
    var dx=am.x-px,dz=am.z-pz,dy=am.y-py;
    var d2=dx*dx+dz*dz+dy*dy;
    if(d2<bestD){bestD=d2;best=am;kind='ammo';}
  }
  var ipx=Math.floor(px),ipy=Math.floor(py),ipz=Math.floor(pz);
  for(var dx=-2;dx<=2;dx++)for(var dz=-2;dz<=2;dz++)for(var dy=-1;dy<=2;dy++){
    var mx=ipx+dx,my=ipy+dy,mz=ipz+dz;
    var gb=getBlock(mx,my,mz);
    if(gb!==B_MUSHROOM_BLOCK&&gb!==B_BERRY_BUSH)continue;
    var d2=(mx+0.5-px)*(mx+0.5-px)+(mz+0.5-pz)*(mz+0.5-pz)+(my-py)*(my-py);
    if(d2<bestD){bestD=d2;best={x:mx,y:my,z:mz};kind=gb===B_BERRY_BUSH?'berry':'mush';}
  }
  if(!btn)return;
  var blocked=invOpen||lootModalOpen||(document.getElementById('chest-modal')&&document.getElementById('chest-modal').classList.contains('open'));
  if(!best||blocked){btn.style.display='none';btn._pebble=null;btn._mush=null;return;}
  btn._kind=kind;
  btn._pebble=kind==='pebble'?best:null;
  btn._mush=kind==='mush'?best:null;
  btn._ammo=kind==='ammo'?best:null;
  btn._berry=kind==='berry'?best:null;
  const symbol=kind==='ammo'?(best.id===ITEM_ARROW?'arrow':'stone'):kind==='pebble'?'stone':kind;
  if(btn.dataset.symbol!==symbol){
    const label=kind==='berry'?'Cueillir':'Ramasser';
    fieldIcon(btn,symbol,label);
    btn.querySelector('span').textContent=label;
  }
  btn.style.display='block';
}
function spawnInitialAnimals(){var pcx=Math.floor(player.pos.x/CHUNK_SIZE),pcz=Math.floor(player.pos.z/CHUNK_SIZE);for(var ddx=-RENDER_DIST;ddx<=RENDER_DIST;ddx++)for(var ddz=-RENDER_DIST;ddz<=RENDER_DIST;ddz++)trySpawnAnimalsInChunk(pcx+ddx,pcz+ddz);if(typeof spawnPebblesInChunk==='function')spawnPebblesInChunk(pcx+ddx,pcz+ddz);}

// ════════════════════════════════════════════════════════
//  SYSTÈME ÉCOLOGIQUE
// ════════════════════════════════════════════════════════
var _ecoWoodCut=0;     // arbres coupés (sans replanter)
var _ecoFishTaken=0;   // poissons pêchés
var _ecoIdleTime=0;    // temps sans actions destructrices (secondes)
var _ecoMsg='';        // message affiché
var _ecoMsgTimer=0;

// File d'attente repousse : {type, wx, wz, timer}
var _regrowQueue=[];
var _regrowTimer=0;

function scheduleTreeRegrowth(wx,wz){
  // Timer 10-30 minutes de jeu (600-1800s)
  _regrowQueue.push({type:'tree',wx:wx,wz:wz,timer:600+Math.random()*1200});
}
function schedulePlantRegrowth(wx,wy,wz,blockType){
  var timers={};
  timers[B_BERRY_BUSH]=120+Math.random()*60;    // baies : 2-3 min
  timers[B_MUSHROOM_BLOCK]=200+Math.random()*100; // champignons : 3-5 min
  timers[B_HERB_BLOCK]=400+Math.random()*200;   // herbes : 6-10 min
  timers[B_NETTLES]=80+Math.random()*40;        // orties : 1-2 min
  var t=timers[blockType]||180;
  _regrowQueue.push({type:'plant',wx:wx,wy:wy,wz:wz,block:blockType,timer:t});
}

function growTreeAt(nx,nz){
  var nh=getH(nx,nz);
  if(nh<SEA_LEVEL||nh>SEA_LEVEL+60||isLake(nx,nz))return;
  const tree=treePlan(nx,nz,nh,getBiome(nx,nz)),size=CHUNK_SIZE;
  const changed=new Map();
  function write(x,y,z,id){
    const cx=Math.floor(x/size),cz=Math.floor(z/size),key=ckey(cx,cz);
    const data=chunks.get(key);
    if(!data||y<0||y>=CHUNK_HEIGHT)return;
    const at=x-cx*size+size*(y+CHUNK_HEIGHT*(z-cz*size));
    if(data[at]!==B_AIR&&!(id===B_WOOD&&data[at]===B_LEAF))return;
    data[at]=id;
    markTree(data,at,tree.kind);
    changed.set(key,[cx,cz]);
  }
  for(let y=nh;y<tree.top;y++){
    const block=getBlock(nx,y,nz);
    if(block!==B_AIR&&block!==B_LEAF)return;
  }
  for(let y=nh;y<tree.top;y++)write(nx,y,nz,B_WOOD);
  treeCrown(tree,(x,y,z)=>write(x,y,z,B_LEAF));
  for(const [cx,cz] of changed.values())rebuildC(cx,cz,true);
}

// Sapling planté → pousse en arbre après 5 min
function scheduleSaplingGrowth(wx,wy,wz){
  _regrowQueue.push({type:'sapling',wx:wx,wy:wy,wz:wz,timer:300+Math.random()*120});
}

function updateRegrowth(dt){
  _regrowTimer+=dt;

  // Traiter la file de repousse
  for(var i=_regrowQueue.length-1;i>=0;i--){
    _regrowQueue[i].timer-=dt;
    if(_regrowQueue[i].timer>0)continue;
    var rw=_regrowQueue[i];_regrowQueue.splice(i,1);

    if(rw.type==='tree'){
      // Repousse d'arbre : dans le biome forêt/plaine autour du point coupé
      var ang=Math.random()*Math.PI*2,dist=20+Math.random()*60;
      var nx=Math.floor(rw.wx+Math.cos(ang)*dist),nz=Math.floor(rw.wz+Math.sin(ang)*dist);
      var biome=getBiome(nx,nz);
      if(biome==='forest'||biome==='plain'){
        // Remplacer la souche si elle est encore là
        if(getBlock(rw.wx,getH(rw.wx,rw.wz),rw.wz)===B_STUMP){
          setBlock(rw.wx,getH(rw.wx,rw.wz),rw.wz,B_AIR);
        }
        growTreeAt(nx,nz);
        _ecoWoodCut=Math.max(0,_ecoWoodCut-1);
      }
    } else if(rw.type==='plant'){
      // Repousse d'une plante sauvage
      if(getBlock(rw.wx,rw.wy,rw.wz)===B_AIR){
        setBlock(rw.wx,rw.wy,rw.wz,rw.block);
        rebuildC(Math.floor(rw.wx/CHUNK_SIZE),Math.floor(rw.wz/CHUNK_SIZE));
      }
    } else if(rw.type==='berryRipe'){
      if(getBlock(rw.wx,rw.wy,rw.wz)===B_BERRY_EMPTY){
        setBlock(rw.wx,rw.wy,rw.wz,B_BERRY_BUSH);
      }
    } else if(rw.type==='sapling'){
      // Pousse d'arbre plantée par le joueur
      if(getBlock(rw.wx,rw.wy,rw.wz)===B_SAPLING){
        setBlock(rw.wx,rw.wy,rw.wz,B_AIR);
        growTreeAt(rw.wx,rw.wz);
        showPopup('🌳 Arbre poussé!',new THREE.Vector3(rw.wx+0.5,rw.wy+2,rw.wz+0.5));
      }
    }
  }

  // ── Temps d'inactivité : nature reprend ses droits ───────
  // Si le joueur n'a pas coupé depuis longtemps → régénération accélérée
  var playerActive=(_sprintDrainTimer>0||breaking.progress>0);
  if(!playerActive){_ecoIdleTime+=dt;}else{_ecoIdleTime=0;}

  // Après 3 min d'inactivité → une plante aléatoire repousse spontanément
  if(_ecoIdleTime>180){
    _ecoIdleTime=0;
    var px0=Math.floor(player.pos.x),pz0=Math.floor(player.pos.z);
    var ox=px0+Math.floor((Math.random()-0.5)*60),oz=pz0+Math.floor((Math.random()-0.5)*60);
    var nh=getH(ox,oz),biome=getBiome(ox,oz);
    if(nh>SEA_LEVEL&&!isLake(ox,oz)){
      var naturePlants=[B_BERRY_BUSH,B_MUSHROOM_BLOCK,B_HERB_BLOCK];
      var pick=naturePlants[Math.floor(Math.random()*naturePlants.length)];
      if(getBlock(ox,nh,oz)===B_AIR){
        setBlock(ox,nh,oz,pick);
        rebuildC(Math.floor(ox/CHUNK_SIZE),Math.floor(oz/CHUNK_SIZE));
      }
    }
  }

  // ── Densité forestière et animaux ────────────────────────
  if(_regrowTimer<90)return;_regrowTimer=0;
  var cowCount=0,sheepCount=0,rabbitCount=0,deerCount=0;
  for(var ai=0;ai<animals.length;ai++){
    var at=animals[ai].type;
    if(at==='cow')cowCount++;else if(at==='sheep')sheepCount++;
    else if(at==='rabbit')rabbitCount++;else if(at==='deer')deerCount++;
  }
  // Moins d'animaux si forêt dégradée (beaucoup d'arbres coupés)
  var forestPenalty=Math.min(1,_ecoWoodCut/10);
  var targetCow=Math.max(2,Math.round(5*(1-forestPenalty*0.5)));
  var targetSheep=Math.max(2,Math.round(5*(1-forestPenalty*0.5)));
  var targetRabbit=Math.max(2,Math.round(4*(1-forestPenalty*0.7)));
  var targetDeer=Math.max(1,Math.round(3*(1-forestPenalty)));

  // HUD écologique : avertissement si dégradation
  if(_ecoWoodCut>=5&&_ecoMsgTimer<=0){
    var msgs=['🌲 La forêt se raréfie...','🦌 Les animaux fuient la zone dégradée.','🌱 Replante des arbres pour restaurer l\'écosystème.'];
    showPopup(msgs[Math.floor(Math.random()*msgs.length)],player.pos.clone().add(new THREE.Vector3(0,2.5,0)));
    _ecoMsgTimer=120;
  }
  if(_ecoMsgTimer>0)_ecoMsgTimer-=90;

  function trySpawnPassive(type,target,current){
    if(current>=target)return;
    for(var tries=0;tries<20;tries++){
      var ra=Math.random()*Math.PI*2,rd=80+Math.random()*400;
      var rx=Math.floor(Math.cos(ra)*rd+player.pos.x),rz=Math.floor(Math.sin(ra)*rd+player.pos.z);
      var rb=getBiome(rx,rz),rh=getH(rx,rz);
      if((rb==='plain'||rb==='forest')&&rh>SEA_LEVEL&&!isLake(rx,rz)){spawnAnimal(type,rx,rh+2,rz);return;}
    }
  }
  trySpawnPassive('cow',targetCow,cowCount);
  trySpawnPassive('sheep',targetSheep,sheepCount);
  trySpawnPassive('rabbit',targetRabbit,rabbitCount);
  trySpawnPassive('deer',targetDeer,deerCount);
}

var legPhase=0;
// ═══════════════════════════════════════════════════════════
//  IA ANIMAUX — 4 états : wander / eat / flee / attack
// ═══════════════════════════════════════════════════════════
function updateAnimals(dt){
  legPhase+=dt*6;
  var ppos=player.pos;
  var wx_mods=getWeatherMods();
  var isNight=(phase==='night'||phase==='dusk');
  var isRaining=wx_mods.rain;
  var isColdW=wx_mods.cold;

  for(var i=animals.length-1;i>=0;i--){
    var a=animals[i];
    var adx=a.pos.x-ppos.x,adz=a.pos.z-ppos.z;
    if(isMobile && !a.dying && (adx*adx+adz*adz)>PERF.animalDist2){
      if(a.mesh)a.mesh.visible=false;
      continue;
    }
    if(a.mesh)a.mesh.visible=true;

    // ── Mort / disparition ──────────────────────────────────
    if(a.dying){
      if(a.deathRot<a.deathRotTarget){a.deathRot=Math.min(a.deathRotTarget,a.deathRot+dt*3);a.mesh.rotation.z=a.deathRot;a.mesh.position.y=a.pos.y-Math.sin(a.deathRot)*0.3;}
      a.deathTimer-=dt;
      if(a.deathTimer<=0){if(activeLoot===a){closeLootModal();activeLoot=null;}scene.remove(a.mesh);animals.splice(i,1);continue;}
      if(lootModalOpen&&activeLoot===a)document.getElementById('loot-timer-txt').textContent=Math.ceil(a.deathTimer);
      continue;
    }
    if(a.dead){scene.remove(a.mesh);animals.splice(i,1);continue;}

    // ── Flash rouge si blessé ───────────────────────────────
    if(a.hitFlash>0)a.hitFlash-=dt;
    if(a.swingTimer>0)a.swingTimer=Math.max(0,a.swingTimer-dt);
    var def=MOB_DEF[a.type];
    var dx=ppos.x-a.pos.x,dz=ppos.z-a.pos.z,dist=Math.sqrt(dx*dx+dz*dz);

    // ── Distances effectives (nuit = plus dangereux) ────────
    var nightMult=isNight?1.8:1.0;
    var det=detectPlayer(a,dist,dx,dz);
    a.see=det.see;
    var effectiveAggro=det.range||0.01;
    if(a.see===0&&(a.aiState==='observe'||a.aiState==='alert')&&dist>1.8)a.aiState='wander';
    if(a.see===0&&a.aiState==='attack'&&dist>2.4)a.aiState='wander';

    // Météo : pluie → passifs cherchent couvert (bougent moins)
    var weatherSpeedMult=1.0;
    if(isRaining&&!def.hostile)weatherSpeedMult=0.45;
    if(isColdW&&!def.hostile)weatherSpeedMult*=0.6;

    // ── Timers généraux ─────────────────────────────────────
    if(!a.attackTimer)a.attackTimer=0;
    if(!a.alertTimer)a.alertTimer=0;
    if(!a.hungerTimer)a.hungerTimer=0;
    if(!a.eatTimer)a.eatTimer=0;
    if(!a.warnTimer)a.warnTimer=0;
    if(!a.sleepTimer)a.sleepTimer=0;
    if(!a.preyTarget)a.preyTarget=null;
    if(!a.hunger)a.hunger=8;

    a.attackTimer=Math.max(0,a.attackTimer-dt);
    a.warnTimer=Math.max(0,a.warnTimer-dt);

    // ── Faim des animaux ─────────────────────────────────────
    a.hungerTimer+=dt;
    if(a.hungerTimer>=30){a.hungerTimer=0;a.hunger=Math.max(0,a.hunger-1);}

    // Manger (broutage) : régénère la faim
    if(a.aiState==='eat'){
      a.eatTimer-=dt;
      a.vel.x*=0.2;a.vel.z*=0.2; // quasi immobile
      if(a.eatTimer<=0){
        a.hunger=Math.min(14,a.hunger+4);
        a.aiState='wander';a.wanderTimer=0;
      }
    }

    // ── Direction de déplacement (wander) ────────────────────
    a.wanderTimer-=dt;
    if(a.wanderTimer<=0&&a.aiState==='wander'){
      a.wanderTimer=2+Math.random()*4;
      var wa=Math.random()*Math.PI*2;
      a.wanderDir.set(Math.sin(wa),0,Math.cos(wa));
      if(!def.hostile&&!a.tamed)a.yaw=wa;

      // Chance de brouter si pas hostile et affamé
      if(!def.hostile&&!a.tamed&&a.hunger<6&&Math.random()<0.35){
        a.aiState='eat';a.eatTimer=2.5+Math.random()*2;
      }
      // Nuit : passifs dorment
      if(isNight&&!def.hostile&&!a.tamed&&Math.random()<0.25){
        a.aiState='sleep';a.sleepTimer=20+Math.random()*30;
      }
    }

    // ── SOMMEIL (nuit) ────────────────────────────────────────
    if(a.aiState==='sleep'){
      a.sleepTimer-=dt;
      a.vel.x*=0.1;a.vel.z*=0.1;
      // Se réveille si joueur trop proche ou aube
      if(a.sleepTimer<=0||(!isNight)||dist<6){
        a.aiState='wander';a.wanderTimer=0;
        if(!def.hostile&&!a.tamed&&a.see>=1)a.aiState='flee';
      }
    }

    // ════════════════════════════════════════════════════════
    //  COMPORTEMENTS PAR TYPE
    // ════════════════════════════════════════════════════════

    if(def.hostile){
      // ══════════════════════════════════════════════════════
      //  IA CANNIBALE — 5 états : wander/observe/alert/attack/flee
      // ══════════════════════════════════════════════════════

      // Initialisation des nouveaux états
      if(!a.observeTimer)a.observeTimer=0;
      if(!a.canAttack)a.canAttack=false;

      // Conditions pour décider d'attaquer
      // Attaque si : joueur faible (HP<35% ou stamina<25%) OU assez nombreux
      var playerWeak=(player.hp/player.maxHp<0.35)||(player.stamina/player.maxStamina<0.25);
      var nearbyAllies=0;
      for(var ni=0;ni<animals.length;ni++){
        if(animals[ni]===a||!MOB_DEF[animals[ni].type]||!MOB_DEF[animals[ni].type].hostile)continue;
        var nd=Math.sqrt(Math.pow(animals[ni].pos.x-a.pos.x,2)+Math.pow(animals[ni].pos.z-a.pos.z,2));
        if(nd<14)nearbyAllies++;
      }
      var groupStrong=(nearbyAllies>=2); // attaque si 2+ alliés proches
      a.canAttack=playerWeak||groupStrong||def.unstoppable||(a.type==='chasseur');
      if(typeof isSafeCave==='function'&&isSafeCave(Math.floor(player.pos.x),Math.floor(player.pos.z))){
        a.canAttack=false;if(a.aiState==='attack'||a.aiState==='alert')a.aiState='wander';
      }

      // ── WANDER / PATROL ──────────────────────────────────
      if(a.aiState==='wander'||a.aiState==='patrol'){
        // Rôdeurs : fuient la lumière
        if(def.lightShy&&getPlayerLightLevel()&&dist<effectiveAggro*1.5){
          var fleeAng=Math.atan2(-dx,-dz);
          a.vel.x=Math.sin(fleeAng)*def.speed*0.8;
          a.vel.z=Math.cos(fleeAng)*def.speed*0.8;
          a.yaw=fleeAng;
        } else if(dist<effectiveAggro){
          // Entre en mode OBSERVE (s'arrête, regarde à distance)
          a.aiState='observe';
          a.observeTimer=2.5+Math.random()*3.0;
        } else if(a.patrolRoute&&a.patrolRoute.length>=2){
          // ── SUIVI DE ROUTE DE PATROUILLE ──────────────────
          a.patrolWaitTimer-=dt;
          if(a.patrolWaitTimer>0){
            // Attente au waypoint : regarde autour (surveillance)
            a.vel.x*=0.1;a.vel.z*=0.1;
            a.yaw+=dt*0.8; // rotation lente sur place
          } else {
            var wp=a.patrolRoute[a.patrolIdx];
            var wdx=wp.x-a.pos.x,wdz=wp.z-a.pos.z;
            var wdist=Math.sqrt(wdx*wdx+wdz*wdz);
            if(wdist<1.5){
              // Waypoint atteint → passer au suivant
              a.patrolIdx=(a.patrolIdx+1)%a.patrolRoute.length;
              // Pause à ce waypoint (0-3s, variable selon type)
              a.patrolWaitTimer=(a.type==='rodeur')?Math.random()*2:Math.random()*1;
            } else {
              // Se déplacer vers le waypoint
              var wang=Math.atan2(wdx,wdz);
              var patrolSpeed=def.speed*(weatherSpeedMult||1)*0.55;
              a.vel.x=Math.sin(wang)*patrolSpeed;
              a.vel.z=Math.cos(wang)*patrolSpeed;
              a.yaw=wang;
            }
          }
        } else {
          a.vel.x=a.wanderDir.x*def.speed*0.4*weatherSpeedMult;
          a.vel.z=a.wanderDir.z*def.speed*0.4*weatherSpeedMult;
          a.yaw=Math.atan2(a.vel.x,a.vel.z)||a.yaw;
        }

      // ── OBSERVE : cannibale à distance, regarde, jauge le joueur ──
      } else if(a.aiState==='observe'){
        a.observeTimer-=dt;
        // Tourne face au joueur, s'approche lentement (rôde autour)
        var angO=Math.atan2(dx,dz);a.yaw=angO;
        // Cercle lent autour du joueur à distance safe
        var keepDist=effectiveAggro*0.75;
        if(dist>keepDist+2){
          // Se rapproche doucement
          a.vel.x=Math.sin(angO)*def.speed*0.25;
          a.vel.z=Math.cos(angO)*def.speed*0.25;
        } else if(dist<keepDist-2){
          // Recule si trop proche
          a.vel.x=-Math.sin(angO)*def.speed*0.2;
          a.vel.z=-Math.cos(angO)*def.speed*0.2;
        } else {
          // Rôde sur le côté (mouvement circulaire)
          var sideAng=angO+Math.PI*0.5;
          a.vel.x=Math.sin(sideAng)*def.speed*0.2;
          a.vel.z=Math.cos(sideAng)*def.speed*0.2;
        }
        // Fin d'observation : attaque ou fuit
        if(a.observeTimer<=0){
          if(a.canAttack){
            a.aiState='alert';a.alertTimer=0.5;
          } else {
            // Recule / fuit — le cannibale n'est pas sûr de lui
            a.aiState='flee_back';
            if(!a.fleeTimer)a.fleeTimer=0;
            a.fleeTimer=3+Math.random()*2;
          }
        }
        // Si joueur attaque → passe direct en alert
        if(a.hitFlash>0.1){a.aiState='alert';a.alertTimer=0.3;}
        // Si joueur s'éloigne → retour wander
        if(dist>effectiveAggro*1.8)a.aiState='wander';

      // ── ALERT : tension avant l'attaque ─────────────────
      } else if(a.aiState==='alert'){
        a.alertTimer-=dt;
        var angA=Math.atan2(dx,dz);a.yaw=angA;
        a.vel.x*=0.3;a.vel.z*=0.3;
        if(a.alertTimer<=0){
          if(a.canAttack){a.aiState='attack';}
          else{a.aiState='observe';a.observeTimer=2+Math.random()*2;}
        }
        if(dist>effectiveAggro*1.8)a.aiState='wander';

      // ── ATTACK ───────────────────────────────────────────
      } else if(a.aiState==='attack'){
        // Réévalue si peut encore attaquer
        if(!a.canAttack&&dist>3){a.aiState='observe';a.observeTimer=1.5;}
        if(dist>effectiveAggro*2.2)a.aiState='wander';
        var angB=Math.atan2(dx,dz);
        a.vel.x=Math.sin(angB)*def.speed;a.vel.z=Math.cos(angB)*def.speed;a.yaw=angB;
        if(dist<1.5&&a.attackTimer<=0){
          a.attackTimer=1.2;
          hurtPlayer(def.dmg,'Attaqué par '+def.label+'!',a);
          showPopup('-'+def.dmg+'❤️',ppos.clone().add(new THREE.Vector3(0,1.5,0)));
          if(def.venomous){player_poisoned=Math.max(player_poisoned,45);showPopup('☠️ Venin!',ppos.clone().add(new THREE.Vector3(0,2,0)));}
          if(def.bleed&&Math.random()<0.5){player_bleeding=Math.max(player_bleeding,30);showPopup('🩸 Saignement!',ppos.clone().add(new THREE.Vector3(0,2,0)));}
        }
        // Si joueur tue un allié proche → peut fuir
        if(!a.canAttack&&Math.random()<0.3){a.aiState='flee_back';a.fleeTimer=4;}

      // ── FLEE_BACK : recule dans l'obscurité ──────────────
      } else if(a.aiState==='flee_back'){
        if(!a.fleeTimer)a.fleeTimer=0;
        a.fleeTimer-=dt;
        var fleeA=Math.atan2(-dx,-dz);
        a.vel.x=Math.sin(fleeA)*def.speed*0.9;
        a.vel.z=Math.cos(fleeA)*def.speed*0.9;
        a.yaw=fleeA;
        if(a.fleeTimer<=0||dist>effectiveAggro*2.5)a.aiState='wander';
      }

    } else if(a.type==='wolf'&&!a.tamed){
      // ── Loup : passif jour, chasse la nuit ─────────────────
      // Chasse les lapins/cerfs en permanence (faim)
      if(a.hunger<4&&a.preyTarget===null){
        // Chercher une proie passive dans le voisinage
        var closest=null,closestDist=20;
        for(var pi=0;pi<animals.length;pi++){
          var prey=animals[pi];
          if(prey===a||prey.dead||prey.dying)continue;
          var preyDef=MOB_DEF[prey.type];
          if(!preyDef||preyDef.hostile)continue;
          if(prey.type==='wolf'||prey.type==='wolfpack')continue;
          var pd=Math.sqrt(Math.pow(prey.pos.x-a.pos.x,2)+Math.pow(prey.pos.z-a.pos.z,2));
          if(pd<closestDist){closestDist=pd;closest=prey;}
        }
        if(closest)a.preyTarget=closest;
      }
      // Chasser la proie
      if(a.preyTarget&&!a.preyTarget.dead&&!a.preyTarget.dying){
        var pdx=a.preyTarget.pos.x-a.pos.x,pdz=a.preyTarget.pos.z-a.pos.z;
        var pdist=Math.sqrt(pdx*pdx+pdz*pdz);
        var angPrey=Math.atan2(pdx,pdz);
        a.vel.x=Math.sin(angPrey)*def.speed*1.1;a.vel.z=Math.cos(angPrey)*def.speed*1.1;a.yaw=angPrey;
        if(pdist<1.2){
          // Attraper la proie
          a.preyTarget.hp-=3;a.preyTarget.hitFlash=0.2;
          if(a.preyTarget.hp<=0){
            a.preyTarget.mesh.userData.hbMesh.visible=false;
            a.preyTarget.dying=true;a.preyTarget.deathTimer=15;
            a.preyTarget.deathRotTarget=Math.PI/2;a.preyTarget.loot=[];
            var pdef=MOB_DEF[a.preyTarget.type];
            if(pdef&&pdef.drops)pdef.drops.forEach(function(d){a.preyTarget.loot.push({id:d.id,qty:d.qty});});
            a.hunger=Math.min(14,a.hunger+6);a.preyTarget=null;
          }
          if(a.preyTarget)updateHealthBar(a.preyTarget);
        }
      } else {
        a.preyTarget=null;
        if(isNight){
          // Nuit : attaque le joueur dans un grand rayon
          if(!a.attackTimer)a.attackTimer=0;a.attackTimer=Math.max(0,a.attackTimer-dt);
          if(dist<effectiveAggro){
            var angW2=Math.atan2(dx,dz);a.vel.x=Math.sin(angW2)*def.speed*1.3;a.vel.z=Math.cos(angW2)*def.speed*1.3;a.yaw=angW2;
            if(dist<1.5&&a.attackTimer<=0){a.attackTimer=1.5;hurtPlayer(2,'Mordu par un loup!',a);if(Math.random()<0.3){player_bleeding=Math.max(player_bleeding,20);showPopup('🩸 Morsure!',ppos.clone().add(new THREE.Vector3(0,1.5,0)));}}
          } else {a.vel.x=a.wanderDir.x*def.speed*0.4;a.vel.z=a.wanderDir.z*def.speed*0.4;}
        } else {
          // Jour : rôde, s'approche légèrement du joueur
          if(dist<12){var angW=Math.atan2(dx,dz);a.vel.x=Math.sin(angW)*def.speed*0.5;a.vel.z=Math.cos(angW)*def.speed*0.5;a.yaw=angW;}
          else{a.vel.x=a.wanderDir.x*def.speed*0.4*weatherSpeedMult;a.vel.z=a.wanderDir.z*def.speed*0.4*weatherSpeedMult;}
        }
      }

    } else if(a.type==='boar'){
      // ── Sanglier : neutre → grogne → charge ────────────────
      a.attackTimer=Math.max(0,a.attackTimer-dt);
      var boarAggro=effectiveAggro||6;
      if(a.panicTimer>0){
        // RAGE : fonce sur le joueur
        a.panicTimer=Math.max(0,a.panicTimer-dt);
        var angBo=Math.atan2(dx,dz);a.vel.x=Math.sin(angBo)*def.speed*1.4;a.vel.z=Math.cos(angBo)*def.speed*1.4;a.yaw=angBo;
        if(dist<1.4&&a.attackTimer<=0){
          a.attackTimer=1.0;hurtPlayer(def.dmg||2,'Chargé par un sanglier!',a);
          showPopup('-'+(def.dmg||2)+'❤️',ppos.clone().add(new THREE.Vector3(0,1.5,0)));
          if(Math.random()<0.3){player_bleeding=Math.max(player_bleeding,15);showPopup('🩸 Défenses!',ppos.clone().add(new THREE.Vector3(0,2,0)));}
        }
      } else if(dist<boarAggro*0.6){
        // AVERTISSEMENT : grogne (warnTimer évite le spam)
        if(a.warnTimer<=0){showPopup('🐗 Grr!',a.pos.clone().add(new THREE.Vector3(0,2,0)));a.warnTimer=4;}
        a.vel.x*=0.2;a.vel.z*=0.2; // ralentit
      } else {
        // ERRANCE paisible
        a.vel.x=a.wanderDir.x*def.speed*0.35*weatherSpeedMult;
        a.vel.z=a.wanderDir.z*def.speed*0.35*weatherSpeedMult;
      }

    } else if(a.type==='snake'){
      // ── Serpent : agressif à vue dans petit rayon ───────────
      a.attackTimer=Math.max(0,a.attackTimer-dt);
      var snakeAggro=effectiveAggro||2.5;
      if(dist<snakeAggro){
        var angSn=Math.atan2(dx,dz);a.vel.x=Math.sin(angSn)*def.speed;a.vel.z=Math.cos(angSn)*def.speed;a.yaw=angSn;
        if(dist<0.8&&a.attackTimer<=0){
          a.attackTimer=2.0;hurtPlayer(1,'Mordu par un serpent!',a);
          player_poisoned=Math.max(player_poisoned,45);
          showPopup('☠️ Venin de serpent!',ppos.clone().add(new THREE.Vector3(0,1.2,0)));
        }
      } else {
        a.vel.x=a.wanderDir.x*def.speed*0.25*weatherSpeedMult;
        a.vel.z=a.wanderDir.z*def.speed*0.25*weatherSpeedMult;
      }

    } else if(a.aiState==='flee'||(a.panicTimer>0)){
      // ── FUITE : lapin, cerf, poule, vache, mouton ──────────
      a.panicTimer=Math.max(0,a.panicTimer-dt);
      // Distance de fuite selon l'animal
      var fleeRadius={rabbit:12,deer:15,chicken:6,cow:10,sheep:8};
      var fr=fleeRadius[a.type]||8;
      if(dist<fr){
        var angF=Math.atan2(-dx,-dz)+(Math.random()-0.5)*0.6;
        a.vel.x=Math.sin(angF)*def.speed*1.3;a.vel.z=Math.cos(angF)*def.speed*1.3;a.yaw=angF;
      } else {
        a.aiState='wander';a.panicTimer=0;
      }
    } else {
      // ── ERRANCE (wander / eat / sleep) ─────────────────────
      if(a.aiState==='eat'||a.aiState==='sleep'){
        // déjà géré au-dessus
      } else {
        if(a.tamed&&dist>4){
          var angT=Math.atan2(dx,dz);a.vel.x=Math.sin(angT)*def.speed;a.vel.z=Math.cos(angT)*def.speed;a.yaw=angT;
        } else {
          a.vel.x=a.wanderDir.x*def.speed*0.4*weatherSpeedMult;
          a.vel.z=a.wanderDir.z*def.speed*0.4*weatherSpeedMult;
        }
      }
      // Déclenchement fuite passive si joueur trop proche
      var fleeR2={rabbit:12,deer:15,chicken:6,cow:10,sheep:8};
      if(def.flee&&dist<(fleeR2[a.type]||8)){a.aiState='flee';a.panicTimer=3;}
    }

    // ── Physique et déplacement ─────────────────────────────
    a.vel.y-=20*dt;
    var nx2=a.pos.x+a.vel.x*dt,ny2=a.pos.y+a.vel.y*dt,nz2=a.pos.z+a.vel.z*dt;
    var lowY=a.pos.y+0.2,highY=a.pos.y+def.h*0.8;
    if(isSolid(nx2,lowY,a.pos.z)||isSolid(nx2,highY,a.pos.z)){nx2=a.pos.x;a.vel.x=0;var wa3=Math.random()*Math.PI*2;a.wanderDir.set(Math.sin(wa3),0,Math.cos(wa3));a.wanderTimer=1;}
    if(isSolid(a.pos.x,lowY,nz2)||isSolid(a.pos.x,highY,nz2)){nz2=a.pos.z;a.vel.z=0;var wa4=Math.random()*Math.PI*2;a.wanderDir.set(Math.sin(wa4),0,Math.cos(wa4));a.wanderTimer=1;}
    a.onGround=false;
    if(a.vel.y<=0&&isSolid(nx2,ny2-0.05,nz2)){ny2=Math.ceil(ny2-0.05);a.vel.y=0;a.onGround=true;}
    else if(a.vel.y>0&&isSolid(nx2,ny2+def.h+def.legH,nz2))a.vel.y=0;
    if(a.onGround&&(Math.abs(a.vel.x)>0.01||Math.abs(a.vel.z)>0.01)&&isSolid(a.pos.x+a.vel.x*0.5,a.pos.y+0.5,a.pos.z+a.vel.z*0.5))a.vel.y=5;
    a.pos.set(nx2,ny2,nz2);a.mesh.position.copy(a.pos);
    animateCreature(a,dt);
  }
  updatePopups(dt);
}
// ════════════════════════════════════════════════════════
//  SYSTÈME ENNEMIS NOCTURNES — 3 rôles + nuits spéciales
// ════════════════════════════════════════════════════════
var _enemySpawnTimer=0;
var _nightDanger=1.0;     // multiplicateur de danger (monte au fil de la nuit)
var _dangerNight=false;   // nuit dangereuse spéciale
var _nightCounter=0;      // compteur de nuits passées
var _bruteWarned=false;   // avertissement brute

function startNight(){
  _nightCounter++;
  // Nuit dangereuse : toutes les 3 nuits + mauvais temps
  var wx=getWeatherMods();
  _dangerNight=(_nightCounter%3===0)||(wx.rain||wx.cold);
  _nightDanger=_dangerNight?1.8:1.0;
  _bruteWarned=false;
  if(_dangerNight){
    setTimeout(function(){
      if(phase==='night'||phase==='dusk')
        showPopup('🌕 Nuit dangereuse...',player.pos.clone().add(new THREE.Vector3(0,2.5,0)));
    },3000);
  }
}

// Compter le passage au crépuscule
var _lastPhase='day';
function checkNightTransition(){
  if(_lastPhase!=='dusk'&&(phase==='dusk'||phase==='night'))startNight();
  _lastPhase=phase;
}

// Lumière autour du joueur (torches + feux de camp dans rayon 5)
function getPlayerLightLevel(){
  var px=Math.floor(player.pos.x),py=Math.floor(player.pos.y),pz=Math.floor(player.pos.z);
  for(var tx=-5;tx<=5;tx++)for(var ty=-2;ty<=2;ty++)for(var tz=-5;tz<=5;tz++){
    var b=getBlock(px+tx,py+ty,pz+tz);
    if(b===B_TORCH||b===B_CAMPFIRE||b===B_GRILL)return true;
  }
  return false;
}

// Messages d'ambiance nocturne
var _ambianceTimer=0,_ambianceMsgs=[
  '👁 Vous vous sentez observé...',
  '🌿 Un bruissement dans les buissons.',
  '🩸 Un cri retentit au loin...',
  '👣 Des pas dans l\'obscurité.',
  '🌑 Quelque chose bouge derrière vous.',
  '💀 Un râle grave au loin...',
  '🎋 Les arbres semblent plus proches.',
  '🔥 Votre feu attire des regards.',
  '👁 Vous n\'êtes pas seul ici.'
];
function updateAmbianceMessages(dt){
  if(phase!=='night'&&phase!=='dusk')return;
  _ambianceTimer-=dt;
  if(_ambianceTimer>0)return;
  // Intervalle : 30-90s, plus court si ennemi proche
  var nearEnemy=animals.some(function(a){
    if(!MOB_DEF[a.type]||!MOB_DEF[a.type].hostile)return false;
    var dd=Math.sqrt(Math.pow(a.pos.x-player.pos.x,2)+Math.pow(a.pos.z-player.pos.z,2));
    return dd<30;
  });
  _ambianceTimer=nearEnemy?(15+Math.random()*20):(40+Math.random()*50);
  // Afficher message
  var msg=_ambianceMsgs[Math.floor(Math.random()*_ambianceMsgs.length)];
  // Popup centré discret (pas au-dessus d'un ennemi)
  var textEl=document.createElement('div');
  textEl.style.cssText='position:fixed;bottom:28%;left:50%;transform:translateX(-50%);color:rgba(200,180,160,0.85);font-size:13px;font-family:Courier New,monospace;text-shadow:0 0 8px rgba(0,0,0,0.9);pointer-events:none;z-index:28;animation:fadeInOut 4s forwards;';
  textEl.textContent=msg;
  document.body.appendChild(textEl);
  setTimeout(function(){if(textEl.parentNode)textEl.parentNode.removeChild(textEl);},4000);
}

// ════════════════════════════════════════════════════════
//  SYSTÈME DE PATROUILLE — routes et groupes
// ════════════════════════════════════════════════════════
var _patrolGroupId=0;

// Génère une route circulaire/polygonale autour d'un point central
function generatePatrolRoute(cx,cz,radius,numPoints){
  var pts=[];
  for(var i=0;i<numPoints;i++){
    var angle=(i/numPoints)*Math.PI*2 + (Math.random()-0.5)*0.5;
    var r=radius*(0.7+Math.random()*0.6); // rayon variable
    var px=Math.floor(cx+Math.cos(angle)*r);
    var pz=Math.floor(cz+Math.sin(angle)*r);
    var py=getH(px,pz)+1;
    if(py>SEA_LEVEL)pts.push({x:px,y:py,z:pz});
  }
  return pts.length>=2?pts:null;
}

// Spawn un groupe de patrouille avec route partagée
function spawnPatrolGroup(type,numMembers,cx,cz,routeRadius,numRoutePoints){
  var gid=++_patrolGroupId;
  var route=generatePatrolRoute(cx,cz,routeRadius,numRoutePoints||5);
  if(!route)return;
  var spawnOffset=0.4;
  for(var m=0;m<numMembers;m++){
    var sx=Math.floor(cx+(Math.random()-0.5)*4);
    var sz=Math.floor(cz+(Math.random()-0.5)*4);
    var sy=getH(sx,sz)+1;
    if(sy<=SEA_LEVEL)continue;
    var animal=spawnAnimal(type,sx,sy,sz);
    animal.patrolRoute=route;
    animal.patrolIdx=Math.floor(Math.random()*route.length); // départ décalé
    animal.patrolWaitTimer=Math.random()*2; // délai initial aléatoire
    animal.groupId=gid;
    animal.aiState='patrol';
  }
  return gid;
}

function spawnNightEnemies(dt){
  if(isMobile && animals.length>=PERF.maxAnimals){checkNightTransition();updateAmbianceMessages(dt);return;}
  checkNightTransition();
  updateAmbianceMessages(dt);

  // ── Rôdeurs de jour : rares, solitaires, observateurs ─────
  if(phase==='day'||phase==='dawn'){
    if(!spawnNightEnemies._dayTimer)spawnNightEnemies._dayTimer=0;
    spawnNightEnemies._dayTimer-=dt;
    if(spawnNightEnemies._dayTimer<=0){
      spawnNightEnemies._dayTimer=90+Math.random()*120; // toutes les 1.5-3.5 min
      var dayEc=0;
      for(var di=0;di<animals.length;di++)if(animals[di].type==='rodeur')dayEc++;
      if(dayEc<2){ // max 2 rôdeurs de jour
        var dayAngle=Math.random()*Math.PI*2;
        var dayDist=20+Math.random()*12;
        var drx=Math.floor(player.pos.x+Math.sin(dayAngle)*dayDist);
        var drz=Math.floor(player.pos.z+Math.cos(dayAngle)*dayDist);
        var dry=getH(drx,drz)+1;
        if(dry>SEA_LEVEL){
          var dr=spawnAnimal('rodeur',drx,dry,drz);
          // Rôdeur de jour : commence en mode observe (plus discret)
          dr.aiState='observe';
          dr.observeTimer=5+Math.random()*5;
        }
      }
    }
    return;
  }

  if(phase!=='night'&&phase!=='dusk')return;

  _enemySpawnTimer-=dt;if(_enemySpawnTimer>0)return;

  // Intervalle selon danger + progression de nuit
  var nightProgress=(phase==='night')?Math.min(1,dayTime/300):0;
  var interval=(_dangerNight?8:14)*(1-nightProgress*0.4);
  _enemySpawnTimer=interval+Math.random()*8;

  // Compter hostiles en vie
  var ec=0;
  for(var i=0;i<animals.length;i++)if(MOB_DEF[animals[i].type]&&MOB_DEF[animals[i].type].hostile)ec++;
  var maxEnemies=_dangerNight?12:7;
  if(ec>=maxEnemies)return;

  var hasLight=getPlayerLightLevel();
  var angle=Math.random()*Math.PI*2;
  var spawnDist=16+Math.random()*10;

  // ── Rôdeurs : groupe de patrouille avec route circulaire ──
  if(Math.random()<0.45){
    var numRodeurs=2+(_dangerNight?Math.floor(Math.random()*2):0);
    // Centre de la route = entre le joueur et le spawn
    var rcx=Math.floor(player.pos.x+Math.sin(angle)*spawnDist*0.6);
    var rcz=Math.floor(player.pos.z+Math.cos(angle)*spawnDist*0.6);
    spawnPatrolGroup('rodeur',numRodeurs,rcx,rcz,spawnDist*0.5,5);
    return;
  }

  // ── Chasseurs : seul ou duo, attirés par lumière ───────────
  if(Math.random()<0.30){
    // Si le joueur est près d'une lumière, le chasseur est attiré
    var chAngle=hasLight?(angle+Math.PI*(0.8+Math.random()*0.4)):angle; // arrive face au feu
    var csx=Math.floor(player.pos.x+Math.sin(chAngle)*(spawnDist+5));
    var csz=Math.floor(player.pos.z+Math.cos(chAngle)*(spawnDist+5));
    var csy=getH(csx,csz)+1;
    if(csy>SEA_LEVEL){
      spawnAnimal('chasseur',csx,csy,csz);
      if(_dangerNight&&Math.random()<0.4){// duo la nuit dangereuse
        spawnAnimal('chasseur',csx+2,csy,csz+2);
      }
    }
    return;
  }

  // ── Brute : très rare, une seule par nuit, avertissement ──
  var hasBrute=animals.some(function(a){return a.type==='brute';});
  if(!hasBrute&&(_dangerNight?Math.random()<0.15:Math.random()<0.04)){
    var bsx=Math.floor(player.pos.x+Math.sin(angle)*(spawnDist+8));
    var bsz=Math.floor(player.pos.z+Math.cos(angle)*(spawnDist+8));
    var bsy=getH(bsx,bsz)+1;
    if(bsy>SEA_LEVEL){
      spawnAnimal('brute',bsx,bsy,bsz);
      if(!_bruteWarned){
        _bruteWarned=true;
        showPopup('💀 Quelque chose approche...',player.pos.clone().add(new THREE.Vector3(0,2.5,0)));
      }
    }
    return;
  }

  // ── Fallback : wolfpack / mutant ──────────────────────────
  var fallback=['wolfpack','wolfpack','mutant','guerrier'];
  var type=fallback[Math.floor(Math.random()*fallback.length)];
  var fsx=Math.floor(player.pos.x+Math.sin(angle)*spawnDist);
  var fsz=Math.floor(player.pos.z+Math.cos(angle)*spawnDist);
  var fsy=getH(fsx,fsz)+1;
  if(fsy>SEA_LEVEL)spawnAnimal(type,fsx,fsy,fsz);
  if(type==='wolfpack'&&Math.random()<0.5){
    var a2=angle+0.4;
    spawnAnimal('wolfpack',Math.floor(player.pos.x+Math.sin(a2)*spawnDist),getH(Math.floor(player.pos.x+Math.sin(a2)*spawnDist),Math.floor(player.pos.z+Math.cos(a2)*spawnDist))+1,Math.floor(player.pos.z+Math.cos(a2)*spawnDist));
  }
}

