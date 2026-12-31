var scene=new THREE.Scene();
var renderer=new THREE.WebGLRenderer({canvas:document.getElementById('canvas'),mobile:isMobile,antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, isMobile?1.25:2));
renderer.setSize(window.innerWidth,window.innerHeight);
var camera=new THREE.PerspectiveCamera(75,window.innerWidth/window.innerHeight,0.1,400);
scene.add(new THREE.AmbientLight(0xffffff,0.6));
var sun=new THREE.DirectionalLight(0xfff5d0,0.9);sun.position.set(100,200,100);scene.add(sun);

// ── World ──────────────────────────────────────────────────
var chunks=new Map(),chunkMeshes=new Map();
var SEED=Math.random()*1000;

// Couche de nuages dessinée avant le décor, sans écrire dans le tampon de profondeur.
function buildCloudLayer(){
  const cv=document.createElement('canvas');cv.width=cv.height=128;
  const ctx=cv.getContext('2d'),img=ctx.createImageData(128,128);
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    const n=SurfaceNoise.fractal(x/128,y/128,7,10,419);
    const i=4*(x+y*128);
    img.data[i]=222+42*n;img.data[i+1]=232+32*n;img.data[i+2]=248+12*n;
    img.data[i+3]=Math.max(0,Math.min(186,Math.floor((n-.06)*11)*39));
  }
  ctx.putImageData(img,0,0);
  const geo=new THREE.PlaneGeometry(1280,1280);
  const uv=geo.attributes.uv.array;
  for(let i=0;i<uv.length;i++)uv[i]*=8;
  const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true}));
  mesh.rotation.x=Math.PI/2;
  scene.add(mesh);
  return mesh;
}
var cloudLayer=buildCloudLayer(),cloudWind=0;
function updateCloudLayer(dt,underwater){
  cloudWind=(cloudWind+dt*1.35)%160;
  const eye=camera.position,p=cloudLayer.position;
  cloudLayer.visible=!underwater&&phase!=='night';
  // Le plan se recentre d'une période entière, sans glisser avec le joueur.
  p.x=Math.round((eye.x-cloudWind)/160)*160+cloudWind;
  p.z=Math.round(eye.z/160)*160;
  p.y=highlands?Math.max(268,eye.y+82):eye.y+Math.min(82,camera.far*.38);
}

function hash(x,z,s){var h=Math.sin(x*127.1+z*311.7+s*43.3)*43758.5453;return h-Math.floor(h);}
function sn(x,z,s){var ix=Math.floor(x),iz=Math.floor(z),ux=x-ix,uz=z-iz,sx=ux*ux*(3-2*ux),sz=uz*uz*(3-2*uz);return hash(ix,iz,s)*(1-sx)*(1-sz)+hash(ix+1,iz,s)*sx*(1-sz)+hash(ix,iz+1,s)*(1-sx)*sz+hash(ix+1,iz+1,s)*sx*sz;}
function fbm(x,z,oct,s){var v=0,a=1,f=1,mx=0;for(var i=0;i<oct;i++){v+=sn(x*f,z*f,s+i*100)*a;mx+=a;a*=0.5;f*=2;}return v/mx;}
function ridgeFbm(x,z,oct,s){var v=0,a=1,f=1,mx=0;for(var i=0;i<oct;i++){var n=sn(x*f,z*f,s+i*97);n=1-Math.abs(2*n-1);v+=n*n*a;mx+=a;a*=0.48;f*=2.15;}return v/mx;}

var ISLE_A={cx:0,cz:0,r:750},ISLE_B={cx:1115,cz:0,r:200},ISLE_C={cx:-1040,cz:280,r:190};

// Plan de l'archipel. Les tracés sont en coordonnées de la carte 1188 × 832.
// Un seul repère pour les blocs, la carte, les ponts et les points d'intérêt.
var archipelago=true,highlands=true;
const Atlas=(()=>{
  const W=1188,H=832,N=W*H,S=2800/W;
  const X=u=>Math.round(u*S-1360),Z=v=>Math.round(v*S-980);
  const camps=[[765,363],[506,558],[1077,401],[134,568],[397,305]];
  const shelters=[[586,577],[471,345],[512,604],[553,297],[540,629],[656,562]];
  const caves=[[581,262],[621,453],[702,419]];
  const bridges=[[197,489,260,453],[907,422,977,425]];
  const piers=[[185,592,204,614],[288,578,266,604],[552,721,543,752],
    [734,699,757,729],[651,642,639,626],[1008,476,985,498],[996,356,975,337]];
  const shapes=[
    [407,100,429,108,446,95,492,81,544,85,578,73,606,88,664,78,731,107,747,146,764,121,785,144,805,140,833,181,846,219,875,252,890,292,851,307,811,341,852,337,889,305,921,336,907,379,925,415,916,454,881,466,909,499,880,563,852,579,809,617,824,655,798,687,748,675,694,719,612,763,580,744,566,713,550,748,501,741,462,712,435,714,410,677,386,702,325,661,309,606,265,580,234,546,269,506,303,487,252,468,237,434,226,392,266,350,247,320,258,283,283,260,312,186,345,154,390,131],
    [979,354,1018,329,1066,324,1110,345,1139,391,1128,453,1092,494,1046,508,1002,489,974,467,958,423,958,386],
    [47,531,59,491,96,454,145,449,193,469,220,504,221,548,200,595,163,619,115,623,73,594],
  ];
  const lakes=[
    [467,190,490,205,523,195,553,215,580,211,602,226,567,232,547,257,518,258,484,300,498,252,477,232],
    [754,248,768,267,752,284,783,314,803,340,848,322,811,357,800,383,779,375,780,342,753,309,723,287,727,265],
    [311,465,349,420,373,418,391,432,413,420,445,447,419,469,390,467,382,493,400,523,380,548,353,529,362,496,343,478],
    [554,566,588,598,623,591,653,597,681,574,710,600,694,634,659,621,617,662,577,644,569,605],
    [565,493,583,489,598,504,580,520,560,515],
  ];
  const rivers=[
    [5,434,89,446,142,475,165,462,208,495,241,476,265,488,301,452,295,443,324,426,367,403,387,412,448],
    [3,469,191,443,211,468,244,480,264],[3,566,230,601,226,638,205,668,219],
    [5,750,111,735,146,702,169,710,197,743,213,755,236,739,271],
    [4,705,190,660,178,635,196,626,218],
    [4,806,351,798,318,823,312,875,291,904,285],
    [5,415,437,428,476,447,505,466,520,452,552,451,588],
    [3,426,464,448,452,463,421,488,418,507,398,548,381,560,351,572,314,563,287],
    [3,506,404,538,396,561,380,579,368],
    [4,577,449,581,499],[3,581,507,568,532,566,552,548,558,567,583],
    [5,593,643,584,689,592,715,569,758],
    [5,690,440,714,447,741,479,779,480,805,466,839,484,865,467,909,468],
    [3,398,516,424,543,431,578,417,603,438,645,414,695],
    [3,688,615,729,628,770,613,808,635,774,645,748,675],
    [3,698,603,737,587,775,612,792,603,819,620],
    [3,742,593,749,625,725,651,744,675],
    [3,325,472,297,490,262,486],[3,309,274,326,301,308,348,268,354,240,345]
  ];
  const paths=[
    [130,536,158,511,182,511,197,489,260,453,280,433,310,428,335,436,365,430,393,443,412,420],
    [134,568,130,536,166,548,200,606],[130,536,123,505,94,482],
    [310,428,332,390,380,358,403,320,443,295,484,305,519,290,540,271,573,278,590,299],
    [365,430,343,397,380,358,362,325,332,319,316,294,290,290],
    [380,358,411,370,443,360,470,348,486,307],
    [397,305,410,318],[744,369,765,363,765,390],[443,295,427,267,402,245,395,217,362,197],
    [454,245,470,234,497,229,488,199,521,180,505,146,496,102],
    [521,180,556,186,590,203,622,204,631,171,600,152,595,137,618,118],
    [622,204,645,228,675,239,704,288,745,318,756,339,744,369,765,390,795,391,826,422,866,420,907,422,977,425,1005,427,1020,447,1010,475],
    [977,425,1005,412,1021,381,1051,376,1077,401],
    [826,422,809,440,780,446,742,459,723,493,717,517,688,524,656,548,624,550,598,545,578,559,546,552,514,569,468,550,441,570,410,541,386,489,398,474],
    [780,446,775,479,790,493,803,523,824,537,856,523],
    [688,524,667,501,648,497,637,472,621,453],
    [598,545,619,571,646,583,659,564,687,574],
    [514,569,510,603,497,626,506,646,489,667,479,703],
    [441,570,408,551,376,563,350,548,327,513,306,497,305,477,284,437],
    [668,681,697,665,741,701],[725,560,735,538,768,543,784,570]
  ];
  // Champs de distance partagés, calculés une seule fois.
  let land,coast,water,river,trail,deck,peaks,clearings;
  const posts=new Set();
  function polygon(poly,id){
    for(let y=0;y<H;y++){
      const cut=[];
      for(let i=0,j=poly.length-2;i<poly.length;j=i,i+=2){
        const a=poly[i+1],b=poly[j+1];
        if((a>y)!==(b>y))cut.push(poly[i]+(y-a)*(poly[j]-poly[i])/(b-a));
      }
      cut.sort((a,b)=>a-b);
      for(let i=0;i<cut.length;i+=2)land.fill(id,y*W+Math.ceil(cut[i]),y*W+Math.ceil(cut[i+1]));
    }
  }
  function line(field,p,r){
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],a=p[i]-x,b=p[i+1]-z;
      for(let v=Math.min(z,z+b)-r;v<=Math.max(z,z+b)+r;v++)
        for(let u=Math.min(x,x+a)-r;u<=Math.max(x,x+a)+r;u++){
          const t=Math.max(0,Math.min(1,((u-x)*a+(v-z)*b)/(a*a+b*b)));
          const d=Math.hypot(u-x-t*a,v-z-t*b);
          if(d<=r)field[v*W+u]=1;
        }
    }
  }
  function distance(field){
    const a=new Float32Array(N);
    for(let i=0;i<N;i++)a[i]=field[i]?0:1000;
    for(const d of [1,-1])for(let i=d>0?W+1:N-W-2;i>W&&i<N-W-1;i+=d)
      a[i]=Math.min(a[i],a[i-d]+1,a[i-W*d]+1,a[i-W*d-1]+1.414,a[i-W*d+1]+1.414);
    return a;
  }
  const sites=[...camps,...shelters,...caves],levels=[24,30,30,29,30,29,47,29,36,29,28,30,54,46];
  function init(){
    land=new Uint8Array(N);
    shapes.forEach((p,i)=>polygon(p,i+1));
    for(const [x,z,r] of [[310,149,10],[835,141,10],[230,332,6],[828,692,9],[1124,340,6],[76,446,5],[847,160,4],[101,630,5]])
      for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++)if(u*u+v*v<=r*r)land[(z+v)*W+x+u]=x<170?3:x>950?2:1;
    coast=distance(land.map(n=>+!n));
    for(const l of lakes)polygon(l,0);
    for(const [r,...p] of rivers){
      const f=new Uint8Array(N);line(f,p,r);
      for(let i=0;i<N;i++)if(f[i])land[i]=0;
    }
    // Les berges restent sèches autour des bâtiments et des accès souterrains.
    clearings=new Uint8Array(N);
    for(const [k,[x,z]] of [...camps,...shelters,...caves].entries()){
      const r=k===0?17:k<5?12:9;
      for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){
        const d=Math.hypot(u,v);
        if(d>r)continue;
        const i=(z+v)*W+x+u;
        land[i]=k===2?2:k===3?3:1;
        clearings[i]=k+1;
      }
    }
    water=distance(land.map(n=>+!n));
    river=distance(land);
    trail=new Uint8Array(N);deck=new Uint8Array(N);
    for(const p of paths)line(trail,p,2);
    for(const p of bridges.concat(piers))line(deck,p,2);
    for(const [x,z,u,v] of bridges.concat(piers)){
      const a=X(u)-X(x),b=Z(v)-Z(z),len=Math.hypot(a,b);
      for(let t=3;t<len-1;t+=7)for(const side of [-3,3]){
        const wx=X(x)+Math.round((t*a-side*b)/len),wz=Z(z)+Math.round((t*b+side*a)/len);
        posts.add(wx+wz*4096);
      }
    }
    peaks=new Float32Array(N);
    // Couronne de sommets, cratère, mesas et cordons dunaires.
    const hills=[[531,354,89,70,72],[624,342,97,76,69],[541,429,80,74,63],[635,428,93,66,73],
      [677,447,60,54,39],[589,104,57,51,43],[659,113,65,56,49],[806,261,64,59,41],
      [780,194,44,74,25],[287,308,44,41,20],[297,385,36,35,17],[854,525,39,41,19],
      [876,344,41,37,22],[1044,437,42,45,33],[122,525,41,38,31],[369,181,54,52,15],[361,629,57,69,18]];
    for(const [x,z,w,h,m] of hills)for(let v=z-h;v<=z+h;v++)for(let u=x-w;u<=x+w;u++){
      const t=1-Math.hypot((u-x)/w,(v-z)/h);
      if(t>0){const i=v*W+u;peaks[i]=Math.max(peaks[i],m*(m>38?t:Math.min(1,t*1.9)));}
    }
  }
  function mix(a,b,t){return a+(b-a)*Math.min(1,Math.max(0,t));}
  // Chaque arête relie deux altitudes. L'enveloppe des versants forme des cols
  // entre les pointes et des contreforts qui se perdent dans la forêt.
  const ranges=[
    {x:595,z:379,w:146,h:135,top:200,sites:[6,8,11,12,13],lines:[
      [611,349,200,635,362,157,663,352,107,698,331,41],
      [611,349,200,598,337,163,603,313,126,638,274,39],
      [611,349,200,587,355,124,566,334,92,531,352,121,490,373,44],
      [611,349,200,617,375,133,639,398,96,652,423,110,670,462,28],
      [611,349,200,581,382,95,559,409,86,542,427,112,508,453,42],
      [542,427,112,568,449,72,606,426,79,639,398,96],
      [531,352,121,521,327,68,493,310,21],
      [635,362,157,651,382,117,692,399,59]
    ]},
    {x:1049,z:432,w:68,h:67,top:81,sites:[2],lines:[
      [1050,436,81,1042,419,59,1051,399,26],
      [1050,436,81,1070,447,52,1091,438,21],
      [1050,436,81,1030,459,35]
    ]},
    {x:125,z:522,w:67,h:67,top:69,sites:[3],lines:[
      [115,524,69,101,535,41,98,565,14],
      [115,524,69,126,504,49,149,486,15],
      [115,524,69,142,538,32,169,529,11]
    ]}
  ];
  function smooth(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}
  function sculpt(range,x,z,d){
    const radius=((x-range.x)/range.w)**2+((z-range.z)/range.h)**2;
    if(radius>=1)return 0;
    const central=range===ranges[0],scale=central?1:.53;
    const a=sn(x/(32*scale),z/(32*scale),SEED+811)-.5;
    const b=sn(x/(41*scale),z/(41*scale),SEED+912)-.5;
    const u=x+scale*a*12,v=z+scale*b*13;
    let rise=0;
    for(const line of range.lines)for(let i=3;i<line.length;i+=3){
      const dx=line[i]-line[i-3],dz=line[i+1]-line[i-2];
      const px=u-line[i-3],pz=v-line[i-2];
      const t=Math.max(0,Math.min(1,(px*dx+pz*dz)/(dx*dx+dz*dz)));
      const dist=Math.sqrt((px-t*dx)**2+(pz-t*dz)**2);
      const crest=mix(line[i-1],line[i+2],t);
      rise=Math.max(rise,crest/(1+dist*(central?.019:.037))-.34*dist);
    }
    const folds=ridgeFbm(u/(21*scale),v/(21*scale),4,SEED+763);
    rise+=(folds-.4)*scale*27*Math.min(1,rise/20,(range.top-rise)/38);
    // Garder les gorges, la cuvette du cratère et les accès aux abris.
    if(central){
      const bowl=Math.hypot((u-590)*.89,v-391);
      rise*=.39+.61*smooth((bowl-4)/21);
    }
    let mask=smooth((1-radius)*1.6)*smooth(d/(central?25:14));
    const nearby=range.sites;
    for(const i of nearby){
      const [sx,sz]=sites[i];
      mask*=smooth((Math.hypot(x-sx,z-sz)-7)/(central?28:17));
    }
    return Math.min(range.top,rise)*mask;
  }
  function sample(field,i,f,g){
    const a=field[i],b=field[i+W];
    return (a+(field[i+1]-a)*f)*(1-g)+(b+(field[i+W+1]-b)*f)*g;
  }
  const sea={island:0,h:14,biome:'ocean',path:false,wood:false,fall:0};
  // Cache local borné, partagé par le relief, les biomes et la végétation.
  const cache=new Array(65536);
  function at(x,z){
    if(!land)init();
    if(x< -1355||x>1435||z< -975||z>973)return sea;
    const k=((x&255)<<8)|(z&255),old=cache[k];
    if(old&&old.x===x&&old.z===z&&old.seed===SEED&&old.highlands===highlands)return old;
    const px=(x+1360)/S,pz=(z+980)/S;
    const u=px+(sn(px/11,pz/11,19)-.5)*3.3,v=pz+(sn(px/12,pz/12,37)-.5)*3.3;
    const i=Math.floor(v)*W+Math.floor(u),j=Math.round(pz)*W+Math.round(px);
    const val=field=>sample(field,i,u%1,v%1);
    const path=!!trail[j],id=land[Math.round(v)*W+Math.round(u)];
    const d=val(water),edge=val(coast),p=val(peaks);
    const wood=!!deck[j]||path&&d<1.6;
    let h,biome,fall=0,massif=false,snow=false;
    if(!id){
      h=20-Math.ceil(Math.min(7,.5+val(river)*.56));
      biome='ocean';
      if(Math.abs(px-579)<8&&pz>446&&pz<501&&edge>10){
        fall=Math.round(mix(42,20,(pz-478)/5));
        h=Math.max(h,fall-3);
      }
    }else{
      const n=fbm(x/49,z/49,3,SEED+51),b=fbm(x/137,z/137,2,SEED+101);
      const crater=Math.hypot((u-590)/1.15,v-390);
      let rise=p*(.73+.50*n);
      const main=Math.hypot(u-590,v-390)<158;
      if(!main)rise=Math.floor(rise/4)*3.2;
      if(main)rise*=1+.105*Math.cos(8*Math.atan2(v-390,u-590));
      if(crater<46)rise=mix(Math.max(3,43-Math.abs(crater-24)*2.5),rise,(crater-27)/19);
      const desert=(Math.hypot((u-360)/55,(v-628)/74)<1||Math.hypot((u-361)/47,(v-182)/60)<1);
      if(highlands){
        const range=ranges[id-1];
        const uplift=sculpt(range,px,pz,d);
        if(uplift>0){
          // Conserver les anciens piémonts et le bord du cratère.
          rise=Math.max(uplift,rise*(id===1?.92:.65));
          massif=rise>8;
        }
      }
      const rock=(rise>8||crater<26)&&!desert;
      if(Math.abs(px-579)<26&&pz>425&&pz<492){
        const q=Math.max(0,1-Math.abs(px-579)/26)*Math.min(1,(pz-425)/20);
        rise=Math.max(rise,q*mix(19,0,(pz-476)/16));
      }
      const base=5+5*b+3*n;
      const bank=Math.min(d/13,edge/18);
      const shore=rock?Math.min(1,d/5):Math.min(1,bank);
      h=Math.floor(21+shore*(base+rise));
      if(Math.abs(px-579)<16&&pz>435&&pz<490){
        h=Math.max(h,Math.round(mix(21,43,Math.min((pz-435)/12,(487-pz)/8,(16-Math.abs(px-579))/10))));
      }
      const site=clearings[j];
      if(site){
        const point=sites[site-1],r=site===1?17:site<=5?12:9;
        const blend=(r-Math.hypot(px-point[0],pz-point[1]))/(site===1?7:site<=5?2.5:3);
        h=Math.round(mix(h,levels[site-1],blend));
      }
      if(path){
        h=Math.min(h,Math.floor(21+Math.max(0,d-1.6)*1.25));
        if(px<255&&px>184&&pz>450&&pz<505||px>902&&px<988&&pz>411&&pz<435)h=Math.min(h,22);
      }
      if(massif){
        const threshold=(id===1?109:id===2?83:76)+
          (sn(x/28,z/28,SEED+63)-.5)*(id===1?55:22)+
          (sn(x/7,z/7,SEED+28)-.5)*9;
        snow=h>threshold;
      }
      biome=desert||edge<6&&!rock?'beach':rock?'mountain':b>.49?'forest':'plain';
    }
    if(wood)h=21;
    const alpine=Math.hypot(u-590,v-390)<158;
    return cache[k]={x,z,seed:SEED,highlands,h,biome,island:id,path,wood,fall,alpine,massif,snow,fresh:!id&&edge>0,post:wood&&posts.has(x+z*4096)};
  }
  return {at,X,Z,camps,shelters,caves,bridges};
})();
function getIsland(wx,wz){
  if(archipelago)return Atlas.at(wx,wz).island;
  function isleVal(isle,wx,wz){var dx=(wx-isle.cx)/isle.r,dz=(wz-isle.cz)/isle.r,d=Math.sqrt(dx*dx+dz*dz),edge=fbm(wx/80,wz/80,2,SEED+7777)*0.15;return 1-d+edge;}
  if(isleVal(ISLE_A,wx,wz)>0)return 1;if(isleVal(ISLE_B,wx,wz)>0)return 2;if(isleVal(ISLE_C,wx,wz)>0)return 3;return 0;
}
function isleDistA(wx,wz){var dx=(wx-ISLE_A.cx)/ISLE_A.r,dz=(wz-ISLE_A.cz)/ISLE_A.r;return Math.min(1,Math.sqrt(dx*dx+dz*dz));}
function isleDistB(wx,wz){var dx=(wx-ISLE_B.cx)/ISLE_B.r,dz=(wz-ISLE_B.cz)/ISLE_B.r;return Math.min(1,Math.sqrt(dx*dx+dz*dz));}
function isleDistC(wx,wz){var dx=(wx-ISLE_C.cx)/ISLE_C.r,dz=(wz-ISLE_C.cz)/ISLE_C.r;return Math.min(1,Math.sqrt(dx*dx+dz*dz));}

function getBiomeA(wx,wz){
  var d=isleDistA(wx,wz),n=fbm(wx/200,wz/200,2,SEED+100)*0.04,dn=d+n;
  if(dn>0.94)return'beach';
  var mx=ISLE_A.cx+55,mz=ISLE_A.cz-30;
  var rdx=wx-mx,rdz=wz-mz,rd=Math.sqrt(rdx*rdx+rdz*rdz);
  if(rd<250)return'mountain';
  return(fbm(wx/150,wz/150,2,SEED+101)>0.5)?'forest':'plain';
}
function getBiomeB(wx,wz){
  var d=isleDistB(wx,wz),n=fbm(wx/100+500,wz/100+500,2,SEED+200)*0.04,dn=d+n;
  if(dn>0.92)return'beach';
  var rdx=wx-ISLE_B.cx,rdz=wz-ISLE_B.cz,rd=Math.sqrt(rdx*rdx+rdz*rdz);
  if(rd<90)return'mountain';
  return(fbm(wx/80+500,wz/80+500,2,SEED+201)>0.45)?'forest':'plain';
}
function getBiomeC(wx,wz){
  var d=isleDistC(wx,wz),n=fbm(wx/100+900,wz/100+900,2,SEED+300)*0.04,dn=d+n;
  if(dn>0.92)return'beach';
  var rdx=wx-ISLE_C.cx,rdz=wz-ISLE_C.cz,rd=Math.sqrt(rdx*rdx+rdz*rdz);
  if(rd<85)return'mountain';
  return(fbm(wx/80+900,wz/80+900,2,SEED+301)>0.45)?'forest':'plain';
}
function getBiome(wx,wz){if(archipelago)return Atlas.at(wx,wz).biome;var isl=getIsland(wx,wz);if(isl===1)return getBiomeA(wx,wz);if(isl===2)return getBiomeB(wx,wz);if(isl===3)return getBiomeC(wx,wz);return'ocean';}

function getHForIsle(wx,wz,isle,distFn){
  var d=distFn(wx,wz);
  var hBeach=SEA_LEVEL+1+fbm(wx/80,wz/80,2,SEED+11)*2;
  var hPlain=SEA_LEVEL+5+fbm(wx/160,wz/160,3,SEED+44)*4+fbm(wx/300,wz/300,2,SEED+45)*3;
  function ss(x){return x*x*(3-2*x);}
  var isMain=isle.r>400;
  var mx=isle.cx+(isMain?55:-8);
  var mz=isle.cz+(isMain?-30:6);
  var dx=wx-mx,dz=wz-mz;
  var rd=Math.sqrt(dx*dx+dz*dz);
  var ang=Math.atan2(dz,dx);
  var R=isMain?310:100;
  var oval=1+0.20*Math.cos(ang*2+0.5)+0.07*Math.sin(ang*3-0.3);
  var edgeN=0.90+0.12*fbm(wx/200,wz/200,2,SEED+22);
  var RR=R*oval*edgeN;
  var t=Math.max(0,1-rd/Math.max(1,RR));
  var s=ss(t);
  var profile=Math.pow(s,1.10);
  var peak=isMain?64:22;
  var bumps=fbm(wx/52,wz/52,3,SEED+33);
  var hMtn=hPlain+profile*peak+(bumps-0.38)*9*profile;
  if(profile>0.22&&profile<0.58)hMtn+=Math.sin((profile-0.22)/0.36*Math.PI)*5;
  var rock=fbm(wx/20,wz/20,2,SEED+40);
  if(profile>0.42&&rock>0.72)hMtn+=(rock-0.72)*18;
  if(isMain){
    var dx2=wx-(mx+165),dz2=wz-(mz+115);
    var rd2=Math.sqrt(dx2*dx2+dz2*dz2);
    var t2=ss(Math.max(0,1-rd2/125));
    var h2=hPlain+t2*24+(fbm(wx/42,wz/42,2,SEED+51)-0.4)*5*t2;
    if(h2>hMtn)hMtn=hMtn*0.4+h2*0.6;
  }
  var h;
  if(d>0.80)h=hBeach;
  else if(d>0.52){var u=ss((d-0.52)/0.28);h=hPlain+(hBeach-hPlain)*u;}
  else{
    h=Math.max(hPlain,hMtn);
    if(d>0.44){var v=ss((d-0.44)/0.08);h=h+(hPlain-h)*v;}
  }
  var ef=Math.max(0,Math.min(1,(0.95-d)/0.18));ef=ef*ef*(3-2*ef);
  h=SEA_LEVEL+1+(h-SEA_LEVEL-1)*ef;
  return Math.max(SEA_LEVEL+1,Math.min(CHUNK_HEIGHT-8,h));
}
function getH(wx,wz){
  if(archipelago)return Atlas.at(wx,wz).h;
  var isl=getIsland(wx,wz);
  if(isl===0){var nearA=isleDistA(wx,wz),nearB=isleDistB(wx,wz),nearC=isleDistC(wx,wz),cd=Math.min(nearA,nearB,nearC)-1.0,t=Math.max(0,Math.min(1,(-cd)*4)),floor=SEA_LEVEL-6+Math.floor(fbm(wx/80,wz/80,2,SEED+999)*4);return Math.max(3,Math.floor(floor+(SEA_LEVEL-1-floor)*t));}
  if(isl===1)return Math.floor(getHForIsle(wx,wz,ISLE_A,isleDistA));
  if(isl===2)return Math.floor(getHForIsle(wx,wz,ISLE_B,isleDistB));
  return Math.floor(getHForIsle(wx,wz,ISLE_C,isleDistC));
}
function ckey(cx,cz){return cx+','+cz;}
function setBlockRaw(wx,wy,wz,type){if(wy<0||wy>=CHUNK_HEIGHT)return;var cx=Math.floor(wx/CHUNK_SIZE),cz=Math.floor(wz/CHUNK_SIZE),data=chunks.get(ckey(cx,cz));if(!data)return;var lx=((wx%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE,lz=((wz%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE;data[lx+CHUNK_SIZE*(wy+CHUNK_HEIGHT*lz)]=type;}

function getLakeCell(wx,wz){return{cx:Math.floor(wx/48)*48+24,cz:Math.floor(wz/48)*48+24};}
function isLake(wx,wz){if(archipelago)return Atlas.at(wx,wz).fresh;var biome=getBiome(wx,wz);if(biome==='ocean'||biome==='beach'||biome==='mountain')return false;var cell=getLakeCell(wx,wz);if(hash(cell.cx*3.1,cell.cz*2.7,SEED+4242)<0.70)return false;var h=getH(cell.cx,cell.cz);if(h<=SEA_LEVEL+2||h>SEA_LEVEL+40)return false;var radius=8+Math.floor(hash(cell.cx,cell.cz,SEED+1234)*8),dx=wx-cell.cx,dz=wz-cell.cz;return dx*dx+dz*dz<=radius*radius;}
function getLakeSurfaceY(wx,wz){var cell=getLakeCell(wx,wz),minH=999;for(var dx=-6;dx<=6;dx+=3)for(var dz=-6;dz<=6;dz+=3){var hh=getH(cell.cx+dx,cell.cz+dz);if(hh>SEA_LEVEL+2&&hh<minH)minH=hh;}return minH>SEA_LEVEL+2?minH-1:SEA_LEVEL+3;}
function lakeDepth(wx,wz){var cell=getLakeCell(wx,wz);return 1+Math.floor(hash(cell.cx,cell.cz,SEED+5678)*2);}


// ════════════════════════════════════════════════════════
//  GROTTE PRINCIPALE — labyrinthe sous l'île 1
// ════════════════════════════════════════════════════════
var CAVE_NET={ready:false,CELL:16,Y:8,H:4,open:{},conn:{},rooms:{},entrance:null,entrances:[],camps:[],safes:[],loots:[],campSpawns:[]};
var _caveFogW=280,_caveFogH=280;
var _caveFog=new Uint8Array(_caveFogW*_caveFogH);
var _caveFogB={wx0:-300,wx1:300,wz0:-400,wz1:120};
var _wasInCave=false;

function caveInRegion(wx,wz){
  if(!archipelago&&getIsland(wx,wz)!==1)return false;
  var d=isleDistA(wx,wz);
  return d<0.50&&d>0.18&&wz<90&&wz>-380&&wx>-300&&wx<300;
}
function _ck(cx,cz){return cx+','+cz;}

function initCaveNet(){
  if(CAVE_NET.ready)return;
  CAVE_NET.ready=true;
  var CELL=CAVE_NET.CELL, nodes=[];
  var cz0=Math.floor(-380/CELL),cz1=Math.floor(90/CELL);
  var cx0=Math.floor(-300/CELL),cx1=Math.floor(300/CELL);
  for(var cz=cz0;cz<=cz1;cz++)for(var cx=cx0;cx<=cx1;cx++){
    if(!caveInRegion(cx*CELL+8,cz*CELL+8))continue;
    nodes.push({cx:cx,cz:cz});
    CAVE_NET.open[_ck(cx,cz)]=false;
  }
  if(!nodes.length)return;
  var rng=Math.floor(SEED*9999+77777)&0x7fffffff;
  function rnd(){rng=(rng*1103515245+12345)&0x7fffffff;return rng/0x7fffffff;}
  // Entrée = cellule la plus au nord (proche du spawn)
  nodes.sort(function(a,b){return b.cz-a.cz;});
  var start=nodes[Math.floor(rnd()*Math.min(8,nodes.length))];
  var stack=[start];
  CAVE_NET.open[_ck(start.cx,start.cz)]=true;
  var dirs=[[0,1,'n','s'],[0,-1,'s','n'],[1,0,'e','w'],[-1,0,'w','e']];
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
  while(stack.length){
    var cur=stack[stack.length-1],k=_ck(cur.cx,cur.cz);
    if(!CAVE_NET.conn[k])CAVE_NET.conn[k]={n:0,s:0,e:0,w:0};
    var order=shuffle(dirs.slice()),found=false;
    for(var i=0;i<order.length;i++){
      var nx=cur.cx+order[i][0],nz=cur.cz+order[i][1],nk=_ck(nx,nz);
      if(CAVE_NET.open[nk]===undefined||CAVE_NET.open[nk])continue;
      CAVE_NET.open[nk]=true;
      if(!CAVE_NET.conn[nk])CAVE_NET.conn[nk]={n:0,s:0,e:0,w:0};
      CAVE_NET.conn[k][order[i][2]]=1;
      CAVE_NET.conn[nk][order[i][3]]=1;
      stack.push({cx:nx,cz:nz});found=true;break;
    }
    if(!found)stack.pop();
  }
  // Boucles extra (se perdre)
  for(var li=0;li<nodes.length;li++){
    if(rnd()>0.14)continue;
    var a=nodes[li],ak=_ck(a.cx,a.cz);
    if(!CAVE_NET.open[ak])continue;
    var d2=dirs[Math.floor(rnd()*4)],bk=_ck(a.cx+d2[0],a.cz+d2[1]);
    if(!CAVE_NET.open[bk])continue;
    CAVE_NET.conn[ak][d2[2]]=1;
    if(!CAVE_NET.conn[bk])CAVE_NET.conn[bk]={n:0,s:0,e:0,w:0};
    CAVE_NET.conn[bk][d2[3]]=1;
  }
  // 3 entrées extérieures, écartées (nord / sud / est)
  CAVE_NET.entrances=[];
  var opened=nodes.filter(function(n){return CAVE_NET.open[_ck(n.cx,n.cz)];});
  function pickEntrance(scoreFn){
    var best=null,bs=-1e9;
    for(var i=0;i<opened.length;i++){
      var n=opened[i],kk=_ck(n.cx,n.cz);
      if(CAVE_NET.rooms[kk]==='entrance')continue;
      var sc=scoreFn(n);
      if(sc>bs){bs=sc;best=n;}
    }
    return best;
  }
  var eN=pickEntrance(function(n){return n.cz*3-Math.abs(n.cx)*0.4;});
  var eS=pickEntrance(function(n){return -n.cz*3-Math.abs(n.cx)*0.4;});
  var eE=pickEntrance(function(n){return n.cx*3-Math.abs(n.cz)*0.25;});
  const doors=archipelago?Atlas.caves.map(([u,v])=>{
    const x=Atlas.X(u),z=Atlas.Z(v);
    return pickEntrance(n=>{
      const a=n.cx*CELL+8,b=n.cz*CELL+8;
      if(!getIsland(a,b)||getH(a,b)<=SEA_LEVEL+2)return -1e10;
      return -Math.hypot(a-x,b-z);
    });
  }):[eN,eS,eE];
  doors.forEach(function(e){
    if(!e)return;
    var kk=_ck(e.cx,e.cz);
    if(CAVE_NET.rooms[kk]==='entrance')return;
    CAVE_NET.rooms[kk]='entrance';
    CAVE_NET.entrances.push({cx:e.cx,cz:e.cz,wx:e.cx*CELL+8,wz:e.cz*CELL+8});
  });
  CAVE_NET.entrance=CAVE_NET.entrances[0]||{cx:start.cx,cz:start.cz,wx:start.cx*CELL+8,wz:start.cz*CELL+8};
  var dead=[],junct=[],hall=[];
  for(var ni=0;ni<nodes.length;ni++){
    var nd=nodes[ni],kk=_ck(nd.cx,nd.cz);
    if(!CAVE_NET.open[kk]||CAVE_NET.rooms[kk]==='entrance')continue;
    var c=CAVE_NET.conn[kk]||{},deg=(c.n?1:0)+(c.s?1:0)+(c.e?1:0)+(c.w?1:0);
    nd.deg=deg;
    if(deg<=1)dead.push(nd);
    else if(deg>=3)junct.push(nd);
    else hall.push(nd);
  }
  function take(arr,n,type,bucket){
    shuffle(arr);
    for(var i=0;i<n&&i<arr.length;i++){
      CAVE_NET.rooms[_ck(arr[i].cx,arr[i].cz)]=type;
      var rec={cx:arr[i].cx,cz:arr[i].cz,x:arr[i].cx*CELL+8,z:arr[i].cz*CELL+8,spawned:false};
      if(bucket)bucket.push(rec);
    }
    arr.splice(0,n);
  }
  take(dead,5,'loot',CAVE_NET.loots);
  take(dead,3,'safe',CAVE_NET.safes);
  take(junct,1,'camp',CAVE_NET.camps);
  CAVE_NET.campSpawns=CAVE_NET.camps.slice();
}

function caveCellInfo(wx,wz){
  initCaveNet();
  var CELL=CAVE_NET.CELL;
  var cx=Math.floor(wx/CELL),cz=Math.floor(wz/CELL);
  var k=_ck(cx,cz);
  if(!CAVE_NET.open[k])return null;
  return {cx:cx,cz:cz,k:k,room:CAVE_NET.rooms[k]||'corr',conn:CAVE_NET.conn[k]||{n:0,s:0,e:0,w:0},
    lx:((wx%CELL)+CELL)%CELL, lz:((wz%CELL)+CELL)%CELL};
}
function isCaveFloor(wx,wz){
  var info=caveCellInfo(wx,wz);if(!info)return false;
  var lx=info.lx,lz=info.lz,c=info.conn,room=info.room;
  var isRoom=room==='camp'||room==='safe'||room==='loot'||room==='entrance';
  if(isRoom){
    if(lx>=2&&lx<=13&&lz>=2&&lz<=13)return true;
  }
  var hw=2;
  var throughX=(lz>=8-hw&&lz<=8+hw)&&((c.w&&lx<=8)||(c.e&&lx>=8)||(lx>=8-hw&&lx<=8+hw));
  var throughZ=(lx>=8-hw&&lx<=8+hw)&&((c.s&&lz<=8)||(c.n&&lz>=8)||(lz>=8-hw&&lz<=8+hw));
  return throughX||throughZ;
}
function isSafeCave(wx,wz){
  var info=caveCellInfo(wx,wz);
  return !!(info&&info.room==='safe');
}
function playerInCave(){
  if(typeof player==='undefined')return false;
  var wx=Math.floor(player.pos.x),wz=Math.floor(player.pos.z);
  if(!isCaveFloor(wx,wz))return false;
  return player.pos.y<getH(wx,wz)-3;
}

function carveMainCave(data,idx,cx,cz,ox,oz){
  initCaveNet();
  var k=_ck(cx,cz);
  if(!CAVE_NET.open[k])return;
  var CS=CHUNK_SIZE,Y=CAVE_NET.Y,H=CAVE_NET.H;
  var info={room:CAVE_NET.rooms[k]||'corr',conn:CAVE_NET.conn[k]||{n:0,s:0,e:0,w:0}};
  var isRoom=info.room==='camp'||info.room==='safe'||info.room==='loot'||info.room==='entrance';
  function set(lx,y,lz,t){if(lx<0||lx>=CS||lz<0||lz>=CS||y<0||y>=CHUNK_HEIGHT)return;data[idx(lx,y,lz)]=t;}
  for(var lz=0;lz<CS;lz++)for(var lx=0;lx<CS;lx++){
    var wx=ox+lx,wz=oz+lz;
    if(!isCaveFloor(wx,wz))continue;
    var hSurf=getH(wx,wz);
    set(lx,Y-1,lz,info.room==='safe'?B_WOOD:(info.room==='loot'?B_STONE:B_GRAVEL));
    for(var y=Y;y<Y+H;y++){
      if(y>=hSurf-2)continue;
      set(lx,y,lz,B_AIR);
    }
    // minerai sur le plafond
    if(hash(wx,wz,SEED+9100)>0.92)set(lx,Y+H,lz,B_COAL);
    if(hash(wx,wz,SEED+9101)>0.97)set(lx,Y+H,lz,B_IRON);
  }

  // Décor selon la salle
  var room=info.room,c=info.conn;
  if(room==='safe'){
    for(var i=3;i<=12;i++){
      if(i===3||i===12){set(i,Y,3,B_FENCE);set(i,Y,12,B_FENCE);set(3,Y,i,B_FENCE);set(12,Y,i,B_FENCE);}
    }
    set(8,Y,8,B_CAMPFIRE);set(7,Y,8,B_GRILL);
    set(5,Y,5,B_BED);set(10,Y,5,B_CHEST);
    set(4,Y+1,4,B_TORCH);set(11,Y+1,4,B_TORCH);set(4,Y+1,11,B_TORCH);set(11,Y+1,11,B_TORCH);
    set(8,Y,10,B_CHEST);
  } else if(room==='camp'){
    set(8,Y,8,B_CAMPFIRE);
    set(5,Y,5,B_WOOD);set(5,Y+1,5,B_WOOD);set(5,Y+2,5,B_FENCE);
    set(11,Y,5,B_WOOD);set(11,Y+1,5,B_FENCE);
    set(5,Y,11,B_WOOD);set(5,Y+1,11,B_FENCE);
    set(11,Y,11,B_TENT);set(10,Y,11,B_TENT);
    set(9,Y,6,B_CHEST);
    set(4,Y+1,8,B_TORCH);
    set(6,Y,10,B_STUMP);set(12,Y,7,B_NETTLES);
  } else if(room==='loot'){
    set(8,Y,8,B_STONE);set(8,Y+1,8,B_CHEST);
    set(7,Y,8,B_STONE);set(9,Y,8,B_STONE);
    set(8,Y,7,B_IRON);set(8,Y,9,B_IRON);
    set(5,Y+1,5,B_TORCH);set(11,Y+1,11,B_TORCH);
    set(6,Y,6,B_MUSHROOM_BLOCK);
  } else if(room==='entrance'){
    set(8,Y,8,B_GRAVEL);set(7,Y,8,B_GRAVEL);set(8,Y,7,B_GRAVEL);set(9,Y,8,B_GRAVEL);
    set(4,Y+1,4,B_TORCH);set(11,Y+1,4,B_TORCH);set(4,Y+1,11,B_TORCH);set(11,Y+1,11,B_TORCH);
    set(6,Y,6,B_CHEST);
    if(archipelago){
      // Spirale praticable : dégager aussi le volume au-dessus de chaque marche.
      const surface=getH(ox+8,oz+8);
      for(let a=5;a<=10;a++)for(let b=5;b<=10;b++){
        for(let h=Y;h<surface+12;h++){
          if(a>=6&&a<=9&&b>=6&&b<=9||h>=surface)set(a,h,b,B_AIR);
        }
        if(a===5||b===5||a===10||b===10)set(a,surface-1,b,B_STONE);
      }
      const ring=[[6,6],[6,7],[6,8],[6,9],[7,9],[8,9],[9,9],[9,8],[9,7],[9,6],[8,6],[7,6]];
      for(let h=surface-1;h>=Y;h--){
        const [a,b]=ring[(surface-1-h)%12];
        set(a,h,b,B_STONE);
        if(h%5===0)set(a,h+1,b,B_TORCH);
      }
      for(const [a,b] of [[5,5],[5,10],[10,5],[10,10]]){
        set(a,surface,b,B_STONE);set(a,surface+1,b,B_TORCH);
      }
      set(4,Y,6,B_CHEST);
      return;
    }
    // Puits 3x3 + escalier + arche visible en surface
    var h0=getH(ox+8,oz+8);
    for(var sy=Y;sy<=h0+2;sy++){
      for(var ax=6;ax<=9;ax++)for(var az=6;az<=9;az++){
        if(ax>=7&&ax<=8&&az>=7&&az<=8)set(ax,sy,az,B_AIR);
      }
    }
    var drop=h0-Y;
    for(var i=0;i<drop;i++){
      var yy=Y+i, side=Math.floor(i/3)%4, o=i%3;
      var sx=8,sz=8;
      if(side===0){sx=6;sz=6+o;}
      else if(side===1){sx=6+o;sz=9;}
      else if(side===2){sx=9;sz=9-o;}
      else {sx=9-o;sz=6;}
      set(sx,yy,sz,B_STONE);
      if(i%3===0)set(sx,yy+1,sz,B_TORCH);
    }
    var hy=h0;
    for(var ax=5;ax<=10;ax++)for(var az=5;az<=10;az++){
      var ring=(ax===5||ax===10||az===5||az===10);
      var inner=(ax>=7&&ax<=8&&az>=7&&az<=8);
      if(ring){
        set(ax,hy,az,B_STONE);
        set(ax,hy+1,az,B_STONE);
        if((ax+az)%2===0)set(ax,hy+2,az,B_STONE);
      }
      if(inner){
        set(ax,hy,az,B_AIR);set(ax,hy+1,az,B_AIR);set(ax,hy+2,az,B_AIR);
      }
    }
    set(5,hy+2,5,B_TORCH);set(10,hy+2,5,B_TORCH);
    set(5,hy+2,10,B_TORCH);set(10,hy+2,10,B_TORCH);
    set(5,hy+3,7,B_TORCH);set(10,hy+3,8,B_TORCH);
  } else {
    // couloir : quelques champignons / gravats
    if(hash(cx,cz,SEED+9200)>0.7)set(8,Y,8,B_GRAVEL);
    if(hash(cx,cz,SEED+9201)>0.82)set(7,Y,9,B_MUSHROOM_BLOCK);
    if(hash(cx,cz,SEED+9202)>0.9)set(9,Y+1,7,B_TORCH);
  }
}

function worldToCaveFog(wx,wz){
  var b=_caveFogB;
  var fx=Math.floor((wx-b.wx0)/(b.wx1-b.wx0)*_caveFogW);
  var fz=Math.floor((wz-b.wz0)/(b.wz1-b.wz0)*_caveFogH);
  return{fx:Math.max(0,Math.min(_caveFogW-1,fx)),fz:Math.max(0,Math.min(_caveFogH-1,fz))};
}
function revealCaveFog(wx,wz,radius){
  var b=_caveFogB,ww=b.wx1-b.wx0,wh=b.wz1-b.wz0;
  var rPx=Math.ceil(radius/ww*_caveFogW), rPz=Math.ceil(radius/wh*_caveFogH);
  var fp=worldToCaveFog(wx,wz);
  for(var fz=fp.fz-rPz;fz<=fp.fz+rPz;fz++)for(var fx=fp.fx-rPx;fx<=fp.fx+rPx;fx++){
    if(fx<0||fx>=_caveFogW||fz<0||fz>=_caveFogH)continue;
    var nx=(fx-fp.fx)/Math.max(1,rPx),nz=(fz-fp.fz)/Math.max(1,rPz);
    if(nx*nx+nz*nz<=1)_caveFog[fz*_caveFogW+fx]=1;
  }
}

function renderCaveMap(){
  var canvas=document.getElementById('map-canvas'),ctx=canvas.getContext('2d'),W=400,H=400;
  canvas.width=W;canvas.height=H;
  var b=_caveFogB,ww=b.wx1-b.wx0,wh=b.wz1-b.wz0;
  function toS(wx,wz){return{sx:Math.floor((wx-b.wx0)/ww*W),sy:Math.floor((wz-b.wz0)/wh*H)};}
  var img=ctx.createImageData(W,H);
  for(var py=0;py<H;py++)for(var px=0;px<W;px++){
    var wx=Math.floor(b.wx0+px/W*ww),wz=Math.floor(b.wz0+py/H*wh);
    var ffx=Math.floor(px/W*_caveFogW),ffz=Math.floor(py/H*_caveFogH);
    var explored=_caveFog[ffz*_caveFogW+ffx]===1;
    var ii=(py*W+px)*4;
    if(!explored){img.data[ii]=4;img.data[ii+1]=4;img.data[ii+2]=8;img.data[ii+3]=255;continue;}
    var floor=isCaveFloor(wx,wz);
    if(!floor){img.data[ii]=18;img.data[ii+1]=16;img.data[ii+2]=14;img.data[ii+3]=255;continue;}
    var info=caveCellInfo(wx,wz);
    var r=info?info.room:'corr';
    var col=[70,68,62];
    if(r==='safe')col=[40,90,70];
    else if(r==='camp')col=[90,40,30];
    else if(r==='loot')col=[120,100,40];
    else if(r==='entrance')col=[60,80,110];
    img.data[ii]=col[0];img.data[ii+1]=col[1];img.data[ii+2]=col[2];img.data[ii+3]=255;
  }
  ctx.putImageData(img,0,0);
  // légende salles explorées
  function mark(list,color,label){
    for(var i=0;i<list.length;i++){
      var fp=worldToCaveFog(list[i].x,list[i].z);
      if(!_caveFog[fp.fz*_caveFogW+fp.fx])continue;
      var p=toS(list[i].x,list[i].z);
      ctx.fillStyle=color;ctx.fillRect(p.sx-3,p.sy-3,6,6);
      ctx.fillStyle='#ddd';ctx.font='9px monospace';ctx.fillText(label,p.sx+6,p.sy+3);
    }
  }
  mark(CAVE_NET.safes,'#4ecf8a','Refuge');
  mark(CAVE_NET.camps,'#e06040','Camp');
  mark(CAVE_NET.loots,'#e8c040','Trésor');
  if(CAVE_NET.entrance){
    var elist=CAVE_NET.entrances&&CAVE_NET.entrances.length?CAVE_NET.entrances:(CAVE_NET.entrance?[CAVE_NET.entrance]:[]);
    for(var ei=0;ei<elist.length;ei++){
      var ef=worldToCaveFog(elist[ei].wx,elist[ei].wz);
      if(!_caveFog[ef.fz*_caveFogW+ef.fx])continue;
      var ep=toS(elist[ei].wx,elist[ei].wz);
      ctx.fillStyle='#88aaff';ctx.beginPath();ctx.arc(ep.sx,ep.sy,6,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#cce';ctx.font='9px monospace';ctx.fillText('Entrée',ep.sx+8,ep.sy);
    }
  }
  var pp=toS(player.pos.x,player.pos.z);
  ctx.save();ctx.translate(pp.sx,pp.sy);ctx.rotate(player.yaw);
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath();ctx.fill();
  ctx.restore();
}


// Les variantes sont visuelles. Les outils et sauvegardes gardent B_WOOD et B_LEAF.
const treeStyles=new WeakMap();
function markTree(data,index,kind){
  let styles=treeStyles.get(data);
  if(!styles){styles=new Map();treeStyles.set(data,styles);}
  styles.set(index,kind);
}
function treePlan(x,z,ground,biome){
  const r=hash(x,z,SEED+764);
  // Chêne, bouleau, sapin, érable
  const kind=biome==='mountain'?2:r<.43?0:r<.70?1:r<.88?2:3;
  const height=[4,6,6,4][kind]+Math.floor(hash(x,z,SEED+11)*3);
  return {x,z,ground,kind,top:ground+height};
}
function naturalTree(x,z,h,biome){
  if(archipelago){const t=Atlas.at(x,z);if(t.path||t.wood)return;}
  if((biome==='forest'||biome==='plain')&&h>SEA_LEVEL&&h<CHUNK_HEIGHT-12&&
    hash(x*3.7,z*4.1,SEED+999)>(biome==='forest'?.975:.988))return treePlan(x,z,h,biome);
  if(biome==='mountain'&&h>SEA_LEVEL+5&&h<=SEA_LEVEL+(archipelago&&!Atlas.at(x,z).alpine?38:22)&&h<CHUNK_HEIGHT-16&&
    hash(x*2.9,z*3.7,SEED+888)>.990)return treePlan(x,z,h,biome);
}
function treeCrown({x,z,top,kind},emit){
  // Rayons par étage, du bas vers la pointe.
  const rings=[[2,3,3,2,1],[1,2,2,1,1,0],[3,1,2,1,1,0,0],[1,2,2,2,1]];
  const start=[-1,-1,-3,-1][kind],layers=rings[kind];
  const lean=hash(x,z,SEED+39)<.5?-1:1;
  for(let i=0;i<layers.length;i++){
    const y=top+start+i,r=layers[i];
    const shift=kind===0&&i>=3?lean:0;
    for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
      const d=a*a+b*b;
      if(d>r*r+1||(!r&&d))continue;
      if(d>r*r&&hash(x+a,z+b,SEED+41+i)<.55)continue;
      if(kind===2&&i===4&&d>1)continue;
      if(kind===1&&d>2&&a!==0&&b!==0)continue;
      emit(x+a+shift,y,z+b);
    }
  }
}
// Même hauteur au bord des lacs, y compris pour les arbres de la région voisine.
function shoreHeight(x,z,h){
  if(archipelago)return h;
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
    if(isLake(x+a,z+b))return Math.max(h,getLakeSurfaceY(x+a,z+b)+1);
  }
  return h;
}
function fillTreeCrowns(list,data,ox,oz){
  const size=CHUNK_SIZE;
  // Calculer uniquement les racines voisines susceptibles de déborder ici.
  for(let a=-3;a<size+3;a++)for(let b=-3;b<size+3;b++){
    if(a>=0&&a<size&&b>=0&&b<size)continue;
    const x=ox+a,z=oz+b;
    if(hash(x*3.7,z*4.1,SEED+999)<=.975&&hash(x*2.9,z*3.7,SEED+888)<=.990)continue;
    const h=getH(x,z);
    if(!archipelago&&h>SEA_LEVEL+2&&isLake(x,z))continue;
    const tr=naturalTree(x,z,shoreHeight(x,z,h),getBiome(x,z));
    if(tr)list.push(tr);
  }
  list.sort((a,b)=>a.x-b.x||a.z-b.z);
  for(const tr of list)treeCrown(tr,(x,y,z)=>{
    const a=x-ox,b=z-oz;
    if(a<0||b<0||a>=size||b>=size||y<0||y>=CHUNK_HEIGHT)return;
    const index=a+size*(y+CHUNK_HEIGHT*b);
    if(data[index]!==B_AIR)return;
    data[index]=B_LEAF;
    markTree(data,index,tr.kind);
  });
}

function genChunk(cx,cz){
  var key=ckey(cx,cz);if(chunks.has(key))return chunks.get(key);
  var data=new Uint8Array(CHUNK_SIZE*CHUNK_HEIGHT*CHUNK_SIZE);chunks.set(key,data);
  var CS=CHUNK_SIZE,CH=CHUNK_HEIGHT,ox=cx*CS,oz=cz*CS;
  function idx(x,y,z){return x+CS*(y+CH*z);}
  var treeList=[];
  for(var lx=0;lx<CS;lx++)for(var lz=0;lz<CS;lz++){
    var wx=cx*CS+lx,wz=cz*CS+lz,h=getH(wx,wz),biome=getBiome(wx,wz);
    var lake=!archipelago&&h>SEA_LEVEL+2&&isLake(wx,wz),lakeLevel=lake?getLakeSurfaceY(wx,wz):0,lakeBot=lake?lakeLevel-lakeDepth(wx,wz):0;
    if(lake){h=lakeBot;}
    else h=shoreHeight(wx,wz,h);
    var beach=biome==='beach'||(biome==='ocean'&&h>=SEA_LEVEL-1),snowLine=h>SEA_LEVEL+48,highMtn=biome==='mountain'&&h>SEA_LEVEL+22;
    const terrain=archipelago?Atlas.at(wx,wz):null;
    if(terrain){
      snowLine=terrain.massif?terrain.snow:terrain.alpine&&h>SEA_LEVEL+58;
      highMtn=biome==='mountain'&&(terrain.alpine?h>SEA_LEVEL+30:h>SEA_LEVEL+36);
    }
    var surfNoise=hash(wx*3.7+5,wz*2.9+7,SEED+42);
    // Un tableau neuf est déjà rempli d'air au-dessus du terrain.
    const filled=lake?Math.max(h,lakeLevel+1):Math.max(h,SEA_LEVEL);
    for(var y=0;y<filled;y++){
      var b=B_AIR;
      if(y===0)b=B_STONE;
      else if(y<h){
        if(y>=h-1){if(beach)b=B_SAND;else if(lake)b=B_GRAVEL;else if(snowLine)b=B_SNOW;else if(terrain&&terrain.massif&&highMtn)b=surfNoise>.18?B_STONE:B_GRAVEL;else if(highMtn){b=(terrain?terrain.alpine&&h>SEA_LEVEL+44:h>SEA_LEVEL+28)&&surfNoise>0.32?B_SNOW:(surfNoise>0.38?B_STONE:B_GRAVEL);}else if(biome==='mountain')b=surfNoise>0.62?B_STONE:(surfNoise>0.38?B_GRAVEL:B_GRASS);else b=B_GRASS;}
        else if(y>=h-2){if(beach)b=B_SAND;else if(lake)b=B_GRAVEL;else if(snowLine||highMtn)b=hash(wx*1.3,wz*2.1+y,SEED+90)>0.35?B_STONE:B_GRAVEL;else b=B_DIRT;}
        else if(y>=h-6){if(beach||lake)b=B_SAND;else if(highMtn||biome==='mountain'){var fn=hash(wx*1.7+y*0.3,wz*2.3+y*0.2,SEED+91);b=fn>0.42?B_STONE:fn>0.18?B_GRAVEL:B_DIRT;}else b=B_DIRT;}
        else{b=B_STONE;var vn=hash(wx+y*3.1,wz*4.3+y,SEED+77);if(vn>0.88)b=B_COAL;else if(vn>0.82)b=B_GRAVEL;if(hash(wx*5+y,wz*3,SEED+33)>0.89&&y<h-8&&y>3)b=B_IRON;}
      }else if(y>=h&&y<SEA_LEVEL)b=B_WATER;
      else if(lake&&y>=h&&y<=lakeLevel)b=B_WATER;
      data[idx(lx,y,lz)]=b;
    }
    if(terrain){
      const site=terrain;
      if(site.wood){
        // Tablier continu, piles et eau sous les ponts.
        for(let y=14;y<20;y++)data[idx(lx,y,lz)]=site.post?B_WOOD:B_WATER;
        data[idx(lx,20,lz)]=B_WOOD;
        if(site.post)data[idx(lx,21,lz)]=B_FENCE;
        continue;
      }
      if(site.fall>20){for(let y=h;y<site.fall;y++)data[idx(lx,y,lz)]=B_WATER;continue;}
      if(site.massif&&highMtn&&!site.path)continue;
      if(site.path){
        data[idx(lx,h-1,lz)]=site.massif&&h>50?B_GRAVEL:surfNoise>.74?B_GRAVEL:B_SAND;
        continue;
      }
    }
    if(lake)continue;
    if(!archipelago&&biome==='mountain'&&h>SEA_LEVEL+12){
      var rn=hash(wx*2.3,wz*1.7,SEED+500);
      if(rn>(highMtn?0.58:0.78)){var rh=1+Math.floor(rn*(highMtn?5:2));for(var ry=h;ry<h+rh&&ry<CH;ry++)if(lx>=0&&lx<CS&&lz>=0&&lz<CS)data[idx(lx,ry,lz)]=snowLine?B_SNOW:B_STONE;
        var dirs2=[[1,0],[-1,0],[0,1],[0,-1]];for(var di3=0;di3<dirs2.length;di3++){var nlx=lx+dirs2[di3][0],nlz=lz+dirs2[di3][1];if(nlx>=0&&nlx<CS&&nlz>=0&&nlz<CS){var nh2=getH(ox+nlx,oz+nlz);if(hash(ox+nlx,oz+nlz,SEED+501)>0.5)data[idx(nlx,nh2,nlz)]=B_GRAVEL;}}}
    }
    const tree=naturalTree(wx,wz,h,biome);
    if(tree){
      treeList.push(tree);
      for(let y=h;y<tree.top;y++){
        const at=idx(lx,y,lz);
        data[at]=B_WOOD;
        markTree(data,at,tree.kind);
      }
      continue;
    }
    // Plantes sauvages — rares pour forcer la recherche
    if(!beach&&!lake&&h>SEA_LEVEL&&h<CHUNK_HEIGHT-2){
      if(biome==='forest'&&hash(wx*5.3,wz*4.7,SEED+6000)>0.993){
        data[idx(lx,h,lz)]=B_BERRY_BUSH;}
      if((biome==='forest'||biome==='mountain')&&hash(wx*6.1,wz*5.3,SEED+6001)>0.994){
        data[idx(lx,h,lz)]=B_MUSHROOM_BLOCK;}
      if((biome==='forest'||biome==='plain')&&hash(wx*7.3,wz*8.1,SEED+6002)>0.997){
        data[idx(lx,h,lz)]=B_HERB_BLOCK;}
      if(biome==='forest'&&hash(wx*8.7,wz*9.3,SEED+6003)>0.987){
        data[idx(lx,h,lz)]=B_NETTLES;}
    }
  }
  fillTreeCrowns(treeList,data,ox,oz);
  var chunkCX=cx*CS+8,chunkCZ=cz*CS+8;
  initCaveNet();
  carveMainCave(data,idx,cx,cz,ox,oz);
  if(getIsland(chunkCX,chunkCZ)>0 && !CAVE_NET.open[_ck(cx,cz)]){
    // Grottes secondaires (hors labyrinthe principal)
    for(var lx2=0;lx2<CS;lx2++)for(var lz2=0;lz2<CS;lz2++){
      var wx2=ox+lx2,wz2=oz+lz2;
      var hSurf=getH(wx2,wz2);
      // Niveaux de caverne : bas (25%), milieu (50%), profond (15%)
      var caveLevels=[Math.floor(hSurf*0.25),Math.floor(hSurf*0.50),Math.floor(hSurf*0.15)];
      for(var ci=0;ci<3;ci++){
        var cy=caveLevels[ci];if(cy<4||cy>hSurf-8)continue;
        var caveThresh=ci===2?0.72:0.65; // grottes profondes plus rares
        if(fbm(wx2/30.0,cy/12.0+wz2/30.0,3,SEED+3000+ci*500)<caveThresh)continue;
        // Creuser une chambre de 2-4 blocs de hauteur
        var caveH=2+Math.floor(hash(wx2,cy,wz2+SEED)*3);
        for(var tw=-2;tw<=2;tw++)for(var th=0;th<caveH;th++){
          var tyy=cy+th;if(tyy<2||tyy>=hSurf-2)continue;
          var tlx=lx2+tw;
          if(Math.abs(tw)===2&&Math.random()<0.5)continue; // bords irréguliers
          if(tlx>=0&&tlx<CS){
            var blk=data[idx(tlx,tyy,lz2)];
            if(blk===B_STONE||blk===B_COAL||blk===B_IRON||blk===B_GRAVEL)data[idx(tlx,tyy,lz2)]=B_AIR;
          } else setBlockRaw(wx2+tw,tyy,wz2,B_AIR);
        }
        // Sol de la grotte : gravier + charbon + fer occasionnel
        if(lx2>=0&&lx2<CS){
          if(cy>0&&(data[idx(lx2,cy-1,lz2)]===B_STONE||data[idx(lx2,cy-1,lz2)]===B_AIR))
            data[idx(lx2,cy-1,lz2)]=B_GRAVEL;
          // Veines de minerai sur les murs
          if(cy+caveH<hSurf-1){
            var oreRoll=hash(lx2*3.7,cy+lz2*2.1,SEED+4444);
            if(oreRoll>0.85&&lx2<CS)data[idx(lx2,cy+caveH,lz2)]=B_COAL;
            if(oreRoll>0.95&&lx2<CS)data[idx(lx2,cy+caveH,lz2)]=B_IRON; // fer en profondeur
          }
          // Coffre rare dans les grottes profondes
          if(ci===2&&hash(lx2*5.3,cy*7.1,wz2*3.9+SEED)>0.98&&lx2<CS){
            data[idx(lx2,cy,lz2)]=B_CHEST;
          }
        }
      }
    }
  }
  if(archipelago&&!genChunk._villages){
    genChunk._villages=Atlas.camps.map(([u,v],plan)=>{
      const x=Atlas.X(u),z=Atlas.Z(v);
      return {x,z,plan,h:getH(x,z)-1,name:villagePlans[plan].name};
    });
  }
  if(!genChunk._villages){
    genChunk._villages=[];
    function addVillages(isleId,need,ocx,ocz,rMin,rMax,sep){
      var added=0;
      for(var vt=0;vt<90&&added<need;vt++){
        var va=(SEED*6.28+isleId*2.094+vt*0.21+added*2.1)%(Math.PI*2);
        var vr=rMin+hash(isleId,vt,SEED+333)*(rMax-rMin);
        var vwx2=Math.floor(ocx+Math.cos(va)*vr),vwz2=Math.floor(ocz+Math.sin(va)*vr);
        if(getIsland(vwx2,vwz2)!==isleId)continue;
        var vb2=getBiome(vwx2,vwz2);
        if(isleId===1){if(vb2!=='plain'&&vb2!=='forest')continue;}
        else{if(vb2==='ocean'||vb2==='beach')continue;}
        var vh2=getH(vwx2,vwz2);
        if(vh2<SEA_LEVEL+2||vh2>SEA_LEVEL+30)continue;
        var tooClose=false;
        for(var vc=0;vc<genChunk._villages.length;vc++){
          var ddx=genChunk._villages[vc].x-vwx2,ddz=genChunk._villages[vc].z-vwz2;
          if(ddx*ddx+ddz*ddz<sep*sep){tooClose=true;break;}
        }
        if(tooClose)continue;
        genChunk._villages.push({x:vwx2,z:vwz2,h:vh2});added++;
      }
      if(added<need){
        var vwx2=Math.floor(ocx+(hash(isleId,8,SEED)-0.5)*rMin*0.5);
        var vwz2=Math.floor(ocz+(hash(isleId,9,SEED)-0.5)*rMin*0.5);
        var vh2=getH(vwx2,vwz2);
        if(vh2>SEA_LEVEL+1)genChunk._villages.push({x:vwx2,z:vwz2,h:Math.max(vh2,SEA_LEVEL+3)});
      }
    }
    addVillages(1,3,ISLE_A.cx,ISLE_A.cz,250,540,170);
    addVillages(2,1,ISLE_B.cx,ISLE_B.cz,40,110,80);
    addVillages(3,1,ISLE_C.cx,ISLE_C.cz,40,110,80);
    const first=Math.floor(hash(11,33,SEED)*villagePlans.length);
    genChunk._villages.forEach((v,i)=>{
      v.plan=(i+first)%villagePlans.length;
      v.name=villagePlans[v.plan].name;
    });
  }
  for(var vi2=0;vi2<genChunk._villages.length;vi2++){var vill=genChunk._villages[vi2],villCx=Math.floor(vill.x/CS),villCz=Math.floor(vill.z/CS);if(Math.abs(cx-villCx)<=2&&Math.abs(cz-villCz)<=2)genVillage(data,idx,cx,cz,villCx,villCz,vill.x,vill.h,vill.z,vill.plan);}
  const sites=genChunk._villages;
  if(!sites.ruins)sites.ruins=ruinSites(sites);
  const ruin=sites.ruins.get(key);
  if(ruin)genRuin(data,idx,ruin.h,cx,cz,ruin.kind);
  Airwreck.generate(data,ox,oz,idx);
  // Appliquer les blocs modifiés (sauvegarde) sur ce chunk
  if(_modifiedBlocks){
    var cs2=CHUNK_SIZE,ch2=CHUNK_HEIGHT;
    var x0=cx*cs2,z0=cz*cs2,x1=x0+cs2,z1=z0+cs2;
    for(var _mk in _modifiedBlocks){
      var _mp=_mk.split(',');
      var _mx=parseInt(_mp[0]),_my=parseInt(_mp[1]),_mz=parseInt(_mp[2]);
      if(_mx>=x0&&_mx<x1&&_mz>=z0&&_mz<z1&&_my>=0&&_my<ch2){
        var _lx2=_mx-x0,_lz2=_mz-z0;
        const at=_lx2+cs2*(_my+ch2*_lz2);
        treeStyles.get(data)?.delete(at);
        campParts.get(data)?.delete(at);
        data[at]=_modifiedBlocks[_mk];
      }
    }
  }
  // Les maillages déjà présents ont pu traiter cette région comme du vide.
  // Une seule actualisation par voisin, même si plusieurs régions arrivent.
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
    const near=chunkMeshes.get(ckey(cx+dx,cz+dz));
    if(near)near.userData.refreshBorder=true;
  }
  return data;
}

// Coordonnées des abris, sens de l'ouverture, type de toit et demi-longueur.
// Les trois premiers abris de chaque camp contiennent les coffres.
const villagePlans=[
  {name:'Les Os suspendus',
    huts:[[-7,-4,1,0,2],[5,-7,0,1,2],[8,3,3,0,2],[-5,7,2,1,2]],
    fires:[[0,1]], idols:[[-3,-2],[2,-3],[4,1],[-3,4],[2,5]], racks:[[-10,2,1]]},
  {name:'Les Séchoirs',
    huts:[[-8,4,1,1,2],[0,-8,0,0,3],[8,-3,3,1,2],[6,7,2,0,2]],
    fires:[[-3,-2],[4,2]], idols:[[-6,9],[3,10]], racks:[[-4,3,1],[0,2,1],[8,2,0],[-8,-5,0]]},
  {name:'La Longue Hutte',
    huts:[[-6,-1,1,0,5],[5,-7,0,1,2],[7,4,3,0,2],[-4,8,2,1,2]],
    fires:[[0,0]], idols:[[-1,-5],[2,6],[-9,6]], racks:[[3,-2,1],[7,10,0]]},
  {name:'Les Trois Brasiers',
    huts:[[0,-8,0,2,2],[-8,3,1,2,2],[8,3,3,2,2],[-7,-6,1,1,2],[8,-6,3,1,2]],
    fires:[[-4,-2],[4,-2],[0,5]], idols:[[0,0],[-4,8],[4,8]], racks:[[-9,9,0]]},
  {name:'La Fourche',
    huts:[[-8,-5,1,0,3],[-7,6,1,1,2],[7,-5,3,2,2],[8,6,3,0,2]],
    fires:[[-3,1],[5,0]], idols:[[0,-8],[-1,8],[2,9]], racks:[[-4,-5,1],[4,5,1]]}
];
const campParts=new WeakMap();
const campAxes=[[0,1],[1,0],[0,-1],[-1,0]];
function genVillage(data,idx,cx,cz,vcx,vcz,vwx,vh,vwz,kind=0){
  const plan=villagePlans[kind],size=CHUNK_SIZE;
  const turn=Math.floor(hash(vwx,vwz,SEED+710)*4);
  const [az,ax]=campAxes[turn];
  const ox=vwx-cx*size,oz=vwz-cz*size;
  if(ox< -16||oz< -16||ox>=size+16||oz>=size+16)return;
  const parts=new Map();
  campParts.set(data,parts);
  function put(x,h,z,id,detail){
    const a=ox+ax*x-az*z,b=oz+az*x+ax*z,y=vh+h;
    if(a<0||b<0||a>=size||b>=size||y<0||y>=CHUNK_HEIGHT)return;
    const at=idx(a,y,b);
    treeStyles.get(data)?.delete(at);
    data[at]=id;
    parts.delete(at);
    if(detail)parts.set(at,{...detail,x:cx*size+a+.5,y,z:cz*size+b+.5,dir:(detail.dir-turn+4)%4});
  }
  // Clairière et sentiers usés autour des feux, sans contour rectiligne.
  for(let a=0;a<size;a++)for(let b=0;b<size;b++){
    const x=(a-ox)*ax+(b-oz)*az,z=(b-oz)*ax-(a-ox)*az;
    const noise=hash(x,z,SEED+29),r=Math.hypot(x,z);
    if(r>14+noise*1.6)continue;
    const ground=getH(a+cx*size,b+cz*size);
    for(let y=ground-1;y<vh;y++)put(x,y-vh,z,B_DIRT);
    for(let y=vh+1;y<=Math.max(vh+16,ground+12)&&y<CHUNK_HEIGHT;y++){
      if(data[idx(a,y,b)]!==B_AIR)put(x,y-vh,z,B_AIR);
    }
    const worn=plan.fires.some(([i,j])=>Math.hypot(i-x,j-z)<2+noise*2)||
      Math.abs(x-1.6*Math.sin(z*.45))<1+noise||plan.huts.some(([i,j])=>Math.hypot(i-x,j-z)<3.2);
    put(x,0,z,worn?(noise>.82?B_GRAVEL:B_DIRT):noise<.18?B_DIRT:B_GRASS);
    if(!worn&&r>11&&noise>.93)put(x,1,z,noise>.975?B_STUMP:B_NETTLES);
  }
  plan.huts.forEach(([x,z,dir,shape,d],i)=>{
    const [dx,dz]=campAxes[dir];
    // Le poteau arrière porte le modèle. Les côtés sont des clôtures destructibles.
    put(x-d*dx,1,z-d*dz,B_FENCE,{type:'hut',dir,shape,d,shade:(kind+i)%3});
    for(const side of [-2,2])for(let t=-d;t<=d;t++)
      put(x+side*dz+t*dx,1,z-side*dx+t*dz,B_FENCE,{type:'rail',dir,first:t===-d,last:t===d});
    for(const a of [-1,1])put(x+a*dz-d*dx,1,z-a*dx-d*dz,B_FENCE);
    put(x-dx,1,z-dz,i<3?B_CHEST:B_BED);

  });
  for(const [x,z] of [[-3,11],[3,12],[-4,-11],[5,-11]]){
    put(x,1,z,B_FENCE);put(x,2,z,B_TORCH);
  }
  for(const [x,z] of plan.fires){
    put(x,1,z,B_CAMPFIRE,{type:'fire',dir:0});
    if(x===plan.fires[0][0])put(x+1,1,z,B_GRILL);
    for(const [i,j] of [[-2,1],[1,-2]])put(x+i,1,z+j,B_STUMP);
  }
  for(const [x,z] of plan.idols)put(x,1,z,B_FENCE,{type:'idol',dir:0});
  for(const [x,z,dir] of plan.racks){
    const [dx,dz]=campAxes[dir];
    put(x-dz,1,z+dx,B_FENCE,{type:'rack',dir});
    put(x+dz,1,z-dx,B_FENCE);
  }
  if(!genChunk._villageSpawns)genChunk._villageSpawns=[];
  if(cx===vcx&&cz===vcz&&!genChunk._villageSpawns.some(v=>v.x===vwx&&v.z===vwz))
    genChunk._villageSpawns.push({x:vwx,z:vwz,h:vh,spawned:false});
}

// Bois brut, chaume, cuir, os et liens dans un atlas commun aux cinq sites.
const campArt=(()=>{
  let atlas;
  function texture(){
    if(atlas)return atlas;
    const cv=document.createElement('canvas');cv.width=cv.height=128;
    const c=cv.getContext('2d');
    const colors=[[107,69,41],[183,142,78],[118,109,56],[139,83,49],
      [228,209,161],[46,30,24],[165,48,30],[189,156,98],[110,51,35],[121,122,104],
      [124,99,73],[76,130,41],[85,79,63],[167,98,57],[104,123,128]];
    colors.forEach((rgb,i)=>{
      for(let y=0;y<32;y++)for(let x=0;x<32;x++){
        const straw=i>=1&&i<=3;
        const t=hash(x,y,i),strand=hash(x,Math.floor(y/9),i+41);
        if(straw&&y>26+Math.floor(hash(x,0,i)*6))continue;
        let f=.73+.34*t+.16*strand;
        if(straw)f+=.46*strand-.23-.18*(y%10)/10;
        if(i===10||i===12)f+=.37*hash(x,4,8)-.25;
        if(i===11)f+=.6*hash(x>>2,y>>2,9)-.23;
        if(i===13&&((x+y)%23<2||x<2))f*=.55;
        if(i===14)f+=.22*Math.sin(x*1.5)-.25*hash(x>>2,y>>3,6);
        if(i===0)f+=.42*hash(x,1,6)-.21;
        if(i===7&&((y+x)%5===0))f-=.23;
        if(i===8&&Math.abs(x-16)>13+t*3)continue;
        c.fillStyle='rgb('+rgb.map(v=>Math.round(f*v)).join(',')+')';
        c.fillRect(i%4*32+x,Math.floor(i/4)*32+y,1,1);
      }
    });
    atlas=new THREE.CanvasTexture(cv,'bark');
    return atlas;
  }
  function draw(bucket,part){
    const {x,y,z,dir,d,shape,shade}=part,[dx,dz]=campAxes[dir];
    const rand=n=>hash(x+n,z,SEED+87);
    function face(tile,a,b,c,e,light=1){
      const m=bucket(-2,'camp'),q=m.cnt;
      for(const [u,h,v] of [a,b,c,e]){
        m.pos.push(x+dz*u+dx*v,y+h,z-dx*u+dz*v);
        m.br.push(light);
      }
      const l=(tile%4)*.25+.004,t=Math.floor(tile/4)*.25+.004;
      m.uv.push(l,t+.242,l+.242,t+.242,l+.242,t,l,t);
      m.idx.push(q,q+1,q+2,q,q+2,q+3);m.cnt+=4;
    }
    // Poutres à section carrée, orientées entre deux points.
    function beam(a,b,w,tile=0,depth=w){
      const [i,j,k]=b.map((v,n)=>v-a[n]),len=Math.hypot(i,j,k),r=Math.hypot(i,k);
      const u=r?[k/r,0,-i/r]:[1,0,0];
      const v=[j*u[2]/len,(k*u[0]-i*u[2])/len,-j*u[0]/len];
      function ring(p){
        return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>p.map((val,n)=>val+(s*w*u[n]+t*depth*v[n])*.5));
      }
      const base=ring(a),top=ring(b);
      for(let n=0;n<4;n++){
        const next=(n+1)%4;
        face(tile,base[n],base[next],top[next],top[n],n%2?.83:1);
      }
      face(tile,...top);face(tile,...base,.72);
    }
    function skull(a,h,b){
      beam([a,h-.13,b],[a,h+.23,b],.46,4,.37);
      beam([a,h-.24,b+.04],[a,h-.1,b+.04],.29,4,.29);
      for(const side of [-1,1]){
        const i=a+side*.115;
        beam([i,h-.045,b+.19],[i,h+.09,b+.19],.13,5,.026);
      }
      beam([a,h-.14,b+.19],[a,h-.065,b+.19],.065,5,.025);
    }
    if(part.type==='ruin')return drawRuin(shape,beam,face,rand);
    if(part.type==='rail'){
      beam([0,0,0],[.04,1.15,0],.115);
      for(const h of [.39,.81])beam([0,h,part.first?0:-.5],[0,h,part.last?0:.5],.083);
      beam([.02,.76,0],[.02,.89,0],.15,7);
      return;
    }
    if(part.type==='fire'){
      for(let j=0;j<10;j++){
        const a=j*.62832,i=.53*Math.cos(a),k=.53*Math.sin(a);
        beam([i,0,k],[i,.13+.12*rand(j),k],.23,9);
        if(j%2===0)beam([i*.8,.08,k*.8],[i*.12,.72,k*.12],.14);
      }
      return;
    }
    if(part.type==='idol'){
      const h=2.4+rand(2)*1.5;
      beam([0,0,0],[0,h+.25,0],.17);
      for(const s of [-1,1]){
        beam([0,h-1,0],[s*.86,h+.12,0],.105);
        beam([s*.74,h-.04,0],[s*.79,h+.43,0],.07,4);
        beam([s*.51,h-.38,0],[s*.51,h-1.1,0],.033,7);
        beam([s*.51,h-1.1,0],[s*.54,h-.83,0],.1,4);
      }
      beam([0,h-1.2,0],[0,h-.86,0],.24,6);
      skull(0,h,.17);
      if(rand(1)>.55){
        beam([-.7,h-1.6,0],[.7,h-1.6,0],.09);
        for(const a of [-.57,.57]){
          beam([a,h-1.6,0],[a,h-2,0],.035,7);
          skull(a,h-2,.01);
        }
      }
      return;
    }
    if(part.type==='rack'){
      for(const u of [0,2])for(const s of [-1,1])beam([u,0,s*.52],[u,2.38,-s*.13],.115);
      beam([-.32,1.98,0],[2.32,1.98,0],.14);
      for(let j=0;j<5;j++){
        const a=.27+j*.36,h=.53+rand(j)*.57;
        beam([a,2.08,0],[a,1.61,0],.045,7);
        beam([a,h,0],[a,1.66,0],.15+rand(8+j)*.11,j===2?4:8,.12);
      }
      return;
    }
    const end=2*d,high=shape===2?5.4:shape===1?3.5:4.65;
    beam([0,0,0],[0,high,shape===2?d:0],.19);
    for(const side of [-1,1]){
      const eave=shape===1?(side<0?1.18:2.84):1.24;
      for(const v of [0,end]){
        beam([side*2,0,v],[side*2,eave+.14,v],.16);
        const tip=shape===2?d:v;
        beam([side*2.35,eave-.36,v],[0,high,tip],.155);
        beam([side*2,eave-.2,v],[side*2,eave+.08,v],.21,7);
      }
      beam([side*2,eave,0],[side*2,eave,end],.15);
      // Bardeaux superposés, frange découpée et faîtage irrégulier.
      for(let row=0;row<4;row++){
        const count=d*2+1;
        function roof(t,p){
          const v=(p-.5)*(end+1.25)*(shape===2?1-t*.94:1);
          return [side*(2.45*(1-t)+.05*row),eave-.33+(high-eave+.33)*t,d+v];
        }
        for(let j=0;j<count;j++){
          const a=j/count,b=(j+1.04)/count,lo=row*.25-.08*rand(j+row*5),hi=(row+1)*.25+.015;
          face(1+shade,roof(lo,a),roof(lo,b),roof(hi,b),roof(hi,a),.79+rand(j+side*7)*.21);
        }
      }
      if(shape===2){
        for(const v of [0,end]){
          const u=v===0?0:side*1.25;
          face(1+shade,[side*2.39,.94,v],[u,.94,v],[0,high,d],[side*.14,high,d],.78);
        }
      }
    }
    if(shape!==2){
      beam([0,high,-.84],[0,high,end+.85],.23);
      for(let j=-2;j<=2;j++){
        const a=j*.78;
        beam([a,0,0],[a,high-Math.abs(a)*1.48,0],.22);
      }
      face(8,[-1.85,.1,0],[1.85,.1,0],[1.55,2.16,0],[-1.55,2.16,0],.74);
      for(const s of [-1,1])beam([s*.72,high-1,end],[s*-.44,high+.64,end],.12);
      beam([0,high-.6,end],[0,high-.19,end],.25,7);
      skull(0,high-.38,end+.19);
    }else{
      for(const s of [-1,1])beam([0,high-.44,d],[s*.49,high+.78,d],.14);
      beam([0,high-.31,d],[0,high+.21,d],.31,6);
    }
  }
  return {draw,texture};
})();
// Garder les sites déjà présents, puis compléter les îles qui en ont moins de six.
// L'ordre dépend de la graine et non de l'ordre de chargement des régions.
function ruinSites(villages){
  if(archipelago)return new Map(Atlas.shelters.map(([u,v],kind)=>{
    const x=Math.floor(Atlas.X(u)/16),z=Math.floor(Atlas.Z(v)/16);
    return [ckey(x,z),{kind,h:getH(16*x+8,16*z+8)}];
  }));
  const sites=[],reserve=[],size=CHUNK_SIZE;
  const radius=Math.ceil(ISLE_A.r*1.15/size)+1;
  for(let cx=-radius;cx<=radius;cx++)for(let cz=-radius;cz<=radius;cz++){
    const score=hash(cx*1.7,cz*2.3,SEED+9999);
    if(score<=.98)continue;
    const x=cx*size+8,z=cz*size+8;
    if(getIsland(x,z)!==1||villages.some(v=>(v.x-x)**2+(v.z-z)**2<90*90))continue;
    const h=getH(x,z);
    if(h<=SEA_LEVEL+2||h>=SEA_LEVEL+30)continue;
    const site={cx,cz,x,z,h,score};
    if(score>.9978)sites.push(site);
    else if(!isLake(x,z)&&x*x+z*z>80*80)reserve.push(site);
  }
  reserve.sort((a,b)=>b.score-a.score);
  for(const site of reserve){
    if(sites.length>=6)break;
    if(sites.every(s=>(site.x-s.x)**2+(site.z-s.z)**2>=64*64))sites.push(site);
  }
  const first=Math.floor(hash(781,33,SEED)*6);
  sites.sort((a,b)=>b.score-a.score);
  return new Map(sites.map((s,i)=>[ckey(s.cx,s.cz),{h:s.h,kind:(first+i)%6}]));
}

function genRuin(data,idx,rh,cx,cz,kind){
  // L'ancien générateur plaçait le coffre au milieu d'un carré commençant en 6,6.
  const span=5+Math.floor(hash(6,6,SEED+777)*4);
  const oldType=Math.floor(hash(6*2.3,6*1.7,SEED+888)*3);
  const center=6+Math.floor((oldType===2?Math.min(span,6):span)/2);
  const chestY=oldType===1?1:0,chestZ=oldType===1?1:0;
  const dir=Math.floor(hash(cx,cz,SEED+5831)*4),[dx,dz]=campAxes[dir];
  const ax=center,az=center+chestZ;
  const local=(u,h,v)=>idx(ax+dz*u+dx*v,rh+h,az-dx*u+dz*v);
  const noise=(u,v,n)=>hash(cx*16+u,cz*16+v,SEED+n);
  function put(u,h,v,id){
    const at=local(u,h,v);
    treeStyles.get(data)?.delete(at);
    data[at]=id;
  }
  // Irrégularités du sol autour du plancher, passage libre face au coffre.
  for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){
    if(u*u+v*v>18&&v!==4)continue;
    const wx=cx*16+ax+dz*u+dx*v,wz=cz*16+az-dx*u+dz*v;
    const ground=getH(wx,wz);
    for(let y=ground-1;y<rh-1;y++)put(u,y-rh,v,B_DIRT);
    for(let y=rh;y<=Math.max(ground+12,rh+8)&&y<CHUNK_HEIGHT;y++)
      if(data[local(u,y-rh,v)])put(u,y-rh,v,B_AIR);
    const n=noise(u,v,17),inside=Math.abs(u)<=2&&Math.abs(v)<=2;
    put(u,-1,v,inside?(n<.22?B_GRAVEL:B_DIRT):(n<.78?B_GRASS:B_DIRT));
    if(!inside&&Math.abs(u)>1&&n<.22)put(u,0,v,n<.06?B_MUSHROOM_BLOCK:B_NETTLES);
  }
  const posts=[
    [[-2,-2],[-2,2],[2,-2],[2,1]],
    [[-2,-2],[2,-2],[2,2]],
    [[-2,-2],[-2,1],[2,2],[2,-2]],
    [[-2,-2],[2,-2],[-2,2],[2,2]],
    [[-2,-2],[-2,1],[2,-2]],
    [[-2,-2],[-2,1],[2,-2],[2,1]]
  ];
  for(const [u,v] of posts[kind])put(u,0,v,B_FENCE);
  if(kind===0||kind===4){
    const walls=kind===0?[2,1,1,1,5]:[3,3,2,2,1];
    walls.forEach((height,i)=>{
      for(let y=0;y<height;y++)put(i-2,y,-2,B_STONE);
    });
    if(kind===4)for(let v=-1;v<=2;v++)for(let y=0;y<3-Math.ceil((v+1)*.7);y++)put(-2,y,v,B_STONE);
  }
  if(kind===0||kind===5)put(-1,0,1,B_BED);
  if(kind===1||kind===3)put(2,0,-1,B_STUMP);
  if(kind===4)put(-2,3,-2,B_LEAF);
  if(kind===5)put(-3,0,-1,B_LEAF);
  if(kind===2)put(-1,0,-1,B_GRAVEL);
  const anchor=local(0,0,-2);
  // Poteau central ou mur porteur : la charpente tombe si son support est retiré.
  if(!data[anchor])put(0,0,-2,B_FENCE);
  const parts=new Map();
  parts.set(anchor,{type:'ruin',support:data[anchor],shape:kind,dir,
    x:cx*16+ax-2*dx+.5,y:rh,z:cz*16+az-2*dz+.5});
  campParts.set(data,parts);
  if(chestY)put(0,0,0,B_STONE);
  put(0,chestY,0,B_CHEST);
  put(1,0,-1,B_MUSHROOM_BLOCK);
}

// Six charpentes brisées, dans le repère du poteau arrière.
function drawRuin(kind,beam,face,rand){
  const wood=kind===2?5:10;
  function log(a,b,w=.2,t=wood){beam(a,b,w,t);}
  function post(x,z,h){log([x,0,z],[x+.07,z===4?h-.12:h,z],.26);}
  function plank(a,b,w=.32,t=10){beam(a,b,w,t,.085);}
  function gable(z,h){
    for(const s of [-1,1])log([s*2.35,h-1.95,z],[0,h,z]);
    log([-2,h-1.7,z],[2,h-1.7,z],.16);
  }
  function slats(side,h,from,to,tile){
    for(let i=from;i<to;i++){
      const z=i*.41-.3;
      const n=rand(i+side*23);
      if(n<.12&&i>1)continue;
      const span=i===to-1?1.12:2.08+n*.39;
      beam([0,h+.08,z],[span*side,h+.08-span*.83,z],.395,tile,.1);
    }
  }
  // Quelques lames de plancher et un tas de gravats hors de l'entrée.
  for(let i=0;i<9;i++){
    const a=rand(50+i);
    if(a>.26)plank([-2,.046,.33+i*.4],[a*3.8-1.5,.046,.33+i*.4],.37,wood);
  }
  for(let i=0;i<13;i++){
    const x=1.35+rand(70+i)*1.7,z=2.2+rand(95+i)*2.1;
    beam([x,0,z],[x,.1+rand(38+i)*.31,z],.17+rand(31+i)*.38,kind===2?5:9);
  }
  if(kind===0){
    // Cabane du trappeur : cheminée, fenêtre ouverte et demi-toit.
    post(-2,0,2.85);post(-2,4,2.85);post(2,3,1.15);
    gable(0,4.55);log([0,4.55,0],[0,4.45,3.8]);
    log([-2,2.85,0],[-2,2.83,4]);log([-2,2.75,3.4],[0,4.46,3.4]);
    slats(-1,4.55,0,11,10);slats(1,4.55,0,4,12);
    for(let i=0;i<8;i++){
      const h=1.1+i*.21;
      if(i<2||i>5)log([-2,h,0],[2,h,0],.21);
      else for(const s of [-1,1])log([s*.72,h,0],[s*2,h,0],.21);
    }
    for(let i=0;i<6;i++)log([-2,.15+i*.24,0],[-2,.15+i*.24,3.9],.24);
    log([2,1,3],[.85,.13,4.7],.24);
  }else if(kind===1){
    // Bivouac : toile déchirée et mât avant couché.
    post(-2,0,2);post(0,0,3.65);post(2,0,1.8);
    log([-2,2,0],[0,3.6,0]);log([2,1.8,0],[0,3.6,0]);
    log([0,3.6,0],[1.8,1.55,4.1]);log([1.8,1.55,4.1],[2,.1,4]);
    for(const s of [-1,1])for(let i=0;i<8;i++){
      if(i>=4&&s<0)continue;
      const point=(t,r)=>[1.8*t+(s*2.5-1.8*t)*r,(3.6-2.05*t)*(1-r)+.12*r,4.1*t];
      const r=(i===3||i===5)?.53:.92+rand(i)*.08;
      face(13,point(i/8,r),point((i+1)/8,r),point((i+1)/8,0),point(i/8,0));
    }
    log([-2.5,.11,4.7],[.25,.13,3.9],.14);
    log([-2.5,.1,4.7],[0,3.6,0],.04,7);
  }else if(kind===2){
    // Refuge incendié : pignons noircis, solives à nu, cendres.
    post(-2,0,3.2);post(2,0,3.2);post(-2,3,2.6);post(2,4,1.5);post(0,0,4.8);
    gable(0,4.8);log([0,4.8,0],[.15,4,3.25]);
    for(let i=0;i<10;i++)log([-2+i*.43,0,0],[-2+i*.43,.9+rand(i)*2.1,0],.36);
    log([-2,3,0],[-2,2.55,3.35]);
    for(let i=1;i<=3;i++)log([0,4.8-i*.25,i],[-2.2,2.95-.17*i,i],.15);
    log([0,4.35,2],[2.5,.14,3.6],.3);
    for(let i=0;i<5;i++)plank([1,.15,i*.71],[2.2,.29,1.4+i*.71],.29,5);
  }else if(kind===3){
    // Poste de guet : plancher incliné et échelle privée de barreaux.
    post(-2,0,5.3);post(2,0,5.3);post(-2,4,3.5);post(2,4,1.3);post(0,0,4);
    for(const s of [-1,1]){
      log([s*2,4,0],[s*2,3.12,4],.26);
      log([s*2,.1,0],[s*2,3.1,4],.17);
    }
    log([-2,5.15,0],[2,5.15,0]);log([-2,4,0],[2,4,0]);
    for(let i=0;i<10;i++){
      const z=.4*i;
      plank([-2.28,4.1-z*.22,z],[i>5?-.4:2.3,4.1-z*.22,z],.385,i%3?10:12);
    }
    for(const x of [-2,-1.23])log([x,0,5.1],[x,3.3,3.7],.12);
    for(const i of [1,2,4,6,7])log([-2,.41*i,5.1-.174*i],[-1.23,.41*i,5.1-.174*i],.11);
    log([2,1.2,4],[1.55,3.18,3.8],.17);
  }else if(kind===4){
    // Appentis du carrier : mur de pierre, étais et tôle oxydée.
    post(2,0,3);post(-2,3,2.5);
    log([-2,3.18,0],[2,3.18,0]);log([-2,2.4,3],[.58,2.35,3.46],.27);log([.58,2.35,3.46],[2.25,.18,4],.24);
    for(let i=0;i<8;i++){
      const x=-2.2+i*.5;
      plank([x,3.28,-.35],[x,2.43-.06*i-(i>5?.62*(i-5):0),3.3+rand(i)*.6],.49,14);
    }
    for(let i=0;i<5;i++)log([1.7,.12+i*.19,0],[2.25,.12+i*.19,1.85],.17);
  }else{
    // Abri repris par le sous-bois : charpente en A et pans couverts de mousse.
    post(0,0,4.35);
    for(const z of [0,1.7,3.45]){
      for(const s of [-1,1])log([s*2.42,.05,z],[-s*.16,4.6,z],.23);
      log([-1,2.9,z],[1,2.9,z],.13);
    }
    log([0,4.35,-.3],[0,4.35,4.1]);
    for(const s of [-1,1])for(let i=0;i<11;i++){
      if(i>4&&i<9&&s>0)continue;
      const z=i*.39-.27;
      plank([0,4.47,z],[2.49*s,.1+rand(i)*.42,z],.39,i%3?11:12);
    }
    for(let i=0;i<8;i++){
      const z=rand(i)*3.3;
      log([-.66,3.13,z],[-.74,2-rand(i)*1.5,z],.074,11);
    }
  }
}

function getBlock(wx,wy,wz){if(wy<0)return B_STONE;if(wy>=CHUNK_HEIGHT)return B_AIR;var cx=Math.floor(wx/CHUNK_SIZE),cz=Math.floor(wz/CHUNK_SIZE),data=chunks.get(ckey(cx,cz));if(!data)return B_AIR;var lx=((wx%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE,lz=((wz%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE;return data[lx+CHUNK_SIZE*(wy+CHUNK_HEIGHT*lz)];}

var BLOCK_DROPS={};
BLOCK_DROPS[B_LEAF]=[{id:ITEM_FIBER,qty:1,chance:0.6}];BLOCK_DROPS[B_WOOD]=[{id:ITEM_RESIN,qty:1,chance:0.4}];BLOCK_DROPS[B_COAL]=[{id:B_COAL,qty:1,chance:1.0}];BLOCK_DROPS[B_IRON]=[{id:ITEM_IRON,qty:1,chance:1.0}];
BLOCK_DROPS[B_BERRY_BUSH]=[{id:ITEM_BERRY,qty:1,chance:0.4},{id:ITEM_FIBER,qty:1,chance:0.8}];
BLOCK_DROPS[B_BERRY_EMPTY]=[{id:ITEM_FIBER,qty:1,chance:0.9}];
BLOCK_DROPS[B_MUSHROOM_BLOCK]=[{id:ITEM_MUSHROOM,qty:1,chance:0.65},{id:ITEM_MUSHROOM_TOXIC,qty:1,chance:0.35},{id:ITEM_MUSHROOM_SPORE,qty:1,chance:0.5}];
BLOCK_DROPS[B_HERB_BLOCK]=[{id:ITEM_HERB,qty:1,chance:0.85},{id:ITEM_HERB,qty:1,chance:0.3}];
BLOCK_DROPS[B_NETTLES]=[{id:ITEM_FIBER,qty:2,chance:0.9}];
BLOCK_DROPS[B_STUMP]=[{id:B_WOOD,qty:1,chance:0.6},{id:ITEM_TREE_SEED,qty:1,chance:0.35}];
BLOCK_DROPS[B_SAPLING]=[{id:ITEM_TREE_SEED,qty:1,chance:0.8}];
var NO_SELF_DROP={};NO_SELF_DROP[B_COAL]=true;NO_SELF_DROP[B_IRON]=true;NO_SELF_DROP[B_WATER]=true;NO_SELF_DROP[B_AIR]=true;
NO_SELF_DROP[B_LEAF]=true;NO_SELF_DROP[B_BERRY_BUSH]=true;NO_SELF_DROP[B_BERRY_EMPTY]=true;NO_SELF_DROP[B_MUSHROOM_BLOCK]=true;NO_SELF_DROP[B_HERB_BLOCK]=true;NO_SELF_DROP[B_NETTLES]=true;NO_SELF_DROP[B_SAPLING]=true;

// ════════════════════════════════════════════════════════
//  ARBRES QUI TOMBENT — entités physiques
// ════════════════════════════════════════════════════════
var _fallingTrees=[];

function spawnFallingTree(wx,wy,wz,treeHeight,fallDir,kind,leaves){
  // Construire un mesh tronc + feuillage combiné
  var group=new THREE.Group();
  var woodTex=TEX[B_WOOD]?TEX[B_WOOD].side:null;
  if(kind)woodTex=canopy.bark(kind);

  // Tronc : empilement de cubes bois
  for(var ty=0;ty<treeHeight;ty++){
    var bm=new THREE.Mesh(
      new THREE.BoxGeometry(0.95,0.95,0.95),
      new THREE.MeshBasicMaterial({map:woodTex||null,color:woodTex?0xffffff:0x6B4226})
    );
    bm.position.set(0,ty+0.5,0);
    group.add(bm);
  }
  // Conserver la forme et les couleurs pendant la chute.
  if(leaves?.length){
    const batch={pos:[],uv:[],br:[],idx:[],cnt:0};
    const cells=new Set(leaves.map(([x,y,z])=>x+','+y+','+z));
    const get=(x,y,z)=>cells.has(x+','+y+','+z)?B_LEAF:B_AIR;
    for(const [x,y,z,style] of leaves)canopy.grow(()=>batch,get,x,y,z,x,z,style);
    for(let i=0;i<batch.pos.length;i+=3){
      batch.pos[i]-=wx+.5;
      batch.pos[i+1]-=wy;
      batch.pos[i+2]-=wz+.5;
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(batch.pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uv,2));
    geo.setAttribute('brightness',new THREE.Float32BufferAttribute(batch.br,1));
    geo.index=new Uint16Array(batch.idx);
    group.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:canopy.texture()})));
  }

  // Positionner à la base du tronc
  group.position.set(wx+0.5, wy, wz+0.5);

  // Direction de chute : aléatoire si non spécifiée, penche vers le joueur
  var fd=fallDir||Math.random()*Math.PI*2;
  scene.add(group);

  var ft={
    mesh:group,
    wx:wx,wy:wy,wz:wz,
    height:treeHeight,
    fallDir:fd,          // angle de chute (yaw)
    tiltAngle:0,         // angle actuel d'inclinaison
    tiltSpeed:0.4,       // rad/s (accélère)
    tiltAccel:1.8,       // accélération
    done:false,
    logDropped:false,
    timer:0
  };
  _fallingTrees.push(ft);
  if(typeof fbSpawnParticles==='function')fbSpawnParticles(wx+0.5,wy+treeHeight,wz+0.5,'leaf',10,{float:true,spread:3,up:0.5});
  if(typeof fbShake==='function')fbShake(2.4);
  return ft;
}

function updateFallingTrees(dt){
  for(var i=_fallingTrees.length-1;i>=0;i--){
    var ft=_fallingTrees[i];
    if(ft.done){scene.remove(ft.mesh);_fallingTrees.splice(i,1);continue;}

    ft.timer+=dt;

    // Accélération de la chute (gravité)
    ft.tiltSpeed=Math.min(ft.tiltSpeed+ft.tiltAccel*dt,4.0);
    ft.tiltAngle+=ft.tiltSpeed*dt;

    // Rotation autour de la base dans la direction de chute
    // On pivote le groupe autour de son point de base (position.y=wy)
    ft.mesh.rotation.z= Math.cos(ft.fallDir)*ft.tiltAngle;
    ft.mesh.rotation.x=-Math.sin(ft.fallDir)*ft.tiltAngle;

    // Touche le sol (90 degrés) → drop les bûches
    if(ft.tiltAngle>=Math.PI*0.5){
      ft.tiltAngle=Math.PI*0.5;
      ft.mesh.rotation.z=Math.cos(ft.fallDir)*(Math.PI*0.5);
      ft.mesh.rotation.x=-Math.sin(ft.fallDir)*(Math.PI*0.5);

      if(!ft.logDropped){
        ft.logDropped=true;if(typeof playSoundTreeFall==='function')playSoundTreeFall();
        if(typeof fbShake==='function'){fbShake(4.5);fbVibrate(30);fbSpawnParticles(ft.wx+0.5,ft.wy+0.4,ft.wz+0.5,'wood',14,{big:true,spread:5,up:1});fbSpawnParticles(ft.wx+0.5,ft.wy+ft.height*0.5,ft.wz+0.5,'leaf',12,{float:true,spread:4});}
        var logQty=ft.height;
        var fx=Math.cos(ft.fallDir),fz=Math.sin(ft.fallDir);
        for(var li=0;li<logQty;li++){
          var lx=ft.wx+0.5+fx*(0.6+li*0.55), lz=ft.wz+0.5+fz*(0.6+li*0.55);
          if(typeof spawnWorldDrop==='function')spawnWorldDrop(B_WOOD,1,lx,ft.wy+0.8,lz);
          else giveItem(B_WOOD,1);
        }
        if(Math.random()<0.6){if(typeof spawnWorldDrop==='function')spawnWorldDrop(ITEM_RESIN,1,ft.wx+0.5,ft.wy+1.2,ft.wz+0.5);else giveItem(ITEM_RESIN,1);}
        if(Math.random()<0.35){if(typeof spawnWorldDrop==='function')spawnWorldDrop(ITEM_TREE_SEED,1,ft.wx+0.7,ft.wy+1.0,ft.wz+0.4);else giveItem(ITEM_TREE_SEED,1);}
        showPopup('🌲 BOUM!',new THREE.Vector3(ft.wx+0.5,ft.wy+1,ft.wz+0.5));
      }
      // Disparaît 1.2s après l'impact
      if(ft.timer>2.0)ft.done=true;
    }
  }
}

function onBlockBreak(blockType,wx,wy,wz){
  delete _blockDir[wx+','+wy+','+wz];
  if((blockType===B_WALL||blockType===B_FLOOR||blockType===B_ROOF||blockType===B_WALL_NARROW||blockType===B_STAIRS)&&_clearingBuild)return;
  if(blockType===B_WALL||blockType===B_FLOOR||blockType===B_ROOF||blockType===B_WALL_NARROW||blockType===B_STAIRS){
    if(typeof ensureBuildMeta==='function')ensureBuildMeta(wx,wy,wz,blockType);
    var rk=_buildRoot[wx+','+wy+','+wz]||(wx+','+wy+','+wz);
    var cells=(_buildCells[rk]&&_buildCells[rk].length)?_buildCells[rk].slice():[{x:wx,y:wy,z:wz}];
    function _pushCell(x,y,z){
      if(getBlock(x,y,z)!==blockType)return;
      for(var i=0;i<cells.length;i++)if(cells[i].x===x&&cells[i].y===y&&cells[i].z===z)return;
      cells.push({x:x,y:y,z:z});
    }
    if(blockType===B_WALL_NARROW){
      _pushCell(wx,wy+1,wz);_pushCell(wx,wy-1,wz);
    } else if(blockType===B_WALL){
      var x0=wx,y0=wy,z0=wz;
      if(getBlock(wx-1,wy,wz)===blockType)x0=wx-1;
      if(getBlock(wx,wy-1,wz)===blockType)y0=wy-1;
      if(getBlock(wx,wy,wz-1)===blockType)z0=wz-1;
      for(var dx=0;dx<2;dx++)for(var dy=0;dy<2;dy++)for(var dz=0;dz<2;dz++)_pushCell(x0+dx,y0+dy,z0+dz);
    } else if(blockType===B_FLOOR||blockType===B_ROOF){
      var fx=wx,fz=wz;
      if(getBlock(wx-1,wy,wz)===blockType)fx=wx-1;
      if(getBlock(wx,wy,wz-1)===blockType)fz=wz-1;
      for(var dx2=0;dx2<2;dx2++)for(var dz2=0;dz2<2;dz2++)_pushCell(fx+dx2,wy,fz+dz2);
    }
    _clearingBuild=true;
    for(var bi=0;bi<cells.length;bi++){
      var c=cells[bi];
      delete _buildDir[c.x+','+c.y+','+c.z];delete _buildRoot[c.x+','+c.y+','+c.z];
      if(c.x===wx&&c.y===wy&&c.z===wz)continue;
      if(getBlock(c.x,c.y,c.z)===blockType)setBlock(c.x,c.y,c.z,B_AIR);
    }
    delete _buildDir[wx+','+wy+','+wz];delete _buildRoot[wx+','+wy+','+wz];delete _buildCells[rk];delete _buildWin[rk];
    _clearingBuild=false;
    var bcx=Math.floor(wx/CHUNK_SIZE),bcz=Math.floor(wz/CHUNK_SIZE);
    rebuildC(bcx,bcz);
    rebuildC(bcx-1,bcz);rebuildC(bcx+1,bcz);rebuildC(bcx,bcz-1);rebuildC(bcx,bcz+1);
  }
  if(blockType===B_DOOR_TOP){
    if(getBlock(wx,wy-1,wz)===B_DOOR)setBlock(wx,wy-1,wz,B_AIR);
    return;
  }
  if(blockType===B_FENCE){
    var fcx=Math.floor(wx/CHUNK_SIZE),fcz=Math.floor(wz/CHUNK_SIZE);
    setTimeout(function(){rebuildC(fcx-1,fcz);rebuildC(fcx+1,fcz);rebuildC(fcx,fcz-1);rebuildC(fcx,fcz+1);},0);
  }
  if(blockType===B_DOOR){
    delete _doorState[doorKey(wx,wy,wz)];
    if(getBlock(wx,wy+1,wz)===B_DOOR_TOP){
      var cx=Math.floor(wx/CHUNK_SIZE),cz=Math.floor(wz/CHUNK_SIZE),data=chunks.get(ckey(cx,cz));
      if(data){var lx=((wx%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE,lz=((wz%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE;data[lx+CHUNK_SIZE*((wy+1)+CHUNK_HEIGHT*lz)]=B_AIR;trackBlockChange(wx,wy+1,wz,B_AIR);}
    }
  }
  var pos=new THREE.Vector3(wx+0.5,wy+1.5,wz+0.5);
  // Mapping bloc → item récupérable (pour les blocs craftés/posés)
  var BLOCK_TO_ITEM={};
  BLOCK_TO_ITEM[B_CAMPFIRE]=ITEM_CAMPFIRE;
  BLOCK_TO_ITEM[B_CHEST]=ITEM_CHEST;
  BLOCK_TO_ITEM[B_GRILL]=ITEM_GRILL;
  BLOCK_TO_ITEM[B_TENT]=ITEM_TENT;
  BLOCK_TO_ITEM[B_BED]=ITEM_BED;
  BLOCK_TO_ITEM[B_TORCH]=ITEM_TORCH;
  BLOCK_TO_ITEM[B_FENCE]=ITEM_FENCE;
  BLOCK_TO_ITEM[B_DOOR]=ITEM_DOOR;
  BLOCK_TO_ITEM[B_STAIRS]=ITEM_STAIRS;
  BLOCK_TO_ITEM[B_WALL]=ITEM_WALL;BLOCK_TO_ITEM[B_FLOOR]=ITEM_FLOOR;BLOCK_TO_ITEM[B_ROOF]=ITEM_ROOF;BLOCK_TO_ITEM[B_WALL_NARROW]=ITEM_WALL_DOOR;
  BLOCK_TO_ITEM[B_WATER_COLLECTOR]=ITEM_WATER_COLLECTOR;
  BLOCK_TO_ITEM[B_WATER_COLLECTOR_FULL]=ITEM_WATER_COLLECTOR;

  var dropId=BLOCK_TO_ITEM[blockType]||blockType;

  if(blockType===B_WOOD){}// wood handled below
  else if(!NO_SELF_DROP[blockType]){if(typeof spawnWorldDrop==='function')spawnWorldDrop(dropId,1,wx+0.5,wy+0.6,wz+0.5);else{giveItem(dropId,1);showPopup('+1 '+BNAMES[dropId],pos);}}
  var drops=BLOCK_DROPS[blockType];if(drops)for(var i=0;i<drops.length;i++){var d=drops[i];if(Math.random()<(d.chance||1)){if(typeof spawnWorldDrop==='function')spawnWorldDrop(d.id,d.qty,wx+0.35+Math.random()*0.3,wy+0.7,wz+0.35+Math.random()*0.3);else{giveItem(d.id,d.qty);showPopup('+'+d.qty+' '+BNAMES[d.id],pos);}}}
  // Programmer la repousse des plantes sauvages
  if(blockType===B_BERRY_BUSH||blockType===B_BERRY_EMPTY||blockType===B_MUSHROOM_BLOCK||blockType===B_HERB_BLOCK||blockType===B_NETTLES){
    schedulePlantRegrowth(wx,wy,wz,blockType===B_BERRY_EMPTY?B_BERRY_BUSH:blockType);
  }
  if(blockType===B_WOOD){
    // Vérifier si c'est la base du tronc (bloc sol en dessous)
    var belowBlock=getBlock(wx,wy-1,wz);
    var isBase=belowBlock===B_GRASS||belowBlock===B_DIRT||belowBlock===B_SAND||belowBlock===B_GRAVEL;

    if(isBase){
      // Compter la hauteur du tronc
      var treeH=0,above=wy;
      while(above<CHUNK_HEIGHT&&getBlock(wx,above,wz)===B_WOOD){treeH++;above++;}
      var topY=wy+treeH-1;

      // Direction de chute : s'éloigne du joueur
      var fallDx=wx-player.pos.x,fallDz=wz-player.pos.z;
      var fallDir=Math.atan2(fallDx,fallDz)+(Math.random()-0.5)*0.6;

      // Supprimer les blocs du monde (tronc + feuilles) immédiatement
      var above2=wy;
      while(above2<CHUNK_HEIGHT&&getBlock(wx,above2,wz)===B_WOOD){
        var cxW=Math.floor(wx/CHUNK_SIZE),czW=Math.floor(wz/CHUNK_SIZE),dataW=chunks.get(ckey(cxW,czW));
        if(dataW){var lxW=((wx%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE,lzW=((wz%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE;dataW[lxW+CHUNK_SIZE*(above2+CHUNK_HEIGHT*lzW)]=B_AIR;}
        above2++;
      }
      // Feuilles BFS silencieux
      var visitedF=new Set(),queueF=[],key6F=function(x,y,z){return x+','+y+','+z;};
      for(var fddx=-1;fddx<=1;fddx++)for(var fddy=-1;fddy<=2;fddy++)for(var fddz=-1;fddz<=1;fddz++){var fsx=wx+fddx,fsy=topY+fddy,fsz=wz+fddz,fsk=key6F(fsx,fsy,fsz);if(!visitedF.has(fsk)&&getBlock(fsx,fsy,fsz)===B_LEAF){visitedF.add(fsk);queueF.push([fsx,fsy,fsz]);}}
      const leaves=[],size=CHUNK_SIZE;
      const root=chunks.get(ckey(Math.floor(wx/size),Math.floor(wz/size)));
      const kind=treeStyles.get(root)?.get((wx%size+size)%size+size*(wy+CHUNK_HEIGHT*((wz%size+size)%size)));
      var fLeafCount=0;
      while(queueF.length>0&&fLeafCount<200){
        var fcur=queueF.shift(),flx=fcur[0],fly=fcur[1],flz=fcur[2];
        var fcx=Math.floor(flx/CHUNK_SIZE),fcz=Math.floor(flz/CHUNK_SIZE),fdata=chunks.get(ckey(fcx,fcz));
        if(fdata){var fllx=((flx%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE,fllz=((flz%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE;
          const at=fllx+CHUNK_SIZE*(fly+CHUNK_HEIGHT*fllz);
          leaves.push([flx,fly,flz,treeStyles.get(fdata)?.get(at)]);
          fdata[at]=B_AIR;
        }
        fLeafCount++;
        var fnbrs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
        for(var fni=0;fni<6;fni++){var fnx=flx+fnbrs[fni][0],fny=fly+fnbrs[fni][1],fnz=flz+fnbrs[fni][2],fnk=key6F(fnx,fny,fnz);if(!visitedF.has(fnk)&&getBlock(fnx,fny,fnz)===B_LEAF){visitedF.add(fnk);queueF.push([fnx,fny,fnz]);}}
      }
      var rebuiltKeysF=new Set();visitedF.forEach(function(k){var parts=k.split(','),rcx=Math.floor(parseInt(parts[0])/CHUNK_SIZE),rcz=Math.floor(parseInt(parts[2])/CHUNK_SIZE),rk=ckey(rcx,rcz);if(!rebuiltKeysF.has(rk)){rebuiltKeysF.add(rk);rebuildC(rcx,rcz);}});
      rebuildC(Math.floor(wx/CHUNK_SIZE),Math.floor(wz/CHUNK_SIZE));

      // Souche
      setBlock(wx,wy,wz,B_STUMP);
      _ecoWoodCut++;
      scheduleTreeRegrowth(wx,wz);

      // Lancer l'entité arbre qui tombe (PAS de drop direct ici → géré dans updateFallingTrees)
      spawnFallingTree(wx,wy+1,wz,treeH-1,fallDir,kind,leaves);
      showPopup('🌲 CRACK!',new THREE.Vector3(wx+0.5,wy+treeH*0.5,wz+0.5));if(typeof playSoundTreeCrack==='function')playSoundTreeCrack();

    } else {
      // Bloc de bois à mi-tronc (pas la base) : drop normal
      if(typeof spawnWorldDrop==='function')spawnWorldDrop(B_WOOD,1,wx+0.5,wy+0.6,wz+0.5);
      else{giveItem(B_WOOD,1);showPopup('+1 '+BNAMES[B_WOOD],pos);}
      scheduleTreeRegrowth(wx,wz);
    }
    return; // éviter le drop standard du début de onBlockBreak
  }
}

function setBlock(wx,wy,wz,type){
  if(wy<0||wy>=CHUNK_HEIGHT)return;
  trackBlockChange(wx,wy,wz,type);var cx=Math.floor(wx/CHUNK_SIZE),cz=Math.floor(wz/CHUNK_SIZE),data=chunks.get(ckey(cx,cz));if(!data)return;
  var lx=((wx%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE,lz=((wz%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE;
  var oldBlock=data[lx+CHUNK_SIZE*(wy+CHUNK_HEIGHT*lz)];
  if(type===B_AIR&&oldBlock!==B_AIR&&gameStarted)onBlockBreak(oldBlock,wx,wy,wz);
  campParts.get(data)?.delete(lx+CHUNK_SIZE*(wy+CHUNK_HEIGHT*lz));
  treeStyles.get(data)?.delete(lx+CHUNK_SIZE*(wy+CHUNK_HEIGHT*lz));
  data[lx+CHUNK_SIZE*(wy+CHUNK_HEIGHT*lz)]=type;
  rebuildC(cx,cz);if(lx===0)rebuildC(cx-1,cz);if(lx===CHUNK_SIZE-1)rebuildC(cx+1,cz);if(lz===0)rebuildC(cx,cz-1);if(lz===CHUNK_SIZE-1)rebuildC(cx,cz+1);
  // Un coin modifié atteint aussi les sommets de la région en diagonale.
  if((lx===0||lx===CHUNK_SIZE-1)&&(lz===0||lz===CHUNK_SIZE-1)){
    const dx=cx+(lx===0?-1:1),dz=cz+(lz===0?-1:1);
    if(chunkMeshes.has(ckey(dx,dz)))rebuildC(dx,dz,true);
  }
  if(type===B_AIR&&gameStarted)scheduleWaterFlow(wx,wy,wz);
  if(!_collectors)_collectors={};
  var ck=wx+','+wy+','+wz;
  if(type===B_WATER_COLLECTOR||type===B_WATER_COLLECTOR_FULL){
    if(!_collectors[ck])_collectors[ck]={acc:0};
  } else {
    delete _collectors[ck];
  }
}

var waterQueue=[],waterVisited=new Set(),waterFlowInterval=null;
function wkey(x,y,z){return x+':'+y+':'+z;}
function scheduleWaterFlow(wx,wy,wz){
  var neighbors=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  for(var ni=0;ni<neighbors.length;ni++){var nx2=wx+neighbors[ni][0],ny2=wy+neighbors[ni][1],nz2=wz+neighbors[ni][2];if(getBlock(nx2,ny2,nz2)===B_WATER){var k=wkey(wx,wy,wz);if(!waterVisited.has(k)){waterVisited.add(k);waterQueue.push([wx,wy,wz,0]);}if(!waterFlowInterval)waterFlowInterval=setInterval(tickWaterFlow,120);break;}}
}
function tickWaterFlow(){
  if(waterQueue.length===0){clearInterval(waterFlowInterval);waterFlowInterval=null;waterVisited.clear();return;}
  var batch=Math.min(4,waterQueue.length);
  for(var bi=0;bi<batch;bi++){
    var item=waterQueue.shift(),wx=item[0],wy=item[1],wz=item[2],depth=item[3];if(depth>6)continue;if(getBlock(wx,wy,wz)!==B_AIR)continue;
    var hasSource=false,nb2=[[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1]];for(var ni2=0;ni2<nb2.length;ni2++)if(getBlock(wx+nb2[ni2][0],wy+nb2[ni2][1],wz+nb2[ni2][2])===B_WATER){hasSource=true;break;}
    if(!hasSource)continue;
    var cx2=Math.floor(wx/CHUNK_SIZE),cz2=Math.floor(wz/CHUNK_SIZE),data2=chunks.get(ckey(cx2,cz2));if(!data2)continue;
    var llx=((wx%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE,llz=((wz%CHUNK_SIZE)+CHUNK_SIZE)%CHUNK_SIZE;data2[llx+CHUNK_SIZE*(wy+CHUNK_HEIGHT*llz)]=B_WATER;
    rebuildC(cx2,cz2);if(llx===0)rebuildC(cx2-1,cz2);if(llx===CHUNK_SIZE-1)rebuildC(cx2+1,cz2);if(llz===0)rebuildC(cx2,cz2-1);if(llz===CHUNK_SIZE-1)rebuildC(cx2,cz2+1);
    var spread=[[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];for(var si=0;si<spread.length;si++){var sx=wx+spread[si][0],sy=wy+spread[si][1],sz=wz+spread[si][2];if(sy<0||sy>=CHUNK_HEIGHT)continue;var sk=wkey(sx,sy,sz);if(!waterVisited.has(sk)&&getBlock(sx,sy,sz)===B_AIR){waterVisited.add(sk);waterQueue.push([sx,sy,sz,spread[si][1]===-1?depth:depth+1]);}}
  }
}
function rebuildC(cx,cz,refreshOnly){var key=ckey(cx,cz),old=chunkMeshes.get(key);if(old)scene.remove(old);chunkMeshes.delete(key);buildMesh(cx,cz,refreshOnly);}

function isTransp(b){return b===Airwreck.id||b===B_AIR||b===B_WATER||b===B_LEAF||b===B_BERRY_BUSH||b===B_BERRY_EMPTY||b===B_MUSHROOM_BLOCK||b===B_HERB_BLOCK||b===B_NETTLES||b===B_SAPLING||b===B_FENCE||b===B_DOOR||b===B_DOOR_TOP||b===B_CHEST||b===B_GRILL||b===B_TENT||b===B_WATER_COLLECTOR||b===B_WATER_COLLECTOR_FULL||b===B_STAIRS||b===B_BED||b===B_CAMPFIRE||b===B_TORCH||b===B_WALL||b===B_FLOOR||b===B_ROOF||b===B_WALL_NARROW;}

// Grille des cubes opaques avec une bordure d'un voxel, diagonales comprises.
// La même bordure sert à la visibilité et à l'occlusion des sommets.
function meshSolidVoxels(cx,cz,maxY,bkt){
  const size=CHUNK_SIZE,height=CHUNK_HEIGHT,ox=cx*size,oz=cz*size;
  const X=1,Y=size+2,Z=Y*(maxY+2),origin=X+Y+Z;
  const grid=new Uint8Array(Z*(size+2));
  const solid=new Uint8Array(256);
  for(let id=1;id<256;id++)if(!isTransp(id))solid[id]=id;
  for(let z=-1;z<=size;z++){
    const layer=Z*(z+1);
    grid.fill(B_STONE,layer,layer+Y);
    for(let x=-1;x<=size;x++){
      const data=chunks.get(ckey(cx+Math.floor(x/size),cz+Math.floor(z/size)));
      if(!data)continue;
      let src=(x+size)%size+size*height*((z+size)%size);
      let dst=origin+x+z*Z;
      // Inclure le bloc juste au-dessus du dernier plan de la région.
      for(let y=0;y<Math.min(height,maxY+1);y++,src+=size,dst+=Y)
        grid[dst]=solid[data[src]];
    }
  }

  // Deux voisins latéraux bouchent déjà le coin, même si la diagonale est vide.
  function corner(a,b,diag){return a&&b?3:a+b+(diag?1:0);}
  function faceAO(i,r,c){
    const loR=+!!grid[i-r],hiR=+!!grid[i+r],loC=+!!grid[i-c],hiC=+!!grid[i+c];
    return corner(loR,loC,grid[i-r-c]) |
           corner(hiR,loC,grid[i+r-c])<<2 |
           corner(hiR,hiC,grid[i+r+c])<<4 |
           corner(loR,hiC,grid[i-r+c])<<6;
  }

  // Chaque case contient l'identifiant et quatre niveaux d'occlusion sur 2 bits.
  // Une fusion n'est possible que si les quatre niveaux coïncident.
  const styles=treeStyles.get(chunks.get(ckey(cx,cz)));
  const mask=new Uint32Array(size*Math.max(maxY,size));
  function sweep(axis,row,col,depth,rows,sign){
    const top=axis===Y,plus=sign>0;
    const face=top?(plus?'top':'bot'):'side',br=top?(plus?1:.45):.72;
    const reverse=axis===X?!plus:plus;
    for(let s=0;s<depth;s++){
      const plane=origin+s*axis,edge=s+(plus?1:0);
      for(let u=0,k=0;u<rows;u++){
        let cell=plane+u*row;
        for(let v=0;v<size;v++,k++,cell+=col){
          const id=grid[cell],outside=cell+axis*sign;
          mask[k]=id&&!grid[outside]?id|(faceAO(outside,row,col)<<8):0;
          if(styles&&id===B_WOOD&&!top&&mask[k]){
            const index=axis===X?s+size*(u+height*v):v+size*(u+height*s);
            mask[k]|=(styles.get(index)||0)<<16;
          }
        }
      }
      for(let u=0;u<rows;u++)for(let v=0;v<size;v++){
        const start=u*size+v,code=mask[start];
        if(!code)continue;
        let w=1,h=1;
        while(v+w<size&&mask[start+w]===code)w++;
        extend:for(;u+h<rows;h++){
          for(let j=0;j<w;j++)if(mask[start+h*size+j]!==code)break extend;
        }
        for(let j=0;j<h;j++)mask.fill(0,start+j*size,start+j*size+w);

        const material=code>>>16;
        const surface=material?'bark'+material:face;
        const b=bkt(code&255,surface),q=b.cnt;
        const a=v+(reverse?w:0),d=v+(reverse?0:w);
        if(top){
          b.pos.push(ox+u,edge,oz+a, ox+u+h,edge,oz+a, ox+u+h,edge,oz+d, ox+u,edge,oz+d);
          b.uv.push(0,w,h,w,h,0,0,0);
        }else{
          if(axis===X)b.pos.push(ox+edge,u,oz+a, ox+edge,u+h,oz+a, ox+edge,u+h,oz+d, ox+edge,u,oz+d);
          else b.pos.push(ox+a,u,oz+edge, ox+a,u+h,oz+edge, ox+d,u+h,oz+edge, ox+d,u,oz+edge);
          b.uv.push(0,0,0,h,w,h,w,0);
        }
        b.br.push(br,br,br,br);
        const p=(code>>8)&255;
        const a0=p&3,a1=(p>>2)&3,a2=(p>>4)&3,a3=p>>6;
        if(reverse)b.ao.push(a3,a2,a1,a0);
        else b.ao.push(a0,a1,a2,a3);
        // Choisir la diagonale la plus claire pour limiter les traînées sombres.
        const delta=a0+a2-a1-a3;
        if(reverse?delta<0:delta>0)b.idx.push(q,q+1,q+3, q+1,q+2,q+3);
        else b.idx.push(q,q+1,q+2, q,q+2,q+3);
        b.cnt+=4;
        v+=w-1;
      }
    }
  }
  for(const sign of [1,-1]){
    sweep(Y,X,Z,maxY,size,sign);
    sweep(X,Y,Z,size,maxY,sign);
    sweep(Z,Y,X,size,maxY,sign);
  }
}

// Une texture commune et un seul lot de géométrie par région pour les plantes.
const wildPlants=(()=>{
  let atlas;
  function texture(){
    if(atlas)return atlas;
    const cv=document.createElement('canvas');
    cv.width=cv.height=64;
    const pen=cv.getContext('2d');
    // Feuilles nervurées. Chaque ligne donne la demi-largeur en pixels.
    const shapes=[
      [1,2,3,3,4,5,5,6,6,6,5,5,4,3,2,1],
      [1,2,3,2,5,4,6,5,7,5,7,6,5,4,2,1],
      [1,3,4,6,7,7,7,7,7,7,6,6,5,4,3,1],
      [1,2,3,4,5,6,7,7,7,7,7,6,5,4,2,1]
    ];
    const greens=[
      ['#184c36','#248044','#58af40','#b5dd58'],
      ['#174738','#237143','#418f3e','#90c647'],
      ['#163e31','#236335','#3e9139','#94c84a'],
      ['#23512a','#489036','#85bd38','#d0e958']
    ];
    for(let i=0;i<4;i++)for(let y=0;y<16;y++){
      const w=shapes[i][y],colors=greens[i];
      for(let x=8-w;x<8+w;x++){
        const d=Math.abs(x-7.5);
        const vein=x===7||((y+Math.floor(d*.6))%5===0&&d<w-1);
        let shade=x<8?2:1;
        if(y>11||x===7+w)shade--;
        if(vein||y<3)shade++;
        pen.fillStyle=colors[Math.min(3,shade)];
        pen.fillRect(i*16+x,y,1,1);
      }
    }
    // Tiges, écorce, baies, cœur des fleurs.
    ['#649531','#88502b','#c3133c','#f63240','#ffc021'].forEach((color,i)=>{
      const x=(i%4)*16,y=16+16*Math.floor(i/4);
      pen.fillStyle=color;pen.fillRect(x,y,16,16);
      pen.fillStyle=['#a6cb44','#bf8740','#ff6f54','#ffac75','#fff177'][i];
      if(i<2)pen.fillRect(x+3,y,3,16);
      else pen.fillRect(x+3,y+3,5,4);
    });
    // Corolle découpée à huit pétales.
    for(let x=0;x<16;x++)for(let y=0;y<16;y++){
      const r=Math.hypot(x-7.5,y-7.5),a=Math.atan2(y-7.5,x-7.5);
      if(r>6.3+1.6*Math.cos(8*a))continue;
      pen.fillStyle=r<3?'#ffc42b':r<5?'#ffe9b2':'#fffdf3';
      pen.fillRect(16+x,32+y,1,1);
    }
    SurfaceNoise.paint(cv,'leaf',791);
    atlas=new THREE.CanvasTexture(cv,'leaf');
    return atlas;
  }

  function grow(bucket,id,x,y,z){
    const berry=id===B_BERRY_BUSH||id===B_BERRY_EMPTY;
    const angle=hash(x,z,SEED+361)*Math.PI*2;
    const scale=.86+.14*hash(x,z,SEED+362);
    const ox=x+.5,oz=z+.5;
    // Coordonnées locales en fractions de bloc. Le moteur dessine les deux côtés.
    function quad(tile,a,b,c,d,light,v0=1,v1=0){
      const batch=bucket(-1,'plant'),q=batch.cnt;
      for(const pt of [a,b,c,d]){
        batch.pos.push(ox+pt[0]*scale,y+pt[1]*scale,oz+pt[2]*scale);
        batch.br.push(light);
      }
      const u=(tile%4)*16+.5,v=Math.floor(tile/4)*16+.5;
      const t=(v+15*v0)/64,s=(v+15*v1)/64;
      batch.uv.push(u/64,t,(u+15)/64,t,(u+15)/64,s,u/64,s);
      batch.idx.push(q,q+1,q+2,q,q+2,q+3);
      batch.cnt+=4;
    }
    function offset(p,angle,r,h){
      return [p[0]+Math.cos(angle)*r,p[1]+h,p[2]+Math.sin(angle)*r];
    }
    function ring(p,w){
      return [[-w,w],[w,w],[w,-w],[-w,-w]].map(([dx,dz])=>[p[0]+dx,p[1],p[2]+dz]);
    }
    function stem(a,b,w,tile,closed=false){
      const base=ring(a,w),tip=ring(b,w);
      for(let i=0;i<4;i++){
        const next=(i+1)%4;
        quad(tile,base[i],base[next],tip[next],tip[i],i%2 ? .83 : .96);
      }
      quad(tile,...tip,1);
      if(closed)quad(tile,...base,.72);
    }
    function fruit(pt,r,tile){
      stem([pt[0],pt[1]-r,pt[2]],[pt[0],pt[1]+r,pt[2]],r,tile,true);
    }
    function leaf(p,a,len,rise,width,tile,arch){
      const mid=offset(p,a,len*.5,rise*.55+arch),end=offset(p,a,len,rise);
      const side=a+Math.PI/2,w=width*.5;
      const L=q=>offset(q,side,-w,-w*.16),R=q=>offset(q,side,w,w*.16);
      quad(tile,L(p),R(p),R(mid),L(mid),.88,1,.5);
      quad(tile,L(mid),R(mid),R(end),L(end),1,.5,0);
    }
    const root=[0,0,0],turn=2.39996;
    if(berry){
      const fork=[0,.18,0];
      stem(root,fork,.052,5);
      for(let i=0;i<6;i++){
        const a=angle+i*turn,h=i===5 ? .78 : .41+.055*i;
        const tip=offset(fork,a,i===5 ? .02 : .225,h-fork[1]);
        stem(fork,tip,.027,5);
        for(let j=0;j<6;j++){
          const base=offset(tip,a,0,-.045*(j%3));
          leaf(base,a+j*turn,.21,j<3 ? .12 : -.135,.19,i===5&&j<3?3:2,.047);
        }
        if(id===B_BERRY_BUSH&&i<5){
          const cluster=offset(tip,a,.153,-.086);
          stem(tip,cluster,.016,4);
          fruit(offset(cluster,a+1.57,.048,.01),.05,7);
          fruit(offset(cluster,a-1.57,.05,.032),.046,6);
          fruit(offset(cluster,a,.013,-.072),.042,6);
        }
      }
    }else if(id===B_SAPLING){
      stem(root,[0,.65,0],.039,5);
      for(let j=0;j<17;j++)
        leaf([0,.23+j*.026,0],angle+j*turn,.37-j*.011,.07+j*.009,.234,j<8?2:3,.06);
    }else if(id===B_NETTLES){
      for(let i=0;i<3;i++){
        const a=angle+i*turn,h=.84-i*.135;
        const tip=offset(root,a,.08+i*.065,h);
        stem(root,tip,.017,4);
        for(let j=0;j<4;j++){
          const p=tip.map(n=>n*(.26+j*.21));
          for(let k=0;k<2;k++)
            leaf(p,a+j*1.57+k*Math.PI,.23-j*.036,.045+j*.022,.136-j*.015,1,.045);
        }
      }
    }else{
      // Rosette basse et fleurs à des hauteurs décalées.
      for(let j=0;j<14;j++){
        const f=j/14;
        leaf(root,angle+j*turn,.41-f*.27,.045+f*.32,.145,0,.07);
      }
      for(let j=0;j<3;j++){
        const a=angle+2.094*j,tip=offset(root,a,.14+j*.032,.54-.066*j);
        stem(root,tip,.014,4);
        const petals=ring(tip,.116);
        for(const v of petals)v[1]-=((v[2]-tip[2])*Math.sin(a)+(v[0]-tip[0])*Math.cos(a))*.34;
        quad(9,...petals,1);
        fruit(offset(tip,a,0,.024),.035,8);
      }
    }
  }
  return {grow,texture};
})();

// Couronne des arbres : cœur ajouré et rameaux inclinés sur les faces libres.
// Une seule texture pour le feuillage entier, partagée entre les régions.
const canopy=(()=>{
  // Écorces propres aux arbres naturels, sans recolorer le bois de construction.
  const barkMaps=[];
  function bark(kind){
    if(barkMaps[kind])return barkMaps[kind];
    const cv=document.createElement('canvas'),source=TEX[B_WOOD].side._cv;
    cv.width=source.width;cv.height=source.height;
    const ctx=cv.getContext('2d');
    ctx.drawImage(source,0,0);
    const img=ctx.getImageData(0,0,cv.width,cv.height),p=img.data;
    for(let j=0;j<p.length;j+=4){
      const l=p[j]*.5+p[j+1]*.5;
      if(kind===1){
        p[j]=169+l*.75;p[j+1]=163+l*.75;p[j+2]=139+l*.83;
      }else if(kind===2){
        p[j]*=.78;p[j+1]*=.83;p[j+2]*=.95;
      }else{
        p[j]*=1.27;p[j+1]*=.92;p[j+2]*=.85;
      }
    }
    ctx.putImageData(img,0,0);
    if(kind===1){
      for(let j=0;j<20;j++){
        ctx.fillStyle=j%3?'#443836':'#806e60';
        ctx.fillRect(Math.floor(hash(j,8,2)*cv.width),Math.floor(hash(j,2,8)*cv.height),
          Math.ceil(cv.width*(.05+.28*hash(j,3,3))),Math.max(1,Math.floor(cv.height/32)));
      }
    }
    return barkMaps[kind]=new THREE.CanvasTexture(cv,'bark');
  }

  let atlas;
  function texture(){
    if(atlas)return atlas;
    const cv=document.createElement('canvas');
    cv.width=cv.height=128;
    const pen=cv.getContext('2d'),leaves=wildPlants.texture()._cv;
    pen.imageSmoothingEnabled=false;
    function stamp(x,y,a,w,h,light){
      pen.save();
      pen.translate(x,y);
      pen.rotate(a);
      pen.drawImage(leaves,light?48:32,0,16,16,-w/2,-h,w,h);
      pen.restore();
    }
    // Une tuile dense et trois variantes de rameaux aux pointes plus claires.
    pen.save();
    pen.beginPath();pen.rect(0,0,64,64);pen.clip();
    for(let i=0;i<55;i++){
      const x=hash(i,3,17)*76-6,y=hash(i,7,9)*76-6;
      stamp(x,y,hash(i,5,11)*6.28,16,18,i>31&&i%3===0);
    }
    pen.restore();
    for(let k=1;k<=3;k++){
      pen.save();
      pen.translate((k%2)*64,k>1?64:0);
      pen.beginPath();pen.rect(0,0,64,64);pen.clip();
      pen.fillStyle='#644927';pen.fillRect(30,18,4,46);
      for(let j=0;j<3;j++){
        for(const side of [-1,1]){
          const r=hash(k,j,side);
          stamp(32,59-j*13+side*2,side*(1.15-.23*j+r*.26),22,25+r*8,j===2||r>.76);
        }
      }
      stamp(32,30,(k-2)*.24,24,29,k!==2);
      pen.restore();
    }
    // Quatre palettes dans le même atlas : un seul lot de feuillage.
    const all=document.createElement('canvas');
    all.width=all.height=256;
    const target=all.getContext('2d');
    target.drawImage(cv,0,0);
    for(let kind=1;kind<=3;kind++){
      const img=pen.getImageData(0,0,128,128),p=img.data;
      for(let j=0;j<p.length;j+=4){
        if(!p[j+3]||p[j]>p[j+1])continue;
        const g=p[j+1],r=p[j];
        if(kind===1){
          p[j]=g*.76+r*.22;p[j+1]=g*1.22;p[j+2]=g*.37;
        }else if(kind===2){
          p[j]=g*.24;p[j+1]=g*.83;p[j+2]=g*.54;
        }else{
          p[j]=g*1.40;p[j+1]=r*.83;p[j+2]=g*.16;
        }
      }
      target.putImageData(img,128*(kind%2),kind>1?128:0);
    }
    atlas=new THREE.CanvasTexture(all,'leaf');
    return atlas;
  }

  // Normale, axe transversal, axe vertical local, luminosité.
  const sides=[
    [[0,1,0],[1,0,0],[0,0,-1],1],
    [[0,-1,0],[1,0,0],[0,0,1],.62],
    [[1,0,0],[0,0,-1],[0,1,0],.85],
    [[-1,0,0],[0,0,1],[0,1,0],.85],
    [[0,0,1],[1,0,0],[0,1,0],.85],
    [[0,0,-1],[-1,0,0],[0,1,0],.85]
  ];
  function grow(bucket,get,lx,y,lz,x,z,kind=0){
    for(let i=0;i<6;i++){
      const [n,u,v,light]=sides[i];
      const other=get(lx+n[0],y+n[1],lz+n[2]);
      if(other===B_LEAF||!isTransp(other))continue;
      const salt=SEED+y*43+i*7;
      const r=hash(x,z,salt),s=hash(x,z,salt+1);
      const center=[x+.5+n[0]*.5,y+.5+n[1]*.5,z+.5+n[2]*.5];
      function point(a,b,c){
        return center.map((d,j)=>d+a*u[j]+b*v[j]+c*n[j]);
      }
      function quad(tile,a,b,c,d,shade,tip){
        const batch=bucket(B_LEAF,'canopy'),q=batch.cnt;
        const l=(kind%2)*.5+(tile%2)*.25+.002;
        const t=(kind>1?.5:0)+(tile>1?.25:0)+.002;
        batch.pos.push(...a,...b,...c,...d);
        batch.uv.push(l,t+.246,l+.246,t+.246,l+.246,t,l,t);
        batch.br.push(shade,shade,tip,tip);
        batch.idx.push(q,q+1,q+2,q,q+2,q+3);
        batch.cnt+=4;
      }
      const core=light*(.78+.14*r);
      quad(0,point(-.5,-.5,0),point(.5,-.5,0),point(.5,.5,0),point(-.5,.5,0),core,core);
      if(other!==B_AIR)continue;
      // Les rameaux pendent sur les flancs et s'ouvrent en éventail sur la cime.
      for(let j=0;j<2;j++){
        const sign=j?1:-1,noise=j?r:s;
        const a=sign*(.13+.14*noise),b=sign*(.14+.16*r);
        const dir=i<2?sign:(j&&s>.57?1:-1);
        const end=a+sign*(.28-.46*noise),h=b+dir*(.27+.32*noise);
        const reach=.26+.19*(j?s:r),w=.26+.08*noise;
        quad(1+Math.floor(3*noise),
          point(a-w,b,-.06),point(a+w,b,-.06),
          point(end+w,h+.31*(s-.5),reach),point(end-w,h-.31*(s-.5),reach),
          light*.72,Math.min(1,light*1.17));
      }
    }
  }
  return {texture,grow,bark};
})();

function buildMesh(cx,cz,refreshOnly){
  var key=ckey(cx,cz);if(chunkMeshes.has(key))return;
  var data=genChunk(cx,cz),CS=CHUNK_SIZE,CH=CHUNK_HEIGHT,ox=cx*CS,oz=cz*CS;
  var maxY=0;for(var lx2=0;lx2<CS;lx2++)for(var y2=0;y2<CH;y2++)for(var lz2=0;lz2<CS;lz2++)if(data[lx2+CS*(y2+CH*lz2)]&&y2>maxY)maxY=y2;maxY=Math.min(maxY+2,CH);
  function getD(lx,ly,lz){if(lx<0||lx>=CS||lz<0||lz>=CS||ly<0||ly>=CH)return B_AIR;return data[lx+CS*(ly+CH*lz)];}
  function getW(lx,ly,lz){if(ly<0)return B_STONE;if(ly>=CH)return B_AIR;if(lx>=0&&lx<CS&&lz>=0&&lz<CS)return data[lx+CS*(ly+CH*lz)];return getBlock(ox+lx,ly,oz+lz);}
  var bkts={},batches=[];
  function bkt(id,face){
    const k=id+'_'+face;
    // Les indices WebGL 1 restent sur 16 bits, même sur un relief très découpé.
    if(!bkts[k]||bkts[k].cnt>=65532){
      bkts[k]={id,face,pos:[],uv:[],br:[],ao:[],idx:[],cnt:0};
      batches.push(bkts[k]);
    }
    return bkts[k];
  }
  var wP=[],wU=[],wB=[],wI=[],wC=0;

  meshSolidVoxels(cx,cz,maxY,bkt);
  Airwreck.draw(data,bkt);
  const props=campParts.get(data);
  if(props)for(const [at,part] of props){
    if(data[at]===(part.support??(part.type==='fire'?B_CAMPFIRE:B_FENCE))){
      campArt.draw(bkt,part);
      maxY=Math.max(maxY,part.y+7);
    }
  }
  const styles=treeStyles.get(data);
  // Feuilles
  for(var lx=0;lx<CS;lx++)for(var y=0;y<maxY;y++)for(var lz=0;lz<CS;lz++){
    if(getD(lx,y,lz)===B_LEAF)canopy.grow(bkt,getW,lx,y,lz,ox+lx,oz+lz,styles?.get(lx+CS*(y+CH*lz)));
  }
  // Sous-bois et plantes récoltables
  for(var lx=0;lx<CS;lx++)for(var y=0;y<maxY;y++)for(var lz=0;lz<CS;lz++){
    var bid=getD(lx,y,lz);
    if(bid!==B_BERRY_BUSH&&bid!==B_BERRY_EMPTY&&bid!==B_HERB_BLOCK&&bid!==B_NETTLES&&bid!==B_SAPLING)continue;
    wildPlants.grow(bkt,bid,ox+lx,y,oz+lz);
  }
  // Eau
  var WATER_TOP=0.875;
  function waterNb(lx,ly,lz){
    if(ly<0)return B_STONE;if(ly>=CH)return B_AIR;
    if(lx>=0&&lx<CS&&lz>=0&&lz<CS)return data[lx+CS*(ly+CH*lz)];
    var ncx=Math.floor((ox+lx)/CS),ncz=Math.floor((oz+lz)/CS);
    if(!chunks.get(ckey(ncx,ncz)))return B_WATER;
    return getBlock(ox+lx,ly,oz+lz);
  }
  for(var y=0;y<maxY;y++){
    var wvis=new Uint8Array(CS*CS);
    for(var lz=0;lz<CS;lz++)for(var lx=0;lx<CS;lx++){
      if(wvis[lx+lz*CS])continue;
      if(getD(lx,y,lz)!==B_WATER)continue;
      if(waterNb(lx,y+1,lz)===B_WATER)continue;
      var ww=1;
      while(lx+ww<CS&&!wvis[lx+ww+lz*CS]&&getD(lx+ww,y,lz)===B_WATER&&waterNb(lx+ww,y+1,lz)!==B_WATER)ww++;
      var wd=1,wok=true;
      while(lz+wd<CS&&wok){
        for(var tx=0;tx<ww;tx++){
          if(wvis[lx+tx+(lz+wd)*CS]||getD(lx+tx,y,lz+wd)!==B_WATER||waterNb(lx+tx,y+1,lz+wd)===B_WATER){wok=false;break;}
        }
        if(wok)wd++;
      }
      for(var dz=0;dz<wd;dz++)for(var dx=0;dx<ww;dx++)wvis[lx+dx+(lz+dz)*CS]=1;
      var x0=ox+lx,z0=oz+lz,x1=x0+ww,z1=z0+wd,ty=y+WATER_TOP,wq=wC;
      wP.push(x0,ty,z1, x1,ty,z1, x1,ty,z0, x0,ty,z0);
      // UV locales : ne pas perdre de précision sur les îles éloignées.
      wU.push(lx/4,(lz+wd)/4, (lx+ww)/4,(lz+wd)/4, (lx+ww)/4,lz/4, lx/4,lz/4);
      for(var wb=0;wb<4;wb++)wB.push(1.0);
      wI.push(wq,wq+1,wq+2, wq,wq+2,wq+3);
      wI.push(wq,wq+3,wq+2, wq,wq+2,wq+1);
      wC+=4;
    }
  }
  var WLD=[{dx:0,dz:1,bx:[0,1,1,0],bz:[1,1,1,1]},{dx:0,dz:-1,bx:[1,0,0,1],bz:[0,0,0,0]},{dx:1,dz:0,bx:[1,1,1,1],bz:[1,0,0,1]},{dx:-1,dz:0,bx:[0,0,0,0],bz:[0,1,1,0]}];
  for(var lx=0;lx<CS;lx++)for(var y=0;y<maxY;y++)for(var lz=0;lz<CS;lz++){
    if(getD(lx,y,lz)!==B_WATER)continue;
    var wx6=ox+lx,wz6=oz+lz,topY=(waterNb(lx,y+1,lz)===B_WATER)?y+1.0:y+WATER_TOP;
    for(var wi=0;wi<WLD.length;wi++){
      var wd=WLD[wi];
      if(waterNb(lx+wd.dx,y,lz+wd.dz)!==B_AIR)continue;
      var nab=waterNb(lx+wd.dx,y+1,lz+wd.dz)===B_WATER,tF=nab?y+1.0:y+WATER_TOP,wq3=wC;
      wP.push(wx6+wd.bx[0],y,wz6+wd.bz[0], wx6+wd.bx[1],y,wz6+wd.bz[1], wx6+wd.bx[2],tF,wz6+wd.bz[2], wx6+wd.bx[3],topY,wz6+wd.bz[3]);
      var wu=(wi<2?lx:lz)/4;
      wU.push(wu,.25, wu+.25,.25, wu+.25,0, wu,0);
      for(var wb3=0;wb3<4;wb3++)wB.push(0.85);
      wI.push(wq3,wq3+1,wq3+2, wq3,wq3+2,wq3+3);
      wI.push(wq3,wq3+3,wq3+2, wq3,wq3+2,wq3+1);
      wC+=4;
    }
  }
  var group=new THREE.Group();group.userData.cx=cx;group.userData.cz=cz;group.userData.chunkSize=CS;group.userData.flames=[];group.userData.minY=0;group.userData.maxY=maxY;
  group.userData.bounds={x:ox+CS/2,z:oz+CS/2,y:maxY/2,r:CS/2+5,h:maxY/2+5};
  Airwreck.attach(data,group);
  for(const b of batches){
    if(!b.cnt)continue;
    var base=TEX[b.id]?TEX[b.id][b.face]:null;
    var tex=b.face==='wreck'?Airwreck.texture():b.face==='camp'?campArt.texture():b.face.startsWith('bark')?canopy.bark(+b.face[4]):b.face==='canopy'?canopy.texture():b.face==='plant'?wildPlants.texture():SurfaceNoise.mapChunk(b,base,SEED);
    var geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setAttribute('brightness',new THREE.Float32BufferAttribute(b.br,1));
    if(b.ao.length)geo.setAttribute('ao',{array:new Uint8Array(b.ao),itemSize:1});
    geo.index=new Uint16Array(b.idx);
    group.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex})));
  }
  if(wC>0){var wgeo=new THREE.BufferGeometry();wgeo.setAttribute('position',new THREE.Float32BufferAttribute(wP,3));wgeo.setAttribute('uv',new THREE.Float32BufferAttribute(wU,2));wgeo.setAttribute('brightness',new THREE.Float32BufferAttribute(wB,1));wgeo.index=new Uint16Array(wI);group.add(new THREE.Mesh(wgeo,new THREE.MeshBasicMaterial({map:TEX[B_WATER]?TEX[B_WATER].top:null,transparent:true,opacity:0.88})));}
    var bark=SurfaceNoise.solid(0x6b4a26,'bark');
  var barkD=SurfaceNoise.solid(0x4a3014,'bark');
  var barkL=SurfaceNoise.solid(0x8a6234,'bark');
  var ropeM=SurfaceNoise.solid(0xc2a070,'cloth');
  var leafM=SurfaceNoise.solid(0x4a6a28,'leaf');
  var stoneM=SurfaceNoise.solid(0x7a7870,'stone');
  var fireM=new THREE.MeshBasicMaterial({color:0xff6418});
  var fireL=new THREE.MeshBasicMaterial({color:0xffe060});
  var clothM=SurfaceNoise.solid(0x8a6a40,'cloth');
  function wbox(mat,sx,sy,sz,px,py,pz){
    var m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);
    m.position.set(px,py,pz);return m;
  }
  function wallAlongXAt(x,y,z){
    if(!isWallB(getBlock(x,y,z))){
      if(isWallB(getBlock(x,y-1,z)))y=y-1;
      else if(isWallB(getBlock(x,y+1,z)))y=y+1;
      else return null;
    }
    var k=x+','+y+','+z, rk=_buildRoot[k]||k, d=_buildDir[rk];
    if(d===undefined)d=_buildDir[k];
    if(d!==undefined)return d===0||d===2;
    if(isWallB(getBlock(x+1,y,z))||isWallB(getBlock(x-1,y,z)))return true;
    if(isWallB(getBlock(x,y,z+1))||isWallB(getBlock(x,y,z-1)))return false;
    return null;
  }
  function joinWallCorners(grp, alongX, wwx, wy, wwz, span){return;
    var gx=alongX?wwx+span/2:wwx+0.5;
    var gz=alongX?wwz+0.5:wwz+span/2;
    var x0=wwx, z0=wwz, x1=alongX?wwx+span-1:wwx, z1=alongX?wwz:wwz+span-1;
    var seen={};
    function post(lx,lz){
      var key=Math.round(lx*4)+','+Math.round(lz*4);
      if(seen[key])return;seen[key]=1;
      grp.add(wbox(barkD,0.18,2.0,0.18, lx, 1.0, lz));
    }
    for(var x=x0-1;x<=x1+1;x++){
      for(var z=z0-1;z<=z1+1;z++){
        if(x>=x0&&x<=x1&&z>=z0&&z<=z1)continue;
        var nAlong=wallAlongXAt(x,wy,z);
        if(nAlong===null||nAlong===alongX)continue;
        if(alongX) post((x+0.5)-gx, 0);
        else post(0, (z+0.5)-gz);
      }
    }
  }
  function addFlame(parent,x,y,z,kind,factor=1){
    var camp=kind==='camp';
    var matO=new THREE.MeshBasicMaterial({color:0xff6418});
    var matY=new THREE.MeshBasicMaterial({color:0xffe060});
    var cs=camp?0.18:0.09, ch=camp?0.34:0.16, ts=camp?0.08:0.045, th=camp?0.24:0.11;
    var core=wbox(matO,cs*factor,ch*factor,cs*factor,x,y,z);
    var tip=wbox(matY,ts*factor,th*factor,ts*factor,x,y+(camp?0.16*factor:0.1),z);
    parent.add(core);parent.add(tip);
    group.userData.flames.push({core:core,tip:tip,matO:matO,matY:matY,kind:kind,ph:Math.random()*6.28,cy:y,ty:y+(camp?0.16*factor:0.1),cx:x,cz:z});
  }
  function stickRail(g,dx,dz,y,len){
    var m=wbox(barkD, dx?len:0.07, 0.07, dz?len:0.07, dx*0.28, y, dz*0.28);
    m.rotation.x=(dz?0.08:0); m.rotation.z=(dx?0.06:0);
    g.add(m);
    g.add(wbox(ropeM,0.05,0.05,0.05, dx*0.06, y, dz*0.06));
  }
  for(var flx=0;flx<CS;flx++)for(var fy=0;fy<maxY;fy++)for(var flz=0;flz<CS;flz++){
    if(getD(flx,fy,flz)!==B_FENCE||props?.has(flx+CS*(fy+CH*flz)))continue;
    var fg=new THREE.Group();
    var post=wbox(bark,0.12,1.18,0.11,0.03,0.55,-0.02);
    post.rotation.y=0.18;post.rotation.z=0.05;fg.add(post);
    var nC=fenceConnects(getW(flx,fy,flz-1)),sC=fenceConnects(getW(flx,fy,flz+1));
    var wC2=fenceConnects(getW(flx-1,fy,flz)),eC=fenceConnects(getW(flx+1,fy,flz));
    if(nC){stickRail(fg,0,-1,0.42,0.5);stickRail(fg,0,-1,0.82,0.48);}
    if(sC){stickRail(fg,0,1,0.4,0.5);stickRail(fg,0,1,0.84,0.46);}
    if(wC2){stickRail(fg,-1,0,0.44,0.5);stickRail(fg,-1,0,0.8,0.48);}
    if(eC){stickRail(fg,1,0,0.41,0.5);stickRail(fg,1,0,0.83,0.47);}
    fg.position.set(ox+flx+0.5,fy,oz+flz+0.5);
    group.add(fg);
  }
  for(var dlx=0;dlx<CS;dlx++)for(var dy=0;dy<maxY;dy++)for(var dlz=0;dlz<CS;dlz++){
    if(getD(dlx,dy,dlz)!==B_DOOR)continue;
    var dwx=ox+dlx,dwz=oz+dlz;
    var st=_doorState[doorKey(dwx,dy,dwz)]||{dir:0,open:false};
    var dir=st.dir||0,open=!!st.open;
    var dg=new THREE.Group();
    function addLogDoor(alongX){
      for(var i=0;i<5;i++){
        var o=-0.40+i*0.20, t=0.16+(i%2)*0.02, h=1.96-(i%3)*0.02;
        if(alongX) dg.add(wbox(i%2?bark:barkD, t,h,0.16, o, h/2, 0));
        else dg.add(wbox(i%2?bark:barkL, 0.16,h,t, 0, h/2, o));
      }
      if(alongX){
        dg.add(wbox(ropeM,0.92,0.05,0.18,0,0.48,0));
        dg.add(wbox(ropeM,0.92,0.05,0.18,0,1.38,0));
        dg.add(wbox(barkL,0.08,0.22,0.08,0.36,1.0,0.1));
      } else {
        dg.add(wbox(ropeM,0.18,0.05,0.92,0,0.48,0));
        dg.add(wbox(ropeM,0.18,0.05,0.92,0,1.38,0));
        dg.add(wbox(barkL,0.08,0.22,0.08,0.1,1.0,0.36));
      }
    }
    var alongClosed=(dir===0||dir===2);
    addLogDoor(open?!alongClosed:alongClosed);
    dg.position.set(dwx+0.5,dy,dwz+0.5);
    group.add(dg);
  }
  var u16=1/16;
  for(var slx=0;slx<CS;slx++)for(var sy=0;sy<maxY;sy++)for(var slz=0;slz<CS;slz++){
    if(getD(slx,sy,slz)!==B_STAIRS)continue;
    var swx=ox+slx,swz=oz+slz,sk=swx+','+sy+','+swz;
    ensureBuildMeta(swx,sy,swz,B_STAIRS);
    if(_buildRoot[sk]&&_buildRoot[sk]!==sk)continue;
    var sdir=_buildDir[sk]||0;
    var sg=new THREE.Group();
    for(var si=0;si<5;si++){
      var zz=si*0.48-0.06,yy=si*0.5+0.07;
      sg.add(wbox(si%2?bark:barkD,0.92,0.12,0.46,0,yy,zz));
    }
    sg.add(wbox(ropeM,0.06,2.1,0.06,0.42,1.12,0.9));
    sg.add(wbox(ropeM,0.06,2.1,0.06,-0.42,1.12,0.9));
    sg.rotation.y=[0,-Math.PI/2,Math.PI,Math.PI/2][sdir];
    sg.position.set(swx+0.5,sy,swz+0.5);
    group.add(sg);
  }
  for(var blx=0;blx<CS;blx++)for(var by=0;by<maxY;by++)for(var blz=0;blz<CS;blz++){
    if(getD(blx,by,blz)!==B_BED)continue;
    var bg=new THREE.Group();
    bg.add(wbox(barkD,0.08,0.22,0.08, 0.4,0.11, 0.4));
    bg.add(wbox(barkD,0.08,0.22,0.08,-0.4,0.11, 0.4));
    bg.add(wbox(barkD,0.08,0.22,0.08, 0.4,0.11,-0.4));
    bg.add(wbox(barkD,0.08,0.22,0.08,-0.4,0.11,-0.4));
    bg.add(wbox(bark,0.9,0.08,0.9,0,0.16,0));
    bg.add(wbox(leafM,0.82,0.1,0.82,0,0.24,0));
    bg.add(wbox(barkL,0.28,0.1,0.5,0,0.32,-0.22));
    bg.add(wbox(ropeM,0.9,0.04,0.04,0,0.2,0.38));
    bg.position.set(ox+blx+0.5,by,oz+blz+0.5);
    bg.rotation.y=yawFromDir(blockDirAt(ox+blx,by,oz+blz));
    group.add(bg);
  }
  for(var mlx=0;mlx<CS;mlx++)for(var my=0;my<maxY;my++)for(var mlz=0;mlz<CS;mlz++){
    if(getD(mlx,my,mlz)!==B_CAMPFIRE)continue;
    var mg=new THREE.Group();
    var log1=wbox(barkD,0.7,0.12,0.14,0,0.08,0.12);log1.rotation.y=0.4;mg.add(log1);
    var log2=wbox(bark,0.65,0.12,0.14,0.08,0.1,-0.1);log2.rotation.y=-0.7;mg.add(log2);
    var log3=wbox(barkL,0.6,0.12,0.14,-0.1,0.14,0);log3.rotation.y=1.2;mg.add(log3);
    mg.add(wbox(stoneM,0.16,0.1,0.14, 0.38,0.05, 0.22));
    mg.add(wbox(stoneM,0.14,0.1,0.16,-0.36,0.05, 0.18));
    mg.add(wbox(stoneM,0.15,0.1,0.14, 0.2,0.05,-0.36));
    mg.add(wbox(stoneM,0.14,0.1,0.15,-0.22,0.05,-0.32));
    const f=props?.get(mlx+CS*(my+CH*mlz))?.type==='fire'?2.4:1;
    addFlame(mg,0,0.28*f,0,'camp',f);
    addFlame(mg,0.07*f,0.22*f,0.05*f,'camp',f);
    addFlame(mg,-0.06*f,0.2*f,-0.04*f,'camp',f);
    mg.position.set(ox+mlx+0.5,my,oz+mlz+0.5);
    mg.rotation.y=yawFromDir(blockDirAt(ox+mlx,my,oz+mlz));
    group.add(mg);
  }
  for(var xlx=0;xlx<CS;xlx++)for(var xy=0;xy<maxY;xy++)for(var xlz=0;xlz<CS;xlz++){
    if(getD(xlx,xy,xlz)!==B_TORCH)continue;
    var xg=new THREE.Group();
    var st=wbox(barkD,0.07,0.7,0.07,0,0.35,0);st.rotation.z=0.08;xg.add(st);
    xg.add(wbox(clothM,0.1,0.12,0.1,0,0.68,0));
    addFlame(xg,0,0.82,0,'torch');
    xg.position.set(ox+xlx+0.5,xy,oz+xlz+0.5);
    group.add(xg);
  }
  for(var wlx=0;wlx<CS;wlx++)for(var wy=0;wy<maxY;wy++)for(var wlz=0;wlz<CS;wlz++){
    var wb=getD(wlx,wy,wlz);
    if(wb!==B_WALL&&wb!==B_FLOOR&&wb!==B_ROOF&&wb!==B_WALL_NARROW)continue;
    var wwx=ox+wlx,wwz=oz+wlz;
    var bk=wwx+','+wy+','+wwz;
    ensureBuildMeta(wwx,wy,wwz,wb);
    if(_buildRoot[bk]&&_buildRoot[bk]!==bk)continue;
    if(wb===B_WALL){
      if(getBlock(wwx,wy-1,wwz)===B_WALL)continue;
      var nL=wwx-1,nB=wwz-1;
      var rL=_buildRoot[nL+','+wy+','+wwz], rB=_buildRoot[wwx+','+wy+','+nB];
      if(!_buildRoot[bk]){
        if(getBlock(nL,wy,wwz)===B_WALL&&!rL)continue;
        if(getBlock(wwx,wy,nB)===B_WALL&&!rB)continue;
      }
    }
    if(wb===B_WALL_NARROW){
      if(getBlock(wwx,wy-1,wwz)===B_WALL_NARROW)continue;
      var dirN=_buildDir[bk]||0, alongN=(dirN===0||dirN===2);
      var ng=new THREE.Group();
      for(var ni=0;ni<5;ni++){
        var no=-0.42+ni*0.21, nt=0.18+(ni%2)*0.02, nh=2.0-(ni%3)*0.03;
        if(alongN) ng.add(wbox(ni%2?bark:barkD, nt, nh, 0.22, no, nh/2, 0));
        else ng.add(wbox(ni%2?bark:barkL, 0.22, nh, nt, 0, nh/2, no));
      }
      if(alongN){
        ng.add(wbox(ropeM,0.96,0.06,0.18,0,0.48,0));
        ng.add(wbox(ropeM,0.96,0.06,0.18,0,1.42,0));
      } else {
        ng.add(wbox(ropeM,0.18,0.06,0.96,0,0.48,0));
        ng.add(wbox(ropeM,0.18,0.06,0.96,0,1.42,0));
      }
      ng.position.set(wwx+0.5,wy,wwz+0.5);
      group.add(ng);
      continue;
    }
    var dir=_buildDir[bk]||0;
    var alongX=(dir===0||dir===2);
    var box=wallPieceBox(bk,wwx,wy,wwz,alongX);
    if(box.spanX>box.spanZ)alongX=true;
    else if(box.spanZ>box.spanX)alongX=false;
    var bg=new THREE.Group();
    if(wb===B_WALL){
      var hasWin=!!_buildWin[bk];
      var span=2, nLog=8, thick=0.22;
      for(var i=0;i<nLog;i++){
        var o=-0.94+i*(1.88/7);
        var t=0.20+(i%2)*0.02, h=2.0-(i%3)*0.04;
        var inWin=hasWin&&i>=2&&i<=5;
        if(inWin){
          if(alongX){bg.add(wbox(i%2?bark:barkD,t,0.55,thick,o,0.28,0));bg.add(wbox(i%2?bark:barkD,t,0.52,thick,o,1.72,0));}
          else {bg.add(wbox(i%2?bark:barkL,thick,0.55,t,0,0.28,o));bg.add(wbox(i%2?bark:barkL,thick,0.52,t,0,1.72,o));}
        } else {
          if(alongX) bg.add(wbox(i%2?bark:barkD,t,h,thick,o,h/2,0));
          else bg.add(wbox(i%2?bark:barkL,thick,h,t,0,h/2,o));
        }
      }
      if(alongX){bg.add(wbox(ropeM,1.96,0.06,0.18,0,0.48,0));bg.add(wbox(ropeM,1.96,0.06,0.18,0,1.42,0));}
      else {bg.add(wbox(ropeM,0.18,0.06,1.96,0,0.48,0));bg.add(wbox(ropeM,0.18,0.06,1.96,0,1.42,0));}
      if(hasWin){
        if(alongX){
          bg.add(wbox(barkL,0.9,0.1,0.24,0,0.56,0));
          bg.add(wbox(barkL,0.9,0.1,0.24,0,1.46,0));
          bg.add(wbox(barkD,0.08,0.9,0.2,-0.42,1.0,0));
          bg.add(wbox(barkD,0.08,0.9,0.2,0.42,1.0,0));
        } else {
          bg.add(wbox(barkL,0.24,0.1,0.9,0,0.56,0));
          bg.add(wbox(barkL,0.24,0.1,0.9,0,1.46,0));
          bg.add(wbox(barkD,0.2,0.9,0.08,0,1.0,-0.42));
          bg.add(wbox(barkD,0.2,0.9,0.08,0,1.0,0.42));
        }
      }
      joinWallCorners(bg, alongX, box.minx, wy, box.minz, 2);
      bg.position.set(alongX?box.minx+1:wwx+0.5, wy, alongX?wwz+0.5:box.minz+1);
    } else if(wb===B_FLOOR){
      for(var i=0;i<9;i++){
        var o=-0.9+i*0.22,t=0.16+(i%2)*0.02;
        if(alongX) bg.add(wbox(i%2?bark:barkD,1.95,t,0.2,0,0.08,o));
        else bg.add(wbox(i%2?bark:barkL,0.2,t,1.95,o,0.08,0));
      }
      bg.add(wbox(ropeM,0.2,0.04,0.2,0.7,0.12,0.7));
      bg.add(wbox(ropeM,0.2,0.04,0.2,-0.7,0.12,-0.7));
      bg.position.set(wwx+1,wy,wwz+1);
    } else {
      var ang=0.42;
      for(var i=0;i<9;i++){
        var o=-0.9+i*0.22,lg;
        if(dir===0||dir===2){
          lg=wbox(i%2?bark:barkD,0.18,0.12,2.15,o,0.7,0);
          lg.rotation.x=(dir===0)?ang:-ang;
        } else {
          lg=wbox(i%2?bark:barkL,2.15,0.12,0.18,0,0.7,o);
          lg.rotation.z=(dir===1)?-ang:ang;
        }
        bg.add(lg);
      }
      bg.add(wbox(ropeM,1.8,0.05,0.05,0,1.15,dir===0?-0.5:(dir===2?0.5:0)));
      bg.position.set(wwx+1,wy,wwz+1);
    }
    group.add(bg);
  }
  for(var clx=0;clx<CS;clx++)for(var cy=0;cy<maxY;cy++)for(var clz=0;clz<CS;clz++){
    if(getD(clx,cy,clz)!==B_CHEST)continue;
    var cg=new THREE.Group();
    addChestModel(cg);
    cg.position.set(ox+clx+0.5,cy,oz+clz+0.5);
    cg.rotation.y=yawFromDir(blockDirAt(ox+clx,cy,oz+clz));
    group.add(cg);
  }
  var grillTopM=new THREE.MeshBasicMaterial({map:TEX[B_GRILL].top});
  var grillSideM=new THREE.MeshBasicMaterial({map:TEX[B_GRILL].side});
  for(var glx=0;glx<CS;glx++)for(var gy=0;gy<maxY;gy++)for(var glz=0;glz<CS;glz++){
    if(getD(glx,gy,glz)!==B_GRILL)continue;
    var gg=new THREE.Group();
    gg.add(wbox(grillSideM,1,14*u16,1,0,7*u16,0));
    gg.add(wbox(grillTopM,1,2*u16,1,0,15*u16,0));
    gg.position.set(ox+glx+0.5,gy,oz+glz+0.5);
    gg.rotation.y=yawFromDir(blockDirAt(ox+glx,gy,oz+glz));
    group.add(gg);
  }
  var tentC=new THREE.MeshBasicMaterial({map:TEX[B_TENT].top});
  var tentD=new THREE.MeshBasicMaterial({map:TEX[B_TENT].side});
  var tentPole=SurfaceNoise.solid(0x6a4420,'bark');
  var tentOpen=new THREE.MeshBasicMaterial({color:0x140e08});
  var tentRope=SurfaceNoise.solid(0xc4a86a,'cloth');
  for(var tlx=0;tlx<CS;tlx++)for(var ty=0;ty<maxY;ty++)for(var tlz=0;tlz<CS;tlz++){
    if(getD(tlx,ty,tlz)!==B_TENT)continue;
    var tg=new THREE.Group();
    tg.add(wbox(tentD,0.92,0.04,1.18,0,0.02,0.02));
    var L=wbox(tentC,1.24,0.05,1.22,0.27,0.56,0);
    L.rotation.z=-0.58;
    tg.add(L);
    var R=wbox(tentC,1.24,0.05,1.22,-0.27,0.56,0);
    R.rotation.z=0.58;
    tg.add(R);
    tg.add(wbox(tentPole,0.05,0.05,1.28,0,1.08,0));
    tg.add(wbox(tentPole,0.05,1.08,0.05,0.44,0.54,0.58));
    tg.add(wbox(tentPole,0.05,1.08,0.05,-0.44,0.54,0.58));
    tg.add(wbox(tentPole,0.05,1.08,0.05,0.44,0.54,-0.56));
    tg.add(wbox(tentPole,0.05,1.08,0.05,-0.44,0.54,-0.56));
    tg.add(wbox(tentOpen,0.26,0.7,0.04,0,0.36,0.62));
    var fL=wbox(tentD,0.2,0.68,0.03,0.2,0.38,0.6);fL.rotation.y=-0.4;tg.add(fL);
    var fR=wbox(tentD,0.2,0.68,0.03,-0.2,0.38,0.6);fR.rotation.y=0.4;tg.add(fR);
    tg.add(wbox(tentPole,0.04,0.14,0.04,0.5,0.07,0.66));
    tg.add(wbox(tentPole,0.04,0.14,0.04,-0.5,0.07,0.66));
    tg.add(wbox(tentPole,0.04,0.14,0.04,0.5,0.07,-0.62));
    tg.add(wbox(tentPole,0.04,0.14,0.04,-0.5,0.07,-0.62));
    tg.add(wbox(tentRope,0.02,0.02,0.36,0.48,0.12,0.42));
    tg.add(wbox(tentRope,0.02,0.02,0.36,-0.48,0.12,0.42));
    tg.add(wbox(tentC,0.08,0.16,0.02,0,1.18,0.12));
    tg.position.set(ox+tlx+0.5,ty,oz+tlz+0.5);
    tg.rotation.y=yawFromDir(blockDirAt(ox+tlx,ty,oz+tlz));
    group.add(tg);
  }
  for(var klx=0;klx<CS;klx++)for(var ky=0;ky<maxY;ky++)for(var klz=0;klz<CS;klz++){
    var kb=getD(klx,ky,klz);
    if(kb!==B_WATER_COLLECTOR&&kb!==B_WATER_COLLECTOR_FULL)continue;
    var kg=new THREE.Group();
    addCollectorModel(kg, kb===B_WATER_COLLECTOR_FULL);
    kg.position.set(ox+klx+0.5,ky,oz+klz+0.5);
    kg.rotation.y=yawFromDir(blockDirAt(ox+klx,ky,oz+klz));
    group.add(kg);
  }
    var mushCap=SurfaceNoise.solid(0xc44a28,'item');
  var mushStem=SurfaceNoise.solid(0xf0e6c8,'item');
  var mushSpot=SurfaceNoise.solid(0xf7edd8,'item');
  var mushCapT=SurfaceNoise.solid(0x6b3488,'item');
  function addTinyShroom(g,x,z,sc,toxic){
    var st=new THREE.Mesh(new THREE.BoxGeometry(0.035*sc,0.07*sc,0.035*sc),mushStem);
    st.position.set(x,0.035*sc,z);g.add(st);
    var cap=new THREE.Mesh(new THREE.BoxGeometry(0.09*sc,0.045*sc,0.09*sc),toxic?mushCapT:mushCap);
    cap.position.set(x,0.085*sc,z);g.add(cap);
    var sp=new THREE.Mesh(new THREE.BoxGeometry(0.028*sc,0.012*sc,0.028*sc),mushSpot);
    sp.position.set(x+0.018*sc,0.11*sc,z-0.012*sc);g.add(sp);
  }
  for(var mlx=0;mlx<CS;mlx++)for(var my=0;my<maxY;my++)for(var mlz=0;mlz<CS;mlz++){
    if(getD(mlx,my,mlz)!==B_MUSHROOM_BLOCK)continue;
    var toxic=hash(ox+mlx,oz+mlz,SEED+770)>0.35;
    var mg=new THREE.Group();
    addTinyShroom(mg,0.00,0.00,1.35,toxic);
    addTinyShroom(mg,0.08,0.06,0.95,toxic);
    addTinyShroom(mg,-0.07,0.05,1.05,toxic);
    var jx=(hash(ox+mlx,oz+mlz,11)-0.5)*0.22,jz=(hash(ox+mlx,oz+mlz,12)-0.5)*0.22;
    mg.position.set(ox+mlx+0.5+jx,my,oz+mlz+0.5+jz);
    group.add(mg);
  }
scene.add(group);chunkMeshes.set(key,group);if(gameStarted&&!refreshOnly){trySpawnAnimalsInChunk(cx,cz);if(typeof spawnPebblesInChunk==='function')spawnPebblesInChunk(cx,cz);
  // Spawn guerriers dans les villages si pas encore fait
  if(genChunk._villageSpawns){
    for(var vsi=0;vsi<genChunk._villageSpawns.length;vsi++){
      var vs=genChunk._villageSpawns[vsi];
      if(vs.spawned)continue;
      var vscx=Math.floor(vs.x/CHUNK_SIZE),vscz=Math.floor(vs.z/CHUNK_SIZE);
      if(Math.abs(cx-vscx)<=1&&Math.abs(cz-vscz)<=1){
        // Attendre que le sol soit chargé. Éviter les murs et les toits.
        const gy=vs.h+1;
        if(!vs.guards)vs.guards=3+Math.floor(Math.random()*3);
        const points=[];
        for(let i=0;i<96&&points.length<vs.guards;i++){
          const angle=i*2.39996,dist=4+i%8;
          const x=vs.x+Math.round(Math.cos(angle)*dist),z=vs.z+Math.round(Math.sin(angle)*dist);
          if(isTransp(getBlock(x,gy-1,z))||getBlock(x,gy,z)!==B_AIR||getBlock(x,gy+1,z)!==B_AIR)continue;
          if(points.some(([a,b])=>(a-x)**2+(b-z)**2<4))continue;
          points.push([x,z]);
        }
        if(points.length<vs.guards)continue;
        vs.spawned=true;
        for(const [x,z] of points)spawnAnimal(Math.random()<.4?'mutant':'guerrier',x+.5,gy,z+.5);
      }
    }
  }
  // Camps de la grotte
  if(CAVE_NET.campSpawns){
    for(var csi=0;csi<CAVE_NET.campSpawns.length;csi++){
      var cs=CAVE_NET.campSpawns[csi];
      if(cs.spawned)continue;
      if(Math.abs(cx-cs.cx)<=1&&Math.abs(cz-cs.cz)<=1){
        cs.spawned=true;
        var nE=2+Math.floor(Math.random()*2);
        for(var ei=0;ei<nE;ei++){
          var ex2=cs.x-3+Math.floor(Math.random()*7), ez2=cs.z-3+Math.floor(Math.random()*7);
          spawnAnimal(Math.random()<0.5?'rodeur':'guerrier',ex2,CAVE_NET.Y+0.1,ez2);
        }
      }
    }
  }
}
}

// Tuiles de 16 × 16 colonnes. Même grille que les régions proches, puis
// regroupement par puissances de deux sans interpolation des altitudes.
const horizon=(()=>{
  const active=new Map(),pool=[],samples=new Map();
  let material,last;
  // Une planche commune pour conserver les textures sans multiplier les appels WebGL.
  const surfaces=[B_GRASS,B_GRASS,B_DIRT,B_STONE,B_GRAVEL,B_SAND,B_SNOW,B_WATER,
    B_WOOD,B_WOOD,B_LEAF,B_LEAF,B_LEAF,B_LEAF];
  function atlas(){
    const cv=document.createElement('canvas');
    cv.width=cv.height=256;
    const ctx=cv.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    const small=document.createElement('canvas');
    const pen=small.getContext('2d');
    surfaces.forEach((id,i)=>{
      const x=(i%8)*32,y=Math.floor(i/8)*32;
      const tint=['#467b25','#87b238','#176249','#bd4a14'][i-10];
      ctx.fillStyle=tint||'#236abc';ctx.fillRect(x,y,32,32);
      ctx.drawImage(TEX[id][i===1||i===9?'side':'top']._cv,x,y,32,32);
      if(tint){ctx.globalAlpha=.54;ctx.fillStyle=tint;ctx.fillRect(x,y,32,32);ctx.globalAlpha=1;}
      // Préfiltrer les motifs subpixel pour les niveaux éloignés.
      for(let level=1;level<=3;level++){
        const size=16>>level;
        small.width=small.height=size;
        pen.imageSmoothingQuality='high';
        pen.drawImage(cv,x,y,32,32,0,0,size,size);
        ctx.drawImage(small,x,y+level*64,32,32);
      }
    });
    return new THREE.CanvasTexture(cv);
  }
  function sample(x,z){
    const key=x+z*16384;
    let c=samples.get(key);
    if(c)return c;
    const t=Atlas.at(x,z),h=t.h,sea=!t.island&&!t.wood;
    const r=hash(x*3.7+5,z*2.9+7,SEED+42);
    const cliff=t.biome==='mountain'&&h>(t.alpine?50:56);
    const snow=t.massif?t.snow:t.alpine&&(h>78||h>64&&r>.32);
    const rock=t.biome==='mountain'&&r>.38;
    const color=sea?7:t.wood?8:t.biome==='beach'?5:t.path?(t.massif&&h>50||r>.74?4:5):
      snow?6:cliff||rock?(r>.62?3:4):0;
    c={h:sea?Math.max(20,t.fall)-.125:h,color,
      side:sea?7:t.wood?9:color===5?5:cliff||rock?3:2,
      tree:sea?null:naturalTree(x,z,h,t.biome),forest:t.biome==='forest',
      green:t.biome==='plain'||t.biome==='forest'};
    samples.set(key,c);
    return c;
  }
  function build(tile,mesh,lookup){
    const {x,z,s}=tile;
    const pos=[],uv=[],br=[],indices=[],surface=[];
    const level=s===1?0:s===2?1:s<=4?2:3;
    let minY=Infinity,maxY=-Infinity;
    // Un rectangle par face visible. Les parois sont partagées entre les
    // deux colonnes et suivent la résolution la plus fine au raccord.
    function quad(a,y,b,u,v,w,color,light){
      minY=Math.min(minY,y,v);maxY=Math.max(maxY,y,v);
      const k=br.length;
      const width=u-a||w-b,height=y===v?w-b:v-y;
      if(y===v)pos.push(a,y,b,u,y,b,u,y,w,a,y,w);
      else pos.push(a,y,b,u,y,w,u,v,w,a,v,b);
      uv.push(0,height,width,height,width,0,0,0);
      for(let i=0;i<4;i++){br.push(light);surface.push(color+16*level);}
      indices.push(k,k+1,k+2,k,k+2,k+3);
    }
    function box(a,y,b,u,v,w,color){
      quad(a,v,b,u,v,w,color,1);
      quad(a,y,b,a,v,w,color,.68);quad(u,y,b,u,v,w,color,.86);
      quad(a,y,b,u,v,b,color,.64);quad(a,y,w,u,v,w,color,.8);
    }
    function wall(c,n,a,b,u,w){
      if(n.h===c.h)return;
      const top=c.h>n.h?c:n;
      const base=Math.min(c.h,n.h),light=a===u?.85:.7;
      const split=top.color===6?Math.max(base,top.h-2):top.color===0?Math.max(base,top.h-1):top.h;
      if(split>base)quad(a,base,b,u,split,w,top.side,light);
      if(split<top.h)quad(a,split,b,u,top.h,w,top.color===0?1:top.color,light);
    }
    for(let i=0;i<16;i++)for(let j=0;j<16;j++){
      const a=x+i*s,b=z+j*s,u=a+s,w=b+s;
      const c=sample(a,b),h=c.h;
      quad(a,h,b,u,h,w,c.color,.9+.14*hash(a,b,SEED+27));
      if(i)wall(c,sample(a-s,b),a,b,a,w);
      if(j)wall(c,sample(a,b-s),a,b,u,b);
      function border(dx,dz,A,B,U,W){
        const t=lookup(a+dx,b+dz);
        if(t<s)return;
        wall(c,sample(Math.floor((a+dx)/t)*t,Math.floor((b+dz)/t)*t),A,B,U,W);
      }
      if(!i)border(-1,0,a,b,a,w);
      if(!j)border(0,-1,a,b,u,b);
      if(i===15)border(s,0,u,b,u,w);
      if(j===15)border(0,s,a,w,u,w);
      // Troncs et houppiers simplifiés, puis groupes d'arbres au loin.
      const r=hash(a,b,SEED+712);
      const tree=c.tree;
      if(s<=4&&(tree||(s>1&&c.green&&r<(c.forest?.021:.008)*(s*s-1)))){
        const {top,kind}=tree||treePlan(a,b,h,c.forest?'forest':'plain');
        const leaf=10+kind;
        box(a,h,b,a+1,top,b+1,9);
        if(kind===2){
          box(a-2,top-3,b-2,a+3,top-1,b+3,leaf);
          box(a-1,top-1,b-1,a+2,top+2,b+2,leaf);
          box(a,top+2,b,a+1,top+4,b+1,leaf);
        }else{
          const radius=kind===1?1:2;
          box(a-radius,top-1,b-radius,a+1+radius,top+2,b+1+radius,leaf);
          box(a-1,top+2,b-1,a+2,top+3+(kind===1?2:0),b+2,leaf);
          if(s<=2&&kind!==1)box(a-3,top,b-1,a+4,top+1,b+2,leaf);
        }
      }else if(s>4&&c.green&&r<(c.forest?.76:.43)){
        box(a,h,b,u,h+5+Math.floor(r*6),w,r<.18?11:10);
      }
    }
    const geo=mesh.geometry;
    mesh.userData.bounds={x:x+8*s,z:z+8*s,y:(minY+maxY)/2,r:8*s+5,h:(maxY-minY)/2};
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('brightness',new THREE.Float32BufferAttribute(br,1));
    geo.setAttribute('surface',{array:new Uint8Array(surface),itemSize:1});
    geo.index=new Uint16Array(indices);
    mesh._dirty=true;
  }
  function update(cx,cz){
    const stamp=[cx,cz,RENDER_DIST,SEED].join('/');
    if(last===stamp)return;
    if(!material){
      material=new THREE.MeshBasicMaterial({map:atlas()});
      material.landscape=true;
    }
    if(samples.size>200000)samples.clear();
    const tiles=new Map();
    function visit(a,b,s){
      const d=Math.max(a-cx,cx-a-s+1,b-cz,cz-b-s+1);
      if(d>54)return;
      if(s>1&&d<=Math.max(RENDER_DIST+1,s*(s===2?2.5:s<=8?2.25:1.75))){
        const m=s/2;
        visit(a,b,m);visit(a+m,b,m);visit(a,b+m,m);visit(a+m,b+m,m);
      }else if(d>RENDER_DIST){
        tiles.set(a+8192*b,{x:a*16,z:b*16,s});
      }
    }
    for(let a=Math.floor((cx-54)/32)*32;a<=cx+54;a+=32)
      for(let b=Math.floor((cz-54)/32)*32;b<=cz+54;b+=32)visit(a,b,32);
    function lookup(x,z){
      for(let s=1;s<=32;s*=2){
        const k=s*(Math.floor(x/(16*s))+8192*Math.floor(z/(16*s)));
        if(tiles.get(k)?.s===s)return s;
      }
      return 1;
    }
    // Une tuile peut avoir plusieurs voisins de résolutions différentes.
    // Ne reconstruire que les tuiles dont une bordure a changé.
    for(const [key,t] of tiles){
      const {x,z,s}=t;
      let signature=String(s);
      for(let i=0;i<16*s;i+=16)
        signature+=String.fromCharCode(lookup(x-1,z+i),lookup(x+16*s,z+i),
          lookup(x+i,z-1),lookup(x+i,z+16*s));
      t.signature=signature;
    }
    for(const [key,t] of active){
      if(t.signature===tiles.get(key)?.signature)continue;
      scene.remove(t.mesh);pool.push(t.mesh);active.delete(key);
    }
    for(const [key,t] of tiles){
      if(active.has(key))continue;
      t.mesh=pool.pop()||new THREE.Mesh(new THREE.BufferGeometry(),material);
      build(t,t.mesh,lookup);
      scene.add(t.mesh);active.set(key,t);
    }
    last=stamp;
  }
  return {update};
})();
function updateChunkVisibility(){
  if(!highlands)return;
  const x=Math.floor(player.pos.x/CHUNK_SIZE),z=Math.floor(player.pos.z/CHUNK_SIZE);
  chunkMeshes.forEach(mesh=>{
    const {cx,cz}=mesh.userData;
    mesh.visible=Math.max(Math.abs(cx-x),Math.abs(cz-z))<=RENDER_DIST;
  });
  horizon.update(x,z);
}

function makeBlockOutline(){
  var g=new THREE.Group();
  var mat=new THREE.MeshBasicMaterial({color:0xffffff});
  function edge(sx,sy,sz,x,y,z){
    var geo=new THREE.BoxGeometry(sx,sy,sz);
    var br=geo.attributes.brightness;
    if(br&&br.array){for(var i=0;i<br.array.length;i++)br.array[i]=1;}
    var m=new THREE.Mesh(geo,mat);
    m.position.set(x,y,z);g.add(m);
  }
  var t=0.016,a=0.508,L=1.016;
  var cs=[-a,a];
  for(var i=0;i<2;i++)for(var j=0;j<2;j++){
    edge(L,t,t, 0,cs[i],cs[j]);
    edge(t,L,t, cs[i],0,cs[j]);
    edge(t,t,L, cs[i],cs[j],0);
  }
  g.visible=false;
  return g;
}
var hlMesh=makeBlockOutline();scene.add(hlMesh);

