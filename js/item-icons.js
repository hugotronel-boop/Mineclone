// Dessins originaux sur une grille 32 × 32. Le même cache alimente les menus,
// la barre rapide et les textures WebGL des objets ramassables.
var paintItemToCanvas=(()=>{
  const cache=new Map();
  // Les indices de bloc 20–23 sont aussi ceux du steak, de la laine, de la
  // fibre et de la résine. L'inventaire utilise les indices d'objet 95–98
  // pour les quatre pièces de construction.
  const aliases=new Map([
    [B_TORCH,ITEM_TORCH],[B_FENCE,ITEM_FENCE],[B_DOOR,ITEM_DOOR],[B_DOOR_TOP,ITEM_DOOR],
    [B_STAIRS,ITEM_STAIRS],[B_CAMPFIRE,ITEM_CAMPFIRE],[B_CHEST,ITEM_CHEST],
    [B_GRILL,ITEM_GRILL],[B_TENT,ITEM_TENT],[B_BED,ITEM_BED],[B_FISHING_ROD,ITEM_FISHING_ROD],
    [B_WATER_COLLECTOR,ITEM_WATER_COLLECTOR],[B_MUSHROOM_BLOCK,ITEM_MUSHROOM],
    [B_HERB_BLOCK,ITEM_HERB]
  ]);
  const ink='#251b29',dark='#492836',bark='#703921',wood='#ae5b2b',oak='#e49747',
    honey='#ffcf73',cream='#fff0c6',white='#fffcf0',slate='#344358',steel='#66869b',
    silver='#a5c9d4',ice='#e1ffff',red='#d63a37',wine='#822537',leaf='#419744',
    pine='#16534a',lime='#9ddb47',mint='#daff86',blue='#257bd0',sky='#56dfff';

  // Tracés entiers sans lissage pour conserver les détails à petite taille.
  function pen(ctx){
    function box(c,x,y,w=1,h=1){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
    function oval(c,x,y,a,b=a){
      for(let j=-b;j<=b;j++){
        const w=Math.floor((a+.35)*Math.sqrt(1-(j/(b+.35))**2));
        box(c,x-w,y+j,2*w+1,1);
      }
    }
    function line(c,width,...points){
      const offset=width>>1;
      for(let i=2;i<points.length;i+=2){
        const x=points[i-2],y=points[i-1],dx=points[i]-x,dy=points[i+1]-y;
        const steps=Math.max(Math.abs(dx),Math.abs(dy),1);
        for(let j=0;j<=steps;j++)
          box(c,x+Math.round(j*dx/steps)-offset,y+Math.round(j*dy/steps)-offset,width,width);
      }
    }
    function poly(c,...v){
      for(let y=1;y<31;y++){
        const hits=[];
        for(let i=0,j=v.length-2;i<v.length;j=i,i+=2){
          const a=v[i+1],b=v[j+1];
          if((a>y)!==(b>y))hits.push(v[i]+(v[j]-v[i])*(y-a)/(b-a));
        }
        hits.sort((a,b)=>a-b);
        for(let i=0;i<hits.length;i+=2){
          const x=Math.ceil(hits[i]);
          box(c,x,y,Math.floor(hits[i+1])-x+1,1);
        }
      }
      line(c,1,...v,v[0],v[1]);
    }
    return {box,oval,line,poly};
  }

  function sprite(ctx,id){
    const {box:b,oval:e,line:l,poly:p}=pen(ctx);
    function branch(x,y,X,Y,w=4){
      l(dark,w+1,x,y,X,Y);l(wood,w-1,x,y,X,Y);l(oak,1,x-1,y-1,X-1,Y-1);
    }
    function gem(x,y,r,lo,mid,hi){
      e(lo,x,y,r);e(mid,x-1,y-1,r-1);b(hi,x-r+1,y-2,2,2);
    }
    function sprig(x,y,k){
      p(pine,x,y,x+k*2,y-6,x+k*9,y-9,x+k*8,y-3,x+k*5,y);
      p(leaf,x,y-1,x+k*2,y-6,x+k*9,y-9,x+k*6,y-3);
      l(lime,2,x+k*2,y-4,x+k*7,y-8);
    }
    function flame(x,y){
      p('#dc3e1e',x-6,y-2,x-7,y-10,x-4,y-8,x-3,y-14,x,y-18,x+2,y-10,x+6,y-13,x+7,y-5,x+4,y,x-3,y);
      p('#ff8c17',x-5,y-3,x-5,y-7,x-3,y-5,x,y-14,x+2,y-6,x+5,y-9,x+4,y-2,x,y);
      p('#fff44c',x-3,y-1,x,y-9,x+3,y-3,x+2,y,x-2,y);b(white,x-1,y-3,2,3);
      b(honey,x+4,y-17,2,2);b('#ff9824',x-7,y-14,2,2);
    }
    function sparkle(x,y,c=white){b(c,x-3,y,7,1);b(c,x,y-3,1,7);b(c,x-1,y-1,3,3);}
    function danger(){
      e(ink,24,8,6);e('#ffbe3e',24,8,5);b(ink,23,4,3,5);b(ink,23,10,3,2);
    }
    // Blocs : échantillonner les faces entières de la texture du monde.
    if(id>=B_GRASS&&id<=B_IRON){
      const tex=TEX[id];
      function face(key){
        const cv=tex[key]._cv,w=cv.width,h=cv.height;
        const d=cv.getContext('2d').getImageData(0,0,w,h).data;
        return (u,v,k)=>{
          const i=4*(Math.min(w-1,Math.floor(u*w))+w*Math.min(h-1,Math.floor(v*h)));
          if(!d[i+3])return pine;
          return 'rgb('+[d[i],d[i+1],d[i+2]].map(n=>Math.min(255,Math.round(n*k))).join(',')+')';
        };
      }
      const top=face('top'),side=face('side');
      for(let i=0;i<28;i++){
        const x=i+2,t=(i+.5)/14-1,h=Math.floor(Math.abs(t)*7);
        for(let j=0;j<14-2*h;j++){
          const v=(j+h+.5)/14;
          b(top(Math.max(0,v+t*.5),Math.max(0,v-t*.5),1.16),x,2+h+j);
        }
        for(let j=0;j<14;j++)b(side((i%14)/14,j/14,i<14?1:.69),x,16-h+j);
      }
      if(id===B_WOOD){
        e(bark,15,8,9,4);e(oak,15,8,8,3);e(wood,15,8,5,2);e(honey,15,8,3,1);
        l(bark,1,18,9,22,12);
      }
      if(id===B_COAL||id===B_IRON){
        const iron=id===B_IRON;
        for(const [x,y] of [[7,16],[12,21],[21,16],[25,21],[18,24],[16,8]]){
          b(iron?'#873823':ink,x-2,y-1,5,4);b(iron?'#ed8445':'#161324',x-2,y-1,4,3);
          b(iron?honey:'#616783',x-2,y-1,3,1);
        }
      }
      if(id===B_WATER||id===B_SNOW){l(ice,1,5,9,15,14,26,9);sparkle(20,7);}
      return;
    }

    // Outils et armes
    const toolColors=[
      [bark,wood,oak,honey],['#393548','#696175','#a3999a','#e4d7c6'],
      ['#264469','#5786aa','#a9dce6',white]
    ];
    if(id>=ITEM_AXE_WOOD&&id<=ITEM_PICK_IRON){
      const pick=id>=ITEM_PICK_WOOD,tier=id-(pick?ITEM_PICK_WOOD:ITEM_AXE_WOOD);
      const [lo,mid,hi,edge]=toolColors[tier];
      branch(5,27,24,6,5);
      l(bark,4,5,27,10,22);l(oak,1,4,26,9,21);
      for(let i=0;i<3;i++)l(honey,1,12+i,15-i,16+i,19-i);
      if(pick){
        p(lo,5,4,13,2,20,4,26,10,29,17,29,25,25,18,19,12,12,7,4,5);
        p(mid,5,4,15,2,22,6,27,12,29,21,24,14,16,7);
        l(hi,2,7,4,15,3,21,6,26,11,28,17);l(edge,1,7,4,15,2,20,4,25,9);
        p(lo,14,8,19,4,24,9,19,14);l(hi,2,17,8,20,11);
      }else{
        p(lo,5,5,16,3,24,9,28,13,24,17,18,12,13,13,7,18,3,12,2,8);
        p(mid,4,6,15,3,25,11,23,14,16,10,10,13,7,16);
        p(hi,3,6,14,3,19,6,12,6,6,10,8,15,5,13);
        l(edge,2,3,7,4,12,7,16);l(edge,1,5,5,13,3);
        l(lo,2,17,11,21,7);b(honey,20,10,2,2);
      }
      if(tier===2)sparkle(11,5);
      if(tier===1)l(lo,1,12,5,14,7,13,9);
      return;
    }
    switch(id){
      case ITEM_KNIFE_WOOD:case ITEM_KNIFE_IRON:{
        const [lo,mid,hi,edge]=toolColors[id===ITEM_KNIFE_WOOD?0:2];
        branch(5,26,14,17,6);
        p(lo,11,16,28,2,28,10,25,16,17,22);
        p(mid,11,16,28,2,25,12,16,20);
        p(hi,15,19,27,6,26,12,23,16,17,21);
        l(edge,1,17,21,24,16,27,11,28,4);
        l(dark,4,10,15,18,23);l(honey,2,10,15,18,23);
        b(cream,5,25,2,2);b(cream,9,21,2,2);return;
      }
      case ITEM_BOW:
        l(cream,1,7,2,6,16,7,29);
        l(bark,4,9,4,15,6,21,12,21,20,16,25,9,28);
        l(honey,2,8,3,16,6,22,12,22,19,16,25,8,28);
        b(wine,19,12,5,8);for(let i=0;i<3;i++)b(oak,19,13+i*2,5);
        l(wood,2,4,16,27,16);p(silver,24,13,29,16,24,19);b(white,25,15,3);return;
      case ITEM_ARROW:case ITEM_SPEAR:{
        const arrow=id===ITEM_ARROW;
        l(bark,3,4,27,23,8);l(honey,1,3,26,22,7);
        if(arrow){
          p(wine,3,28,4,21,10,15,10,22,16,22,10,28);
          l(red,2,5,22,9,18);l('#ff9660',2,9,26,14,22);l(cream,1,3,28,11,20);
          p(slate,17,6,28,3,25,14,22,9);
          p(ice,17,6,28,3,22,9);l(silver,2,24,10,27,5);
        }else{
          p(slate,15,10,29,2,23,16,16,16);
          p(silver,15,10,29,2,16,15);p(steel,17,15,29,2,22,15);
          l(white,1,16,11,28,3);l(wine,3,13,14,17,18);
          l(red,2,14,15,8,14,4,16);b(honey,11,17,3,2);
        }return;
      }
      case ITEM_CLUB:
        branch(6,26,19,13,6);
        p(slate,10,13,18,4,25,3,29,9,27,15,18,21);
        p(steel,11,12,19,4,25,3,27,9,22,15,16,18);
        p(silver,12,12,18,5,24,4,20,10);
        for(let i=0;i<3;i++)l(i===1?oak:honey,2,11+3*i,12-3*i,19+3*i,20-3*i);
        return;
      case ITEM_SLING:
        l(dark,5,6,6,8,14,16,19,23,14,26,6);
        l(oak,3,5,5,8,13,16,18,23,13,25,5);
        branch(16,18,14,27,6);
        l(cream,2,6,6,15,10,25,6);
        b(wine,3,4,6,4);b(wine,23,4,6,4);gem(15,9,4,slate,steel,ice);
        b(honey,12,22,6,2);return;
      case ITEM_FISHING_ROD:
        l(cream,1,11,14,16,7,24,4,26,20,24,23,22,23,21,21);
        l(bark,3,4,27,12,11,17,5,22,3,25,4);l(oak,1,3,26,11,10,17,4,22,2,25,4);
        l(wine,4,5,26,8,20);gem(12,21,4,slate,silver,white);b(ink,11,20,3,3);
        e(red,25,15,3,4);b(white,22,15,7,2);b(honey,24,11,2,2);return;
      case ITEM_TORCH:
        branch(10,27,17,12,6);flame(18,20);
        l(dark,4,10,17,18,21);l(honey,2,10,16,18,20);l(oak,1,9,19,17,23);return;
      case ITEM_QUIVER:
        for(let i=0;i<3;i++){
          const x=13+6*i,y=6-3*(i%2);
          l(honey,2,x,y,x-6,17);l(wine,4,x,y+1,x-2,y+5);
          l(i===1?cream:'#ff6644',2,x,y,x-2,y+4);
        }
        p(dark,3,24,11,9,24,14,14,29,6,28);
        p(wood,4,23,11,10,21,14,12,28,6,27);
        l(oak,2,6,23,12,12);l(honey,3,10,10,23,15);l(oak,2,4,23,14,27);
        b(cream,13,16,2,2);return;
    }

    // Campement et construction
    function plank(x,y,w,h){
      b(dark,x,y,w,h);b(wood,x,y,w-1,h-1);b(oak,x,y,w-2,2);
      b(honey,x,y,w-3);b(bark,x+1,y+3,w-4);
    }
    function post(x,y,w,h){
      b(dark,x,y,w,h);b(wood,x,y,w-1,h-1);b(oak,x+1,y,1,h-2);b(honey,x,y,w-1,2);
      b(bark,x+w-3,y+5,1,6);
    }
    switch(id){
      case ITEM_FENCE:
        for(const y of [8,17])plank(2,y,28,5);
        for(const x of [5,21]){post(x,4,6,24);b(slate,x+2,9,2,2);b(slate,x+2,18,2,2);}return;
      case ITEM_DOOR:
        for(let i=0;i<4;i++)post(6+5*i,3,5,26);
        for(const y of [4,23]){plank(6,y,20,5);b(slate,6,y+1,6,3);b(silver,7,y+1,3);}
        b(dark,11,9,10,6);b(sky,12,9,8,4);b(bark,15,9,2,5);
        gem(22,18,2,bark,honey,white);return;
      case ITEM_WALL:case ITEM_WALL_DOOR:{
        const n=id===ITEM_WALL?6:3,x0=n===6?4:10;
        for(let i=0;i<n;i++)post(x0+4*i,4+i%2,5,24-i%2);
        for(const y of [10,21]){
          b(bark,x0-1,y,4*n+3,4);b(honey,x0-1,y,4*n+3,2);
          for(let j=0;j<n;j++)l(oak,1,x0+4*j,y+2,x0+4*j+2,y);
        }return;
      }
      case ITEM_STAIRS:
        for(let i=0;i<3;i++){
          const x=3+5*i,y=18-6*i;
          p(bark,x+10,y+3,x+16,y-1,x+16,23-i*2,x+10,26-i*2);
          p(oak,x,y+3,x+6,y-1,x+16,y-1,x+10,y+3);
          plank(x,y+3,11,6);
        }return;
      case ITEM_FLOOR:case ITEM_BOAT:{
        const raft=id===ITEM_BOAT;
        for(let j=0;j<5;j++){
          const x=4+j*3,y=12+j*3;
          l(dark,5,x,y+1,x+12,y-6);l(wood,4,x,y,x+12,y-7);
          l(oak,2,x,y-1,x+12,y-8);if(raft)e(honey,x,y,2);
        }
        if(raft){
          for(let i=0;i<2;i++)l(cream,2,6+i*7,10-i*4,18+i*7,22-i*4);
          l(sky,2,3,19,7,21);l(sky,2,20,26,27,22);
        }return;
      }
      case ITEM_ROOF:
        p(dark,2,19,11,5,21,5,29,20,19,26,12,11,7,21);
        p(wood,3,19,11,5,21,5,13,16);
        for(let i=0;i<5;i++){
          const x=11+2*i,y=7-i;
          l(bark,4,x,y,x+9,y+16);l(oak,2,x,y,x+9,y+15);
        }
        l(honey,2,3,19,11,6,20,23);return;
      case ITEM_BED:
        for(const x of [3,24])post(x,7+(x===24?5:0),5,x===3?19:14);
        plank(4,17,23,6);b(pine,6,12,19,8);b(leaf,7,11,18,6);b(lime,8,11,16,2);
        b('#c09061',7,10,8,7);b(cream,7,10,7,4);b(white,8,10,5);
        b(honey,17,11,2,8);return;
      case ITEM_CHEST:
        p(bark,3,10,10,5,27,5,29,9,29,22,23,26,3,26);
        p(oak,3,10,10,5,26,5,22,10);
        plank(3,10,21,7);plank(3,17,21,9);
        for(const x of [5,19]){b(slate,x,10,3,16);b(steel,x,10,2,14);b(silver,x,10,2,2);}
        b(ink,3,16,21,2);b(dark,10,14,7,8);b(honey,11,14,5,6);
        b(cream,11,14,5,2);b(ink,13,17,1,2);l(dark,2,24,17,29,13);return;
      case ITEM_TENT:
        p(pine,2,25,11,7,21,5,29,22,20,26);
        p(leaf,11,7,21,5,29,22,20,26);
        p('#9bb949',2,25,11,6,20,26);p(ink,6,25,11,11,16,26);
        l(lime,1,15,7,23,24);l(mint,2,11,7,21,5);l(honey,1,2,25,13,4);
        l(oak,1,9,4,20,26);b(bark,19,24,3,4);return;
      case ITEM_GRILL:
        for(const x of [5,22])l(slate,3,x,13,x,25);
        p(slate,3,16,10,7,29,7,23,18,3,18);
        for(let j=0;j<5;j++)l(silver,1,5+4*j,16,11+4*j,7);
        b(ice,10,6,20,2);b(steel,3,16,21,3);b(silver,3,16,21);
        for(let i=0;i<3;i++){b(red,8+4*i,22,4,3);b(honey,9+4*i,21-i%2,2,2);}return;
      case ITEM_CAMPFIRE:
        for(const x of [5,11,18,25])gem(x,25,3,slate,steel,silver);
        branch(6,19,25,25);branch(6,25,25,19);e(honey,6,25,2);e(oak,25,25,2);
        flame(15,21);return;
      case ITEM_WATER_COLLECTOR:case B_WATER_COLLECTOR_FULL:{
        const full=id===B_WATER_COLLECTOR_FULL;
        for(const x of [6,21])post(x,16,5,13);
        for(let i=0;i<5;i++)post(6+i*4,10,4,14);
        for(const y of [12,20]){b(slate,5,y,22,3);b(silver,5,y,19);b(steel,5,y+1,20);}
        e(oak,15,10,11,3);e(full?sky:dark,15,10,9,2);
        if(full){b(blue,9,9,12,1);sparkle(22,8);}
        else for(const x of [8,15,22])l(sky,2,x,3,x-2,6);
        return;
      }
      case B_STUMP:
        p(bark,3,25,7,18,7,9,25,9,25,18,29,25,22,24,19,27,10,26,9,24);
        for(let i=0;i<4;i++)l(wood,3,9+4*i,12,7+5*i,23);
        e(oak,16,9,10,5);e(bark,16,9,8,4);e(honey,16,9,6,3);e(wood,16,9,3,1);
        l(dark,1,21,14,19,11,22,10);return;
    }

    // Ressources
    switch(id){
      case ITEM_ROPE:
        for(let i=0;i<3;i++){
          e(bark,14+i*2,16-i*2,10,10);e(oak,14+i*2,15-i*2,10,9);
          e(honey,14+i*2,14-i*2,9,8);e(bark,14+i*2,15-i*2,7);
        }
        e(ink,16,14,5,4);
        for(let i=0;i<4;i++)l(wood,2,7+i*3,9-i*2,10+i*3,12-i*2);
        l(wood,4,9,21,20,25,27,25);l(honey,2,9,20,20,24,27,24);
        b(wine,11,18,5,10);b(red,12,19,2,8);return;
      case ITEM_WOOL:
        for(const [x,y] of [[9,14],[14,10],[21,11],[23,18],[17,22],[10,21],[14,16]]){
          e('#9f8192',x,y,6);e('#ebd6bc',x,y-1,5);e(white,x-1,y-2,4,3);
        }return;
      case ITEM_FIBER:
        for(let j=0;j<6;j++){
          l(j%2?pine:leaf,3,6+j*3,27,15,17,4+j*4,6+j%3);
          l(j%2?lime:mint,1,6+j*3,25,15,16,4+j*4,4+j%3);
        }
        b(bark,10,15,11,6);l(oak,2,10,19,20,15);l(honey,2,11,15,19,19);return;
      case ITEM_RESIN:
        p('#be4515',5,19,11,12,15,3,21,10,25,20,20,27,10,27);
        e('#df6810',15,20,10,8);e('#ffae10',14,18,8,7);
        p('#ffae10',8,16,15,5,20,16);l('#fff261',3,9,19,11,14,14,10);
        b(white,10,14,2,3);b(honey,15,24,5,2);gem(25,23,4,'#984214','#ffa818',cream);return;
      case ITEM_IRON:
        for(const [x,y,r] of [[11,19,8],[22,20,6],[17,12,8]]){
          p(bark,x-r,y+2,x-3,y-r,x+4,y-r+1,x+r,y+1,x+3,y+6,x-5,y+6);
          p('#d77445',x-r,y+2,x-3,y-r,x+3,y-r+1,x+5,y,x-3,y+4);
          p('#ffbe89',x-r,y+1,x-3,y-r,x+3,y-r+1,x,y-2);
          b(ice,x-3,y-5,4,2);b(steel,x+2,y+1,3,2);
        }return;
      case ITEM_LEATHER:case ITEM_FUR:{
        const fur=id===ITEM_FUR;
        p(fur?dark:bark,3,5,9,4,12,7,19,7,22,4,28,6,24,13,24,19,28,26,21,28,17,25,12,26,7,28,3,23,7,18,7,12);
        p(fur?'#dba465':wood,4,5,11,7,20,8,26,5,22,14,22,19,25,24,17,22,7,25,9,14);
        if(fur){
          for(let j=0;j<4;j++)for(let i=0;i<4;i++){
            const x=8+i*4,y=8+j*4;
            p(i===1||i===2?bark:cream,x-2,y,x+3,y,x+1,y+5+(i+j)%3);
          }
        }else{l(oak,2,6,6,12,9,20,9,24,7);l(oak,1,9,12,10,19,7,23);b(bark,17,19,4,1);}
        return;
      }
      case ITEM_BONE:
        l('#a57b69',6,7,24,24,7);l(cream,4,6,24,24,6);
        for(const [x,y] of [[6,22],[10,26],[21,6],[25,10]]){
          e('#ba957f',x,y,4);e(cream,x-1,y-1,3);b(white,x-2,y-2,3,2);
        }
        l(white,2,9,20,20,9);return;
      case ITEM_FEATHER:
        p(steel,7,24,8,14,15,6,26,2,28,5,25,14,21,16,24,16,18,22);
        p(ice,8,21,9,13,16,6,26,2,19,14,15,15,17,16,11,21);
        l(white,2,10,16,15,9,23,5);l(oak,2,4,28,13,18,24,7);
        for(let j=0;j<3;j++)l(silver,1,14+j*3,19-j*3,19+j*3,17-j*3);return;
      case ITEM_PEBBLE:
        p(slate,4,19,8,12,17,7,24,10,28,18,24,23,11,25,4,22);
        p(steel,4,19,9,12,18,8,24,10,22,18,12,22,5,21);
        p(silver,6,17,10,12,17,8,23,10,18,15,12,17);b(ice,12,12,5,2);return;
      case ITEM_FAT:
        for(const [x,y] of [[9,17],[16,10],[21,18],[13,21]]){
          e('#d29256',x,y,6,5);e('#ffe18b',x-1,y-1,5,4);b(white,x-3,y-4,5,2);
        }return;
      case ITEM_FABRIC:
        p(slate,3,19,13,6,28,9,28,23,8,27,3,25);
        for(let i=2;i>=0;i--){
          const y=15+i*4;
          p(i===0?cream:'#b6c1bc',3,y,13,y-9,28,y-7,18,y+3,4,y+2);
          l(white,2,4,y,18,y+2,27,y-6);
          l(steel,2,9,y,18,y-8);l(blue,1,12,y+1,21,y-8);
        }return;
    }

    // Nourriture : des découpes différentes, la même silhouette après cuisson.
    function grillMarks(x,y){
      for(let j=0;j<3;j++)l('#743429',2,x+j*4,y,x+j*4-3,y+5);
    }
    function bone(x,y,X,Y){
      l('#ce9070',5,x,y,X,Y);l(cream,3,x-1,y,X-1,Y);
      e(cream,X-1,Y-1,2);e(white,X+1,Y+1,2);
    }
    if(id===ITEM_STEAK||id===ITEM_COOKED_MEAT){
      const hot=id===ITEM_COOKED_MEAT;
      e(hot?dark:wine,15,18,13,9);
      e(hot?wood:'#ffb298',15,15,13,9);
      e(hot?'#c76934':red,15,15,11,7);
      l(hot?oak:cream,2,6,12,10,9,16,8,21,10);
      e(hot?bark:wine,10,16,4,3);
      if(hot)grillMarks(13,13);
      else{e(cream,10,16,3,2);e('#f98b75',10,16,1);l('#ffb298',1,21,10,17,14,18,17,15,21);}
      return;
    }
    if(id===ITEM_RABBIT_MEAT||id===ITEM_COOKED_RABBIT){
      const hot=id===ITEM_COOKED_RABBIT;
      bone(13,18,6,25);
      p(hot?bark:wine,8,16,17,6,23,4,28,8,27,17,17,23,10,21);
      e(hot?'#d77628':'#f28588',19,12,8,7);
      p(hot?'#d77628':'#f28588',9,16,16,7,23,16,15,21,10,19);
      l(hot?honey:'#ffd1b6',2,11,15,18,7,23,6);
      if(hot)grillMarks(17,11);
      else l('#d04c6a',1,15,18,22,12,25,11);
      return;
    }
    if(id===ITEM_VENISON||id===ITEM_COOKED_VENISON){
      const hot=id===ITEM_COOKED_VENISON;
      for(let i=0;i<3;i++)bone(9+6*i,15-i,7+6*i,8-i);
      p(dark,3,18,9,13,23,10,29,15,27,23,9,28,3,25);
      p(hot?'#ae4826':'#b31f47',3,18,9,13,23,10,28,14,26,19,8,24,3,23);
      l(hot?oak:'#ff9288',2,4,18,10,14,23,11,26,13);
      for(let i=0;i<3;i++)l(hot?bark:'#ffb3a5',2,8+6*i,17-2*i,12+6*i,23-2*i);return;
    }
    if(id===ITEM_CHICKEN_RAW||id===ITEM_COOKED_CHICKEN){
      const hot=id===ITEM_COOKED_CHICKEN;
      const lo=hot?'#8f3720':'#b05252',mid=hot?'#da6823':'#f89983',hi=hot?'#ffb332':'#ffceae';
      bone(17,13,21,5);e(lo,18,13,5,6);e(mid,18,11,4,5);
      e(lo,14,18,11,9);e(mid,13,16,10,8);e(hi,12,14,8,6);
      b(hot?honey:cream,8,11,6,2);
      bone(22,18,26,10);e(lo,20,20,6);e(mid,20,19,5);e(hi,19,17,4,3);
      l(lo,2,6,17,9,21,13,20);if(hot)b(honey,18,16,3,1);return;
    }
    if(id===ITEM_FISH_RAW||id===ITEM_COOKED_FISH){
      const hot=id===ITEM_COOKED_FISH;
      const lo=hot?bark:'#194374',mid=hot?wood:'#1985af',hi=hot?oak:'#41dddb';
      p(lo,11,18,12,7,20,10,19,16,17,25,11,22);
      p(mid,9,17,3,10,3,23,11,19);
      l(hi,1,4,13,5,18,4,21);
      p(lo,6,17,14,10,23,10,29,15,27,20,19,23,13,22);
      e(mid,18,16,9,6);e(hi,18,15,8,4);
      p(hot?honey:ice,10,19,18,19,26,16,28,19,19,22,14,21);
      l(lo,1,22,12,20,15,21,20);b(white,23,12,4,4);b(ink,24,13,2,3);
      if(hot)grillMarks(13,13);
      else{b(ice,15,12,4,1);b(white,13,14,2,1);b(white,16,16,2,1);}
      return;
    }
    switch(id){
      case ITEM_BERRY:case ITEM_BERRY_TOXIC:{
        const toxic=id===ITEM_BERRY_TOXIC;
        sprig(14,12,-1);sprig(14,12,1);l(pine,2,14,13,14,8,18,3);
        for(const [x,y] of [[11,15],[20,15],[16,23]]){
          gem(x,y,6,toxic?'#482354':wine,toxic?'#9c47d3':red,toxic?'#efaaff':'#ffb789');
          b(white,x-3,y-3,2,1);b(ink,x+1,y+3,2,1);
        }
        if(toxic)danger();return;
      }
      case ITEM_MUSHROOM:case ITEM_MUSHROOM_TOXIC:{
        const toxic=id===ITEM_MUSHROOM_TOXIC;
        e(dark,16,15,12,4);
        p('#cb966c',12,16,20,16,22,25,19,28,11,28,10,25);
        p(cream,12,17,17,19,18,26,11,26);
        e(toxic?'#512459':'#883a29',16,13,12,5);
        p(toxic?'#8838a3':'#cc4e28',4,13,8,7,13,4,19,4,23,6,28,13);
        p(toxic?'#b558da':'#f46b32',5,13,9,7,14,4,19,4,22,7,17,10);
        l(toxic?'#efabff':honey,2,9,9,14,5,18,5);
        b(white,9,10,4,3);b(cream,16,7,3,3);b(cream,22,12,3,2);
        if(toxic)danger();
        return;
      }
      case ITEM_BERRY_SEED:case ITEM_MUSHROOM_SPORE:case ITEM_TREE_SEED:
        if(id===ITEM_TREE_SEED){
          e(bark,15,17,8,9);e(wood,14,17,7,8);l(oak,2,10,14,10,19,13,22);
          p(bark,12,24,18,24,15,28);e(dark,15,11,10,4);e(oak,15,10,9,4);
          l(bark,3,15,8,17,4,20,3);
          for(let i=0;i<4;i++)b(bark,8+i*4,9+i%2,2,2);
        }else if(id===ITEM_BERRY_SEED){
          sprig(13,14,1);gem(9,11,5,wine,red,cream);
          for(const [x,y] of [[9,23],[16,19],[22,24]]){
            e(bark,x,y,3,4);e(honey,x,y-1,2,3);b(white,x-1,y-2,1,2);
          }
        }else{
          e(wood,15,10,10,6);e(dark,15,12,10,4);e(honey,15,12,8,3);
          for(let i=0;i<5;i++)l(bark,1,11+i*2,11,9+i*3,14);
          for(const [x,y] of [[8,19],[15,21],[22,18],[11,26],[21,25]])gem(x,y,2,bark,oak,cream);
        }return;
      case ITEM_HERB:case B_NETTLES:
        for(let i=0;i<3;i++){
          const x=11+4*i;
          l(pine,2,16,27,x,10);
          sprig(x,17,i===0?-1:1);
          if(id===ITEM_HERB){
            e(white,x,9-i%2*4,3);e(honey,x,9-i%2*4,1);
          }else{
            p(leaf,x-4,14,x-5,10,x-2,11,x-3,6,x,3,x+4,10,x+2,10,x+4,14);
            l(lime,1,x,16,x,7);
          }
        }
        if(id===ITEM_HERB){b(bark,11,21,10,4);b(honey,11,21,10,2);}
        return;
      case B_SAPLING:
        e(bark,15,26,9,3);l(wood,3,15,25,15,10);sprig(15,13,1);sprig(15,18,-1);
        sprig(15,11,-1);sprig(15,20,1);return;
      case B_BERRY_BUSH:case B_BERRY_EMPTY:
        for(const [x,y] of [[9,19],[16,11],[22,18],[15,21]])gem(x,y,7,pine,leaf,lime);
        if(id===B_BERRY_BUSH)for(const [x,y] of [[9,18],[18,10],[21,20]])gem(x,y,3,wine,red,white);
        return;
    }

    // Eau et soins
    function drop(x,y){
      p(blue,x-4,y,x,y-7,x+4,y,x+2,y+4,x-2,y+4);
      e(sky,x-1,y,3);b(white,x-2,y-2,2,3);
    }
    const waters={
      [ITEM_CANTEEN]:['#714332','#b97642'],[ITEM_CANTEEN_WATER]:['#184582',blue],
      [ITEM_WATER_LAKE]:['#315653','#5f9357'],[ITEM_WATER_SEA]:['#222976','#3347ba'],
      [ITEM_WATER_FILTERED]:['#08789e','#17cad5'],[ITEM_WATER_RAIN]:['#416cba','#7ec4ff']
    };
    if(waters[id]){
      const [lo,mid]=waters[id];
      l(bark,2,11,8,6,9,4,14,4,21,7,23);
      b(wood,11,3,7,6);b(honey,11,3,6,2);b(dark,9,6,11,4);b(oak,9,6,10,2);
      e(dark,14,19,10,10);e(wood,14,18,10,10);
      e(lo,14,18,8);e(mid,13,17,7);
      l(honey,1,7,13,10,10,14,9);
      if(id===ITEM_CANTEEN){e(bark,14,18,5);e('#c1874b',14,18,3);l(cream,2,10,18,18,18);return;}
      if(id===ITEM_WATER_LAKE){b(lime,9,15,4,1);b(pine,15,18,3,2);b(honey,11,21,3,1);danger();}
      if(id===ITEM_WATER_SEA){
        for(const y of [15,19])l(ice,2,8,y,11,y-1,15,y+1,19,y-1);
        danger();
      }
      if(id===ITEM_WATER_RAIN){
        e(ice,23,8,5,3);e(white,21,6,3);e(white,18,8,3);
        for(let i=0;i<3;i++)l(ice,2,11+i*4,15,9+i*4,20);
      }
      if(id===ITEM_WATER_FILTERED){l(pine,5,9,17,13,21,20,13);l(white,3,9,17,13,21,20,13);sparkle(24,7);}
      if(id===ITEM_CANTEEN_WATER)drop(14,18);
      return;
    }
    switch(id){
      case ITEM_BOWL:case ITEM_BOWL_WATER:{
        const water=id===ITEM_BOWL_WATER;
        p(bark,3,13,28,13,26,21,21,26,10,26,5,21);
        p(wood,3,13,24,16,22,22,18,25,11,25,5,21);
        l(oak,2,6,17,9,22,14,23);
        e(oak,15,13,13,5);e(water?blue:dark,15,13,11,3);
        e(water?sky:bark,15,14,9,2);
        if(water){b(white,8,13,6);drop(19,9);}
        return;
      }
      case ITEM_WATER_FILTER:
        p(slate,5,4,26,4,24,15,18,20,18,22,13,22,13,20,7,15);
        b(silver,5,4,22,3);b(ice,6,4,19);
        b('#dbab6a',8,7,16,4);b(ink,9,11,14,4);b(white,11,15,10,2);
        b(steel,8,7,2,8);b(steel,21,7,2,8);
        for(let i=0;i<4;i++){b(cream,10+i*3,8+i%2,2);b(steel,11+i*2,12+i%2,1);}
        e(sky,15,26,2,3);b(ice,14,25,1,2);return;
      case ITEM_ANTIDOTE:
        b(wood,12,2,8,6);b(honey,12,2,7,2);b(silver,10,6,12,3);
        p(steel,12,9,20,9,20,11,26,17,26,24,22,28,10,28,6,24,6,17,12,11);
        p(ice,13,8,18,8,18,12,24,17,24,23,9,23,8,17,13,12);
        p(pine,7,17,24,17,25,23,21,27,11,27,7,23);
        e('#39c273',15,20,8,6);b(white,14,15,4,11);b(white,10,19,12,3);
        b(mint,8,16,2,3);return;
      case ITEM_BANDAGE:
        p('#ba9182',4,13,14,5,24,7,28,17,22,24,10,26,4,22);
        p(cream,4,13,14,5,24,7,27,16,20,22,9,24,4,19);
        e(white,11,18,8,9);e('#c69e7f',11,18,6,7);e(cream,11,18,5,6);
        e(dark,11,18,3,4);b(red,18,7,4,11);b(red,15,10,11,4);
        b(white,10,25,17,3);b('#bb9384',13,27,14);return;
    }

    // Sacs et vêtements
    switch(id){
      case ITEM_BACKPACK:
        b(dark,10,2,12,6);b(oak,12,3,8,4);b(ink,13,4,6,3);
        for(const x of [3,22]){b(bark,x,14,7,12);b(wood,x,14,6,10);b(oak,x,14,6,2);}
        b(dark,6,7,20,22);b(wood,7,7,17,20);plank(7,6,18,9);
        b(bark,9,17,14,9);b(oak,10,17,12,6);b(honey,10,17,12,2);
        for(const x of [9,20]){b(dark,x,7,3,9);b(honey,x,12,3,3);b(ink,x+1,13);}
        b(cream,15,19,3,3);return;
      case ITEM_PEBBLE_POUCH:
        p(bark,6,7,25,6,22,12,28,22,24,28,9,28,4,22,10,12);
        e(wood,15,20,10,7);l(oak,2,7,21,10,16,13,15);
        for(const [x,y] of [[11,7],[20,6],[16,8]])gem(x,y,4,slate,steel,silver);
        b(bark,7,10,18,5);l(honey,2,8,11,23,13);l(oak,2,15,12,22,21);
        gem(14,21,4,slate,steel,ice);return;
      case ITEM_FUR_COAT:
        p(dark,3,22,4,11,10,5,21,5,28,10,29,23,24,25,23,20,24,29,7,29,8,20);
        for(const k of [-1,1]){
          const x=k===-1?4:23;
          b(wood,x,11,5,12);b(cream,x-1,20,7,4);
          l(oak,2,x+2,12,x+1,18);
        }
        b(wood,9,10,14,16);b(bark,17,11,6,15);b(cream,8,24,16,4);b(honey,14,12,3,14);
        e(dark,15,7,7,4);
        for(const [x,y] of [[8,7],[10,10],[13,13],[22,7],[20,10],[17,13]]){
          e('#d8a66a',x,y,4);e(cream,x-1,y-1,3);b(white,x-2,y-3,3,2);
        }
        b(dark,9,19,14,3);b(honey,14,18,4,4);b(bark,15,19,2,2);return;
      case ITEM_LEATHER_VEST:
        p(dark,5,16,9,12,8,4,13,3,16,10,19,3,24,4,23,12,27,16,26,27,18,29,16,26,13,29,6,27);
        for(const side of [-1,1]){
          const x=n=>16+n*side;
          p(wood,x(1),12,x(4),4,x(7),5,x(6),12,x(10),17,x(9),25,x(3),27,x(1),24);
          l(oak,2,x(5),5,x(2),13,x(2),24);l(bark,2,x(7),15,x(7),24);
        }
        for(const y of [14,19,24]){b(dark,12,y-1,8,3);b(honey,14,y-1,4,2);}return;
      case ITEM_WOOL_CLOAK:
        p(slate,3,27,7,12,12,5,20,5,25,12,29,27,21,29,15,24,10,29);
        p('#b4b1b8',4,26,9,11,22,11,27,27,20,25,15,20,10,27);
        p(cream,5,26,10,11,17,13,9,27);p(white,18,13,22,12,26,26,22,25);
        p(cream,7,11,9,5,15,2,22,4,25,11,16,17);
        p(slate,10,10,13,6,19,6,22,10,16,14);l(white,2,9,9,11,5,16,3,20,4);
        gem(16,15,3,bark,honey,white);b(blue,15,14,2,2);return;
    }

    // Réservé aux identifiants absents ou provenant de sauvegardes inconnues.
    l(cream,4,9,10,12,6,20,6,23,10,23,13,16,18,16,20);b(cream,14,24,4,4);
  }

  function build(id){
    const src=document.createElement('canvas');
    src.width=src.height=32;
    const ctx=src.getContext('2d');
    sprite(ctx,id);
    SurfaceNoise.paint(src,'item',id*101);
    const img=ctx.getImageData(0,0,32,32),d=img.data;
    // Un pixel d'encre sur le pourtour, y compris sur fond clair.
    for(let i=0;i<1024;i++){
      const j=i*4;
      if(d[j+3]!==255)continue;
      for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
        if((i%32)+x<0||(i%32)+x>31)continue;
        const k=j+4*(y*32+x);
        if(d[k+3]===0){d[k]=32;d[k+1]=22;d[k+2]=34;d[k+3]=246;}
      }
    }
    ctx.putImageData(img,0,0);
    return src;
  }

  return function paintItemToCanvas(cv,id,size=32){
    cv.width=cv.height=size;
    id=Number(id);
    if(!id)return;
    const key=aliases.get(id)||id;
    if(!cache.has(key))cache.set(key,build(key));
    const ctx=cv.getContext('2d'),pad=size===34?1:0;
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cache.get(key),pad,pad,size-2*pad,size-2*pad);
  };
})();
