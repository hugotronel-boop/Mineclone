// ════════════════════════════════════════════════════════
//  ICÔNES PIXEL-ART 16×16 — tous les items / blocs
// ════════════════════════════════════════════════════════
var _iconCache={};
function paintItemToCanvas(cv,id,size){
  size=size||32;
  cv.width=cv.height=size;
  var dctx=cv.getContext('2d');
  dctx.imageSmoothingEnabled=false;
  dctx.clearRect(0,0,size,size);
  if(!id)return;
  var src=_iconCache[id];
  if(!src){
    src=document.createElement('canvas');src.width=src.height=16;
    var sctx=src.getContext('2d');
    drawSprite16(sctx,id);
    // L'icône mise en cache sert aussi aux objets posés et tenus en main.
    SurfaceNoise.paint(src,'item',id*101);
    bakeOutline(sctx);
    _iconCache[id]=src;
  }
  var pad=size===34?1:0;
  dctx.drawImage(src,pad,pad,size-pad*2,size-pad*2);
}
function bakeOutline(ctx){
  var img=ctx.getImageData(0,0,16,16),d=img.data,out=new Uint8ClampedArray(d);
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var i=(y*16+x)*4;
    if(d[i+3]<12){
      var hit=false;
      for(var oy=-1;oy<=1&&!hit;oy++)for(var ox=-1;ox<=1;ox++){
        var nx=x+ox,ny=y+oy;if(nx<0||ny<0||nx>15||ny>15)continue;
        if(d[(ny*16+nx)*4+3]>12)hit=true;
      }
      if(hit){out[i]=22;out[i+1]=16;out[i+2]=12;out[i+3]=230;}
    }
  }
  for(var k=0;k<out.length;k++)d[k]=out[k];
  ctx.putImageData(img,0,0);
}
function _px(ctx,x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function _dot(ctx,x,y,c){ctx.fillStyle=c;ctx.fillRect(x,y,1,1);}
function _line(ctx,x0,y0,x1,y1,c){
  x0|=0;y0|=0;x1|=0;y1|=0;
  var dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,e=dx+dy;
  while(true){_dot(ctx,x0,y0,c);if(x0===x1&&y0===y1)break;var e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}
}
function _handle(ctx,h1,h2){
  var H=[[3,14],[4,13],[5,12],[6,11],[7,10],[8,9],[9,8],[10,7]];
  for(var i=0;i<H.length;i++)_px(ctx,H[i][0],H[i][1],2,2,i%2?h2:h1);
}

function drawIso16(ctx,id){
  var t=(typeof TEX!=='undefined')?TEX[id]:null;
  var topCv=t&&t.top&&t.top._cv, sideCv=t&&(t.side&&t.side._cv||topCv);
  var fd=FDEF[id]||{t:'#888',s:'#666',b:'#444'};
  var tdata=null,sdata=null;
  try{if(topCv)tdata=topCv.getContext('2d').getImageData(0,0,16,16).data;}catch(e){}
  try{if(sideCv)sdata=sideCv.getContext('2d').getImageData(0,0,16,16).data;}catch(e){}
  function samp(data,u,v,mul,fallback){
    if(data){
      var x=Math.max(0,Math.min(15,(u*15)|0)),y=Math.max(0,Math.min(15,(v*15)|0)),i=(y*16+x)*4;
      var r=(data[i]*mul)|0,g=(data[i+1]*mul)|0,b=(data[i+2]*mul)|0;
      return 'rgb('+r+','+g+','+b+')';
    }
    return fallback;
  }
  var y,x;
  for(y=0;y<6;y++)for(x=0;x<10;x++)_dot(ctx,3+x,1+y,samp(tdata,x/9,y/5,1,fd.t));
  for(y=0;y<8;y++)for(x=0;x<7;x++)_dot(ctx,2+x,7+y,samp(sdata,x/6,y/7,0.72,fd.s));
  for(y=0;y<8;y++)for(x=0;x<7;x++)_dot(ctx,9+x,6+y,samp(sdata,x/6,y/7,0.88,fd.b||fd.s));
}

function drawSprite16(ctx,id){
  var P=function(x,y,w,h,c){_px(ctx,x,y,w,h,c);};
  var hw='#c09050',hd='#8a6030',hk='#5a3810';
  var st='#9a9a9a',sd='#6a6a6a',sk='#3a3a3a';
  var ir='#d0d8e0',idk='#8a96a4',ik='#4a5560';

  // Blocs monde : cube isométrique texturé
  var isoIds={};isoIds[B_GRASS]=1;isoIds[B_DIRT]=1;isoIds[B_STONE]=1;isoIds[B_SAND]=1;isoIds[B_WOOD]=1;
  isoIds[B_LEAF]=1;isoIds[B_WATER]=1;isoIds[B_SNOW]=1;isoIds[B_GRAVEL]=1;isoIds[B_COAL]=1;isoIds[B_IRON]=1;isoIds[B_STUMP]=1;
  if(isoIds[id]){drawIso16(ctx,id);return;}

  // ── OUTILS ──────────────────────────────────────────
  if(id===ITEM_AXE_WOOD||id===ITEM_AXE_STONE||id===ITEM_AXE_IRON){
    var hdC=id===ITEM_AXE_IRON?'#8a8a92':(id===ITEM_AXE_STONE?'#8a8680':'#6b4a26');
    var hiC=id===ITEM_AXE_IRON?'#c4c4c8':(id===ITEM_AXE_STONE?'#b0aaa0':'#8a6234');
    P(3,14,2,2,hk);P(4,12,2,2,hd);P(5,10,2,2,hw);P(6,8,2,2,hd);P(7,6,2,2,hk);
    P(6,7,4,2,'#c2a070');
    P(8,3,6,5,hdC);P(9,2,4,2,hiC);P(12,4,2,3,hk);
    return;
  }
  if(id===ITEM_PICK_WOOD||id===ITEM_PICK_STONE||id===ITEM_PICK_IRON){
    var pc=id===ITEM_PICK_IRON?'#8a8a92':(id===ITEM_PICK_STONE?'#8a8680':'#6b4a26');
    P(3,14,2,2,hk);P(4,12,2,2,hd);P(5,10,2,2,hw);P(6,8,2,2,hd);
    P(5,7,5,2,'#c2a070');
    P(3,4,4,4,pc);P(9,4,4,4,pc);P(6,5,4,2,pc);
    return;
  }
  if(id===ITEM_KNIFE_WOOD||id===ITEM_KNIFE_IRON){
    var bl=id===ITEM_KNIFE_IRON?'#a0a0a8':'#d8d0b0';
    P(3,13,3,3,hk);P(4,11,3,3,hd);P(5,9,3,2,'#c2a070');
    P(6,4,3,6,bl);P(7,2,2,4,'#ece8dc');P(8,3,3,3,bl);
    return;
  }
  if(id===ITEM_SPEAR){
    P(3,14,2,2,hk);P(4,12,2,2,hd);P(5,10,2,2,hw);P(6,8,2,2,hd);P(7,6,2,2,hw);
    P(6,7,3,2,'#c2a070');
    P(8,2,4,4,'#8a8680');P(9,1,2,2,'#d8d0b0');
    return;
  }
  if(id===ITEM_CLUB){
    P(4,13,3,3,hk);P(5,11,3,3,hd);P(6,8,4,4,hw);
    P(7,4,5,5,hd);P(8,2,5,4,hw);P(9,1,4,2,'#8a6234');
    P(6,9,3,2,'#c2a070');
    return;
  }
  if(id===ITEM_BOW){
    P(3,1,2,3,hk);P(2,4,2,3,hd);P(3,7,2,3,hw);P(4,10,2,3,hd);P(5,13,2,2,hk);
    _line(ctx,5,2,5,13,'#c2a070');
    P(4,3,2,2,'#c2a070');P(5,12,2,2,'#c2a070');
    return;
  }
  if(id===ITEM_ARROW){
    P(2,12,3,3,'#c07040');P(3,11,2,2,'#e8e0d0');
    P(5,10,2,2,hw);P(6,8,2,2,hd);P(7,6,2,2,hw);P(8,4,2,2,hd);
    P(9,2,4,3,'#8a8680');P(11,1,2,2,'#d8d0b0');
    return;
  }
  if(id===ITEM_SLING){
    P(3,3,3,3,hk);P(11,3,3,3,hk);
    P(4,5,2,4,hd);P(11,5,2,4,hd);
    P(6,8,5,5,'#6a4020');P(7,9,3,3,'#8a5a28');
    P(7,7,3,2,'#c2a070');
    return;
  }
  if(id===ITEM_PEBBLE){
    P(5,8,6,5,'#8a8680');P(6,9,4,3,'#b0aaa0');P(7,10,2,2,'#6a6660');
    P(9,7,3,3,'#9a9488');
    return;
  }
  if(id===ITEM_PEBBLE_POUCH){
    P(4,7,8,7,'#6a4018');P(5,6,6,8,'#8a5a28');
    P(6,5,4,2,'#c2a070');P(7,9,3,3,'#8a8680');
    return;
  }
  if(id===ITEM_QUIVER){
    P(6,4,5,11,'#5a3010');P(7,3,3,12,'#7a4820');
    P(5,2,7,3,'#c2a070');
    P(8,5,1,8,'#d8d0b0');P(9,6,1,7,hw);
    P(7,2,2,2,'#c07040');
    return;
  }
  if(id===ITEM_FISHING_ROD){
    P(3,14,2,2,hk);P(4,12,2,2,hd);P(5,10,2,2,hw);P(6,8,2,2,hd);P(7,6,2,2,hw);P(8,4,2,2,hd);P(9,2,2,2,hk);
    P(10,2,1,8,'#c2a070');P(10,10,2,2,'#d8d0b0');
    return;
  }

  // ── LUMIÈRE / CAMP ──────────────────────────────────
  if(id===ITEM_TORCH||id===B_TORCH){
    P(7,5,2,10,hw);P(6,4,4,3,'#8a6a40');
    P(6,1,4,4,'#ff6418');P(7,0,2,3,'#ffe060');
    return;
  }
  if(id===ITEM_CAMPFIRE||id===B_CAMPFIRE){
    P(1,12,5,3,hk);P(10,12,5,3,hd);P(4,13,8,2,hw);
    P(6,6,4,6,'#ff6418');P(7,3,2,5,'#ffe060');
    P(3,11,3,2,'#7a7870');P(10,11,3,2,'#7a7870');
    return;
  }
  if(id===ITEM_GRILL||id===B_GRILL){
    P(2,10,12,4,sk);P(3,4,10,7,st);
    for(var g=0;g<5;g++)P(4+g*2,4,1,7,sk);
    P(3,3,10,1,sd);
    return;
  }

  // ── CONSTRUCTION ────────────────────────────────────
  if(id===ITEM_CHEST||id===B_CHEST){
    P(3,14,2,2,hk);P(11,14,2,2,hk);
    P(3,6,2,8,hd);P(11,6,2,8,hd);
    P(4,7,8,2,hw);P(4,10,8,2,hw);P(4,13,8,2,hw);
    P(4,4,8,3,hd);P(6,9,4,2,'#c2a070');
    return;
  }
  if(id===ITEM_BED||id===B_BED){
    P(1,13,3,2,hk);P(12,13,3,2,hk);
    P(2,10,12,3,hw);P(3,7,10,4,'#4a6a28');P(5,5,6,3,hd);
    return;
  }
  if(id===ITEM_TENT||id===B_TENT){
    P(1,13,14,2,'#5a4020');
    for(var tt=0;tt<6;tt++){P(8-tt,2+tt,1,1,'#6a8c3a');P(8+tt,2+tt,1,1,'#4e702c');}
    P(7,3,2,10,'#3a2818');
    P(2,12,3,2,'#6a4420');P(11,12,3,2,'#6a4420');
    P(7,1,2,2,'#c44c2a');
    return;
  }
  if(id===ITEM_DOOR||id===B_DOOR){
    P(4,1,2,14,hw);P(7,1,2,14,hd);P(10,1,2,14,hw);
    P(3,5,11,2,'#c2a070');P(3,11,11,2,'#c2a070');
    return;
  }
  if(id===ITEM_FENCE||id===B_FENCE){
    P(3,1,2,14,hw);P(4,2,1,12,hd);
    P(2,6,12,2,hd);P(3,10,11,2,hw);
    P(5,6,2,2,'#c2a070');P(9,10,2,2,'#c2a070');
    return;
  }
  if(id===ITEM_STAIRS||id===B_STAIRS){
    P(1,14,6,2,hw);P(4,11,6,2,hd);P(7,8,6,2,hw);P(10,5,6,2,hd);P(12,2,4,2,hw);
    return;
  }
  if(id===ITEM_WALL){
    P(3,1,2,14,hw);P(6,1,2,14,hd);P(9,1,2,14,hw);P(12,1,2,14,hd);
    P(2,5,13,2,'#c2a070');P(2,11,13,2,'#c2a070');
    return;
  }
  if(id===ITEM_WALL_DOOR){
    P(6,1,2,14,hw);P(8,1,2,14,hd);P(7,1,1,14,hk);
    P(5,4,6,2,'#c2a070');P(5,10,6,2,'#c2a070');
    return;
  }
  if(id===ITEM_FLOOR){
    P(1,4,14,2,hw);P(1,7,14,2,hd);P(1,10,14,2,hw);P(1,13,14,2,hd);
    P(3,3,2,12,'#c2a070');
    return;
  }
  if(id===ITEM_ROOF){
    P(1,12,3,3,hk);P(4,9,3,3,hd);P(7,6,3,3,hw);P(10,3,3,3,hd);
    P(2,11,12,2,'#c2a070');
    return;
  }
  if(id===ITEM_BOAT){
    P(2,9,12,4,hw);P(1,10,3,3,hk);P(12,10,3,3,hk);
    P(3,8,10,2,hd);P(4,11,8,2,'#4a90d9');P(5,7,2,2,'#c2a070');
    return;
  }

  // ── MATÉRIAUX ───────────────────────────────────────
  if(id===ITEM_IRON){
    P(3,6,10,5,ir);P(4,5,8,1,'#f4f7fb');P(3,11,10,2,idk);P(2,7,1,4,ik);P(13,7,1,4,ik);
    P(5,7,2,1,'#fff');P(8,8,3,1,idk);
    return;
  }
  if(id===ITEM_BONE){
    P(2,3,4,3,'#f4ecd8');P(3,2,2,5,'#fff8e8');P(10,10,4,3,'#f4ecd8');P(11,9,2,5,'#fff8e8');
    _line(ctx,5,5,10,10,'#e8dcc0');_line(ctx,6,5,11,10,'#fff6e0');_line(ctx,5,6,10,11,'#d8ccb0');
    return;
  }
  if(id===ITEM_LEATHER){
    P(4,3,8,2,'#7a3a18');P(3,5,10,7,'#a0522a');P(4,12,8,2,'#6b3414');
    P(2,6,2,5,'#8a4620');P(12,7,2,4,'#8a4620');
    P(6,6,4,1,'#5a2810');P(5,8,6,1,'#c07038');P(7,10,3,1,'#5a2810');
    P(8,7,1,1,'#3a1808');
    return;
  }
  if(id===ITEM_WOOL){
    P(6,1,4,2,'#ffffff');P(4,3,8,3,'#f6f2ea');P(2,6,12,6,'#efeae0');P(4,12,8,3,'#ddd6c8');
    P(1,7,2,4,'#ffffff');P(13,7,2,4,'#ffffff');
    P(5,4,2,2,'#ffffff');P(9,5,2,2,'#c8c0b4');P(6,8,3,2,'#ffffff');P(10,10,2,2,'#c0b8ac');
    P(3,10,2,2,'#ffffff');P(8,2,1,1,'#d0c8bc');
    return;
  }
  if(id===ITEM_FIBER){
    P(4,2,1,11,'#5a9e28');P(6,1,1,13,'#3d7a10');P(8,2,1,12,'#7ab838');P(10,3,1,10,'#4a8a18');P(12,2,1,11,'#6aaa30');
    P(5,7,8,2,'#c2a070');P(6,7,6,1,'#8a7040');
    return;
  }
  if(id===ITEM_RESIN){
    P(7,2,2,2,'#ffe080');P(6,4,4,3,'#f0b018');P(5,7,6,4,'#d88808');P(6,11,4,2,'#b06800');
    P(7,8,2,2,'#fff0a0');P(8,5,1,1,'#fff8d0');
    return;
  }
  if(id===ITEM_ROPE){
    P(5,3,6,2,'#c4a060');P(3,5,2,6,'#a88848');P(11,5,2,6,'#c4a060');P(5,11,6,2,'#8a6838');
    P(6,5,4,6,'#d4b878');P(7,6,2,4,'#a88848');
    P(12,10,2,3,'#c4a060');P(13,12,2,2,'#8a6838');
    return;
  }
  if(id===ITEM_FABRIC){
    P(2,4,12,8,'#dcc8a0');P(3,5,10,6,'#efe0c4');
    P(3,6,10,1,'#c8b088');P(3,8,10,1,'#c8b088');P(3,10,10,1,'#c8b088');
    P(5,5,1,6,'#c8b088');P(8,5,1,6,'#c8b088');P(11,5,1,6,'#c8b088');
    P(2,3,4,2,'#c8b088');P(10,11,4,2,'#b89a70');
    return;
  }
  if(id===ITEM_FUR){
    P(4,5,8,7,'#8a6238');P(5,4,6,9,'#a07848');
    P(3,6,1,2,'#c4a070');P(2,8,2,2,'#a07848');P(12,6,2,2,'#c4a070');P(13,8,1,3,'#8a6238');
    P(6,3,1,2,'#e0c090');P(8,2,1,3,'#c4a070');P(10,3,1,2,'#e0c090');
    P(5,12,2,2,'#6a4828');P(9,12,2,2,'#6a4828');P(7,7,2,2,'#6a4828');
    return;
  }
  if(id===ITEM_FAT){
    P(5,4,6,3,'#fff6d0');P(4,6,8,5,'#f0e0a8');P(5,11,6,2,'#e0c878');
    P(7,7,3,3,'#fffce8');P(6,13,2,2,'#f0e0a8');P(9,13,1,2,'#e0c878');
    return;
  }
  if(id===ITEM_FEATHER){
    P(3,12,2,2,'#c08040');P(4,10,2,3,'#d8c090');
    P(6,4,2,7,'#f4f0dc');P(8,3,2,6,'#fff');P(10,4,2,5,'#e8e0c4');
    P(7,2,2,2,'#fff');P(5,8,1,1,'#d0c8a8');P(11,7,1,1,'#d0c8a8');
    _line(ctx,7,3,5,11,'#d8d0b0');
    return;
  }
  if(id===ITEM_TREE_SEED){
    P(6,8,4,5,'#8a4a18');P(7,7,2,6,'#a05a20');P(6,12,4,2,'#6a3010');
    P(5,5,6,4,'#3a7a18');P(6,4,4,2,'#4caf20');P(7,3,2,2,'#70d040');
    return;
  }
  if(id===ITEM_BERRY_SEED){
    P(4,7,3,3,hk);P(8,6,3,3,hd);P(6,10,3,3,'#5a3810');
    P(5,4,2,2,'#4caf20');
    return;
  }
  if(id===ITEM_MUSHROOM_SPORE){
    P(5,6,2,2,'#c040c0');P(8,8,3,3,'#a030a0');P(10,5,2,2,'#e070e0');P(6,10,2,2,'#802080');
    return;
  }

  // ── NOURRITURE ──────────────────────────────────────
  if(id===ITEM_STEAK||id===ITEM_RABBIT_MEAT||id===ITEM_VENISON||id===ITEM_CHICKEN_RAW){
    var raw=true;
    var a='#c04030',b='#8a2018',c='#e07060';
    if(id===ITEM_VENISON){a='#a03028';b='#701018';}
    if(id===ITEM_CHICKEN_RAW){a='#f0d0b8';b='#d0a080';c='#fff0e0';}
    if(id===ITEM_RABBIT_MEAT){a='#d06050';b='#a03830';}
    P(4,5,9,8,a);P(3,6,11,6,a);P(5,4,7,2,c);P(6,7,4,4,b);
    P(8,8,2,2,'#f0c0b0');
    return;
  }
  if(id===ITEM_COOKED_MEAT||id===ITEM_COOKED_RABBIT||id===ITEM_COOKED_VENISON||id===ITEM_COOKED_CHICKEN){
    var a2='#8a4a20',b2='#6a3010',c2='#c07838';
    if(id===ITEM_COOKED_CHICKEN){a2='#e09040';b2='#c07020';c2='#f0c070';}
    P(4,5,9,8,a2);P(3,6,11,6,a2);P(5,4,7,2,c2);P(6,7,5,3,b2);
    P(7,8,6,1,hk);P(7,10,5,1,hk); // grill marks
    return;
  }
  if(id===ITEM_FISH_RAW){
    P(3,7,10,4,'#88b0c8');P(4,6,8,6,'#a8d0e0');P(12,7,3,3,'#c0e0f0');
    P(2,8,2,2,'#f0c070');P(5,8,2,2,'#1a1a1a');P(13,6,2,2,'#88b0c8');
    return;
  }
  if(id===ITEM_COOKED_FISH){
    P(3,7,10,4,'#e09040');P(4,6,8,6,'#f0b060');P(12,7,3,3,'#f8d080');
    P(2,8,2,2,'#d07020');P(5,8,2,2,'#5a3010');
    P(6,8,6,1,hk);
    return;
  }
  if(id===ITEM_BERRY){
    P(4,7,4,4,'#d03070');P(8,6,4,4,'#e04080');P(6,9,4,4,'#b02050');
    P(5,8,1,1,'#fff');P(9,7,1,1,'#fff');
    P(7,4,2,4,'#4caf20');
    return;
  }
  if(id===ITEM_BERRY_TOXIC){
    P(4,7,4,4,'#401080');P(8,6,4,4,'#6020b0');P(6,9,4,4,'#301060');
    P(5,8,1,1,'#c0ff40');P(9,7,1,1,'#c0ff40');
    P(7,4,2,4,'#306010');
    return;
  }
  if(id===ITEM_MUSHROOM||id===B_MUSHROOM_BLOCK){
    P(5,8,6,6,'#e8dcc0');P(6,7,4,8,'#d8ccb0');
    P(3,4,10,5,'#c04040');P(4,3,8,3,'#e06060');P(5,2,6,2,'#ff8080');
    P(5,5,2,2,'#fff0f0');P(9,4,2,2,'#fff0f0');
    return;
  }
  if(id===ITEM_MUSHROOM_TOXIC){
    P(5,8,6,6,'#d0c8a0');
    P(3,4,10,5,'#7030a0');P(4,3,8,3,'#9050c0');P(5,2,6,2,'#c080ff');
    P(5,5,2,2,'#e0ff60');P(9,4,2,2,'#e0ff60');
    return;
  }

  // ── COLLECTEUR D'EAU ────────────────────────────────
  if(id===ITEM_WATER_COLLECTOR||id===B_WATER_COLLECTOR||id===B_WATER_COLLECTOR_FULL){
    P(4,8,8,6,hw);P(3,7,10,2,'#5a5a62');P(3,12,10,2,'#5a5a62');
    P(2,14,3,2,hd);P(11,14,3,2,hd);
    P(3,4,10,3,hk);P(2,3,12,2,hw);
    if(id===B_WATER_COLLECTOR_FULL){P(5,4,6,2,'#3aa8e0');P(6,4,3,1,'#8ad4ff');}
    else P(5,5,6,2,'#1a1008');
    P(12,9,2,2,'#6a6a72');
    return;
  }

  // ── EAU / CONTENANTS ────────────────────────────────
  if(id===ITEM_CANTEEN||id===ITEM_CANTEEN_WATER||id===ITEM_WATER_LAKE||id===ITEM_WATER_SEA||id===ITEM_WATER_FILTERED||id===ITEM_WATER_RAIN){
    var liq='#4a90d9';
    if(id===ITEM_WATER_LAKE)liq='#2e7a60';
    if(id===ITEM_WATER_SEA)liq='#1a6a9a';
    if(id===ITEM_WATER_RAIN)liq='#80c8f0';
    if(id===ITEM_WATER_FILTERED)liq='#68b8e8';
    if(id===ITEM_CANTEEN)liq=null;
    P(5,4,6,10,'#6a4018');P(6,3,4,3,'#8a5a28');P(7,2,2,2,'#c2a070');
    if(liq){P(6,6,4,6,liq);P(7,7,2,2,'#a0d8ff');}
    else P(6,7,4,5,'#3a2810');
    return;
  }
  if(id===ITEM_BOWL||id===ITEM_BOWL_WATER){
    P(3,8,10,5,hw);P(4,7,8,2,hd);P(4,10,8,2,hk);P(5,9,6,2,'#4a3014');
    if(id===ITEM_BOWL_WATER){P(5,8,6,2,'#4a90d9');P(6,8,2,1,'#a0d8ff');}
    return;
  }
  if(id===ITEM_WATER_FILTER){
    P(5,3,6,3,hw);P(4,6,8,3,hd);P(3,9,10,3,hk);
    P(6,5,4,6,'#3a2810');P(7,6,2,4,'#4a90d9');
    return;
  }

  // ── MÉDECINE / SURVIE ───────────────────────────────
  if(id===ITEM_BANDAGE){
    P(3,6,10,5,'#d8c8a8');P(4,5,8,7,'#e8dcc0');P(5,7,6,2,'#c2a070');
    P(8,4,2,9,'#a89070');
    return;
  }
  if(id===ITEM_ANTIDOTE){
    P(5,8,6,6,'#3a5a18');P(6,5,4,5,'#4a6a28');P(7,3,3,4,'#5a8a30');
    P(4,7,3,3,'#70a040');P(9,8,3,3,'#4a6a28');
    P(7,11,2,3,hd);
    return;
  }
  if(id===ITEM_HERB||id===B_HERB_BLOCK){
    P(7,8,2,6,'#3a7a18');P(4,4,4,5,'#4caf20');P(8,3,4,5,'#70d040');P(6,2,4,4,'#88e050');
    P(5,6,2,2,'#c05080');P(9,5,2,2,'#e070a0');
    return;
  }
  if(id===B_NETTLES){
    P(7,7,2,7,hd);P(4,3,3,6,'#3a7a18');P(9,4,3,6,'#4a9020');P(6,2,4,4,'#58a828');
    P(3,5,1,1,'#d0e080');P(12,6,1,1,'#d0e080');
    return;
  }
  if(id===B_SAPLING){
    P(7,8,2,7,hk);P(4,3,8,7,'#4caf20');P(5,2,6,4,'#70d040');P(6,1,4,3,'#88e050');
    return;
  }
  if(id===B_BERRY_BUSH){
    P(3,5,10,9,'#3a7a18');P(4,4,8,3,'#4caf20');P(5,8,3,3,'#d03070');P(9,6,3,3,'#e04080');P(7,10,3,2,'#b02050');
    return;
  }

  // ── VÊTEMENTS / SAC ─────────────────────────────────
  if(id===ITEM_BACKPACK){
    P(4,4,8,11,'#6a4018');P(5,5,6,9,'#8a5a28');P(6,3,4,3,'#c2a070');
    P(5,8,6,2,'#4a2810');P(7,6,2,2,'#c2a070');P(3,6,2,6,'#5a3010');
    return;
  }
  if(id===ITEM_FUR_COAT){
    P(4,3,8,12,'#c8a078');P(3,6,2,8,'#a08058');P(11,6,2,8,'#a08058');
    P(5,2,6,4,'#e0c090');P(7,3,2,12,'#6a5030');
    P(2,5,2,2,'#e0c090');P(12,5,2,2,'#e0c090');P(6,8,4,2,'#c2a070');
    return;
  }
  if(id===ITEM_LEATHER_VEST){
    P(4,3,8,12,'#6B3010');P(5,4,6,10,'#8a4a18');
    P(4,3,3,6,'#4a2008');P(9,3,3,6,'#4a2008');
    P(6,6,4,2,'#c2a070');
    return;
  }
  if(id===ITEM_WOOL_CLOAK){
    P(3,4,10,11,'#c8c0b0');P(4,3,8,12,'#d8d0c0');P(6,2,4,3,'#b0a898');
    P(2,7,2,6,'#a89880');P(12,7,2,6,'#a89880');P(7,8,2,6,'#c2a070');
    return;
  }

  // fallback cube FDEF
  drawIso16(ctx,id);
}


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
function renderMap(){
  var canvas=document.getElementById('map-canvas'),ctx=canvas.getContext('2d'),W=400,H=400;
  canvas.width=W;canvas.height=H;
  var wx0=-900,wx1=1400,wz0=-900,wz1=900,ww=wx1-wx0,wh=wz1-wz0;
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
  var cA=toS(ISLE_A.cx,ISLE_A.cz);
  var cAfog=worldToFog(ISLE_A.cx,ISLE_A.cz);
  if(_fogGrid[cAfog.fz*FOG_W+cAfog.fx]){ctx.beginPath();ctx.arc(cA.sx,cA.sy,ISLE_A.r/ww*W,0,Math.PI*2);ctx.stroke();}
  var cB=toS(ISLE_B.cx,ISLE_B.cz);
  var cBfog=worldToFog(ISLE_B.cx,ISLE_B.cz);
  if(_fogGrid[cBfog.fz*FOG_W+cBfog.fx]){ctx.beginPath();ctx.arc(cB.sx,cB.sy,ISLE_B.r/ww*W,0,Math.PI*2);ctx.stroke();}
  var cC=toS(ISLE_C.cx,ISLE_C.cz);
  var cCfog=worldToFog(ISLE_C.cx,ISLE_C.cz);
  if(_fogGrid[cCfog.fz*FOG_W+cCfog.fx]){ctx.beginPath();ctx.arc(cC.sx,cC.sy,ISLE_C.r/ww*W,0,Math.PI*2);ctx.stroke();}

  // Villages : visibles seulement si explorés
  if(genChunk._villages)for(var vi=0;vi<genChunk._villages.length;vi++){
    var vfog=worldToFog(genChunk._villages[vi].x,genChunk._villages[vi].z);
    if(!_fogGrid[vfog.fz*FOG_W+vfog.fx])continue;
    var vp=toS(genChunk._villages[vi].x,genChunk._villages[vi].z);
    ctx.fillStyle='#ffdd00';ctx.fillRect(vp.sx-3,vp.sy-1,6,2);ctx.fillRect(vp.sx-1,vp.sy-3,2,6);
    ctx.font='9px monospace';ctx.fillStyle='#ffee88';ctx.fillText('Village',vp.sx+5,vp.sy-3);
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
  var leg=[['#1a4a8a','Océan'],['#e8d090','Plage'],['#6abf3a','Plaine'],['#2a7a20','Forêt'],['#888888','Montagne'],['#ffdd00','Village']];
  for(var li=0;li<leg.length;li++){var lx2=6+(li%2)*65,ly2=H-68+Math.floor(li/2)*20;ctx.fillStyle=leg[li][0];ctx.fillRect(lx2,ly2,12,12);ctx.fillStyle='#fff';ctx.font='9px monospace';ctx.fillText(leg[li][1],lx2+15,ly2+10);}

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
  if(itemId&&bn){bn.textContent=BNAMES[itemId]||'';bn.style.opacity=1;setTimeout(function(){bn.style.opacity=0;},1500);}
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
