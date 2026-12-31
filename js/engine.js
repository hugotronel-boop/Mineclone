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

  // On transmet les deux axes de la texture, sans extension WebGL ni dérivées.
  // La profondeur est encodée sur deux canaux RGBA8 pour WebGL 1.
  // Les trous du feuillage sont découpés comme dans le rendu principal.
  const casterVS=`
    attribute vec3 aPos;
    attribute vec2 aUV;
    uniform mat4 uLightVP, uModel;
    varying mediump vec2 vUV;
    varying highp float vDepth;
    void main(){
      gl_Position=uLightVP*(uModel*vec4(aPos,1.));
      // gl_FragCoord.z peut être arrondi en mediump sur mobile.
      vDepth=gl_Position.z*.5+.5;
      vUV=aUV;
    }`;
  const casterFS=`
    precision highp float;
    uniform sampler2D uTex;
    varying mediump vec2 vUV;
    varying highp float vDepth;
    void main(){
      if(texture2D(uTex,vUV).a<.05)discard;
      float z=vDepth*255.;
      gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);
    }`;

  function makeSunMap(renderer,mobile){
    const gl=renderer.gl,size=mobile?512:1024;
    if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<size||gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)<size)return null;
    const frame=gl.createFramebuffer(),depth=gl.createRenderbuffer(),tex=gl.createTexture();
    if(frame&&depth&&tex){
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
      const ready=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.bindRenderbuffer(gl.RENDERBUFFER,null);
      gl.bindTexture(gl.TEXTURE_2D,null);
      const program=ready&&renderer._makeProgram(casterVS,casterFS);
      if(program){
        gl.uniform1i(gl.getUniformLocation(program,'uTex'),0);
        const loc={casting:true,model:gl.getUniformLocation(program,'uModel'),
          vp:gl.getUniformLocation(program,'uLightVP'),pos:gl.getAttribLocation(program,'aPos'),
          uv:gl.getAttribLocation(program,'aUV')};
        return {frame,depth,tex,program,loc,size,radius:mobile?15:27,interval:mobile?48:31,
          vp:new Float32Array(16),last:-Infinity};
      }
    }
    gl.deleteFramebuffer(frame);gl.deleteRenderbuffer(depth);gl.deleteTexture(tex);
    return null;
  }

  // Projection orthographique centrée sur la caméra. Stabiliser les deux axes
  // au pas d'un texel évite que l'ombre glisse quand le joueur marche.
  const sunDepthRatio=2.5;
  function sunProjection(map,eye,sun){
    const m=map.vp,r=map.radius,d=r*sunDepthRatio;
    const len=Math.hypot(sun.x,sun.z);
    const ax=len?sun.z/len:1,az=len?-sun.x/len:0;
    m[0]=ax/r;m[4]=0;m[8]=az/r;
    m[1]=sun.y*az/r;m[5]=(sun.z*ax-sun.x*az)/r;m[9]=-sun.y*ax/r;
    m[2]=-sun.x/d;m[6]=-sun.y/d;m[10]=-sun.z/d;
    const step=2/map.size;
    for(let i=0;i<3;i++){
      const offset=-(m[i]*eye.x+m[i+4]*eye.y+m[i+8]*eye.z);
      m[i+12]=i===2?offset:Math.round(offset/step)*step;
    }
    m[15]=1;
  }

  // Écarter les régions et les créatures en dehors du volume éclairé.
  function inSunMap(obj,m){
    const data=obj.userData;
    if(!data)return false;
    const size=data.chunkSize;
    if(!size&&!data.hbMesh)return true;
    const half=size?size*.5:3;
    const x=size?data.cx*size+half:obj.position.x;
    const z=size?data.cz*size+half:obj.position.z;
    const y=size?data.maxY*.5:obj.position.y;
    const h=size?y+2:3;
    for(let i=0;i<3;i++){
      const center=m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12];
      const extent=(Math.abs(m[i])+Math.abs(m[i+8]))*half+Math.abs(m[i+4])*h;
      if(Math.abs(center)>1+extent)return false;
    }
    return true;
  }

  function renderSunMap(renderer,scene,cam,now){
    const gl=renderer.gl,map=renderer.sunMap,loc=map.loc;
    if(renderer.sunStrength<=.01||renderer.sunDirection.y<=0){
      map.last=-Infinity;return false;
    }
    if(now-map.last<map.interval)return true;
    map.last=now;
    sunProjection(map,cam.position,renderer.sunDirection);
    gl.bindFramebuffer(gl.FRAMEBUFFER,map.frame);
    gl.viewport(0,0,map.size,map.size);
    const main=renderer._loc;
    gl.disableVertexAttribArray(main.br);gl.disableVertexAttribArray(main.ao);
    gl.disableVertexAttribArray(main.t);gl.disableVertexAttribArray(main.b);
    gl.useProgram(map.program);
    gl.disable(gl.BLEND);gl.disable(gl.DITHER);gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);gl.clearColor(1,1,1,1);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(loc.vp,false,map.vp);
    gl.enableVertexAttribArray(loc.pos);gl.enableVertexAttribArray(loc.uv);
    loc.lastMap=null;
    for(const obj of scene._objects){
      if(obj.visible&&inSunMap(obj,map.vp))obj._draw(gl,cam,loc);
    }
    gl.disableVertexAttribArray(loc.pos);gl.disableVertexAttribArray(loc.uv);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(0,0,renderer.canvas.width,renderer.canvas.height);
    gl.enable(gl.DITHER);gl.enable(gl.BLEND);
    return true;
  }

  const surfaceVS=`
    attribute vec3 aPos;
    attribute vec2 aUV;
    attribute float aBr, aAO;
    uniform mat4 uVP, uModel;
    #ifdef SUN_MAP
    uniform highp mat4 uLightVP;
    varying highp vec3 vShadow;
    #endif
    uniform float uFogNear, uFogFar;
    varying mediump vec2 vUV;
    varying mediump float vFog, vBr, vAO;
    #ifdef RELIEF
    attribute vec3 aT, aB;
    uniform vec3 uCamera;
    varying mediump vec3 vEye, vT, vB;
    #endif
    void main(){
      vec4 world=uModel*vec4(aPos,1.);
      gl_Position=uVP*world;
      #ifdef SUN_MAP
      vShadow=(uLightVP*world).xyz*.5+.5;
      #endif
      vFog=clamp((gl_Position.w-uFogNear)/(uFogFar-uFogNear),0.,1.);
      vUV=aUV;
      vBr=aBr;
      vAO=aAO;
      #ifdef RELIEF
      vEye=uCamera-world.xyz;
      vT=mat3(uModel)*aT;
      vB=mat3(uModel)*aB;
      #endif
    }`;
  const surfaceFS=`
    precision mediump float;
    uniform sampler2D uTex;
    uniform vec4 uColor;
    uniform vec3 uFogColor;
    uniform float uUseColor, uAmbient;
    varying vec2 vUV;
    varying float vFog, vBr, vAO;
    #ifdef RELIEF
    uniform sampler2D uNormalMap;
    uniform float uMapped, uRange;
    uniform vec4 uSun, uLamp;
    varying vec3 vEye, vT, vB;

    #ifdef SUN_MAP
    varying highp vec3 vShadow;
    uniform highp mat4 uLightVP;
    uniform highp sampler2D uDepth;
    uniform highp vec3 uMapInfo; // résolution, rayon, activation

    // PCF à neuf comparaisons. Une pondération quadratique continue adoucit
    // le bord des silhouettes, même quand le soleil se déplace lentement.
    highp vec3 weights(highp float f){
      return vec3(.5*(.5-f)*(.5-f),.75-f*f,.5*(.5+f)*(.5+f));
    }
    float shadowAt(vec3 normal,float dist,float incidence){
      highp float size=uMapInfo.x;
      float fade=1.-smoothstep(.68*uMapInfo.y,.96*uMapInfo.y,dist);
      if(uMapInfo.z<.5||fade<=0.||incidence<=.0||vShadow.z<=0.||vShadow.z>=1.)return 0.;
      highp vec2 pos=vShadow.xy*size;
      highp vec2 center=floor(pos)+.5;
      highp vec2 f=pos-center;
      highp vec3 wx=weights(f.x),wy=weights(f.y);
      // Corriger la profondeur de chaque texel selon la pente du plan récepteur.
      // Utiliser la normale géométrique plutôt que le grain du normal mapping.
      highp vec3 plane=mat3(uLightVP)*normal;
      highp vec2 slope=-plane.xy/(${sunDepthRatio*sunDepthRatio}*min(plane.z,-.0001));
      highp float bias=.0028/uMapInfo.y;
      highp float occ=0.;
      for(int j=0;j<3;j++)for(int i=0;i<3;i++){
        highp vec2 delta=vec2(float(i)-1.,float(j)-1.);
        highp vec2 rg=texture2D(uDepth,(center+delta)/size).rg;
        highp float z=rg.r+rg.g/255.;
        highp float receiver=vShadow.z+dot(delta-f,slope)/size;
        occ+=wx[i]*wy[j]*step(z+bias,receiver);
      }
      return occ*fade*smoothstep(.0,.22,incidence);
    }
    #endif

    vec3 illuminate(vec3 color, float br){
      vec3 base=normalize(cross(vT,vB));
      // Des faces ont des UV inversés, et les feuilles sont recto verso.
      if(dot(base,vEye)<0.)base=-base;
      float dist=length(vEye);
      float fade=1.-smoothstep(.48*uRange,uRange,dist);
      vec3 N=base;
      float gloss=0.;
      if(fade>0.){
        vec4 packedN=texture2D(uNormalMap,vUV);
        vec3 slope=(packedN.xyz*255.-128.)/127.;
        N=normalize(base*mix(1.,slope.z,fade)+fade*(vT*slope.x+vB*slope.y));
        gloss=packedN.a*fade;
      }
      float direct=max(0.,dot(N,uSun.xyz));
      float faceLight=max(0.,dot(base,uSun.xyz));
      // Conserver l'ombrage des faces et les contrastes du cycle jour/nuit.
      float sun=br*(1.+uSun.w*(.22*(faceLight-.55)+.84*(direct-faceLight)));
      float shade=0.;
      #ifdef SUN_MAP
      shade=shadowAt(base,dist,faceLight);
      #endif
      // Garder une lumière diffuse dans les ombres et éclairer ensuite à la torche.
      vec3 result=color*max(0.,sun)*(1.-vec3(.48,.44,.38)*shade*uSun.w);
      vec3 view=vEye/max(.001,dist);
      if(gloss>0. && direct>0.){
        float s=max(0.,dot(reflect(-uSun.xyz,N),view));
        result+=vec3(.85,.93,1.)*gloss*uSun.w*(1.-shade)*pow(s,20.)*direct;
      }
      if(uLamp.w>0. && dist<18.){
        vec3 toLamp=uLamp.xyz+vEye;
        float d2=dot(toLamp,toLamp);
        float falloff=max(0.,1.-d2/64.);
        vec3 L=toLamp*inversesqrt(max(d2,.001));
        float diffuse=max(0.,dot(N,L));
        float shine=0.;
        if(gloss>0. && diffuse>0.)
          shine=gloss*pow(max(0.,dot(reflect(-L,N),view)),14.);
        result+=vec3(1.,.75,.48)*uLamp.w*falloff*falloff/(1.+.085*d2)
                *(color*(.14+.92*diffuse)+shine);
      }
      return result;
    }
    #endif
    void main(){
      vec4 col=uColor;
      if(uUseColor>1.5){
        // Coordonnées locales par face pour préserver la précision sur mobile.
        float tile=floor(vAO*255.+.5);
        vec2 origin=vec2(mod(tile,8.),floor(tile*.125));
        vec2 texel=clamp(fract(vUV),vec2(.016),vec2(.984));
        vec3 color=texture2D(uTex,(origin+texel)*.125).rgb;
        col=vec4(color*clamp(vBr+uAmbient,0.,1.),1.);
      }else if(uUseColor<.5){
        col=texture2D(uTex,vUV);
        // L'occlusion atténue la lumière ambiante, avant les reflets et la torche.
        float br=clamp(vBr+uAmbient,0.,1.)*(1.-vAO);
        #ifdef RELIEF
        if(uMapped>.5 && vBr<1.8)col.rgb=illuminate(col.rgb,br);
        else
        #endif
        col.rgb*=br;
      }
      if(col.a<.05)discard;
      col.rgb=mix(col.rgb,uFogColor,vFog);
      gl_FragColor=col;
    }`;

  function WebGLRenderer(opts) {
    this.canvas=opts.canvas;
    const gl=this.gl=this.canvas.getContext('webgl',{antialias:false,powerPreference:'high-performance'})||this.canvas.getContext('experimental-webgl');
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    const flag='#define RELIEF\n';
    const flags=flag+'#define SUN_MAP\n';
    this._prog=this._makeProgram(flags+surfaceVS,flags+surfaceFS);
    this.sunMap=this._prog&&makeSunMap(this,opts.mobile);
    if(!this.sunMap){
      if(this._prog)gl.deleteProgram(this._prog);
      this._prog=this._makeProgram(flag+surfaceVS,flag+surfaceFS);
    }
    if(this._prog)gl.useProgram(this._prog);
    this.normalMapping=!!this._prog;
    if(!this._prog)this._prog=this._makeProgram(surfaceVS,surfaceFS);
    if(!this._prog)throw new Error('Échec de compilation du moteur WebGL');
    const p=this._prog,uniform=name=>gl.getUniformLocation(p,name),attribute=name=>gl.getAttribLocation(p,name);
    const loc=this._loc={
      vp:uniform('uVP'),model:uniform('uModel'),fogNear:uniform('uFogNear'),fogFar:uniform('uFogFar'),
      fogColor:uniform('uFogColor'),color:uniform('uColor'),useColor:uniform('uUseColor'),ambient:uniform('uAmbient'),
      pos:attribute('aPos'),uv:attribute('aUV'),br:attribute('aBr'),ao:attribute('aAO'),t:attribute('aT'),b:attribute('aB'),
      sun:uniform('uSun'),lamp:uniform('uLamp'),camera:uniform('uCamera'),range:uniform('uRange'),mapped:uniform('uMapped')
    };
    if(this.sunMap){
      loc.lightVP=uniform('uLightVP');loc.mapInfo=uniform('uMapInfo');
      gl.uniform1i(uniform('uDepth'),2);
      gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.sunMap.tex);
    }
    this.sunDirection=new Vector3(.65,.68,-.35).normalize();
    this.sunStrength=1;
    this.lamp=new Vector3();
    this.lampStrength=0;
    this.normalRange=32;
    gl.uniform1i(uniform('uTex'),0);
    // Chaque sampler doit être complet, même avant le premier objet texturé.
    const white=gl.createTexture();
    for(let i=0;i<=(this.normalMapping?1:0);i++){
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,white);
    }
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.activeTexture(gl.TEXTURE0);
    if(this.normalMapping)gl.uniform1i(uniform('uNormalMap'),1);
    this._fogNear=0;this._fogFar=100;this._fogColor=[.53,.81,.92];this._skyColor=new Color(0x87CEEB);
  }
  WebGLRenderer.prototype={
    setPixelRatio:function(r){this._dpr=r;},
    setSize:function(w,h){var r=this._dpr||1;this.canvas.width=w*r;this.canvas.height=h*r;this.gl.viewport(0,0,this.canvas.width,this.canvas.height);},
    _makeProgram:function(vs,fs){
      const gl=this.gl,p=gl.createProgram();
      for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
        const shader=gl.createShader(type);
        gl.shaderSource(shader,src);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
          console.warn(gl.getShaderInfoLog(shader));
          gl.deleteShader(shader);gl.deleteProgram(p);return null;
        }
        gl.attachShader(p,shader);gl.deleteShader(shader);
      }
      gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS)){
        console.warn(gl.getProgramInfoLog(p));gl.deleteProgram(p);return null;
      }
      gl.useProgram(p);return p;
    },
    render:function(scene,cam,now){
      const gl=this.gl,loc=this._loc,sc=this._skyColor;
      const map=this.sunMap;
      const active=map&&renderSunMap(this,scene,cam,now===undefined?Date.now():now);
      gl.depthMask(true);gl.clearColor(sc.r,sc.g,sc.b,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this._prog);
      if(map){
        gl.uniformMatrix4fv(loc.lightVP,false,map.vp);
        gl.uniform3f(loc.mapInfo,map.size,map.radius,active?1:0);
      }
      gl.uniform1f(loc.fogNear,this._fogNear);gl.uniform1f(loc.fogFar,this._fogFar);
      gl.uniform3f(loc.fogColor,this._fogColor[0],this._fogColor[1],this._fogColor[2]);
      gl.uniform1f(loc.ambient,this._ambient||0);
      cam._updateVP();gl.uniformMatrix4fv(loc.vp,false,cam._vp);
      loc.relief=this.normalMapping;
      loc.boundNormals=null;
      if(loc.relief){
        const eye=cam.position,sun=this.sunDirection,lamp=this.lamp;
        gl.uniform3f(loc.camera,eye.x,eye.y,eye.z);
        gl.uniform4f(loc.sun,sun.x,sun.y,sun.z,this.sunStrength);
        gl.uniform4f(loc.lamp,lamp.x-eye.x,lamp.y-eye.y,lamp.z-eye.z,this.lampStrength);
        gl.uniform1f(loc.range,this.normalRange);
      }
      scene._drawAll(gl,cam,loc);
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
    // Deux passes : opaques d'abord, transparents ensuite. L'eau ne
    // écrit pas de profondeur ; dessinée avant le terrain d'un chunk
    // chargé après elle, elle se faisait écraser par plaques entières
    // (trous rectangulaires dans les étangs, alignés sur les chunks).
    _drawAll:function(gl,cam,loc){
      for(var pass=0;pass<2;pass++){
        loc.pass=pass;
        for(var i=0;i<this._objects.length;i++)this._objects[i]._draw(gl,cam,loc);
      }
      delete loc.pass;
    }
  };

  // Profondeur du grain et intensité des reflets, par matériau.
  const reliefProfiles={
    stone:[2.15,.06],soil:[1.65,0],sand:[1.1,.01],snow:[1.2,.09],
    bark:[2.5,.025],plank:[1.85,.04],metal:[1.65,.43],grass:[1.4,0],
    leaf:[1.18,.05],cloth:[1.45,0],skin:[.69,.035],item:[.83,.04],
    creature:[2.1,0],water:[.93,.84]
  };
  // Différences centrées dans l'espace UV. Ne jamais emprunter un pixel
  // à la tuile voisine du bestiaire ou au vide autour d'une feuille.
  function makeNormals(map){
    const w=map._cv.width,h=map._cv.height,kind=map.surface;
    const profile=reliefProfiles[kind],atlas=kind==='creature';
    const pixels=map._surfacePixels||map._cv.getContext('2d').getImageData(0,0,w,h).data;
    const heights=map.heights||new Float32Array(w*h);
    if(!map.heights){
      for(let i=0;i<heights.length;i++){
        const j=i*4;
        heights[i]=(.25*pixels[j]+.625*pixels[j+1]+.125*pixels[j+2])/255;
      }
    }
    const out=map._normalBytes||new Uint8Array(w*h*4);
    const sx=atlas?16:w,sy=atlas?16:h;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=y*w+x,j=i*4;
      if(pixels[j+3]<12){out[j]=out[j+1]=128;out[j+2]=255;out[j+3]=0;continue;}
      let a=x%sx===0?i+sx-1:i-1,b=x%sx===sx-1?i-sx+1:i+1;
      let c=y%sy===0?i+w*(sy-1):i-w,d=y%sy===sy-1?i-w*(sy-1):i+w;
      if(pixels[a*4+3]<12)a=i;if(pixels[b*4+3]<12)b=i;
      if(pixels[c*4+3]<12)c=i;if(pixels[d*4+3]<12)d=i;
      const dx=(heights[a]-heights[b])*profile[0],dy=(heights[c]-heights[d])*profile[0];
      const f=127/Math.sqrt(1+dx*dx+dy*dy);
      out[j]=Math.round(128+dx*f);out[j+1]=Math.round(128+dy*f);
      out[j+2]=Math.round(128+f);out[j+3]=Math.round(profile[1]*255);
    }
    return out;
  }

  function CanvasTexture(cv,surface,pixels){
    this._cv=cv;this._glTex=null;
    this.surface=surface||null;
    this._surfacePixels=pixels||null;
    this._normalTex=null;
  }
  CanvasTexture.prototype.bindNormal=function(gl){
    gl.activeTexture(gl.TEXTURE1);
    const fresh=!this._normalTex;
    if(fresh)this._normalTex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,this._normalTex);
    if(fresh||this._normalDirty){
      const bytes=makeNormals(this),w=this._cv.width,h=this._cv.height;
      if(fresh){
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      }else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
      if(this.heights)this._normalBytes=bytes;
      else this._surfacePixels=null;
      this._normalDirty=false;
    }
    gl.activeTexture(gl.TEXTURE0);
  };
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

  // Les sommets sont propres à chaque face. Deux vecteurs unitaires signés
  // occupent six octets, plus un pour l'occlusion et un pour l'alignement.
  function packAxes(data,pos,uv,indices){
    const count=indices?indices.length:pos.length/3;
    for(let i=0;i<count;i+=3){
      const a=indices?indices[i]:i,b=indices?indices[i+1]:i+1,c=indices?indices[i+2]:i+2;
      const du=uv[2*b]-uv[2*a],dv=uv[2*b+1]-uv[2*a+1];
      const eu=uv[2*c]-uv[2*a],ev=uv[2*c+1]-uv[2*a+1];
      const sign=du*ev-dv*eu<0?-1:1;
      const x=pos[3*b]-pos[3*a],y=pos[3*b+1]-pos[3*a+1],z=pos[3*b+2]-pos[3*a+2];
      const X=pos[3*c]-pos[3*a],Y=pos[3*c+1]-pos[3*a+1],Z=pos[3*c+2]-pos[3*a+2];
      let tx=x*ev-X*dv,ty=y*ev-Y*dv,tz=z*ev-Z*dv;
      let bx=X*du-x*eu,by=Y*du-y*eu,bz=Z*du-z*eu;
      let tl=Math.sqrt(tx*tx+ty*ty+tz*tz),bl=Math.sqrt(bx*bx+by*by+bz*bz);
      if(!tl||!bl){tx=by=tl=bl=1;ty=tz=bx=bz=0;}
      for(let k=0;k<3;k++){
        const o=(k===0?a:k===1?b:c)*32+24;
        data[o]=Math.round(sign*127*tx/tl);data[o+1]=Math.round(sign*127*ty/tl);data[o+2]=Math.round(sign*127*tz/tl);
        data[o+4]=Math.round(sign*127*bx/bl);data[o+5]=Math.round(sign*127*by/bl);data[o+6]=Math.round(sign*127*bz/bl);
      }
    }
  }

  // Garder les transformations dans l'espace monde jusqu'au vertex shader.
  function modelMatrix(obj,parent){
    const m=obj._worldMatrix||(obj._worldMatrix=new Float32Array(16));
    if(obj.matrix)m.set(obj.matrix);
    else{
      const {x:rx,y:ry,z:rz}=obj.rotation;
      const cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);
      m[0]=cy*cz+sy*sx*sz;m[1]=cy*sz-sy*sx*cz;m[2]=sy*cx;m[3]=0;
      m[4]=-cx*sz;m[5]=cx*cz;m[6]=sx;m[7]=0;
      m[8]=-sy*cz+cy*sx*sz;m[9]=-sy*sz-cy*sx*cz;m[10]=cy*cx;m[11]=0;
      m[12]=obj.position.x;m[13]=obj.position.y;m[14]=obj.position.z;m[15]=1;
    }
    if(parent){
      for(let i=0;i<16;i+=4){
        const x=m[i],y=m[i+1],z=m[i+2],w=m[i+3];
        for(let r=0;r<4;r++)m[i+r]=parent[r]*x+parent[r+4]*y+parent[r+8]*z+parent[r+12]*w;
      }
    }
    return m;
  }

  // Test du volume des tuiles éloignées contre les six plans de la caméra.
  function outsideView(box,m){
    const {x,y,z,r,h}=box;
    for(let i=0;i<3;i++)for(let sign=-1;sign<=1;sign+=2){
      const a=m[3]+sign*m[i],b=m[7]+sign*m[i+4],c=m[11]+sign*m[i+8];
      const d=a*x+b*y+c*z+m[15]+sign*m[i+12];
      if(d+(Math.abs(a)+Math.abs(c))*r+Math.abs(b)*h<0)return true;
    }
    return false;
  }

  function drawGeometry(gl,bufs){
    if(bufs.ibo){
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bufs.ibo);
      gl.drawElements(gl.TRIANGLES,bufs.icount,gl.UNSIGNED_SHORT,0);
    }else gl.drawArrays(gl.TRIANGLES,0,bufs.count);
  }

  function Mesh(geo,mat){
    this.geometry=geo;this.material=mat;this.position=new Vector3();this.rotation={x:0,y:0,z:0};
    this.visible=true;this.userData={};this._glBufs=null;this._dirty=true;this.children=[];this.isMesh=true;
  }
  Mesh.prototype={
    add:function(c){this.children.push(c);},
    traverse:function(fn){fn(this);for(var i=0;i<this.children.length;i++)this.children[i].traverse(fn);},
    _buildBuffers:function(gl){
      var geo=this.geometry,bufs={};
      // Les membres d'une espèce réutilisent la même géométrie immuable.
      if(geo.shared && geo._glBuf && geo._glBuf.context===gl){
        this._glBufs=geo._glBuf;this._dirty=false;return;
      }
      var posArr=geo.attributes.position?geo.attributes.position.array:new Float32Array(0);
      var uvArr=geo.attributes.uv?geo.attributes.uv.array:new Float32Array(posArr.length/3*2);
      var brArr=geo.attributes.brightness?geo.attributes.brightness.array:new Float32Array(posArr.length/3);
      if(!brArr.length){brArr=new Float32Array(posArr.length/3);for(var i=0;i<brArr.length;i++)brArr[i]=1;}
      var n=posArr.length/3,interleaved=new Float32Array(n*8);
      for(var i=0;i<n;i++){
        interleaved[i*8]=posArr[i*3];interleaved[i*8+1]=posArr[i*3+1];interleaved[i*8+2]=posArr[i*3+2];
        interleaved[i*8+3]=uvArr[i*2];interleaved[i*8+4]=uvArr[i*2+1];interleaved[i*8+5]=brArr[i];
      }
      const landscape=this.material.landscape;
      if(!landscape)packAxes(new Int8Array(interleaved.buffer),posArr,uvArr,geo.index);
      // Actualiser la grille lointaine dans les deux mêmes tampons GPU.
      if(landscape&&this._glBufs)bufs=this._glBufs;
      // Octet libre après la tangente. 0 à 40 % d'ombre, sans élargir le sommet.
      if(landscape){
        const surface=geo.attributes.surface.array,bytes=new Uint8Array(interleaved.buffer);
        for(let i=0;i<n;i++)bytes[32*i+27]=surface[i];
      }else if(geo.attributes.ao){
        const ao=geo.attributes.ao.array,bytes=new Uint8Array(interleaved.buffer);
        for(let i=0;i<n;i++)bytes[32*i+27]=ao[i]*34;
      }
      if(geo.shared){bufs.context=gl;geo._glBuf=bufs;}
      bufs.vbo=bufs.vbo||gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bufs.vbo);gl.bufferData(gl.ARRAY_BUFFER,interleaved,gl.STATIC_DRAW);bufs.count=n;
      if(geo.index){bufs.ibo=bufs.ibo||gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bufs.ibo);var idx=geo.index instanceof Array?new Uint16Array(geo.index):geo.index;gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);bufs.icount=idx.length;}
      this._glBufs=bufs;this._dirty=false;
    },
    _drawSelf:function(gl,cam,loc,parent){
      if(!this.visible)return;var mat=this.material;if(!mat)return;
      // Passe opaque (0) puis passe transparente (1), voir Scene._drawAll.
      // Les enfants restent parcourus : leur matrice dépend de celle-ci.
      if(loc.pass!==undefined&&!!mat.transparent!==(loc.pass===1))
        return modelMatrix(this,parent);
      // Exclure l'eau, le ciel, les jauges, les effets et les mains de la caméra.
      if(loc.casting&&(!mat.depthTest||!mat.map||!mat.map.surface||mat.map.surface==='water'))
        return modelMatrix(this,parent);
      if(mat.landscape&&outsideView(this.userData.bounds,cam._vp))return;
      if(this._dirty||!this._glBufs)this._buildBuffers(gl);
      var bufs=this._glBufs;if(!bufs||!bufs.count)return;
      const model=modelMatrix(this,parent);
      gl.uniformMatrix4fv(loc.model,false,model);
      if(loc.casting){
        if(loc.lastMap!==mat.map){
          mat.map._upload(gl);
          gl.bindTexture(gl.TEXTURE_2D,mat.map._glTex);
          loc.lastMap=mat.map;
        }
        gl.bindBuffer(gl.ARRAY_BUFFER,bufs.vbo);
        gl.vertexAttribPointer(loc.pos,3,gl.FLOAT,false,32,0);
        gl.vertexAttribPointer(loc.uv,2,gl.FLOAT,false,32,12);
        drawGeometry(gl,bufs);
        return model;
      }
      if(loc.relief){
        const mapped=mat.map&&mat.map.surface;
        gl.uniform1f(loc.mapped,mapped?1:0);
        // Les parties d'un animal se suivent et utilisent toutes le même atlas.
        if(mapped && (loc.boundNormals!==mat.map || mat.map._normalDirty)){
          mat.map.bindNormal(gl);
          loc.boundNormals=mat.map;
        }
      }
      if(mat.map){mat.map._upload(gl);gl.bindTexture(gl.TEXTURE_2D,mat.map._glTex);gl.uniform1f(loc.useColor,mat.landscape?2:0);}
      else{gl.uniform1f(loc.useColor,1);gl.uniform4f(loc.color,mat.color.r,mat.color.g,mat.color.b,mat.opacity);}
      if(mat.transparent){gl.enable(gl.BLEND);gl.depthMask(false);}else{gl.disable(gl.BLEND);gl.depthMask(true);}
      if(mat.depthTest===false)gl.disable(gl.DEPTH_TEST);
      gl.bindBuffer(gl.ARRAY_BUFFER,bufs.vbo);var stride=32;
      gl.enableVertexAttribArray(loc.pos);gl.vertexAttribPointer(loc.pos,3,gl.FLOAT,false,stride,0);
      gl.enableVertexAttribArray(loc.uv);gl.vertexAttribPointer(loc.uv,2,gl.FLOAT,false,stride,12);
      gl.enableVertexAttribArray(loc.br);gl.vertexAttribPointer(loc.br,1,gl.FLOAT,false,stride,20);
      gl.enableVertexAttribArray(loc.ao);gl.vertexAttribPointer(loc.ao,1,gl.UNSIGNED_BYTE,true,stride,27);
      if(loc.relief){
        gl.enableVertexAttribArray(loc.t);gl.vertexAttribPointer(loc.t,3,gl.BYTE,true,stride,24);
        gl.enableVertexAttribArray(loc.b);gl.vertexAttribPointer(loc.b,3,gl.BYTE,true,stride,28);
      }
      drawGeometry(gl,bufs);
      gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);return model;
    },
    _draw:function(gl,cam,loc,parent){
      if(!this.visible)return;
      const model=this._drawSelf(gl,cam,loc,parent);
      for(const child of this.children)child._draw(gl,cam,loc,model);
    }
  };

  function Group(){this.position=new Vector3();this.rotation={x:0,y:0,z:0};this.children=[];this.visible=true;this.userData={};this.isMesh=false;}
  Group.prototype={
    add:function(c){this.children.push(c);if(c.parent!==undefined)c.parent=this;return this;},
    remove:function(c){var i=this.children.indexOf(c);if(i>=0)this.children.splice(i,1);},
    traverse:function(fn){fn(this);for(var i=0;i<this.children.length;i++)this.children[i].traverse(fn);},
    _draw:function(gl,cam,loc,parent){
      if(!this.visible)return;
      // Les régions hors champ peuvent encore projeter une ombre.
      if(!loc.casting&&this.userData.bounds&&outsideView(this.userData.bounds,cam._vp))return;
      const model=modelMatrix(this,parent);
      for(const child of this.children)child._draw(gl,cam,loc,model);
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

