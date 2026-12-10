import{B as e,D as t,E as n,F as r,G as i,H as ee,I as a,L as o,O as s,P as c,U as te,Y as ne,_ as re,a as l,at as ie,b as ae,dt as u,lt as oe,m as se,nt as d,pt as ce,r as le,t as ue,tt as f,ut as de}from"./three.module.Bqvcjmgr.js";import{t as p}from"./gsap.DRoLVGD_.js";import{t as m}from"./ScrollTrigger.Bk1bqGcQ.js";import{t as fe}from"./reveal._uWEb8zn.js";import{r as pe}from"./gl.BdkHLemt.js";var h=class e extends a{constructor(){let t=e.SkyShader,n=new d({name:t.name,uniforms:oe.clone(t.uniforms),vertexShader:t.vertexShader,fragmentShader:t.fragmentShader,side:1,depthWrite:!1});super(new l(1,1,1),n),this.isSky=!0}};h.SkyShader={name:`SkyShader`,uniforms:{turbidity:{value:2},rayleigh:{value:1},mieCoefficient:{value:.005},mieDirectionalG:{value:.8},sunPosition:{value:new u},cloudScale:{value:2e-4},cloudSpeed:{value:2e-5},cloudCoverage:{value:.4},cloudDensity:{value:.4},cloudElevation:{value:.5},showSunDisc:{value:1},time:{value:0}},vertexShader:`
		uniform vec3 sunPosition;
		uniform float rayleigh;
		uniform float turbidity;
		uniform float mieCoefficient;

		varying vec3 vWorldPosition;
		varying vec3 vSunDirection;
		varying float vSunfade;
		varying vec3 vBetaR;
		varying vec3 vBetaM;
		varying float vSunE;

		// constants for atmospheric scattering
		const float e = 2.71828182845904523536028747135266249775724709369995957;
		const float pi = 3.141592653589793238462643383279502884197169;

		// wavelength of used primaries, according to preetham
		const vec3 lambda = vec3( 680E-9, 550E-9, 450E-9 );
		// this pre-calculation replaces older TotalRayleigh(vec3 lambda) function:
		// (8.0 * pow(pi, 3.0) * pow(pow(n, 2.0) - 1.0, 2.0) * (6.0 + 3.0 * pn)) / (3.0 * N * pow(lambda, vec3(4.0)) * (6.0 - 7.0 * pn))
		const vec3 totalRayleigh = vec3( 5.804542996261093E-6, 1.3562911419845635E-5, 3.0265902468824876E-5 );

		// mie stuff
		// K coefficient for the primaries
		const float v = 4.0;
		const vec3 K = vec3( 0.686, 0.678, 0.666 );
		// MieConst = pi * pow( ( 2.0 * pi ) / lambda, vec3( v - 2.0 ) ) * K
		const vec3 MieConst = vec3( 1.8399918514433978E14, 2.7798023919660528E14, 4.0790479543861094E14 );

		// earth shadow hack
		// cutoffAngle = pi / 1.95;
		const float cutoffAngle = 1.6110731556870734;
		const float steepness = 1.5;
		const float EE = 1000.0;

		float sunIntensity( float zenithAngleCos ) {
			zenithAngleCos = clamp( zenithAngleCos, -1.0, 1.0 );
			return EE * max( 0.0, 1.0 - pow( e, -( ( cutoffAngle - acos( zenithAngleCos ) ) / steepness ) ) );
		}

		vec3 totalMie( float T ) {
			float c = ( 0.2 * T ) * 10E-18;
			return 0.434 * c * MieConst;
		}

		void main() {

			vec4 worldPosition = modelMatrix * vec4( position, 1.0 );
			vWorldPosition = worldPosition.xyz;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			gl_Position.z = gl_Position.w; // set z to camera.far

			vSunDirection = normalize( sunPosition );

			vSunE = sunIntensity( vSunDirection.y );

			vSunfade = 1.0 - clamp( 1.0 - exp( ( sunPosition.y / 450000.0 ) ), 0.0, 1.0 );

			float rayleighCoefficient = rayleigh - ( 1.0 * ( 1.0 - vSunfade ) );

			// extinction (absorption + out scattering)
			// rayleigh coefficients
			vBetaR = totalRayleigh * rayleighCoefficient;

			// mie coefficients
			vBetaM = totalMie( turbidity ) * mieCoefficient;

		}`,fragmentShader:`
		varying vec3 vWorldPosition;
		varying vec3 vSunDirection;
		varying vec3 vBetaR;
		varying vec3 vBetaM;
		varying float vSunE;

		uniform float mieDirectionalG;
		uniform float cloudScale;
		uniform float cloudSpeed;
		uniform float cloudCoverage;
		uniform float cloudDensity;
		uniform float cloudElevation;
		uniform float showSunDisc;
		uniform float time;

		// gradient at a lattice corner; sinless hash so every GPU produces the same clouds
		vec2 gradient( vec2 i ) {
			vec3 p = fract( i.xyx * vec3( 0.1031, 0.1030, 0.0973 ) );
			p += dot( p, p.yzx + 33.33 );
			return fract( ( p.xx + p.yz ) * p.zy ) * 2.0 - 1.0;
		}

		// 2D gradient noise: isotropic lobes like Perlin at value-noise cost
		float noise( vec2 p ) {
			vec2 i = floor( p );
			vec2 f = fract( p );
			vec2 u = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 ); // quintic fade
			float a = dot( gradient( i ), f );
			float b = dot( gradient( i + vec2( 1.0, 0.0 ) ), f - vec2( 1.0, 0.0 ) );
			float c = dot( gradient( i + vec2( 0.0, 1.0 ) ), f - vec2( 0.0, 1.0 ) );
			float d = dot( gradient( i + vec2( 1.0, 1.0 ) ), f - vec2( 1.0, 1.0 ) );
			return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y ) * 1.6; // ~[-1,1]
		}

		// fbm; per-octave drift makes clouds billow instead of scrolling as a rigid stamp
		float fbm( vec2 p, float drift ) {
			float result = 0.0;
			float amplitude = 1.0;
			for ( int i = 0; i < 4; i ++ ) {
				result += amplitude * noise( p );
				amplitude *= 0.5;
				p = p * 2.0 + drift;
			}
			return result;
		}

		// constants for atmospheric scattering
		const float pi = 3.141592653589793238462643383279502884197169;

		const float n = 1.0003; // refractive index of air
		const float N = 2.545E25; // number of molecules per unit volume for air at 288.15K and 1013mb (sea level -45 celsius)

		// optical length at zenith for molecules
		const float rayleighZenithLength = 8.4E3;
		const float mieZenithLength = 1.25E3;
		// 66 arc seconds -> degrees, and the cosine of that
		const float sunAngularDiameterCos = 0.999956676946448443553574619906976478926848692873900859324;

		// 3.0 / ( 16.0 * pi )
		const float THREE_OVER_SIXTEENPI = 0.05968310365946075;
		// 1.0 / ( 4.0 * pi )
		const float ONE_OVER_FOURPI = 0.07957747154594767;

		float rayleighPhase( float cosTheta ) {
			return THREE_OVER_SIXTEENPI * ( 1.0 + pow( cosTheta, 2.0 ) );
		}

		float hgPhase( float cosTheta, float g ) {
			float g2 = pow( g, 2.0 );
			float inverse = 1.0 / pow( 1.0 - 2.0 * g * cosTheta + g2, 1.5 );
			return ONE_OVER_FOURPI * ( ( 1.0 - g2 ) * inverse );
		}

		void main() {

			vec3 direction = normalize( vWorldPosition - cameraPosition );

			// optical length
			// cutoff angle at 90 to avoid singularity in next formula.
			float zenithAngle = acos( max( 0.0, direction.y ) );
			float inverse = 1.0 / ( cos( zenithAngle ) + 0.15 * pow( 93.885 - ( ( zenithAngle * 180.0 ) / pi ), -1.253 ) );
			float sR = rayleighZenithLength * inverse;
			float sM = mieZenithLength * inverse;

			// combined extinction factor
			vec3 Fex = exp( -( vBetaR * sR + vBetaM * sM ) );

			// in scattering
			float cosTheta = dot( direction, vSunDirection );

			float rPhase = rayleighPhase( cosTheta * 0.5 + 0.5 );
			vec3 betaRTheta = vBetaR * rPhase;

			float mPhase = hgPhase( cosTheta, mieDirectionalG );
			vec3 betaMTheta = vBetaM * mPhase;

			vec3 Lin = pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * ( 1.0 - Fex ), vec3( 1.5 ) );
			Lin *= mix( vec3( 1.0 ), pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * Fex, vec3( 1.0 / 2.0 ) ), clamp( pow( 1.0 - vSunDirection.y, 5.0 ), 0.0, 1.0 ) );

			// nightsky
			float theta = acos( direction.y ); // elevation --> y-axis, [-pi/2, pi/2]
			float phi = atan( direction.z, direction.x ); // azimuth --> x-axis [-pi/2, pi/2]
			vec2 uv = vec2( phi, theta ) / vec2( 2.0 * pi, pi ) + vec2( 0.5, 0.0 );
			vec3 L0 = vec3( 0.1 ) * Fex;

			// composition + solar disc
			float sundisc = clamp( ( cosTheta - sunAngularDiameterCos ) * 50000.0, 0.0, 1.0 ) * showSunDisc;
			vec3 sundiscColor = ( 760.0 * sundisc ) * min( vSunE * Fex, 80.0 );

			vec3 texColor = ( Lin + L0 ) * 0.04 + sundiscColor + vec3( 0.0, 0.0003, 0.00075 );

			// Clouds
			if ( direction.y > 0.0 && cloudCoverage > 0.0 ) {

				// Project to cloud plane (higher elevation = clouds appear lower/closer)
				float elevation = mix( 1.0, 0.1, cloudElevation );
				vec2 cloudUV = direction.xz / ( direction.y * elevation );
				cloudUV *= cloudScale;
				cloudUV += time * cloudSpeed;

				// Cloud density field
				float evolve = time * cloudSpeed * 300.0;
				float cloudNoise = clamp( fbm( cloudUV * 1000.0, evolve ) * 0.7 + 0.5, 0.0, 1.0 );

				// Large-scale coverage variation: clear gaps next to dense banks
				float region = noise( cloudUV * 300.0 ) * 0.37 + 0.5;
				float cov = clamp( cloudCoverage + ( region - 0.5 ) * 0.6, 0.0, 1.0 );

				// Carve clouds where noise rises above the coverage level
				float threshold = 1.0 - cov;
				float cloudMask = smoothstep( threshold, threshold + 0.3, cloudNoise );

				// Fade clouds near horizon (adjusted by elevation)
				float horizonFade = smoothstep( 0.0, 0.03 + 0.06 * cloudElevation, direction.y );
				cloudMask *= horizonFade;

				// Cloud lighting from the sky's own radiance
				float dayFactor = smoothstep( -0.08, 0.3, vSunDirection.y );
				vec3 sunColor = vSunE * Fex * 0.22 * 0.04; // 0.22 ~ albedo/pi, 0.04 = exposure; the aerial composite adds the eye-leg extinction
				vec3 skyAmbient = Lin * 0.04 + vec3( 0.0, 0.0003, 0.00075 );

				// Beer-powder self-shadow from the sampled density
				float depth = max( 0.0, cloudNoise - threshold );
				float beer = exp( depth * -4.0 );
				float powder = 1.0 - beer * beer; // beer*beer == exp(-8*depth)
				float shade = mix( 0.45, 1.0, clamp( beer * powder * 2.6, 0.0, 1.0 ) ); // 2.6 = 1/0.385, normalizes beer*powder peak to 1

				// Henyey-Greenstein forward lobe ( g = 0.7 ): silver lining on rims toward the sun
				float silver = clamp( 0.51 / pow( 1.49 - cosTheta * 1.4, 1.5 ), 0.0, 3.0 ); // 0.51=1-g^2, 1.49=1+g^2, 1.4=2g
				float edge = cloudMask * ( 1.0 - cloudMask ) * 4.0;

				vec3 cloudColor = skyAmbient + sunColor * shade;
				cloudColor += sunColor * silver * edge * 0.6;
				cloudColor *= max( dayFactor, 0.03 );

				// Cloud opacity via Beer's law: density sets how solid the clouds get
				float alpha = ( 1.0 - exp( depth * cloudDensity * -12.0 ) ) * horizonFade;

				// Occlude the sun disc/glow behind opaque cloud
				texColor -= L0 * 0.04 * alpha;

				// Composite through the atmosphere so distant clouds dissolve into haze
				vec3 cloudAerial = mix( texColor, cloudColor, Fex );
				texColor = mix( texColor, cloudAerial, alpha );

			}

			gl_FragColor = vec4( texColor, 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`},p.registerPlugin(m);var g=document.querySelector(`.s7`),_=g.querySelector(`.s7-c`),me=g.querySelector(`[data-elev]`),he=pe();fe(g.querySelector(`[data-reveal]`),{delay:.3,stagger:.1,duration:1.4});var v;try{v=new le({canvas:_,antialias:!0,powerPreference:`high-performance`})}catch{throw g.classList.add(`no-gl`),Error(`no webgl`)}v.toneMapping=4,v.toneMappingExposure=.55,v.setPixelRatio(Math.min(devicePixelRatio,1.75));var y=new f,b=new te(42,1,.5,2e3),x=new h;x.scale.setScalar(1800),y.add(x);var S=x.material.uniforms;S.turbidity.value=8,S.rayleigh.value=1.6,S.mieCoefficient.value=.005,S.mieDirectionalG.value=.82,S.cloudCoverage&&(S.cloudCoverage.value=.22,S.cloudDensity.value=.35);var C=new a(new i(1600,1600),new e({color:2826264,roughness:.95}));C.rotation.x=-Math.PI/2,y.add(C);var w=new re(0xffc48a,2.4);y.add(w,w.target);var T=new t(9417440,2825492,.55);y.add(T);var E=14,D=56,O=2.05,ge=4.2,_e=9,ve=new l(1.9699999999999998,.06,ge),ye=new e({color:1581882,metalness:.55,roughness:.22,envMapIntensity:1.2}),k=new s(ve,ye,784),A=new se(.09,.09,D*O,8);A.rotateZ(Math.PI/2);var be=new l(.16,1.9,.16),j=new e({color:5986130,metalness:.6,roughness:.5}),M=new s(be,j,112);y.add(k,M);var N=e=>14-e*_e,P=new r,F=new ne,I=new ae,L=new u,xe=new u(1,1,1);for(let e=0;e<E;e++){let t=new a(A,j);t.position.set(0,2,N(e)),y.add(t);for(let t=0;t<8;t++)P.makeTranslation(-56*O/2+(t+.5)*(D*O/8),.95,N(e)),M.setMatrixAt(e*8+t,P)}var R=new Float32Array(E),z=new Float32Array(E),Se=()=>{for(let e=0;e<E;e++){I.set(R[e]*z[e],0,0),F.setFromEuler(I);for(let t=0;t<D;t++)L.set(-56*O/2+(t+.5)*O,2.12,N(e)),P.compose(L,F,xe),k.setMatrixAt(e*D+t,P)}k.instanceMatrix.needsUpdate=!0},B=new f,V=new a(new ie(26,24,16),new o({color:0xffb36b,toneMapped:!1}));B.add(V);var Ce=new o({color:0}),H=new ce(2,2,{type:n}),we=new ee(-1,1,1,-1,0,1),U=new d({uniforms:{tOcc:{value:H.texture},sunUv:{value:new de(.5,.5)},strength:{value:0}},vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,fragmentShader:`varying vec2 vUv; uniform sampler2D tOcc; uniform vec2 sunUv; uniform float strength;
      void main(){ const int N = 72; vec2 tc = vUv; vec2 d = (vUv - sunUv) * (0.94 / float(N)); float ill = 1.0; vec3 c = vec3(0.);
        for (int i = 0; i < N; i++) { tc -= d; c += texture2D(tOcc, tc).rgb * ill * 0.06; ill *= 0.968; }
        gl_FragColor = vec4(c * strength, 1.0); }`,blending:2,depthTest:!1,depthWrite:!1,toneMapped:!1}),Te=new a(new i(2,2),U),W=new f;W.add(Te);var Ee=new ue(v),G=new f,K=new h;K.scale.setScalar(1e3),G.add(K);var q=null,J=-99,Y={elev:8,dolly:0},X=new u,De=()=>{let e=c.degToRad(Y.elev),t=c.degToRad(-14);X.set(Math.sin(t)*Math.cos(e),Math.sin(e),-Math.cos(t)*Math.cos(e)).normalize(),S.sunPosition.value.copy(X),w.position.copy(X).multiplyScalar(200),w.intensity=.8+2.4*c.smoothstep(Y.elev,0,8),w.color.setHSL(.07+Y.elev*.002,1,.6+Y.elev*.008),T.intensity=.25+Y.elev*.025,v.toneMappingExposure=.16+Y.elev*.012,V.position.copy(X).multiplyScalar(900);let n=-(Math.PI/2-e),r=-c.degToRad(60);for(let e=0;e<E;e++)R[e]=Math.max(r,n);me.textContent=`${Y.elev.toFixed(1)}°`,Math.abs(J-Y.elev)>.8&&(K.material.uniforms.sunPosition.value.copy(X),Object.assign(K.material.uniforms.turbidity,{value:6}),q?.dispose(),q=Ee.fromScene(G),y.environment=q.texture,J=Y.elev)},Z=()=>innerWidth<760,Oe=()=>{let e=_.clientWidth,t=_.clientHeight;v.setSize(e,t,!1),b.aspect=e/t,b.fov=Z()?58:40,b.updateProjectionMatrix(),H.setSize(Math.max(2,Math.floor(e/3)),Math.max(2,Math.floor(t/3)))};Oe(),addEventListener(`resize`,Oe);var Q=new u,$=()=>{let e=Z();b.position.set(e?4:9,7.5-Y.dolly*1.5,52-Y.dolly*12),b.lookAt(e?-2:-5,4.5,-160),De(),Se(),v.setRenderTarget(null),v.autoClear=!0,v.render(y,b),v.setRenderTarget(H),v.setClearColor(0,1),v.clear(),v.autoClear=!1,v.render(B,b),x.visible=!1;let t=y.environment;y.overrideMaterial=Ce,y.environment=null,v.render(y,b),y.overrideMaterial=null,x.visible=!0,y.environment=t,Q.copy(V.position).project(b),U.uniforms.sunUv.value.set(Q.x*.5+.5,Q.y*.5+.5);let n=+(Q.z<1);U.uniforms.strength.value=n*(.7+(8-Y.elev)*.08),v.setRenderTarget(null),v.render(W,we),v.autoClear=!0};if(he)z.fill(1),Y.dolly=1,Y.elev=4,$(),addEventListener(`resize`,$);else{p.to(Y,{dolly:1,duration:3,ease:`expo.out`});for(let e=0;e<E;e++){let t={v:0};p.to(t,{v:1,duration:1.4,delay:.3+e*.09,ease:`back.out(1.3)`,onUpdate:()=>{z[e]=t.v}})}m.create({trigger:g,start:`top top`,end:`bottom bottom`,scrub:1,onUpdate:e=>{Y.elev=8-e.progress*7.2}});let e=!0;new IntersectionObserver(([t])=>{e=t.isIntersecting}).observe(g),p.ticker.add(()=>{e&&!document.hidden&&(S.time&&(S.time.value+=.016),$())})}