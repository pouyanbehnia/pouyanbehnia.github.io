import{E as e,G as t,H as n,I as r,N as i,S as ee,X as a,h as te,nt as o,ot as ne,pt as s,r as c,tt as re,ut as l}from"./three.module.Bqvcjmgr.js";import{t as u}from"./gsap.DRoLVGD_.js";import{r as d}from"./gl.BdkHLemt.js";var{clamp:f}=u.utils,p=document.querySelector(`.g19`),m=p.querySelector(`.g19-stage`),h=p.querySelector(`.g19-c`),g=p.querySelector(`.g19-handle`),_=d();_||u.from(`[data-in]`,{y:12,opacity:0,duration:.7,ease:`expo.out`,stagger:.06,delay:.1});var v=144,y=90,b=[{x:.2,y:.24,r:.06},{x:.8,y:.24,r:.06}],x={y0:.5,y1:.56},S={x0:.46,x1:.5,y0:.62,y1:.95},C=(e,t)=>e>S.x0&&e<S.x1&&t>S.y0&&t<S.y1?.03:t>x.y0&&t<x.y1&&e>.06&&e<.94?4:1,ie=(e,t)=>+!!b.some(n=>Math.hypot((e-n.x)*(v/y),t-n.y)<n.r),w=new Float32Array(51840);for(let e=0;e<y;e++)for(let t=0;t<v;t++){let n=(t+.5)/v,r=(e+.5)/y,i=(e*v+t)*4;w[i]=C(n,r),w[i+1]=ie(n,r),w[i+2]=0,w[i+3]=1}var T=new te(w,v,y,a,ee);T.needsUpdate=!0;var E=new c({canvas:h,antialias:!1});E.setPixelRatio(Math.min(devicePixelRatio,2));var D={type:e,format:a,minFilter:i,magFilter:i,depthBuffer:!1},O=new s(v,y,D),k=new s(v,y,D),A=new n(-1,1,1,-1,0,1),j=new r(new t(2,2)),M=new re;M.add(j);var N=new o({uniforms:{field:{value:null},prop:{value:T},texel:{value:new l(1/v,1/y)},src:{value:new l(.62,.8)},power:{value:1},alpha:{value:.055},aspect:{value:v/y}},vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,fragmentShader:`
      precision highp float;
      uniform sampler2D field, prop; uniform vec2 texel, src; uniform float power, alpha, aspect;
      varying vec2 vUv;
      float kf(float a, float b) { return 2.0 * a * b / max(a + b, 1e-4); } // harmonic mean at the face
      void main() {
        vec4 p = texture2D(prop, vUv);
        if (p.g > 0.5) { gl_FragColor = vec4(0.0); return; }           // coolant held at T = 0
        float T = texture2D(field, vUv).r, k = p.r;
        vec2 e = vec2(texel.x, 0.0), n = vec2(0.0, texel.y);
        // insulated outer edges: a missing neighbour reads as the cell itself (zero flux)
        vec2 uE = vUv + e, uW = vUv - e, uN = vUv + n, uS = vUv - n;
        float TE = uE.x < 1.0 ? texture2D(field, uE).r : T, TW = uW.x > 0.0 ? texture2D(field, uW).r : T;
        float TN = uN.y < 1.0 ? texture2D(field, uN).r : T, TS = uS.y > 0.0 ? texture2D(field, uS).r : T;
        float kE = kf(k, texture2D(prop, uE).r), kW = kf(k, texture2D(prop, uW).r), kN = kf(k, texture2D(prop, uN).r), kS = kf(k, texture2D(prop, uS).r);
        float flux = kE * (TE - T) + kW * (TW - T) + kN * (TN - T) + kS * (TS - T);
        vec2 d = (vUv - src) * vec2(aspect, 1.0);
        float q = power * 0.012 * exp(-dot(d, d) / 0.0025);              // the warm spot: a Gaussian heat input
        float loss = 0.0006 * T;                                          // weak loss to the air above the plate
        gl_FragColor = vec4(clamp(T + alpha * flux + q - loss, 0.0, 4.0), 0.0, 0.0, 1.0);
      }`}),P=new o({uniforms:{field:{value:null},prop:{value:T},texel:{value:new l(1/v,1/y)},scale:{value:1.2}},vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,fragmentShader:`
      precision highp float;
      uniform sampler2D field, prop; uniform vec2 texel; uniform float scale;
      varying vec2 vUv;
      vec3 ramp(float t) { // sequential, ordered by lightness: charcoal, slate blue, grey, sand, warm (display values, no colour conversion)
        vec3 c0 = vec3(0.102,0.110,0.118), c1 = vec3(0.200,0.314,0.416), c2 = vec3(0.604,0.627,0.639), c3 = vec3(0.902,0.761,0.478), c4 = vec3(0.871,0.561,0.290);
        t = clamp(t, 0.0, 1.0) * 4.0;
        if (t < 1.0) return mix(c0, c1, t); if (t < 2.0) return mix(c1, c2, t - 1.0); if (t < 3.0) return mix(c2, c3, t - 2.0); return mix(c3, c4, t - 3.0);
      }
      void main() {
        float T = texture2D(field, vUv).r / scale;
        vec4 p = texture2D(prop, vUv);
        vec3 col = ramp(T);
        // isotherms every 0.1, anti-aliased with screen-space derivatives
        float iso = abs(fract(T * 10.0 + 0.5) - 0.5) / max(fwidth(T * 10.0), 1e-4);
        col = mix(col, vec3(0.92, 0.95, 0.92), (1.0 - smoothstep(0.0, 1.2, iso)) * 0.28 * step(0.02, T));
        // outlines of the material regions
        float k = p.r, kx = texture2D(prop, vUv + vec2(texel.x, 0.)).r, ky = texture2D(prop, vUv + vec2(0., texel.y)).r;
        float edge = step(0.01, abs(k - kx) + abs(k - ky));
        if (p.g > 0.5) { // tube wall and bore
          float hatch = step(0.5, fract((gl_FragCoord.x + gl_FragCoord.y) / 7.0));
          col = mix(vec3(0.07, 0.075, 0.08), vec3(0.18, 0.19, 0.2), hatch);
        }
        col = mix(col, vec3(0.85), edge * 0.32);
        gl_FragColor = vec4(col, 1.0);
      }`});E.toneMapping=0;var F=e=>{j.material=N;for(let t=0;t<e;t++)N.uniforms.field.value=O.texture,E.setRenderTarget(k),E.render(M,A),[O,k]=[k,O];E.setRenderTarget(null)},I=()=>{j.material=P,P.uniforms.field.value=O.texture,E.render(M,A)},L=1,R=1,z={cu:p.querySelector(`[data-lab="cu"]`),slot:p.querySelector(`[data-lab="slot"]`),tube:p.querySelector(`[data-lab="tube"]`)},B=(e,t,n)=>{e.style.left=`${t*100}%`,e.style.top=`${(1-n)*100}%`};B(z.cu,.07,x.y1+.075),B(z.slot,S.x0-.16,S.y1-.02),B(z.tube,b[0].x+.075,b[0].y+.02);var V=()=>{let e=m.getBoundingClientRect();L=e.width,R=e.height,E.setSize(L,R,!1)};addEventListener(`resize`,V),V();var H={x:.62,y:.8,vx:0,vy:0,tx:.62,ty:.8,drag:!1,settling:!1},U=.04,W=.96,G=e=>{let t=e=>e*.55*.25/(.25+.55*Math.abs(e));return e<U?U-t(U-e):e>W?W+t(e-W):e},K=(e,t=.99)=>e/1e3*t/(1-t),q=()=>{g.style.transform=`translate(${(H.x*L).toFixed(1)}px, ${((1-H.y)*R).toFixed(1)}px)`,N.uniforms.src.value.set(H.x,H.y)},J={x:0,y:0,t:0},Y={x:0,y:0},X=e=>{let t=m.getBoundingClientRect();return{u:(e.clientX-t.left)/t.width,v:1-(e.clientY-t.top)/t.height}};m.addEventListener(`pointerdown`,e=>{if(H.drag)return;m.setPointerCapture(e.pointerId),H.drag=!0,H.settling=!1,m.classList.add(`drag`);let t=X(e);H.x=G(t.u),H.y=G(t.v),J={x:t.u,y:t.v,t:performance.now()},Y={x:0,y:0},q()}),m.addEventListener(`pointermove`,e=>{if(!H.drag)return;let t=X(e),n=performance.now(),r=Math.max(1,n-J.t)/1e3;Y={x:.7*((t.u-J.x)/r)+.3*Y.x,y:.7*((t.v-J.y)/r)+.3*Y.y},J={x:t.u,y:t.v,t:n},H.x=G(t.u),H.y=G(t.v),q()});var Z=()=>{H.drag&&(H.drag=!1,m.classList.remove(`drag`),H.tx=f(U,W,H.x+K(Y.x*L)/L),H.ty=f(U,W,H.y+K(Y.y*R)/R),H.vx=Y.x,H.vy=Y.y,H.settling=!_,_&&(H.x=H.tx,H.y=H.ty,q()))};m.addEventListener(`pointerup`,Z),m.addEventListener(`pointercancel`,Z),g.addEventListener(`keydown`,e=>{let t=e.shiftKey?.1:.03,n=!0;e.key===`ArrowLeft`?H.x-=t:e.key===`ArrowRight`?H.x+=t:e.key===`ArrowUp`?H.y+=t:e.key===`ArrowDown`?H.y-=t:n=!1,n&&(e.preventDefault(),H.settling=!1,H.x=f(U,W,H.x),H.y=f(U,W,H.y),q(),_&&(F(600),I()))});var Q=new ne;Q.connect(document);var $=!0;new IntersectionObserver(([e])=>{$=e.isIntersecting}).observe(m),F(_?8e3:4e3),q(),I(),_||E.setAnimationLoop(()=>{if(Q.update(),!$||document.hidden)return;let e=Math.min(1/30,Q.getDelta());if(H.settling){let t=2*Math.sqrt(70);H.vx+=(70*(H.tx-H.x)-t*H.vx)*e,H.vy+=(70*(H.ty-H.y)-t*H.vy)*e,H.x+=H.vx*e,H.y+=H.vy*e,Math.hypot(H.tx-H.x,H.ty-H.y)<1e-4&&Math.hypot(H.vx,H.vy)<.001&&(H.settling=!1),q()}F(60),I()});