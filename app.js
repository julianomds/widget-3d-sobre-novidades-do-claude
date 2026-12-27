{
const $=i=>document.getElementById(i),N=NEWS.length,DUR=9,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const arts=[...document.querySelectorAll('article')],clips=NEWS.map((_,i)=>$('c'+i)),fills=clips.map(c=>c.querySelector('i'));
let cur=0,prog=0,playing=!still,top_=0,show=()=>{};
const icon=()=>{$('pp').setAttribute('d',playing?'M4 2h3.500v14H4zM10.500 2H14v14h-3.500z':'M4 2l12 7-12 7z');$('play').setAttribute('aria-label',playing?'Pausar':'Reproduzir')};
const colors=(i,x,y)=>{const n=NEWS[i],s=document.documentElement.style;s.setProperty('--ink',n.ink);s.setProperty('--bg',n.bg);
 top_^=1;const a=$('w'+top_),b=$('w'+(top_^1));a.style.background=n.bg;a.style.zIndex=1;b.style.zIndex=0;$('gl').style.zIndex=2;document.querySelector('main').style.zIndex=3;
 if(x!=null&&!still)a.animate([{clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${Math.hypot(innerWidth,innerHeight)}px at ${x}px ${y}px)`}],{duration:850,easing:'cubic-bezier(.7,0,.15,1)'})};
function go(i){i=(i+N)%N;const r=$('slot').getBoundingClientRect();prog=0;fills.forEach(f=>f.style.transform='');
 arts[cur].classList.remove('on');clips[cur].removeAttribute('aria-current');cur=i;arts[i].classList.add('on');clips[i].setAttribute('aria-current','true');
 colors(i,r.left+r.width/2,r.top+r.height/2);show(i)}
clips.forEach((c,i)=>c.onclick=()=>go(i));$('prev').onclick=()=>go(cur-1);$('next').onclick=()=>go(cur+1);
$('play').onclick=()=>{playing=!playing;icon()};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='ArrowRight')go(cur+1);else if(e.key==='ArrowLeft')go(cur-1);else if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();$('play').click()}});
clips[0].setAttribute('aria-current','true');icon();colors(0);
const advance=dt=>{if(!playing)return;prog+=dt/DUR;fills[cur].style.transform=`scaleX(${Math.min(1,prog)})`;if(prog>=1)go(cur+1)};
const plain=()=>{$('msg').textContent='A cena 3D não abriu neste navegador. As notícias continuam na timeline.';let l=performance.now();setInterval(()=>{const n=performance.now();advance((n-l)/1e3);l=n},100)};

try{
 if(!window.THREE)throw 0;
 const T=THREE,{mat,mesh,grp,lathe,rbox,tor,ball,clamp,io,back,mix}=OBJ.$;
 // tone mapping neutro: segura os brilhos sem lavar as cores
 T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
 `vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure; float x=min(color.r,min(color.g,color.b)); float o=x<0.08?x-6.25*x*x:0.04; color-=o; float p=max(color.r,max(color.g,color.b)); if(p<0.76) return color; float d=0.24; float np=1.0-d*d/(p+d-0.76); color*=np/p; float g=1.0-1.0/(0.15*(p-np)+1.0); return mix(color,vec3(np),g); }`);
 const gl=$('gl'),R=new T.WebGLRenderer({canvas:gl,antialias:true,alpha:true,powerPreference:'high-performance'});
 R.toneMapping=T.CustomToneMapping;R.toneMappingExposure=1.14;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.localClippingEnabled=true;
 const S=new T.Scene(),C=new T.PerspectiveCamera(26,1,.5,80);
 // estúdio: painéis de luz que aparecem nos reflexos
 {const E=new T.Scene(),pl=(w,h,x,y,z,k,c='#fff')=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);E.add(m)};
  E.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.MeshBasicMaterial({color:'#8d8680',side:1})));
  pl(9,5,-7,8,6,7);pl(3,11,10,3,3,5,'#ffe9d6');pl(12,2,0,4,-11,5,'#dfe8ff');pl(1.2,9,-10,2,-3,6);pl(16,16,0,-9,0,.35);
  const P=new T.PMREMGenerator(R);S.environment=P.fromScene(E,.02).texture;P.dispose()}
 const sun=new T.DirectionalLight('#fff4e8',2.1);sun.position.set(-4,8,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-4,right:4,top:5,bottom:-4,near:1,far:22});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;sun.shadow.radius=5;S.add(sun);
 const rim=new T.DirectionalLight('#ffffff',1.1);rim.position.set(5,4,-6);S.add(rim);

 // palco: disco usinado com 72 marcas, como um seletor de tempo
 const world=new T.Group();S.add(world);
 const sm=mat('#fff',.5),sm2=mat('#fff',.5),tm=mat('#fff',.35),stage=grp(lathe([[2.2,-.25],[2.33,-.23],[2.36,-.2],[2.36,-.06],[2.34,-.02],[2.28,0],[0,0]],sm,128),lathe([[0,-.55],[2.62,-.55],[2.66,-.5],[2.66,-.32],[2.64,-.27],[2.58,-.25],[2.2,-.25]],sm2,128)),dial=grp();
 {const t=new T.InstancedMesh(rbox(.028,.13,.03,.01,.008),tm,72),M=new T.Matrix4(),Q=new T.Matrix4();for(let i=0;i<72;i++){M.makeRotationY(i/72*Math.PI*2).multiply(Q.makeTranslation(0,-.405,2.665)).multiply(new T.Matrix4().makeScale(i%6?1:1.6,i%6?.62:1.25,1));t.setMatrixAt(i,M)}t.receiveShadow=true;dial.add(t);
  const g=mesh(tor(2.12,.014,128),tm,0,.004,0,Math.PI/2);g.castShadow=false;dial.add(g)}
 world.add(stage,dial);
 const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.24}));floor.rotation.x=-Math.PI/2;floor.position.y=-.56;floor.receiveShadow=true;S.add(floor);
 // formas soltas em volta
 const fm=[mat('#fff'),mat('#fff'),mat('#fff')],fg=[ball(.13),tor(.13,.05,40),new T.ConeGeometry(.13,.24,32),rbox(.22,.22,.22,.05,.04),new T.CapsuleGeometry(.07,.22,8,20)];
 const fl=Array.from({length:13},(_,i)=>{const m=mesh(fg[i%5],fm[i%3]),a=i*2.399;m.userData={a,r:2.75+(i*37%10)/10*1.0,y:.35+(i*53%31)/10,s:.55+(i*29%10)/12};S.add(m);return m});

 const cache={},get=i=>cache[i]??=(()=>{const o=OBJ[NEWS[i].k](NEWS[i]);o.g.visible=false;world.add(o.g);return o})();
 const want={s:new T.Color(),t:new T.Color(),a:new T.Color(),b:new T.Color()};
 const paint=i=>{const n=NEWS[i];want.s.set(n.stage);want.t.set(n.ink);want.a.set(n.a);want.b.set(n.b)};
 let act=null,out=null,now=0,spinFrom=0,spin=0,yaw=0,pitch=0,vy=0,drag=null,px=0,py=0,mx=0,my=0;
 const start=o=>{o.t0=now;o.g.visible=true};
 show=i=>{const o=get(i);if(out)out.g.visible=false;out=null;if(act&&act!==o){out=act;out.x0=now}act=o;o.t0=now+(out?.26:0);paint(i);spinFrom=now;if(still&&out){out.g.visible=false;out=null}};
 const pose=(o,k)=>{for(const q of o.parts){const e=k(q),r=1-e,h=q.h;h.position.set(q.pos[0]+q.from[0]*r,q.pos[1]+q.from[1]*r,q.pos[2]+q.from[2]*r);h.rotation.set(q.spin[0]*r,q.spin[1]*r,q.spin[2]*r);h.scale.setScalar(Math.max(.001,Math.min(1.2,e)))}};

 // enquadra o objeto no espaço livre do layout
 const V={x:0,y:0,s:0};let W=0,H=0;
 const fit=k=>{const r=$('slot').getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,s=Math.min(r.height*1.04,r.width*.8);V.x=mix(V.x||x,x,k);V.y=mix(V.y||y,y,k);V.s=mix(V.s||s,s,k)};
 const size=()=>{W=innerWidth;H=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(W,H,false);C.aspect=W/H;fit(1)};
 const ro=new ResizeObserver(size);ro.observe(document.documentElement);size();

 gl.onpointerdown=e=>{gl.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,m:0};gl.classList.add('drag')};
 gl.onpointermove=e=>{mx=e.clientX/W-.5;my=e.clientY/H-.5;if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.m+=Math.abs(dx)+Math.abs(dy);yaw+=dx*.009;vy=dx*.5;pitch=clamp(pitch+dy*.004,-.3,.75)};
 gl.onpointerup=gl.onpointercancel=e=>{if(drag&&drag.m<6&&e.type==='pointerup'&&act&&!still){act.t0=now;spinFrom=now}drag=null;gl.classList.remove('drag')};

 paint(0);sm.color.copy(want.s);sm2.color.copy(want.s);tm.color.copy(want.t);act=get(0);act.t0=0;
 const tmp=new T.Color();
 const step=dt=>{now+=dt;const c=1-Math.exp(-dt*7);
  sm.color.lerp(want.s,c);sm2.color.lerp(tmp.copy(want.s).multiplyScalar(.82),c);tm.color.lerp(want.t,c);fm[0].color.lerp(want.a,c);fm[1].color.lerp(want.b,c);fm[2].color.lerp(want.s,c);
  if(out){const k=(now-out.x0)/.34;if(k>=1){out.g.visible=false;out=null}else{const a=1-k*k*(2.7*k-1.7);pose(out,()=>a);out.tick(now-out.t0)}}
  const t=now-act.t0;act.g.visible=t>=0;if(t>=0){pose(act,q=>still?1:back(clamp((t-q.delay)/.85)));act.tick(still?1.4:t)}
  const u=clamp((now-spinFrom)/1.3),sp=still?1:1-(1-u)**4;
  if(!drag){yaw+=vy*dt;vy*=Math.exp(-dt*3);yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw))*Math.exp(-dt*.35);pitch*=Math.exp(-dt*.5)}
  px+=(mx-px)*c*.6;py+=(my-py)*c*.6;
  world.rotation.y=yaw+(still?-.3:Math.sin(now*.42)*.34-.1)+px*.5+(sp-1)*2.2;dial.rotation.y=still?0:-now*.12+sp*1.5;
  const sq=u<1&&!still?Math.sin(u*Math.PI*3)*(1-u)*.07:0;stage.scale.set(1+sq*.3,1-sq,1+sq*.3);
  fl.forEach((m,i)=>{const d=m.userData,a=d.a+now*(still?0:.13)+(sp-1)*1.6;m.position.set(Math.cos(a)*d.r,d.y+Math.sin(now*.9+i)*.12*(still?0:1),Math.sin(a)*d.r-.4);m.rotation.set(now*.5+i,now*.4+i*2,0);m.scale.setScalar(Math.max(.001,d.s*(.4+.6*sp)*clamp((1.5-m.position.z)/.9)))});
  fit(still?1:1-Math.exp(-dt*6));
  const tan=Math.tan(C.fov*Math.PI/360),dist=5.35*H/(2*tan*V.s)*(1+(1-sp)*.14),el=.23+pitch+py*.18,cy=1.6;
  C.position.set(0,cy+Math.sin(el)*dist,Math.cos(el)*dist);C.lookAt(0,cy,0);C.far=dist+40;C.near=Math.max(.5,dist-12);C.setViewOffset(W,H,W/2-V.x,H/2-V.y,W,H);
  R.render(S,C)};
 let last=0,ready=false;
 const loop=ts=>{const dt=Math.min(.05,(ts-last)/1e3||0);last=ts;step(dt);if(!ready){ready=true;$('msg').remove()}if(!drag)advance(dt);requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
 // prepara os próximos objetos nas folgas
 let k=1;const pre=()=>{if(k<N){const o=get(k++),v=o.g.visible;o.tick(1);if(o!==act){o.g.visible=true;R.compile(S,C);o.g.visible=v}setTimeout(pre,260)}};setTimeout(pre,1800);
 window.__w={go,step,get now(){return now},stop(){playing=false;icon()}};
}catch(e){if(e)console.error(e);plain()}
}
