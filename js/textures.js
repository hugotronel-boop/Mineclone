// ════════════════════════════════════════════════════════
//  TEXTURES BLOCS DE BASE
// ════════════════════════════════════════════════════════

// 1. GAZON — dessus vert avec brins d'herbe, côté terre brune
function cv32(){var cv=document.createElement('canvas');cv.width=cv.height=32;return cv;}
function clampf(v){return v<0?0:v>255?255:v|0;}
function pxi(ctx,x,y,r,g,b){ctx.fillStyle='rgb('+clampf(r)+','+clampf(g)+','+clampf(b)+')';ctx.fillRect(x,y,1,1);}

function makeGrassTop(){
  var cv=cv32(),ctx=cv.getContext('2d');
  var pal=[[89,176,70],[102,188,78],[78,158,58],[116,198,86],[70,146,52],[128,186,72],[94,182,74],[84,168,64],[110,192,80],[74,152,56]];
  for(var y=0;y<32;y++)for(var x=0;x<32;x++){
    var cx=x>>1,cy=y>>1;
    var i=(ntex(cx,cy,3)*8+ntex(x,y,11)*2)|0;if(i<0)i=0;if(i>9)i=9;
    var c=pal[i];
    var j=(ntex(x,y,21)*0.18-0.09);
    pxi(ctx,x,y,c[0]+j*40,c[1]+j*40,c[2]+j*20);
  }
  return new THREE.CanvasTexture(cv);
}
function paintMcDirt16(d){
  var pal=[[134,96,67],[121,85,58],[150,108,74],[96,67,45],[109,76,52],[163,119,82],[88,62,41],[142,102,70],[115,80,54],[128,90,61]];
  var peb=[[176,164,140],[90,84,72],[70,62,52],[155,140,118]];
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var i=(ntex(x,y,31)*8+ntex(x*2,y*2,32)*2)|0;if(i<0)i=0;if(i>9)i=9;
    var c=pal[i],n=ntex(x,y,33)*8-4;
    var r=c[0]+n,g=c[1]+n*0.7,b=c[2]+n*0.5;
    d[(y*16+x)*4]=r;d[(y*16+x)*4+1]=g;d[(y*16+x)*4+2]=b;d[(y*16+x)*4+3]=255;
  }
  for(var k=0;k<14;k++){
    var px=(ntex(k,4,41)*15)|0,py=(ntex(k,5,42)*15)|0,p=peb[k&3];
    var i=(py*16+px)*4;d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];
    if((k&1)&&px<15){d[i+4]=p[0]-12;d[i+5]=p[1]-10;d[i+6]=p[2]-8;}
  }
}
function scale16to32(img16){
  var cv=cv32(),ctx=cv.getContext('2d');
  var t=document.createElement('canvas');t.width=t.height=16;
  t.getContext('2d').putImageData(img16,0,0);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(t,0,0,32,32);
  return cv;
}
function mcImg(){return document.createElement('canvas').getContext('2d').createImageData(16,16);}
function mcP(d,x,y,r,g,b,a){if(x<0||y<0||x>15||y>15)return;var i=(y*16+x)*4;d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=a==null?255:a;}
function mcTexFrom(img){return new THREE.CanvasTexture(scale16to32(img));}
function texPx(img,w,h){
  w=w||16;h=h||16;
  var cv=document.createElement('canvas');cv.width=w;cv.height=h;
  cv.getContext('2d').putImageData(img,0,0);
  return new THREE.CanvasTexture(cv);
}
function makeGrassSide(){
  var img=document.createElement('canvas').getContext('2d').createImageData(16,16);
  paintMcDirt16(img.data);
  var gpal=[[89,176,70],[102,188,78],[78,158,58],[116,198,86],[70,146,52],[94,182,74]];
  for(var x=0;x<16;x++){
    var h=4+(ntex(x,0,55)*3)|0;
    if(ntex(x,2,66)>0.75)h+=1;
    if(h<3)h=3;if(h>6)h=6;
    for(var y=0;y<h;y++){
      var i=(ntex(x,y,3)*5)|0;if(i>5)i=5;
      var c=gpal[i],o=(y*16+x)*4,fade=y>h-2?0.82:1;
      img.data[o]=c[0]*fade;img.data[o+1]=c[1]*fade;img.data[o+2]=c[2]*fade;img.data[o+3]=255;
    }
  }
  return new THREE.CanvasTexture(scale16to32(img));
}
function makeDirtTex(){
  var img=document.createElement('canvas').getContext('2d').createImageData(16,16);
  paintMcDirt16(img.data);
  return new THREE.CanvasTexture(scale16to32(img));
}

function makeStoneTex(bright){
  var img=mcImg(),d=img.data,b=bright||1;
  var pal=[[127,127,127],[112,112,112],[141,141,141],[98,98,98],[150,150,150],[88,88,88],[120,122,118],[134,134,130]];
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var c=pal[(ntex(x,y,5)*8)|0];
    var n=ntex(x,y,91)>0.86?-20:(ntex(x,y,92)<0.12?12:0);
    mcP(d,x,y,(c[0]+n)*b,(c[1]+n)*b,(c[2]+n)*b);
  }
  return mcTexFrom(img);
}
function makeSandTex(){
  var img=mcImg(),d=img.data;
  var pal=[[219,207,160],[210,196,140],[196,180,125],[230,220,175],[180,164,110],[204,188,132],[188,172,118],[224,212,168]];
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var c=pal[(ntex(x,y,17)*8)|0];
    var n=ntex(x,y,18)*10-5;
    mcP(d,x,y,c[0]+n,c[1]+n,c[2]+n*0.6);
  }
  return mcTexFrom(img);
}
function makeWoodTop(){
  var img=mcImg(),d=img.data;
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var dx=x-7.5,dy=y-7.5,r=Math.sqrt(dx*dx+dy*dy);
    var ring=((r*1.7)|0)%2;
    var c=ring? [120,82,40]:[186,140,78];
    if(r<1.2)c=[148,100,48];
    if(r>7.2)c=[86,62,32];
    var n=ntex(x,y,21)*12-6;
    mcP(d,x,y,c[0]+n,c[1]+n*0.8,c[2]+n*0.5);
  }
  return mcTexFrom(img);
}
function makeWoodSide(){
  var img=mcImg(),d=img.data;
  var pal=[[102,81,50],[70,56,35],[120,94,58],[86,68,42],[58,45,28],[110,88,54]];
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var col=(x+(ntex(0,y,11)*1.2)|0)&15;
    var c=pal[(ntex(col,0,12)*5)|0];
    if((col%4)===0)c=pal[1];
    if((col%7)===3)c=pal[4];
    var n=ntex(x,y,23)*8-4;
    mcP(d,x,y,c[0]+n,c[1]+n,c[2]+n*0.6);
  }
  return mcTexFrom(img);
}
function makeLeafTex(){
  var img=mcImg(),d=img.data;
  var pal=[
    [0,0,0,0],
    [36,86,14,255],
    [52,114,22,255],
    [70,142,32,255],
    [88,164,42,255],
    [108,184,52,255]
  ];
  var rows=[
    '..2332..1223.12.',
    '.23443223344323.',
    '2345543234554322',
    '345543.234543.23',
    '23432.122332.234',
    '.232..23.22.2345',
    '..2.2332.2.34554',
    '.22345543223443.',
    '234554433.2332..',
    '345543.232.22.12',
    '23432.2332..2332',
    '.232.23443223443',
    '..2.23455434554.',
    '.12.34554323432.',
    '122.23432..232..',
    '23.12232..1223.1'
  ];
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var ch=rows[y].charAt(x),id=ch==='.'?0:(ch|0);
    var c=pal[id];
    mcP(d,x,y,c[0],c[1],c[2],c[3]);
  }
  return mcTexFrom(img);
}
// Deux nappes de bruit périodique glissent à des vitesses différentes.
// Le calcul fractal et le tampon de pixels sont partagés par tous les lacs.
var _waterShared=null,_waterAnimT=0,_waterFrame=0;
var _waterField=new Float32Array(64*64),_waterPixels=null;
var _waterHeight=new Float32Array(64*64);
function blitMinecraftWater(ctx){
  const d=_waterPixels.data,t=_waterFrame;
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const i=4*(x+y*64), base=_waterField[x+y*64];
    const a=_waterField[((x+t)&63)+64*y];
    const b=_waterField[x+64*((y-(t>>1))&63)];
    const wave=a*.55+b*.45, ripple=Math.max(0,1-Math.abs(wave-.18)*12);
    // La pente vient des vagues, indépendamment de la couleur de l'écume.
    _waterHeight[x+y*64]=wave;
    const glint=ripple*ripple*16;
    d[i]=30+wave*19+glint;
    d[i+1]=111+base*24+wave*33+glint;
    d[i+2]=193+wave*28+glint;
    d[i+3]=163+base*19+wave*20;
  }
  ctx.putImageData(_waterPixels,0,0);
}
function makeWaterTex(){
  if(_waterShared)return _waterShared;
  const cv=document.createElement('canvas');cv.width=cv.height=64;
  const ctx=cv.getContext('2d');
  _waterPixels=ctx.createImageData(64,64);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++)
    _waterField[x+y*64]=SurfaceNoise.fractal(x/64,y/64,5,12,997);
  blitMinecraftWater(ctx);
  _waterShared=new THREE.CanvasTexture(cv,'water',_waterPixels.data);
  _waterShared.heights=_waterHeight;
  return _waterShared;
}
function updateWaterAnim(dt){
  const tick=isMobile ? .10 : .08;
  _waterAnimT+=dt;
  if(_waterAnimT<tick||!_waterShared)return;
  _waterFrame=(_waterFrame+Math.floor(_waterAnimT/tick))&127;
  _waterAnimT%=tick;
  blitMinecraftWater(_waterShared._cv.getContext('2d'));
  _waterShared._dirty=true;
  _waterShared._normalDirty=true;
}
function makeSnowTex(){
  var img=mcImg(),d=img.data;
  var pal=[[250,253,253],[236,244,248],[255,255,255],[220,232,238],[242,248,250]];
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var c=pal[(ntex(x,y,19)*5)|0];
    mcP(d,x,y,c[0],c[1],c[2]);
  }
  return mcTexFrom(img);
}
function makeGravelTex(){
  var img=mcImg(),d=img.data;
  var pal=[[127,127,127],[110,100,90],[145,140,132],[88,82,76],[160,150,138],[96,90,84],[136,124,110],[118,118,118]];
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var c=pal[(ntex(x>>1,y>>1,25)*8)|0];
    var n=ntex(x,y,26)*16-8;
    mcP(d,x,y,c[0]+n,c[1]+n,c[2]+n);
  }
  return mcTexFrom(img);
}
function makeCoalTex(){
  var img=mcImg(),d=img.data;
  var pal=[[127,127,127],[112,112,112],[141,141,141],[98,98,98]];
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var c=pal[(ntex(x,y,5)*4)|0];
    mcP(d,x,y,c[0],c[1],c[2]);
  }
  var spots=[[3,3,2],[8,2,2],[12,5,3],[4,9,2],[10,11,3],[2,13,2],[13,13,2],[7,7,2]];
  for(var s=0;s<spots.length;s++){
    var sx=spots[s][0],sy=spots[s][1],r=spots[s][2];
    for(var yy=-r;yy<=r;yy++)for(var xx=-r;xx<=r;xx++){
      if(xx*xx+yy*yy<=r*r)mcP(d,sx+xx,sy+yy,20+((xx+yy)&3)*8,20,22);
    }
  }
  return mcTexFrom(img);
}
function makeIronTex(){
  var img=mcImg(),d=img.data;
  var pal=[[127,127,127],[112,112,112],[141,141,141],[98,98,98]];
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var c=pal[(ntex(x,y,5)*4)|0];
    mcP(d,x,y,c[0],c[1],c[2]);
  }
  var spots=[[3,4,2],[9,2,2],[12,6,2],[5,10,2],[11,11,3],[2,13,2],[8,8,2],[14,13,1]];
  for(var s=0;s<spots.length;s++){
    var sx=spots[s][0],sy=spots[s][1],r=spots[s][2];
    for(var yy=-r;yy<=r;yy++)for(var xx=-r;xx<=r;xx++){
      if(xx*xx+yy*yy<=r*r)mcP(d,sx+xx,sy+yy,216-xx*6,175-yy*4,145);
    }
  }
  return mcTexFrom(img);
}
function makeTorchTex(){
  var img=mcImg(),d=img.data;
  for(var y=0;y<16;y++)for(var x=0;x<16;x++) mcP(d,x,y,0,0,0,0);
  for(var y=0;y<7;y++)for(var x=5;x<11;x++){
    var t=1-y/7;
    mcP(d,x,y,255, 180+t*60, 40+t*80);
  }
  mcP(d,7,1,255,255,220);mcP(d,8,2,255,255,180);
  return mcTexFrom(img);
}
function makeTorchSideTex(){
  var img=mcImg(),d=img.data;
  for(var y=0;y<16;y++)for(var x=0;x<16;x++) mcP(d,x,y,0,0,0,0);
  for(var y=6;y<16;y++)for(var x=6;x<10;x++) mcP(d,x,y,92,62,28);
  for(var y=6;y<16;y++) mcP(d,6,y,70,48,20),mcP(d,9,y,110,78,40);
  for(var y=0;y<7;y++)for(var x=5;x<11;x++){
    var t=1-y/7;
    mcP(d,x,y,255,160+t*70,30+t*90);
  }
  return mcTexFrom(img);
}
var _oakPlankTex=null,_oakDoorTex=null;
function makeOakPlankTex(){
  if(_oakPlankTex)return _oakPlankTex;
  var cv=document.createElement('canvas');cv.width=cv.height=16;
  var ctx=cv.getContext('2d');
  var img=ctx.createImageData(16,16),d=img.data;
  function set(x,y,r,g,b){if(x<0||y<0||x>15||y>15)return;var i=(y*16+x)*4;d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=255;}
  var boards=[[198,163,104],[186,148,90],[172,132,76],[192,156,96]];
  for(var y=0;y<16;y++){
    var c=boards[y>>2];
    for(var x=0;x<16;x++){
      if((y&3)===0){set(x,y,118,82,40);continue;}
      var n=((x*7+y*3+(y>>2)*13)&7)-3;
      var r=c[0]+n*4,g=c[1]+n*3,b=c[2]+n*2;
      if(x===4||x===12){r-=22;g-=16;b-=10;}
      if(((x+y+(y>>2))&7)===0){r-=10;g-=8;b-=6;}
      set(x,y,r,g,b);
    }
  }
  ctx.putImageData(img,0,0);
  var cv2=cv32(),c2=cv2.getContext('2d');c2.imageSmoothingEnabled=false;c2.drawImage(cv,0,0,32,32);
  _oakPlankTex=new THREE.CanvasTexture(cv2);
  return _oakPlankTex;
}
function makeOakDoorTex(){
  if(_oakDoorTex)return _oakDoorTex;
  var cv=document.createElement('canvas');cv.width=16;cv.height=32;
  var ctx=cv.getContext('2d');
  var img=ctx.createImageData(16,32),d=img.data;
  function set(x,y,r,g,b){if(x<0||y<0||x>15||y>31)return;var i=(y*16+x)*4;d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=255;}
  var oak=[[186,140,78],[158,114,60],[120,82,40],[204,162,96]];
  for(var y=0;y<32;y++)for(var x=0;x<16;x++){
    var board=x<5?0:x<11?1:2;
    var c=oak[board];
    set(x,y,c[0],c[1],c[2]);
    if(x===0||x===15||y===0||y===31||x===5||x===10)set(x,y,96,64,32);
  }
  var win=[[2,2,3,3],[6,2,3,3],[11,2,3,3],[2,6,3,3],[6,6,3,3],[11,6,3,3]];
  for(var w=0;w<win.length;w++){
    var wx=win[w][0],wy=win[w][1];
    for(var yy=0;yy<3;yy++)for(var xx=0;xx<3;xx++)set(wx+xx,wy+yy,48,96,140);
  }
  set(13,20,212,175,55);set(14,20,196,150,40);set(13,21,168,128,36);
  ctx.putImageData(img,0,0);
  _oakDoorTex=new THREE.CanvasTexture(cv);
  return _oakDoorTex;
}
function makeFenceTex(){
  var cv=document.createElement('canvas');cv.width=cv.height=16;var ctx=cv.getContext('2d');
  ctx.fillStyle='#a07838';ctx.fillRect(0,0,16,16);
  // Grain bois vertical
  for(var i=0;i<8;i++){ctx.fillStyle='rgba(0,0,0,0.08)';ctx.fillRect(i*2,0,1,16);}
  // 2 barreaux horizontaux
  ctx.fillStyle='#8a6020';ctx.fillRect(0,4,16,3);ctx.fillRect(0,10,16,3);
  // Poteaux verticaux
  ctx.fillStyle='#7a5010';ctx.fillRect(1,0,3,16);ctx.fillRect(12,0,3,16);
  // Ombres
  ctx.fillStyle='rgba(0,0,0,0.15)';ctx.fillRect(4,4,1,3);ctx.fillRect(4,10,1,3);
  return new THREE.CanvasTexture(cv);
}
var TEX=[];
TEX[B_GRASS]={top:makeGrassTop(),side:makeGrassSide(),bot:makeDirtTex()};
TEX[B_DIRT]={top:makeDirtTex(),side:makeDirtTex(),bot:makeDirtTex()};
TEX[B_STONE]={top:makeStoneTex(1.0),side:makeStoneTex(0.85),bot:makeStoneTex(0.7)};
TEX[B_SAND]={top:makeSandTex(),side:makeSandTex(),bot:makeSandTex()};
TEX[B_WOOD]={top:makeWoodTop(),side:makeWoodSide(),bot:makeWoodTop()};
TEX[B_LEAF]={top:makeLeafTex(),side:makeLeafTex(),bot:makeLeafTex()};
TEX[B_WATER]={top:makeWaterTex(),side:makeWaterTex(),bot:makeWaterTex()};
TEX[B_SNOW]={top:makeSnowTex(),side:makeSnowTex(),bot:makeSnowTex()};
TEX[B_GRAVEL]={top:makeGravelTex(),side:makeGravelTex(),bot:makeGravelTex()};
TEX[B_COAL]={top:makeCoalTex(),side:makeCoalTex(),bot:makeCoalTex()};
TEX[B_IRON]={top:makeIronTex(),side:makeIronTex(),bot:makeIronTex()};
TEX[B_TORCH]={top:makeTorchTex(),side:makeTorchSideTex(),bot:makeTorchSideTex()};
TEX[13]={top:makeOakPlankTex(),side:makeOakPlankTex(),bot:makeOakPlankTex()};
TEX[B_DOOR]={top:makeOakDoorTex(),side:makeOakDoorTex(),bot:makeOakPlankTex()};
TEX[B_DOOR_TOP]={top:makeOakDoorTex(),side:makeOakDoorTex(),bot:makeOakPlankTex()};

function makeDoorTex(){return makeOakDoorTex();}
function makeStairsTex(){return makeOakPlankTex();}
function makeCampfireTopTex(){
  var img=mcImg(),d=img.data;
  for(var y=0;y<16;y++)for(var x=0;x<16;x++) mcP(d,x,y,0,0,0,0);
  for(var y=4;y<12;y++)for(var x=1;x<15;x++) mcP(d,x,y,70,48,22);
  for(var y=1;y<15;y++)for(var x=4;x<12;x++) mcP(d,x,y,86,58,28);
  for(var i=3;i<13;i++){mcP(d,i,7,20,16,14);mcP(d,7,i,20,16,14);}
  for(var y=5;y<11;y++)for(var x=5;x<11;x++){
    if(ntex(x,y,40)>0.35)mcP(d,x,y,255,140-(y-5)*8,30);
  }
  mcP(d,8,8,255,230,80);
  return mcTexFrom(img);
}
function makeCampfireSideTex(){
  var img=mcImg(),d=img.data;
  for(var y=0;y<16;y++)for(var x=0;x<16;x++) mcP(d,x,y,0,0,0,0);
  for(var y=8;y<16;y++)for(var x=2;x<14;x++){
    var c=((x+y)&1)?[92,62,28]:[70,48,20];
    mcP(d,x,y,c[0],c[1],c[2]);
  }
  for(var y=2;y<10;y++)for(var x=5;x<11;x++){
    var t=(10-y)/8;
    mcP(d,x,y,255,120+t*100,20+t*80, 200);
  }
  return mcTexFrom(img);
}
function makeChestTopTex(){
  var img=mcImg(),d=img.data;
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var edge=x===0||y===0||x===15||y===15;
    if(edge)mcP(d,x,y,54,32,12);
    else {
      var n=((x*3+y*5)&3);
      mcP(d,x,y,184-n*8,128-n*6,52-n*2);
    }
  }
  for(var x=6;x<10;x++)for(var y=7;y<10;y++) mcP(d,x,y,212,175,55);
  return texPx(img,16,16);
}
function makeChestSideTex(){
  var img=mcImg(),d=img.data;
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    if(x===0||y===0||x===15||y===15){mcP(d,x,y,54,32,12);continue;}
    if(y===6||y===7){mcP(d,x,y,120,78,28);continue;}
    var n=((x+y)&3);
    mcP(d,x,y,176-n*6,122-n*4,48);
  }
  for(var y=5;y<10;y++)for(var x=6;x<10;x++) mcP(d,x,y,212,175,55);
  mcP(d,7,7,70,50,16);mcP(d,8,7,70,50,16);
  return texPx(img,16,16);
}
function makeGrillTopTex(){
  var img=mcImg(),d=img.data;
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    if(x===0||y===0||x===15||y===15)mcP(d,x,y,40,40,42);
    else if((x%3)===0)mcP(d,x,y,28,28,30);
    else mcP(d,x,y,70,70,74);
  }
  return texPx(img,16,16);
}
function makeGrillSideTex(){
  var img=mcImg(),d=img.data;
  var pal=[[127,127,127],[110,110,110],[145,145,145],[90,90,90]];
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var c=pal[(ntex(x,y,5)*4)|0];
    mcP(d,x,y,c[0],c[1],c[2]);
  }
  for(var x=0;x<16;x++){mcP(d,x,0,50,50,50);mcP(d,x,15,50,50,50);}
  for(var y=4;y<12;y++)for(var x=4;x<12;x++){
    if(y>=9)mcP(d,x,y, 220, 90+(x&3)*10, 20);
    else mcP(d,x,y, 18,16,14);
  }
  return texPx(img,16,16);
}
function makeGrillTex(){return makeGrillSideTex();}
function makeTentTopTex(){
  var img=mcImg(),d=img.data;
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var n=((x*3+y*5)&3);
    var c=n===0?[92,122,52]:n===1?[74,108,40]:[84,118,48];
    if(y%5===0)c=[58,86,32];
    if(x===0||x===15)c=[48,70,26];
    mcP(d,x,y,c[0],c[1],c[2]);
  }
  return texPx(img,16,16);
}
function makeTentSideTex(){
  var img=mcImg(),d=img.data;
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var n=((x*3+y*5)&3);
    var c=n===0?[70,96,40]:[58,82,32];
    if(x>=5&&x<=10&&y>=7)c=[28,20,12];
    if(x===7||x===8){if(y>=7)c=[22,16,10];}
    if(y%5===0&&!(x>=5&&x<=10&&y>=7))c=[48,70,26];
    mcP(d,x,y,c[0],c[1],c[2]);
  }
  return texPx(img,16,16);
}
function makeBedTopTex(){
  var img=mcImg(),d=img.data;
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    if(y<4) mcP(d,x,y, 235,235,230);
    else {
      var n=ntex(x,y,50)*12-6;
      mcP(d,x,y,180+n,32,32);
    }
    if(x===0||x===15||y===0||y===15) mcP(d,x,y,92,62,28);
  }
  return mcTexFrom(img);
}
function makeBedSideTex(){
  var img=mcImg(),d=img.data;
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    if(y<6) mcP(d,x,y,180,32,32);
    else mcP(d,x,y, 158,114,60);
    if(x===0||x===15||y===0||y===15) mcP(d,x,y,92,62,28);
  }
  return mcTexFrom(img);
}
function makeCollectorTex(full){
  var cv=document.createElement('canvas');cv.width=cv.height=16;var ctx=cv.getContext('2d');
  ctx.fillStyle='#3a2410';ctx.fillRect(0,0,16,16);
  ctx.fillStyle='#6a4420';ctx.fillRect(1,1,14,14);
  ctx.fillStyle='#8a5a28';ctx.fillRect(2,2,12,10);
  ctx.fillStyle='#c09050';ctx.fillRect(2,2,12,2);
  ctx.fillStyle='#4a3018';ctx.fillRect(3,5,10,7);
  if(full){
    ctx.fillStyle='#1e6aaa';ctx.fillRect(4,6,8,5);
    ctx.fillStyle='#5ec4f0';ctx.fillRect(5,7,6,2);
    ctx.fillStyle='#a8e8ff';ctx.fillRect(6,7,3,1);
  } else {
    ctx.fillStyle='#1a1008';ctx.fillRect(5,7,6,4);
  }
  ctx.fillStyle='#5a3818';ctx.fillRect(2,13,4,3);ctx.fillRect(10,13,4,3);
  ctx.fillStyle='#2a1808';ctx.fillRect(3,15,2,1);ctx.fillRect(11,15,2,1);
  return new THREE.CanvasTexture(cv);
}
TEX[B_WATER_COLLECTOR]={top:makeCollectorTex(false),side:makeCollectorTex(false),bot:makeCollectorTex(false)};
TEX[B_WATER_COLLECTOR_FULL]={top:makeCollectorTex(true),side:makeCollectorTex(true),bot:makeCollectorTex(true)};
FDEF[B_WATER_COLLECTOR]={t:'#8a5a28',s:'#6a4420',b:'#3a2410'};
FDEF[B_WATER_COLLECTOR_FULL]={t:'#3a9ae0',s:'#6a4420',b:'#3a2410'};
FDEF[ITEM_WATER_COLLECTOR]={t:'#8a5a28',s:'#6a4420',b:'#3a2410'};


// ── Texture Buisson de Baies (B_BERRY_BUSH = 120) ───────────
function plantTex(paint){
  var cv=document.createElement('canvas');cv.width=cv.height=16;
  var ctx=cv.getContext('2d');
  var img=ctx.createImageData(16,16),d=img.data;
  function set(x,y,r,g,b,a){
    if(x<0||y<0||x>15||y>15)return;
    var i=(y*16+x)*4;d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=a==null?255:a;
  }
  paint(set);
  ctx.putImageData(img,0,0);
  var cv2=cv32(),c2=cv2.getContext('2d');c2.imageSmoothingEnabled=false;c2.drawImage(cv,0,0,32,32);
  return new THREE.CanvasTexture(cv2);
}
function makeBerryTex(ripe){
  if(ripe===undefined)ripe=true;
  return plantTex(function(set){
    var leaf=[[36,110,22],[52,140,32],[24,86,14],[68,158,40],[44,124,26]];
    function leafPx(x,y,v){
      var c=leaf[v%5];
      set(x,y,c[0],c[1],c[2],255);
    }
    for(var y=8;y<16;y++){set(7,y,62,48,22);set(8,y,78,58,28);}
    set(6,10,48,38,16);set(9,11,48,38,16);
    var clumps=[[5,7,3],[10,6,3],[3,9,2],[12,8,2],[8,4,3],[6,5,2],[11,4,2],[4,6,2],[9,9,2],[7,3,2]];
    for(var i=0;i<clumps.length;i++){
      var cx=clumps[i][0],cy=clumps[i][1],r=clumps[i][2];
      for(var yy=-r;yy<=r;yy++)for(var xx=-r;xx<=r;xx++){
        if(xx*xx+yy*yy>r*r+0.2)continue;
        if(ntex(cx+xx,cy+yy,50+i)<0.18)continue;
        leafPx(cx+xx,cy+yy,(ntex(cx+xx,cy+yy,9)*5)|0);
      }
    }
    if(ripe){
      var berries=[[4,6],[10,5],[12,8],[5,9],[9,3],[3,8],[11,11],[6,4],[13,6]];
      for(var b=0;b<berries.length;b++){
        var bx=berries[b][0],by=berries[b][1];
        set(bx,by,190,22,42);set(bx+1,by,220,40,60);set(bx,by+1,140,14,30);
      }
    }
  });
}
function makeBerryTopTex(){return makeBerryTex(true);}
function makeBerryBareTex(){return makeBerryTex(false);}
TEX[120]={top:makeBerryTopTex(),side:makeBerryTex(true),bot:makeBerryTex(true)};
TEX[130]={top:makeBerryBareTex(),side:makeBerryBareTex(),bot:makeBerryBareTex()};

// ── Texture Champignon (B_MUSHROOM_BLOCK = 121) ─────────────
function makeMushroomCapTex(){
  var cv=document.createElement('canvas');cv.width=cv.height=16;var ctx=cv.getContext('2d');
  // Chapeau brun-rouge
  ctx.fillStyle='#b84020';ctx.fillRect(0,0,16,16);
  // Taches blanches caractéristiques
  var spots=[[2,2,3],[6,1,2],[11,3,3],[1,8,2],[5,7,3],[10,6,2],[3,12,2],[8,11,3],[13,10,2],[14,2,2]];
  spots.forEach(function(s){
    ctx.fillStyle='#f0ece0';ctx.fillRect(s[0],s[1],s[2],s[2]);
    ctx.fillStyle='#ffffff';ctx.fillRect(s[0],s[1],1,1);
  });
  // Liseré sombre sur les bords
  ctx.fillStyle='#802010';
  ctx.fillRect(0,0,16,1);ctx.fillRect(0,15,16,1);ctx.fillRect(0,0,1,16);ctx.fillRect(15,0,1,16);
  return new THREE.CanvasTexture(cv);
}
function makeMushroomStemTex(){
  var cv=document.createElement('canvas');cv.width=cv.height=16;var ctx=cv.getContext('2d');
  // Pied blanc cassé avec stries verticales
  ctx.fillStyle='#e8e0d0';ctx.fillRect(0,0,16,16);
  // Stries verticales légères
  for(var sx=0;sx<16;sx+=3){
    ctx.fillStyle='rgba(0,0,0,0.08)';ctx.fillRect(sx,0,1,16);
  }
  // Petites taches de terreau
  ctx.fillStyle='#a07850';
  [[1,14],[4,13],[8,15],[12,14],[2,12],[10,13],[6,11]].forEach(function(p){ctx.fillRect(p[0],p[1],1,1);});
  return new THREE.CanvasTexture(cv);
}
function makeMushroomBotTex(){
  var cv=document.createElement('canvas');cv.width=cv.height=16;var ctx=cv.getContext('2d');
  // Lamelles : alternance blanc/beige rayonnantes
  ctx.fillStyle='#e0d8c8';ctx.fillRect(0,0,16,16);
  for(var i=0;i<8;i++){
    var angle=i/8*Math.PI*2,x2=8+Math.cos(angle)*7,y2=8+Math.sin(angle)*7;
    ctx.strokeStyle='rgba(160,130,90,0.5)';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(8,8);ctx.lineTo(x2,y2);ctx.stroke();
  }
  ctx.fillStyle='#c8b898';ctx.beginPath();ctx.arc(8,8,2,0,Math.PI*2);ctx.fill();
  return new THREE.CanvasTexture(cv);
}
TEX[121]={top:makeMushroomCapTex(),side:makeMushroomStemTex(),bot:makeMushroomBotTex()};

// ── Texture Herbe médicinale (B_HERB_BLOCK = 122) ───────────
function makeHerbTex(){
  return plantTex(function(set){
    var blades=[[2,15,3,6],[4,15,5,4],[5,15,4,7],[7,15,7,3],[8,15,9,5],[10,15,10,4],[11,15,12,6],[13,15,13,5],[6,15,6,8],[9,15,8,7]];
    for(var i=0;i<blades.length;i++){
      var x0=blades[i][0],y0=blades[i][1],x1=blades[i][2],y1=blades[i][3];
      var steps=Math.max(4,y0-y1);
      for(var t=0;t<=steps;t++){
        var u=t/steps;
        var x=Math.round(x0+(x1-x0)*u),y=Math.round(y0+(y1-y0)*u);
        var g=t>steps*0.6?170:130;
        set(x,y,40+t,g,24);
        if(t%2===0)set(x+(i%2?1:-1),y,32,110,18);
      }
      set(x1,y1,80,190,40);
      if(i%3===0){set(x1,y1-1,255,240,90);set(x1+1,y1,255,255,220);}
    }
  });
}
TEX[122]={top:makeHerbTex(),side:makeHerbTex(),bot:makeHerbTex()};
// ── Texture Ortie (B_NETTLES = 123)
function makeNettleTex(){
  return plantTex(function(set){
    for(var y=4;y<16;y++){set(7,y,40,96,20);set(8,y,48,110,24);}
    var rows=[[3,6,4],[5,5,5],[7,4,5],[9,5,4],[11,6,3]];
    for(var r=0;r<rows.length;r++){
      var y=rows[r][0],len=rows[r][2],mid=8;
      for(var k=-len;k<=len;k++){
        if(k===0)continue;
        var x=mid+k,yy=y+(k<0?-1:0);
        var g=k%2?40:28;
        set(x,yy,36+g,110+g,18);
        set(x,yy-1,50+g,140,28);
        if(Math.abs(k)===len){set(x,yy-1,70,160,36);set(x+(k>0?1:-1),yy,44,120,22);}
      }
    }
    set(7,3,60,150,30);set(8,2,70,160,34);set(8,3,52,140,26);
  });
}
TEX[123]={top:makeNettleTex(),side:makeNettleTex(),bot:makeNettleTex()};

// ── Souche (B_STUMP = 124)
function makeStumpTopTex(){return makeWoodTop();}
function makeStumpSideTex(){return makeWoodSide();}
function makeSaplingTex(){
  var img=mcImg(),d=img.data;
  for(var y=0;y<16;y++)for(var x=0;x<16;x++) mcP(d,x,y,0,0,0,0);
  for(var y=10;y<16;y++){mcP(d,7,y,92,62,28);mcP(d,8,y,110,78,40);}
  var leaves=[[7,2],[8,2],[6,3],[7,3],[8,3],[9,3],[5,4],[6,4],[7,4],[8,4],[9,4],[10,4],[6,5],[7,5],[8,5],[9,5],[7,6],[8,6],[5,6],[10,6],[6,7],[9,7],[7,8],[8,8]];
  for(var i=0;i<leaves.length;i++){
    var c=i%3? [48,140,32]:[32,110,22];
    mcP(d,leaves[i][0],leaves[i][1],c[0],c[1],c[2]);
  }
  return mcTexFrom(img);
}

TEX[B_STAIRS]={top:makeStairsTex(),side:makeStairsTex(),bot:makeStairsTex()};
TEX[B_CAMPFIRE]={top:makeCampfireTopTex(),side:makeCampfireSideTex(),bot:makeCampfireSideTex()};
TEX[B_CHEST]={top:makeChestTopTex(),side:makeChestSideTex(),bot:makeChestSideTex()};
TEX[B_GRILL]={top:makeGrillTopTex(),side:makeGrillSideTex(),bot:makeGrillTex()};
TEX[B_TENT]={top:makeTentTopTex(),side:makeTentSideTex(),bot:makeTentTopTex()};
TEX[B_BED]={top:makeBedTopTex(),side:makeBedSideTex(),bot:makeBedSideTex()};
TEX[B_STUMP]={top:makeStumpTopTex(),side:makeStumpSideTex(),bot:makeStumpSideTex()};
TEX[B_SAPLING]={top:makeSaplingTex(),side:makeSaplingTex(),bot:makeSaplingTex()};

SurfaceNoise.bakeBlocks(TEX);

function drawIcon(blockId,canvasId){
  var cv=document.getElementById(canvasId);if(!cv)return;
  paintItemToCanvas(cv,blockId,34);
}
// (boucle d'icônes hotbar déplacée à la fin de js/inventory.js :
//  elle appelle paintItemToCanvas, définie là-bas — dans le fichier
//  unique, le hoisting des fonctions la rendait disponible ici)

// ── Scene / Renderer / Camera ──────────────────────────────
