import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

const canvas = document.querySelector('#world');
const scene = new THREE.Scene();
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
renderer.setClearColor(0x91adc1, 1);
const camera = new THREE.PerspectiveCamera(54, 1, .1, 420);
scene.fog = new THREE.FogExp2(0x7c91a6, .0032);

const hemi = new THREE.HemisphereLight(0xe6f4ff, 0x263b50, 1.92); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xdaf1ff, 3.05); sun.position.set(-54, 78, -88); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -125; sun.shadow.camera.right = 125; sun.shadow.camera.top = 125; sun.shadow.camera.bottom = -125; sun.shadow.normalBias = .035; sun.shadow.bias = -.00015; sun.shadow.radius = 4.5; scene.add(sun);
const fill = new THREE.DirectionalLight(0x83c8ff, 1.02); fill.position.set(45, 28, 50); scene.add(fill);
scene.environment = null;
const sky = new THREE.Mesh(new THREE.SphereGeometry(380, 32, 18), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uNight: { value: 0 } }, vertexShader: 'varying vec3 vPos; void main(){vPos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}', fragmentShader: 'varying vec3 vPos; uniform float uNight; void main(){float h=normalize(vPos).y; vec3 top=mix(vec3(.10,.20,.36),vec3(.018,.035,.10),uNight);vec3 mid=mix(vec3(.58,.76,.88),vec3(.12,.18,.34),uNight);vec3 low=mix(vec3(.82,.88,.92),vec3(.07,.12,.22),uNight);float t=smoothstep(-.05,.82,h);vec3 c=mix(low,mid,smoothstep(-.18,.18,h));c=mix(c,top,t);float glow=exp(-pow((h+.025)*9.0,2.0));c+=vec3(.20,.65,.95)*glow*(1.0-uNight)*.28;gl_FragColor=vec4(c,1.0);}' })); scene.add(sky);
const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.MeshBasicMaterial({ color: 0xbfe2ff })); sunDisc.position.set(-82, 25, -140); scene.add(sunDisc);

const mats = {};
const mat = (name,color,roughness=.7,metalness=0,extra={}) => mats[name] ||= new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const asphalt = mat('asphalt',0x303743,.92), sidewalk=mat('walk',0xaca8a0,.9), curb=mat('curb',0xd1c3b4,.8), sand=mat('sand',0xdab88e,.95), grass=mat('grass',0x536d61,.98), whiteLine=mat('line',0xf3e9d8,.68), yellowLine=mat('yellow',0xf6c86f,.55), darkGlass=mat('glass',0x385366,.22,.52), windowLit=mat('litWindow',0xffb98a,.28,0,{emissive:0xff863b,emissiveIntensity:.75}), neonPink=mat('pink',0xff55ad,.32,.05,{emissive:0xff168b,emissiveIntensity:2.4}), neonCyan=mat('cyan',0x48e5ed,.3,.05,{emissive:0x15bdd4,emissiveIntensity:2.4}), neonGold=mat('gold',0xffc56a,.38,0,{emissive:0xff7726,emissiveIntensity:1.55});
const boxGeo = new THREE.BoxGeometry(1,1,1); const sphereGeo=new THREE.SphereGeometry(1,12,8); const cylGeo=new THREE.CylinderGeometry(.13,.16,1,8);
function addBox(parent,x,y,z,sx,sy,sz,material,opts={}){const m=new THREE.Mesh(boxGeo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=opts.cast!==false;m.receiveShadow=opts.receive!==false;parent.add(m);return m;}
function addGroup(parent,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;}
function addPlane(x,z,w,d,material,y=.01){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),material);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m;}

// Coastal district: ocean, pale sand, boardwalk, avenues and a small downtown grid.
const water = new THREE.Mesh(new THREE.PlaneGeometry(560,300,1,1),new THREE.ShaderMaterial({uniforms:{uTime:{value:0},uNight:{value:0}},vertexShader:'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform float uTime;uniform float uNight;varying vec2 vUv;void main(){float a=sin(vUv.x*410.0+uTime*1.1+sin(vUv.y*60.0))*sin(vUv.y*290.0-uTime*.7);float b=sin(vUv.x*170.0-uTime*.45+vUv.y*120.0);float gl=pow(max(0.0,a*b),7.0);vec3 c=mix(vec3(.025,.38,.58),vec3(.018,.075,.16),uNight);c+=vec3(.42,.68,.82)*gl*.25;float horizon=smoothstep(.35,.8,vUv.y);c=mix(c,c+vec3(.08,.16,.24),horizon*.22);gl_FragColor=vec4(c,1.0);}' }));
water.rotation.x=-Math.PI/2;water.position.set(0,-.18,-192);water.receiveShadow=true;scene.add(water);
addPlane(0,-71,500,91,sand,-.08);addPlane(0,-42,500,12,mat('boardwalk',0x89715f,.88),.015);addPlane(0,-31,500,9,asphalt,.02);addPlane(0,-20,500,10,sidewalk,.018);
// Coastal drive lane markings
for(let x=-245;x<250;x+=13){addBox(scene,x,.035,-31,6,.035,.16,yellowLine,{cast:false});}
for(let x=-245;x<250;x+=8){addBox(scene,x,.038,-26.1,3.8,.025,.11,whiteLine,{cast:false});}
// Sand beach texture patches and beach umbrellas
for(let i=0;i<34;i++){const x=-105+(i*37%210),z=-90+(i*19%34);const parasol=addGroup(scene,x,0,z);const pole=new THREE.Mesh(cylGeo,mat('umbPole',0xf4eadc,.8));pole.position.y=1.05;parasol.add(pole);const canopy=new THREE.Mesh(new THREE.ConeGeometry(1.55,.65,10),mat('umbrella'+i,[0xff788d,0xf3d079,0x52d4d0,0xf4ece1][i%4],.66));canopy.position.y=1.68;canopy.castShadow=true;parasol.add(canopy);addBox(scene,x,0,z,2.2,.12,1.1,mat('towel'+i,[0x57b8b2,0xf28a91,0xf1dfbd][i%3],.9),{cast:false});}

// Road grid with sidewalks, marked crossings, palms and street furniture.
const roadXs=[-88,-48,-8,32,72,112]; const roadZs=[-5,35,75];
for(const x of roadXs){addPlane(x,34,11,245,asphalt,.018);addPlane(x-7,34,3,245,sidewalk,.02);addPlane(x+7,34,3,245,sidewalk,.02);for(let z=-86;z<155;z+=11){addBox(scene,x,.038,z, .14,.025,4.4,whiteLine,{cast:false});}for(let z=-90;z<150;z+=40){for(let i=-3;i<=3;i++){addBox(scene,x+i*.55,.039,z, .26,.028,5.5,whiteLine,{cast:false});}}}
for(const z of roadZs){addPlane(5,z,250,11,asphalt,.019);addPlane(5,z-7,250,3,sidewalk,.02);addPlane(5,z+7,250,3,sidewalk,.02);for(let x=-114;x<136;x+=11){addBox(scene,x,.04,z,4.4,.025,.14,whiteLine,{cast:false});}for(let x=-110;x<130;x+=40){for(let i=-3;i<=3;i++)addBox(scene,x,.04,z+i*.55,5.5,.025,.25,whiteLine,{cast:false});}}
// Park greens and boardwalk promenade
addPlane(-126,25,48,185,grass,.012);addPlane(137,23,33,190,grass,.012);

// Palm tree with textured-looking segmented trunk and clustered fronds.
const trunkMat=mat('palmTrunk',0x8c6650,.85), leafMats=[mat('leafA',0x397c6b,.8),mat('leafB',0x4c927b,.8),mat('leafC',0x275f5d,.85)];
function makePalm(x,z,scale=1){const g=addGroup(scene,x,0,z);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2*scale,.34*scale,5.8*scale,9),trunkMat);trunk.position.y=2.9*scale;trunk.rotation.z=-.045;trunk.castShadow=true;g.add(trunk);for(let k=0;k<8;k++){const a=k*Math.PI/4;const fr=new THREE.Mesh(new THREE.ConeGeometry(.29*scale,4.5*scale,5),leafMats[k%3]);fr.position.set(Math.sin(a)*1.58*scale,5.65*scale+Math.cos(a)*.25,Math.cos(a)*1.58*scale);fr.rotation.z=Math.cos(a)*1.22;fr.rotation.x=Math.sin(a)*1.22;fr.rotation.y=a;fr.castShadow=true;g.add(fr);}const glow=new THREE.PointLight(0xffad81,.42,8);glow.position.y=4.2;g.add(glow);return g;}
for(let x=-105;x<=125;x+=20){makePalm(x,-19,1.05);makePalm(x,-43,.95);}
for(let z=-10;z<125;z+=23){makePalm(-121,z,.9);makePalm(135,z,.92);}

// Architecture: art-deco hotels by the water; colorful shops and taller downtown towers.
const facadePalette=[0xffd2b2,0xf2bc9e,0xc8d7d1,0xe7d7bd,0x87a9ac,0xd7b8ac,0xa9bbc0,0xf0c7ae];
function makeBuilding(x,z,w,d,h,kind='city',seed=0){const g=addGroup(scene,x,0,z);const color=facadePalette[(seed*7+Math.abs(x+z))%facadePalette.length|0];const wall=mat('facade'+color,color,.82);const base=addBox(g,0,h/2,0,w,h,d,wall);base.castShadow=true;
  // side pilasters and floor slabs for clear architectural depth
  if(kind==='deco'){for(let y=2.8;y<h-1;y+=3.1){addBox(g,0,y,d/2+.055,w+.2,.14,.16,mat('trim'+seed,0xf1d1b6,.65));}for(let xw=-w/2+1.1;xw<w/2-1;xw+=2.25){for(let y=2.3;y<h-1;y+=2.55){addBox(g,xw,y,d/2+.1,1.1,1.6,.12, darkGlass);addBox(g,xw,y+.9,d/2+.17,1.2,.08,.08,curb);}}const crown=addBox(g,0,h+.25,0,w+1,.5,d+.7,mat('roof'+seed,0xf4c6a9,.72));if(seed%2===0){const sign=addBox(g,0,h*.72,d/2+.17,w*.57,.32,.12,neonPink);sign.material=neonPink;} }
  else {const step=kind==='tower'?3.2:3.05;for(let y=1.8;y<h-1;y+=step){for(let xx=-w/2+1.2;xx<w/2-.6;xx+=kind==='tower'?2.65:2.45){const win=addBox(g,xx,y,d/2+.04,kind==='tower'?1.65:1.5,1.7,.1,((seed*13+Math.floor(y*3)+Math.floor(xx*2))%6===0)?windowLit:darkGlass,{cast:false});win.material=win.material;}}for(let xw=-w/2;xw<=w/2;xw+=3.2)addBox(g,xw,h*.52,d/2+.1,.12,h*.96,.14,mat('mullion'+seed,0xddd4cb,.5));if(kind==='tower'){const roof=addBox(g,0,h+.3,0,w*.45,.6,d*.48,mat('roofTop'+seed,0x283642,.4,.35));addBox(g,0,h+1.1,0,.2,1.8,.2,neonCyan,{cast:false});}}
  // storefront windows and individual shop signs facing the street
  if(kind==='shop'||kind==='hotel'){addBox(g,0,1.55,d/2+.14,w*.78,2.55,.16,darkGlass);addBox(g,0,3.1,d/2+.25,w*.63,.36,.15,seed%2?neonCyan:neonPink,{cast:false});}
  g.userData={x,z,w,d,h,kind};return g;}
// Beachfront art deco strip
for(let i=0;i<12;i++){const x=-105+i*19;makeBuilding(x,-9,14,9,12+(i%3)*3,'deco',i);}
// Grid blocks: shops on avenue corners, mid-rise and glass towers farther inland.
for(let ix=0;ix<roadXs.length-1;ix++){for(let iz=0;iz<roadZs.length;iz++){const x=(roadXs[ix]+roadXs[ix+1])/2,z=roadZs[iz]+(iz===0?18:18);const w=24+(ix%2)*2,d=24;const kind=(ix===2&&iz===1)||(ix===3&&iz===1)?'tower':((ix+iz)%3===0?'shop':'city');makeBuilding(x,z,w,d,kind==='tower'?42+ix*3:(kind==='shop'?9+ix%2*4:18+(ix+iz)%3*4),kind,ix*4+iz);}}
// Far skyline silhouettes
for(let i=0;i<19;i++){const x=-150+i*17,z=137+(i%3)*13,w=10+(i*7%8),h=25+(i*17%48);makeBuilding(x,z,w,12,h,'tower',i+11);}
// Neon diners / gas forecourt and premium showroom destination
function storefront(x,z,name,color){const g=addGroup(scene,x,0,z);addBox(g,0,2.8,0,16,5.6,10,mat('shopWall'+name,0x242c3a,.65));addBox(g,0,5.7,0,17,.4,11,mat('awning'+name,0xf3b7a3,.65));addBox(g,0,2.1,5.08,11,2.7,.15,darkGlass);for(let i=-1;i<=1;i++)addBox(g,i*3.8,2.1,5.18,.08,2.7,.12,curb);const sign=addBox(g,0,4.7,5.2,12,.55,.16,color,{cast:false});sign.material=color;addBox(g,-6,.25,0,.2,.4,10,curb);g.userData.name=name;}
storefront(-22,53,'PALM MOTEL',neonPink);storefront(18,53,'LUCKY STAR',neonCyan);storefront(91,13,'SUNSET FUEL',neonGold);
const showroom=addGroup(scene,90,0,91);addBox(showroom,0,5,0,30,10,19,mat('showroomStone',0xe8c5a9,.62));addBox(showroom,0,4.2,9.58,22,6.8,.2,mat('showroomGlass',0x2d6171,.16,.52));for(let x=-9;x<=9;x+=6)addBox(showroom,x,4.2,9.75,.12,6.8,.12,curb);addBox(showroom,0,9.4,9.7,15,.55,.18,neonCyan,{cast:false});addBox(showroom,0,10.5,0,8,1,6,mat('showroomRoof',0x32424f,.45,.2));addPlane(90,105,46,22,mat('showroomLot',0x62636a,.75),.03);for(let x=74;x<108;x+=5)addBox(scene,x,.05,114,3,.03,.13,whiteLine,{cast:false});

// Streetscape details: lamps, traffic lights, benches, hydrants and signs.
const lampGlow=mat('lampGlow',0xffd7a0,.25,0,{emissive:0xffa957,emissiveIntensity:2.1});
function makeLamp(x,z){const g=addGroup(scene,x,0,z);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,5,8),mat('lampPole',0x303844,.42,.55));pole.position.y=2.5;g.add(pole);addBox(g,.65,4.9,0,1.4,.12,.18,mat('lampArm',0x343b45,.5,.5));addBox(g,1.25,4.75,0,.42,.14,.4,lampGlow,{cast:false});const light=new THREE.PointLight(0xffbd83,.32,13);light.position.set(1.2,4.6,0);g.add(light);}
for(let x=-112;x<=125;x+=20){makeLamp(x,-23);makeLamp(x,-39);}for(let z=-6;z<119;z+=20){makeLamp(-53,z-7);makeLamp(37,z-7);}
function bench(x,z,rot=0){const g=addGroup(scene,x,0,z);g.rotation.y=rot;addBox(g,0,.55,0,2.3,.12,.65,mat('benchWood',0x916a57,.83));addBox(g,0,.95,-.25,2.3,.75,.12,mat('benchBack',0x916a57,.83));for(const xx of [-.8,.8]){addBox(g,xx,.28,0,.1,.55,.1,mat('benchLeg',0x333d48,.42,.65));}}
for(let x=-95;x<125;x+=36){bench(x,-17);bench(x,-46);}
function trafficLight(x,z){const g=addGroup(scene,x,0,z);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,5,8),mat('signalPole',0x343c47,.5,.45));pole.position.y=2.5;g.add(pole);addBox(g,.75,5,0,1.55,.12,.13,mat('signalArm',0x343c47,.5,.45));addBox(g,1.48,4.5,0,.45,1.1,.4,mat('signalBody',0x1d2531,.38,.4));for(let i=0;i<3;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),mat('signal'+i,[0xff5555,0xffd564,0x63e5a1][i],.25,0,{emissive:[0xff2020,0xffae24,0x27db85][i],emissiveIntensity:.55}));l.position.set(1.48,4.82-i*.32,.23);g.add(l);}}
for(const x of roadXs)for(const z of roadZs)trafficLight(x+7,z+7);

// Vehicle construction: recognizable six-color bodywork, glass cabin and independent rolling wheels.
const vehicleSpecs=[
 {name:'SCARLET GT',color:0xc92838,type:'sport',x:-8,z:20,yaw:0},
 {name:'NIGHTFALL',color:0x101923,type:'luxury',x:3,z:17,yaw:0},
 {name:'PALMETTO',color:0x597c60,type:'suv',x:-48,z:11,yaw:Math.PI/2},
 {name:'DAYBREAK',color:0xd9d3c4,type:'sedan',x:31,z:76,yaw:0},
 {name:'UNIT 07',color:0x202c3b,type:'police',x:72,z:29,yaw:Math.PI},
];
const vehicles=[];const rubber=mat('rubber',0x11151c,.85),wheelMetal=mat('wheelMetal',0xb7bdc2,.24,.8),headMat=mat('headlamp',0xfff0cc,.23,0,{emissive:0xffdf9a,emissiveIntensity:1.25}),tailMat=mat('tailLamp',0xf42740,.25,0,{emissive:0xff0a31,emissiveIntensity:1.2});
function createCar(spec,ai=false){const root=addGroup(scene,spec.x,0,spec.z);root.rotation.y=spec.yaw||0;const g=addGroup(root);const isSuv=spec.type==='suv',isSport=spec.type==='sport';const length=isSport?4.5:4.7,width=isSuv?2.08:1.9,height=isSuv?1.62:1.25;const paint=mat('paint'+spec.name,spec.color,.23,.7,{metalness:.72});
  addBox(g,0,.57,0,width,height*.47,length,paint);addBox(g,0,.97,-.08,width*.88,.3,length*.58,paint);const cab=addBox(g,0,1.22,-.13,width*.76,isSuv?.64:.52,length*.46,mat('carGlass'+spec.name,0x315062,.13,.55,{transparent:true,opacity:.91}));cab.castShadow=true;addBox(g,0,.78,length*.42,width*.82,.23,.35,paint);addBox(g,0,.78,-length*.42,width*.84,.23,.35,paint);
  for(const x of [-width*.42,width*.42]){for(const z of [-length*.31,length*.31]){const tire=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.25,18),rubber);tire.rotation.z=Math.PI/2;tire.position.set(x,.39,z);tire.castShadow=true;g.add(tire);const rim=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.265,12),wheelMetal);rim.rotation.z=Math.PI/2;rim.position.set(x*1.01,.39,z);g.add(rim);root.userData.wheels??=[];root.userData.wheels.push(tire,rim);}}
  for(const x of [-.65,.65]){const h=addBox(g,x,.78,length*.51,.43,.2,.12,headMat,{cast:false});h.material=headMat;const t=addBox(g,x,.78,-length*.51,.45,.18,.1,tailMat,{cast:false});t.material=tailMat;const beam=new THREE.SpotLight(0xffe6bf,.0,31,Math.PI/7,.6,1.1);beam.position.set(x,.8,length*.51);beam.target.position.set(x,0,9);g.add(beam);g.add(beam.target);root.userData.beams??=[];root.userData.beams.push(beam);}
  if(spec.type==='police'){addBox(g,0,1.62,-.1,.9,.13,.42,mat('lightbar',0x353942,.38,.5));addBox(g,-.26,1.73,-.1,.38,.16,.18,mat('blueLight',0x228dff,.22,0,{emissive:0x157bff,emissiveIntensity:1.7}),{cast:false});addBox(g,.26,1.73,-.1,.38,.16,.18,mat('redLight',0xff3434,.22,0,{emissive:0xff1212,emissiveIntensity:1.7}),{cast:false});addBox(g,0,.78,0,.018,.43,4.5,whiteLine,{cast:false});}
  if(spec.type==='luxury') {
    // NIGHTFALL: Scorpio S11-inspired luxury SUV kit (bold face, planted stance, utility protection).
    const kitBlack=mat('nightfallKit',0x090d12,.28,.82);
    const kitTrim=mat('nightfallTrim',0x293746,.22,.78);
    const kitChrome=mat('nightfallChrome',0xd0dae0,.16,.92);
    const grille=mat('nightfallGrille',0x080b0f,.38,.72);

    // Tall stepped hood/cabin and black panoramic roof.
    addBox(g,0,1.16,-.02,1.18,.46,1.38,mat('roofBlack',0x151b26,.18,.55));
    addBox(g,0,1.43,-.18,1.02,.10,.46,kitBlack);
    for(let x=-.32;x<=.32;x+=.32)addBox(g,x,1.47,-.18,.035,.10,.48,kitChrome,{cast:false});

    // Dark seven-slat commanding grille, with metallic surround and integrated DRL strips.
    addBox(g,0,.91,length*.505,1.08,.43,.095,grille);
    addBox(g,0,1.12,length*.535,1.22,.10,.065,kitChrome);
    addBox(g,-.62,.93,length*.565,.10,.38,.05,kitChrome);
    addBox(g,.62,.93,length*.565,.10,.38,.05,kitChrome);
    for(let x=-.44;x<=.44;x+=.176)addBox(g,x,.93,length*.565,.045,.31,.04,kitTrim);
    for(const x of [-.72,.72])addBox(g,x,.91,length*.58,.16,.10,.07,headMat,{cast:false});

    // Wide utility fender flares give a planted, body-on-body stance.
    for(const x of [-width*.5-width*.025,width*.5+width*.025]){
      addBox(g,x,.70,-length*.31,.14,.48,.86,kitBlack);
      addBox(g,x,.70,length*.31,.14,.48,.86,kitBlack);
      addBox(g,x,.98,-length*.31,.12,.14,.76,kitTrim);
      addBox(g,x,.98,length*.31,.12,.14,.76,kitTrim);
      addBox(g,x*.98,.31,0,.16,.12,length*.72,kitBlack);
    }

    // Deep running boards / side steps.
    for(const x of [-width*.49,width*.49]){
      addBox(g,x,.30,0,.30,.12,length*.70,kitBlack);
      addBox(g,x,.38,length*.22,.34,.09,.40,kitTrim);
      addBox(g,x,.38,-length*.22,.34,.09,.40,kitTrim);
    }

    // Roof spoiler and high-mounted safari-style stop lamp.
    addBox(g,0,1.68,-length*.27,1.18,.10,.30,kitBlack);
    addBox(g,0,1.78,-length*.34,.92,.055,.16,kitTrim);
    addBox(g,0,1.64,-length*.405,.38,.10,.055,tailMat,{cast:false});

    // Rear upper spoiler, angular guard, and twin protector corners.
    addBox(g,0,1.26,-length*.49,1.16,.12,.22,kitBlack);
    addBox(g,0,.61,-length*.535,1.30,.34,.15,kitBlack);
    addBox(g,-.58,.82,-length*.54,.14,.55,.14,kitTrim);
    addBox(g,.58,.82,-length*.54,.14,.55,.14,kitTrim);
    addBox(g,-.58,.58,-length*.58,.22,.12,.28,kitChrome);
    addBox(g,.58,.58,-length*.58,.22,.12,.28,kitChrome);
  }
  root.userData={...root.userData,spec,ai,velocity:0,yaw:spec.yaw||0,steer:0,occupied:false,heading:spec.yaw||0,wheels:root.userData.wheels||[],beams:root.userData.beams||[],wheelBase:2.5};return root;}
for(const v of vehicleSpecs)vehicles.push(createCar(v));
// Hero car on showroom apron is the target for the cinematic film, remaining drivable afterward.
const targetCar=vehicles.find(v=>v.userData.spec.type==='luxury');

// Low-poly city pedestrians with varied outfits; procedural walk cycles and flee reactions.
const skinMats=[0xc7835e,0xe0ad83,0x8d5d4c,0xe1b896].map((c,i)=>mat('skin'+i,c,.8));const outfitColors=[0xf05e72,0x48c6bd,0xf0c360,0x546cb0,0xe6e1d3,0x9c5faa,0x243b4c];const pedestrians=[];
function makePerson(x,z,i){const g=addGroup(scene,x,0,z);const outfit=mat('outfit'+i,outfitColors[i%outfitColors.length],.83);const skin=skinMats[i%skinMats.length];addBox(g,0,1.08,0,.48,.72,.28,outfit);const head=new THREE.Mesh(new THREE.SphereGeometry(.18,12,10),skin);head.position.y=1.66;head.castShadow=true;g.add(head);for(const sx of [-.34,.34]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.42,3,6),outfit);arm.position.set(sx,1.12,0);arm.rotation.z=sx>0?-.12:.12;arm.castShadow=true;g.add(arm);}const legs=[];for(const sx of [-.13,.13]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.47,3,6),mat('pants'+i,i%2?0x303d50:0x514b52,.85));leg.position.set(sx,.48,0);leg.castShadow=true;g.add(leg);legs.push(leg);}g.userData={legs,phase:i*1.73,dir:new THREE.Vector3(Math.random()-.5,0,Math.random()-.5).normalize(),speed:.58+Math.random()*.32,home:new THREE.Vector2(x,z),reaction:0};pedestrians.push(g);return g;}
for(let i=0;i<24;i++){let x=i%2===0?-104+(i*17%220):121-(i*13%216),z=-14+Math.floor(i/2)*10; if(z>110)z=20;makePerson(x,z,i);}

// Ambient AI traffic follows gentle lanes around the playable blocks.
const traffic=[];const trafficColors=[0x4e8d9c,0xe1d1ad,0x6a4b70,0xb75646,0x4d6373,0xb6b8af];
for(let i=0;i<6;i++){const x=[-48,-8,32,72,-88,112][i],z=i%2===0?-5:75;const ai=createCar({name:'TRAFFIC',color:trafficColors[i],type:i%3===0?'suv':'sedan',x,z,yaw:i%2===0?0:Math.PI},true);ai.userData.route=i%2===0?[new THREE.Vector3(x,0,-12),new THREE.Vector3(x,0,65),new THREE.Vector3(x+8,0,75),new THREE.Vector3(x+8,0,-2)]:[new THREE.Vector3(-95,0,z),new THREE.Vector3(80,0,z),new THREE.Vector3(88,0,z+8),new THREE.Vector3(-90,0,z+8)];ai.userData.routeIndex=0;traffic.push(ai);}

// Player avatar
const player=addGroup(scene,0,0,25);player.userData.yaw=0;player.userData.vertical=0;player.userData.vy=0;player.userData.walk=0;player.userData.inCar=null;player.userData.grounded=true;
const body=addGroup(player);const playerJoints=[];addBox(body,0,1.08,0,.52,.78,.3,mat('jacket',0x293d53,.78));const head=new THREE.Mesh(new THREE.SphereGeometry(.2,14,12),skinMats[1]);head.position.y=1.67;head.castShadow=true;body.add(head);addBox(body,0,1.76,.04,.32,.06,.12,mat('hair',0x382c32,.9));for(const x of [-.36,.36]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.48,4,8),mat('sleeves',0x293d53,.8));arm.position.set(x,1.15,0);body.add(arm);playerJoints.push(arm);}for(const x of [-.14,.14]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.55,4,8),mat('jeans',0x273342,.9));leg.position.set(x,.47,0);body.add(leg);playerJoints.push(leg);}const shoes=addBox(body,0,.12,.09,.38,.18,.5,mat('shoes',0xd7d3ca,.82));

// Decorative neon reflections and rooftop silhouettes.
for(let i=0;i<16;i++){const x=-105+i*14;const sign=addBox(scene,x,7,-4,.12,4,.12,i%2?neonPink:neonCyan,{cast:false});const l=new THREE.PointLight(i%2?0xff39a5:0x36d5ea,.32,13);l.position.set(x,7,-3);scene.add(l);}

// Controls and state.
const keys=new Set();let isDriving=false,activeCar=null,camYaw=Math.PI,camPitch=.22,drag=null,toastTimer=0,dayPhase=.38,cinematic=null,lastTime=performance.now(),ambient=null,ambienceOn=false;
const $=s=>document.querySelector(s);const prompt=$('#prompt'),promptLabel=$('#prompt-label'),toast=$('#toast');
function notify(msg){toast.textContent=msg;toast.classList.remove('hidden');toastTimer=2.4;}
function updateTime(dt){dayPhase=(dayPhase+dt*.0022)%1;const night=Math.max(0,Math.min(1,(dayPhase-.62)*3));sky.material.uniforms.uNight.value=night;water.material.uniforms.uNight.value=night;sun.intensity=3.05*(1-night*.76);hemi.intensity=1.92-night*.68;fill.intensity=1.02+night*.28;scene.fog.color.setRGB(.49*(1-night)+.035*night,.57*(1-night)+.075*night,.65*(1-night)+.16*night);scene.fog.density=.0032+night*.0015;sunDisc.visible=night<.85;const hh=Math.floor(17+dayPhase*7)%24,mm=Math.floor((dayPhase*60)%60);$('#clock').textContent=`${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;$('#time-label').innerHTML=night>.55?'NEON NIGHT<br><small>AFTER DARK</small>':'SUNSET<br><small>GOLDEN HOUR</small>';for(const v of vehicles){for(const b of v.userData.beams)b.intensity=.8+night*2.7;}}
function nearestCar(){let best=null,dist=4.6;for(const c of vehicles){const d=player.position.distanceTo(c.position);if(d<dist){best=c;dist=d;}}return best;}
function enterCar(car){if(!car)return;activeCar=car;isDriving=true;car.userData.occupied=true;car.userData.velocity=0;player.visible=false;player.position.copy(car.position);prompt.classList.add('hidden');$('#mobile-enter').classList.add('hidden');$('#status-text').textContent=car.userData.spec.name;$('#drive-controls').classList.remove('hidden');$('#mobile-sprint').textContent='DRIFT';$('#mobile-jump').textContent='BRAKE';notify(`ENTERED  ${car.userData.spec.name}`);camYaw=car.userData.yaw+Math.PI;}
function exitCar(){if(!activeCar)return;const car=activeCar;player.position.copy(car.position).add(new THREE.Vector3(Math.cos(car.userData.yaw)*2.1,0,-Math.sin(car.userData.yaw)*2.1));player.visible=true;player.userData.yaw=car.userData.yaw;car.userData.occupied=false;car.userData.velocity=0;activeCar=null;isDriving=false;$('#status-text').textContent='ON FOOT';$('#drive-controls').classList.add('hidden');$('#mobile-sprint').textContent='RUN';$('#mobile-jump').textContent='JUMP';notify('BACK ON THE STREET');}
function interaction(){if(isDriving){exitCar();return;}const near=nearestCar();if(near)enterCar(near);}
function keydown(e){const k=e.key.toLowerCase();if(['w','a','s','d',' ','arrowup','arrowdown','arrowleft','arrowright','shift','e'].includes(k))e.preventDefault();keys.add(k);if(k==='e'&&!e.repeat)interaction();if(k===' '&&!e.repeat&&!isDriving&&player.userData.grounded){player.userData.vy=6.7;player.userData.grounded=false;}if(k==='escape'&&cinematic)stopCinematic();}
function keyup(e){keys.delete(e.key.toLowerCase());}
window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',()=>keys.clear());
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture?.(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;camYaw-=dx*.0045;camPitch=Math.max(-.05,Math.min(.67,camPitch+dy*.003));});canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);
window.addEventListener('resize',resize);function resize(){const w=window.innerWidth,h=window.innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}resize();
$('#mobile-enter').addEventListener('click',interaction);$('#mobile-sprint').addEventListener('pointerdown',()=>keys.add('shift'));$('#mobile-sprint').addEventListener('pointerup',()=>keys.delete('shift'));$('#mobile-sprint').addEventListener('pointerleave',()=>keys.delete('shift'));$('#mobile-jump').addEventListener('pointerdown',()=>{if(isDriving)keys.add(' ');else if(player.userData.grounded){player.userData.vy=6.7;player.userData.grounded=false;}});$('#mobile-jump').addEventListener('pointerup',()=>keys.delete(' '));$('#help-btn').addEventListener('click',()=>$('#controls-card').classList.toggle('hidden'));$('#controls-close').addEventListener('click',()=>$('#controls-card').classList.add('hidden'));

// Touch movement joystick: left half is virtual directional pad; right half remains camera orbit.
let touchMove=null;canvas.addEventListener('touchstart',e=>{for(const t of e.changedTouches)if(t.clientX<innerWidth*.48){touchMove={id:t.identifier,x:t.clientX,y:t.clientY};}}, {passive:true});canvas.addEventListener('touchmove',e=>{if(!touchMove)return;for(const t of e.changedTouches)if(t.identifier===touchMove.id){const dx=t.clientX-touchMove.x,dy=t.clientY-touchMove.y;for(const k of ['w','a','s','d'])keys.delete(k);if(Math.abs(dy)>18)keys.add(dy<0?'w':'s');if(Math.abs(dx)>18)keys.add(dx<0?'a':'d');}}, {passive:true});canvas.addEventListener('touchend',e=>{for(const t of e.changedTouches)if(t.identifier===touchMove?.id){touchMove=null;for(const k of ['w','a','s','d'])keys.delete(k);}}, {passive:true});

function updatePlayer(dt){if(isDriving)return;let ix=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),iz=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0);const len=Math.hypot(ix,iz);if(len){ix/=len;iz/=len;const speed=keys.has('shift')?8.2:4.8;const angle=camYaw;const dx=ix*Math.cos(angle)+iz*Math.sin(angle),dz=-ix*Math.sin(angle)+iz*Math.cos(angle);player.position.x+=dx*speed*dt;player.position.z+=dz*speed*dt;player.userData.yaw=Math.atan2(dx,dz);player.userData.walk+=dt*(keys.has('shift')?15:10);}else player.userData.walk+=dt*2;player.position.x=THREE.MathUtils.clamp(player.position.x,-120,142);player.position.z=THREE.MathUtils.clamp(player.position.z,-105,132);player.rotation.y=player.userData.yaw;const wave=Math.sin(player.userData.walk);playerJoints.forEach((j,i)=>{j.rotation.x= len?wave*(i%2?-.48:.48):Math.sin(player.userData.walk)*.025;});player.position.y+=player.userData.vy*dt;player.userData.vy-=17*dt;if(player.position.y<=0){player.position.y=0;player.userData.vy=0;player.userData.grounded=true;}body.position.y=0;body.rotation.x=len?Math.sin(player.userData.walk*2)*.025:0;}
function collideCar(car,dt){car.position.x=THREE.MathUtils.clamp(car.position.x,-120,142);car.position.z=THREE.MathUtils.clamp(car.position.z,-110,138);for(const b of scene.children){const ud=b.userData;if(!ud?.w||!ud?.d||!ud?.h||!ud.kind)continue;const lx=Math.abs(car.position.x-ud.x),lz=Math.abs(car.position.z-ud.z);if(lx<ud.w*.5+1.2&&lz<ud.d*.5+2){const ox=ud.w*.5+1.2-lx,oz=ud.d*.5+2-lz;if(ox<oz)car.position.x+=(car.position.x<ud.x?-1:1)*ox;else car.position.z+=(car.position.z<ud.z?-1:1)*oz;car.userData.velocity*= -.18;}}
}
function updateDriving(dt){const car=activeCar;if(!car)return;const forward=(keys.has('w')||keys.has('arrowup')?1:0),back=(keys.has('s')||keys.has('arrowdown')?1:0),steer=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),hand=keys.has('shift')||keys.has(' ');let v=car.userData.velocity;v+=(forward*18-back*22)*dt;if(!forward&&!back)v*=Math.pow(.985,dt*60);if(back&&v>0)v*=Math.pow(.91,dt*60);v=THREE.MathUtils.clamp(v,-8,28);const ratio=Math.min(1,Math.abs(v)/9);car.userData.yaw+=steer*dt*(.45+ratio*1.3)*(v<-.3?-1:1)*(hand?1.35:1);car.rotation.y=car.userData.yaw;const forwardVec=new THREE.Vector3(Math.sin(car.userData.yaw),0,Math.cos(car.userData.yaw));car.position.addScaledVector(forwardVec,v*dt);if(hand&&Math.abs(v)>4){v*=Math.pow(.976,dt*60);car.userData.velocity=v;}collideCar(car,dt);car.userData.velocity=v;for(const w of car.userData.wheels)w.rotation.x+=v*dt*1.7;const brake=back&&!forward;for(const child of car.children[0].children){if(child.material===tailMat)child.material.emissiveIntensity=brake?3:1.2;}$('#speed-value').textContent=Math.round(Math.abs(v)*6.5);}
function updateTraffic(dt,time){for(const car of traffic){const route=car.userData.route;let target=route[car.userData.routeIndex];const dx=target.x-car.position.x,dz=target.z-car.position.z,d=Math.hypot(dx,dz);if(d<3)car.userData.routeIndex=(car.userData.routeIndex+1)%route.length;const yaw=Math.atan2(dx,dz);let delta=Math.atan2(Math.sin(yaw-car.userData.yaw),Math.cos(yaw-car.userData.yaw));car.userData.yaw+=THREE.MathUtils.clamp(delta,-1.15*dt,1.15*dt);car.rotation.y=car.userData.yaw;let blocked=false;for(const p of pedestrians)if(p.position.distanceTo(car.position)<3.3)blocked=true;const wanted=blocked?0:5.1;car.userData.velocity=THREE.MathUtils.damp(car.userData.velocity,wanted,1.6,dt);car.position.x+=Math.sin(car.userData.yaw)*car.userData.velocity*dt;car.position.z+=Math.cos(car.userData.yaw)*car.userData.velocity*dt;for(const w of car.userData.wheels)w.rotation.x+=car.userData.velocity*dt*1.4;}}
function updatePeople(dt){for(const p of pedestrians){const ud=p.userData;let away=new THREE.Vector3();if(isDriving&&activeCar&&p.position.distanceTo(activeCar.position)<6){away.subVectors(p.position,activeCar.position).setY(0).normalize();ud.reaction=1.3;}if(ud.reaction>0){ud.reaction-=dt;ud.dir.lerp(away,.12).normalize();}else if(Math.random()<.006){ud.dir.set(Math.random()-.5,0,Math.random()-.5).normalize();}const tx=p.position.x+ud.dir.x*ud.speed*dt,tz=p.position.z+ud.dir.z*ud.speed*dt;if(Math.abs(tx-ud.home.x)>7||Math.abs(tz-ud.home.y)>5)ud.dir.multiplyScalar(-1);else{p.position.x=tx;p.position.z=tz;}p.rotation.y=Math.atan2(ud.dir.x,ud.dir.z);ud.phase+=dt*5;ud.legs.forEach((l,i)=>l.rotation.x=Math.sin(ud.phase+i*Math.PI)*.38);}}
function updateCamera(dt){const focus=isDriving&&activeCar?activeCar.position:player.position;let yaw=camYaw,pitch=camPitch,dist=isDriving?8.8:6.4,height=isDriving?2.2:1.45;if(cinematic){yaw=cinematic.yaw;pitch=cinematic.pitch;dist=cinematic.dist;height=cinematic.height;}const offset=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch)*dist,height+Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist);const pos=focus.clone().add(offset);camera.position.lerp(pos,1-Math.exp(-dt*5.5));const look=focus.clone().add(new THREE.Vector3(0,isDriving?1.2:1.25,0));camera.lookAt(look);}

// Film-style hero drive sequence: five editorial camera setups around the black luxury car.
const shots=[
 {title:'THE ARRIVAL',duration:5.4,cam:new THREE.Vector3(0,2.8,0),yaw:Math.PI,pitch:.10,dist:10,height:2.1,carPos:new THREE.Vector3(-8,0,20),carYaw:0},
 {title:'FRONT TRACKING',duration:5.0,cam:new THREE.Vector3(0,2.7,0),yaw:Math.PI,pitch:.10,dist:8.7,height:1.9,carPos:new THREE.Vector3(4,0,15),carYaw:0},
 {title:'COASTLINE PROFILE',duration:5.2,cam:new THREE.Vector3(0,2.2,0),yaw:-Math.PI/2,pitch:.12,dist:9,height:1.55,carPos:new THREE.Vector3(20,0,-28),carYaw:Math.PI/2},
 {title:'AFTER THE SUNSET',duration:4.8,cam:new THREE.Vector3(0,2.6,0),yaw:0,pitch:.13,dist:10,height:2.1,carPos:new THREE.Vector3(12,0,35),carYaw:Math.PI},
 {title:'THE SHOWROOM',duration:6.1,cam:new THREE.Vector3(0,2,0),yaw:Math.PI*1.28,pitch:.18,dist:8.3,height:1.7,carPos:new THREE.Vector3(87,0,101),carYaw:Math.PI},
];
let originalCarPos,originalCarYaw;
function startCinematic(){if(isDriving)exitCar();cinematic={index:0,t:0,yaw:shots[0].yaw,pitch:shots[0].pitch,dist:shots[0].dist,height:shots[0].height};originalCarPos=targetCar.position.clone();originalCarYaw=targetCar.userData.yaw;targetCar.userData.velocity=0;$('#mission-card')?.classList.add('hidden');$('.mission-card').classList.add('hidden');$('.map-card').classList.add('hidden');$('.controls-card').classList.add('hidden');$('.status-pill').classList.add('hidden');$('.bottom-hud').classList.add('hidden');$('.cinema-caption').classList.remove('hidden');}
function stopCinematic(){if(!cinematic)return;cinematic=null;$('.mission-card').classList.remove('hidden');$('.map-card').classList.remove('hidden');$('.status-pill').classList.remove('hidden');$('.bottom-hud').classList.remove('hidden');$('.cinema-caption').classList.add('hidden');targetCar.position.copy(originalCarPos);targetCar.userData.yaw=originalCarYaw;targetCar.rotation.y=originalCarYaw;notify('BACK TO FREE ROAM');}
function updateCinema(dt){if(!cinematic)return;const s=shots[cinematic.index];cinematic.t+=dt;cinematic.yaw=s.yaw+Math.sin(cinematic.t*.25)*.025;cinematic.pitch=s.pitch;cinematic.dist=s.dist;cinematic.height=s.height;const p=THREE.MathUtils.clamp(cinematic.t/s.duration,0,1);targetCar.position.lerpVectors(s.carPos,s.carPos.clone().add(new THREE.Vector3(Math.sin(s.carYaw)*10,0,Math.cos(s.carYaw)*10)),p);targetCar.userData.yaw=s.carYaw;targetCar.rotation.y=s.carYaw;for(const w of targetCar.userData.wheels)w.rotation.x+=dt*2.2;$('#shot-number').textContent=String(cinematic.index+1).padStart(2,'0');$('#shot-title').textContent=s.title;if(cinematic.t>=s.duration){cinematic.index++;cinematic.t=0;if(cinematic.index>=shots.length)stopCinematic();}}
$('#cinematic-btn').addEventListener('click',startCinematic);
$('#sound-toggle').addEventListener('click',()=>{if(!ambient){const AC=window.AudioContext||window.webkitAudioContext;if(AC){ambient=new AC();const master=ambient.createGain();master.gain.value=.035;master.connect(ambient.destination);const osc=ambient.createOscillator();osc.type='sine';osc.frequency.value=55;const lfo=ambient.createOscillator();lfo.frequency.value=.11;const gain=ambient.createGain();gain.gain.value=16;lfo.connect(gain);gain.connect(osc.frequency);osc.connect(master);osc.start();lfo.start();}}ambienceOn=!ambienceOn;if(ambient)ambient.resume().then(()=>ambient.destination&&ambient.suspend? (ambienceOn?ambient.resume():ambient.suspend()):null);$('#sound-icon').textContent=ambienceOn?'♫':'♩';notify(ambienceOn?'OCEAN BREEZE ON':'AMBIENCE MUTED');});

function updatePrompt(){if(isDriving){prompt.classList.remove('hidden');promptLabel.textContent='E  EXIT VEHICLE';$('#mobile-enter').classList.remove('hidden');$('#mobile-enter').textContent='EXIT';}else{const car=nearestCar();if(car){prompt.classList.remove('hidden');promptLabel.textContent=`ENTER  ${car.userData.spec.name}`;$('#mobile-enter').classList.remove('hidden');$('#mobile-enter').textContent='ENTER';}else{prompt.classList.add('hidden');$('#mobile-enter').classList.add('hidden');}}}
function drawMap(){const c=$('#minimap'),ctx=c.getContext('2d'),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);ctx.fillStyle='#1c3442';ctx.fillRect(0,0,w,h);ctx.fillStyle='#277889';ctx.fillRect(0,0,w,25);ctx.fillStyle='#c9ac85';ctx.fillRect(0,25,w,15);ctx.fillStyle='#475b55';ctx.fillRect(0,40,w,h-40);ctx.strokeStyle='#c7c3b6';ctx.lineWidth=2;for(const x of roadXs){let px=(x+130)/270*w;ctx.fillRect(px-2,38,4,h-38);}for(const z of roadZs){let py=42+(z+15)/150*(h-42);ctx.fillRect(0,py-2,w,4);}ctx.fillStyle='#dcae96';for(const b of scene.children){const u=b.userData;if(u?.w&&u?.d&&u?.kind){const px=(u.x+130)/270*w,py=42+(u.z+15)/150*(h-42);ctx.fillRect(px-u.w/270*w/2,py-u.d/150*(h-42)/2,u.w/270*w,u.d/150*(h-42));}}ctx.fillStyle='#ff8291';ctx.beginPath();ctx.arc((90+130)/270*w,42+(91+15)/150*(h-42),3,0,Math.PI*2);ctx.fill();const pos=isDriving?activeCar.position:player.position;ctx.fillStyle='#fff';ctx.shadowColor='#fff';ctx.shadowBlur=6;ctx.beginPath();ctx.arc((pos.x+130)/270*w,42+(pos.z+15)/150*(h-42),3.7,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
let mapTimer=0;
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.05,(now-lastTime)/1000||.016);lastTime=now;water.material.uniforms.uTime.value=now*.001;updateTime(dt);updatePlayer(dt);updateDriving(dt);updateTraffic(dt,now);updatePeople(dt);updateCinema(dt);updateCamera(dt);updatePrompt();mapTimer+=dt;if(mapTimer>.15){drawMap();mapTimer=0;}if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)toast.classList.add('hidden');}renderer.render(scene,camera);}

try{requestAnimationFrame(animate);setTimeout(()=>{$('#loading').classList.add('done');setTimeout(()=>$('#loading').remove(),800);},900);}catch(e){console.error(e);$('#error').classList.remove('hidden');$('#loading').classList.add('done');}
