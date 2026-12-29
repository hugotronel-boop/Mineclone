// ═══════════════════════════════════════════════════════
//  MINIMAL THREE.js ENGINE (pure WebGL, no CDN)
// ═══════════════════════════════════════════════════════
var THREE = (function () {
  'use strict';

  function Vector3(x, y, z) { this.x = x || 0; this.y = y || 0; this.z = z || 0; }
  Vector3.prototype = {
    constructor: Vector3,
    set: function (x, y, z) { this.x = x; this.y = y; this.z = z; return this; },
    clone: function () { return new Vector3(this.x, this.y, this.z); },
    copy: function (v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    add: function (v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    sub: function (v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    addScaledVector: function (v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; },
    length: function () { return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z); },
    lengthSq: function () { return this.x * this.x + this.y * this.y + this.z * this.z; },
    normalize: function () { var l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; },
    multiplyScalar: function (s) { this.x *= s; this.y *= s; this.z *= s; return this; },
    distanceTo: function (v) { var dx = this.x - v.x, dy = this.y - v.y, dz = this.z - v.z; return Math.sqrt(dx * dx + dy * dy + dz * dz); },
    applyEuler: function (e) {
      var cx = Math.cos(e.x), sx = Math.sin(e.x), cy = Math.cos(e.y), sy = Math.sin(e.y);
      var x = this.x, y = this.y, z = this.z;
      var x1 = cy * x + sy * z, y1 = y, z1 = -sy * x + cy * z;
      this.x = x1; this.y = cx * y1 - sx * z1; this.z = sx * y1 + cx * z1;
      return this;
    },
    project: function (cam) {
      cam._updateVP();
      var vp = cam._vp, x = this.x, y = this.y, z = this.z;
      var w = vp[12] * x + vp[13] * y + vp[14] * z + vp[15];
      this.x = (vp[0] * x + vp[1] * y + vp[2] * z + vp[3]) / w;
      this.y = (vp[4] * x + vp[5] * y + vp[6] * z + vp[7]) / w;
      this.z = (vp[8] * x + vp[9] * y + vp[10] * z + vp[11]) / w;
      return this;
    }
  };

  function Euler(x, y, z, o) { this.x = x || 0; this.y = y || 0; this.z = z || 0; this.order = o || 'YXZ'; }

  function Color(h) {
    if (typeof h === 'number') { this.r = ((h >> 16) & 255) / 255; this.g = ((h >> 8) & 255) / 255; this.b = (h & 255) / 255; }
    else { this.r = this.g = this.b = 1; }
  }
  Color.prototype.set = function (h) { if (typeof h === 'number') { this.r = ((h >> 16) & 255) / 255; this.g = ((h >> 8) & 255) / 255; this.b = (h & 255) / 255; } return this; };
  Color.prototype.getHex = function () { return (Math.round(this.r * 255) << 16) | (Math.round(this.g * 255) << 8) | Math.round(this.b * 255); };

  function Mat4() { this.e = new Float32Array(16); this.identity(); }
  Mat4.prototype = {
    identity: function () { var e = this.e; for (var i = 0; i < 16; i++) e[i] = i % 5 === 0 ? 1 : 0; return this; },
    multiply: function (a, b) {
      var ae = a.e, be = b.e, te = this.e;
      var a00=ae[0],a01=ae[1],a02=ae[2],a03=ae[3],a10=ae[4],a11=ae[5],a12=ae[6],a13=ae[7];
      var a20=ae[8],a21=ae[9],a22=ae[10],a23=ae[11],a30=ae[12],a31=ae[13],a32=ae[14],a33=ae[15];
      for (var i = 0; i < 4; i++) {
        var b0=be[i],b1=be[4+i],b2=be[8+i],b3=be[12+i];
        te[i]=a00*b0+a10*b1+a20*b2+a30*b3; te[4+i]=a01*b0+a11*b1+a21*b2+a31*b3;
        te[8+i]=a02*b0+a12*b1+a22*b2+a32*b3; te[12+i]=a03*b0+a13*b1+a23*b2+a33*b3;
      }
      return this;
    }
  };

  function perspective(fovY, aspect, near, far) {
    var m = new Mat4(), f = 1 / Math.tan(fovY * Math.PI / 360), nf = 1 / (near - far), e = m.e;
    e[0]=f/aspect; e[1]=0; e[2]=0; e[3]=0; e[4]=0; e[5]=f; e[6]=0; e[7]=0;
    e[8]=0; e[9]=0; e[10]=(far+near)*nf; e[11]=-1; e[12]=0; e[13]=0; e[14]=2*far*near*nf; e[15]=0;
    return m;
  }

  function lookAt(eye, yaw, pitch) {
    var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    var fx=-sy*cp,fy=sp,fz=-cy*cp,rx=cy,ry=0,rz=-sy,ux=sy*sp,uy=cp,uz=cy*sp;
    var m=new Mat4(),e=m.e;
    e[0]=rx; e[4]=ry; e[8]=rz;  e[12]=-(rx*eye.x+ry*eye.y+rz*eye.z);
    e[1]=ux; e[5]=uy; e[9]=uz;  e[13]=-(ux*eye.x+uy*eye.y+uz*eye.z);
    e[2]=-fx;e[6]=-fy;e[10]=-fz;e[14]=fx*eye.x+fy*eye.y+fz*eye.z;
    e[3]=0;  e[7]=0;  e[11]=0;  e[15]=1;
    return m;
  }

  var NearestFilter=9728,DoubleSide=2,FrontSide=0;

  function WebGLRenderer(opts) {
    this.canvas = opts.canvas;
    this.gl = this.canvas.getContext('webgl',{antialias:false,powerPreference:'high-performance'})||this.canvas.getContext('experimental-webgl');
    var gl = this.gl;
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    this._prog = this._makeProgram(
      'attribute vec3 aPos;attribute vec2 aUV;attribute float aBr;'+
      'uniform mat4 uMVP;uniform float uFogNear;uniform float uFogFar;'+
      'varying vec2 vUV;varying float vFog;varying float vBr;'+
      'void main(){gl_Position=uMVP*vec4(aPos,1.0);float dist=length(gl_Position.xyz);'+
      'vFog=clamp((gl_Position.w-uFogNear)/(uFogFar-uFogNear),0.0,1.0);vUV=aUV;vBr=aBr;}',
      'precision mediump float;'+
      'uniform sampler2D uTex;uniform vec4 uColor;uniform vec3 uFogColor;uniform float uUseColor;uniform float uAmbient;'+
      'varying vec2 vUV;varying float vFog;varying float vBr;'+
      'void main(){float br=min(vBr+uAmbient,1.0);'+
      'vec4 col=mix(texture2D(uTex,vUV)*vec4(br,br,br,1.0),uColor,uUseColor);'+
      'col.rgb=mix(col.rgb,uFogColor,vFog);if(col.a<0.05)discard;gl_FragColor=col;}'
    );
    var p=this._prog;
    this._loc={mvp:gl.getUniformLocation(p,'uMVP'),fogNear:gl.getUniformLocation(p,'uFogNear'),
      fogFar:gl.getUniformLocation(p,'uFogFar'),fogColor:gl.getUniformLocation(p,'uFogColor'),
      tex:gl.getUniformLocation(p,'uTex'),color:gl.getUniformLocation(p,'uColor'),
      useColor:gl.getUniformLocation(p,'uUseColor'),ambient:gl.getUniformLocation(p,'uAmbient'),
      pos:gl.getAttribLocation(p,'aPos'),uv:gl.getAttribLocation(p,'aUV'),br:gl.getAttribLocation(p,'aBr')};
    this._fogNear=0;this._fogFar=100;this._fogColor=[0.53,0.81,0.92];this._skyColor=new Color(0x87CEEB);
  }
  WebGLRenderer.prototype = {
    setPixelRatio:function(r){this._dpr=r;},
    setSize:function(w,h){var r=this._dpr||1;this.canvas.width=w*r;this.canvas.height=h*r;this.gl.viewport(0,0,this.canvas.width,this.canvas.height);},
    _makeProgram:function(vs,fs){
      var gl=this.gl;
      function compile(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s;}
      var p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,vs));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);gl.useProgram(p);return p;
    },
    render:function(scene,cam){
      var gl=this.gl,loc=this._loc,sc=this._skyColor;
      gl.clearColor(sc.r,sc.g,sc.b,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this._prog);
      gl.uniform1f(loc.fogNear,this._fogNear);gl.uniform1f(loc.fogFar,this._fogFar);
      gl.uniform3f(loc.fogColor,this._fogColor[0],this._fogColor[1],this._fogColor[2]);
      gl.uniform1f(loc.ambient,this._ambient||0);cam._updateVP();scene._drawAll(gl,cam,loc);
    }
  };

  function PerspectiveCamera(fov,aspect,near,far){
    this.position=new Vector3();this.fov=fov;this.aspect=aspect;this.near=near;this.far=far;
    this._proj=perspective(fov,aspect,near,far);this._view=new Mat4();this._vp=new Float32Array(16);this._dirty=true;this.rotation={};
  }
  PerspectiveCamera.prototype={
    updateProjectionMatrix:function(){this._proj=perspective(this.fov,this.aspect,this.near,this.far);this._dirty=true;},
    _updateVP:function(){
      if(!this._dirty)return;
      var p=this._proj.e,v=this._view.e,vp=this._vp;
      for(var r=0;r<4;r++)for(var c=0;c<4;c++){var s=0;for(var k=0;k<4;k++)s+=p[r+k*4]*v[k+c*4];vp[r+c*4]=s;}
      this._dirty=false;
    },
    setView:function(eye,yaw,pitch){this._view=lookAt(eye,yaw,pitch);this._dirty=true;}
  };

  function Scene(){this._objects=[];this.background=new Color(0x87CEEB);this.fog={near:0,far:100};}
  Scene.prototype={
    add:function(o){this._objects.push(o);},
    remove:function(o){var i=this._objects.indexOf(o);if(i>=0)this._objects.splice(i,1);},
    _drawAll:function(gl,cam,loc){for(var i=0;i<this._objects.length;i++)this._objects[i]._draw(gl,cam,loc);}
  };

  function CanvasTexture(cv){this._cv=cv;this._glTex=null;}
  CanvasTexture.prototype._upload=function(gl){
    if(this._glTex&&!this._dirty)return;
    if(!this._glTex)this._glTex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,this._glTex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,this._cv);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
    this._dirty=false;
  };

  function MeshBasicMaterial(opts){
    opts=opts||{};this.map=opts.map||null;
    this.color=opts.color!==undefined?new Color(opts.color):new Color(0xffffff);
    this.transparent=opts.transparent||false;this.opacity=opts.opacity!==undefined?opts.opacity:1;
    this.side=opts.side||FrontSide;this.depthTest=opts.depthTest!==undefined?opts.depthTest:true;
    this._useColor=(this.map?0:1);this._glVA=null;
  }

  function Float32BufferAttribute(arr,size){this.array=new Float32Array(arr);this.itemSize=size;}

  function BufferGeometry(){this.attributes={};this.index=null;this._glBuf={};}
  BufferGeometry.prototype={setAttribute:function(name,attr){this.attributes[name]=attr;return this;},setIndex:function(idx){this.index=idx;return this;},dispose:function(){}};

  function Mesh(geo,mat){
    this.geometry=geo;this.material=mat;this.position=new Vector3();this.rotation={x:0,y:0,z:0};
    this.visible=true;this.userData={};this._glBufs=null;this._dirty=true;this.children=[];this.isMesh=true;
  }
  Mesh.prototype={
    add:function(c){this.children.push(c);},
    traverse:function(fn){fn(this);for(var i=0;i<this.children.length;i++)this.children[i].traverse(fn);},
    _buildBuffers:function(gl){
      var geo=this.geometry,bufs={};
      var posArr=geo.attributes.position?geo.attributes.position.array:new Float32Array(0);
      var uvArr=geo.attributes.uv?geo.attributes.uv.array:new Float32Array(posArr.length/3*2);
      var brArr=geo.attributes.brightness?geo.attributes.brightness.array:new Float32Array(posArr.length/3);
      if(!brArr.length){brArr=new Float32Array(posArr.length/3);for(var i=0;i<brArr.length;i++)brArr[i]=1;}
      var n=posArr.length/3,interleaved=new Float32Array(n*6);
      for(var i=0;i<n;i++){
        interleaved[i*6]=posArr[i*3];interleaved[i*6+1]=posArr[i*3+1];interleaved[i*6+2]=posArr[i*3+2];
        interleaved[i*6+3]=uvArr[i*2];interleaved[i*6+4]=uvArr[i*2+1];interleaved[i*6+5]=brArr[i];
      }
      bufs.vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bufs.vbo);gl.bufferData(gl.ARRAY_BUFFER,interleaved,gl.STATIC_DRAW);bufs.count=n;
      if(geo.index){bufs.ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bufs.ibo);var idx=geo.index instanceof Array?new Uint16Array(geo.index):geo.index;gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);bufs.icount=idx.length;}
      this._glBufs=bufs;this._dirty=false;
    },
    _drawSelf:function(gl,cam,loc,parentMVP){
      if(!this.visible)return;var mat=this.material;if(!mat)return;
      if(this._dirty||!this._glBufs)this._buildBuffers(gl);
      var bufs=this._glBufs;if(!bufs||!bufs.count)return;
      var mx=this.position.x,my=this.position.y,mz=this.position.z;
      var ry=this.rotation.y||0,rx=this.rotation.x||0,rz=this.rotation.z||0;
      var cy=Math.cos(ry),sy=Math.sin(ry),cx2=Math.cos(rx),sx2=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);
      var m=new Float32Array(16);
      m[0]=cy*cz+sy*sx2*sz;m[1]=cy*sz-sy*sx2*cz;m[2]=sy*cx2;m[3]=0;
      m[4]=-cx2*sz;m[5]=cx2*cz;m[6]=sx2;m[7]=0;
      m[8]=-sy*cz+cy*sx2*sz;m[9]=-sy*sz-cy*sx2*cz;m[10]=cy*cx2;m[11]=0;
      m[12]=mx;m[13]=my;m[14]=mz;m[15]=1;
      var vp=parentMVP||cam._vp,mvp=new Float32Array(16);
      for(var r=0;r<4;r++)for(var c=0;c<4;c++){var s=0;for(var k=0;k<4;k++)s+=vp[r+k*4]*m[k+c*4];mvp[r+c*4]=s;}
      gl.uniformMatrix4fv(loc.mvp,false,mvp);
      if(mat.map){mat.map._upload(gl);gl.bindTexture(gl.TEXTURE_2D,mat.map._glTex);gl.uniform1f(loc.useColor,0);}
      else{gl.uniform1f(loc.useColor,1);gl.uniform4f(loc.color,mat.color.r,mat.color.g,mat.color.b,mat.opacity);}
      if(mat.transparent){gl.enable(gl.BLEND);gl.depthMask(false);}else{gl.disable(gl.BLEND);gl.depthMask(true);}
      if(mat.depthTest===false)gl.disable(gl.DEPTH_TEST);
      gl.bindBuffer(gl.ARRAY_BUFFER,bufs.vbo);var stride=24;
      gl.enableVertexAttribArray(loc.pos);gl.vertexAttribPointer(loc.pos,3,gl.FLOAT,false,stride,0);
      gl.enableVertexAttribArray(loc.uv);gl.vertexAttribPointer(loc.uv,2,gl.FLOAT,false,stride,12);
      gl.enableVertexAttribArray(loc.br);gl.vertexAttribPointer(loc.br,1,gl.FLOAT,false,stride,20);
      if(bufs.ibo){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bufs.ibo);gl.drawElements(gl.TRIANGLES,bufs.icount,gl.UNSIGNED_SHORT,0);}
      else{gl.drawArrays(gl.TRIANGLES,0,bufs.count);}
      gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);return mvp;
    },
    _draw:function(gl,cam,loc){
      cam._updateVP();var mvp=this._drawSelf(gl,cam,loc,null);
      for(var i=0;i<this.children.length;i++){if(this.children[i]._drawSelf)this.children[i]._drawSelf(gl,cam,loc,mvp);}
    }
  };

  function Group(){this.position=new Vector3();this.rotation={x:0,y:0,z:0};this.children=[];this.visible=true;this.userData={};this.isMesh=false;}
  Group.prototype={
    add:function(c){this.children.push(c);if(c.parent!==undefined)c.parent=this;return this;},
    remove:function(c){var i=this.children.indexOf(c);if(i>=0)this.children.splice(i,1);},
    traverse:function(fn){fn(this);for(var i=0;i<this.children.length;i++)this.children[i].traverse(fn);},
    _draw:function(gl,cam,loc){
      if(!this.visible)return;cam._updateVP();var vp=cam._vp;
      var gm=this.matrix;
      if(!gm){
        var mx=this.position.x,my=this.position.y,mz=this.position.z;
        var ry=this.rotation.y||0,rx=this.rotation.x||0,rz=this.rotation.z||0;
        var cy=Math.cos(ry),sy=Math.sin(ry),cx2=Math.cos(rx),sx2=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);
        gm=new Float32Array(16);
        gm[0]=cy*cz+sy*sx2*sz;gm[1]=cy*sz-sy*sx2*cz;gm[2]=sy*cx2;gm[3]=0;
        gm[4]=-cx2*sz;gm[5]=cx2*cz;gm[6]=sx2;gm[7]=0;
        gm[8]=-sy*cz+cy*sx2*sz;gm[9]=-sy*sz-cy*sx2*cz;gm[10]=cy*cx2;gm[11]=0;
        gm[12]=mx;gm[13]=my;gm[14]=mz;gm[15]=1;
      }
      var gvp=new Float32Array(16);
      for(var r=0;r<4;r++)for(var c=0;c<4;c++){var s=0;for(var k=0;k<4;k++)s+=vp[r+k*4]*gm[k+c*4];gvp[r+c*4]=s;}
      for(var i=0;i<this.children.length;i++){var ch=this.children[i];if(ch.visible===false)continue;if(ch._drawSelf)ch._drawSelf(gl,cam,loc,gvp);else if(ch._draw)ch._draw(gl,cam,loc);}
    }
  };

  function BoxGeometry(w,h,d){
    var geo=new BufferGeometry();w=w/2;h=h/2;d=d/2;var pos=[],uv=[],br=[];
    function face(v0,v1,v2,v3,brightness){
      pos.push(v0[0],v0[1],v0[2],v1[0],v1[1],v1[2],v2[0],v2[1],v2[2],v0[0],v0[1],v0[2],v2[0],v2[1],v2[2],v3[0],v3[1],v3[2]);
      uv.push(0,1,1,1,1,0,0,1,1,0,0,0);for(var i=0;i<6;i++)br.push(brightness);
    }
    face([-w,h,d],[w,h,d],[w,h,-d],[-w,h,-d],1.0);face([-w,-h,-d],[w,-h,-d],[w,-h,d],[-w,-h,d],0.45);
    face([w,-h,-d],[w,h,-d],[w,h,d],[w,-h,d],0.72);face([-w,-h,d],[-w,h,d],[-w,h,-d],[-w,-h,-d],0.72);
    face([-w,-h,-d],[-w,h,-d],[w,h,-d],[w,-h,-d],0.72);face([w,-h,d],[w,h,d],[-w,h,d],[-w,-h,d],0.72);
    geo.setAttribute('position',new Float32BufferAttribute(pos,3));geo.setAttribute('uv',new Float32BufferAttribute(uv,2));geo.setAttribute('brightness',new Float32BufferAttribute(br,1));return geo;
  }

  function PlaneGeometry(w,h){
    var geo=new BufferGeometry();w=w/2;h=h/2;
    var pos=[-w,-h,0,w,-h,0,w,h,0,-w,-h,0,w,h,0,-w,h,0],uv=[0,1,1,1,1,0,0,1,1,0,0,0],br=[1,1,1,1,1,1];
    geo.setAttribute('position',new Float32BufferAttribute(pos,3));geo.setAttribute('uv',new Float32BufferAttribute(uv,2));geo.setAttribute('brightness',new Float32BufferAttribute(br,1));return geo;
  }

  function Raycaster(origin,dir,near,far){this.origin=origin;this.direction=dir;this.near=near||0;this.far=far||100;}
  Raycaster.prototype.intersectObjects=function(objs){
    var hits=[];
    for(var i=0;i<objs.length;i++){
      var obj=objs[i];if(!obj.geometry)continue;
      var pos=obj._worldPos||obj.position,dx=pos.x-this.origin.x,dy=pos.y-this.origin.y,dz=pos.z-this.origin.z;
      var tca=dx*this.direction.x+dy*this.direction.y+dz*this.direction.z;if(tca<0)continue;
      var d2=(dx*dx+dy*dy+dz*dz)-tca*tca;if(d2>2.0)continue;hits.push({distance:tca,object:obj});
    }
    hits.sort(function(a,b){return a.distance-b.distance;});return hits;
  };

  function AmbientLight(){}AmbientLight.prototype._draw=function(){};
  function DirectionalLight(){this.position=new Vector3();}DirectionalLight.prototype._draw=function(){};
  function Fog(col,near,far){this.color=new Color(col);this.near=near;this.far=far;}

  return {Vector3:Vector3,Euler:Euler,Color:Color,Scene:Scene,WebGLRenderer:WebGLRenderer,PerspectiveCamera:PerspectiveCamera,
    Mesh:Mesh,Group:Group,BufferGeometry:BufferGeometry,Float32BufferAttribute:Float32BufferAttribute,
    MeshBasicMaterial:MeshBasicMaterial,CanvasTexture:CanvasTexture,BoxGeometry:BoxGeometry,PlaneGeometry:PlaneGeometry,
    Raycaster:Raycaster,AmbientLight:AmbientLight,DirectionalLight:DirectionalLight,Fog:Fog,
    NearestFilter:NearestFilter,DoubleSide:DoubleSide,FrontSide:FrontSide};
})();

