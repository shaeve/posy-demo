// Posy art engine. compose() lays out the realistic bouquet; paint() turns it into an art style.
// Every flower exists once as a render plus a line map,
// so a new flower automatically works in every style.
const W=900,H=1120,BX=450,BY=800;
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c};
const cx2=c=>c.getContext('2d',{willReadFrequently:true});
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const NZ=(()=>{const r=rng(9),a=new Float32Array(65536);for(let i=0;i<65536;i++)a[i]=r();return a})();
function vn(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=(j&255)<<8,b=((j+1)&255)<<8,p=i&255,q=(i+1)&255;return(NZ[a|p]*(1-u)+NZ[a|q]*u)*(1-v)+(NZ[b|p]*(1-u)+NZ[b|q]*u)*v}

/* ---------- assets ---------- */
// img/<flower>.webp: one row per colour plus a last row of line maps, two views across.
// img/wrap-<shape>.webp: back, front / their line maps. img/wrap-<shape>-uv.png: where each pixel sits on the paper.
const cache={},sheets={};
const trim=(o,n)=>{const k=Object.keys(o);if(k.length>n)for(const q of k.slice(0,k.length-n))delete o[q]};
const sheet=f=>sheets[f]||(trim(sheets,9),sheets[f]=fetch('img/'+f).then(r=>{if(!r.ok)throw Error(f);return r.blob()}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'})).catch(e=>{delete sheets[f];throw e}));
const cell=(f,col,row,w,h)=>sheet(f).then(b=>{const c=cv(w,h);cx2(c).drawImage(b,col*w,(row<0?b.height/h-1:row)*h,w,h,0,0,w,h);return c});
function load(name){if(cache[name])return cache[name];const n=name.replace(/\.\w+$/,'').split('-');let p;
 if(n[0]!=='w')p=cell(n[0]+'.webp',+n[2],n[1]==='l'?-1:+n[1],400,400);
 else if(['satin','twine','raffia','flow'].includes(n[1]))p=cell('ties.webp',n[2]?1:0,['satin','twine','raffia','flow'].indexOf(n[1]),W,H);
 else if(n[3]==='uv')p=cell(`wrap-${n[1]}-uv.png`,n[2]==='f'?1:0,0,W,H);
 else p=cell(`wrap-${n[1]}.webp`,n[2]==='f'?1:0,n[3]?1:0,W,H);
 trim(cache,150);cache[name]=p;p.catch(()=>delete cache[name]);return p}
const GRADE={
 dried:(r,g,b)=>{const l=.3*r+.59*g+.11*b;return[l*.55+r*.42+22,l*.5+g*.40+12,l*.48+b*.30]},
 golden:(r,g,b)=>{const l=.3*r+.59*g+.11*b,k=.80+.42*l/255;return[(l+(r-l)*1.08)*k*1.06+8,(l+(g-l)*1.05)*k*.985+3,(l+(b-l)*1.05)*k*.84]},
 pastel:(r,g,b)=>[r*.55+108,g*.55+106,b*.55+110],
 moody:(r,g,b)=>{const l=.3*r+.59*g+.11*b;return[(l+(r-l)*1.15)*.66,(l+(g-l)*1.0)*.60,(l+(b-l)*1.1)*.70+6]},
 mono:(r,g,b)=>{const l=.35*r+.5*g+.15*b;return[l*1.02,l,l*.97]}};
const graded={};
async function sprite(name,mood){const c=await load(name);if(!GRADE[mood])return c;const k=name+mood;if(graded[k])return graded[k];trim(graded,110);const o=cv(c.width,c.height),x=cx2(o);x.drawImage(c,0,0);const d=x.getImageData(0,0,o.width,o.height),a=d.data,f=GRADE[mood];for(let i=0;i<a.length;i+=4)if(a[i+3]){const q=f(a[i],a[i+1],a[i+2]);a[i]=q[0];a[i+1]=q[1];a[i+2]=q[2]}x.putImageData(d,0,0);return graded[k]=o}

/* ---------- wrapping paper textures (a 1024px tile covers 4 paper units and repeats) ---------- */
const NEWS='Peonies open early after a warm week in the valley. Growers say the first cut will reach the market by Friday. A bunch tied with string lasts longest in cool water. Change it daily and trim each stem at a slant. Tulips keep growing in the vase and lean toward the window. Lavender dries best hung upside down in the dark. Ask the florist which stems are in season, then pick the one that smells of summer. ';
const TEX={
 plain:{n:'Plain',c:'#e9c3cc'},kraft:{n:'Kraft',c:'#c69a67'},news:{n:'Newspaper',c:'#e9ddc3'},music:{n:'Sheet music',c:'#f1e7d0'},script:{n:'Old letter',c:'#ead9b8'},stripe:{n:'Stripes',c:'#f0dfe2'},dots:{n:'Polka dots',c:'#d9687f'},gingham:{n:'Gingham',c:'#7fa6d6'},burlap:{n:'Burlap',c:'#b7935f'},marble:{n:'Marble',c:'#eeeae6'},wash:{n:'Brushed paint',c:'#5d7fb8'},botanic:{n:'Leaf print',c:'#dfe6d2'},foil:{n:'Gold fleck',c:'#2f4a43'},vellum:{n:'Frosted',c:'#f3efe8'},gloss:{n:'Glossy film',c:'#1d1c20'},tulle:{n:'Tulle net',c:'#26242a'}};
function tex(kind,color){
 const S=1024,c=cv(S,S),x=cx2(c),r=rng(kind.length*77+5),[R,G,B]=rgb(color),L=.3*R+.59*G+.11*B,dark=L<120;
 const ink=dark?`rgba(255,250,240,`:`rgba(${R*.22|0},${G*.2|0},${B*.24|0},`;
 x.fillStyle=color;x.fillRect(0,0,S,S);
 const wrapDraw=(px,py,m,f)=>{for(const dx of[0,-S,S])for(const dy of[0,-S,S])if(px+dx>-m&&px+dx<S+m&&py+dy>-m&&py+dy<S+m){x.save();x.translate(px+dx,py+dy);f();x.restore()}};
 if(kind==='kraft')for(let i=0;i<9000;i++){const l=4+r()*18,a=r()*6.28;x.strokeStyle=r()<.5?`rgba(70,40,10,${.05+r()*.13})`:`rgba(255,235,200,${.05+r()*.14})`;x.lineWidth=.6+r()*1.2;x.beginPath();const px=r()*S,py=r()*S;x.moveTo(px,py);x.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l*.5);x.stroke()}
 if(kind==='news'){const w=NEWS.split(' ');let k=0;x.fillStyle=ink+'.85)';for(let col=0;col<4;col++){const x0=col*256+14,cw=228;let y=22;while(y<S-8){if(r()<.09&&y<S-120){x.font='700 32px Georgia,serif';x.fillText(['Garden Gazette','Late Bloom','Spring Issue','Petal Post'][k%4],x0,y+22,cw);y+=44;if(r()<.6){x.fillStyle=ink+'.28)';x.fillRect(x0,y-8,cw,58);x.fillStyle=ink+'.85)';y+=70}}x.font='13px Georgia,serif';let s='';while(x.measureText(s+w[k%w.length]).width<cw)s+=w[k++%w.length]+' ';x.fillText(s,x0,y,cw);y+=15.5}x.fillStyle=ink+'.35)';x.fillRect(col*256+1,0,1.2,S);x.fillStyle=ink+'.85)'}}
 if(kind==='music')for(let row=0;row<8;row++){const y=row*128+34;x.strokeStyle=ink+'.6)';x.lineWidth=1.3;for(let l=0;l<5;l++){x.beginPath();x.moveTo(0,y+l*11);x.lineTo(S,y+l*11);x.stroke()}for(let b=0;b<S;b+=256){x.beginPath();x.moveTo(b+3,y);x.lineTo(b+3,y+44);x.stroke()}x.fillStyle=ink+'.85)';x.strokeStyle=ink+'.85)';for(let i=0;i<S-20;i+=30+r()*22){const ny=y+Math.floor(r()*9)*5.5;x.save();x.translate(i+22,ny);x.rotate(-.35);x.beginPath();x.ellipse(0,0,6.6,4.6,0,0,7);x.fill();x.restore();x.lineWidth=1.7;x.beginPath();x.moveTo(i+28,ny);x.lineTo(i+28,ny-32);if(r()<.4)x.quadraticCurveTo(i+34,ny-22,i+38,ny-14);x.stroke()}}
 if(kind==='script'){x.strokeStyle=ink+'.62)';for(let y=30;y<S;y+=42){let px=0;while(px<S-20){const n=3+r()*7;x.lineWidth=1.7;x.beginPath();x.moveTo(px,y);for(let i=0;i<n;i++){const h=r()<.25?22:9,w=9+r()*4;x.bezierCurveTo(px+w*.9,y-h,px+w*.1,y-h,px+w*.7,y+(r()<.12?14:0));px+=w}x.stroke();px+=14}}}
 if(kind==='stripe'){x.fillStyle=dark?'rgba(255,255,255,.75)':ink+'.0)';if(!dark)x.fillStyle=`rgb(${R*.72|0},${G*.55|0},${B*.6|0})`;for(let i=0;i<S;i+=64)x.fillRect(i,0,22,S)}
 if(kind==='dots'){x.fillStyle=dark||L<190?'rgba(255,252,246,.95)':`rgb(${R*.7|0},${G*.5|0},${B*.55|0})`;for(let j=0;j<16;j++)for(let i=0;i<16;i++)wrapDraw(i*64+(j%2)*32,j*64,20,()=>{x.beginPath();x.arc(0,0,13,0,7);x.fill()})}
 if(kind==='gingham'){x.fillStyle='rgba(255,255,255,.88)';x.fillRect(0,0,S,S);x.fillStyle=`rgba(${R},${G},${B},.62)`;for(let i=0;i<S;i+=64){x.fillRect(i,0,32,S);x.fillRect(0,i,S,32)}}
 if(kind==='burlap')for(let j=0;j<S;j+=8)for(let i=0;i<S;i+=8){const o=((i+j)/8)%2,v=(r()-.5)*.25;x.fillStyle=o?`rgba(255,240,205,${.22+v})`:`rgba(50,28,5,${.30+v})`;x.fillRect(i+(o?0:1),j+(o?1:0),o?8:6,o?6:8);x.fillStyle='rgba(40,22,5,.35)';x.fillRect(i+7,j+7,1.6,1.6)}
 if(kind==='marble'||kind==='wash'||kind==='vellum'){const d=x.getImageData(0,0,S,S),a=d.data;const P=(u,v,f)=>{const s=S/f,fx=u/s,fy=v/s,t=u/S,g=(z,y)=>vn(z,y);return g(fx,fy)*(1-t)+g(fx-f,fy)*t};for(let y=0;y<S;y++)for(let i=0;i<S;i++){const k=(y*S+i)*4;let m;if(kind==='marble'){const n=P(i,y,5)*3+P(i,y,14);const v=Math.pow(1-Math.abs(Math.sin((i+y)/S*Math.PI*3+n*2.2)),7);m=1-v*.55-P(i,y,9)*.08}else if(kind==='wash'){const n=P(i,y*.16,7);m=.72+n*.5+(vn(i*.5,y*.03)-.5)*.22}else m=.97+P(i,y,24)*.06;for(let q=0;q<3;q++)a[k+q]=kind==='wash'&&m>1?a[k+q]+(255-a[k+q])*(m-1)*1.6:a[k+q]*m}x.putImageData(d,0,0)}
 if(kind==='botanic'){x.fillStyle=x.strokeStyle=dark?'rgba(255,255,250,.7)':`rgb(${R*.5|0},${G*.62|0},${B*.48|0})`;for(let i=0;i<34;i++){const px=(i%6)*171+((i/6|0)%2)*85,py=(i/6|0)*171,a=r()*6.28;wrapDraw(px,py,90,()=>{x.rotate(a);x.lineWidth=2.4;x.beginPath();x.moveTo(0,55);x.quadraticCurveTo(8,0,0,-55);x.stroke();for(let q=0;q<5;q++)for(const s of[-1,1]){x.save();x.translate(3,40-q*21);x.rotate(s*.95);x.beginPath();x.ellipse(0,-15,5.5,15,0,0,7);x.fill();x.restore()}})}}
 if(kind==='tulle'){x.clearRect(0,0,S,S);x.fillStyle=`rgba(${R},${G},${B},.42)`;x.fillRect(0,0,S,S);x.strokeStyle=`rgba(${R*.8|0},${G*.8|0},${B*.8|0},.9)`;x.lineWidth=1.5;x.beginPath();for(let i=-S;i<S*2;i+=10.24){x.moveTo(i,0);x.lineTo(i+S,S);x.moveTo(i,0);x.lineTo(i-S,S)}x.stroke()}
 if(kind==='foil')for(let i=0;i<900;i++){const s=1.5+Math.pow(r(),5)*15;x.fillStyle=`hsl(${40+r()*8},${60+r()*20}%,${52+r()*28}%)`;const px=r()*S,py=r()*S;x.beginPath();for(let q=0;q<5;q++)x.lineTo(px+Math.cos(q*1.26+r())*s,py+Math.sin(q*1.26+r())*s);x.fill()}
 return c}
const wrapCache={};
async function wrapPart(shape,part,kind,color){
 const key=[shape,part,kind,color].join();if(wrapCache[key])return wrapCache[key];
 const[sh,uv]=await Promise.all([load(`w-${shape}-${part}.webp`),load(`w-${shape}-${part}-uv.png`)]);
 const T=cx2(tex(kind,color)).getImageData(0,0,1024,1024).data,o=cv(W,H),x=cx2(o);x.drawImage(sh,0,0);const d=x.getImageData(0,0,W,H),a=d.data,U=cx2(uv).getImageData(0,0,W,H).data;
 const norm=shape==='vase'?.70:part==='f'?.60:.76,sc=20/4095*256,L=rgb(color),lum=(L[0]+L[1]+L[2])/765;
 for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;let j=i;if(!U[i]&&i>=4&&U[i-4])j=i-4;else if(!U[i]&&U[i+4])j=i+4;
  const u=(U[j]<<4|U[j+2]>>4)*sc,v=(U[j+1]<<4|U[j+2]&15)*sc;const k=((v&1023)<<10|(u&1023))<<2;let s=a[i]/255/norm;s=s>1?1+(s-1)*.55:Math.pow(s,kind==='gloss'?1.7:1.25);const hi=Math.max(0,s-1)*(1.3-lum)*170+(shape==='vase'?Math.max(0,a[i]/255-.70)*330:kind==='gloss'?Math.pow(Math.max(0,s-.62),2)*230:0);
  a[i]=T[k]*s+hi;a[i+1]=T[k+1]*s+hi;a[i+2]=T[k+2]*s+hi;if(kind==='vellum')a[i+3]*=part==='f'?.62:.72;if(kind==='tulle')a[i+3]*=T[k+3]/255}
 x.putImageData(d,0,0);const ks=Object.keys(wrapCache);if(ks.length>8)delete wrapCache[ks[0]];return wrapCache[key]=o}
async function ribbonPart(type,color){const base=type==='organza'||type==='double'?'flow':type,shiny=base==='satin'||base==='flow',s=await load('w-'+base+'.webp');
 const tint=(hex,al)=>{const o=cv(W,H),x=cx2(o);x.drawImage(s,0,0);const d=x.getImageData(0,0,W,H),a=d.data,[r,g,b]=rgb(hex);for(let i=0;i<a.length;i+=4)if(a[i+3]){const q=a[i]/255/.62,m=Math.pow(Math.min(q,1),1.2),h=Math.max(0,q-.95)*(shiny?190:60);a[i]=r*m+h;a[i+1]=g*m+h;a[i+2]=b*m+h;if(al)a[i+3]*=clamp(.42+(1-m)*.75)}x.putImageData(d,0,0);return o};
 if(type!=='double')return tint(color,type==='organza');const o=cv(W,H),x=cx2(o);x.save();x.translate(450,800);x.scale(-1.26,1.14);x.translate(-450,-792);x.drawImage(tint('#f4ede0'),0,0);x.restore();x.save();x.globalCompositeOperation='source-atop';x.restore();x.drawImage(tint(color),0,0);return o}

/* ---------- arrangement ---------- */
const ARR={
 above:{n:'Full, from above',cx:450,cy:405,rx:206,ry:186},
 round:{n:'Round dome',cx:450,cy:415,rx:225,ry:180},
 posy:{n:'Tight posy',cx:450,cy:455,rx:180,ry:135},
 garden:{n:'Tall garden',cx:450,cy:345,rx:190,ry:265},
 wild:{n:'Wild meadow',cx:450,cy:375,rx:285,ry:235},
 fan:{n:'Fan',cx:450,cy:400,rx:300,ry:170},
 cascade:{n:'Cascade',cx:430,cy:440,rx:205,ry:190},
 sweep:{n:'Side sweep',cx:460,cy:390,rx:270,ry:185}};
function layout(stems,arr,seed,CAT,shape){const free=shape==='free';
 const A0=ARR[arr]||ARR.round,r=rng(seed*7919+3),grow=clamp(1+(stems.length-18)/170,1,1.24),gy=arr==='garden'?1+(grow-1)*.15:grow,A={cx:A0.cx,cy:A0.cy-(grow-1)*110+(free?40:0),rx:A0.rx*grow*(free?.9:1),ry:A0.ry*gy*(free?.9:1)},hd=stems.filter(s=>!CAT[s.k].sprig),sp=stems.filter(s=>CAT[s.k].sprig);
 let area=0;hd.forEach(s=>area+=(CAT[s.k].size*150)**2*.7);
 const k=clamp(Math.sqrt(Math.PI*A.rx*A.ry*1.75/Math.max(area,1)),.17,free?2.15:1.7);
 hd.forEach((s,i)=>{s._o=CAT[s.k].size*(1+(r()-.5)*.5)});
 const ord=[...hd].sort((a,b)=>b._o-a._o),n=ord.length;
 ord.forEach((s,i)=>{const t=Math.sqrt((i+.35)/n),a=i*2.39996+seed*1.7;let x=Math.cos(a)*t,y=Math.sin(a)*t;
  if(arr==='garden')y=y*.95-.1*(1-s._o);if(arr==='fan'){const q=n<2?0:(i/(n-1)-.5)*2;x=q*.98*(i%2?1:-1)*(i%2?1:1);x=((i*0.618+.5)%1-.5)*1.95;y=x*x*.75-.55+(i%3)*.48}
  if(arr==='wild'){x+=(r()-.5)*.35;y+=(r()-.5)*.35}
  s.w=CAT[s.k].size*150*k*(arr==='wild'?.8+r()*.34:.93+r()*.14)*(arr==='garden'?1-.22*Math.max(0,-y):1);s.x=A.cx+x*A.rx;s.y=A.cy+y*A.ry});
 for(let it=0,N=Math.round(clamp(3e6/Math.max(1,n*n),4,90));it<N;it++){for(let i=0;i<n;i++){const a=ord[i];for(let j=i+1;j<n;j++){const b=ord[j],m=(a.w+b.w)*(arr==='posy'?.31:.36);let dx=b.x-a.x,dy=(b.y-a.y)*1.12,d=Math.hypot(dx,dy)||1;if(d<m){const p=(m-d)/d*.25;a.x-=dx*p;a.y-=dy*p;b.x+=dx*p;b.y+=dy*p}}
   let ex=(a.x-A.cx)/A.rx,ey=(a.y-A.cy)/A.ry,e=Math.hypot(ex,ey);if(e>1){a.x-=(e-1)/e*ex*A.rx*.5;a.y-=(e-1)/e*ey*A.ry*.5}}}
 if(arr==='sweep')ord.forEach(s=>{const q=(s.x-A.cx)/A.rx;s.y-=q*105});
 if(arr==='cascade')ord.forEach((s,i)=>{const q=clamp((A.cx-s.x)/A.rx+.1,0,1);s.y+=q*150;s.x-=q*45;if(q>.45)s.over=1});
 ord.forEach(s=>{const e=Math.hypot((s.x-A.cx)/A.rx,(s.y-A.cy)/A.ry);s.v=(e>.72&&s.y<A.cy+40)||r()<.22?1:0;s.f=r()<.5?-1:1;s.rot=clamp((s.x-BX)*(s.v?.0021:.0011),-.75,.75)+(r()-.5)*.28;s.z=s.y+(s.over?500:0)});
 const m=sp.length;sp.sort((a,b)=>a.k<b.k?-1:1);const slots=sp.map((_,i)=>m<2?.5:i/(m-1));const step=m>4?(m%3?3:m%2?2:5):1;const idx=[];for(let s0=0;s0<step;s0++)for(let i=s0;i<m;i+=step)idx.push(i);
 sp.forEach((s,i)=>{const t=(slots[idx[i]]-.5)*2,sprd=arr==='garden'?.42:arr==='posy'?.5:arr==='wild'?.74:arr==='fan'?.86:.62;let a=t*sprd+(r()-.5)*.09+(arr==='sweep'?.22:0);const reach=(arr==='garden'?745:arr==='posy'?565:arr==='wild'?690:arr==='fan'?640:650)*(1-.13*Math.abs(t))*(.93+r()*.14)*(m>9?1-r()*Math.min(.30,(m-9)*.012):1);
  s.w=CAT[s.k].size*(CAT[s.k].wide||165)*clamp(Math.sqrt(22/m),.55,1)*clamp(k*1.1,.8,1.3);const h=s.w;s.a=a;s.rot=a*.95;const D=reach-h*.5;s.x=clamp(BX+Math.sin(a)*D,h*.36,W-h*.36);s.y=BY-Math.cos(a)*D;s.v=i%2;s.f=a>0?1:-1;s.z=-1000+i+(i%3===1?1000+A.cy-60:0)});
 if(free||arr==='above')sp.forEach((s,i)=>{const top=arr==='above'&&i%2===0,r0=rng(seed+i*31),a=(i+.5)/m*(free?4.0:5.0)-(free?2.0:2.5)+(r0()-.5)*.3;s.nostem=1;if(top){const t=.25+r0()*.6,b=r0()*6.28;s.w*=.62;s.x=A.cx+Math.cos(b)*A.rx*t;s.y=A.cy+Math.sin(b)*A.ry*t-20;s.rot=clamp((s.x-A.cx)/A.rx*.9,-1,1)+(r0()-.5)*.4;s.z=s.y+40}else{const D=A.rx*1.12-(free?0:20)-s.w*.10;s.rot=a;s.x=A.cx+Math.sin(a)*D;s.y=A.cy+(free?50:10)-Math.cos(a)*D*(A.ry/A.rx);s.z=-1000+i}});else sp.forEach(s=>{delete s.nostem});
 stems.forEach(s=>{if(s.pin){s.x=s.pin.x;s.y=s.pin.y;if(s.pin.z!=null)s.z=s.pin.z}if(s.mul)s.w*=s.mul;if(s.add)s.rot+=s.add});
 return stems}

// greenery that fills in around the chosen flowers without counting as stems
const GREEN={none:'None',leafy:'Leafy branches',eucalyptus:'Eucalyptus',fern:'Fern',grass:'Wispy grass',mixed:'Mixed',dark:'Dark leaves'};
function greens(S,CAT){const ix=(k,n)=>Math.max(0,CAT[k].cols.findIndex(c=>c[0]===n)),M={leafy:[['leafy',0],['leafy',1]],eucalyptus:[['eucalyptus',0]],fern:[['fern',0]],grass:[['grass',0],['grass',1]],mixed:[['leafy',0],['solidago',0],['leafy',1],['grass',1]],dark:[['ruscus',ix('ruscus','Black')],['eucalyptus',ix('eucalyptus','Black')]]}[S.green];if(!M)return[];
 const free=S.shape==='free'||S.arr==='above',r=rng(S.seed*131+5),n=free?13:9;return Array.from({length:n},(_,i)=>{const[k,c]=M[i%M.length],t=(i+.5)/n*2-1,a=t*(free?(S.shape==='free'?2.05:2.7):.82)+(r()-.5)*.16,w=CAT[k].size*(free?190:185)*(.82+r()*.36)*(1+(S.shape==='free'?.22:.05)*Math.cos(a-.45));if(free){const D=w*.45+(S.arr==='above'?95:35);return{k,c,w,rot:a,x:450+Math.sin(a)*D,y:(S.arr==='above'?430:560)-Math.cos(a)*D,v:i%2,f:a>0?1:-1,z:-3000-Math.abs(t)*50+i%2,nostem:1}}const D=640*(1-.1*Math.abs(t))*(.92+r()*.14)-w*.5;return{k,c,w,rot:a*.96,x:BX+Math.sin(a)*D,y:BY-Math.cos(a)*D,v:i%2,f:a>0?1:-1,z:-3000+i}})}
function butterfly(x,ln,color,s,rot,open=1){x.save();x.rotate(rot);x.scale(s,s);const d=c=>{const n=rgb(color).map(v=>clamp(c<0?v*(1+c):v+(255-v)*c,0,255)|0);return`rgb(${n})`};for(const m of[-1,1]){x.save();x.scale(m*open,1);const w=[new Path2D('M2 -2C8 -26 34 -40 48 -32C56 -22 42 0 6 4Z'),new Path2D('M3 3C20 0 38 8 36 22C32 38 14 34 3 9Z')];w.forEach((q,i)=>{if(ln){x.fillStyle='#fff';x.fill(q);x.strokeStyle='#000';x.lineWidth=2.4;x.stroke(q);return}const g=x.createRadialGradient(4,2,2,8,0,50);g.addColorStop(0,d(-.35));g.addColorStop(.3,d(.1));g.addColorStop(.72,d(.5));g.addColorStop(1,d(-.55));x.fillStyle=g;x.fill(q);x.strokeStyle=d(-.78);x.lineWidth=2.2;x.stroke(q);x.save();x.clip(q);x.lineWidth=.8;x.strokeStyle=d(-.6);x.beginPath();for(const[a,b]of i?[[34,14],[30,30],[16,34]]:[[48,-32],[52,-20],[40,-4],[30,-38]]){x.moveTo(3,1);x.quadraticCurveTo(a*.5,b*.35,a,b)}x.stroke();if(!i){x.fillStyle='rgba(255,255,255,.85)';for(const[a,b]of[[45,-28],[49,-21],[44,-10]]){x.beginPath();x.arc(a,b,1.5,0,7);x.fill()}}x.restore()});x.restore()}x.fillStyle=ln?'#000':'#231d22';x.beginPath();x.ellipse(0,2,2.6,13,0,0,7);x.fill();x.strokeStyle=ln?'#000':'#231d22';x.lineWidth=1;x.beginPath();x.moveTo(0,-10);x.quadraticCurveTo(-4,-20,-9,-23);x.moveTo(0,-10);x.quadraticCurveTo(4,-20,9,-23);x.stroke();x.restore()}
function flies(S,stems){const n=+S.fly||0,r=rng(S.seed*53+9),h=stems.filter(s=>!s.auto&&s.z>-900);return Array.from({length:n},(_,i)=>{const s=h.length?h[Math.floor((i+.5)/n*h.length)]:{x:300+i*60,y:300,w:80},a=r()*6.28;return{x:clamp(s.x+Math.cos(a)*s.w*.42,90,810),y:s.y+Math.sin(a)*s.w*.38-12,s:.62+r()*.36,rot:(r()-.5)*1.5,o:.62+r()*.38}})}
// the gift tag and flower card go on after painting, so the words stay readable in every style
function overlay(c,S){const t=S.tag&&S.tagText,k=S.card&&S.cardText;if(!t&&!k)return c;const o=cv(W,H),x=cx2(o);x.imageSmoothingEnabled=c.width!==180;x.drawImage(c,0,0,W,H);const paper=(w,h,txt,hole)=>{x.shadowColor='rgba(30,20,10,.4)';x.shadowBlur=12;x.shadowOffsetY=5;x.fillStyle='#fbf5e8';x.beginPath();if(hole){x.moveTo(-w/2+16,-h/2);x.lineTo(w/2-16,-h/2);x.lineTo(w/2,-h/2+18);x.lineTo(w/2,h/2);x.lineTo(-w/2,h/2);x.lineTo(-w/2,-h/2+18)}else x.rect(-w/2,-h/2,w,h);x.closePath();x.fill();x.shadowColor='transparent';x.strokeStyle='rgba(120,90,60,.35)';x.lineWidth=1.5;x.stroke();if(hole){x.fillStyle='#8a6a4a';x.beginPath();x.arc(0,-h/2+15,5,0,7);x.fill()}x.fillStyle='#3b2f2a';x.textAlign='center';x.textBaseline='middle';let fs=34,L;do{fs-=2;x.font=`500 ${fs}px Caveat, cursive`;L=[''];for(const q of txt.split(/\s+/)){const z=(L[L.length-1]+' '+q).trim();if(x.measureText(z).width>w-20&&L[L.length-1])L.push(q);else L[L.length-1]=z}}while(fs>14&&(L.length*fs>h-(hole?40:24)||L.some(l=>x.measureText(l).width>w-14)));L.forEach((l,i)=>x.fillText(l,0,(hole?10:0)+(i-(L.length-1)/2)*fs*.98))};
 if(k){x.save();x.translate(640,265);x.rotate(.2);x.strokeStyle='#cdbb9b';x.lineWidth=5;x.beginPath();x.moveTo(-6,40);x.lineTo(-34,190);x.stroke();paper(168,116,S.cardText,0);x.restore()}
 if(t){const vase=S.shape==='vase';x.save();x.strokeStyle='#8a6a4a';x.lineWidth=2.6;x.beginPath();x.moveTo(456,806);x.quadraticCurveTo(500,822,548,858);x.stroke();x.translate(vase?566:572,918);x.rotate(-.13);paper(112,132,S.tagText,1);x.restore()}return o}

/* ---------- compose the realistic picture and its line drawing ---------- */
async function compose(S,stems0,CAT,lines){const stems=[...greens(S,CAT).map(s=>({...s,auto:1})),...stems0],free=S.shape==='free';
 const c=cv(W,H),x=cx2(c),lc=lines?cv(W,H):null,lx=lines?cx2(lc):null,vase=S.shape==='vase',tied=S.shape==='tied'||free;
 const jobs=stems.map(s=>Promise.all([sprite(`${s.k}-${s.c}-${s.v}.webp`,S.mood),lines?load(`${s.k}-l-${s.v}.webp`):0]));
 const wj=tied?null:Promise.all([vase?null:wrapPart(S.shape,'b',S.tex,S.inner||S.color),wrapPart(S.shape,'f',S.tex,S.color),lines&&!vase?load(`w-${S.shape}-b-l.webp`):0,lines?load(`w-${S.shape}-f-l.webp`):0]);
 const rj=S.rib==='none'?null:Promise.all([ribbonPart(S.rib,S.ribc),lines?load(`w-${S.rib==='organza'||S.rib==='double'?'flow':S.rib}-l.webp`):0]);
 const imgs=await Promise.all(jobs),wr=await wj,rb=await rj,LW=2.2;
 if(wr&&wr[0]){x.drawImage(wr[0],0,0);if(lines)lx.drawImage(wr[2],0,0)}
 // soft shade deep inside the wrap
 if(stems.length&&!tied){x.globalCompositeOperation='source-atop';const g=x.createRadialGradient(450,620,20,450,560,290);g.addColorStop(0,'rgba(28,38,18,.72)');g.addColorStop(.55,'rgba(30,38,20,.34)');g.addColorStop(1,'rgba(30,38,20,0)');x.fillStyle=g;x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over'}
 const rr=rng(S.seed+11);
 const items=stems.map((s,i)=>({s,im:imgs[i][0],ln:imgs[i][1]})).sort((a,b)=>a.s.z-b.s.z);
 const place=(X,im,s)=>{X.save();X.translate(s.x,s.y);X.rotate(s.rot);X.scale(s.f,1);X.drawImage(im,-s.w/2,-s.w/2,s.w,s.w);X.restore()};
 const G=S.mood==='mono'?['#2c2c2c','#6a6a68','#a5a5a2']:S.mood==='dried'?['#5b4a2a','#8d7748','#b9a26c']:S.mood==='pastel'?['#7f9a74','#a6bd97','#cadcbc']:S.mood==='moody'?['#16240f','#2e4522','#52693f']:['#2c4a1e','#527a34','#8fb35f'];
 const stem=(X,s,ln)=>{const C=CAT[s.k],o=s.w*(C.a[s.v][1]-.5),ax=(C.a[s.v][0]-.5)*s.w*s.f;const px=s.x+ax*Math.cos(s.rot)-o*Math.sin(s.rot),py=s.y+ax*Math.sin(s.rot)+o*Math.cos(s.rot);
  const bx=BX+(s.x-BX)*.045,tw=C.sprig?4.2:6.4,g=s.k==='wheat'?['#7a5a24','#c2994f','#e6cb8c']:G;const path=()=>{X.beginPath();X.moveTo(px,py);const cpx=px+(bx-px)*.32-Math.sin(s.rot)*s.w*.1,cpy=py+(BY-py)*.45;X.quadraticCurveTo(cpx,cpy,bx,BY)};
  X.lineCap='round';if(ln){X.strokeStyle='#000';X.lineWidth=tw+2*LW;path();X.stroke();X.strokeStyle='#fff';X.lineWidth=tw-.6;path();X.stroke();return}
  X.strokeStyle=g[0];X.lineWidth=tw;path();X.stroke();X.strokeStyle=g[1];X.lineWidth=tw*.62;X.save();X.translate(-tw*.13,0);path();X.stroke();X.strokeStyle=g[2];X.lineWidth=tw*.2;X.translate(-tw*.12,0);path();X.stroke();X.restore()};
 const tail=X=>(s,ln)=>{const C=CAT[s.k],q=clamp((BX-s.x)/300,-1,1),len=(free?95:tied?205:168)+((s.x*7.3+s.y*3.1)%60),bx=BX-(BX-s.x)*.045,ex=BX+q*(tied?120:82),ey=BY+len,tw=C.sprig?5:8,g=s.k==='wheat'?['#7a5a24','#c2994f','#e6cb8c']:G;X.lineCap='butt';const P=(w,o,c)=>{X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.moveTo(bx+o,BY-6);X.quadraticCurveTo(BX+q*20+o,BY+50,ex+o,ey);X.stroke()};if(ln){P(tw+2*LW,0,'#000');P(tw-.6,0,'#fff')}else{P(tw,0,g[0]);P(tw*.6,-tw*.12,g[1]);P(tw*.2,-tw*.25,g[2])}};
 if(!vase)items.filter(o=>!o.s.nostem).forEach(o=>{tail(x)(o.s);if(lines)tail(lx)(o.s,1)});
 items.filter(o=>!o.s.nostem).forEach(o=>{stem(x,o.s);if(lines)stem(lx,o.s,1)});
 const head=o=>{const s=o.s,sg=CAT[s.k].sprig;x.save();x.globalCompositeOperation='source-atop';x.shadowColor=`rgba(18,24,10,${sg?.35:.62})`;x.shadowBlur=items.length>260?0:sg?8:s.w*.13;x.shadowOffsetX=4000+s.w*.03;x.shadowOffsetY=s.w*.055;x.translate(-4000,0);place(x,o.im,s);x.restore();place(x,o.im,s);if(lines)place(lx,o.ln,s)};
 items.filter(o=>!o.s.over).forEach(head);
 for(const f of flies(S,stems)){const go=(X,ln)=>{X.save();X.translate(f.x,f.y);butterfly(X,ln,S.flyc||'#4f9be8',f.s,f.rot,f.o);X.restore()};x.save();x.globalCompositeOperation='source-atop';x.translate(5,10);x.globalAlpha=.4;x.save();x.translate(f.x,f.y);butterfly(x,0,'#101010',f.s,f.rot,f.o);x.restore();x.restore();go(x,0);if(lines)go(lx,1)}
 if(wr){// contact shadow of the front sheet, then the sheet
  x.save();x.globalCompositeOperation='source-atop';x.shadowColor='rgba(20,18,8,.55)';x.shadowBlur=16;x.shadowOffsetX=4000;x.shadowOffsetY=-3;x.drawImage(wr[1],-4000,0);x.restore();x.drawImage(wr[1],0,0);if(lines)lx.drawImage(wr[3],0,0)}
 items.filter(o=>o.s.over).forEach(head);
 if(rb){x.save();x.globalCompositeOperation='source-atop';x.shadowColor='rgba(20,14,8,.5)';x.shadowBlur=9;x.shadowOffsetX=4004;x.shadowOffsetY=6;x.drawImage(rb[0],-4000,0);x.restore();x.drawImage(rb[0],0,0);if(lines)lx.drawImage(rb[1],0,0)}
 return{photo:c,lines:lc}}

/* ---------- art styles ---------- */
function small(c,f){const o=cv(Math.max(8,c.width/f),Math.max(8,c.height/f)),x=cx2(o);x.imageSmoothingQuality='high';let s=c;while(s.width/2>o.width*1.01){const h=cv(s.width/2,s.height/2),y=cx2(h);y.imageSmoothingQuality='high';y.drawImage(s,0,0,h.width,h.height);s=h}x.drawImage(s,0,0,o.width,o.height);return o}
const px=c=>cx2(c).getImageData(0,0,c.width,c.height);
function blurC(c,r){const o=cv(c.width,c.height),x=cx2(o);x.imageSmoothingQuality='high';x.drawImage(small(c,Math.max(1.01,r)),0,0,o.width,o.height);return o}
function field(c,f=4){const s=small(c,f),w=s.width,h=s.height,d=px(s).data,l=new Float32Array(w*h);for(let i=0;i<w*h;i++){const a=d[i*4+3]/255;l[i]=(.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2])/255*a+(1-a)}
 let A=new Float32Array(w*h),B=new Float32Array(w*h),C=new Float32Array(w*h);const mag=new Float32Array(w*h);for(let y=1;y<h-1;y++)for(let i=1;i<w-1;i++){const k=y*w+i,gx=l[k+1]-l[k-1],gy=l[k+w]-l[k-w];A[k]=gx*gx;B[k]=gy*gy;C[k]=gx*gy;mag[k]=Math.hypot(gx,gy)}
 const bl=a=>{for(let p=0;p<2;p++){const o=new Float32Array(w*h);for(let y=2;y<h-2;y++)for(let i=2;i<w-2;i++){const k=y*w+i;o[k]=(a[k]*2+a[k-1]+a[k+1]+a[k-w]+a[k+w]+a[k-2]+a[k+2]+a[k-2*w]+a[k+2*w])/10}a=o}return a};A=bl(A);B=bl(B);C=bl(C);
 return{ang:(x,y)=>{const k=clamp(y/f|0,0,h-1)*w+clamp(x/f|0,0,w-1);return .5*Math.atan2(2*C[k],A[k]-B[k])+Math.PI/2},mag:(x,y)=>mag[clamp(y/f|0,0,h-1)*w+clamp(x/f|0,0,w-1)]}}
function sampler(c,f){const s=small(c,Math.max(1,f)),d=px(s).data,w=s.width,h=s.height,q=c.width/w;return(x,y)=>{const k=(clamp(y/q|0,0,h-1)*w+clamp(x/q|0,0,w-1))*4,a=d[k+3];return a<10?null:[d[k],d[k+1],d[k+2],a]}}
function shuffled(n,r){const a=new Uint32Array(n);for(let i=0;i<n;i++)a[i]=i;for(let i=n-1;i>0;i--){const j=r()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
function strokes(x,src,F,o,r){const w=src.width,h=src.height,g=o.step,cols=Math.ceil(w/g),rows=Math.ceil(h/g),S=sampler(src,o.w*.55),ord=shuffled(cols*rows,r);x.lineCap=o.cap||'round';
 for(const id of ord){const X=(id%cols+r())*g,Y=((id/cols|0)+r())*g;if(o.min&&F.mag(X,Y)<o.min)continue;const c=S(X,Y);if(!c||c[3]<(o.al||120))continue;const a=F.ang(X,Y)+(r()-.5)*(o.aj||.3),L=o.len*(.6+r()*.7),dx=Math.cos(a)*L/2,dy=Math.sin(a)*L/2,j=(r()-.5)*(o.cj||20),k=r()*(o.cj||20)*.4;
  o.draw(x,X,Y,dx,dy,[c[0]+j+k,c[1]+j,c[2]+j-k],r)}}
const css=(c,a=1)=>`rgba(${clamp(c[0],0,255)|0},${clamp(c[1],0,255)|0},${clamp(c[2],0,255)|0},${a})`;
const each=(c,fn)=>{const x=cx2(c),d=x.getImageData(0,0,c.width,c.height),a=d.data,w=c.width,h=c.height;for(let y=0,i=0;y<h;y++)for(let X=0;X<w;X++,i+=4)fn(a,i,X,y);x.putImageData(d,0,0);return c};
const copy=c=>{const o=cv(c.width,c.height);cx2(o).drawImage(c,0,0);return o};
// line map -> transparent ink, thickened and slightly wobbly
function inkOf(L,q,col,pow,wob,thick){const w=L.width,h=L.height,s=px(L).data,o=cv(w,h),x=cx2(o),d=x.createImageData(w,h),a=d.data;for(let y=0,i=0;y<h;y++)for(let X=0;X<w;X++,i+=4){const sx=clamp(X+(vn(X/(26*q),y/(26*q))-.5)*wob*q|0,1,w-2),sy=clamp(y+(vn(X/(26*q)+40,y/(26*q)+9)-.5)*wob*q|0,1,h-2);let m=0;const T=(k)=>{const v=(255-s[k])*s[k+3]/65025;if(v>m)m=v};const k=(sy*w+sx)*4;T(k);if(thick){T(k+4);T(k+w*4);if(thick>1){T(k-4);T(k-w*4)}}a[i]=col[0];a[i+1]=col[1];a[i+2]=col[2];a[i+3]=Math.pow(m,pow)*255}x.putImageData(d,0,0);return o}
// find the K colours that best describe a picture; returns a nearest-colour lookup
function kmeans(a,pts,K,r){const C=[];for(let k=0;k<K;k++){const i=pts[r()*pts.length|0];C.push([a[i],a[i+1],a[i+2]])}const near=(i,z=a)=>{let b=0,m=1e9;for(let k=0;k<K;k++){const e=(C[k][0]-z[i])**2+(C[k][1]-z[i+1])**2*1.4+(C[k][2]-z[i+2])**2;if(e<m){m=e;b=k}}return b};for(let t=0;t<7;t++){const z=C.map(()=>[0,0,0,0]);for(let j=0;j<pts.length;j+=2){const i=pts[j],b=z[near(i)];b[0]+=a[i];b[1]+=a[i+1];b[2]+=a[i+2];b[3]++}z.forEach((v,k)=>{if(v[3])C[k]=[v[0]/v[3],v[1]/v[3],v[2]/v[3]]})}near.C=C;return near}
function outline(I,w,h,q,rad,color,sh,rough){const O=cv(w,h),ox=cx2(O);for(let i=0;i<44;i++){const a=i/44*6.283,k=rad*q*(rough?.72+.42*vn(i*.9,rough):1);ox.drawImage(I,Math.cos(a)*k,Math.sin(a)*k)}ox.drawImage(I,0,0);for(let i=0;i<3;i++)ox.drawImage(O,0,0);ox.globalCompositeOperation='source-in';ox.fillStyle=color;ox.fillRect(0,0,w,h);const o=cv(w,h),x=cx2(o);x.shadowColor=sh;x.shadowBlur=13*q;x.shadowOffsetX=3*q;x.shadowOffsetY=6*q;x.drawImage(O,0,0);x.shadowColor='transparent';return o}
const STY={
 real:{n:'Realistic'},
 flat:{n:'Flat illustration',flat:1},
 botanical:{n:'Botanical',f(P,L,q,r){const w=P.width,h=P.height,A=px(P).data,B=px(blurC(P,3.4*q)).data,I=px(L).data,o=cv(w,h),x=cx2(o),d=x.createImageData(w,h),a=d.data;for(let y=0,i=0;y<h;y++)for(let X=0;X<w;X++,i+=4){if(A[i+3]<20)continue;const l=(A[i]+A[i+1]+A[i+2])/3,bl=(B[i]+B[i+1]+B[i+2])/3,det=clamp((l-bl)*3.1,-110,48),ln=clamp((255-I[i])*I[i+3]/65025*1.5),g=(vn(X/(1.6*q),y/(1.6*q))-.5)*12+(vn(X/(40*q),y/(40*q))-.5)*14,m=1-ln*.88;for(let c=0;c<3;c++){let v=l+(A[i+c]-l)*1.28;v=255*Math.pow(clamp(v/255,.004,1),.68);v=v*.93+20+det+g;a[i+c]=clamp(v*m+[34,20,18][c]*ln*.45,0,255)}a[i+3]=A[i+3]}x.putImageData(d,0,0);return o}},
 scrap:{n:'Scrapbook cut-out',f(P,L,q,r){const w=P.width,h=P.height,s=.93,I=cv(w,h),y=cx2(I);y.imageSmoothingQuality='high';y.drawImage(P,w*(1-s)/2,h*(1-s)/2,w*s,h*s);const o=outline(I,w,h,q,9,'#f6ecdc','rgba(35,24,14,.55)',3),x=cx2(o);each(I,(a,i)=>{if(!a[i+3])return;const l=.3*a[i]+.59*a[i+1]+.11*a[i+2];for(let c=0;c<3;c++){const v=(l+(a[i+c]-l)*.95)/255;a[i+c]=clamp((v+(v*v*(3-2*v)-v)*.55)*255*[1.03,.985,.93][c]+5,0,255)}});x.drawImage(I,0,0);x.strokeStyle='#b8977a';x.lineWidth=2.6*q;x.lineCap=x.lineJoin='round';const ht=(X,Y,z)=>{x.beginPath();x.moveTo(X*q,(Y+z)*q);x.bezierCurveTo((X-z*2)*q,(Y-z*.3)*q,(X-z*.8)*q,(Y-z*1.5)*q,X*q,(Y-z*.4)*q);x.bezierCurveTo((X+z*.8)*q,(Y-z*1.5)*q,(X+z*2)*q,(Y-z*.3)*q,X*q,(Y+z)*q);x.stroke()},st=(X,Y,z)=>{x.beginPath();x.moveTo(X*q,(Y-z)*q);for(let i=1;i<=8;i++){const a=i*Math.PI/4,k=i%2?z*.32:z;x.lineTo((X+Math.sin(a)*k)*q,(Y-Math.cos(a)*k)*q)}x.stroke()};ht(120,800,13);st(790,760,17);st(105,150,13);ht(800,1000,10);return o}},
 gouache:{n:'Gouache',f(P,L,q,r){const o=cv(P.width,P.height),x=cx2(o),F=field(P,Math.max(1.5,4*q));const d=(x,X,Y,dx,dy,c,r)=>{const bend=(r()-.5)*.5;x.strokeStyle=css(c);x.lineWidth=x._w*(.7+r()*.6);x.beginPath();x.moveTo(X-dx,Y-dy);x.quadraticCurveTo(X-dy*bend,Y+dx*bend,X+dx,Y+dy);x.stroke();if(x._w>5*q){const s=r()<.5?16:-14;x.strokeStyle=css([c[0]+s,c[1]+s,c[2]+s],.6);x.lineWidth=x._w*.22;const ox=-dy/Math.hypot(dx,dy)*x._w*.25*(r()-.3),oy=dx/Math.hypot(dx,dy)*x._w*.25*(r()-.3);x.beginPath();x.moveTo(X-dx*.9+ox,Y-dy*.9+oy);x.lineTo(X+dx*.9+ox,Y+dy*.9+oy);x.stroke()}};
  const V=each(copy(P),(a,i)=>{const l=(a[i]+a[i+1]+a[i+2])/3;for(let k=0;k<3;k++)a[i+k]=clamp((l+(a[i+k]-l)*1.22-128)*1.1+134,0,255)});
  for(const[w,len,st,min,cj]of[[20,38,9,0,26],[12,28,7,0,22],[7,18,5,.035,18],[4,11,3.4,.085,14]]){x._w=w*q;strokes(x,V,F,{w:w*q,len:len*q,step:st*q,min,cj,al:95,draw:d},r)}return o}},
 crayon:{n:'Crayon',f(P,L,q,r){const o=cv(P.width,P.height),x=cx2(o),F=field(P,Math.max(1.5,5*q));x.globalAlpha=.8;x.drawImage(blurC(P,6*q),0,0);x.globalAlpha=1;
  const d=(x,X,Y,dx,dy,c,r)=>{x.strokeStyle=css(c,.62);x.lineWidth=x._w*(.6+r()*.8);x.beginPath();x.moveTo(X-dx,Y-dy);x.lineTo(X+dx,Y+dy);x.stroke()};
  for(const[w,len,st,min]of[[8,34,6,0],[4,24,4.2,0],[2.6,13,3.2,.05]]){x._w=w*q;strokes(x,P,F,{w:w*q,len:len*q,step:st*q,min,cj:44,aj:.5,al:120,draw:d},r)}
  x.globalAlpha=.75;x.drawImage(inkOf(L,q,[255,250,240],1.6,5,0),-1.6*q,-1.6*q);x.globalAlpha=.42;x.drawImage(inkOf(L,q,[50,34,30],1.8,6,1),1*q,1*q);x.globalAlpha=1;
  return each(o,(a,i,X,Y)=>{const n=vn(X/(2.1*q),Y/(2.1*q))*.6+vn(X/(4.7*q)+9,Y/(4.7*q))*.4,g=(n-.5)*66;a[i]=a[i]*.94+20+g;a[i+1]=a[i+1]*.94+16+g;a[i+2]=a[i+2]*.92+14+g;a[i+3]=clamp((a[i+3]/255-n*.75)*3.2)*255})}},
 vintage:{n:'Vintage ink',f(P,L,q,r){const s=blurC(P,1.25*q),o=each(copy(s),(a,i,X,Y)=>{if(!a[i+3])return;const l=(.3*a[i]+.59*a[i+1]+.11*a[i+2])/255,g=vn(X/(60*q),Y/(60*q))*.12+vn(X/(3*q),Y/(3*q))*.07;const t=Math.round(l*5.5)/5.5*.65+l*.35,k=(t+.13)/(l+.04)*(.99+g-.06);a[i]=clamp((l*255+(a[i]-l*255)*1.12)*k*1.05+8,0,255)*.985;a[i+1]=clamp((l*255+(a[i+1]-l*255)*1.05)*k+4,0,255)*.955;a[i+2]=clamp((l*255+(a[i+2]-l*255)*1.05)*k,0,255)*.85;
   if(l<.40){const m=(X+Y)%(6.4*q)<1.35*q,m2=l<.2&&(X-Y+9e3)%(6.4*q)<1.2*q;if(m||m2){a[i]*=.42;a[i+1]*=.38;a[i+2]*=.36}}});const x=cx2(o);x.drawImage(inkOf(L,q,[38,25,16],.75,3,1),0,0);return o}},
 water:{n:'Watercolour',f(P,L,q,r){const w=P.width,h=P.height,A=px(blurC(P,3.2*q)).data,E=px(blurC(L,5*q)).data,o=cv(w,h),x=cx2(o),d=x.createImageData(w,h),a=d.data;for(let y=0,i=0;y<h;y++)for(let X=0;X<w;X++,i+=4){const n1=vn(X/(34*q),y/(34*q)),n2=vn(X/(34*q)+77,y/(34*q)+31),sx=clamp(X+(n1-.5)*17*q|0,0,w-1),sy=clamp(y+(n2-.5)*17*q|0,0,h-1),k=(sy*w+sx)*4,al=A[k+3]/255;if(al<.15)continue;const e=clamp((255-E[k])/255*1.5*(E[k+3]/255)),pool=vn(X/(85*q)+5,y/(85*q))*.6+n2*.4,gr=(vn(X/(1.7*q),y/(1.7*q))-.5)*.13,den=clamp(.52+pool*.52+e*.46+gr,0,1.25);const l=(A[k]+A[k+1]+A[k+2])/3;for(let c=0;c<3;c++){const v=clamp((l+(A[k+c]-l)*1.35)*1.06+16,0,255)/255;a[i+c]=255*Math.pow(clamp(v,.02,1),den*.82)}a[i+3]=clamp((al-.3)*4)*255*.95}x.putImageData(d,0,0);x.globalAlpha=.34;x.drawImage(inkOf(L,q,[70,60,72],1.3,7,0),0,0);x.globalAlpha=1;return o}},
 wash:{n:'Line and wash',f(P,L,q,r){const w=P.width,h=P.height,o=cv(w,h),x=cx2(o);
  const patch=each(blurC(P,24*q),(a,i,X,Y)=>{const n=vn(X/(70*q),Y/(13*q))*.6+vn(X/(9*q),Y/(4*q))*.4,l=(a[i]+a[i+1]+a[i+2])/3;for(let c=0;c<3;c++)a[i+c]=clamp((l+(a[i+c]-l)*1.35)*.72+78+(n-.5)*40,0,255);a[i+3]=clamp((a[i+3]/255-.10-n*.30)*4.5)*150});x.drawImage(patch,7*q,-5*q);
  const body=each(blurC(P,2.6*q),(a,i,X,Y)=>{if(!a[i+3])return;const n=vn(X/(22*q),Y/(22*q)),m=vn(X/(7*q),Y/(30*q)),l=(a[i]+a[i+1]+a[i+2])/3;for(let c=0;c<3;c++)a[i+c]=clamp((l+(a[i+c]-l)*1.25)*(.80+n*.22+m*.12)+30+(n>.72?26:0),0,255);a[i+3]=a[i+3]*.96});x.drawImage(body,2*q,-2*q);
  x.fillStyle='rgba(40,52,38,.8)';const F=sampler(P,6*q);for(let i=0,n=0;i<500&&n<34;i++){const X=r()*w,Y=(.08+r()*.6)*h;if(F(X,Y)||!(F(X+34*q,Y)||F(X-34*q,Y)||F(X,Y+34*q)))continue;n++;x.beginPath();x.arc(X,Y,(1.2+r()*3)*q,0,7);x.fill()}
  x.drawImage(inkOf(L,q,[16,14,18],.55,8,2),0,0);return o}},
 sticker:{n:'Sticker',f(P,L,q,r){const w=P.width,h=P.height,s=.90,I=cv(w,h),y=cx2(I);y.drawImage(P,w*(1-s)/2,h*(1-s)/2,w*s,h*s);const V=each(blurC(I,1.7*q),(a,i)=>{const l=(a[i]+a[i+1]+a[i+2])/3;for(let c=0;c<3;c++)a[i+c]=clamp((l+(a[i+c]-l)*1.25)*1.04+12,0,255)});const M=cv(w,h),m=cx2(M);m.drawImage(I,0,0);
   const D=cx2(cv(w,h));D.lineCap=D.lineJoin='round';D.lineWidth=9*q;D.strokeStyle='#3a3330';D.beginPath();const hx=778*q,hy=690*q,z=32*q;D.moveTo(hx,hy+z);D.bezierCurveTo(hx-z*2,hy-z*.3,hx-z*.8,hy-z*1.5,hx,hy-z*.45);D.bezierCurveTo(hx+z*.9,hy-z*1.7,hx+z*1.9,hy-z*.3,hx,hy+z);D.stroke();D.strokeStyle='#a9764b';for(const[a,b,c,d]of[[92,640,132,664],[78,700,126,702],[96,762,134,738]]){D.beginPath();D.moveTo(a*q,b*q);D.lineTo(c*q,d*q);D.stroke()}m.drawImage(D.canvas,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#fff';m.fillRect(0,0,w,h);
   const O=cv(w,h),ox=cx2(O);for(let i=0;i<40;i++){const a=i/40*6.283;ox.drawImage(M,Math.cos(a)*19*q,Math.sin(a)*19*q)}for(let i=0;i<20;i++){const a=i/20*6.283;ox.drawImage(M,Math.cos(a)*10*q,Math.sin(a)*10*q)}ox.drawImage(O,0,0);ox.drawImage(O,0,0);
   const o=cv(w,h),x=cx2(o);x.shadowColor='rgba(30,30,40,.42)';x.shadowBlur=11*q;x.shadowOffsetY=4*q;x.drawImage(O,0,0);x.shadowColor='transparent';x.drawImage(V,0,0);x.drawImage(D.canvas,0,0);return o}},
 pixel:{n:'Pixel art',px:1,f(P,L,q,r){const gw=180,gh=224,fit=c=>{const o=cv(gw,gh),y=cx2(o);y.imageSmoothingQuality='high';y.drawImage(small(c,Math.max(1,c.width/gw)),0,0,gw,gh);return o},s=fit(P),x=cx2(s),d=x.getImageData(0,0,gw,gh),a=d.data,o0=a.slice(),e=px(fit(L)).data,pts=[];
   const at=(X,y,c)=>o0[(clamp(y,0,gh-1)*gw+clamp(X,0,gw-1))*4+c];for(let y=0,i=0;y<gh;y++)for(let X=0;X<gw;X++,i+=4){if(o0[i+3]<128){a[i+3]=0;continue}const v=[0,0,0];for(let c=0;c<3;c++){let n=0,m=0;for(const[u,w]of[[1,0],[-1,0],[0,1],[0,-1]])if(at(X+u,y+w,3)>128){n+=at(X+u,y+w,c);m++}v[c]=o0[i+c]+(m?(o0[i+c]-n/m)*1.15:0)}const l=(v[0]+v[1]+v[2])/3,ln=1-clamp((255-e[i])/255*e[i+3]/255-.12)*.5;for(let c=0;c<3;c++)a[i+c]=clamp(((l+(v[c]-l)*1.38-128)*1.2+138)*ln,0,255);a[i+3]=255;pts.push(i)}if(!pts.length)return s;
   const near=kmeans(a,pts,36,r),C=near.C,al=i=>i>=0&&i<a.length&&a[i+3]>0;const ed=pts.filter(i=>!al(i-4)||!al(i+4)||!al(i-gw*4)||!al(i+gw*4));for(const i of pts){const c=C[near(i)];a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2]}for(const i of ed)for(let c=0;c<3;c++)a[i+c]*=.58;x.putImageData(d,0,0);return s}},
 stitch:{n:'Embroidery',f(P,L,q,r){const o=cv(P.width,P.height),x=cx2(o),F=field(P,Math.max(1.5,5*q));const V=each(copy(P),(a,i)=>{const l=(a[i]+a[i+1]+a[i+2])/3;for(let c=0;c<3;c++)a[i+c]=clamp((l+(a[i+c]-l)*1.3)*1.05+14,0,255)});x.drawImage(blurC(V,4*q),0,0);each(o,(a,i)=>{a[i]*=.62;a[i+1]*=.62;a[i+2]*=.62;a[i+3]=a[i+3]>110?255:0});
   const d=(x,X,Y,dx,dy,c)=>{const w=x._w,ln=(ox,W,C)=>{x.strokeStyle=C;x.lineWidth=W;x.beginPath();x.moveTo(X-dx,Y-dy+ox);x.lineTo(X+dx,Y+dy+ox);x.stroke()};ln(w*.28,w*1.15,css([c[0]*.42,c[1]*.42,c[2]*.42],.75));ln(0,w,css(c));ln(-w*.2,w*.28,css([c[0]+62,c[1]+62,c[2]+62],.8))};
   for(const[w,len,st,min]of[[4.2,30,5.6,0],[3.4,19,5,.03]]){x._w=w*q;strokes(x,V,F,{w:w*q*1.6,len:len*q,step:st*q,min,cj:16,aj:.16,al:150,draw:d},r)}const z=cv(P.width,P.height),y=cx2(z);y.shadowColor='rgba(20,15,10,.5)';y.shadowBlur=5*q;y.shadowOffsetY=4*q;y.drawImage(o,0,0);return z}},
 paper:{n:'Cut paper',f(P,L,q,r){const w=P.width,h=P.height,sat=(a,i)=>{const l=(a[i]+a[i+1]+a[i+2])/3;for(let c=0;c<3;c++)a[i+c]=clamp((l+(a[i+c]-l)*1.35-128)*1.12+140,0,255)},s=small(P,5*q),sd=px(each(s,sat)).data,pts=[];for(let i=0;i<sd.length;i+=4)if(sd[i+3]>150)pts.push(i);if(!pts.length)return copy(P);
   const near=kmeans(sd,pts,30,r),A=px(each(blurC(P,3.6*q),sat)).data,id=new Uint8Array(w*h),lum=near.C.map(c=>.3*c[0]+.59*c[1]+.11*c[2]);for(let i=0;i<w*h;i++)id[i]=A[i*4+3]>118?near(i*4,A)+1:0;
   const o=cv(w,h),x=cx2(o),d=x.createImageData(w,h),a=d.data,n=Math.max(1,Math.round(3*q));for(let y=0,i=0;y<h;y++)for(let X=0;X<w;X++,i+=4){const k=y*w+X;if(!id[k])continue;const c=near.C[id[k]-1],l=lum[id[k]-1];let sh=0,hi=0;for(let t=1;t<=n;t++){const u=y>=t&&X>=t?id[k-t*w-t]:0,v=y<h-t&&X<w-t?id[k+t*w+t]:0;if(u&&lum[u-1]>l+7)sh=Math.max(sh,1-(t-1)/n);if(t===1&&(!u||lum[u-1]<l-7))hi=1}const g=(vn(X/(1.9*q),y/(1.9*q))-.5)*13+hi*22-sh*46;a[i]=c[0]+g;a[i+1]=c[1]+g;a[i+2]=c[2]+g;a[i+3]=255}x.putImageData(d,0,0);const z=cv(w,h),y=cx2(z);y.shadowColor='rgba(20,15,10,.45)';y.shadowBlur=9*q;y.shadowOffsetX=3*q;y.shadowOffsetY=5*q;y.drawImage(o,0,0);return z}}
};
function paint(style,photo,lines,seed){const s=STY[style]||STY.real;if(!s.f)return photo;return s.f(photo,lines||photo,photo.width/W,rng(seed*31+7))}
