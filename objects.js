// Os oito objetos 3D. Cada construtor devolve {g, parts, tick(t)}: g é o grupo,
// parts são as peças que voam na montagem e tick anima o objeto em repouso.
const OBJ={};
if(window.THREE){
const T=THREE,{sin,cos,PI,abs,max,min,floor}=Math;
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const io=x=>x<.5?4*x**3:1-(-2*x+2)**3/2;                                   // ease in-out cúbico
const back=x=>1+2.4*(x-1)**3+1.4*(x-1)**2;                                 // passa do ponto e volta
const mat=(color,rough=.42,metal=0,o={})=>new T.MeshPhysicalMaterial({color,roughness:rough,metalness:metal,clearcoat:metal?0:.55,clearcoatRoughness:.28,...o});
const steel=()=>mat('#d9dde2',.24,1),dark=()=>mat('#1b1a1e',.38),white=()=>mat('#fffaf4',.4);
const glow=(c,o={})=>new T.MeshBasicMaterial({color:c,toneMapped:false,...o});

function rshape(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;r=min(r,w/2,h/2);
 s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,PI/2);
 s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,PI/2,PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,PI,PI*1.5);return s}
// tira pontos repetidos do contorno: eles criam rebarbas no chanfro
const clean=(sh,n)=>{const f=ps=>{const r=[];ps.forEach(q=>{if(!r.length||q.distanceTo(r[r.length-1])>.0012)r.push(q)});while(r.length>3&&r[0].distanceTo(r[r.length-1])<.0012)r.pop();return r};
 const s=new T.Shape(f(sh.getPoints(n)));s.holes=sh.holes.map(h=>new T.Path(f(h.getPoints(n))));return s};
function ext(shape,d,b=.03,o={}){shape=clean(shape,o.curveSegments||14);const g=new T.ExtrudeGeometry(shape,{depth:max(.001,d-2*b),bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:4,curveSegments:14,...o});g.translate(0,0,-(d-2*b)/2);return g}
const rbox=(w,h,d,r=.08,b=.03)=>ext(rshape(w,h,r),d,min(b,d/2.05));
const cyl=(r,h,r2=r,n=48)=>new T.CylinderGeometry(r2,r,h,n);
const ball=(r,n=32)=>new T.SphereGeometry(r,n,n/2|0);
const tor=(r,t,n=64)=>new T.TorusGeometry(r,t,14,n);
function mesh(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;return o}
const grp=(...c)=>{const g=new T.Group();c.length&&g.add(...c);return g};
function lathe(pts,m,n=72){return mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n),m)}
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 const go=()=>{draw(c.getContext('2d'),w,h);t.needsUpdate=true};go();document.fonts?.load('800 40px Archivo').then(go,()=>{});return t}

function kit(){const g=new T.Group(),parts=[];
 // p(obj, posição, de onde vem, giro de entrada, atraso)
 const p=(o,pos=[0,0,0],from=[0,2,0],spin=[0,0,0],delay=parts.length*.045)=>{const h=grp(o);h.position.set(...pos);g.add(h);parts.push({h,pos,from,spin,delay});return h};
 return{g,parts,p}}

/* 1. Quebra-cabeça 4x3 que se encaixa */
OBJ.puzzle=n=>{const K=kit(),S=.84,W=4,H=3,pw=W*S,ph=H*S;
 const face=tex(1360,1020,(c,w,h)=>{c.fillStyle='#fff3ea';c.fillRect(0,0,w,h);c.fillStyle=n.a;c.beginPath();c.arc(w*.83,h*.2,h*.34,0,7);c.fill();
  c.fillStyle='#ffb0cf';c.beginPath();c.arc(w*.08,h*1.02,h*.42,0,7);c.fill();c.fillStyle='#e8322c';c.fillRect(w*.72,h*.84,w*.4,h*.3);
  c.fillStyle=n.b;c.font='900 640px Archivo,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('5.6',w*.5,h*.54)});
 const front=mat('#ffffff',.34,0,{map:face}),side=mat(n.b,.5);
 const sg=(a,b)=>((a*7+b*13+a*b*3)%2?1:-1),pcs=[];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const s=new T.Shape();s.moveTo(0,0);
  const edge=(ax,ay,dx,dy,v)=>{const q=(u,w)=>[ax+dx*u*S+dy*w*v*S,ay+dy*u*S-dx*w*v*S];
   if(!v)return s.lineTo(...q(1,0));
   s.lineTo(...q(.38,0));s.bezierCurveTo(...q(.45,0),...q(.41,.06),...q(.375,.11));s.bezierCurveTo(...q(.3,.27),...q(.7,.27),...q(.625,.11));s.bezierCurveTo(...q(.59,.06),...q(.55,0),...q(.62,0));s.lineTo(...q(1,0))};
  edge(0,0,1,0,j?-sg(i,j+4):0);edge(S,0,0,1,i<W-1?sg(i+1,j):0);edge(S,S,-1,0,j<H-1?sg(i,j+5):0);edge(0,S,0,-1,i?-sg(i,j):0);
  const geo=ext(s,.24,.026,{bevelOffset:-.03,curveSegments:10}),P=geo.attributes.position,U=geo.attributes.uv;
  for(let k=0;k<P.count;k++)U.setXY(k,(P.getX(k)+i*S)/pw,(P.getY(k)+j*S)/ph);
  geo.translate(-S/2,-S/2,0);
  const m=mesh(geo,[front,side]),x=(i-(W-1)/2)*S,y=(j-(H-1)/2)*S,a=i*2.1+j*1.7;
  K.p(m,[x,y,0],[x*1.5+sin(a)*1.2,y*1.1+cos(a)*1.1,1.6+sin(a*3)*1.4],[cos(a)*3,sin(a)*3,cos(a*2)*2.5],((i*5+j*3)%12)*.055);pcs.push(m)}
 const root=grp(K.g);K.g.position.y=1.72;K.g.rotation.x=-.12;
 return{g:root,parts:K.parts,tick(t){K.g.position.y=1.72+sin(t*1.3)*.06;
  const c=(t-2.2)/2.6,q=floor(c),f=c-q;pcs.forEach((m,i)=>{const on=c>0&&(q*5+3)%12===i,k=on?(f<.4?back(clamp(f/.4)):1-io(clamp((f-.55)/.3))):0;
   m.position.z=k*.85;m.rotation.set(k*.25,on?io(clamp((f-.1)/.62))*PI*2:0,0)})}}};

/* 2. Impressora 3D imprimindo um vaso torcido */
OBJ.printer=n=>{const K=kit(),{p}=K,st=steel(),wh=white(),dk=dark(),or=mat(n.a),ye=mat(n.b);
 const base=grp(mesh(rbox(3.1,.46,2.3,.14,.06),wh,0,.23,0),mesh(rbox(1.0,.3,.06,.05,.02),dk,-.75,.24,1.15),mesh(cyl(.12,.1),or,.35,.24,1.19,PI/2),mesh(cyl(.05,.04),wh,.35,.3,1.25,PI/2));
 const scr=mesh(new T.PlaneGeometry(.88,.2),glow('#ffffff',{map:tex(440,100,(c,w,h)=>{c.fillStyle='#14131a';c.fillRect(0,0,w,h);c.fillStyle=n.b;c.font='700 52px Archivo,Arial';c.textBaseline='middle';c.fillText('vaso.stl',24,54)})}),-.75,.24,1.186);scr.castShadow=false;base.add(scr);
 const bar=mesh(new T.PlaneGeometry(1,.025),glow(n.a),-.75,.165,1.19);bar.castShadow=false;base.add(bar);
 for(let i=0;i<7;i++)base.add(mesh(rbox(.035,.24,.03,.015,.008),dk,.78+i*.085,.23,1.15));
 [[-1.3,.9],[1.3,.9],[-1.3,-.9],[1.3,-.9]].forEach(([x,z])=>base.add(mesh(cyl(.13,.08),dk,x,-.02,z)));
 p(base,[0,.06,0],[0,-1.5,0],[0,1.5,0]);
 const helix=new(class extends T.Curve{getPoint(u,v=new T.Vector3()){const a=u*PI*2*26;return v.set(cos(a)*.062,u*2.5,sin(a)*.062)}})();
 const screws=[-1.32,1.32].map((x,i)=>{const s=grp(mesh(cyl(.055,2.5),st,0,1.25,0),mesh(new T.TubeGeometry(helix,420,.017,6),st));
  p(grp(s,mesh(rbox(.13,2.62,.2,.03,.015),wh,x<0?-.2:.2,1.3,-.02),mesh(cyl(.13,.12),dk,0,.03,0)),[x,.52,-.35],[x*.8,3,0],[0,3,0]);return s});
 p(grp(mesh(rbox(3.16,.2,.36,.08,.03),wh),mesh(rbox(.5,.08,.02,.03,.008),or,0,0,.18)),[0,3.2,-.35],[0,2,0],[0,0,1]);
 // carretel
 const spool=grp(),disc=new T.Shape();disc.absarc(0,0,.52,0,PI*2);[0,1,2,3,4].forEach(i=>{const h=new T.Path(),a=i*PI*.4;h.absarc(cos(a)*.31,sin(a)*.31,.1,0,PI*2,true);disc.holes.push(h)});
 const dg=ext(disc,.05,.015);spool.add(mesh(dg,ye,0,0,.21),mesh(dg,ye,0,0,-.21),mesh(cyl(.2,.4),ye,0,0,0,PI/2));
 for(let i=0;i<8;i++)spool.add(mesh(tor(.4,.032),or,0,0,-.15+i*.043));
 p(grp(spool,mesh(cyl(.05,.62),st,0,0,0,PI/2),mesh(rbox(.12,.66,.06,.03,.015),dk,0,-.28,-.3)),[.72,3.86,-.35],[1.5,2.4,0],[0,0,6]);
 // mesa
 const bed=grp(mesh(rbox(1.9,1.6,.07,.08,.02),dk,0,0,0,-PI/2),mesh(rbox(1.78,1.48,.03,.06,.01),mat('#3a3a46',.7),0,.045,0,-PI/2));
 for(let i=-3;i<4;i++){bed.add(mesh(new T.BoxGeometry(1.7,.004,.008),st,0,.063,i*.2),mesh(new T.BoxGeometry(.008,.004,1.4),st,i*.24,.063,0))}
 const bedH=p(bed,[0,.62,.12],[0,0,3],[0,2,0]);
 // vaso
 const R=110,C=120,vh=1.62,pos=[],idx=[];for(let j=0;j<=R;j++)for(let i=0;i<C;i++){const v=j/R,a=i/C*PI*2,r=(.4+.17*sin(v*PI*1.25+.25)-.05*v)*(1+.13*cos(a*6))+(j%2)*.007,b=a+v*1.5;pos.push(cos(b)*r,v*vh,sin(b)*r);
  if(j<R){const q=j*C+i,w=j*C+(i+1)%C;idx.push(q,q+C,w,w,q+C,w+C)}}
 const vg=new T.BufferGeometry();vg.setAttribute('position',new T.Float32BufferAttribute(pos,3));vg.setIndex(idx);vg.computeVertexNormals();
 const plane=new T.Plane(new T.Vector3(0,-1,0),1),vase=mesh(vg,mat(n.a,.38,0,{side:T.DoubleSide,clippingPlanes:[plane],clipShadows:true}),0,.062,0);bed.add(vase);
 // cabeça
 const fan=grp();for(let i=0;i<7;i++){const b=mesh(new T.BoxGeometry(.045,.12,.012),wh,0,.07,0);b.rotation.y=.6;const h=grp(b);h.rotation.z=i*PI*2/7;fan.add(h)}fan.add(mesh(cyl(.035,.05),or,0,0,0,PI/2));
 const head=grp(mesh(rbox(.52,.5,.4,.07,.03),or,0,.42,0),mesh(cyl(.16,.03),dk,0,.44,.2,PI/2),mesh(tor(.165,.02),st,0,.44,.215),mesh(cyl(.09,.1),dk,0,.13,0),mesh(cyl(.02,.1,.075),mat('#d99a3a',.25,1),0,.05,0),mesh(cyl(.05,.12),st,0,.72,0));
 for(let i=0;i<5;i++)head.add(mesh(cyl(.13,.014),st,0,.09+i*.024,0));
 fan.position.set(0,.44,.225);const led=mesh(ball(.028),glow('#ffffff'),.19,.6,.2);head.add(fan,led);
 const gantry=grp(mesh(cyl(.04,2.6),st,0,.52,-.35,0,0,PI/2),mesh(cyl(.04,2.6),st,0,.3,-.35,0,0,PI/2),mesh(rbox(.3,.42,.3,.05,.02),dk,-1.32,.41,-.35),mesh(rbox(.3,.42,.3,.05,.02),dk,1.32,.41,-.35),head);
 const carr=mesh(rbox(.34,.4,.3,.04,.02),dk,0,.4,-.28);head.add(carr);
 p(gantry,[0,0,.0],[0,4,0],[0,0,0],.4);
 K.g.scale.setScalar(.9);let wire=null;const wm=mat(n.a,.4);
 return{g:K.g,parts:K.parts,tick(t){const c=(t%11)/11,v=c<.86?.12+.88*io(c/.86):c<.93?1:mix(1,.12,io((c-.93)/.07)),y=.68+v*vh;plane.constant=y*.9;
  const a=t*7,r=.42;head.position.x=cos(a)*r;head.position.z=.12;bedH.children[0].position.z=0;bed.position.z=-sin(a*.5)*.16;head.position.z=.12;gantry.position.y=y+.0;
  screws.forEach(s=>s.rotation.y=-y*9);fan.rotation.z=t*22;spool.rotation.z=-t*1.1;led.visible=t%.8<.5;bar.scale.x=.86*v;bar.position.x=-.75-.43*(1-v);
  wire?.geometry.dispose();const cv=new T.CatmullRomCurve3([new T.Vector3(.33,3.86,-.35),new T.Vector3(.1,3.75,.35),new T.Vector3(head.position.x*.9,max(y+1.25,3.2),.4),new T.Vector3(head.position.x,y+.76,.12)]),gg=new T.TubeGeometry(cv,28,.022,7);
  if(!wire){wire=mesh(gg,wm);p(wire,[0,0,0],[0,1,0])}else wire.geometry=gg}}};

/* 3. Prancheta de design que nasce de um balão de chat */
OBJ.design=n=>{const K=kit(),{p}=K,wh=white(),dk=dark(),re=mat(n.a),bl=mat(n.b),pk=mat('#ffb0cf'),st=steel();
 p(grp(mesh(rbox(3.3,2.5,.16,.16,.05),wh),mesh(rbox(3.3,.3,.03,.12,.01),mat('#f0e6da',.6),0,1.08,.085),...[re,mat('#ffcb2e'),bl].map((m,i)=>mesh(ball(.055),m,-1.46+i*.16,1.08,.11))),[.15,1.98,-.3],[0,3,0],[2,0,0]);
 const ped=[-1,1].map(s=>p(grp(mesh(cyl(.045,2.9),st,0,0,0,.16*-1),mesh(ball(.08),dk,0,-1.45,.23)),[.15+s*1.15,1.42,-.62],[s*2,0,-1],[0,0,s]));
 const sq=new T.CatmullRomCurve3([0,1,2,3,4,5,6].map(i=>new T.Vector3(i*.21-.63,(i%2?.17:-.17),0))),circ=mesh(cyl(.42,.24,.42,64),re,0,0,0,PI/2),tri=mesh(ext((()=>{const s=new T.Shape();[0,1,2].forEach(i=>{const a=PI/2+i*PI*2/3,x=cos(a)*.52,y=sin(a)*.52;i?s.lineTo(x,y):s.moveTo(x,y)});return s})(),.24,.05),bl),half=mesh(ext((()=>{const s=new T.Shape();s.absarc(0,0,.4,0,PI);s.lineTo(.4,0);return s})(),.2,.04),mat('#ffcb2e')),wave=mesh(new T.TubeGeometry(sq,90,.075,14),pk);
 const sh=[[circ,-.75,2.3],[tri,.45,2.16],[half,1.2,2.42],[wave,.72,1.24]].map(([m,x,y],i)=>p(m,[x,y,-.08],[0,0,3],[0,3,2],.35+i*.09));
 [0,1,2].forEach(i=>p(mesh(rbox([1.1,.8,.95][i],.1,.06,.05,.02),dk),[-.78-(1.1-[1.1,.8,.95][i])/2,1.5-i*.18,-.19],[-2,0,0],[0,0,0],.5+i*.07));
 const sel=grp(),W=.62;[[0,W],[0,-W],[W,0],[-W,0]].forEach(([x,y])=>sel.add(mesh(new T.BoxGeometry(x?.022:W*2,x?W*2:.022,.022),bl,x,y,0)));[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([x,y])=>sel.add(mesh(rbox(.12,.12,.08,.02,.015),wh,x*W,y*W,0),mesh(rbox(.15,.15,.05,.02,.01),bl,x*W,y*W,-.01)));
 p(sel,[0,0,.06],[0,0,2],[0,0,2],.75);
 const cs=new T.Shape();[[0,0],[0,-.62],[.15,-.48],[.26,-.72],[.38,-.665],[.27,-.43],[.46,-.42]].forEach(([x,y],i)=>i?cs.lineTo(x,y):cs.moveTo(x,y));
 const cur=grp(mesh(ext(cs,.14,.035,{bevelOffset:0}),dk,0,0,0),mesh(ext(cs,.08,.02,{bevelOffset:.045}),wh,0,0,-.03));p(cur,[0,0,.42],[2,-1,2],[0,0,3],.85);
 const bs=rshape(1.7,.86,.36);const tail=new T.Shape();tail.moveTo(-.6,-.25);tail.lineTo(-.72,-.66);tail.lineTo(-.18,-.36);
 const dots=[0,1,2].map(i=>mesh(ball(.105),wh,-.38+i*.38,0,.2));
 const bub=grp(mesh(ext(bs,.32,.09),re),mesh(ext(tail,.2,.05),re),...dots);p(bub,[-1.1,.78,.75],[-3,0,1],[0,0,-2],.2);
 // caneta
 const pen=grp(mesh(cyl(.1,.95),bl,0,.75,0),mesh(cyl(.105,.1),st,0,.24,0),mesh(cyl(.012,.24,.1),mat('#f3c98f'),0,.08,0),mesh(cyl(.1,.12),pk,0,1.28,0));p(pen,[1.42,.08,.62],[1,3,0],[3,0,2],.6);pen.rotation.z=-.28;
 const tg=[[-.75,2.3,1],[.45,2.16,.98],[1.2,2.6,.74]];
 return{g:K.g,parts:K.parts,tick(t){const c=t/2.4,q=floor(c)%3,f=c-floor(c),A=tg[(q+2)%3],B=tg[q],k=back(clamp(f/.35)),x=mix(A[0],B[0],k),y=mix(A[1],B[1],k),s=mix(A[2],B[2],k);
  sel.position.set(x,y,0);const grow=f>.4?sin(clamp((f-.4)/.6)*PI):0;sel.scale.setScalar(s*(1+grow*.16));
  cur.position.set(x+.62*s*(1+grow*.16),y-.62*s*(1+grow*.16),0);cur.scale.setScalar(f>.36&&f<.44?.86:1);
  [circ,tri,half].forEach((m,i)=>{const g=i===q?grow:0;m.scale.setScalar(1+g*.2);m.position.z=g*.28});tri.rotation.z=q===1?io(clamp((f-.4)/.5))*PI*2/3:0;
  wave.rotation.z=sin(t*2)*.1;dots.forEach((d,i)=>d.position.y=max(0,sin(t*5-i*.7))*.16);bub.position.y=sin(t*1.6)*.05;pen.rotation.y=t;pen.position.y=abs(sin(t*2.4))*.12}}};

/* 4. Celular com widgets em relevo, relógio na hora certa */
OBJ.phone=n=>{const K=kit(),{p}=K,wh=white(),dk=dark(),re=mat(n.a),bl=mat(n.b),ye=mat('#ffcb2e'),st=steel(),W=1.72,H=3.36;
 const body=grp(mesh(rbox(W,H,.2,.28,.06),mat('#b9bfca',.22,1)),mesh(rbox(W-.05,H-.05,.05,.26,.015),dk,0,0,.085),mesh(rbox(W-.14,H-.14,.02,.22,.006),mat('#ffe1ec',.3),0,0,.108),mesh(rbox(.46,.12,.02,.06,.006),dk,0,H/2-.19,.122),mesh(ball(.028),mat('#26315c',.1),.14,H/2-.19,.128),
  mesh(rbox(.05,.42,.09,.02,.01),st,W/2+.005,.5,0),mesh(rbox(.05,.26,.09,.02,.01),st,-W/2-.005,.75,0),mesh(rbox(.05,.26,.09,.02,.01),st,-W/2-.005,.42,0));
 p(body,[0,0,0],[0,-3,0],[0,5,0]);
 const Z=.17,tile=(w,h,m,x,y,from,...kids)=>{const g=grp(mesh(rbox(w,h,.12,.13,.035),m),...kids);const inner=grp(g);p(inner,[x,y,Z],from,[1.5,1.5,0]);return inner},tl=[];
 // relógio
 const hd=(l,w,m,z)=>{const g=grp(mesh(rbox(w,l,.03,w/2,.01),m,0,l*.4,0));g.position.z=z;return g},hh=hd(.17,.045,dk,.1),mm=hd(.25,.035,dk,.12),ss=hd(.27,.016,re,.14),ck=grp(mesh(cyl(.31,.05,.31,64),wh,0,0,.07,PI/2),hh,mm,ss,mesh(cyl(.03,.05),re,0,0,.13,PI/2));
 for(let i=0;i<12;i++){const a=i*PI/6;ck.add(mesh(new T.BoxGeometry(.014,i%3?.03:.055,.012),dk,sin(a)*.265,cos(a)*.265,.1,0,0,-a))}
 tl.push(tile(.72,.72,bl,-.38,.93,[-2,1,2],ck));
 // calendário do dia
 const d=new Date(),wk=d.toLocaleDateString('pt-BR',{weekday:'long'}).split('-')[0];
 const cal=mesh(new T.PlaneGeometry(.62,.62),new T.MeshStandardMaterial({roughness:.5,map:tex(400,400,(c,w,h)=>{c.fillStyle='#fffaf4';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#cf2622';c.font='700 62px Archivo,Arial';c.fillText(wk,200,94);c.fillStyle='#1b1a1e';c.font='900 236px Archivo,Arial';c.fillText(d.getDate(),200,312)})}),0,0,.062);cal.castShadow=false;
 tl.push(tile(.72,.72,wh,.38,.93,[2,1,2],cal));
 // gráfico
 const bars=[.3,.5,.38,.62,.48,.7].map((v,i)=>{const b=mesh(rbox(.13,1,.12,.05,.02),i===5?ye:wh,-.52+i*.205,0,.1);b.userData.v=v;return b});
 tl.push(tile(1.48,.84,re,0,.1,[0,0,3],...bars));
 // anel e botão
 const arc=mesh(new T.TorusGeometry(.21,.055,16,60,PI*1.45),bl,0,0,.1,0,0,PI/2);
 tl.push(tile(.72,.72,ye,-.38,-.73,[-2,-1,2],mesh(tor(.21,.045),wh,0,0,.08),arc));
 const heart=new T.Shape();heart.moveTo(0,-.2);heart.bezierCurveTo(-.42,.08,-.2,.34,0,.13);heart.bezierCurveTo(.2,.34,.42,.08,0,-.2);const he=mesh(ext(heart,.12,.035),re,0,-.01,.12);
 tl.push(tile(.72,.72,mat('#ff8dba'),.38,-.73,[2,-1,2],he));
 [re,bl,ye,dk].forEach((m,i)=>tl.push(tile(.27,.27,m,-.54+i*.36,-1.36,[0,-2,1],mesh(i%2?tor(.055,.02,32):ball(.05),wh,0,0,.07))));
 const root=grp(K.g);K.g.position.y=1.9;K.g.rotation.set(-.16,0,0);
 return{g:root,parts:K.parts,tick(t){K.g.position.y=1.92+sin(t*1.4)*.07;K.g.rotation.y=-.38+sin(t*.7)*.16;K.g.rotation.z=.07+sin(t*.9)*.02;
  tl.forEach((o,i)=>{const w=max(0,sin(t*1.8-i*.55));o.position.z=.03+w*w*.2;o.rotation.y=sin(t*1.8-i*.55)*.08});
  const D=new Date(),s=D.getSeconds()+D.getMilliseconds()/1e3,m=D.getMinutes()+s/60;ss.rotation.z=-s*PI/30;mm.rotation.z=-m*PI/30;hh.rotation.z=-(D.getHours()%12+m/60)*PI/6;
  bars.forEach((b,i)=>{const v=b.userData.v*.86*(1+.28*sin(t*2.2+i*1.1));b.scale.y=v;b.position.y=-.32+v/2});arc.rotation.z=t*1.2;he.scale.setScalar(1+max(0,sin(t*4.5))**8*.22)}}};

/* 5. Editor de curvas: a curva comanda as barras em tempo real */
OBJ.motion=n=>{const K=kit(),{p}=K,wh=white(),dk=dark(),ye=mat(n.a),pk=mat(n.b),st=steel(),bl=mat('#2743e6');
 const W=3.2,H=2.1,x0=-1.25,y0=-.7,gw=2.5,gh=1.4,pan=grp(mesh(rbox(W,H,.18,.16,.05),dk),mesh(rbox(W-.16,H-.16,.02,.12,.006),mat('#2b2930',.7),0,0,.092));
 for(let i=0;i<=8;i++)pan.add(mesh(new T.BoxGeometry(i%4?.007:.014,gh+.16,.006),mat('#5b5560',.8),x0+gw*i/8,0,.106));for(let i=0;i<=4;i++)pan.add(mesh(new T.BoxGeometry(gw+.16,i%4?.007:.014,.006),mat('#5b5560',.8),0,y0+gh*i/4,.106));
 const N=150,beads=new T.InstancedMesh(ball(.044,14),ye,N);beads.castShadow=true;beads.frustumCulled=false;pan.add(beads);
 const dia=()=>mesh(ext((()=>{const s=new T.Shape();[[0,.15],[.15,0],[0,-.15],[-.15,0]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return s})(),.16,.035),wh);
 const k0=dia(),k1=dia();k0.position.set(x0,y0,.24);k1.position.set(x0+gw,y0+gh,.24);pan.add(k0,k1);
 const hs=[0,1].map(()=>{const r=mesh(cyl(.013,1,.013,10),wh),b=mesh(ball(.078),pk);pan.add(r,b);return{r,b}});
 const run=mesh(ball(.115),mat('#ffffff',.2)),line=mesh(rbox(.024,gh+.3,.03,.01,.006),pk,0,0,.17);pan.add(run,line);
 p(pan,[0,2.28,-.5],[0,3,-1],[3,0,0]);[-1,1].forEach(s=>p(grp(mesh(cyl(.05,1.35),st,0,.66,0),mesh(cyl(.22,.07),dk,0,.03,0)),[s*1.2,0,-.62],[s*2,0,0],[0,0,s*2]));
 const cols=[ye,pk,wh,bl,ye],hts=[.55,.85,.7,1.15,1],bars=hts.map((h,i)=>{const g=grp(mesh(rbox(.4,1,.4,.09,.05),cols[i],0,.5,0));p(g,[-1.16+i*.58,.03,.62],[0,-2,1],[0,2,0],.35+i*.07);return g});
 // brinquedos que se movem com a curva
 const track=mesh(rbox(2.9,.06,.1,.03,.02),dk),puck=mesh(tor(.13,.055),wh);p(grp(track,puck),[0,.09,1.18],[0,0,3],[0,0,0],.8);
 const presets=[[.42,0,.58,1],[.2,1.3,.4,1],[.85,0,.15,1],[.3,-.35,.55,1.4]],mm=new T.Matrix4(),B=(a,b,u)=>3*a*(1-u)**2*u+3*b*(1-u)*u*u+u**3;
 return{g:K.g,parts:K.parts,tick(t){const c=t/2.6,q=floor(c),f=c-q,A=presets[(q+3)%4],Z=presets[q%4],k=back(clamp(f/.28)),h=A.map((v,i)=>mix(v,Z[i],k));
  for(let i=0;i<N;i++){const u=i/(N-1);mm.makeTranslation(x0+gw*B(h[0],h[2],u),y0+gh*B(h[1],h[3],u),.2);beads.setMatrixAt(i,mm)}beads.instanceMatrix.needsUpdate=true;
  [[k0,h[0],h[1]],[k1,h[2],h[3]]].forEach(([d,u,v],i)=>{const x=x0+gw*u,y=y0+gh*v,o=hs[i];o.b.position.set(x,y,.26);const dx=x-d.position.x,dy=y-d.position.y;o.r.position.set((x+d.position.x)/2,(y+d.position.y)/2,.24);o.r.rotation.z=Math.atan2(dy,dx)-PI/2;o.r.scale.y=Math.hypot(dx,dy)||.01});
  const x=clamp((f-.3)/.6);let lo=0,hi=1;for(let i=0;i<16;i++){const m=(lo+hi)/2;B(h[0],h[2],m)<x?lo=m:hi=m}const e=B(h[1],h[3],lo);
  run.position.set(x0+gw*x,y0+gh*e,.28);line.position.x=x0+gw*x;k0.rotation.y=t*1.5;k1.rotation.y=-t*1.5;
  const o=q%2?1-e:e;bars.forEach((b,i)=>{const v=max(.08,mix(.22,hts[i],q%2?1-e:e)*(1));b.scale.set(1+(1-v)*.05,v,1)});puck.position.set(mix(-1.3,1.3,o),.09,0);puck.rotation.z=-o*9;puck.position.y=.21}}};

/* 6. Câmera de cinema com rolos girando e claquete */
OBJ.camera=n=>{const K=kit(),{p}=K,wh=white(),gr=mat('#4a444a',.45),dk=mat('#2a272c',.35),st=steel(),or=mat(n.a),ye=mat(n.b),cam=grp();
 const q=(...a)=>{const h=p(...a);cam.add(h);return h};
 q(grp(mesh(rbox(1.55,1.05,.78,.14,.06),or),mesh(rbox(1.3,.78,.04,.1,.012),dk,0,0,.39),mesh(rbox(.52,.3,.03,.05,.01),glow('#fff3ea'),-.28,.12,.415),mesh(cyl(.12,.06),st,.3,.16,.43,PI/2),mesh(cyl(.075,.09),ye,.3,.16,.45,PI/2),...[0,1,2,3].map(i=>mesh(cyl(.042,.04),i?wh:or,-.45+i*.16,-.22,.42,PI/2)),...[0,1,2,3,4].map(i=>mesh(rbox(.025,.24,.03,.01,.006),st,.3+i*.065,-.2,.41))),[0,0,0],[0,2,2],[0,3,0]);
 // rolos
 const reel=r=>{const s=new T.Shape();s.absarc(0,0,r,0,PI*2);for(let i=0;i<5;i++){const h=new T.Path(),a=i*PI*.4;h.absarc(cos(a)*r*.58,sin(a)*r*.58,r*.215,0,PI*2,true);s.holes.push(h)}const d=ext(s,.05,.016);
  return grp(mesh(d,wh,0,0,.13),mesh(d,wh,0,0,-.13),mesh(cyl(r*.8,.18),dk,0,0,0,PI/2),mesh(cyl(r*.16,.4),ye,0,0,0,PI/2),mesh(tor(r*.98,.022),st,0,0,.13),mesh(tor(r*.98,.022),st,0,0,-.13))};
 const r1=reel(.6),r2=reel(.47);q(r1,[-.5,1.06,0],[-2,2,0],[0,0,5]);q(r2,[.6,.95,0],[2,2,0],[0,0,-5]);
 q(grp(mesh(rbox(1.2,.1,.2,.04,.02),dk),mesh(rbox(.1,.3,.16,.03,.015),dk,.1,.12,0)),[.05,.56,0],[0,1.5,0]);
 // lente (eixo x)
 const lens=grp(),L=(r,h,x,m,r2)=>lens.add(mesh(cyl(r,h,r2??r,64),m,x,0,0,0,0,-PI/2));L(.36,.18,.06,dk);L(.32,.3,.28,gr);L(.4,.2,.5,dk);L(.34,.24,.72,gr);L(.38,.2,.9,dk,.46);
 const ribs=grp();for(let i=0;i<44;i++){const a=i/44*PI*2;ribs.add(mesh(new T.BoxGeometry(.17,.03,.026),gr,.5,cos(a)*.405,sin(a)*.405,a))}lens.add(ribs);
 lens.add(mesh(tor(.37,.02),or,.62,0,0,0,PI/2),mesh(tor(.44,.03),st,1.0,0,0,0,PI/2));const gl=mesh(ball(.42,48),mat('#141a3c',.03,.1,{clearcoat:1,clearcoatRoughness:0,iridescence:1,iridescenceIOR:1.8}),.86,0,0);gl.scale.set(.36,.95,.95);lens.add(gl);
 for(let i=0;i<3;i++)lens.add(mesh(tor(.36-i*.08,.008),st,.985+i*.012,0,0,0,PI/2));q(lens,[.8,0,0],[3,0,0],[6,0,0]);
 q(grp(mesh(rbox(.42,.34,.3,.07,.03),dk),mesh(cyl(.15,.16,.2),gr,-.24,0,0,0,0,PI/2)),[-.92,.16,.0],[-2,0,0],[0,0,2]);
 const tally=mesh(ball(.055),glow('#ff3b2f'),.62,.6,.28);q(tally,[0,0,0],[0,1,0]);
 K.g.add(cam);
 p(grp(mesh(cyl(.3,.12),dk),mesh(cyl(.16,.2),st,0,-.14,0),mesh(cyl(.24,.1),dk,0,-.27,0)),[0,1.42,0],[0,-1,0]);
 for(let i=0;i<3;i++){const a=i*PI*2/3+PI/6,l=grp(mesh(cyl(.055,.8),dk,0,-.38,0),mesh(cyl(.075,.1),or,0,-.76,0),mesh(cyl(.038,.62),st,0,-1.02,0),mesh(ball(.07),dk,0,-1.32,0)),h=grp(l);l.rotation.z=.46;h.rotation.y=a;p(h,[0,1.2,0],[cos(a)*2,-1,-sin(a)*2],[0,2,0])}
 // claquete
 const stripe=()=>{const s=grp(mesh(rbox(1.1,.17,.09,.03,.012),dk));for(let i=0;i<4;i++){const m=mesh(ext((()=>{const s=new T.Shape();s.moveTo(0,-.07);s.lineTo(.12,-.07);s.lineTo(.2,.07);s.lineTo(.08,.07);return s})(),.1,.004),wh,-.5+i*.26,0,0);s.add(m)}return s};
 const arm=grp(),as=stripe();as.position.set(.55,.09,0);arm.add(as);arm.position.set(-.55,.66,0);const lo=stripe();lo.position.set(0,.6,0);
 const tx=mesh(new T.PlaneGeometry(1.0,.44),new T.MeshStandardMaterial({roughness:.7,map:tex(800,352,(c,w,h)=>{c.fillStyle='#2a272c';c.fillRect(0,0,w,h);c.strokeStyle=c.fillStyle='#fff3ea';c.lineWidth=6;c.strokeRect(14,14,772,324);c.beginPath();c.moveTo(14,130);c.lineTo(786,130);c.moveTo(400,130);c.lineTo(400,338);c.stroke();c.font='800 78px Archivo,Arial';c.fillText('Kling 4.5',40,100);c.font='600 40px Archivo,Arial';c.fillText('clipe',40,186);c.fillText('saída',426,186);c.font='800 84px Archivo,Arial';c.fillText('45 s',40,296);c.fillText('1080p',426,296)})}),0,.25,.052);
 const clap=grp(mesh(rbox(1.1,.52,.09,.04,.012),dk,0,.25,0),tx,lo,arm);clap.rotation.set(-.2,-.25,0);p(clap,[.72,.06,1.18],[2,0,2],[0,3,0],.8);
 return{g:K.g,parts:K.parts,tick(t){cam.position.y=2.06;cam.rotation.y=-.62+sin(t*.8)*.42;cam.rotation.z=sin(t*.55)*.07;r1.rotation.z=-t*2.2;r2.rotation.z=-t*2.8;ribs.rotation.x=sin(t*.9)*1.4;tally.visible=t%1<.6;
  const f=(t%3.4)/3.4;arm.rotation.z=f<.5?.62*back(clamp(f/.35)):f<.56?.62*(1-(f-.5)/.06):.05*abs(sin((f-.56)*40))*max(0,1-(f-.56)*8);clap.position.y=f>.56&&f<.62?.03:0}}};

/* 7. Dois personagens no mesmo corpo: o anel troca um pelo outro */
OBJ.swap=n=>{const K=kit(),{p}=K,up=new T.Plane(new T.Vector3(0,1,0),0),dn=new T.Plane(new T.Vector3(0,-1,0),0),st=steel();
 const make=(robot,pl)=>{const m=(c,r,me=0)=>mat(c,r,me,{clippingPlanes:[pl],clipShadows:true,side:T.DoubleSide}),A=m(robot?'#fffaf4':n.a),B=m(robot?'#2743e6':'#fff3ea'),D=m('#1b1a1e',.3),Y=m(n.b),S=m('#d9dde2',.24,1),J=m('#ffb0cf');
  const root=grp(),limb=(x,y,arm)=>{const g=grp();g.position.set(x,y,0);if(robot){for(let i=0;i<4;i++)g.add(mesh(tor(.1,.045,28),i%2?S:D,0,-.08-i*.08,0,PI/2));g.add(arm?mesh(ball(.17),B,0,-.5,0):mesh(rbox(.36,.24,.52,.09,.04),B,0,-.5,.07))}else{g.add(mesh(new T.CapsuleGeometry(.13,.26,8,20),A,0,-.2,0),arm?mesh(ball(.155),B,0,-.44,0):mesh(new T.CapsuleGeometry(.16,.16,8,20),B,0,-.5,.08,PI/2))}root.add(g);return g};
  const head=grp();head.position.y=1.98;
  if(robot){root.add(mesh(rbox(1.0,.98,.72,.2,.07),A,0,1.12,0),mesh(rbox(.62,.42,.05,.08,.015),D,0,1.2,.36),mesh(cyl(.07,.05),m(n.a),-.16,1.2,.4,PI/2),mesh(cyl(.07,.05),Y,.02,1.2,.4,PI/2),mesh(cyl(.07,.05),B,.2,1.2,.4,PI/2),mesh(cyl(.2,.14),S,0,1.64,0));
   head.add(mesh(rbox(1.22,.86,.8,.24,.08),A,0,.18,0),mesh(rbox(.98,.56,.06,.18,.02),D,0,.17,.4),mesh(cyl(.17,.12),B,.65,.18,0,0,0,PI/2),mesh(cyl(.17,.12),B,-.65,.18,0,0,0,PI/2),mesh(cyl(.028,.32),S,0,.75,0),mesh(ball(.1),m(n.a),0,.94,0));
   [-.22,.22].forEach(x=>head.add(mesh(rbox(.13,.24,.03,.06,.01),glow('#9fe2ff',{clippingPlanes:[pl]}),x,.19,.44)))}
  else{root.add(mesh(new T.CapsuleGeometry(.46,.36,14,40),A,0,1.1,0));const belly=mesh(ball(.36),B,0,1.04,.2);belly.scale.set(.95,1.15,.95);root.add(belly,mesh(tor(.36,.11),Y,0,1.58,0,PI/2),mesh(rbox(.2,.46,.08,.05,.025),Y,.22,1.34,.46,-.12,0,.12));
   const tail=mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0,.85,-.4],[.2,.8,-.75],[.62,1.05,-.85],[.72,1.5,-.7]].map(v=>new T.Vector3(...v))),40,.1,14),A);root.add(tail,mesh(ball(.12),B,.72,1.52,-.7));
   const sk=mesh(ball(.6,48),A,0,.2,0);sk.scale.set(1.08,.88,.95);const mz=mesh(ball(.25),B,0,.04,.45);mz.scale.set(1.2,.78,.8);head.add(sk,mz,mesh(ball(.07),D,0,.13,.65));
   [-1,1].forEach(s=>{const e=mesh(cyl(.21,.42,.03,32),A,s*.4,.7,0,0,0,-s*.3),i=mesh(cyl(.12,.28,.02,24),J,s*.395,.67,.09,0,0,-s*.3);head.add(e,i,mesh(ball(.085),D,s*.25,.27,.5),mesh(ball(.026),B,s*.225,.305,.575),mesh(ball(.08),J,s*.42,.08,.42))})}
  root.add(head);return{root,head,aL:limb(-.58,1.45,1),aR:limb(.58,1.45,1),lL:limb(-.24,.66,0),lR:limb(.24,.66,0)}};
 const cs=[make(true,up),make(false,dn)];p(grp(cs[0].root,cs[1].root),[0,0,0],[0,3,0],[0,5,0],0);
 const ring=grp(mesh(tor(1.12,.05,90),st,0,0,0,PI/2),mesh(tor(1.12,.022,90),glow('#ffffff'),0,.055,0,PI/2));const film=mesh(new T.CircleGeometry(1.1,64),glow('#ffffff',{transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false}),0,0,0,PI/2);film.castShadow=false;ring.add(film);
 for(let i=0;i<4;i++){const a=i*PI/2+PI/4;ring.add(mesh(rbox(.2,.16,.2,.04,.02),mat(n.a),cos(a)*1.17,0,sin(a)*1.17,0,-a))}
 p(ring,[0,0,0],[0,4,0],[0,4,0],.35);
 for(let i=0;i<4;i++){const a=i*PI/2+PI/4;p(grp(mesh(cyl(.03,3.35),st,0,1.68,0),mesh(ball(.07),mat(n.b),0,3.38,0),mesh(cyl(.1,.08),mat('#1b1a1e'),0,.04,0)),[cos(a)*1.32,0,sin(a)*1.32],[cos(a)*2,0,sin(a)*2],[0,0,0],.2+i*.07)}
 return{g:K.g,parts:K.parts,tick(t){const c=t/3.1,q=floor(c),f=io(clamp((c-q-.14)/.72)),y=mix(-.06,3.3,q%2?1-f:f);ring.position.y=y;up.constant=-y;dn.constant=y;
  const b=t*4.2;cs.forEach(o=>{const s=abs(sin(b/2));o.root.position.y=s*.13+.0;o.root.scale.set(1+.03*(1-s),1-.05*(1-s),1+.03*(1-s));o.root.rotation.y=sin(b/4)*.35;o.root.rotation.z=sin(b/2)*.05;o.head.rotation.z=-sin(b/2)*.13;o.head.rotation.y=sin(b/4+.6)*.2;
   o.aL.rotation.set(sin(b/2)*.7,0,-.65-s*.9);o.aR.rotation.set(-sin(b/2)*.7,0,.65+s*.9);o.lL.rotation.x=max(0,sin(b/2))*-.55;o.lR.rotation.x=max(0,-sin(b/2))*-.55})}}};

/* 8. Tag de código com uma película orbitando; cada quadro é um passo da animação */
OBJ.film=n=>{const K=kit(),{p}=K,bl=mat(n.a),wh=white(),re=mat('#cf2622'),dk=mat('#1d1a1c',.3);
 const chev=()=>{const s=new T.Shape();[[.34,.84],[-.42,.14],[-.42,-.14],[.34,-.84],[.34,-.42],[-.06,0],[.34,.42]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return ext(s,.5,.075)};
 const a=mesh(chev(),bl),b=mesh(chev(),bl);b.rotation.z=PI;const sl=new T.Shape();[[-.3,-.92],[.02,-.92],[.3,.92],[-.02,.92]].forEach(([x,y],i)=>i?sl.lineTo(x,y):sl.moveTo(x,y));const s=mesh(ext(sl,.5,.075),wh);
 const tag=grp();[[a,-.88],[s,0],[b,.88]].forEach(([m,x],i)=>tag.add(p(m,[x,0,0],[x*2,2.5,0],[4,0,2],i*.1)));tag.position.y=1.85;K.g.add(tag);
 const N=28,R=1.86,w=2*PI*R/N,h=.74,fs=rshape(w*1.004,h,.001);for(const y of[-1,1])for(let i=0;i<3;i++){const c=new T.Path(),x=(i-1)*w/3,yy=y*(h/2-.075),u=.038,v=.034;c.moveTo(x-u,yy-v);c.lineTo(x-u,yy+v);c.lineTo(x+u,yy+v);c.lineTo(x+u,yy-v);c.closePath();fs.holes.push(c)}
 const inst=(g,m,k=N)=>{const o=new T.InstancedMesh(g,m,k);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;return o},band=grp(),
  st=inst(ext(fs,.035,.004),dk),pn=inst(rbox(w*.86,h*.6,.052,.03,.006),mat('#ffffff',.35)),bo=inst(ball(.085,20),mat('#ffffff',.3)),fl=inst(rbox(w*.7,.022,.06,.01,.004),dk);
 const M=new T.Matrix4(),Q=new T.Matrix4(),pal=['#fff3ea','#ffcb2e','#ffb0cf','#86cdff'].map(c=>new T.Color(c));
 for(let i=0;i<N;i++){const an=i/N*PI*2;M.makeRotationY(an).multiply(Q.makeTranslation(0,0,R));st.setMatrixAt(i,M);pn.setMatrixAt(i,M);pn.setColorAt(i,pal[floor(i/7)]);const u=i%14/14;
  const hop=abs(sin(u*PI*2)),bm=M.clone().multiply(Q.makeTranslation(0,-.1+hop*.21,0)).multiply(new T.Matrix4().makeScale(1+(1-hop)*.28,1-(1-hop)*.28,.75));bo.setMatrixAt(i,bm);bo.setColorAt(i,new T.Color(i<14?'#cf2622':'#2743e6'));fl.setMatrixAt(i,M.clone().multiply(Q.makeTranslation(0,-.17,0)))}
 band.add(st,pn,bo,fl);const tilt=grp(band);tilt.rotation.set(.3,0,-.2);p(tilt,[0,1.85,0],[0,-1.5,0],[0,6,0],.3);
 p(grp(lathe([[0,0],[.62,0],[.62,.07],[.5,.12],[.14,.16],[.1,.3],[.1,.72],[.16,.8],[0,.8]],mat('#1d1a1c',.3))),[0,0,0],[0,-1.5,0],[0,0,0],.1);
 const orb=[re,mat('#ffcb2e'),wh].map((m,i)=>{const o=mesh(i?i>1?ext(rshape(.2,.2,.04),.2,.04):new T.ConeGeometry(.14,.26,32):ball(.13),m);p(o,[0,1.85,0],[0,2,0],[0,0,0],.6+i*.1);return o});
 return{g:K.g,parts:K.parts,tick(t){const k=floor(t*12)/12;band.rotation.y=-mix(t,k,.0)*.5;tilt.rotation.z=-.2+sin(t*.8)*.09;tag.position.y=1.85+sin(t*1.6)*.05;
  [a,s,b].forEach((m,i)=>{const f=(t*.45-i*.07)%1,v=f>0&&f<.3?sin(f/.3*PI):0;m.position.z=v*.25;m.scale.set(1+v*.1,1+v*.1,1+v*.35);m.position.x=(i-1)*v*.12});s.rotation.y=io(clamp((t%5-3.4)/1.2))*PI*2;
  orb.forEach((o,i)=>{const w=t*1.1+i*2.1;o.position.set(cos(w)*1.35,sin(w*1.0+i)*.95,sin(w)*1.35);o.rotation.set(t+i,t*1.3,0)})}}};
Object.assign(OBJ,{$:{mat,mesh,grp,lathe,rbox,tor,ball,cyl,clamp,io,back,mix}});
}
