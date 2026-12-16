import{D as e,E as t,G as n,H as r,I as i,J as a,K as o,L as s,P as c,R as l,T as u,X as d,Y as f,_ as ee,a as p,at as te,c as m,d as ne,dt as re,et as ie,f as h,ht as ae,it as oe,j as se,m as g,mt as ce,n as le,o as _,ot as v,pt as y,q as b,r as x,rt as S,s as C,st as w,w as T,x as E,z as D}from"./three.module.BEE0aCiY.js";import{t as O}from"./gsap.DRoLVGD_.js";import{t as k}from"./ScrollTrigger.Bk1bqGcQ.js";import{t as A}from"./reveal._uWEb8zn.js";import{r as j}from"./gl.BdkHLemt.js";var ue=class extends l{constructor(e,r={}){super(e),this.isWater=!0;let i=this,a=r.textureWidth===void 0?512:r.textureWidth,c=r.textureHeight===void 0?512:r.textureHeight,l=r.clipBias===void 0?0:r.clipBias,u=r.alpha===void 0?1:r.alpha,d=r.time===void 0?0:r.time,f=r.waterNormals===void 0?null:r.waterNormals,ee=r.sunDirection===void 0?new y(.70707,.70707,0):r.sunDirection,p=new h(r.sunColor===void 0?0xffffff:r.sunColor),te=new h(r.waterColor===void 0?8355711:r.waterColor),m=r.eye===void 0?new y(0,0,0):r.eye,ne=r.distortionScale===void 0?20:r.distortionScale,ie=r.side===void 0?0:r.side,se=r.fog!==void 0&&r.fog,g=new o,_=new y,v=new y,b=new y,x=new s,S=new y(0,0,-1),C=new ce,w=new y,T=new y,E=new ce,D=new s,O=new n,k=new ae(a,c,{type:t}),A={name:`MirrorShader`,uniforms:re.merge([le.fog,le.lights,{normalSampler:{value:null},mirrorSampler:{value:null},alpha:{value:1},time:{value:0},size:{value:1},distortionScale:{value:20},textureMatrix:{value:new s},sunColor:{value:new h(8355711)},sunDirection:{value:new y(.70707,.70707,0)},eye:{value:new y},waterColor:{value:new h(5592405)}}]),vertexShader:`
				uniform mat4 textureMatrix;
				uniform float time;

				varying vec4 mirrorCoord;
				varying vec4 worldPosition;

				#include <common>
				#include <fog_pars_vertex>
				#include <shadowmap_pars_vertex>
				#include <logdepthbuf_pars_vertex>

				void main() {
					mirrorCoord = modelMatrix * vec4( position, 1.0 );
					worldPosition = mirrorCoord.xyzw;
					mirrorCoord = textureMatrix * mirrorCoord;
					vec4 mvPosition =  modelViewMatrix * vec4( position, 1.0 );
					gl_Position = projectionMatrix * mvPosition;

				#include <beginnormal_vertex>
				#include <defaultnormal_vertex>
				#include <logdepthbuf_vertex>
				#include <fog_vertex>
				#include <shadowmap_vertex>
			}`,fragmentShader:`
				uniform sampler2D mirrorSampler;
				uniform float alpha;
				uniform float time;
				uniform float size;
				uniform float distortionScale;
				uniform sampler2D normalSampler;
				uniform vec3 sunColor;
				uniform vec3 sunDirection;
				uniform vec3 eye;
				uniform vec3 waterColor;

				varying vec4 mirrorCoord;
				varying vec4 worldPosition;

				vec4 getNoise( vec2 uv ) {
					vec2 uv0 = ( uv / 103.0 ) + vec2(time / 17.0, time / 29.0);
					vec2 uv1 = uv / 107.0-vec2( time / -19.0, time / 31.0 );
					vec2 uv2 = uv / vec2( 8907.0, 9803.0 ) + vec2( time / 101.0, time / 97.0 );
					vec2 uv3 = uv / vec2( 1091.0, 1027.0 ) - vec2( time / 109.0, time / -113.0 );
					vec4 noise = texture2D( normalSampler, uv0 ) +
						texture2D( normalSampler, uv1 ) +
						texture2D( normalSampler, uv2 ) +
						texture2D( normalSampler, uv3 );
					return noise * 0.5 - 1.0;
				}

				void sunLight( const vec3 surfaceNormal, const vec3 eyeDirection, float shiny, float spec, float diffuse, inout vec3 diffuseColor, inout vec3 specularColor ) {
					vec3 reflection = normalize( reflect( -sunDirection, surfaceNormal ) );
					float direction = max( 0.0, dot( eyeDirection, reflection ) );
					specularColor += pow( direction, shiny ) * sunColor * spec;
					diffuseColor += max( dot( sunDirection, surfaceNormal ), 0.0 ) * sunColor * diffuse;
				}

				#include <common>
				#include <packing>
				#include <bsdfs>
				#include <fog_pars_fragment>
				#include <logdepthbuf_pars_fragment>
				#include <lights_pars_begin>
				#include <shadowmap_pars_fragment>
				#include <shadowmask_pars_fragment>

				void main() {

					#include <logdepthbuf_fragment>
					vec4 noise = getNoise( worldPosition.xz * size );
					vec3 surfaceNormal = normalize( noise.xzy * vec3( 1.5, 1.0, 1.5 ) );

					vec3 diffuseLight = vec3(0.0);
					vec3 specularLight = vec3(0.0);

					vec3 worldToEye = eye-worldPosition.xyz;
					vec3 eyeDirection = normalize( worldToEye );
					sunLight( surfaceNormal, eyeDirection, 100.0, 2.0, 0.5, diffuseLight, specularLight );

					float distance = length(worldToEye);

					vec2 distortion = surfaceNormal.xz * ( 0.001 + 1.0 / distance ) * distortionScale;
					vec3 reflectionSample = vec3( texture2D( mirrorSampler, mirrorCoord.xy / mirrorCoord.w + distortion ) );

					float theta = max( dot( eyeDirection, surfaceNormal ), 0.0 );
					float rf0 = 0.02;
					float reflectance = rf0 + ( 1.0 - rf0 ) * pow( ( 1.0 - theta ), 5.0 );
					vec3 scatter = max( 0.0, dot( surfaceNormal, eyeDirection ) ) * waterColor;
					vec3 albedo = mix( ( sunColor * diffuseLight * 0.3 + scatter ) * getShadowMask(), reflectionSample + specularLight, reflectance );
					vec3 outgoingLight = albedo;
					gl_FragColor = vec4( outgoingLight, alpha );

					#include <tonemapping_fragment>
					#include <colorspace_fragment>
					#include <fog_fragment>	
				}`},j=new oe({name:A.name,uniforms:re.clone(A.uniforms),vertexShader:A.vertexShader,fragmentShader:A.fragmentShader,lights:!0,side:ie,fog:se});j.uniforms.mirrorSampler.value=k.texture,j.uniforms.textureMatrix.value=D,j.uniforms.alpha.value=u,j.uniforms.time.value=d,j.uniforms.normalSampler.value=f,j.uniforms.sunColor.value=p,j.uniforms.waterColor.value=te,j.uniforms.sunDirection.value=ee,j.uniforms.distortionScale.value=ne,j.uniforms.eye.value=m,i.material=j,i.onBeforeRender=function(e,t,n){if(v.setFromMatrixPosition(i.matrixWorld),b.setFromMatrixPosition(n.matrixWorld),x.extractRotation(i.matrixWorld),_.set(0,0,1),_.applyMatrix4(x),w.subVectors(v,b),w.dot(_)>0)return;w.reflect(_).negate(),w.add(v),x.extractRotation(n.matrixWorld),S.set(0,0,-1),S.applyMatrix4(x),S.add(b),T.subVectors(v,S),T.reflect(_).negate(),T.add(v),O.position.copy(w),O.up.set(0,1,0),O.up.applyMatrix4(x),O.up.reflect(_),O.lookAt(T),O.far=n.far,O.updateMatrixWorld(),O.projectionMatrix.copy(n.projectionMatrix),D.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),D.multiply(O.projectionMatrix),D.multiply(O.matrixWorldInverse),g.setFromNormalAndCoplanarPoint(_,v),g.applyMatrix4(O.matrixWorldInverse),C.set(g.normal.x,g.normal.y,g.normal.z,g.constant);let r=O.projectionMatrix;E.x=(Math.sign(C.x)+r.elements[8])/r.elements[0],E.y=(Math.sign(C.y)+r.elements[9])/r.elements[5],E.z=-1,E.w=(1+r.elements[10])/r.elements[14],C.multiplyScalar(2/C.dot(E)),r.elements[2]=C.x,r.elements[6]=C.y,r.elements[10]=C.z+1-l,r.elements[14]=C.w,m.setFromMatrixPosition(n.matrixWorld);let a=e.getRenderTarget(),o=e.xr.enabled,s=e.shadowMap.autoUpdate;i.visible=!1,e.xr.enabled=!1,e.shadowMap.autoUpdate=!1,e.setRenderTarget(k),e.state.buffers.depth.setMask(!0),e.autoClear===!1&&e.clear(),e.render(t,O),i.visible=!0,e.xr.enabled=o,e.shadowMap.autoUpdate=s,e.setRenderTarget(a);let c=n.viewport;c!==void 0&&e.state.viewport(c)}}};O.registerPlugin(k);var M=document.querySelector(`.s8`),N=M.querySelector(`.s8-c`),P=M.querySelector(`[data-rain]`),de=j();A(M.querySelector(`[data-reveal]`),{delay:.25,stagger:.1,duration:1.4});var F;try{F=new x({canvas:N,antialias:!0})}catch{throw M.classList.add(`no-gl`),Error(`no webgl`)}F.setPixelRatio(Math.min(devicePixelRatio,1.75)),F.toneMapping=4,F.toneMappingExposure=1;var I=new S;I.fog=new T(792112,.0026);var L=new n(45,1,.5,3e3),fe=11,R=()=>(fe=fe*16807%0x7fffffff)/0x7fffffff,pe=new oe({side:1,fog:!1,depthWrite:!1,uniforms:{rain:{value:0}},vertexShader:`varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`varying vec3 vP; uniform float rain;
      void main(){ float h = clamp(vP.y, -0.1, 1.); vec3 top = vec3(.018,.035,.09), mid = vec3(.07,.12,.25), hor = vec3(.32,.30,.42);
        vec3 c = mix(hor, mid, smoothstep(0., .18, h)); c = mix(c, top, smoothstep(.15, .7, h));
        c = mix(c, vec3(.11,.13,.18), rain * .6); gl_FragColor = vec4(c, 1.); }`});I.add(new l(new w(1500,32,16),pe));var me=[];for(let e=0;e<1400;e++){let e=R()*Math.PI*2,t=Math.acos(.08+R()*.92);me.push(Math.sin(t)*Math.cos(e)*1400,Math.cos(t)*1400,Math.sin(t)*Math.sin(e)*1400)}var he=new C;he.setAttribute(`position`,new E(me,3));var ge=new d({color:0xdfe8ff,size:1.6,sizeAttenuation:!1,fog:!1,transparent:!0,opacity:.85});I.add(new f(he,ge));var z=new y(.28,.16,-1).normalize(),B=new l(new ne(22,48),new D({color:0xf3eedf,fog:!1,toneMapped:!1}));B.position.copy(z).multiplyScalar(1300),B.lookAt(0,0,0),I.add(B);var _e=new ee(0xb9c8ff,.9);_e.position.copy(z).multiplyScalar(100),I.add(_e),I.add(new e(3886976,329743,.6));var ve=(()=>{let e=document.createElement(`canvas`);e.width=e.height=256;let t=e.getContext(`2d`),n=t.createImageData(256,256),r=Array.from({length:28},()=>{let e=Math.round((R()-.5)*18),t=Math.round((R()-.5)*18);return{kx:e,ky:t,a:1/(1+Math.hypot(e,t)),p:R()*6.28}});for(let e=0;e<256;e++)for(let t=0;t<256;t++){let i=0,a=0,o=t/256,s=e/256;for(let e of r){let t=2*Math.PI*(e.kx*o+e.ky*s)+e.p,n=Math.cos(t)*e.a*2*Math.PI;i+=n*e.kx,a+=n*e.ky}let c=new y(-i*.035,-a*.035,1).normalize(),l=(e*256+t)*4;n.data[l]=(c.x*.5+.5)*255,n.data[l+1]=(c.y*.5+.5)*255,n.data[l+2]=(c.z*.5+.5)*255,n.data[l+3]=255}t.putImageData(n,0,0);let i=new m(e);return i.wrapS=i.wrapT=ie,i})(),V=new ue(new b(4e3,4e3),{textureWidth:512,textureHeight:512,waterNormals:ve,sunDirection:z.clone(),sunColor:0xfff1d6,waterColor:397862,distortionScale:2.2,fog:!0});V.rotation.x=-Math.PI/2,I.add(V);var H=V.material.uniforms;H.size.value=1.6;var U=new te;U.moveTo(-1400,-5);for(let e=-1400;e<=1400;e+=40)U.lineTo(e,18+Math.sin(e*.004)*22+Math.sin(e*.013+1)*9+Math.max(0,60-Math.abs(e+260)*.25));U.lineTo(1400,-5);var ye=new D({color:659746}),be=new l(new v(U),ye);be.position.z=-700,I.add(be);var xe=e=>18+Math.sin(e*.004)*22+Math.sin(e*.013+1)*9+Math.max(0,60-Math.abs(e+260)*.25),W=[],G=[];for(let e=0;e<260;e++){let e=-900+R()*1500;W.push(e,1+R()*Math.min(14,xe(e)*.4),-698);let t=R()>.25;G.push(1,t?.72:.92,t?.42:.86)}var K=new C;K.setAttribute(`position`,new E(W,3)),K.setAttribute(`color`,new E(G,3));var Se=new d({size:2.2,sizeAttenuation:!1,vertexColors:!0,transparent:!0,opacity:1,fog:!1,toneMapped:!1}),Ce=new f(K,Se);I.add(Ce);var we=new Float32Array(260).map((e,t)=>(W[t*3]+900)/1500),Te=Float32Array.from(G),q=()=>{let e=K.attributes.color.array;for(let t=0;t<260;t++){let n=i.clamp((Q.lights*1.3-we[t])*6,0,1);for(let r=0;r<3;r++)e[t*3+r]=Te[t*3+r]*n}K.attributes.color.needsUpdate=!0},Ee=[],De=[],Oe=new D({color:857384});[-520,-430,-340,-250,-160].forEach((e,t)=>{let n=xe(e)-2,r=new l(new g(.9,1.6,46,6),Oe);r.position.set(e,n+23,-690),I.add(r);let i=new u;i.position.set(e,n+46,-688);for(let e=0;e<3;e++){let t=new l(new p(1.4,30,.6),Oe);t.position.y=15;let n=new u;n.rotation.z=e*Math.PI*2/3,n.add(t),i.add(n)}i.rotation.z=t*.7,I.add(i),Ee.push(i);let a=new l(new w(1.6,8,8),new D({color:0xff3a2a,fog:!1,toneMapped:!1}));a.position.set(e,n+46+2,-687),I.add(a),De.push(a)});var J=new u;J.position.set(30,0,8),J.rotation.y=-.6,I.add(J);var ke=new r({color:990522,metalness:.7,roughness:.18}),Ae=new r({color:9082019,metalness:.3,roughness:.6}),je=new r({color:0xc9d2dc,roughness:.7});for(let e=0;e<6;e++)for(let t=0;t<9;t++){let n=new l(new p(2.6,.08,1.6),ke);n.position.set(-7+e*2.8,1.1,-7+t*1.75),n.rotation.x=-.18,J.add(n)}for(let e=0;e<4;e++){let t=new l(new g(.45,.45,18,12),je);t.rotation.z=Math.PI/2,t.position.set(0,.25,-7.5+e*5),J.add(t)}var Me=new l(new p(18,.12,.25),Ae);Me.position.set(0,.7,8.4),J.add(Me);var Ne=new r({color:0x9fd4dd,transparent:!0,opacity:.35,roughness:.05,metalness:.1}),Pe=new r({color:1316378,roughness:.8}),Fe=[],Ie=[],Le=[new y(-26,0,16),new y(-6,0,-30)].map(e=>{let t=new u;t.position.copy(e),I.add(t);let n=new l(new p(7,.7,4.4),Pe);n.position.y=.4,t.add(n);let r=new l(new g(.01,3.4,2.4,4,1),Ne);r.rotation.y=Math.PI/4,r.scale.set(1.35,1,.9),r.position.y=1.95,t.add(r);let i=new l(new g(.05,.05,2.6),Ae);i.position.set(3.2,1.9,0),t.add(i);let o=new l(new w(.16,10,10),new D({color:0xffc27a,toneMapped:!1}));o.position.set(3.2,3.25,0),t.add(o),Ie.push(o);let s=new a(0xffb066,0,26,1.6);return s.position.copy(o.position),t.add(s),Fe.push(s),t}),Y=5e3,Re=new Float32Array(Y*6);for(let e=0;e<Y;e++){let t=(R()-.5)*240,n=R()*90,r=-R()*220+60;Re.set([t,n,r,t-.25,n-1.6,r],e*6)}var X=new C;X.setAttribute(`position`,new _(Re,3));var Z=new se({color:0xaab8d0,transparent:!0,opacity:0}),ze=new c(X,Z);ze.frustumCulled=!1,I.add(ze);var Q={lights:0,rain:0,glide:0,t:0},Be=()=>innerWidth<760,Ve=()=>{let e=N.clientWidth,t=N.clientHeight;F.setSize(e,t,!1),L.aspect=e/t,L.fov=Be()?62:45,L.updateProjectionMatrix()};Ve(),addEventListener(`resize`,Ve);var $=e=>{Q.t+=e;let t=Q.t;H.time.value+=e*(.55+Q.rain*.6),H.distortionScale.value=2.2+Q.rain*3.5,L.position.set(Be()?4:0,7-Q.glide*2.5,70-Q.glide*34),L.lookAt(Be()?8:4,9-Q.glide*3,-200),Ee.forEach((t,n)=>{t.rotation.z-=e*(.6+n*.05)});let n=Math.sin(t*Math.PI)>.6?1:.1;if(De.forEach(e=>{e.material.color.setRGB(n,n*.23,n*.16)}),Se.opacity=1-Q.rain*.4,Fe.forEach((e,t)=>{e.intensity=i.clamp(Q.lights*3-t,0,1)*14,Ie[t].visible=e.intensity>.5}),ge.opacity=.85*(1-Q.rain*.85),pe.uniforms.rain.value=Q.rain,I.fog.density=.0026+Q.rain*.0024,J.position.y=Math.sin(t*.9)*.12,J.rotation.z=Math.sin(t*.7)*.012,Le.forEach((e,n)=>{e.position.y=Math.sin(t*1.1+n*2)*.15,e.rotation.z=Math.sin(t*.8+n)*.03}),Q.rain>.01){Z.opacity=Q.rain*.45;let t=X.attributes.position.array;for(let n=0;n<Y;n++){let r=n*6,i=t[r+1]-e*70;i<0&&(i+=90),t[r+1]=i,t[r+4]=i-1.6}X.attributes.position.needsUpdate=!0}else Z.opacity=0;F.render(I,L)};if(P.addEventListener(`click`,()=>{let e=P.getAttribute(`aria-pressed`)!==`true`;P.setAttribute(`aria-pressed`,String(e)),de?(Q.rain=+!!e,$(0)):O.to(Q,{rain:+!!e,duration:e?1.6:1.1,ease:`power2.inOut`})}),q(),de)Q.lights=1,q(),$(.016),addEventListener(`resize`,()=>$(0));else{O.to(Q,{lights:1,duration:3,delay:.4,ease:`power1.inOut`,onUpdate:q}),k.create({trigger:M,start:`top top`,end:`bottom bottom`,scrub:1,onUpdate:e=>{Q.glide=e.progress}});let e=!0;new IntersectionObserver(([t])=>{e=t.isIntersecting}).observe(M),O.ticker.add((t,n)=>{e&&!document.hidden&&$(Math.min(.033,n/1e3))})}