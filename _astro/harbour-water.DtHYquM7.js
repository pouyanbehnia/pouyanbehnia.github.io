import{E as e,F as t,I as n,W as r,dt as i,f as a,ft as o,lt as s,nt as c,pt as l}from"./three.module.Bqvcjmgr.js";var u=class u extends n{constructor(n,d={}){super(n),this.isReflector=!0,this.type=`Reflector`,this.forceUpdate=!1,this._reflectionCameras=new WeakMap;let f=this,p=d.color===void 0?new a(8355711):new a(d.color),m=d.textureWidth||512,h=d.textureHeight||512,g=d.clipBias||0,_=d.shader||u.ReflectorShader,v=d.multisample===void 0?4:d.multisample,y=new r,b=new i,x=new i,S=new i,C=new t,w=new i(0,0,-1),T=new o,E=new i,D=new i,O=new o,k=new t,A=new l(m,h,{samples:v,type:e}),j=new c({name:_.name===void 0?`unspecified`:_.name,uniforms:s.clone(_.uniforms),fragmentShader:_.fragmentShader,vertexShader:_.vertexShader});j.uniforms.tDiffuse.value=A.texture,j.uniforms.color.value=p,j.uniforms.textureMatrix.value=k,this.material=j,this.onBeforeRender=function(e,t,n){let r=this.getReflectionCamera(n);if(x.setFromMatrixPosition(f.matrixWorld),S.setFromMatrixPosition(n.matrixWorld),C.extractRotation(f.matrixWorld),b.set(0,0,1),b.applyMatrix4(C),E.subVectors(x,S),E.dot(b)>0&&this.forceUpdate===!1)return;E.reflect(b).negate(),E.add(x),C.extractRotation(n.matrixWorld),w.set(0,0,-1),w.applyMatrix4(C),w.add(S),D.subVectors(x,w),D.reflect(b).negate(),D.add(x),r.position.copy(E),r.up.set(0,1,0),r.up.applyMatrix4(C),r.up.reflect(b),r.lookAt(D),r.far=n.far,r.updateMatrixWorld(),r.projectionMatrix.copy(n.projectionMatrix),r.projectionMatrix.elements[8]*=-1,r.projectionMatrix.elements[12]*=-1,k.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),k.multiply(r.projectionMatrix),k.multiply(r.matrixWorldInverse),k.multiply(f.matrixWorld),y.setFromNormalAndCoplanarPoint(b,x),y.applyMatrix4(r.matrixWorldInverse),T.set(y.normal.x,y.normal.y,y.normal.z,y.constant);let i=r.projectionMatrix;r.isOrthographicCamera?(O.x=(Math.sign(T.x)+i.elements[8])/i.elements[0],O.y=(Math.sign(T.y)+i.elements[9])/i.elements[5],O.z=-n.far,O.w=1):(O.x=(Math.sign(T.x)+i.elements[8])/i.elements[0],O.y=(Math.sign(T.y)+i.elements[9])/i.elements[5],O.z=-1,O.w=(1+i.elements[10])/i.elements[14]),T.multiplyScalar(2/T.dot(O)),i.elements[2]=T.x,i.elements[6]=T.y,r.isOrthographicCamera?(i.elements[10]=T.z-g,i.elements[14]=T.w-1):(i.elements[10]=T.z+1-g,i.elements[14]=T.w),f.visible=!1;let a=e.getRenderTarget(),o=e.xr.enabled,s=e.shadowMap.autoUpdate;e.xr.enabled=!1,e.shadowMap.autoUpdate=!1,e.setRenderTarget(A),e.state.buffers.depth.setMask(!0),e.autoClear===!1&&e.clear(),e.render(t,r),e.xr.enabled=o,e.shadowMap.autoUpdate=s,e.setRenderTarget(a);let c=n.viewport;c!==void 0&&e.state.viewport(c),f.visible=!0,this.forceUpdate=!1},this.getRenderTarget=function(){return A},this.dispose=function(){A.dispose(),f.material.dispose()},this.getReflectionCamera=function(e){let t=this._reflectionCameras.get(e);return t===void 0&&(t=e.clone(),this._reflectionCameras.set(e,t)),t}}};u.ReflectorShader={name:`ReflectorShader`,uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
		uniform mat4 textureMatrix;
		varying vec4 vUv;

		#include <common>
		#include <logdepthbuf_pars_vertex>

		void main() {

			vUv = textureMatrix * vec4( position, 1.0 );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

			#include <logdepthbuf_vertex>

		}`,fragmentShader:`
		uniform vec3 color;
		uniform sampler2D tDiffuse;
		varying vec4 vUv;

		#include <logdepthbuf_pars_fragment>

		float blendOverlay( float base, float blend ) {

			return( base < 0.5 ? ( 2.0 * base * blend ) : ( 1.0 - 2.0 * ( 1.0 - base ) * ( 1.0 - blend ) ) );

		}

		vec3 blendOverlay( vec3 base, vec3 blend ) {

			return vec3( blendOverlay( base.r, blend.r ), blendOverlay( base.g, blend.g ), blendOverlay( base.b, blend.b ) );

		}

		void main() {

			#include <logdepthbuf_fragment>

			vec4 base = texture2DProj( tDiffuse, vUv );
			gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`},globalThis.HarbourWater=(()=>{let e=[[.67,.44,-1.47,.054],[-.35,1.11,1.82,.037],[.75,-1.46,-2.1,.022]],t=`
    void wave(inout vec3 h, vec3 p, vec3 k, float a) {
      float phase = dot(k,p);
      h += a * vec3(sin(phase), k.xy * cos(phase));
    }
    vec3 swell(vec2 p) {
      vec3 h = vec3(0.);
      ${e.map(([e,t,n,r])=>`vec3(`+[e,t,n].map(e=>e.toFixed(3)).join(`,`)+`), `+r.toFixed(3)).map(e=>`wave(h, vec3(p, uTime), `+e+`);`).join(`
`)}
      return (.42 + .65 * wind) * h;
    }`,n=`
    uniform mat4 textureMatrix;
    uniform float uTime, wind;
    varying vec3 world;
    varying vec4 mirrorUV;
    ${t}
    void main() {
      mirrorUV = textureMatrix * vec4(position,1.);
      world = (modelMatrix * vec4(position,1.)).xyz;
      world.y += swell(world.xz).x;
      gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
    }`,r=`
    uniform float uTime, wind, rain;
    uniform sampler2D tDiffuse, depths, spectrum;
    uniform mat4 reflectedVP, inverseVP;
    uniform int lampCount, wakeCount;
    uniform vec4 lamps[8], trail[28], wakeBounds;
    uniform vec3 lampPower[8], body, sky;
    varying vec3 world;
    varying vec4 mirrorUV;
    ${t}
    float hash(vec2 v) { return fract(sin(dot(v,vec2(127.1,311.7))) * 43758.5); }
    vec2 drops(vec2 p) {
      vec2 cell=floor(p);
      float seed=hash(cell), cycle=uTime*1.35+seed;
      float age=fract(cycle), sequence=floor(cycle);
      vec2 centre=.36+.28*vec2(hash(cell+sequence),hash(cell-sequence-33.));
      vec2 delta=fract(p)-centre;
      float d=length(delta), offset=d-.31*age;
      return delta/max(d,.001)*cos(114.*offset)*exp(-abs(offset)*51.)
        *sin(3.14159*age)*smoothstep(.04,.35,seed);
    }
    // x,y hold wave slopes. z adds the narrow line of foam on each shoulder.
    vec3 wakeShape(vec2 p) {
      if(wakeCount<2 || any(lessThan(p,wakeBounds.xy)) || any(greaterThan(p,wakeBounds.zw))) return vec3(0.);
      float nearest=1e5, age=0., speed=0.;
      vec2 side=vec2(0.);
      for(int i=1;i<28;i++) {
        if(i>=wakeCount) break;
        vec4 a=trail[i-1], b=trail[i];
        vec2 ab=b.xy-a.xy;
        float h=clamp(dot(p-a.xy,ab)/max(dot(ab,ab),.000001),0.,1.);
        vec2 delta=p-(a.xy+ab*h);
        float d2=dot(delta,delta);
        if(d2<nearest) {
          nearest=d2; side=delta; age=uTime-mix(a.z,b.z,h); speed=mix(a.w,b.w,h);
        }
      }
      float d=sqrt(nearest), offset=d-(.16+age*.47);
      float energy=smoothstep(0.,.22,age)*(1.-smoothstep(1.1,6.,age))*smoothstep(.08,1.2,speed);
      float crest=exp(-abs(offset)*4.4)*energy;
      return vec3(side/max(d,.001)*crest*cos(offset*13.)*.17, crest*exp(-abs(offset)*5.));
    }
    void main() {
      vec2 p=world.xz;
      float fp=max(length(dFdx(p)),length(dFdy(p)));
      mat2 turn=mat2(.80,.60,-.60,.80);
      vec3 a=texture2D(spectrum,p/10.4+uTime*vec2(-.025,-.039)).rgb-.5;
      vec3 b=texture2D(spectrum,turn*p/4.7+uTime*vec2(.038,.017)+.39).rgb-.5;
      vec3 c=texture2D(spectrum,p/1.75+uTime*vec2(-.037,.068)+.12).rgb-.5;
      vec2 fine=texture2D(spectrum,turn*p/vec2(.87,2.4)-uTime*vec2(.073,.011)).rg-.5;
      float nearWeight=1.-smoothstep(.035,.19,fp);
      vec2 slope=swell(p).yz+(.36+.33*wind)*(a.xy*.47+transpose(turn)*b.xy*.30+c.xy*.22+
        transpose(turn)*fine*.16*nearWeight);
      if(rain>0. && fp<.20) slope+=rain*.073*drops(p*1.42)*(1.-smoothstep(.045,.20,fp));
      vec3 wake=wakeShape(p);
      slope+=wake.xy;
      vec3 N=normalize(vec3(-slope.x,1.,-slope.y)), V=normalize(cameraPosition-world);
      float facing=clamp(dot(N,V),.01,1.), fresnel=.021+.979*pow(1.-facing,5.);
      vec3 ray=reflect(-V,N), ideal=reflect(-V,vec3(0.,1.,0.));
      vec2 uv=mirrorUV.xy/mirrorUV.w;
      float z=texture2D(depths,uv).r;
      vec4 hit=inverseVP*vec4(uv*2.-1.,z*2.-1.,1.);
      float path=z>.9999 || abs(hit.w)<.00001 ? 55. : clamp(distance(hit.xyz/hit.w,world),.02,75.);
      vec4 proj=reflectedVP*vec4(world+path*normalize(mix(ideal,ray,.52)),1.);
      vec2 shift=proj.xy/max(.02,proj.w)*.5+.5-uv;
      vec2 coord=uv+shift/(1.+13.*length(shift));
      vec2 edge=min(coord,1.-coord);
      float valid=smoothstep(0.,.024,min(edge.x,edge.y))*step(.001,proj.w);
      vec2 texel=.65/vec2(textureSize(tDiffuse,0));
      vec3 reflection=texture2D(tDiffuse,coord).rgb*.56+
        .22*(texture2D(tDiffuse,coord+texel).rgb+texture2D(tDiffuse,coord-texel).rgb);
      vec2 along=normalize(V.xz+vec2(.00001)), across=vec2(-along.y,along.x);
      float rolled=dot(slope,along), broken=smoothstep(-.16,.18,b.z*.79+c.z*.49);
      float silver=smoothstep(.018,.19,rolled+.22*c.z)*(.15+.85*broken);
      vec3 result=mix(body*(.89+.32*a.z),mix(sky,reflection,valid),.13+.84*fresnel);
      result+=sky*silver*(.24+.65*nearWeight)*exp(-abs(ray.y-.22)*3.);
      vec2 width=vec2(.022+.009*rain,.145+.048*wind);
      vec2 filterWidth=min(.038*fwidth(slope)*8.,vec2(.032));
      for(int i=0;i<8;i++) {
        if(i>=lampCount) break;
        vec3 L=lamps[i].xyz-world;
        float d2=max(dot(L,L),.02); L*=inversesqrt(d2);
        vec3 H=normalize(V+L);
        vec2 error=H.xz/max(H.y,.08)+slope;
        float angular=clamp(lamps[i].w*inversesqrt(d2),.001,.07);
        vec2 spread=sqrt(width*width+filterWidth*filterWidth+angular*angular*vec2(1.,.4));
        vec2 k=vec2(dot(error,across),dot(error,along))/spread;
        float lobe=exp(-dot(k,k))/(3.14159*spread.x*spread.y);
        float nl=max(dot(N,L),0.), fl=.035+.91*pow(1.-max(dot(L,H),0.),5.);
        result+=lampPower[i]*lobe*fl*nl*(.32+1.12*broken)/((3.+d2)*(.08+facing*nl));
      }
      result+=vec3(.26,.38,.41)*wake.z*(.22+.78*broken);
      gl_FragColor=vec4(result,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;function i(e){let t=new Uint8Array(65536),n=[[1,2,.83],[2,-1,.71],[3,2,.44],[2,5,.39],[-4,3,.33],[5,7,.22],[8,3,.23],[-6,7,.19],[11,-3,.16],[-5,12,.12],[10,9,.12],[17,5,.08],[19,-7,.06]];for(let e=0;e<128;e++)for(let r=0;r<128;r++){let i=0,a=0,o=0;n.forEach(([t,n,s],c)=>{let l=2*Math.PI*(t*r+n*e)/128+c*c*1.735,u=s*Math.cos(l)/Math.hypot(t,n);i+=u*t,a+=u*n,o+=s*Math.sin(l)});let s=(e*128+r)*4;[i,a,o].forEach((e,n)=>{t[s+n]=Math.round(127.5+124*Math.tanh(e*.82))}),t[s+3]=255}let r=new e.DataTexture(t,128,128);return r.wrapS=r.wrapT=e.RepeatWrapping,r.minFilter=e.LinearMipmapLinearFilter,r.magFilter=e.LinearFilter,r.generateMipmaps=!0,r.needsUpdate=!0,r}function a(t,a,{size:o=100,segments:s=128,mirrorWidth:c=768,mirrorHeight:l=432,level:u=0,body:d=1520190,sky:f=6718097}={}){let p=e=>({value:e}),m={};for(let e of[`color`,`tDiffuse`,`textureMatrix`,`spectrum`,`depths`])m[e]=p(null);for(let e of[`uTime`,`wind`,`rain`,`lampCount`,`wakeCount`])m[e]=p(0);for(let e of[`reflectedVP`,`inverseVP`])m[e]=p(new t.Matrix4);m.body=p(new t.Color(d)),m.sky=p(new t.Color(f)),m.lamps=p(Array.from({length:8},()=>new t.Vector4)),m.lampPower=p(Array.from({length:8},()=>new t.Vector3)),m.trail=p(Array.from({length:28},()=>new t.Vector4)),m.wakeBounds=p(new t.Vector4);let h=new t.PlaneGeometry(o,o,s,s),g=new a(h,{textureWidth:c,textureHeight:l,multisample:4,clipBias:.001,shader:{name:`HarbourWater`,uniforms:m,vertexShader:n,fragmentShader:r}});g.rotation.x=-Math.PI/2,g.position.y=u;let _=g.material.uniforms,v=g.getRenderTarget();v.depthTexture=new t.DepthTexture(c,l),_.depths.value=v.depthTexture,_.spectrum.value=i(t);let y=g.onBeforeRender;g.onBeforeRender=function(e,t,n){y.call(g,e,t,n);let r=g.camera||g.getReflectionCamera(n);_.reflectedVP.value.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),_.inverseVP.value.copy(_.reflectedVP.value).invert()};function b(t,n){let r=0;for(let[i,a,o,s]of e)r+=s*Math.sin(i*t+a*n+o*_.uTime.value);return g.position.y+r*(.42+.65*_.wind.value)}function x(e,t){_.wind.value=Math.max(0,Math.min(2,e)),_.rain.value=Math.max(0,Math.min(1.5,t))}function S(e){if(e.length>8)throw RangeError(`HarbourWater supports up to eight local emitters`);e.forEach(({position:e,color:n,power:r,radius:i=.16},a)=>{_.lamps.value[a].set(e.x,e.y,e.z,i);let o=new t.Color(n);_.lampPower.value[a].set(o.r,o.g,o.b).multiplyScalar(r)}),_.lampCount.value=e.length}function C(){_.wakeCount.value=0}function w(e,t){let n=_.uTime.value,r=_.trail.value,i=r[0],a=_.wakeCount.value,o=n-i.z;if(a&&(o<0||o>1||Math.hypot(e-i.x,t-i.y)>5)&&(a=0),a&&o<.22)return;let s=a?Math.hypot(e-i.x,t-i.y)/o:0;for(let e=Math.min(a,27);e>0;e--)r[e].copy(r[e-1]);r[0].set(e,t,n,s),_.wakeCount.value=a=Math.min(a+1,28);let c=e,l=e,u=t,d=t;for(let e=1;e<a;e++)c=Math.min(c,r[e].x),l=Math.max(l,r[e].x),u=Math.min(u,r[e].y),d=Math.max(d,r[e].y);_.wakeBounds.value.set(c-4,u-4,l+4,d+4)}function T(e){e<_.uTime.value&&C(),_.uTime.value=e}function E(){g.removeFromParent(),h.dispose(),_.spectrum.value.dispose(),g.dispose()}return{mesh:g,heightAt:b,setTime:T,setWeather:x,setLights:S,trackStern:w,clearWake:C,dispose:E}}return{create:a}})();export{u as t};