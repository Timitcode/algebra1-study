/* ============ helpers ============ */
const $=s=>document.querySelector(s);
const R=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const nz=(a,b)=>{let v;do v=R(a,b);while(v===0);return v};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const MINUS='−';
const sn=n=>{n=Math.round(n*1000)/1000;return n<0?MINUS+Math.abs(n):String(n)};
const par=n=>n<0?`(${sn(n)})`:sn(n);
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a||1};
const frac=(n,d)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]};
const frHTML=(a,b)=>`<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const fracH=(n,d)=>{if(d===0)return'undefined';const[p,q]=frac(n,d);if(q===1)return sn(p);return(p<0?MINUS:'')+frHTML(Math.abs(p),q)};
const V=v=>`<i>${v}</i>`;
const F=(f,arg)=>`<i>${f}</i>(${arg})`;
const fx=(f='f',v='x')=>F(f,V(v));
const isInt=n=>Math.abs(n-Math.round(n))<1e-9;
function coefX(n,d,v){const[p,q]=frac(n,d);if(p===0)return'';const a=Math.abs(p);const c=q===1?(a===1?'':a):frHTML(a,q);return(p<0?MINUS:'')+c+V(v)}
function linE(n,d,b,v='x'){const t=coefX(n,d,v);if(!t)return sn(b);return t+(b===0?'':(b>0?' + ':' − ')+Math.abs(b))}
const yEq=(n,d,b)=>`${V('y')} = ${linE(n,d,b)}`;
function poly(cs,v='x'){const deg=cs.length-1;let out='';cs.forEach((c,i)=>{const p=deg-i;if(c===0)return;const a=Math.abs(c);const body=p===0?String(a):(a===1?'':a)+V(v)+(p>1?`<sup>${p}</sup>`:'');out+=out===''?(c<0?MINUS:'')+body:(c<0?' − ':' + ')+body});return out||'0'}
function polySub(cs,k){const deg=cs.length-1;let out='';cs.forEach((c,i)=>{const p=deg-i;if(c===0)return;const a=Math.abs(c);const body=p===0?String(a):(a===1?'':a)+`(${sn(k)})`+(p>1?`<sup>${p}</sup>`:'');out+=out===''?(c<0?MINUS:'')+body:(c<0?' − ':' + ')+body});return out||'0'}
const evalP=(cs,x)=>cs.reduce((acc,c)=>acc*x+c,0);
const ineq=(l,h,v,strict)=>{const o=strict?'&lt;':'≤';return`${sn(l)} ${o} ${V(v)} ${o} ${sn(h)}`};
const ptH=(x,y)=>`(${sn(x)}, ${sn(y)})`;
function mk(correct,ds,filler){
  const out=[correct];
  for(const d of ds){if(d!=null&&!out.includes(d))out.push(d);if(out.length===4)break}
  let g=0;while(out.length<4&&g++<80){const d=filler();if(!out.includes(d))out.push(d)}
  const sh=shuffle(out.slice());return{choices:sh,answer:sh.indexOf(correct)};
}

/* ============ graph rendering ============ */
const Gfn=(f,cls='curve',from,to)=>({k:'fn',f,cls,from,to});
const Gpar=(fx_,fy,t0,t1,cls='curve')=>({k:'par',fx:fx_,fy,t0,t1,cls});
const Gseg=(x1,y1,x2,y2,cls='curve')=>({k:'seg',x1,y1,x2,y2,cls});
const Gpt=(x,y,label,cls='pdot',o={})=>({k:'pt',x,y,label,cls,...o});
const Gtxt=(x,y,text,o={})=>({k:'txt',x,y,text,...o});
function niceStep(r){const p=Math.pow(10,Math.floor(Math.log10(r)));const m=r/p;return(m<=1?1:m<=2?2:m<=5?5:10)*p}
function niceCeil(v){const s=niceStep(v/5);return Math.ceil(v/s)*s}
let uid=0;
function graphSVG(spec,revealed){
  const W=360,H=360;const[x0,x1,y0,y1]=spec.win;
  const titled=!!spec.xTitle;
  const pl=titled?56:30,pb=titled?46:24,pt=14,pr=18;
  const X=x=>(x-x0)/(x1-x0)*W,Y=y=>H-(y-y0)/(y1-y0)*H;
  const gx=spec.gx||niceStep((x1-x0)/20),gy=spec.gy||niceStep((y1-y0)/20);
  const lx=spec.lx||((x1-x0)/gx>14?gx*2:gx),ly=spec.ly||((y1-y0)/gy>14?gy*2:gy);
  const id='clip'+(++uid);
  const r3=v=>Math.round(v*1000)/1000;
  let s=`<svg viewBox="${-pl} ${-pt} ${W+pl+pr} ${H+pt+pb}" class="graph" role="img" aria-label="${spec.alt||'Coordinate graph'}"><defs><clipPath id="${id}"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath></defs>`;
  s+=`<rect class="g-bg" x="0" y="0" width="${W}" height="${H}"/>`;
  let grid='';
  for(let x=Math.ceil(x0/gx)*gx;x<=x1+1e-9;x+=gx){grid+=`M${X(x).toFixed(1)} 0V${H}`}
  for(let y=Math.ceil(y0/gy)*gy;y<=y1+1e-9;y+=gy){grid+=`M0 ${Y(y).toFixed(1)}H${W}`}
  s+=`<path class="g-grid" d="${grid}"/>`;
  const ax=Math.min(Math.max(X(0),0),W),ay=Math.min(Math.max(Y(0),0),H);
  s+=`<path class="g-axis" d="M0 ${ay}H${W}M${ax} 0V${H}"/>`;
  const xEdge=ay>=H-1,yEdge=ax<=1;
  if(!spec.mini)for(let x=Math.ceil(x0/lx)*lx;x<=x1+1e-9;x+=lx){x=r3(x);if(x===0&&!(xEdge&&yEdge))continue;if(x===0&&xEdge&&yEdge){s+=`<text class="g-tick edge" x="-6" y="${H+16}" text-anchor="end">0</text>`;continue}
    s+=`<text class="g-tick${xEdge?' edge':''}" x="${X(x).toFixed(1)}" y="${(ay+15).toFixed(1)}" text-anchor="middle">${sn(x)}</text>`}
  if(!spec.mini)for(let y=Math.ceil(y0/ly)*ly;y<=y1+1e-9;y+=ly){y=r3(y);if(y===0)continue;
    s+=`<text class="g-tick${yEdge?' edge':''}" x="${(ax-6).toFixed(1)}" y="${(Y(y)+4).toFixed(1)}" text-anchor="end">${sn(y)}</text>`}
  if(titled){
    s+=`<text class="g-title" x="${W/2}" y="${H+38}" text-anchor="middle">${spec.xTitle}</text>`;
    s+=`<text class="g-title" transform="translate(${-44} ${H/2}) rotate(-90)" text-anchor="middle">${spec.yTitle}</text>`;
  }else{
    s+=`<text class="g-axlab" x="${W-6}" y="${ay-8}" text-anchor="end">x</text><text class="g-axlab" x="${ax+8}" y="14">y</text>`;
  }
  const items=[...spec.items.map(it=>({it,rv:false})),...(revealed?(spec.reveal||[]).map(it=>({it,rv:true})):[])];
  const layer=it=>it.k==='poly'?-1:(it.cls==='band'||it.cls==='hl')?0:it.k==='pt'?3:it.k==='txt'?4:(it.cls==='guide'||it.cls==='tri')?2:1;
  items.sort((a,b)=>layer(a.it)-layer(b.it));
  const CL=v=>Math.max(-3000,Math.min(3000,v));
  for(const {it,rv} of items){
    let e='';
    if(it.k==='fn'||it.k==='par'){
      let d='',pen=false;const N=320;
      const a=it.k==='fn'?Math.max(it.from??x0,x0):it.t0,b=it.k==='fn'?Math.min(it.to??x1,x1):it.t1;
      for(let i=0;i<=N;i++){const t=a+(b-a)*i/N;const xv=it.k==='fn'?t:it.fx(t),yv=it.k==='fn'?it.f(t):it.fy(t);
        if(!isFinite(yv)||Math.abs(yv)>1e4){pen=false;continue}
        d+=(pen?'L':'M')+X(xv).toFixed(1)+' '+CL(Y(yv)).toFixed(1);pen=true}
      e=`<path class="${it.cls}" d="${d}" clip-path="url(#${id})"/>`;
    }else if(it.k==='poly'){
      e=`<path class="${it.cls}" d="${it.pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+CL(Y(p[1])).toFixed(1)).join('')}Z" clip-path="url(#${id})"/>`;
    }else if(it.k==='seg'){
      e=`<line class="${it.cls}" x1="${X(it.x1).toFixed(1)}" y1="${Y(it.y1).toFixed(1)}" x2="${X(it.x2).toFixed(1)}" y2="${Y(it.y2).toFixed(1)}" clip-path="url(#${id})"/>`;
    }else if(it.k==='pt'){
      const px=X(it.x),py=Y(it.y);
      e=`<circle class="${it.cls}${it.open?' open':''}" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.5"/>`;
      if(it.label){const anc=it.anchor||(px>W-96?'end':'start');const dx=it.dx??(anc==='end'?-9:9);const dy=it.dy??(py<26?20:-10);
        e+=`<text class="g-label accent" x="${(px+dx).toFixed(1)}" y="${(py+dy).toFixed(1)}" text-anchor="${anc}">${it.label}</text>`}
    }else if(it.k==='txt'){
      e=`<text class="g-label ${it.cls||''}" x="${(X(it.x)+(it.dx||0)).toFixed(1)}" y="${(Y(it.y)+(it.dy||0)).toFixed(1)}" text-anchor="${it.anchor||'middle'}">${it.text}</text>`;
    }
    s+=rv?`<g class="rv">${e}</g>`:e;
  }
  return s+'</svg>';
}
function mappingSVG(pairs,badX){
  const ins=[...new Set(pairs.map(p=>p[0]))].sort((a,b)=>a-b);
  const outs=[...new Set(pairs.map(p=>p[1]))].sort((a,b)=>a-b);
  const n=Math.max(ins.length,outs.length),H=n*46+50,W=340,top=30;
  const yi=i=>top+(i+.5)*(H-top-10)/ins.length,yo=i=>top+(i+.5)*(H-top-10)/outs.length;
  const id='ah'+(++uid);
  let s=`<svg viewBox="0 0 ${W} ${H}" class="graph" style="max-width:360px" role="img" aria-label="Mapping diagram"><defs>
  <marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah" d="M0 0L10 5L0 10z"/></marker>
  <marker id="${id}b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="ah bad" d="M0 0L10 5L0 10z"/></marker></defs>`;
  s+=`<text class="map-head" x="70" y="16" text-anchor="middle">Input x</text><text class="map-head" x="270" y="16" text-anchor="middle">Output y</text>`;
  s+=`<ellipse class="map-oval" cx="70" cy="${(top+H-10)/2}" rx="46" ry="${(H-top-10)/2}"/><ellipse class="map-oval" cx="270" cy="${(top+H-10)/2}" rx="46" ry="${(H-top-10)/2}"/>`;
  for(const[x,y]of pairs){const bad=x===badX;s+=`<line class="map-arrow${bad?' bad':''}" x1="92" y1="${yi(ins.indexOf(x))}" x2="244" y2="${yo(outs.indexOf(y))}" marker-end="url(#${id}${bad?'b':''})"/>`}
  ins.forEach((x,i)=>s+=`<text class="map-txt" x="70" y="${yi(i)+5}" text-anchor="middle">${sn(x)}</text>`);
  outs.forEach((y,i)=>s+=`<text class="map-txt" x="270" y="${yo(i)+5}" text-anchor="middle">${sn(y)}</text>`);
  return s+'</svg>';
}
function renderVisual(q,revealed){
  const v=(revealed&&q.rvis)?q.rvis:q.vis;
  let h='';
  if(v.type==='graph')h=graphSVG(v,revealed);
  else if(v.type==='machine'){
    const inn=revealed&&v.revIn!=null?v.revIn:v.inp,out=revealed&&v.revOut!=null?v.revOut:v.out;
    const cls=(val,rev)=>val==='?'?'':(revealed&&rev!=null?'revealed':'known');
    h=`<div class="vstack"><div class="machine"><div class="mio"><span class="mval ${cls(inn,v.revIn)}">${inn}</span><span class="mlab">${v.inLabel||'input'}</span></div><div class="marrow" aria-hidden="true"></div><div class="mbox"><span class="mrule">${v.rule}</span><span class="mlab">rule</span></div><div class="marrow" aria-hidden="true"></div><div class="mio"><span class="mval ${cls(out,v.revOut)}">${out}</span><span class="mlab">${v.outLabel||'output'}</span></div></div>${v.note?`<p class="vnote">${v.note}</p>`:''}</div>`;
  }else if(v.type==='table'){
    const hl=revealed?(v.hl||[]):[];
    h=`<div class="vstack"><div class="tablewrap">${tableHTML(v.head,v.xs,v.ys,hl)}</div>${v.note?`<p class="vnote">${revealed&&v.revNote?v.revNote:v.note}</p>`:''}</div>`;
  }else if(v.type==='card'){
    h=`<div class="vcard"><span class="t">${v.title}</span><div class="big">${v.big}</div>${v.body?`<p>${v.body}</p>`:''}</div>`;
  }else if(v.type==='nline'){
    h=`<div class="vstack">${nlineSVG(v)}${v.note?`<p class="vnote">${v.note}</p>`:''}</div>`;
  }else if(v.type==='mapping'){
    h=`<div class="vstack">${mappingSVG(v.pairs,v.bad)}${v.note?`<p class="vnote">${v.note}</p>`:''}</div>`;
  }
  return h;
}
function tableHTML(head,xs,ys,hl=[]){
  return `<table class="vtable"><tr><th>${head[0]}</th>${xs.map((x,i)=>`<td class="${hl.includes(i)?'hl':''}">${sn(x)}</td>`).join('')}</tr><tr><th>${head[1]}</th>${ys.map((y,i)=>`<td class="${hl.includes(i)?'hl':''}">${sn(y)}</td>`).join('')}</tr></table>`;
}
/* ============ shared helpers (v2) ============ */
const setH=a=>`{${[...new Set(a)].sort((p,q)=>p-q).map(sn).join(', ')}}`;
const lcm=(a,b)=>a*b/gcd(a,b);
const unitsW=n=>`${Math.abs(n)} unit${Math.abs(n)===1?'':'s'}`;
function lbl(fn,text,cls){for(const x of[5,4,3,2,1,0,-1,-2,-3,-4,-5]){const y=fn(x);if(isFinite(y)&&Math.abs(y)<=5.5)return Gtxt(x,y,text,{cls,dx:10,dy:-8,anchor:'start'})}return Gtxt(5,5,text,{cls})}
const stdTerm=(A,v)=>(A===1?'':A===-1?MINUS:sn(A))+V(v);
const stdH=(A,B,C)=>`${stdTerm(A,'x')} ${B<0?'−':'+'} ${Math.abs(B)===1?'':Math.abs(B)}${V('y')} = ${sn(C)}`;
function stdFromInts(){let p,q;do{p=nz(-6,6);q=nz(-6,6)}while(p===q);let A=q,B=p,C=p*q;const g=gcd(gcd(A,B),C);A/=g;B/=g;C/=g;if(A<0){A=-A;B=-B;C=-C}return{A,B,C,p,q}}
const aStr=a=>a===1?'':a===-1?MINUS:a===.5?frHTML(1,2):a===-.5?MINUS+frHTML(1,2):sn(a);
const absIn=h=>`|${V('x')}${h===0?'':(h>0?' − ':' + ')+Math.abs(h)}|`;
const absE=(a,h,k)=>`${aStr(a)}${absIn(h)}${k===0?'':(k>0?' + ':' − ')+Math.abs(k)}`;
const gAbs=(a,h,k)=>`${fx('g')} = ${absE(a,h,k)}`;

/* ============ number lines ============ */
function nlineSVG(o){
  const small=!!o.small,W=small?320:400,H=small?52:68,pad=18,y=small?20:26;
  const lo=o.lo,hi=o.hi,X=v=>pad+(v-lo)/(hi-lo)*(W-2*pad);
  const span=hi-lo,anchor=o.anchor??0;
  const chars=Math.max(...[lo,hi].map(v=>sn(Math.round(v)).length));const px=(W-2*pad)/span;
  let step=[1,2,5,10,20,50,100].find(s=>s*px>=chars*7.5+6)||100;
  let s=`<svg viewBox="0 0 ${W} ${H}" class="nl${small?' small':''}" role="img" aria-label="${o.alt||'Number line'}">`;
  s+=`<line class="nl-axis" x1="6" y1="${y}" x2="${W-6}" y2="${y}"/><path class="nl-ah" d="M2 ${y}l9 -5v10zM${W-2} ${y}l-9 -5v10z"/>`;
  const tStep=span<=40?1:step;
  for(let v=Math.ceil(lo/tStep)*tStep;v<=hi+1e-9;v+=tStep){const lab=Math.round((v-anchor)/step)*step+anchor===v;
    s+=`<line class="nl-tick" x1="${X(v).toFixed(1)}" y1="${y-(lab?6:4)}" x2="${X(v).toFixed(1)}" y2="${y+(lab?6:4)}"/>`;
    if(lab)s+=`<text class="nl-num" x="${X(v).toFixed(1)}" y="${y+20}" text-anchor="middle">${sn(v)}</text>`}
  for(const p of o.parts||[]){
    const a=p.a===-Infinity?8:X(p.a),b=p.b===Infinity?W-8:X(p.b);
    if(p.a!==p.b)s+=`<line class="nl-sol" x1="${a.toFixed(1)}" y1="${y}" x2="${b.toFixed(1)}" y2="${y}"/>`;
    if(p.a===-Infinity)s+=`<path class="nl-solah" d="M1 ${y}l12 -7v14z"/>`;
    if(p.b===Infinity)s+=`<path class="nl-solah" d="M${W-1} ${y}l-12 -7v14z"/>`;
    const dot=(x,open)=>`<circle class="${open?'nl-open':'nl-dot'}" cx="${x.toFixed(1)}" cy="${y}" r="6"/>`;
    if(isFinite(p.a))s+=dot(a,p.ao);if(isFinite(p.b)&&p.b!==p.a)s+=dot(b,p.bo);
  }
  return s+'</svg>';
}

/* ============ CHAPTER 1: Solving Linear Equations ============ */
const CH1=(()=>{
const L=(a,b,v='x')=>linE(a,1,b,v);
const xs=v=>`${V('x')} = ${typeof v==='string'?v:sn(v)}`;
const fv=(n,d)=>d===0?null:fracH(n,d);
const card=(title,big,body)=>({type:'card',title,big,body});
const solsH=a=>a.length?[...new Set(a)].sort((p,q)=>p-q).map(v=>xs(v)).join(' and '):'No solution';
const bal=(l,r)=>`${l} = ${r}`;

/* ---------- 1.1 Solving Simple Equations ---------- */
function s11_addsub(){
  const x=nz(-15,20),a=nz(-12,12),form=pick(['xa','ax']),swap=Math.random()<.3;const b=x+a;
  const lhs=form==='xa'?L(1,a):`${sn(a)} + ${V('x')}`;const eq=swap?bal(sn(b),lhs):bal(lhs,sn(b));
  const m=mk(sn(x),[sn(b+a),sn(-x),sn(b)],()=>sn(x+nz(-4,4)));
  const op=a>0?'Subtract':'Add',amt=Math.abs(a);
  return{skill:'One-step: add or subtract',prompt:`Solve ${eq}.`,
    vis:card('Inverse operations','undo + with −, undo − with +','Do the same thing to both sides to keep the equation balanced.'),
    ...m,explain:`${op} ${amt} ${a>0?'from':'to'} both sides to get ${V('x')} by itself: ${V('x')} = ${sn(b)} ${a>0?'−':'+'} ${amt} = ${sn(x)}. Check: ${form==='xa'?`${sn(x)} ${a>0?'+':'−'} ${amt}`:`${sn(a)} + ${par(x)}`} = ${sn(b)}. ✓`};
}
function s11_muldiv(){
  let x=nz(-12,12);const form=pick(['ax','xa','neg']);let eq,a,b,m,ex;
  if(form==='ax'){a=pick([2,3,4,5,6,7,8,9,-2,-3,-4,-5,-6]);b=a*x;eq=bal(coefX(a,1,'x'),sn(b));
    m=mk(sn(x),[sn(b-a),sn(b*a),sn(-x)],()=>sn(x+nz(-3,3)));
    ex=`${V('x')} is multiplied by ${sn(a)}, so divide both sides by ${sn(a)}: ${V('x')} = ${sn(b)} ÷ ${par(a)} = ${sn(x)}.${a<0?' A negative divided by a negative is positive, and a positive divided by a negative is negative.':''}`}
  else if(form==='xa'){a=pick([2,3,4,5,6,-2,-3,-4]);b=x;const X=a*x;eq=bal(`${a<0?MINUS:''}${frHTML(V('x'),Math.abs(a))}`,sn(b));
    m=mk(sn(X),[fv(b,a),sn(b+a),sn(-X)],()=>sn(X+nz(-4,4)));x=X;
    ex=`${V('x')} is divided by ${sn(a)}, so multiply both sides by ${sn(a)}: ${V('x')} = ${sn(b)} × ${par(a)} = ${sn(X)}.`}
  else{b=-x;eq=bal(`${MINUS}${V('x')}`,sn(b));m=mk(sn(x),[sn(b),sn(Math.abs(b)),sn(b-1)],()=>sn(x+nz(-3,3)));
    ex=`${MINUS}${V('x')} means −1 · ${V('x')}. Divide both sides by −1 (or multiply by −1): ${V('x')} = ${sn(x)}.`}
  return{skill:'One-step: multiply or divide',prompt:`Solve ${eq}.`,vis:card('Inverse operations','undo × with ÷, undo ÷ with ×','Whatever you do to one side, do to the other.'),...m,explain:ex};
}
function s11_frac(){
  const[p,q]=pick([[2,3],[3,4],[1,2],[1,3],[2,5],[3,5],[-2,3],[-3,4],[-1,2],[5,6],[-4,5]]);const k=nz(-6,6),x=q*k,r=p*k;
  const m=mk(sn(x),[fv(r*p,q),fv(r,p*q),sn(-x)],()=>sn(x+q*nz(-2,2)));
  return{skill:'Fraction coefficients',prompt:`Solve ${bal(coefX(p,q,'x'),sn(r))}.`,
    vis:card('Use the reciprocal',`${frHTML('<i>a</i>','<i>b</i>')} · ${frHTML('<i>b</i>','<i>a</i>')} = 1`,'Multiply both sides by the reciprocal of the coefficient.'),
    ...m,explain:`Multiply both sides by the reciprocal of ${fracH(p,q)}, which is ${fracH(q,p)}: ${V('x')} = ${sn(r)} · ${fracH(q,p)} = ${sn(x)}. Check: ${fracH(p,q)} · ${par(x)} = ${sn(r)}. ✓`};
}
function s11_prop(){
  const t=pick(['add','sub','mul','div']);const a=R(2,9),b=R(-9,15);
  const eq={sub:bal(L(1,a),sn(b)),add:bal(L(1,-a),sn(b)),div:bal(coefX(a,1,'x'),sn(a*R(-5,5))),mul:bal(frHTML(V('x'),a),sn(b))}[t];
  const N={add:'Addition Property of Equality',sub:'Subtraction Property of Equality',mul:'Multiplication Property of Equality',div:'Division Property of Equality'};
  const m=mk(N[t],Object.values(N),()=>N.add);
  const why={add:`${a} is subtracted from ${V('x')}, so you undo it by adding ${a} to both sides.`,sub:`${a} is added to ${V('x')}, so you undo it by subtracting ${a} from both sides.`,mul:`${V('x')} is divided by ${a}, so you undo it by multiplying both sides by ${a}.`,div:`${V('x')} is multiplied by ${a}, so you undo it by dividing both sides by ${a}.`}[t];
  return{skill:'Properties of equality',prompt:`Which property of equality would you use to solve ${eq} in one step?`,vis:card('Inverse operations','+ ↔ −   × ↔ ÷','Use the opposite of the operation applied to x.'),...m,explain:`${why} That is the <b>${N[t]}</b>.`};
}
const W11=[
  ()=>{const a=pick([18,24,35,42,55]),b=R(10,60);return{s:`After spending $${a} on a jacket, you have $${b} left. How much money did you have before you bought the jacket?`,eq:bal(L(1,-a),String(b)),x:a+b,fmt:v=>`$${v}`,bad:[[bal(L(1,a),String(b)),b-a],[bal(L(1,-a),String(b)),b-a],[bal(`${a}${V('x')}`,String(b)),null]],eqx:bal(L(1,-b),String(a)),why:`Let ${V('x')} be the starting amount. Spending $${a} means subtracting: ${bal(L(1,-a),String(b))}. Add ${a} to both sides: ${V('x')} = ${a+b}.`}},
  ()=>{const a=R(6,18),x=R(-12,25),b=x+a;return{s:`The temperature rose ${a}°F since sunrise. It is now ${b}°F. What was the temperature at sunrise?`,eq:bal(L(1,a),String(b)),x,fmt:v=>`${sn(v)}°F`,bad:[[bal(L(1,-a),String(b)),b+a],[bal(L(1,a),String(b)),b+a],[bal(`${a}${V('x')}`,String(b)),null]],eqx:bal(L(1,b),String(a)),why:`Let ${V('x')} be the temperature at sunrise. Rising ${a}° means adding: ${bal(L(1,a),sn(b))}. Subtract ${a} from both sides: ${V('x')} = ${sn(x)}.`}},
  ()=>{const n=pick([3,4,5,6]),b=pick([12,14,15,16,18,21]);return{s:`${n} friends split the cost of a meal equally. Each person pays $${b}. What was the total cost of the meal?`,eq:bal(frHTML(V('x'),n),String(b)),x:n*b,fmt:v=>`$${v}`,bad:[[bal(`${n}${V('x')}`,String(b)),null],[bal(L(1,-n),String(b)),b+n],[bal(frHTML(V('x'),n),String(b)),b+n]],eqx:bal(frHTML(V('x'),b),String(n)),why:`Let ${V('x')} be the total cost. Splitting equally means dividing by ${n}: ${bal(frHTML(V('x'),n),String(b))}. Multiply both sides by ${n}: ${V('x')} = ${n*b}.`}},
  ()=>{const k=pick([12,14,15,16,18]),h=R(2,6),D=k*h;return{s:`A cyclist rides at ${k} miles per hour. How many hours will it take to ride ${D} miles?`,eq:bal(`${k}${V('x')}`,String(D)),x:h,fmt:v=>`${v} hours`,bad:[[bal(frHTML(V('x'),k),String(D)),null],[bal(L(1,k),String(D)),D-k],[bal(`${k}${V('x')}`,String(D)),D-k]],eqx:bal(`${D}${V('x')}`,String(k)),why:`Distance = rate × time, so ${bal(`${k}${V('x')}`,String(D))}. Divide both sides by ${k}: ${V('x')} = ${h}.`}},
  ()=>{const a=pick([40,60,75,90,120]),e=R(20,200);return{s:`A submarine dives down ${a} feet and is now at an elevation of −${e} feet. What was its elevation before the dive?`,eq:bal(L(1,-a),sn(-e)),x:a-e,fmt:v=>`${sn(v)} ft`,bad:[[bal(L(1,a),sn(-e)),-e-a],[bal(L(1,-a),sn(-e)),-e-a],[bal(`${MINUS}${a}${V('x')}`,sn(-e)),null]],eqx:bal(L(1,a),String(e)),why:`Let ${V('x')} be the starting elevation. Diving down ${a} feet means subtracting ${a}: ${bal(L(1,-a),sn(-e))}. Add ${a} to both sides: ${V('x')} = ${sn(a-e)}.`}}
];
function s11_word(){
  const c=pick(W11)();const ask=pick(['eq','val']);let m,prompt;
  if(ask==='eq'){prompt=`${c.s} Which equation models this situation? (Let ${V('x')} be the unknown amount.)`;m=mk(c.eq,[...c.bad.map(b=>b[0]).filter(e=>e!==c.eq),c.eqx],()=>bal(L(1,nz(-20,20)),sn(c.x)))}
  else{prompt=c.s;m=mk(c.fmt(c.x),c.bad.map(b=>b[1]).filter(v=>v!=null&&v!==c.x).map(c.fmt),()=>c.fmt(c.x+nz(-9,9)))}
  return{skill:'Modeling with one-step equations',prompt,vis:card('Plan','Words → equation → solve','Name the unknown, write the equation, then undo the operation.'),...m,explain:c.why};
}

/* ---------- 1.2 Multi-Step Equations ---------- */
function s12_twoStep(){
  const x=nz(-10,10),form=Math.random()<.75?'ax':'xa';let eq,m,ex;
  if(form==='ax'){const a=pick([2,3,4,5,6,7,-2,-3,-4,-5]),b=nz(-15,15),c=a*x+b;eq=bal(L(a,b),sn(c));
    m=mk(sn(x),[fv(c+b,a),fv(c-a*b,a),sn(-x)],()=>sn(x+nz(-3,3)));
    ex=`Undo the ${b>0?'addition':'subtraction'} first: ${b>0?'subtract':'add'} ${Math.abs(b)} ${b>0?'from':'to'} both sides to get ${bal(coefX(a,1,'x'),sn(c-b))}. Then divide by ${sn(a)}: ${V('x')} = ${sn(x)}.`}
  else{const a=pick([2,3,4,5]),k=nz(-6,6),X=a*k,b=nz(-9,9),c=k+b;eq=bal(`${frHTML(V('x'),a)} ${b>0?'+':'−'} ${Math.abs(b)}`,sn(c));
    m=mk(sn(X),[sn((c+b)*a),fv(c-b,a),sn(c*a-b)],()=>sn(X+a*nz(-2,2)));
    ex=`${b>0?'Subtract':'Add'} ${Math.abs(b)} ${b>0?'from':'to'} both sides: ${bal(frHTML(V('x'),a),sn(c-b))}. Multiply both sides by ${a}: ${V('x')} = ${sn(X)}.`}
  return{skill:'Two-step equations',prompt:`Solve ${eq}.`,vis:card('Order of undoing','undo + or − first, then × or ÷','Work backwards from the order of operations.'),...m,explain:ex};
}
function s12_combine(){
  let a,c,b,x,d;do{a=nz(-5,8);c=nz(-5,8);b=nz(-12,12);x=nz(-8,8)}while(a+c===0||a===c||Math.abs(a+c)===1);d=(a+c)*x+b;
  const lhs=`${coefX(a,1,'x')} ${b<0?'−':'+'} ${Math.abs(b)} ${c<0?'−':'+'} ${coefX(Math.abs(c),1,'x')}`;
  const m=mk(sn(x),[fv(d-b,a),fv(d-b,a-c),fv(d+b,a+c)],()=>sn(x+nz(-3,3)));
  return{skill:'Combining like terms',prompt:`Solve ${bal(lhs,sn(d))}.`,vis:card('First','combine like terms',`${coefX(a,1,'x')} and ${c<0?MINUS:''}${coefX(Math.abs(c),1,'x')} are like terms.`),
    ...m,explain:`Combine the ${V('x')}-terms: ${sn(a)} ${c<0?'−':'+'} ${Math.abs(c)} = ${sn(a+c)}, so ${bal(L(a+c,b),sn(d))}. ${b>0?'Subtract':'Add'} ${Math.abs(b)}: ${bal(coefX(a+c,1,'x'),sn(d-b))}. Divide by ${sn(a+c)}: ${V('x')} = ${sn(x)}.`};
}
function s12_dist(){
  let a,b,c,x,d;do{a=pick([2,3,4,5,-2,-3,-4]);b=nz(-8,8);c=Math.random()<.5?0:nz(-9,9);x=nz(-8,8);d=a*(x+b)+c}while(Math.abs(d)>80);
  const lhs=`${sn(a)}(${L(1,b)})${c?` ${c>0?'+':'−'} ${Math.abs(c)}`:''}`;
  const m=mk(sn(x),[sn(d-c-b),fv(d-c-b,a),sn(-x)],()=>sn(x+nz(-3,3)));
  return{skill:'Distributive property',prompt:`Solve ${bal(lhs,sn(d))}.`,vis:card('First','distribute',`${V('a')}(${V('x')} + ${V('b')}) = ${V('a')}${V('x')} + ${V('a')}${V('b')}`),
    ...m,explain:`Distribute ${sn(a)} to <b>both</b> terms: ${L(a,a*b)}${c?` ${c>0?'+':'−'} ${Math.abs(c)}`:''} = ${sn(d)}${c?`, which simplifies to ${bal(L(a,a*b+c),sn(d))}`:''}. ${a*b+c>0?'Subtract':'Add'} ${Math.abs(a*b+c)}: ${bal(coefX(a,1,'x'),sn(d-a*b-c))}. Divide by ${sn(a)}: ${V('x')} = ${sn(x)}.`};
}
const W12=[
  ()=>{let q,x,p;do{q=pick([1,2,3]);x=R(15,45);p=180-(2+q)*x}while(p<5||p>70);const ask=pick(['x','big']);const angs=[x,x+p,q*x],big=Math.max(...angs);
    return{s:`The angles of a triangle measure ${V('x')}°, (${L(1,p)})°, and ${q===1?'':q}${V('x')}°.`,q:ask==='x'?`What is the value of ${V('x')}?`:'What is the measure of the largest angle?',ans:ask==='x'?x:big,fmt:v=>ask==='x'?String(v):`${v}°`,bad:ask==='x'?[Math.round((180-p)/(1+q)),Math.round((180+p)/(2+q)),x+p]:[x,180-big,Math.max(x,q*x)+p],
      why:`The angles of a triangle add to 180°: ${V('x')} + (${L(1,p)}) + ${q===1?'':q}${V('x')} = 180. Combine like terms: ${bal(L(2+q,p),'180')}. Subtract ${p}: ${bal(`${2+q}${V('x')}`,180-p)}. Divide by ${2+q}: ${V('x')} = ${x}.${ask==='big'?` The angles are ${angs.join('°, ')}°, so the largest is ${big}°.`:''}`}},
  ()=>{const w=R(3,15),a=R(1,6),P=2*(2*w+a)+2*w;return{s:`The length of a rectangular garden is ${a} feet more than twice its width. The perimeter is ${P} feet.`,q:'What is the width of the garden?',ans:w,fmt:v=>`${v} ft`,bad:[2*w+a,Math.round((P-a)/4),Math.round(P/6)!==w?Math.round(P/6):w+1],
      why:`Let ${V('w')} be the width, so the length is 2${V('w')} + ${a}. Perimeter: 2(2${V('w')} + ${a}) + 2${V('w')} = ${P}. Distribute and combine: 6${V('w')} + ${2*a} = ${P}. Subtract ${2*a}: 6${V('w')} = ${P-2*a}. Divide by 6: ${V('w')} = ${w} ft.`}},
  ()=>{const n=R(-20,40),ev=Math.random()<.4;const k=ev?2*Math.round(n/2):n;const S=ev?3*k+6:3*k+3;return{s:`The sum of three consecutive ${ev?'even ':''}integers is ${S}.`,q:'What is the smallest of the three integers?',ans:k,fmt:sn,bad:[k+1,Math.round(S/3),ev?k+2:k-1],
      why:`Let ${V('n')} be the smallest. The integers are ${V('n')}, ${V('n')} + ${ev?2:1}, and ${V('n')} + ${ev?4:2}. Their sum is 3${V('n')} + ${ev?6:3} = ${S}. Subtract ${ev?6:3}: 3${V('n')} = ${S-(ev?6:3)}. Divide by 3: ${V('n')} = ${sn(k)}.`}},
  ()=>{const F=pick([30,40,50,60]),M=pick([15,20,25,35]),x=R(3,12),T=F+M*x;return{s:`A music app charges a one-time fee of $${F} plus $${M} per month. So far you have paid $${T} in all.`,q:'How many months have you had the app?',ans:x,fmt:v=>`${v} months`,bad:[Math.round(T/M),Math.round((T+F)/M),x+1],
      why:`${bal(`${F} + ${M}${V('x')}`,String(T))}. Subtract ${F}: ${M}${V('x')} = ${T-F}. Divide by ${M}: ${V('x')} = ${x} months.`}},
  ()=>{let s,m,x;do{s=[R(70,95),R(70,95),R(70,95)];m=R(78,90);x=4*m-s[0]-s[1]-s[2]}while(x<60||x>100);return{s:`Your first three test scores are ${s.join(', ')}.`,q:`What score do you need on the fourth test to have an average of exactly ${m}?`,ans:x,fmt:String,bad:[m,Math.round(3*m-s[0]-s[1]-s[2]+m/2),x+4],
      why:`Average = sum ÷ 4, so ${frHTML(`${s.join(' + ')} + ${V('x')}`,4)} = ${m}. Multiply by 4: ${s.reduce((a,b)=>a+b)} + ${V('x')} = ${4*m}. Subtract: ${V('x')} = ${x}.`}}
];
function s12_word(){
  const c=pick(W12)();const m=mk(c.fmt(c.ans),c.bad.filter(v=>v!==c.ans).map(c.fmt),()=>c.fmt(c.ans+nz(-6,6)));
  return{skill:'Multi-step word problems',prompt:`${c.s} ${c.q}`,vis:card('Plan','Define → write → solve → check','Let a variable stand for the unknown, then write one equation.'),...m,explain:c.why};
}

/* ---------- 1.3 Variables on Both Sides ---------- */
function s13_solve(){
  let a,c,b,x,d;do{a=nz(-6,9);c=nz(-6,9);b=nz(-12,12);x=nz(-9,9);d=(a-c)*x+b}while(a===c||Math.abs(d)>40);
  const m=mk(sn(x),[fv(d-b,a+c),fv(d+b,a-c),sn(-x)],()=>sn(x+nz(-3,3)));
  return{skill:'Variables on both sides',prompt:`Solve ${bal(L(a,b),L(c,d))}.`,vis:card('Goal','get all x-terms on one side','Then solve the two-step equation that is left.'),
    ...m,explain:`${c>0?'Subtract':'Add'} ${coefX(Math.abs(c),1,'x')} ${c>0?'from':'to'} both sides: ${bal(L(a-c,b),sn(d))}. ${b>0?'Subtract':'Add'} ${Math.abs(b)}: ${bal(coefX(a-c,1,'x'),sn(d-b))}. Divide by ${sn(a-c)}: ${V('x')} = ${sn(x)}. Check: both sides equal ${sn(a*x+b)}.`};
}
function s13_dist(){
  let a,b,c,x,d;do{a=pick([2,3,4,5,-2,-3]);b=nz(-6,6);c=nz(-5,7);x=nz(-8,8);d=a*(x+b)-c*x}while(a===c||Math.abs(d)>50);
  const m=mk(sn(x),[fv(d-b,a-c),fv(d-a*b,a+c),sn(-x)],()=>sn(x+nz(-3,3)));
  return{skill:'Distribute, then solve',prompt:`Solve ${bal(`${sn(a)}(${L(1,b)})`,L(c,d))}.`,vis:card('Steps','distribute → collect x → solve',''),
    ...m,explain:`Distribute: ${bal(L(a,a*b),L(c,d))}. Move the ${V('x')}-terms: ${bal(L(a-c,a*b),sn(d))}. Then ${bal(coefX(a-c,1,'x'),sn(d-a*b))}, so ${V('x')} = ${sn(x)}.`};
}
function s13_special(){
  const kind=pick(['none','inf','one']);let a,b,c,e,k=0,x0=null;
  do{a=pick([2,3,4,-2,-3]);b=nz(-6,6);c=nz(-4,5)}while(a+c===0);
  if(kind==='none')e=nz(-7,7);else if(kind==='inf')e=0;else{x0=nz(-6,6);k=nz(-3,3);e=-k*x0;if(e===0){x0=null}}
  const isOne=kind==='one'&&x0!==null;if(kind==='one'&&!isOne)e=0;
  const lhs=`${sn(a)}(${L(1,b)}) ${c<0?'−':'+'} ${coefX(Math.abs(c),1,'x')}`,rhs=L(a+c+(isOne?k:0),a*b+e);
  const ONE=v=>`One solution: ${xs(v)}`;
  const right=isOne?ONE(x0):kind==='none'?'No solution':'Infinitely many solutions';
  const m=mk(right,['No solution','Infinitely many solutions',ONE(0),isOne?ONE(-x0):ONE(a*b)],()=>ONE(nz(-9,9)));
  const simp=`Distribute and combine: the left side is ${L(a+c,a*b)}.`;
  const ex=isOne?`${simp} So ${bal(L(a+c,a*b),rhs)}. The ${V('x')}-terms do not cancel: ${bal(coefX(-k,1,'x'),sn(e))}, so ${V('x')} = ${sn(x0)}.`
    :kind==='none'?`${simp} The right side is ${rhs}. Subtracting ${coefX(a+c,1,'x')} from both sides leaves ${sn(a*b)} = ${sn(a*b+e)}, which is <b>never true</b>. So there is no solution.`
    :`${simp} That is exactly the right side, ${rhs}. Subtracting gives ${sn(a*b)} = ${sn(a*b)}, which is <b>always true</b>. So every value of ${V('x')} works: infinitely many solutions.`;
  return{skill:'No solution or infinitely many',prompt:`How many solutions does ${bal(lhs,rhs)} have?`,vis:card('Watch for','x-terms that cancel','If x disappears, check whether the statement left is true or false.'),...m,explain:ex};
}
const PLANS=[
  {s:(a,b,c,d)=>`Gym A charges a $${a} sign-up fee plus $${b} per month. Gym B charges a $${c} sign-up fee plus $${d} per month.`,u:'months',q1:'After how many months will the total costs be the same?',q2:'What is the total cost at either gym when the costs are the same?'},
  {s:(a,b,c,d)=>`Taxi company A charges $${a} plus $${b} per mile. Taxi company B charges $${c} plus $${d} per mile.`,u:'miles',q1:'For how many miles do the two taxis cost the same?',q2:'What is the cost of the ride when the two companies charge the same amount?'},
  {s:(a,b,c,d)=>`Your savings account has $${a} and you add $${b} each week. Your friend’s account has $${c} and she adds $${d} each week.`,u:'weeks',q1:'After how many weeks will you have the same amount of money?',q2:'How much will each of you have at that time?'},
  {s:(a,b,c,d)=>`A tutoring center charges $${a} to register plus $${b} per session. A second center charges $${c} to register plus $${d} per session.`,u:'sessions',q1:'After how many sessions is the total cost the same?',q2:'What is the total cost at that point?'}
];
function s13_word(){
  const c=pick(PLANS);let a,b,cc,d,x;do{b=pick([4,5,6,8,10,12,15,20]);d=pick([2,3,4,5,6,8,10]);x=R(3,12);a=5*R(1,8);cc=a+(b-d)*x}while(b<=d||cc>200);
  const T=a+b*x,ask=pick(['x','T']);
  const m=ask==='x'?mk(`${x} ${c.u}`,[`${Math.round((cc+a)/(b+d))} ${c.u}`,`${Math.round(cc/d)} ${c.u}`,`${x+1} ${c.u}`],()=>`${x+nz(-3,3)} ${c.u}`)
    :mk(`$${T}`,[`$${cc+d}`,`$${a+b}`,`$${T+b}`],()=>`$${T+nz(1,5)*5}`);
  return{skill:'Comparing two plans',prompt:`${c.s(a,b,cc,d)} ${ask==='x'?c.q1:c.q2}`,
    vis:{type:'graph',win:[0,Math.max(14,x+2),0,niceCeil((cc+d*Math.max(14,x+2))*1.1)],xTitle:c.u,yTitle:'total ($)',items:[Gfn(t=>a+b*t,'curve',0,20),Gfn(t=>cc+d*t,'curve2',0,20)],reveal:[Gpt(x,T,`(${x}, ${T})`,'pdot',{anchor:'end',dx:-8,dy:-10})]},
    ...m,explain:`Set the totals equal: ${bal(`${a} + ${b}${V('x')}`,`${cc} + ${d}${V('x')}`)}. Subtract ${d}${V('x')}: ${bal(`${a} + ${b-d}${V('x')}`,cc)}. Subtract ${a}: ${b-d}${V('x')} = ${cc-a}, so ${V('x')} = ${x}. The total then is ${a} + ${b}(${x}) = $${T}. On the graph, this is where the two lines cross.`};
}

/* ---------- 1.4 Absolute Value Equations ---------- */
const ABS=e=>`|${e}|`;
function s14_basic(){
  const b=nz(-9,9),r=Math.random(),c=r<.72?R(1,10):r<.86?0:-R(1,8);
  const sols=c>0?[-b-c,-b+c]:c===0?[-b]:[];
  const m=mk(solsH(sols),[solsH([b-c,b+c].filter((v,i,a)=>c!==0||i===0)),solsH([Math.abs(c)-b]),c<0?solsH([-b-Math.abs(c),-b+Math.abs(c)]):'No solution',solsH([c-b,-c-b].length?[c-b]:[])],()=>solsH([-b+c+nz(1,3)]));
  const ex=c<0?`An absolute value is a distance, so it is never negative. |${L(1,b)}| = ${sn(c)} has <b>no solution</b>.`
    :c===0?`Only 0 has an absolute value of 0, so ${bal(L(1,b),'0')} and ${V('x')} = ${sn(-b)}.`
    :`Write two equations: ${bal(L(1,b),sn(c))} or ${bal(L(1,b),sn(-c))}. So ${V('x')} = ${sn(-b+c)} or ${V('x')} = ${sn(-b-c)}. Both are ${c} units from ${sn(-b)} on a number line.`;
  return{skill:'Absolute value equations',prompt:`Solve ${bal(ABS(L(1,b)),sn(c))}.`,vis:card('Absolute value = distance',`|${V('a')}| = ${V('c')} → ${V('a')} = ${V('c')} or ${V('a')} = −${V('c')}`,'If c is negative, there is no solution.'),
    rvis:{type:'nline',lo:-b-12,hi:-b+12,parts:sols.map(s=>({a:s,b:s})),note:sols.length===2?`Both solutions are ${c} units from ${sn(-b)}.`:''},...m,explain:ex};
}
function s14_isolate(){
  let a,b,k,mm,c;do{a=pick([2,3,4,5,-2,-3]);b=nz(-8,8);k=nz(-9,9);mm=Math.random()<.82?R(1,8):-R(1,6);c=a*mm+k}while(Math.abs(c)>60);
  const sols=mm>0?[-b-mm,-b+mm]:[];const lhs=`${sn(a)}${ABS(L(1,b))} ${k>0?'+':'−'} ${Math.abs(k)}`;
  const w=c-k;
  const m=mk(solsH(sols),[solsH([-b-Math.abs(w),-b+Math.abs(w)]),mm>0?'No solution':solsH([-b-Math.abs(mm),-b+Math.abs(mm)]),solsH([b-Math.abs(mm),b+Math.abs(mm)]),solsH([-b+mm])],()=>solsH([-b+R(1,9)]));
  return{skill:'Isolate the absolute value',prompt:`Solve ${bal(lhs,sn(c))}.`,vis:card('First','isolate |…|','Undo the addition or subtraction, then the multiplication, before you split into two equations.'),
    ...m,explain:`${k>0?'Subtract':'Add'} ${Math.abs(k)}: ${bal(`${sn(a)}${ABS(L(1,b))}`,sn(w))}. Divide by ${sn(a)}: ${bal(ABS(L(1,b)),sn(mm))}. ${mm>0?`So ${L(1,b)} = ${mm} or ${L(1,b)} = −${mm}, giving ${solsH(sols)}.`:`An absolute value cannot equal a negative number, so there is <b>no solution</b>.`}`};
}
function s14_linear(){
  let a,k,s1,c,b,s2;do{a=pick([2,3,4,-2,-3]);k=R(1,4);c=Math.abs(a)*k;s1=nz(-6,6);b=c-a*s1;s2=s1-2*c/a}while(Math.abs(b)>20||s1===s2);
  const m=mk(solsH([s1,s2]),[solsH([s1]),solsH([-s1,-s2]),solsH([(c-b),(-c-b)]),solsH([s1,-s2])],()=>solsH([s1,s2+nz(1,3)]));
  return{skill:'|ax + b| = c',prompt:`Solve ${bal(ABS(L(a,b)),String(c))}.`,vis:card('Two cases',`${V('a')}${V('x')} + ${V('b')} = ${V('c')} &nbsp;or&nbsp; ${V('a')}${V('x')} + ${V('b')} = −${V('c')}`,'Solve each case for x.'),
    ...m,explain:`Case 1: ${bal(L(a,b),String(c))} → ${bal(coefX(a,1,'x'),sn(c-b))} → ${V('x')} = ${sn((c-b)/a)}. Case 2: ${bal(L(a,b),sn(-c))} → ${bal(coefX(a,1,'x'),sn(-c-b))} → ${V('x')} = ${sn((-c-b)/a)}. Both check, so the solutions are ${solsH([s1,s2])}.`};
}
function s14_extr(){
  const c=pick([2,3]),k=nz(-4,4),a=(c===2?3:4)*k;const x1=a/(c-1),x2=-a/(c+1);const good=a>0?x1:x2,bad=a>0?x2:x1;
  const m=mk(solsH([good]),[solsH([bad]),solsH([x1,x2]),'No solution'],()=>solsH([good+1]));
  return{skill:'Extraneous solutions',prompt:`Solve ${bal(ABS(L(1,a)),`${c}${V('x')}`)}. Check for extraneous solutions.`,vis:card('Careful','check every answer','The right side must not be negative, because an absolute value never is.'),
    ...m,explain:`Case 1: ${bal(L(1,a),`${c}${V('x')}`)} gives ${V('x')} = ${sn(x1)}. Case 2: ${bal(L(1,a),`−${c}${V('x')}`)} gives ${V('x')} = ${sn(x2)}. Check: ${V('x')} = ${sn(bad)} makes the right side ${sn(c*bad)}, which is negative, so it is <b>extraneous</b>. Only ${xs(good)} works: |${sn(good+a)}| = ${sn(c*good)}.`};
}
function s14_two(){
  let p,r,x1,x2,u,w,s,q;do{p=pick([1,2,3]);r=pick([1,2,3,4]);x1=nz(-6,6);x2=nz(-6,6);u=(p-r)*x1;w=(p+r)*x2;s=(u-w)/2;q=(-u-w)/2}while(p===r||x1===x2||!isInt(s)||!isInt(q)||Math.abs(q)>15||Math.abs(s)>15||q===s);
  const m=mk(solsH([x1,x2]),[solsH([x1]),solsH([x2]),solsH([-x1,-x2])],()=>solsH([x1,x2+1]));
  return{skill:'Two absolute values',prompt:`Solve ${bal(ABS(L(p,q)),ABS(L(r,s)))}.`,vis:card('Two cases','inside = inside &nbsp;or&nbsp; inside = −(inside)','Solve both equations.'),
    ...m,explain:`Case 1: ${bal(L(p,q),L(r,s))} gives ${V('x')} = ${sn(x1)}. Case 2: ${bal(L(p,q),`−(${L(r,s)})`)} gives ${bal(L(p,q),L(-r,-s))}, so ${V('x')} = ${sn(x2)}. The solutions are ${solsH([x1,x2])}.`};
}
const TOL=[
  {s:(t,d)=>`A machine fills juice bottles with ${t} milliliters of juice. The actual amount can differ from ${t} mL by up to ${d} mL.`,t:()=>pick([355,450,500]),d:()=>R(3,9),u:'mL',what:'the least and greatest amounts of juice in a bottle'},
  {s:(t,d)=>`A heater keeps a fish tank at ${t}°F. The temperature can differ from ${t}°F by at most ${d}°F.`,t:()=>pick([74,76,78]),d:()=>R(1,3),u:'°F',what:'the lowest and highest temperatures of the tank'},
  {s:(t,d)=>`A bowler’s average score is ${t}. This season, her scores differ from her average by at most ${d} points.`,t:()=>R(140,190),d:()=>R(10,25),u:'points',what:'her lowest and highest scores'},
  {s:(t,d)=>`A survey says ${t}% of students walk to school, with a margin of error of ${d}%.`,t:()=>R(30,60),d:()=>R(2,5),u:'%',what:'the least and greatest percents of students who walk to school'}
];
function s14_word(){
  const c=pick(TOL),t=c.t(),d=c.d();const u=v=>`${sn(v)}${c.u.startsWith('°')||c.u==='%'?'':' '}${c.u}`;
  const opt=(e,a,b)=>`${e}; &nbsp;${u(a)} and ${u(b)}`;
  const m=mk(opt(bal(ABS(`${V('x')} − ${t}`),d),t-d,t+d),[opt(bal(ABS(`${V('x')} + ${t}`),d),-t-d,-t+d),opt(bal(ABS(`${V('x')} − ${t}`),d),t,t+d),opt(bal(ABS(`${V('x')} − ${d}`),t),d-t,d+t)],()=>opt(bal(ABS(`${V('x')} − ${t}`),d),t-2*d,t+2*d));
  return{skill:'Absolute value in context',prompt:`${c.s(t,d)} Which absolute value equation and solutions give ${c.what}?`,
    vis:card('Distance from the target',`|actual − target| = allowed difference`,'The two solutions are the extremes.'),rvis:{type:'nline',lo:t-d-3,hi:t+d+3,parts:[{a:t-d,b:t-d},{a:t+d,b:t+d}],note:`Both are ${d} away from ${t}.`},
    ...m,explain:`The amount ${V('x')} is at most ${d} away from ${t}, so the extremes satisfy ${bal(ABS(`${V('x')} − ${t}`),d)}. Then ${V('x')} − ${t} = ${d} gives ${t+d}, and ${V('x')} − ${t} = −${d} gives ${t-d}.`};
}

/* ---------- 1.5 Rewriting Equations and Formulas ---------- */
function s15_solveY(){
  let A,B,k;do{A=nz(-6,6);B=pick([2,3,4,5,-2,-3,-4,-1]);k=nz(-6,6)}while(Math.abs(A)===Math.abs(B));const C=B*k;
  const m=mk(yEq(-A,B,k),[yEq(A,B,k),yEq(-A,1,k),yEq(-A,B,C),yEq(-A,B,-k)],()=>yEq(-A,B,k+nz(1,3)));
  return{skill:'Solve for y',prompt:`Solve ${stdH(A,B,C)} for ${V('y')}.`,vis:card('Goal',`${V('y')} = …`,'Move the x-term to the other side, then divide every term by the coefficient of y.'),
    ...m,explain:`${A>0?'Subtract':'Add'} ${coefX(Math.abs(A),1,'x')} ${A>0?'from':'to'} both sides: ${bal(coefX(B,1,'y'),`${sn(C)} ${A>0?'−':'+'} ${coefX(Math.abs(A),1,'x')}`)}. Divide <b>every</b> term by ${sn(B)}: ${yEq(-A,B,k)}.`};
}
const v=V,fr=frHTML;
const FORM=[
  {f:`${v('A')} = ${fr(1,2)}${v('b')}${v('h')}`,n:'area of a triangle',for:'h',ans:`${v('h')} = ${fr(`2${v('A')}`,v('b'))}`,w:[`${v('h')} = ${fr(v('A'),`2${v('b')}`)}`,`${v('h')} = ${fr(`2${v('b')}`,v('A'))}`,`${v('h')} = 2${v('A')} − ${v('b')}`],why:`Multiply both sides by 2: 2${v('A')} = ${v('b')}${v('h')}. Divide by ${v('b')}: ${v('h')} = ${fr(`2${v('A')}`,v('b'))}.`},
  {f:`${v('P')} = 2${v('ℓ')} + 2${v('w')}`,n:'perimeter of a rectangle',for:'w',ans:`${v('w')} = ${fr(`${v('P')} − 2${v('ℓ')}`,2)}`,w:[`${v('w')} = ${fr(`${v('P')} + 2${v('ℓ')}`,2)}`,`${v('w')} = ${fr(v('P'),2)} − 2${v('ℓ')}`,`${v('w')} = ${v('P')} − ${v('ℓ')}`],why:`Subtract 2${v('ℓ')}: ${v('P')} − 2${v('ℓ')} = 2${v('w')}. Divide by 2: ${v('w')} = ${fr(`${v('P')} − 2${v('ℓ')}`,2)}.`},
  {f:`${v('d')} = ${v('r')}${v('t')}`,n:'distance',for:'t',ans:`${v('t')} = ${fr(v('d'),v('r'))}`,w:[`${v('t')} = ${v('d')}${v('r')}`,`${v('t')} = ${fr(v('r'),v('d'))}`,`${v('t')} = ${v('d')} − ${v('r')}`],why:`${v('t')} is multiplied by ${v('r')}, so divide both sides by ${v('r')}: ${v('t')} = ${fr(v('d'),v('r'))}.`},
  {f:`${v('I')} = ${v('P')}${v('r')}${v('t')}`,n:'simple interest',for:'t',ans:`${v('t')} = ${fr(v('I'),`${v('P')}${v('r')}`)}`,w:[`${v('t')} = ${v('I')}${v('P')}${v('r')}`,`${v('t')} = ${fr(`${v('P')}${v('r')}`,v('I'))}`,`${v('t')} = ${v('I')} − ${v('P')}${v('r')}`],why:`${v('t')} is multiplied by ${v('P')}${v('r')}, so divide both sides by ${v('P')}${v('r')}: ${v('t')} = ${fr(v('I'),`${v('P')}${v('r')}`)}.`},
  {f:`${v('V')} = ${v('ℓ')}${v('w')}${v('h')}`,n:'volume of a box',for:'h',ans:`${v('h')} = ${fr(v('V'),`${v('ℓ')}${v('w')}`)}`,w:[`${v('h')} = ${v('V')}${v('ℓ')}${v('w')}`,`${v('h')} = ${fr(`${v('ℓ')}${v('w')}`,v('V'))}`,`${v('h')} = ${v('V')} − ${v('ℓ')}${v('w')}`],why:`Divide both sides by ${v('ℓ')}${v('w')}: ${v('h')} = ${fr(v('V'),`${v('ℓ')}${v('w')}`)}.`},
  {f:`${v('C')} = 2π${v('r')}`,n:'circumference',for:'r',ans:`${v('r')} = ${fr(v('C'),'2π')}`,w:[`${v('r')} = 2π${v('C')}`,`${v('r')} = ${v('C')} − 2π`,`${v('r')} = ${fr('2π',v('C'))}`],why:`Divide both sides by 2π: ${v('r')} = ${fr(v('C'),'2π')}.`},
  {f:`${v('F')} = ${fr(9,5)}${v('C')} + 32`,n:'temperature conversion',for:'C',ans:`${v('C')} = ${fr(5,9)}(${v('F')} − 32)`,w:[`${v('C')} = ${fr(9,5)}(${v('F')} − 32)`,`${v('C')} = ${fr(5,9)}${v('F')} − 32`,`${v('C')} = ${fr(5,9)}(${v('F')} + 32)`],why:`Subtract 32: ${v('F')} − 32 = ${fr(9,5)}${v('C')}. Multiply by the reciprocal ${fr(5,9)}: ${v('C')} = ${fr(5,9)}(${v('F')} − 32).`},
  {f:`${v('y')} = ${v('m')}${v('x')} + ${v('b')}`,n:'slope-intercept form',for:'x',ans:`${v('x')} = ${fr(`${v('y')} − ${v('b')}`,v('m'))}`,w:[`${v('x')} = ${fr(`${v('y')} + ${v('b')}`,v('m'))}`,`${v('x')} = ${fr(v('y'),v('m'))} − ${v('b')}`,`${v('x')} = ${v('m')}(${v('y')} − ${v('b')})`],why:`Subtract ${v('b')}: ${v('y')} − ${v('b')} = ${v('m')}${v('x')}. Divide by ${v('m')}: ${v('x')} = ${fr(`${v('y')} − ${v('b')}`,v('m'))}.`},
  {f:`${v('A')} = ${fr(1,2)}${v('h')}(${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>)`,n:'area of a trapezoid',for:'h',ans:`${v('h')} = ${fr(`2${v('A')}`,`${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>`)}`,w:[`${v('h')} = ${fr(v('A'),`2(${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>)`)}`,`${v('h')} = 2${v('A')} − (${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>)`,`${v('h')} = ${fr(`${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>`,`2${v('A')}`)}`],why:`Multiply by 2: 2${v('A')} = ${v('h')}(${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>). Divide by (${v('b')}<sub>1</sub> + ${v('b')}<sub>2</sub>).`},
  {f:`${v('a')}${v('x')} + ${v('b')} = ${v('c')}`,n:'a literal equation',for:'x',ans:`${v('x')} = ${fr(`${v('c')} − ${v('b')}`,v('a'))}`,w:[`${v('x')} = ${fr(`${v('c')} + ${v('b')}`,v('a'))}`,`${v('x')} = ${fr(v('c'),v('a'))} − ${v('b')}`,`${v('x')} = ${v('a')}(${v('c')} − ${v('b')})`],why:`Subtract ${v('b')}: ${v('a')}${v('x')} = ${v('c')} − ${v('b')}. Divide by ${v('a')}: ${v('x')} = ${fr(`${v('c')} − ${v('b')}`,v('a'))}.`},
  {f:`${v('a')}${v('x')} − ${v('b')}${v('x')} = ${v('c')}`,n:'a literal equation',for:'x',ans:`${v('x')} = ${fr(v('c'),`${v('a')} − ${v('b')}`)}`,w:[`${v('x')} = ${fr(v('c'),`${v('a')}${v('b')}`)}`,`${v('x')} = ${fr(v('c'),v('a'))} − ${v('b')}`,`${v('x')} = ${v('c')}(${v('a')} − ${v('b')})`],why:`Factor out ${v('x')}: ${v('x')}(${v('a')} − ${v('b')}) = ${v('c')}. Divide by (${v('a')} − ${v('b')}).`},
  {f:`${v('S')} = 180(${v('n')} − 2)`,n:'sum of a polygon’s angles',for:'n',ans:`${v('n')} = ${fr(v('S'),180)} + 2`,w:[`${v('n')} = ${fr(v('S'),180)} − 2`,`${v('n')} = ${fr(`${v('S')} − 2`,180)}`,`${v('n')} = 180${v('S')} + 2`],why:`Divide by 180: ${fr(v('S'),180)} = ${v('n')} − 2. Add 2: ${v('n')} = ${fr(v('S'),180)} + 2.`}
];
function s15_formula(){
  const c=pick(FORM);const m=mk(c.ans,c.w,()=>c.w[0]);
  return{skill:'Rewriting formulas',prompt:`The formula for ${c.n} is ${c.f}. Solve for ${V(c.for)}.`,vis:card('Treat letters like numbers',`solve for ${V(c.for)}`,'Undo the operations around that variable, in reverse order.'),...m,explain:c.why};
}
const USEF=[
  ()=>{const r=pick([40,45,50,55,60,65]),t=R(2,6),d=r*t;return{s:`A train travels ${d} miles at an average speed of ${r} miles per hour.`,q:'How long does the trip take?',ans:t,fmt:v=>`${v} hours`,bad:[d*r,r-t>0?Math.round(d/(r+10)):t+1,d-r].filter(v=>v>0),f:`${v('d')} = ${v('r')}${v('t')}`,why:`Solve ${v('d')} = ${v('r')}${v('t')} for ${v('t')}: ${v('t')} = ${fr(v('d'),v('r'))} = ${fr(d,r)} = ${t} hours.`}},
  ()=>{const k=R(-3,10),F=32+9*k,C=5*k;return{s:`The temperature is ${F}°F.`,q:'What is the temperature in degrees Celsius? Use F = (9/5)C + 32.',ans:C,fmt:v=>`${sn(v)}°C`,bad:[Math.round(5/9*F-32),Math.round(5/9*(F+32)),Math.round(9/5*(F-32))],f:`${v('F')} = ${fr(9,5)}${v('C')} + 32`,why:`Solve for ${v('C')}: ${v('C')} = ${fr(5,9)}(${v('F')} − 32) = ${fr(5,9)}(${F} − 32) = ${fr(5,9)}(${F-32}) = ${sn(C)}°C.`}},
  ()=>{const l=R(8,25),w=R(3,l-1),P=2*l+2*w;return{s:`A rectangular garden has a perimeter of ${P} feet and a length of ${l} feet.`,q:'What is its width?',ans:w,fmt:v=>`${v} ft`,bad:[P-l,Math.round(P/2-2*l)>0?Math.round(P/2-2*l):w+3,Math.round((P+2*l)/2)],f:`${v('P')} = 2${v('ℓ')} + 2${v('w')}`,why:`Solve for ${v('w')}: ${v('w')} = ${fr(`${v('P')} − 2${v('ℓ')}`,2)} = ${fr(`${P} − ${2*l}`,2)} = ${w} ft.`}},
  ()=>{const P=pick([500,800,1000,1200,2000]),r=pick([2,3,4,5,6]),t=R(2,5),I=P*r/100*t;return{s:`You deposit $${P} in an account that earns simple interest. After ${t} years, you have earned $${I} in interest.`,q:'What is the annual interest rate?',ans:r,fmt:v=>`${v}%`,bad:[r*t,Math.round(I/P*100),r+1],f:`${v('I')} = ${v('P')}${v('r')}${v('t')}`,why:`Solve for ${v('r')}: ${v('r')} = ${fr(v('I'),`${v('P')}${v('t')}`)} = ${fr(I,`${P}(${t})`)} = ${r/100}, which is ${r}%.`}},
  ()=>{const b=pick([4,6,8,10,12]),h=R(3,15),A=b*h/2;return{s:`A triangular sail has an area of ${A} square feet and a base of ${b} feet.`,q:'What is the height of the sail?',ans:h,fmt:v=>`${v} ft`,bad:[A/b,A*2,A-b].map(v=>Math.round(v)),f:`${v('A')} = ${fr(1,2)}${v('b')}${v('h')}`,why:`Solve for ${v('h')}: ${v('h')} = ${fr(`2${v('A')}`,v('b'))} = ${fr(2*A,b)} = ${h} ft.`}}
];
function s15_word(){
  const c=pick(USEF)();const m=mk(c.fmt(c.ans),c.bad.filter(x=>x!==c.ans&&isFinite(x)).map(c.fmt),()=>c.fmt(c.ans+nz(1,4)));
  return{skill:'Using formulas',prompt:`${c.s} ${c.q}`,vis:card('Formula',c.f,'Solve the formula for the unknown first, then substitute.'),...m,explain:c.why};
}

return{
  '1.1':{name:'Solving Simple Equations',skills:'One-step equations with addition, subtraction, multiplication and division',color:'var(--s1)',gens:[s11_addsub,s11_muldiv,s11_frac,s11_prop],word:[s11_word]},
  '1.2':{name:'Solving Multi-Step Equations',skills:'Two-step equations, like terms, the distributive property',color:'var(--s2)',gens:[s12_twoStep,s12_combine,s12_dist],word:[s12_word]},
  '1.3':{name:'Variables on Both Sides',skills:'Collect x-terms, no solution, infinitely many solutions',color:'var(--s3)',gens:[s13_solve,s13_dist,s13_special],word:[s13_word]},
  '1.4':{name:'Absolute Value Equations',skills:'Two cases, isolating |…|, no solution, extraneous solutions',color:'var(--s4)',gens:[s14_basic,s14_isolate,s14_linear,s14_extr,s14_two],word:[s14_word]},
  '1.5':{name:'Rewriting Equations & Formulas',skills:'Solve for y, rewrite formulas, use formulas',color:'var(--s5)',gens:[s15_solveY,s15_formula],word:[s15_word]}
};
})();

/* ============ CHAPTER 2: Solving Linear Inequalities ============ */
const CH2=(()=>{
const L=(a,b,v='x')=>linE(a,1,b,v);
const OPH={'<':'&lt;','<=':'≤','>':'&gt;','>=':'≥'},FLIP={'<':'>','<=':'>=','>':'<','>=':'<='},TOG={'<':'<=','<=':'<','>':'>=','>=':'>'};
const WORD={'<':'less than','<=':'less than or equal to','>':'greater than','>=':'greater than or equal to'};
const iH=(l,o,r)=>`${l} ${OPH[o]} ${typeof r==='number'?sn(r):r}`;
const xo=(o,c,v='x')=>iH(V(v),o,c);
const strict=o=>o==='<'||o==='>';
const ray=(o,c)=>o[0]==='<'?{a:-Infinity,b:c,bo:o==='<'}:{a:c,b:Infinity,ao:o==='>'};
const card=(title,big,body)=>({type:'card',title,big,body});
const span=(...cs)=>{const a=Math.min(...cs),b=Math.max(...cs);const mid=Math.round((a+b)/2);const h=Math.max(6,Math.ceil((b-a)/2)+3);return[mid-h,mid+h]};
const NLv=(parts,cs,note,extra={})=>{const[lo,hi]=span(...cs);return{type:'nline',lo,hi,parts,note,anchor:cs[0],...extra}};
const nlC=(parts,cs)=>{const[lo,hi]=span(...cs);return nlineSVG({lo,hi,parts,small:true,anchor:cs[0]})};
const tst=(o,v,c)=>o==='<'?v<c:o==='<='?v<=c:o==='>'?v>c:v>=c;
const rayWords=(o,c)=>`${strict(o)?'an <b>open</b> circle':'a <b>closed</b> circle'} at ${sn(c)} (${strict(o)?`${sn(c)} is not included`:`${sn(c)} is included`}) and shade to the <b>${o[0]==='<'?'left':'right'}</b>`;
const flipNote='Dividing (or multiplying) both sides by a <b>negative</b> number reverses the inequality symbol.';
/* compound helpers */
const andH=(a,ao,b,bo,v='x')=>`${sn(a)} ${ao?'&lt;':'≤'} ${V(v)} ${bo?'&lt;':'≤'} ${sn(b)}`;
const orH=(a,ao,b,bo,v='x')=>`${V(v)} ${ao?'&lt;':'≤'} ${sn(a)} <b>or</b> ${V(v)} ${bo?'&gt;':'≥'} ${sn(b)}`;
const andP=(a,ao,b,bo)=>[{a,b,ao,bo}];
const orP=(a,ao,b,bo)=>[{a:-Infinity,b:a,bo:ao},{a:b,b:Infinity,ao:bo}];

/* ---------- 2.1 Writing and Graphing Inequalities ---------- */
const PHR=[['is at least','>='],['is at most','<='],['is more than','>'],['is less than','<'],['is no more than','<='],['is no less than','>='],['is greater than or equal to','>='],['is less than or equal to','<=']];
const EXPR=[
  [()=>'A number x',()=>V('x')],
  [()=>'Twice a number x',()=>`2${V('x')}`],
  [k=>`A number x plus ${k}`,k=>L(1,k)],
  [k=>`The difference of a number x and ${k}`,k=>L(1,-k)],
  [k=>`A number x divided by ${k}`,k=>frHTML(V('x'),k)],
  [k=>`The product of −${k} and a number x`,k=>`${MINUS}${k}${V('x')}`]
];
function s21_write(){
  const[ph,o]=pick(PHR),[es,eh]=pick(EXPR),k=R(2,9),c=nz(-12,20);
  const ex=eh(k);const m=mk(iH(ex,o,c),[iH(ex,TOG[o],c),iH(ex,FLIP[o],c),iH(ex,FLIP[TOG[o]],c)],()=>iH(ex,o,c+1));
  return{skill:'Writing inequalities',prompt:`Write the sentence as an inequality: “${es(k).replace(' x',` <i>x</i>`)} ${ph} ${sn(c)}.”`,
    vis:card('Key phrases','at least → ≥ &nbsp; at most → ≤','“No more than” means ≤ and “no less than” means ≥.'),
    ...m,explain:`“${ph}” means ${WORD[o]}, so use ${OPH[o]}: ${iH(ex,o,c)}.`};
}
function s21_graph(){
  const o=pick(['<','<=','>','>=']),c=nz(-8,8),v=pick(['x','x','y','n']);
  const parts=[ray(o,c),ray(TOG[o],c),ray(FLIP[o],c),ray(FLIP[TOG[o]],c)];
  const ch=parts.map(p=>nlC([p],[c]));const m=mk(ch[0],ch.slice(1),()=>ch[1]);
  return{skill:'Graphing inequalities',prompt:`Which graph represents ${xo(o,c,v)}?`,vis:card('Graph it',xo(o,c,v),'Open circle for &lt; or &gt;. Closed circle for ≤ or ≥.'),
    ...m,explain:`For ${xo(o,c,v)}, draw ${rayWords(o,c)}.`};
}
function s21_fromGraph(){
  const o=pick(['<','<=','>','>=']),c=nz(-8,8);
  const m=mk(xo(o,c),[xo(TOG[o],c),xo(FLIP[o],c),xo(FLIP[TOG[o]],c)],()=>xo(o,c+1));
  return{skill:'Reading inequality graphs',prompt:`Which inequality is represented by the graph?`,vis:NLv([ray(o,c)],[c],''),
    ...m,explain:`The circle at ${sn(c)} is ${strict(o)?'open, so '+sn(c)+' is not included (&lt; or &gt;)':'closed, so '+sn(c)+' is included (≤ or ≥)'}. The graph is shaded to the ${o[0]==='<'?'left, toward smaller numbers':'right, toward larger numbers'}. So the inequality is ${xo(o,c)}.`};
}
function s21_check(){
  let a,b,t,o;do{a=nz(-5,5);b=nz(-9,9);t=nz(-6,6);o=pick(['<','<=','>','>='])}while(Math.abs(a)===1&&Math.random()<.5);
  const c=a*t+b,so=a>0?o:FLIP[o];
  const good=[],badv=[];for(let v=t-5;v<=t+5;v++)(tst(so,v,t)?good:badv).push(v);
  const right=pick(good.filter(v=>v!==t||!strict(so)).slice(0,6).length?good:good);let wrong=shuffle(badv.slice());if(strict(so))wrong=[t,...wrong.filter(v=>v!==t)];
  const m=mk(`${V('x')} = ${sn(right)}`,wrong.slice(0,3).map(v=>`${V('x')} = ${sn(v)}`),()=>`${V('x')} = ${sn(wrong[3])}`);
  return{skill:'Checking solutions',prompt:`Which value of ${V('x')} is a solution of ${iH(L(a,b),o,c)}?`,vis:card('Check','substitute, then compare','A value is a solution if it makes the inequality true.'),
    rvis:NLv([ray(so,t)],[t],`The solutions are ${xo(so,t)}.`),
    ...m,explain:`Substitute ${V('x')} = ${sn(right)}: ${polySub([a,b],right)} = ${sn(a*right+b)}, and ${sn(a*right+b)} ${OPH[o]} ${sn(c)} is true. The other values make it false. (All solutions: ${xo(so,t)}.)`};
}
const W21=[
  {s:'You must be at least 48 inches tall to ride a roller coaster.',v:'h',o:'>=',c:()=>pick([42,44,46,48,52]),d:'height in inches'},
  {s:'The speed limit on a road is 55 miles per hour.',v:'s',o:'<=',c:()=>pick([25,35,45,55,65]),d:'legal speed in miles per hour',lim:true},
  {s:'Children under 12 eat for free at a restaurant.',v:'a',o:'<',c:()=>pick([6,10,12]),d:'age of a child who eats for free',age:true},
  {s:'A movie is rated for viewers 13 or older.',v:'a',o:'>=',c:()=>pick([13,17]),d:'age of an allowed viewer',age2:true},
  {s:'An elevator can carry at most 2500 pounds.',v:'w',o:'<=',c:()=>pick([2000,2500,3000]),d:'weight the elevator can carry',el:true},
  {s:'You need more than 70 points to pass a game level.',v:'p',o:'>',c:()=>pick([60,70,75,80]),d:'number of points that passes',pts:true}
];
function s21_word(){
  const c=pick(W21),k=c.c();const s=c.s.replace(/\d+/,String(k));
  const ask=pick(['ineq','graph']);let m;
  if(ask==='ineq')m=mk(xo(c.o,k,c.v),[xo(TOG[c.o],k,c.v),xo(FLIP[c.o],k,c.v),xo(FLIP[TOG[c.o]],k,c.v)],()=>xo(c.o,k+1,c.v));
  else{const ps=[c.o,TOG[c.o],FLIP[c.o],FLIP[TOG[c.o]]].map(o=>nlC([ray(o,k)],[k]));m=mk(ps[0],ps.slice(1),()=>ps[1])}
  return{skill:'Inequalities in context',prompt:`${s} Let ${V(c.v)} be the ${c.d}. Which ${ask==='ineq'?'inequality':'graph'} represents the situation?`,
    vis:card('Translate','words → symbol','“At least” is ≥, “at most” is ≤, “under” is &lt;, “more than” is &gt;.'),rvis:NLv([ray(c.o,k)],[k],xo(c.o,k,c.v)),
    ...m,explain:`The situation says ${V(c.v)} is ${WORD[c.o]} ${k}, so ${xo(c.o,k,c.v)}. On a number line: ${rayWords(c.o,k)}.`};
}

/* ---------- 2.2 Addition and Subtraction ---------- */
function s22_core(){
  const o=pick(['<','<=','>','>=']),a=nz(-12,12),b=nz(-12,15),swap=Math.random()<.3;
  const lhs=Math.random()<.7?L(1,a):`${sn(a)} + ${V('x')}`;
  const shown=swap?iH(sn(b),FLIP[o],lhs):iH(lhs,o,b);const sol=b-a;
  return{o,a,b,sol,shown,swap,lhs};
}
function s22_solve(){
  const t=s22_core();const m=mk(xo(t.o,t.sol),[xo(t.o,t.b+t.a),xo(FLIP[t.o],t.sol),xo(TOG[t.o],t.sol)],()=>xo(t.o,t.sol+nz(-3,3)));
  return{skill:'Solve with + or −',prompt:`Solve ${t.shown}.`,vis:card('Same as equations','undo + or − on both sides','Adding or subtracting never changes the direction of the symbol.'),
    rvis:NLv([ray(t.o,t.sol)],[t.sol],xo(t.o,t.sol)),
    ...m,explain:`${t.swap?`First read it with ${V('x')} on the left: ${iH(t.lhs,t.o,t.b)}. `:''}${t.a>0?'Subtract':'Add'} ${Math.abs(t.a)} ${t.a>0?'from':'to'} both sides: ${V('x')} ${OPH[t.o]} ${sn(t.b)} ${t.a>0?'−':'+'} ${Math.abs(t.a)}, so ${xo(t.o,t.sol)}. The symbol does not change.`};
}
function s22_graph(){
  const t=s22_core();const W=[t.sol,t.b+t.a];const ps=[t.o,TOG[t.o],FLIP[t.o]].map(o=>nlC([ray(o,t.sol)],W));ps.push(nlC([ray(t.o,t.b+t.a)],W));
  const m=mk(ps[0],ps.slice(1),()=>ps[1]);
  return{skill:'Solve and graph',prompt:`Solve ${t.shown}. Which graph shows the solution?`,vis:card('Two steps','solve, then graph',''),
    ...m,explain:`${t.a>0?'Subtract':'Add'} ${Math.abs(t.a)} ${t.a>0?'from':'to'} both sides to get ${xo(t.o,t.sol)}. Graph it with ${rayWords(t.o,t.sol)}.`};
}
const W22=[
  ()=>{const T=pick([40,50,60]),s=R(12,T-10);return{s:`You have $${T} to spend at the mall. You already spent $${s} on a book. Let ${V('x')} be the amount you can still spend.`,o:'<=',lhs:L(1,s),rhs:T,sol:T-s,a:s}},
  ()=>{const N=pick([500,750,1000]),p=R(150,N-100);return{s:`You need at least ${N} points to earn a prize. You have ${p} points. Let ${V('x')} be the number of points you still need.`,o:'>=',lhs:L(1,p),rhs:N,sol:N-p,a:p}},
  ()=>{const W=pick([40,50]),w=R(18,W-6);return{s:`A suitcase can weigh at most ${W} pounds. It weighs ${w} pounds now. Let ${V('x')} be the weight you can still add.`,o:'<=',lhs:L(1,w),rhs:W,sol:W-w,a:w}},
  ()=>{const P=pick([150,200,250]),r=R(40,P-30);return{s:`You want to read more than ${P} pages this week. You have read ${r} pages so far. Let ${V('x')} be the number of pages you still read.`,o:'>',lhs:L(1,r),rhs:P,sol:P-r,a:r}},
  ()=>{const T=pick([80,85,90]),t=R(55,T-5);return{s:`A greenhouse must stay below ${T}°F. It is ${t}°F now. Let ${V('x')} be how many degrees the temperature can still rise.`,o:'<',lhs:L(1,t),rhs:T,sol:T-t,a:t}}
];
function s22_word(){
  const c=pick(W22)();const m=mk(xo(c.o,c.sol),[xo(c.o,c.rhs+c.a),xo(FLIP[c.o],c.sol),xo(TOG[c.o],c.sol)],()=>xo(c.o,c.sol+5));
  return{skill:'Inequalities in context',prompt:`${c.s} Write and solve an inequality. Which is the solution?`,vis:card('Model',iH(`${c.a} + ${V('x')}`,c.o,c.rhs),'Then subtract to solve.'),
    rvis:NLv([ray(c.o,c.sol)],[c.sol],xo(c.o,c.sol)),...m,explain:`The inequality is ${iH(c.lhs,c.o,c.rhs)}. Subtract ${c.a} from both sides: ${xo(c.o,c.sol)}.`};
}

/* ---------- 2.3 Multiplication and Division ---------- */
function s23_core(){
  const form=pick(['ax','ax','xa','frac','neg']),o=pick(['<','<=','>','>=']);let shown,sol,so,how,a;
  if(form==='ax'){a=pick([2,3,4,5,6,-2,-3,-4,-5,-6]);sol=nz(-9,9);const b=a*sol;shown=iH(coefX(a,1,'x'),o,b);so=a<0?FLIP[o]:o;how=`Divide both sides by ${sn(a)}`}
  else if(form==='xa'){a=pick([2,3,4,5,-2,-3,-4]);const b=nz(-8,8);sol=a*b;shown=iH(`${a<0?MINUS:''}${frHTML(V('x'),Math.abs(a))}`,o,b);so=a<0?FLIP[o]:o;how=`Multiply both sides by ${sn(a)}`}
  else if(form==='frac'){const[p,q]=pick([[2,3],[3,4],[-2,3],[-3,4],[2,5],[-1,2]]);a=p/q;const k=nz(-5,5);sol=q*k;shown=iH(coefX(p,q,'x'),o,p*k);so=p<0?FLIP[o]:o;how=`Multiply both sides by ${fracH(q,p)}`}
  else{a=-1;sol=nz(-9,9);shown=iH(`${MINUS}${V('x')}`,o,-sol);so=FLIP[o];how='Multiply (or divide) both sides by −1'}
  return{o,so,sol,shown,how,neg:a<0};
}
function s23_solve(){
  const t=s23_core();const m=mk(xo(t.so,t.sol),[xo(FLIP[t.so],t.sol),xo(TOG[t.so],t.sol),xo(t.so,-t.sol)],()=>xo(t.so,t.sol+nz(1,4)));
  return{skill:'Solve with × or ÷',prompt:`Solve ${t.shown}.`,vis:card('Watch the sign','× or ÷ by a negative → flip the symbol','Multiplying or dividing by a positive keeps the symbol the same.'),
    rvis:NLv([ray(t.so,t.sol)],[t.sol],xo(t.so,t.sol)),
    ...m,explain:`${t.how}${t.neg?`. Because it is <b>negative</b>, reverse the symbol: ${OPH[t.o]} becomes ${OPH[t.so]}`:'. The number is positive, so the symbol stays the same'}. The solution is ${xo(t.so,t.sol)}.`};
}
function s23_graph(){
  const t=s23_core();const ps=[t.so,FLIP[t.so],TOG[t.so]].map(o=>nlC([ray(o,t.sol)],[t.sol]));ps.push(nlC([ray(FLIP[TOG[t.so]],t.sol)],[t.sol]));
  const m=mk(ps[0],ps.slice(1),()=>ps[1]);
  return{skill:'Solve and graph',prompt:`Solve ${t.shown}. Which graph shows the solution?`,vis:card('Watch the sign','negative → flip',''),
    ...m,explain:`${t.how}${t.neg?' and reverse the symbol, since you used a negative number':''}: ${xo(t.so,t.sol)}. Graph it with ${rayWords(t.so,t.sol)}.`};
}
const W23=[
  ()=>{const a=pick([9,10,12,15]),h=R(4,12),b=a*h;return{s:`You earn $${a} per hour babysitting. How many hours ${V('h')} must you work to earn at least $${b}?`,v:'h',sh:iH(`${a}${V('h')}`,'>=',b),o:'>=',sol:h,how:`Divide both sides by ${a}`,neg:false}},
  ()=>{const a=pick([15,20,25]),n=R(8,30),b=a*n;return{s:`Each box of books weighs ${a} pounds. A cart can hold at most ${b} pounds. How many boxes ${V('n')} can the cart hold?`,v:'n',sh:iH(`${a}${V('n')}`,'<=',b),o:'<=',sol:n,how:`Divide both sides by ${a}`,neg:false}},
  ()=>{const a=pick([2,3,4,5]),t=R(5,20),b=a*t;return{s:`A diver descends at ${a} feet per second, so her elevation after ${V('t')} seconds is −${a}${V('t')} feet. For how many seconds ${V('t')} is she deeper than −${b} feet?`,v:'t',sh:iH(`${MINUS}${a}${V('t')}`,'<',-b),o:'>',sol:t,how:`Divide both sides by −${a} and reverse the symbol`,neg:true}},
  ()=>{const a=pick([6,8,12]),n=R(3,9),b=a*n;return{s:`Movie tickets cost $${a} each. You can spend no more than $${b}. How many tickets ${V('n')} can you buy?`,v:'n',sh:iH(`${a}${V('n')}`,'<=',b),o:'<=',sol:n,how:`Divide both sides by ${a}`,neg:false}},
  ()=>{const a=pick([2,3,4]),h=R(3,8),b=a*h;return{s:`The temperature is 0°F and falls ${a}°F each hour, so after ${V('h')} hours it is −${a}${V('h')} °F. When is the temperature below −${b}°F?`,v:'h',sh:iH(`${MINUS}${a}${V('h')}`,'<',-b),o:'>',sol:h,how:`Divide both sides by −${a} and reverse the symbol`,neg:true}}
];
function s23_word(){
  const c=pick(W23)();const m=mk(xo(c.o,c.sol,c.v),[xo(FLIP[c.o],c.sol,c.v),xo(TOG[c.o],c.sol,c.v),xo(c.o,c.sol*2,c.v)],()=>xo(c.o,c.sol+1,c.v));
  return{skill:'Inequalities in context',prompt:c.s,vis:card('Model',c.sh,c.neg?'Dividing by a negative flips the symbol.':'Divide to solve.'),rvis:NLv([ray(c.o,c.sol)],[c.sol],xo(c.o,c.sol,c.v)),
    ...m,explain:`Write ${c.sh}. ${c.how}: ${xo(c.o,c.sol,c.v)}.`};
}

/* ---------- 2.4 Multi-Step Inequalities ---------- */
function s24_solve(){
  const form=pick(['two','dist','both']),o=pick(['<','<=','>','>=']);let shown,so,sol,steps;
  if(form==='two'){const a=pick([2,3,4,5,-2,-3,-4,-5]),b=nz(-12,12);sol=nz(-8,8);const c=a*sol+b;shown=iH(L(a,b),o,c);so=a<0?FLIP[o]:o;
    steps=`${b>0?'Subtract':'Add'} ${Math.abs(b)}: ${iH(coefX(a,1,'x'),o,c-b)}. Divide by ${sn(a)}${a<0?' and reverse the symbol':''}: ${xo(so,sol)}.`}
  else if(form==='dist'){const a=pick([2,3,4,-2,-3]),b=nz(-6,6);sol=nz(-8,8);const c=a*(sol+b);shown=iH(`${sn(a)}(${L(1,b)})`,o,c);so=a<0?FLIP[o]:o;
    steps=`Distribute: ${iH(L(a,a*b),o,c)}. ${a*b>0?'Subtract':'Add'} ${Math.abs(a*b)}: ${iH(coefX(a,1,'x'),o,c-a*b)}. Divide by ${sn(a)}${a<0?' and reverse the symbol':''}: ${xo(so,sol)}.`}
  else{let a,c;do{a=nz(-6,8);c=nz(-6,8)}while(a===c);const b=nz(-10,10);sol=nz(-8,8);const d=(a-c)*sol+b;shown=iH(L(a,b),o,L(c,d));so=a-c<0?FLIP[o]:o;
    steps=`${c>0?'Subtract':'Add'} ${coefX(Math.abs(c),1,'x')} ${c>0?'from':'to'} both sides: ${iH(L(a-c,b),o,d)}. ${b>0?'Subtract':'Add'} ${Math.abs(b)}: ${iH(coefX(a-c,1,'x'),o,d-b)}. Divide by ${sn(a-c)}${a-c<0?' and reverse the symbol':''}: ${xo(so,sol)}.`}
  const m=mk(xo(so,sol),[xo(FLIP[so],sol),xo(so,-sol),xo(TOG[so],sol)],()=>xo(so,sol+nz(1,3)));
  return{skill:'Multi-step inequalities',prompt:`Solve ${shown}.`,vis:card('Same steps as equations','…but flip for negatives',flipNote),rvis:NLv([ray(so,sol)],[sol],xo(so,sol)),...m,explain:steps};
}
function s24_special(){
  const o=pick(['<','<=','>','>=']),a=pick([2,3,4,-2,-3]),b=nz(-6,6),dl=nz(-6,6),e=a*b+dl,c=nz(-3,3);
  const lhs=`${sn(a)}(${L(1,b)})`,rhs=L(a,e);const truth=tst(o,a*b,e);
  const right=truth?'All real numbers':'No solution';
  const m=mk(right,['All real numbers','No solution',xo(o,0),xo(FLIP[o],0)],()=>xo(o,1));
  return{skill:'All real numbers or no solution',prompt:`Solve ${iH(lhs,o,rhs)}.`,vis:card('Watch for','x-terms that cancel','If x disappears, decide whether the statement left over is always true or never true.'),
    ...m,explain:`Distribute: ${iH(L(a,a*b),o,rhs)}. Subtract ${coefX(a,1,'x')} from both sides: ${iH(sn(a*b),o,e)}. This is ${truth?'<b>always true</b>, so every real number is a solution':'<b>never true</b>, so there is no solution'}.`};
}
const W24=[
  ()=>{const F=pick([5,8,10]),r=pick([2,3,4]),n=R(4,10),T=F+r*n;return{s:`A carnival charges $${F} to enter and $${r} per ride. You have $${T}. Let ${V('x')} be the number of rides.`,sh:iH(`${F} + ${r}${V('x')}`,'<=',T),o:'<=',sol:n,why:`${F} + ${r}${V('x')} ≤ ${T}. Subtract ${F}: ${r}${V('x')} ≤ ${T-F}. Divide by ${r}: ${V('x')} ≤ ${n}. You can go on at most ${n} rides.`}},
  ()=>{let a,b,c,d,t;do{b=pick([8,10,12,15]);d=pick([3,4,5,6]);t=R(3,10);a=5*R(2,10);c=a+(b-d)*t}while(b<=d||c>250);return{s:`You have $${a} and save $${b} each week. Your friend has $${c} and saves $${d} each week. Let ${V('x')} be the number of weeks. When will you have more money than your friend?`,sh:iH(`${a} + ${b}${V('x')}`,'>',`${c} + ${d}${V('x')}`),o:'>',sol:t,why:`${a} + ${b}${V('x')} &gt; ${c} + ${d}${V('x')}. Subtract ${d}${V('x')}: ${a} + ${b-d}${V('x')} &gt; ${c}. Subtract ${a}: ${b-d}${V('x')} &gt; ${c-a}. Divide by ${b-d}: ${V('x')} &gt; ${t}.`}},
  ()=>{const p=pick([10,15,20]),q=pick([4,5,6]),n=R(3,8),r=p+q*n;return{s:`Phone plan A costs $${p} per month plus $${q} per gigabyte of data. Plan B costs $${r} per month for unlimited data. Let ${V('x')} be the gigabytes used in a month. When is plan A cheaper?`,sh:iH(`${p} + ${q}${V('x')}`,'<',r),o:'<',sol:n,why:`${p} + ${q}${V('x')} &lt; ${r}. Subtract ${p}: ${q}${V('x')} &lt; ${r-p}. Divide by ${q}: ${V('x')} &lt; ${n}.`}},
  ()=>{let a,b,mm,x;do{a=R(70,95);b=R(70,95);mm=pick([80,85,90]);x=3*mm-a-b}while(x<55||x>100);return{s:`Your first two quiz scores are ${a} and ${b}. Let ${V('x')} be your third score. What scores give you an average of at least ${mm}?`,sh:iH(frHTML(`${a} + ${b} + ${V('x')}`,3),'>=',mm),o:'>=',sol:x,why:`${frHTML(`${a} + ${b} + ${V('x')}`,3)} ≥ ${mm}. Multiply by 3: ${a+b} + ${V('x')} ≥ ${3*mm}. Subtract ${a+b}: ${V('x')} ≥ ${x}.`}}
];
function s24_word(){
  const c=pick(W24)();const m=mk(xo(c.o,c.sol),[xo(FLIP[c.o],c.sol),xo(TOG[c.o],c.sol),xo(c.o,c.sol+pick([2,3,-2]))],()=>xo(c.o,c.sol+1));
  return{skill:'Multi-step in context',prompt:c.s,vis:card('Model',c.sh,'Solve it like a multi-step equation.'),rvis:NLv([ray(c.o,c.sol)],[c.sol],xo(c.o,c.sol)),...m,explain:c.why};
}

/* ---------- 2.5 Compound Inequalities ---------- */
function cmpPick(){let a,b;do{a=nz(-7,5);b=R(a+2,a+9)}while(b>9);return{a,b,ao:Math.random()<.5,bo:Math.random()<.5}}
function s25_fromGraph(){
  const{a,b,ao,bo}=cmpPick(),kind=pick(['and','or']);const H=kind==='and'?andH:orH,P=kind==='and'?andP:orP,O=kind==='and'?orH:andH;
  const m=mk(H(a,ao,b,bo),[H(a,!ao,b,!bo),O(a,ao,b,bo),H(a,ao,b,!bo)!==H(a,ao,b,bo)?H(a,ao,b,!bo):H(a,!ao,b,bo)],()=>H(a,ao,b+1,bo));
  return{skill:'Reading compound graphs',prompt:`Which compound inequality is represented by the graph?`,vis:NLv(P(a,ao,b,bo),[a,b],''),
    ...m,explain:kind==='and'?`The graph is one piece <b>between</b> ${sn(a)} and ${sn(b)}, so it is an “and” inequality written as ${andH(a,ao,b,bo)}. The circle at ${sn(a)} is ${ao?'open (&lt;)':'closed (≤)'} and at ${sn(b)} is ${bo?'open (&lt;)':'closed (≤)'}.`:`The graph has two pieces going <b>away</b> from each other, so it is an “or” inequality: ${orH(a,ao,b,bo)}. Open circles use &lt; or &gt;; closed circles use ≤ or ≥.`};
}
function s25_solveAnd(){
  const mm=pick([2,3,4,-2,-3,1]),k=nz(-8,8),{a:t1,b:t2,ao,bo}=cmpPick();
  let lo,hi,lop,hop;if(mm>0){lo=mm*t1+k;hi=mm*t2+k;lop=ao;hop=bo}else{lo=mm*t2+k;hi=mm*t1+k;lop=bo;hop=ao}
  const shown=`${sn(lo)} ${lop?'&lt;':'≤'} ${L(mm,k)} ${hop?'&lt;':'≤'} ${sn(hi)}`;
  const right=andH(t1,ao,t2,bo);
  const m=mk(right,[andH(t1,!ao,t2,!bo),orH(t1,ao,t2,bo),mm<0?andH(t1,bo,t2,ao)!==right?andH(t1,bo,t2,ao):andH(-t2,ao,-t1,bo):andH(lo-k,lop,hi-k,hop)],()=>andH(t1-1,ao,t2,bo));
  return{skill:'Solving “and” inequalities',prompt:`Solve ${shown}.`,vis:card('Do it to all three parts','left · middle · right','Isolate x in the middle. Flip both symbols if you divide by a negative.'),rvis:NLv(andP(t1,ao,t2,bo),[t1,t2],right),
    ...m,explain:`${k>0?'Subtract':'Add'} ${Math.abs(k)} ${k>0?'from':'to'} all three parts: ${sn(lo-k)} ${lop?'&lt;':'≤'} ${coefX(mm,1,'x')} ${hop?'&lt;':'≤'} ${sn(hi-k)}. Divide all three parts by ${sn(mm)}${mm<0?' and reverse both symbols':''}. The result is ${right}.`};
}
function s25_solveOr(){
  const mm=pick([2,3,-2,-3,1]),k=nz(-8,8),{a:t1,b:t2,ao,bo}=cmpPick();
  let p1,p2;if(mm>0){p1=iH(L(mm,k),ao?'<':'<=',mm*t1+k);p2=iH(L(mm,k),bo?'>':'>=',mm*t2+k)}else{p1=iH(L(mm,k),ao?'>':'>=',mm*t1+k);p2=iH(L(mm,k),bo?'<':'<=',mm*t2+k)}
  const right=orH(t1,ao,t2,bo);
  const m=mk(right,[andH(t1,ao,t2,bo),orH(t1,!ao,t2,!bo),orH(-t2,bo,-t1,ao)!==right?orH(-t2,bo,-t1,ao):orH(t1-1,ao,t2+1,bo)],()=>orH(t1,ao,t2+1,bo));
  return{skill:'Solving “or” inequalities',prompt:`Solve ${p1} <b>or</b> ${p2}.`,vis:card('Solve each part','… or …','Solve the two inequalities separately. Keep the word “or”.'),rvis:NLv(orP(t1,ao,t2,bo),[t1,t2],right),
    ...m,explain:`Solve each part: ${p1} gives ${xo(ao?'<':'<=',t1)}${mm<0?' (the symbol flips because you divide by '+sn(mm)+')':''}, and ${p2} gives ${xo(bo?'>':'>=',t2)}. So ${right}.`};
}
function s25_graph(){
  const{a,b,ao,bo}=cmpPick(),kind=pick(['and','or']);const H=kind==='and'?andH:orH,P=kind==='and'?andP:orP,Q=kind==='and'?orP:andP;
  const ps=[P(a,ao,b,bo),P(a,!ao,b,!bo),Q(a,ao,b,bo),Q(a,!ao,b,!bo)].map(p=>nlC(p,[a,b]));const m=mk(ps[0],ps.slice(1),()=>ps[1]);
  return{skill:'Graphing compound inequalities',prompt:`Which graph represents ${H(a,ao,b,bo)}?`,vis:card('“and” vs. “or”','and → between &nbsp; or → outside',''),
    ...m,explain:kind==='and'?`“And” means both must be true, so ${V('x')} is <b>between</b> ${sn(a)} and ${sn(b)}: one segment, with ${ao?'an open':'a closed'} circle at ${sn(a)} and ${bo?'an open':'a closed'} circle at ${sn(b)}.`:`“Or” means either part can be true, so the graph is two rays pointing <b>away</b> from each other: left from ${sn(a)} (${ao?'open':'closed'}) and right from ${sn(b)} (${bo?'open':'closed'}).`};
}
const W25=[
  ()=>{const a=pick([60,62,65]),b=a+pick([12,15,20]);return{s:`The temperature in a greenhouse must stay between ${a}°F and ${b}°F, inclusive. Let ${V('t')} be the temperature.`,v:'t',kind:'and',a,b,ao:false,bo:false}},
  ()=>{const a=pick([42,44,48]),b=pick([72,76,78]);return{s:`A ride requires riders to be at least ${a} inches tall and no more than ${b} inches tall. Let ${V('h')} be a rider’s height.`,v:'h',kind:'and',a,b,ao:false,bo:false}},
  ()=>{const a=pick([12,13]),b=pick([64,65]);return{s:`A museum gives a discount to visitors younger than ${a} or older than ${b}. Let ${V('a')} be a visitor’s age.`,v:'a',kind:'or',a,b,ao:true,bo:true}},
  ()=>{const p=pick([4,5,6]),B=pick([10,12,15]),t1=R(2,4),t2=t1+R(2,4);return{s:`A gift basket costs $${B} plus $${p} for each item in it. You want to spend at least $${B+p*t1} and at most $${B+p*t2}. Let ${V('x')} be the number of items.`,v:'x',kind:'and',a:t1,b:t2,ao:false,bo:false,model:`${B+p*t1} ≤ ${B} + ${p}${V('x')} ≤ ${B+p*t2}`,p,B}}
];
function s25_word(){
  const c=pick(W25)();const H=c.kind==='and'?andH:orH,O=c.kind==='and'?orH:andH;const right=H(c.a,c.ao,c.b,c.bo,c.v);
  const m=mk(right,[O(c.a,c.ao,c.b,c.bo,c.v),H(c.a,!c.ao,c.b,!c.bo,c.v),H(c.a-1,c.ao,c.b+1,c.bo,c.v)],()=>H(c.a,c.ao,c.b+2,c.bo,c.v));
  return{skill:'Compound inequalities in context',prompt:`${c.s} Which compound inequality describes the situation?`,vis:card('Ask yourself','between → “and” &nbsp; outside → “or”','“Inclusive” means the endpoints count.'),
    rvis:NLv(c.kind==='and'?andP(c.a,c.ao,c.b,c.bo):orP(c.a,c.ao,c.b,c.bo),[c.a,c.b],right),
    ...m,explain:c.model?`${c.model}. Subtract ${c.B} from all three parts and divide by ${c.p}: ${right}.`:c.kind==='and'?`${V(c.v)} must be between ${c.a} and ${c.b}, with both endpoints allowed: ${right}.`:`${V(c.v)} is either below ${c.a} or above ${c.b}, so use “or”: ${right}.`};
}

/* ---------- 2.6 Absolute Value Inequalities ---------- */
function absCore(){
  let a,t1,t2;do{a=pick([1,1,2,3]);t1=nz(-8,4);t2=R(t1+2,t1+10)}while(t2>10||(a*(t2-t1))%2||(a*(t1+t2))%2);
  const c=a*(t2-t1)/2,b=-a*(t1+t2)/2;return{a,b,c,t1,t2,e:`|${L(a,b)}|`};
}
function s26_solve(){
  const k=absCore(),o=pick(['<','<=','>','>=']),less=o[0]==='<',s=strict(o);
  const right=less?andH(k.t1,s,k.t2,s):orH(k.t1,s,k.t2,s);const other=less?orH(k.t1,s,k.t2,s):andH(k.t1,s,k.t2,s);
  const sh=[(-k.c+k.b)/k.a,(k.c+k.b)/k.a].sort((p,q)=>p-q);
  const bad3=isInt(sh[0])&&isInt(sh[1])&&sh[0]!==k.t1?(less?andH(sh[0],s,sh[1],s):orH(sh[0],s,sh[1],s)):(less?andH(k.t1,!s,k.t2,!s):orH(k.t1,!s,k.t2,!s));
  const m=mk(right,[other,bad3,less?andH(k.t1,!s,k.t2,!s):orH(k.t1,!s,k.t2,!s)],()=>less?andH(k.t1-1,s,k.t2+1,s):orH(k.t1-1,s,k.t2+1,s));
  return{skill:less?'|…| less than (“and”)':'|…| greater than (“or”)',prompt:`Solve ${iH(k.e,o,k.c)}.`,
    vis:card('Rewrite without |…|',`|${V('u')}| &lt; ${V('c')} → −${V('c')} &lt; ${V('u')} &lt; ${V('c')}<br>|${V('u')}| &gt; ${V('c')} → ${V('u')} &lt; −${V('c')} or ${V('u')} &gt; ${V('c')}`,'Less than → “and” (between). Greater than → “or” (outside).'),
    rvis:NLv(less?andP(k.t1,s,k.t2,s):orP(k.t1,s,k.t2,s),[k.t1,k.t2],right),
    ...m,explain:less?`Rewrite as a compound “and” inequality: −${k.c} ${OPH[o]} ${L(k.a,k.b)} ${OPH[o]} ${k.c}. ${k.b?`${k.b>0?'Subtract':'Add'} ${Math.abs(k.b)} in all three parts${k.a>1?` and divide by ${k.a}`:''}`:k.a>1?`Divide all three parts by ${k.a}`:'This is already solved for x'}: ${right}.`
      :`Rewrite as a compound “or” inequality: ${iH(L(k.a,k.b),FLIP[o],-k.c)} or ${iH(L(k.a,k.b),o,k.c)}. Solve each part: ${right}.`};
}
function s26_isolate(){
  const k=absCore(),o=pick(['<','<=','>','>=']);const A=pick([2,3,-2,-3]),K=nz(-9,9);const C=A*k.c+K;const io=A<0?FLIP[o]:o;
  const less=io[0]==='<',s=strict(io);const right=less?andH(k.t1,s,k.t2,s):orH(k.t1,s,k.t2,s);
  const wrong=less?orH(k.t1,s,k.t2,s):andH(k.t1,s,k.t2,s);
  const m=mk(right,[wrong,less?andH(k.t1,!s,k.t2,!s):orH(k.t1,!s,k.t2,!s),less?andH(k.t1-1,s,k.t2+1,s):orH(k.t1-1,s,k.t2+1,s)],()=>less?andH(k.t1+1,s,k.t2,s):orH(k.t1,s,k.t2+1,s));
  return{skill:'Isolate, then solve',prompt:`Solve ${iH(`${sn(A)}${k.e} ${K>0?'+':'−'} ${Math.abs(K)}`,o,C)}.`,vis:card('First','isolate |…|',A<0?'You will divide by a negative, so the symbol flips.':'Undo + or −, then × or ÷.'),
    rvis:NLv(less?andP(k.t1,s,k.t2,s):orP(k.t1,s,k.t2,s),[k.t1,k.t2],right),
    ...m,explain:`${K>0?'Subtract':'Add'} ${Math.abs(K)}: ${iH(`${sn(A)}${k.e}`,o,C-K)}. Divide by ${sn(A)}${A<0?' and <b>reverse</b> the symbol':''}: ${iH(k.e,io,k.c)}. ${less?'“Less than” gives an “and” inequality':'“Greater than” gives an “or” inequality'}: ${right}.`};
}
function s26_special(){
  const b=nz(-8,8),kind=pick(['none','all','pt']);let o,c,right,ex;
  if(kind==='none'){o=pick(['<','<=']);c=-R(1,6);right='No solution';ex=`An absolute value is never negative, so it can never be ${o==='<'?'less than':'less than or equal to'} ${sn(c)}. <b>No solution.</b>`}
  else if(kind==='all'){o=pick(['>','>=']);c=-R(1,6);right='All real numbers';ex=`An absolute value is always 0 or more, so it is always ${WORD[o]} ${sn(c)}. <b>All real numbers</b> are solutions.`}
  else{o='<=';c=0;right=`${V('x')} = ${sn(-b)}`;ex=`An absolute value can't be negative, so |${L(1,b)}| ≤ 0 only when it equals 0. That happens when ${V('x')} = ${sn(-b)}.`}
  const m=mk(right,['No solution','All real numbers',`${V('x')} = ${sn(-b)}`,andH(-b-Math.abs(c||2),false,-b+Math.abs(c||2),false)],()=>`${V('x')} = ${sn(b)}`);
  return{skill:'Special cases',prompt:`Solve ${iH(`|${L(1,b)}|`,o,c)}.`,vis:card('Remember','|anything| ≥ 0','Compare to a negative number or 0 before splitting into two cases.'),...m,explain:ex};
}
function s26_graph(){
  const k=absCore(),o=pick(['<','<=','>','>=']),less=o[0]==='<',s=strict(o);
  const P=less?andP:orP,Q=less?orP:andP;const ps=[P(k.t1,s,k.t2,s),P(k.t1,!s,k.t2,!s),Q(k.t1,s,k.t2,s),Q(k.t1,!s,k.t2,!s)].map(p=>nlC(p,[k.t1,k.t2]));
  const m=mk(ps[0],ps.slice(1),()=>ps[1]);
  return{skill:'Graphing |…| inequalities',prompt:`Which graph shows the solution of ${iH(k.e,o,k.c)}?`,vis:card('Think distance',less?'less than → between':'greater than → outside',''),
    ...m,explain:`${less?'Rewrite as':'Rewrite as'} ${less?`−${k.c} ${OPH[o]} ${L(k.a,k.b)} ${OPH[o]} ${k.c}`:`${iH(L(k.a,k.b),FLIP[o],-k.c)} or ${iH(L(k.a,k.b),o,k.c)}`}, which gives ${less?andH(k.t1,s,k.t2,s):orH(k.t1,s,k.t2,s)}. ${s?'Use open circles because the symbol is strict.':'Use closed circles because the endpoints are included.'}`};
}
const W26=[
  {s:(t,d)=>`A bag of chips should weigh ${t} grams. A bag passes inspection if its weight is within ${d} grams of ${t} grams.`,t:()=>pick([150,200,280]),d:()=>R(3,8),v:'w',in:true,u:'g'},
  {s:(t,d)=>`In a guessing game, you win if your guess is within ${d} of the actual number of marbles in a jar, which is ${t}.`,t:()=>R(120,300),d:()=>pick([5,10,15]),v:'g',in:true,u:''},
  {s:(t,d)=>`A thermostat is set to ${t}°F. The heater turns on when the temperature differs from ${t}°F by more than ${d}°F.`,t:()=>pick([68,70,72]),d:()=>R(2,4),v:'t',in:false,u:'°F'},
  {s:(t,d)=>`A quality check rejects bolts whose length differs from ${t} mm by more than ${d} mm.`,t:()=>pick([40,50,60]),d:()=>R(1,3),v:'ℓ',in:false,u:'mm'}
];
function s26_word(){
  const c=pick(W26),t=c.t(),d=c.d();const v=c.v;
  const eq=c.in?`|${V(v)} − ${t}| ≤ ${d}`:`|${V(v)} − ${t}| &gt; ${d}`;
  const right=c.in?`${eq}; &nbsp;${andH(t-d,false,t+d,false,v)}`:`${eq}; &nbsp;${orH(t-d,true,t+d,true,v)}`;
  const opt=(e,s)=>`${e}; &nbsp;${s}`;
  const m=mk(right,[c.in?opt(eq,orH(t-d,false,t+d,false,v)):opt(eq,andH(t-d,true,t+d,true,v)),opt(c.in?`|${V(v)} + ${t}| ≤ ${d}`:`|${V(v)} + ${t}| &gt; ${d}`,c.in?andH(-t-d,false,-t+d,false,v):orH(-t-d,true,-t+d,true,v)),opt(eq,c.in?andH(t-2*d,false,t+2*d,false,v):orH(t-2*d,true,t+2*d,true,v))],()=>opt(eq,andH(t,false,t+d,false,v)));
  return{skill:'Absolute value inequalities in context',prompt:`${c.s(t,d)} Which inequality and solution describe ${c.in?'the values that pass':'when the heater turns on / the value is rejected'}?`.replace('when the heater turns on / the value is rejected',v==='t'?'when the heater turns on':'the lengths that are rejected'),
    vis:card('Distance from the target',c.in?'within → ≤ (between)':'more than → &gt; (outside)',''),
    rvis:NLv(c.in?andP(t-d,false,t+d,false):orP(t-d,true,t+d,true),[t-d,t+d],''),
    ...m,explain:`The distance between ${V(v)} and ${t} is |${V(v)} − ${t}|. ${c.in?`“Within ${d}” means that distance is at most ${d}: ${eq}, so ${andH(t-d,false,t+d,false,v)}.`:`“More than ${d}” means ${eq}, so ${orH(t-d,true,t+d,true,v)}.`}`};
}

return{
  '2.1':{name:'Writing & Graphing Inequalities',skills:'Translate words, graph on a number line, check solutions',color:'var(--s1)',gens:[s21_write,s21_graph,s21_fromGraph,s21_check],word:[s21_word]},
  '2.2':{name:'Solving with Addition or Subtraction',skills:'Solve and graph one-step inequalities',color:'var(--s2)',gens:[s22_solve,s22_graph],word:[s22_word]},
  '2.3':{name:'Solving with Multiplication or Division',skills:'Reverse the symbol for negatives; solve and graph',color:'var(--s3)',gens:[s23_solve,s23_graph],word:[s23_word]},
  '2.4':{name:'Solving Multi-Step Inequalities',skills:'Distribute, variables on both sides, all real numbers or no solution',color:'var(--s4)',gens:[s24_solve,s24_special],word:[s24_word]},
  '2.5':{name:'Solving Compound Inequalities',skills:'“And” and “or”, solve and graph',color:'var(--s5)',gens:[s25_fromGraph,s25_solveAnd,s25_solveOr,s25_graph],word:[s25_word]},
  '2.6':{name:'Absolute Value Inequalities',skills:'Less than → “and”, greater than → “or”, special cases',color:'var(--s6)',gens:[s26_solve,s26_isolate,s26_special,s26_graph],word:[s26_word]}
};
})();

/* ============ CHAPTER 3 ============ */
const CH3=(()=>{
/* ============ CHARACTERISTICS ============ */
function c_domainRange(){
  let xs,ys,g=0;
  const bad=()=>{if(xs.length<3||xs.at(-1)<1)return true;const lo=Math.min(...ys),hi=Math.max(...ys),inner=ys.slice(1,-1);
    return hi-lo<3||!(inner.includes(lo)||inner.includes(hi))||ys.some((y,i)=>i&&y===ys[i-1])};
  do{xs=[R(-6,-3)];while(xs.length<5){const nx=xs.at(-1)+R(1,3);if(nx>6)break;xs.push(nx)}ys=xs.map(()=>R(-5,5));g++}while(g<300&&bad());
  const a=xs[0],b=xs.at(-1),lo=Math.min(...ys),hi=Math.max(...ys);
  const items=[];for(let i=1;i<xs.length;i++)items.push(Gseg(xs[i-1],ys[i-1],xs[i],ys[i]));
  items.push(Gpt(a,ys[0],null,'dot'),Gpt(b,ys.at(-1),null,'dot'));
  const ask=pick(['domain','range']);let m,reveal,explain;
  if(ask==='domain'){
    m=mk(ineq(a,b,'x'),[ineq(lo,hi,'x'),ineq(lo,hi,'y'),ineq(a,b,'x',true)],()=>ineq(a+nz(-2,2),b,'x'));
    reveal=[Gseg(a,0,b,0,'band'),Gseg(a,ys[0],a,0,'guide'),Gseg(b,ys.at(-1),b,0,'guide')];
    explain=`The domain is every <b>x-value</b> the graph uses. Reading left to right, the graph starts at ${V('x')} = ${sn(a)} and stops at ${V('x')} = ${sn(b)}. Both endpoints are filled in, so they are included: ${ineq(a,b,'x')}.`;
  }else{
    const e1=Math.min(ys[0],ys.at(-1)),e2=Math.max(ys[0],ys.at(-1));
    m=mk(ineq(lo,hi,'y'),[e1!==e2?ineq(e1,e2,'y'):null,ineq(a,b,'y'),ineq(lo,hi,'x'),ineq(lo,hi,'y',true)],()=>ineq(lo,hi+nz(-2,2),'y'));
    const iLo=ys.indexOf(lo),iHi=ys.indexOf(hi);
    reveal=[Gseg(0,lo,0,hi,'band'),Gseg(xs[iLo],lo,0,lo,'guide'),Gseg(xs[iHi],hi,0,hi,'guide')];
    explain=`The range is every <b>y-value</b> the graph reaches. The lowest point is at ${V('y')} = ${sn(lo)} and the highest is at ${V('y')} = ${sn(hi)}. Look at the whole graph, not just the endpoints: ${ineq(lo,hi,'y')}.`;
  }
  return{skill:'Domain & range',prompt:`What is the <b>${ask}</b> of the function graphed here?`,vis:{type:'graph',win:[-7,7,-7,7],items,reveal},...m,explain};
}
function c_intercepts(){
  let r1,r2,a,yint;
  do{r1=R(-5,4);r2=R(r1+1,Math.min(6,r1+6));a=pick([1,-1]);yint=a*r1*r2}while(Math.abs(yint)>9);
  const f=x=>a*(x-r1)*(x-r2);const h=(r1+r2)/2,vy=f(h);
  const items=[Gfn(f)];const ask=pick(['x','y']);let m,reveal,explain,prompt;
  const two=(p,q)=>`${p} and ${q}`;
  if(ask==='x'){
    prompt=`Where does this function cross the <b>x-axis</b>? (Its x-intercepts.)`;
    const s1=Math.min(-r1,-r2),s2=Math.max(-r1,-r2);
    m=mk(two(ptH(r1,0),ptH(r2,0)),[two(ptH(0,r1),ptH(0,r2)),two(ptH(s1,0),ptH(s2,0)),ptH(0,yint)],()=>two(ptH(r1+nz(-2,2),0),ptH(r2,0)));
    reveal=[Gpt(r1,0,ptH(r1,0),'pdot',{anchor:'end',dx:-6,dy:a>0?-10:20}),Gpt(r2,0,ptH(r2,0),'pdot',{anchor:'start',dx:6,dy:a>0?-10:20})];
    explain=`An x-intercept is where the graph crosses the x-axis, so ${V('y')} = 0 there. This parabola crosses at ${V('x')} = ${sn(r1)} and ${V('x')} = ${sn(r2)}, giving the points ${ptH(r1,0)} and ${ptH(r2,0)}.`;
  }else{
    prompt=`What is the <b>y-intercept</b> of this function?`;
    m=mk(ptH(0,yint),[ptH(yint,0),isInt(vy)&&vy!==yint?ptH(0,vy):null,ptH(r1,0),ptH(0,-yint)],()=>ptH(0,yint+nz(-3,3)));
    reveal=[Gpt(0,yint,ptH(0,yint))];
    explain=`The y-intercept is where the graph crosses the y-axis, where ${V('x')} = 0. Here it crosses at ${V('y')} = ${sn(yint)}, so the point is ${ptH(0,yint)}. Don't mix it up with the x-intercepts or the vertex.`;
  }
  return{skill:'Intercepts',prompt,vis:{type:'graph',win:[-7,7,-10,10],items,reveal},...m,explain};
}
function vertexParabola(){let a,h,k;do{a=pick([1,-1,2,-2,.5,-.5]);h=R(-4,4);k=R(-5,5)}while(k===h||h===0&&k===0);return{a,h,k,f:x=>a*(x-h)**2+k}}
function c_maxmin(){
  const{a,h,k,f}=vertexParabola();const up=a>0;
  const T=up?'Minimum':'Maximum',O=up?'Maximum':'Minimum';
  const m=mk(`${T} value of ${sn(k)}`,[`${O} value of ${sn(k)}`,`${T} value of ${sn(h)}`,`${O} value of ${sn(h)}`],()=>`${T} value of ${sn(k+nz(-2,2))}`);
  return{skill:'Maximum & minimum',prompt:`Which statement about this function is true?`,
    vis:{type:'graph',win:[-7,7,-8,8],items:[Gfn(f)],reveal:[Gseg(0,k,h,k,'guide'),Gpt(h,k,`vertex ${ptH(h,k)}`,'pdot',{dy:up?22:-12})]},
    ...m,explain:`The parabola opens ${up?'up':'down'}, so its vertex ${ptH(h,k)} is the ${up?'lowest':'highest'} point. The ${T.toLowerCase()} value is the <b>y-coordinate</b> of the vertex: ${sn(k)}. The x-coordinate (${sn(h)}) only tells you where it happens.`};
}
function c_incdec(){
  const{a,h,k,f}=vertexParabola();const ask=pick(['increasing','decreasing']);
  const rightSide=(ask==='increasing')===(a>0);
  const gt=v=>`${V('x')} &gt; ${sn(v)}`,lt=v=>`${V('x')} &lt; ${sn(v)}`;
  const m=mk(rightSide?gt(h):lt(h),[rightSide?lt(h):gt(h),gt(k),lt(k)],()=>gt(h+nz(-2,2)));
  return{skill:'Increasing & decreasing',prompt:`On which interval is this function <b>${ask}</b>?`,
    vis:{type:'graph',win:[-7,7,-8,8],items:[Gfn(f)],reveal:[rightSide?Gfn(f,'hl',h,7):Gfn(f,'hl',-7,h),Gseg(h,-8,h,8,'guide'),Gpt(h,k,`vertex ${ptH(h,k)}`,'pdot',{dy:a>0?22:-12})]},
    ...m,explain:`Read the graph from left to right, like reading a sentence. It goes ${a>0?'down':'up'} until the vertex at ${V('x')} = ${sn(h)}, then goes ${a>0?'up':'down'}. So it is ${ask} for ${rightSide?gt(h):lt(h)}. Intervals are written with <b>x-values</b>, so the vertex's y-value (${sn(k)}) is not used.`};
}
function c_vlt(){
  const shapes=[
    ()=>{const m=pick([1,2,-1,-2,.5]),b=R(-3,3),f=x=>m*x+b;return{fn:true,f,items:[Gfn(f)]}},
    ()=>{const h=R(-2,2),k=R(-4,0),f=x=>.5*(x-h)**2+k;return{fn:true,f,items:[Gfn(f)]}},
    ()=>{const f=x=>x**3/6-x;return{fn:true,f,items:[Gfn(f)]}},
    ()=>{const h=R(-2,2),k=R(-3,1),f=x=>Math.abs(x-h)+k;return{fn:true,f,items:[Gfn(f)]}},
    ()=>{const c=R(-5,-1);return{fn:false,items:[Gpar(t=>t*t/2+c,t=>t,-4.6,4.6)],test:c+2,hits:[[c+2,2],[c+2,-2]]}},
    ()=>{const h=R(-1,1),k=R(-1,1),r=R(3,4);return{fn:false,items:[Gpar(t=>h+r*Math.cos(t),t=>k+r*Math.sin(t),0,2*Math.PI)],test:h,hits:[[h,k+r],[h,k-r]]}},
    ()=>{const f=t=>t**3/4-t;return{fn:false,items:[Gpar(f,t=>t,-3.4,3.4)],test:0,hits:[[0,-2],[0,0],[0,2]]}},
    ()=>{const c=pick([-3,-2,2,3]);return{fn:false,items:[Gseg(c,-8,c,8)],test:c,hits:[[c,-3],[c,1],[c,4]]}}
  ];
  const s=pick(shapes)();
  const A='Yes. Every vertical line crosses it at most once.',B='No. Some vertical line crosses it more than once.',C='Yes. Every horizontal line crosses it at most once.',D='No. Some horizontal line crosses it more than once.';
  const m=mk(s.fn?A:B,[s.fn?B:A,C,D],()=>A);
  let reveal=[],explain;
  if(s.fn){
    for(const x of[-4,1,4]){const y=s.f(x);reveal.push(Gseg(x,-7,x,7,'guide'));if(Math.abs(y)<=7)reveal.push(Gpt(x,y,null))}
    explain=`Slide a vertical line across the graph. It never touches the graph in more than one place, so each x-value has exactly one y-value. That makes it a function. The horizontal line test checks something different (whether a function is one-to-one).`;
  }else{
    reveal.push(Gseg(s.test,-7,s.test,7,'guide'));s.hits.forEach(([x,y])=>reveal.push(Gpt(x,y,null)));
    explain=`The vertical line ${V('x')} = ${sn(s.test)} touches the graph at ${s.hits.length===2?'two points':'more than one point'}, for example ${ptH(...s.hits[0])} and ${ptH(...s.hits[1])}. One input with two outputs breaks the rule, so this is <b>not</b> a function.`;
  }
  return{skill:'Vertical line test',prompt:`Does this graph represent a <b>function</b>?`,vis:{type:'graph',win:[-7,7,-7,7],items:s.items,reveal},...m,explain};
}
function c_relations(){
  const make=isFn=>{const xs=shuffle([-4,-3,-2,-1,0,1,2,3,4,5,6]).slice(0,4);const ys=xs.map(()=>R(-5,9));
    if(isFn&&Math.random()<.5)ys[1]=ys[0];
    const pairs=xs.map((x,i)=>[x,ys[i]]);let badX=null;
    if(!isFn){const i=R(1,3);pairs[i][0]=pairs[0][0];while(pairs[i][1]===pairs[0][1])pairs[i][1]=R(-5,9);badX=pairs[0][0]}
    return{pairs:shuffle(pairs),badX}};
  const str=r=>`{${r.pairs.map(([x,y])=>ptH(x,y)).join(', ')}}`;
  const ask=pick(['is','not']);
  const right=make(ask==='is'),wrong=[make(ask!=='is'),make(ask!=='is'),make(ask!=='is')];
  const m=mk(str(right),wrong.map(str),()=>str(make(ask!=='is')));
  const showRel=ask==='is'?wrong[0]:right;
  const dupPairs=showRel.pairs.filter(p=>p[0]===showRel.badX);
  return{skill:'Relations',prompt:ask==='is'?`Which relation is a <b>function</b>?`:`Which relation is <b>not</b> a function?`,
    vis:{type:'card',title:'Remember',big:`one input → one output`,body:'A relation is a function when each x-value is paired with exactly one y-value. Check the x-values for repeats.'},
    rvis:{type:'mapping',pairs:showRel.pairs,bad:showRel.badX,note:`In ${str(showRel)}, the input ${sn(showRel.badX)} has two outputs, so it is not a function.`},
    ...m,explain:`Look for an x-value that repeats with different y-values. In ${str(showRel)}, ${V('x')} = ${sn(showRel.badX)} goes to both ${sn(dupPairs[0][1])} and ${sn(dupPairs[1][1])}. ${ask==='is'?'Each of the other wrong choices has the same kind of repeat. ':''}Repeating a <b>y</b>-value is fine; repeating an <b>x</b>-value with a new output is not.`};
}

/* ============ LINEAR ============ */
function slopeTri(x1,y1,run,rise,o={}){
  const x2=x1+run,y2=y1+rise;
  return[Gseg(x1,y1,x2,y1,'tri'),Gseg(x2,y1,x2,y2,'tri'),
    Gtxt(x1+run/2,y1,`run ${sn(run)}`,{cls:'accent',dy:rise>0?17:-9}),
    Gtxt(x2,y1+rise/2,`rise ${sn(rise)}`,{cls:'accent',dx:8,dy:4,anchor:'start',...o})];
}
function l_slopeGraph(){
  const run=R(1,4),rise=nz(-5,5),x1=R(-5,4-run),y1=rise>0?R(-5,5-rise):R(-5-rise,5);
  const f=x=>y1+rise/run*(x-x1);
  const m=mk(fracH(rise,run),[fracH(run,rise),fracH(-rise,run),run!==1?sn(rise):sn(rise+1)],()=>fracH(rise+nz(-2,2),run));
  return{skill:'Slope from a graph',prompt:`What is the <b>slope</b> of this line?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f),Gpt(x1,y1,null,'dot'),Gpt(x1+run,y1+rise,null,'dot')],reveal:slopeTri(x1,y1,run,rise)},
    ...m,explain:`Slope = rise ÷ run. From ${ptH(x1,y1)} to ${ptH(x1+run,y1+rise)}, move right ${run} and ${rise>0?'up':'down'} ${Math.abs(rise)}. So the slope is ${fracH(rise,run)}. ${rise<0?'The line falls from left to right, so the slope is negative.':'The line rises from left to right, so the slope is positive.'}`};
}
const SLOPES=[[1,1],[2,1],[3,1],[-1,1],[-2,1],[-3,1],[1,2],[-1,2],[3,2],[-3,2],[1,3],[-2,3]];
function l_yintGraph(){
  const[n,d]=pick(SLOPES),b=nz(-5,5);const f=x=>n/d*x+b;
  const m=mk(sn(b),[sn(-b),fracH(-b*d,n),fracH(n,d)],()=>sn(b+nz(-3,3)));
  return{skill:'y-intercept',prompt:`What is the <b>y-intercept</b> of this line?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f)],reveal:[Gpt(0,b,ptH(0,b),'pdot',{anchor:n/d>0?'end':'start',dx:n/d>0?-9:9})]},
    ...m,explain:`The y-intercept is where the line crosses the y-axis, where ${V('x')} = 0. This line crosses at ${V('y')} = ${sn(b)}. The value ${fracH(-b*d,n)} is where it crosses the x-axis, and ${fracH(n,d)} is its slope.`};
}
function l_eqGraph(){
  const[n,d]=pick(SLOPES.filter(s=>Math.abs(s[0])<=3&&s[1]<=2)),b=nz(-4,4);const f=x=>n/d*x+b;
  const m=mk(yEq(n,d,b),[d===1?yEq(b,1,n):null,yEq(-n,d,b),yEq(n,d,-b),yEq(d,n,b)],()=>yEq(n,d,b+nz(-2,2)));
  return{skill:'Equation from a graph',prompt:`Which equation matches this line?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f)],reveal:[Gpt(0,b,ptH(0,b),'pdot',{anchor:'end',dx:-9}),...slopeTri(0,b,d,n)]},
    ...m,explain:`Use slope-intercept form, ${V('y')} = ${V('m')}${V('x')} + ${V('b')}. The line crosses the y-axis at ${sn(b)}, so ${V('b')} = ${sn(b)}. From there it goes right ${d} and ${n>0?'up':'down'} ${Math.abs(n)}, so ${V('m')} = ${fracH(n,d)}. Together: ${yEq(n,d,b)}.`};
}
function l_slope2pts(){
  let x1,y1,x2,y2;do{x1=R(-8,8);x2=R(-8,8);y1=R(-8,8);y2=R(-8,8)}while(x1===x2||Math.abs(x2-x1)>9||Math.abs(y2-y1)>12);
  const dy=y2-y1,dx=x2-x1;
  const m=mk(fracH(dy,dx),[dy!==0?fracH(dx,dy):null,fracH(-dy,dx),x1+x2!==0?fracH(y1+y2,x1+x2):null],()=>fracH(dy+nz(-3,3),dx));
  const f=x=>y1+dy/dx*(x-x1);const lx=Math.min(x1,x2),ly=lx===x1?y1:y2;
  return{skill:'Slope from two points',prompt:`What is the <b>slope</b> of the line through ${ptH(x1,y1)} and ${ptH(x2,y2)}?`,
    vis:{type:'card',title:'Slope formula',big:`${V('m')} = ${frHTML(`${V('y')}<sub>2</sub> − ${V('y')}<sub>1</sub>`,`${V('x')}<sub>2</sub> − ${V('x')}<sub>1</sub>`)}`,body:'Subtract the y-values, subtract the x-values in the same order, then divide.'},
    rvis:{type:'graph',win:[-10,10,-10,10],items:[Gfn(f),Gpt(x1,y1,ptH(x1,y1),'dot'),Gpt(x2,y2,ptH(x2,y2),'dot')],reveal:slopeTri(lx,ly,Math.abs(dx),lx===x1?dy:-dy)},
    ...m,explain:`${V('m')} = ${frHTML(`${sn(y2)} − ${par(y1)}`,`${sn(x2)} − ${par(x1)}`)} = ${frHTML(sn(dy),sn(dx))} = ${fracH(dy,dx)}. Keep the same order on top and bottom, and watch the signs when subtracting negatives.`};
}
function l_table(){
  const step=pick([1,1,2]),x0=R(-3,1),mm=nz(-4,4),b=R(-6,6);
  const xs=[0,1,2,3,4].map(i=>x0+i*step),ys=xs.map(x=>mm*x+b);
  const m=mk(sn(mm),[step!==1?sn(mm*step):sn(b),sn(-mm),fracH(1,mm)],()=>sn(mm+nz(-3,3)));
  return{skill:'Rate of change from a table',prompt:`The table shows a linear function. What is its <b>rate of change</b> (slope)?`,
    vis:{type:'table',head:[V('x'),V('y')],xs,ys,hl:[0,1],note:'Compare how y changes with how x changes.',revNote:`From ${V('x')} = ${sn(xs[0])} to ${sn(xs[1])}, ${V('y')} changes by ${sn(mm*step)}. Rate = ${sn(mm*step)} ÷ ${step} = ${sn(mm)}.`},
    ...m,explain:`Rate of change = (change in ${V('y')}) ÷ (change in ${V('x')}). Each step, ${V('x')} goes up by ${step} and ${V('y')} changes by ${sn(mm*step)}, so the rate is ${frHTML(sn(mm*step),step)} = ${sn(mm)}.${step!==1?' Remember to divide by the change in x, which is not 1 here.':''}`};
}
const WORD=[
  {f:'C',v:'m',B:()=>R(2,6),M:()=>R(1,4),s:(B,M)=>`A taxi ride costs $${B} to start, plus $${M} for each mile.`,q:n=>`How much does a ${n}-mile ride cost?`,fmt:v=>`$${v}`,xT:'miles',yT:'cost ($)',u:'mile',n:()=>R(3,9),
    rm:M=>`The cost goes up $${M} for each mile.`,sm:B=>`The ride costs $${B} before you travel any distance.`},
  {f:'C',v:'h',B:()=>5*R(8,16),M:()=>5*R(5,12),s:(B,M)=>`A plumber charges a $${B} visit fee, plus $${M} per hour of work.`,q:n=>`How much does a ${n}-hour job cost?`,fmt:v=>`$${v}`,xT:'hours',yT:'cost ($)',u:'hour',n:()=>R(2,6),
    rm:M=>`The cost goes up $${M} for each hour of work.`,sm:B=>`The visit costs $${B} before any work is done.`},
  {f:'C',v:'n',B:()=>5*R(4,10),M:()=>5*R(3,8),s:(B,M)=>`A gym charges a $${B} sign-up fee, plus $${M} per month.`,q:n=>`What is the total cost for ${n} months?`,fmt:v=>`$${v}`,xT:'months',yT:'total cost ($)',u:'month',n:()=>R(3,12),
    rm:M=>`The total cost goes up $${M} each month.`,sm:B=>`It costs $${B} to sign up.`},
  {f:'h',v:'t',dec:true,B:()=>R(18,30),M:()=>R(1,3),s:(B,M)=>`A candle is ${B} cm tall and burns down ${M} cm each hour.`,q:n=>`How tall is the candle after ${n} hours?`,fmt:v=>`${v} cm`,xT:'hours',yT:'height (cm)',u:'hour',n:null,
    rm:M=>`The candle gets ${M} cm shorter each hour.`,sm:B=>`The candle starts out ${B} cm tall.`},
  {f:'W',v:'t',dec:true,B:()=>50*R(4,10),M:()=>5*R(4,10),s:(B,M)=>`A water tank holds ${B} liters and drains ${M} liters per minute.`,q:n=>`How much water is left after ${n} minutes?`,fmt:v=>`${v} L`,xT:'minutes',yT:'water (L)',u:'minute',n:null,
    rm:M=>`The tank loses ${M} liters each minute.`,sm:B=>`The tank starts with ${B} liters.`}
];
function l_word(){
  const c=pick(WORD);let B,M;do{B=c.B();M=c.M()}while(B===M);const ask=pick(['model','eval','meaning']);
  const v=V(c.v),lhs=fx(c.f,c.v);
  const n=c.n?c.n():R(2,Math.min(8,Math.floor(B/M)-1));
  const val=c.dec?B-M*n:B+M*n;
  const xmax=c.dec?niceCeil(B/M):10,ymax=niceCeil(c.dec?B:B+M*10);
  const f=x=>c.dec?B-M*x:B+M*x;
  const reveal=[Gpt(0,B,`start ${c.fmt(B)}`,'pdot',{anchor:'start',dx:10,dy:c.dec?18:-10})];
  const rule=c.dec?`${B} − ${M}${v}`:`${M}${v} + ${B}`;
  let m,prompt,explain;
  if(ask==='model'){
    prompt=`${c.s(B,M)} Which function models this situation?`;
    const E=s=>`${lhs} = ${s}`;
    m=c.dec?mk(E(`${B} − ${M}${v}`),[E(`${B} + ${M}${v}`),E(`${M}${v} − ${B}`),E(`${B}${v} − ${M}`)],()=>E(`${B+nz(-3,3)} − ${M}${v}`))
           :mk(E(`${M}${v} + ${B}`),[E(`${B}${v} + ${M}`),E(`${M}${v} − ${B}`),E(`${M+B}${v}`)],()=>E(`${M}${v} + ${B+nz(1,4)}`));
    explain=`The starting amount, ${c.fmt(B)}, is the value when ${v} = 0, so it is the <b>y-intercept</b>. The amount that changes each ${c.u}, ${c.fmt(M)}, is the <b>slope</b>${c.dec?', and it is negative because the amount goes down':''}. So ${lhs} = ${rule}.`;
  }else if(ask==='eval'){
    prompt=`${c.s(B,M)} ${c.q(n)}`;
    m=c.dec?mk(c.fmt(val),[c.fmt(B+M*n),c.fmt(M*n),c.fmt(B-M)],()=>c.fmt(val+M*nz(-2,2)))
           :mk(c.fmt(val),[c.fmt((B+M)*n),c.fmt(M*n),c.fmt(B*n+M)],()=>c.fmt(val+M*nz(-2,2)));
    reveal.push(Gseg(n,0,n,val,'guide'),Gseg(0,val,n,val,'guide'),Gpt(n,val,`(${n}, ${val})`,'pdot',{dy:c.dec?-10:20,anchor:'start'}));
    explain=`Write the rule first: ${lhs} = ${rule}. Then substitute ${v} = ${n}: ${F(c.f,n)} = ${c.dec?`${B} − ${M}(${n})`:`${M}(${n}) + ${B}`} = ${c.fmt(val)}.`;
  }else{
    const part=pick(['slope','y-intercept']);
    prompt=`${c.s(B,M)} The graph shows this situation. What does the <b>${part}</b> of the graph represent?`;
    const right=part==='slope'?c.rm(M):c.sm(B),wrongs=part==='slope'?[c.sm(B),c.rm(B),c.sm(M)]:[c.rm(M),c.sm(M),c.rm(B)];
    m=mk(right,wrongs,()=>part==='slope'?c.rm(M+nz(1,5)):c.sm(B+nz(1,5)));
    explain=part==='slope'?`The slope is the rate of change: how much the amount changes for each ${c.u}. ${c.rm(M)}${c.dec?' The slope is negative because the amount goes down.':''}`:`The y-intercept is the value when ${v} = 0, the starting amount. ${c.sm(B)}`;
  }
  return{skill:'Linear word problem',prompt,vis:{type:'graph',win:[0,xmax,0,ymax],xTitle:c.xT,yTitle:c.yT,items:[Gfn(f,'curve',0,xmax)],reveal},...m,explain};
}
function l_parallel(){
  const[n,d]=pick([[1,1],[2,1],[3,1],[-1,1],[-2,1],[1,2],[-1,2],[2,3],[-3,2],[1,3]]);const b1=R(-3,3);let b2;do{b2=R(-4,4)}while(b2===b1);
  const kind=pick(['parallel','perpendicular']);
  const[tn,td]=kind==='parallel'?[n,d]:[-d,n];
  const cand=kind==='parallel'?[yEq(-n,d,b2),yEq(d,n,b2),yEq(-d,n,b2)]:[yEq(n,d,b2),yEq(d,n,b2),yEq(-n,d,b2)];
  const m=mk(yEq(tn,td,b2),cand,()=>yEq(tn+nz(-2,2),td,b2));
  return{skill:kind==='parallel'?'Parallel lines':'Perpendicular lines',prompt:`Which line is <b>${kind}</b> to ${yEq(n,d,b1)}?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(x=>n/d*x+b1)],reveal:[Gfn(x=>tn/td*x+b2,'curve2')]},
    ...m,explain:kind==='parallel'
      ?`Parallel lines never meet, so they have the <b>same slope</b>. The given slope is ${fracH(n,d)}, so look for a slope of ${fracH(n,d)} with a different y-intercept: ${yEq(tn,td,b2)}.`
      :`Perpendicular lines meet at a right angle. Their slopes are <b>negative reciprocals</b>: flip the fraction and change the sign. The given slope is ${fracH(n,d)}, so the perpendicular slope is ${fracH(tn,td)}. Check: ${fracH(n,d)} × ${fracH(tn,td)} = −1.`};
}

/* ============ NOTATION ============ */
function n_eval(){
  let cs,k;
  if(Math.random()<.5){cs=[nz(-5,5),R(-9,9)];k=nz(-5,5)}else{cs=[pick([1,1,2,-1]),R(-5,5),R(-6,6)];k=pick([R(-4,-1),R(1,4)])}
  const quad=cs.length===3,val=evalP(cs,k);
  const wrong1=k!==0?sn(evalP(cs,-k)):null;
  const wrong2=quad?(k<0?sn(-cs[0]*k*k+cs[1]*k+cs[2]):sn(2*cs[0]*k+cs[1]*k+cs[2])):sn(cs[0]*k-cs[1]);
  const m=mk(sn(val),[wrong1,wrong2,sn(val+pick([-2,2]))],()=>sn(val+nz(-6,6)));
  const def=`${fx()} = ${poly(cs)}`;
  return{skill:'Evaluate f(a)',prompt:`If ${def}, what is ${F('f',sn(k))}?`,
    vis:{type:'machine',inp:sn(k),out:'?',revOut:sn(val),rule:def,inLabel:`input ${V('x')}`,outLabel:`output ${fx()}`},
    ...m,explain:`${F('f',sn(k))} means "put ${sn(k)} in for every ${V('x')}." ${F('f',sn(k))} = ${polySub(cs,k)} = ${sn(val)}.${quad&&k<0?` Careful: (${sn(k)})<sup>2</sup> = ${k*k}, which is positive.`:''}`};
}
function n_readGraph(){
  let f,items,a,v,win=[-7,7,-7,7];
  if(Math.random()<.5){
    const xs=[-6,...shuffle([-4,-3,-2,-1,0,1,2,3,4]).slice(0,3).sort((p,q)=>p-q),6];
    let ys;do{ys=xs.map(()=>R(-5,5))}while(ys.some((y,i)=>i&&y===ys[i-1]));
    f=x=>{for(let i=1;i<xs.length;i++)if(x<=xs[i])return ys[i-1]+(ys[i]-ys[i-1])*(x-xs[i-1])/(xs[i]-xs[i-1]);return ys.at(-1)};
    items=[];for(let i=1;i<xs.length;i++)items.push(Gseg(xs[i-1],ys[i-1],xs[i],ys[i]));items.push(Gpt(-6,ys[0],null,'dot'),Gpt(6,ys.at(-1),null,'dot'));
    do{a=pick(xs.slice(1,-1))}while(false);v=f(a);
  }else{
    const s=pick([1,-1]),h=R(-2,2),k=s>0?R(-5,0):R(0,5);f=x=>s*(x-h)**2+k;items=[Gfn(f)];a=h+nz(-2,2);v=f(a);
  }
  const near=[a+1,a-1].map(x=>f(x)).filter(y=>isInt(y)&&y!==v);
  const m=mk(sn(v),[sn(a),sn(-v),near.length?sn(near[0]):null],()=>sn(v+nz(-3,3)));
  return{skill:'Read f(a) from a graph',prompt:`The graph shows ${V('y')} = ${fx()}. What is ${F('f',sn(a))}?`,
    vis:{type:'graph',win,items,reveal:[Gseg(a,0,a,v,'guide'),Gseg(a,v,0,v,'guide'),Gpt(a,v,ptH(a,v))]},
    ...m,explain:`${F('f',sn(a))} is the <b>output</b> when the input is ${sn(a)}. Start at ${V('x')} = ${sn(a)} on the x-axis, go ${v>=0?'up':'down'} to the graph, then read across to the y-axis: ${sn(v)}.`};
}
function n_solveGraph(){
  const[n,d]=pick([[1,1],[2,1],[-1,1],[-2,1],[1,2],[-1,2]]);let x0,k;do{x0=R(-4,4);k=R(-5,5)}while(k===x0||k===0);
  const f=x=>k+n/d*(x-x0);const fk=f(k);
  const m=mk(sn(x0),[isInt(fk)&&Math.abs(fk)<=20?sn(fk):null,sn(k),sn(-x0)],()=>sn(x0+nz(-3,3)));
  return{skill:'Solve f(x) = k from a graph',prompt:`The graph shows ${V('y')} = ${fx()}. For what value of ${V('x')} is ${fx()} = ${sn(k)}?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f)],reveal:[Gseg(-7,k,7,k,'guide'),Gseg(x0,k,x0,0,'guide'),Gpt(x0,k,ptH(x0,k))]},
    ...m,explain:`${fx()} = ${sn(k)} gives you the <b>output</b> and asks for the input. Find ${V('y')} = ${sn(k)} on the y-axis, move across to the graph, then read down to the x-axis: ${V('x')} = ${sn(x0)}.${isInt(fk)?` (That is different from ${F('f',sn(k))}, which equals ${sn(fk)}.)`:''}`};
}
function n_solveAlg(){
  const mm=nz(-6,6),b=nz(-9,9),x0=R(-6,6),K=mm*x0+b;
  const alt=(K+b)/mm;
  const m=mk(sn(x0),[sn(mm*K+b),isInt(alt)&&alt!==x0?sn(alt):sn(-x0),sn(K)],()=>sn(x0+nz(-3,3)));
  const def=`${fx()} = ${poly([mm,b])}`;
  return{skill:'Solve f(x) = k',prompt:`If ${def} and ${fx()} = ${sn(K)}, what is ${V('x')}?`,
    vis:{type:'machine',inp:'?',out:sn(K),revIn:sn(x0),rule:def,inLabel:`input ${V('x')}`,outLabel:`output ${fx()}`,note:'Work backwards: you know the output and need the input.'},
    ...m,explain:`Set the rule equal to the output: ${poly([mm,b])} = ${sn(K)}. ${b>0?'Subtract':'Add'} ${Math.abs(b)} on both sides: ${poly([mm,0])} = ${sn(K-b)}. Divide by ${sn(mm)}: ${V('x')} = ${sn(x0)}. Check: ${F('f',sn(x0))} = ${polySub([mm,b],x0)} = ${sn(K)}.`};
}
function n_table(){
  let xs,ys;do{xs=shuffle([-3,-2,-1,0,1,2,3,4,5]).slice(0,5).sort((p,q)=>p-q);ys=xs.map(()=>R(-6,9))}while(new Set(ys).size<5);
  const fT=x=>{const i=xs.indexOf(x);return i<0?null:ys[i]};
  const ask=pick(['value','inverse','sum']);const head=[V('x'),fx()];
  let m,prompt,explain,hl;
  if(ask==='value'){
    const i=R(0,4),a=xs[i];const j=ys.indexOf(a);
    m=mk(sn(ys[i]),[j>=0&&j!==i?sn(xs[j]):null,sn(a),sn(ys[(i+1)%5]),sn(ys[(i+4)%5])],()=>sn(ys[i]+nz(-3,3)));
    prompt=`Use the table. What is ${F('f',sn(a))}?`;hl=[i];
    explain=`${F('f',sn(a))} is the output in the column where ${V('x')} = ${sn(a)}. Read down from ${sn(a)}: ${F('f',sn(a))} = ${sn(ys[i])}.`;
  }else if(ask==='inverse'){
    const i=R(0,4),val=ys[i];const fv=fT(val);
    m=mk(sn(xs[i]),[fv!=null?sn(fv):null,sn(val),sn(xs[(i+1)%5]),sn(xs[(i+4)%5])],()=>sn(xs[i]+nz(-3,3)));
    prompt=`Use the table. If ${fx()} = ${sn(val)}, what is ${V('x')}?`;hl=[i];
    explain=`This time you know the <b>output</b>. Find ${sn(val)} in the ${fx()} row, then read up to the ${V('x')} row: ${V('x')} = ${sn(xs[i])}.`;
  }else{
    let i,j;do{i=R(0,4);j=R(0,4)}while(i===j);const a=xs[i],b=xs[j],sum=ys[i]+ys[j];const fs=fT(a+b);
    m=mk(sn(sum),[fs!=null?sn(fs):null,sn(a+b),sn(ys[i]-ys[j]),sn(ys[i]*ys[j])],()=>sn(sum+nz(-4,4)));
    prompt=`Use the table. What is ${F('f',sn(a))} + ${F('f',sn(b))}?`;hl=[i,j];
    explain=`Find each output separately, then add. ${F('f',sn(a))} = ${sn(ys[i])} and ${F('f',sn(b))} = ${sn(ys[j])}, so the sum is ${sn(ys[i])} + ${par(ys[j])} = ${sn(sum)}. This is not the same as ${F('f',`${sn(a)} + ${par(b)}`)}.`;
  }
  return{skill:'Function values in a table',prompt,vis:{type:'table',head,xs,ys,hl,note:'Each x-value has exactly one output.'},...m,explain};
}
const INTERP=[
  {f:'h',v:'t',d:'is the height of a ball, in meters, <i>t</i> seconds after it is thrown.',in:'time (s)',out:'height (m)',B:()=>R(5,30),say:(a,b)=>`After ${a} seconds, the ball is ${b} meters high.`,rate:(a,b)=>`The ball rises ${b} meters every ${a} seconds.`},
  {f:'C',v:'n',d:'is the cost, in dollars, of buying <i>n</i> concert tickets.',in:'tickets',out:'cost ($)',B:()=>R(30,150),say:(a,b)=>`Buying ${a} tickets costs $${b}.`,rate:(a,b)=>`Each ticket costs $${b}.`},
  {f:'T',v:'m',d:'is the temperature of a cup of tea, in °C, <i>m</i> minutes after it is poured.',in:'time (min)',out:'temperature (°C)',B:()=>R(40,85),say:(a,b)=>`After ${a} minutes, the tea is ${b} °C.`,rate:(a,b)=>`The tea cools by ${b} °C every ${a} minutes.`},
  {f:'P',v:'d',d:'is the number of pages a student has read after <i>d</i> days.',in:'days',out:'pages read',B:()=>R(20,120),say:(a,b)=>`After ${a} days, the student has read ${b} pages.`,rate:(a,b)=>`The student reads ${b} pages each day.`},
  {f:'D',v:'h',d:'is the distance, in km, a train has traveled after <i>h</i> hours.',in:'time (h)',out:'distance (km)',B:()=>R(60,400),say:(a,b)=>`After ${a} hours, the train has traveled ${b} km.`,rate:(a,b)=>`The train travels ${b} km every hour.`}
];
function n_interpret(){
  const c=pick(INTERP),a=R(2,6),b=c.B();
  const m=mk(c.say(a,b),[c.say(b,a),c.rate(a,b),c.say(a,a*b)],()=>c.say(a+1,b));
  return{skill:'Interpret f(a) = b',prompt:`${fx(c.f,c.v)} ${c.d} What does ${F(c.f,a)} = ${b} mean?`,
    vis:{type:'machine',inp:String(a),out:String(b),rule:`<i>${c.f}</i>`,inLabel:`input: ${c.in}`,outLabel:`output: ${c.out}`},
    ...m,explain:`In ${fx(c.f,c.v)}, the number inside the parentheses is the <b>input</b> (${c.in}) and the result is the <b>output</b> (${c.out}). So ${F(c.f,a)} = ${b} pairs the input ${a} with the output ${b}: ${c.say(a,b)} It does not mean multiply, and it does not describe a rate.`};
}
function n_subst(){
  const mm=pick([2,3,4,5,-2,-3,-4]),b=nz(-7,7),def=`${fx()} = ${poly([mm,b])}`;let m,prompt,explain,arg,ans;
  if(Math.random()<.6){
    const c=nz(-4,4);arg=`${V('a')} ${c<0?'−':'+'} ${Math.abs(c)}`;
    ans=poly([mm,mm*c+b],'a');m=mk(ans,[poly([mm,c+b],'a'),poly([mm,mm*c],'a'),poly([mm,b-mm*c],'a')],()=>poly([mm,mm*c+b+nz(-3,3)],'a'));
    explain=`Replace ${V('x')} with (${arg}): ${F('f',arg)} = ${sn(mm)}(${arg}) ${b<0?'−':'+'} ${Math.abs(b)}. Distribute: ${poly([mm,mm*c],'a')} ${b<0?'−':'+'} ${Math.abs(b)} = ${poly([mm,mm*c+b],'a')}. Multiply ${sn(mm)} by <b>both</b> terms in the parentheses.`;
  }else{
    const k=R(2,4);arg=`${k}${V('a')}`;
    ans=poly([k*mm,b],'a');m=mk(ans,[poly([k*mm,k*b],'a'),poly([mm+k,b],'a'),poly([mm,b+k],'a')],()=>poly([k*mm,b+nz(-3,3)],'a'));
    explain=`Replace ${V('x')} with ${arg}: ${F('f',arg)} = ${sn(mm)}(${arg}) ${b<0?'−':'+'} ${Math.abs(b)} = ${poly([k*mm,b],'a')}. Only the input is multiplied by ${k}, so the constant ${sn(b)} stays the same. (${k}·${F('f',V('a'))} would be ${poly([k*mm,k*b],'a')}.)`;
  }
  return{skill:'Substitute an expression',prompt:`If ${def}, what is ${F('f',arg)}?`,
    vis:{type:'machine',inp:arg,out:'?',revOut:ans,rule:def,inLabel:`input`,outLabel:`output`,note:'The input can be an expression. Whatever goes in replaces every x.'},
    ...m,explain};
}

/* ============ 3.1 Functions ============ */
function s1_pairsDR(){
  const xs=shuffle([-4,-3,-2,-1,0,1,2,3,4,5]).slice(0,R(4,5));
  const ys=xs.map(()=>R(-4,8));if(Math.random()<.6)ys[1]=ys[0];
  const pairs=xs.map((x,i)=>[x,ys[i]]);
  const ask=pick(['domain','range']);const mine=ask==='domain'?xs:ys,other=ask==='domain'?ys:xs;
  const drop=()=>{const u=[...new Set(mine)].sort((p,q)=>p-q);u.splice(R(0,u.length-1),1);return setH(u)};
  const m=mk(setH(mine),[setH(other),setH([...xs,...ys]),drop()],()=>setH([...mine,R(-6,9)]));
  const rel=`{${pairs.map(([x,y])=>ptH(x,y)).join(', ')}}`;
  return{skill:'Domain & range of a relation',prompt:`What is the <b>${ask}</b> of the relation ${rel}?`,
    vis:{type:'mapping',pairs,bad:null,note:'Inputs (x-values) are on the left. Outputs (y-values) are on the right.'},
    ...m,explain:`The ${ask} is the set of all ${ask==='domain'?'<b>inputs</b> (x-values)':'<b>outputs</b> (y-values)'}. List each value once, even if it appears more than once: ${setH(mine)}.`};
}
const VARS=[
  {s:'You earn $12 for every hour you work at a part-time job.',ind:'hours worked',dep:'money earned'},
  {s:'A candle gets shorter the longer it burns.',ind:'time the candle burns',dep:'height of the candle'},
  {s:'Each song you download costs $1.29.',ind:'number of songs downloaded',dep:'total cost'},
  {s:'The longer you run, the more calories you burn.',ind:'time spent running',dep:'calories burned'},
  {s:'A pizza cools down after it comes out of the oven.',ind:'time since it left the oven',dep:'temperature of the pizza'},
  {s:'The amount of food needed for a party depends on how many guests come.',ind:'number of guests',dep:'amount of food'},
  {s:'A car uses gas as it is driven.',ind:'distance driven',dep:'gas used'}
];
function s1_word_vars(){
  const c=pick(VARS);
  const A=`Independent: ${c.ind}. Dependent: ${c.dep}.`,B=`Independent: ${c.dep}. Dependent: ${c.ind}.`;
  const m=mk(A,[B,'Both variables are independent.','Both variables are dependent.'],()=>B);
  return{skill:'Independent & dependent variables',prompt:`${c.s} Identify the <b>independent</b> and <b>dependent</b> variables.`,
    vis:{type:'card',title:'Ask yourself',big:'Which one depends on the other?',body:'The independent variable is the input. The dependent variable is the output, and its value depends on the input.'},
    rvis:{type:'card',title:'input → output',big:`${c.ind} → ${c.dep}`,body:`The ${c.dep} depends on the ${c.ind}.`},
    ...m,explain:`The ${c.dep} depends on the ${c.ind}. So the ${c.ind} is the independent variable (input), and the ${c.dep} is the dependent variable (output).`};
}
function s1_word_domain(){
  const c=pick([{item:'movie tickets',p:[6,8,9,12]},{item:'notebooks',p:[2,3,4,5]},{item:'arcade tokens',p:[2,3,5]},{item:'bracelets',p:[4,5,6]}]);
  const p=pick(c.p),k=R(3,6),P=p*k+R(0,p-1);
  const list=n=>`{${[...Array(n+1).keys()].join(', ')}}`;
  const one=`{${[...Array(k).keys()].map(i=>i+1).join(', ')}}`;
  const rng=`{${[...Array(k+1).keys()].map(i=>i*p).join(', ')}}`;
  const m=mk(list(k),[one,`0 ≤ ${V('n')} ≤ ${k}`,rng],()=>list(k+1));
  const pts=[...Array(k+1).keys()].map(i=>Gpt(i,i*p,null,'dot'));
  return{skill:'Domain in context',prompt:`You have $${P} to spend on ${c.item} that cost $${p} each. The function ${V('C')} = ${p}${V('n')} gives the cost of ${V('n')} ${c.item}. What is the <b>domain</b>?`,
    vis:{type:'card',title:'Think about it',big:`$${P} budget · $${p} each`,body:'Can you buy part of one? What is the most you can afford?'},
    rvis:{type:'graph',win:[0,k+1,0,niceCeil(p*(k+1))],gx:1,xTitle:`number of ${c.item}`,yTitle:'cost ($)',items:pts,reveal:[]},
    ...m,explain:`You can only buy whole ${c.item}, so ${V('n')} is a whole number. You can afford at most ${k}: ${k} × $${p} = $${k*p}, but ${k+1} would cost $${(k+1)*p}, which is more than $${P}. You can also buy 0. So the domain is ${list(k)}. The set ${rng} is the range (the possible costs).`};
}

/* ============ 3.2 Characteristics ============ */
function s2_endBehavior(){
  const t=pick(['line','para','cubic']),s=pick([1,-1]);let f,L,Rt;
  if(t==='line'){const m=s*pick([1,2,.5]),b=R(-3,3);f=x=>m*x+b;Rt=s;L=-s}
  else if(t==='para'){const h=R(-2,2),k=s>0?R(-5,-1):R(1,5);f=x=>s*.5*(x-h)**2+k;Rt=s;L=s}
  else{f=x=>s*(x**3/8-x);Rt=s;L=-s}
  const side=pick(['right','left']);const end=side==='right'?Rt:L;
  const lim=`${V('x')} → ${side==='right'?'+∞':'−∞'}`;
  const o=v=>`As ${lim}, ${fx()} → ${v}`;
  const m=mk(o(end>0?'+∞':'−∞'),[o(end>0?'−∞':'+∞'),o('0'),o(sn(Math.round(f(0))))],()=>o(sn(R(1,6))));
  return{skill:'End behavior',prompt:`Describe the <b>end behavior</b> of this function as ${V('x')} ${side==='right'?'increases':'decreases'} without bound.`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f)],reveal:[side==='right'?Gfn(f,'hl',3,7):Gfn(f,'hl',-7,-3)]},
    ...m,explain:`End behavior is what ${V('y')} does at the far ${side} of the graph. Follow the graph to the ${side}: it keeps going ${end>0?'up':'down'} forever, so ${fx()} → ${end>0?'+∞':'−∞'}.`};
}
function s2_posneg(){
  const[n,d]=pick([[1,1],[2,1],[-1,1],[-2,1],[1,2],[-1,2]]);let r;do{r=R(-4,4)}while(r%d!==0);
  const f=x=>n/d*(x-r),b=-n/d*r;
  const ask=pick(['positive','negative']);const rightSide=(ask==='positive')===(n>0);
  const gt=v=>`${V('x')} &gt; ${sn(v)}`,lt=v=>`${V('x')} &lt; ${sn(v)}`;
  const m=mk(rightSide?gt(r):lt(r),[rightSide?lt(r):gt(r),gt(b),lt(b)],()=>gt(r+nz(-2,2)));
  return{skill:'Positive & negative intervals',prompt:`On which interval is this function <b>${ask}</b> (${fx()} ${ask==='positive'?'&gt;':'&lt;'} 0)?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f)],reveal:[rightSide?Gfn(f,'hl',r,7):Gfn(f,'hl',-7,r),Gpt(r,0,ptH(r,0))]},
    ...m,explain:`A function is ${ask} where its graph is ${ask==='positive'?'above':'below'} the x-axis. This line crosses the x-axis at ${V('x')} = ${sn(r)} and is ${ask==='positive'?'above':'below'} it ${rightSide?'to the right':'to the left'}, so it is ${ask} for ${rightSide?gt(r):lt(r)}.`};
}
const FLIGHT=[
  {s:'A soccer ball is kicked straight up from the ground.',obj:'ball',land:'hit the ground',lands:'hits the ground'},
  {s:'A water rocket is launched straight up from the ground.',obj:'rocket',land:'land',lands:'lands'},
  {s:'A beach ball is tossed straight up from the sand.',obj:'beach ball',land:'land',lands:'lands'}
];
function s2_word_flight(){
  const c=pick(FLIGHT),T=pick([3,4,5]),H=4*T*T,f=t=>16*t*(T-t),half=T/2;
  const ask=pick(['max','land','inc']);let m,prompt,reveal,explain;
  const tl=(a,b)=>`${sn(a)} &lt; ${V('t')} &lt; ${sn(b)}`;
  const intro=`${c.s} The graph shows its height ${V('h')}, in feet, after ${V('t')} seconds.`;
  if(ask==='max'){
    prompt=`${intro} What is the <b>maximum height</b>?`;
    m=mk(`${H} feet`,[`${half} feet`,`${T} feet`,`${H/2} feet`],()=>`${H+16*nz(-2,2)} feet`);
    reveal=[Gseg(0,H,half,H,'guide'),Gpt(half,H,`(${half}, ${H})`,'pdot',{dy:-10})];
    explain=`The maximum is the highest point on the graph. It happens at ${V('t')} = ${half} seconds, and the height there is ${H} feet. The maximum value is the height, not the time.`;
  }else if(ask==='land'){
    prompt=`${intro} When does the ${c.obj} ${c.land}?`;
    m=mk(`after ${T} seconds`,[`after ${half} seconds`,`after ${H} seconds`,`after ${2*T} seconds`],()=>`after ${T+1} seconds`);
    reveal=[Gpt(T,0,`(${T}, 0)`,'pdot',{anchor:'end',dx:-8,dy:-10})];
    explain=`The ${c.obj} ${c.lands} when its height is 0. The graph meets the t-axis again at ${V('t')} = ${T}, so that happens after ${T} seconds. That point is an intercept of the graph.`;
  }else{
    prompt=`${intro} During which time interval is the ${c.obj} going <b>up</b> (height increasing)?`;
    m=mk(tl(0,half),[tl(half,T),tl(0,T),tl(0,H)],()=>tl(0,T+1));
    reveal=[Gfn(f,'hl',0,half),Gpt(half,H,`(${half}, ${H})`,'pdot',{dy:-10})];
    explain=`Reading left to right, the graph rises from ${V('t')} = 0 to the top at ${V('t')} = ${half}, then falls. So the height increases on ${tl(0,half)}. Intervals use the input (time), not the height.`;
  }
  return{skill:'Key features in context',prompt,vis:{type:'graph',win:[0,T,0,niceCeil(H*1.1)],gx:.5,xTitle:'time (seconds)',yTitle:'height (feet)',items:[Gfn(f,'curve',0,T)],reveal},...m,explain};
}

/* ============ 3.3 Linear Functions ============ */
function s3_tableLinear(){
  const lin=Math.random()<.5;const x0=R(-2,1);const xs=[0,1,2,3,4].map(i=>x0+i);let ys,mm=0;
  if(lin){mm=nz(-4,4);const b=R(-5,5);ys=xs.map(x=>mm*x+b)}
  else if(Math.random()<.5){const c=R(-4,3);ys=xs.map(x=>x*x+c)}else{const k=pick([1,2,3]);ys=xs.map((x,i)=>k*2**i)}
  const diffs=ys.slice(1).map((y,i)=>y-ys[i]);const dS=diffs.map(d=>(d>=0?'+':'')+sn(d)).join(', ');
  const A=`Linear. As ${V('x')} increases by 1, ${V('y')} changes by ${sn(lin?mm:diffs[0])} every time.`;
  const B=`Nonlinear. The changes in ${V('y')} are not all the same.`;
  const C=`Linear. The ${V('x')}-values go up by 1 each time.`;
  const D=`Nonlinear. The ${V('y')}-values ${ys[4]>ys[0]?'increase':'decrease'}.`;
  const m=mk(lin?A:B,[lin?B:A,C,D],()=>C);
  return{skill:'Linear or nonlinear (table)',prompt:`Does the table represent a <b>linear</b> or <b>nonlinear</b> function?`,
    vis:{type:'table',head:[V('x'),V('y')],xs,ys,hl:[],note:'Look at how y changes each time x goes up by 1.',revNote:`Changes in ${V('y')}: ${dS}`},
    ...m,explain:lin?`Each time ${V('x')} goes up by 1, ${V('y')} changes by the same amount (${sn(mm)}). A constant rate of change means the function is linear.`:`The changes in ${V('y')} are ${dS}. They are not constant, so the function is nonlinear. Equal steps in ${V('x')} are not enough; the changes in ${V('y')} must also be equal.`};
}
function s3_eqLinear(){
  const L=[()=>yEq(nz(-5,5),1,R(-6,6)),()=>stdH(R(1,5),nz(-5,5),R(1,12)),()=>`${V('y')} = ${R(2,9)}`,()=>yEq(1,R(2,4),R(-5,5))];
  const N=[()=>`${V('y')} = ${V('x')}<sup>2</sup> + ${R(1,6)}`,()=>`${V('y')} = ${frHTML(R(2,9),V('x'))}`,()=>`${V('y')} = ${R(2,5)}<sup>${V('x')}</sup>`,()=>`${V('y')} = √${V('x')} + ${R(1,6)}`,()=>`${V('x')}${V('y')} = ${R(2,12)}`,()=>`${V('y')} = ${V('x')}<sup>3</sup> − ${R(1,6)}`];
  const ask=pick(['is','not']);
  const Ls=shuffle(L.slice()).map(g=>g()),Ns=shuffle(N.slice()).map(g=>g());
  const correct=ask==='is'?Ls[0]:Ns[0],ds=ask==='is'?Ns.slice(0,3):Ls.slice(0,3);
  const m=mk(correct,ds,()=>ask==='is'?Ns[4]:yEq(nz(-6,6),1,R(-9,9)));
  return{skill:'Linear equations',prompt:ask==='is'?`Which equation represents a <b>linear</b> function?`:`Which equation does <b>not</b> represent a linear function?`,
    vis:{type:'card',title:'Linear equations look like',big:`${V('y')} = ${V('m')}${V('x')} + ${V('b')}<br>${V('A')}${V('x')} + ${V('B')}${V('y')} = ${V('C')}`,body:'In a linear equation, x is never squared, under a root, in an exponent, or in a denominator.'},
    ...m,explain:ask==='is'?`${correct} is linear: ${V('x')} appears only to the first power, so its graph is a line. Each of the others has ${V('x')} squared, cubed, under a root, in an exponent, in a denominator, or multiplied by ${V('y')}.`:`${correct} is not linear, so its graph is not a line. The other three can be written as ${V('y')} = ${V('m')}${V('x')} + ${V('b')}. A horizontal line such as ${V('y')} = 4 counts as linear too.`};
}
function s3_discreteGraph(){
  const disc=Math.random()<.5,mm=R(1,3),b=R(0,3),f=x=>mm*x+b;const ymax=niceCeil(mm*6+b+1);
  const items=disc?[0,1,2,3,4,5,6].map(x=>Gpt(x,f(x),null,'dot')):[Gfn(f,'curve',0,6),Gpt(0,b,null,'dot'),Gpt(6,f(6),null,'dot')];
  const A='Discrete. The graph is made of separate points.',B='Continuous. The graph is an unbroken line.',C='Discrete. The graph rises at a constant rate.',D='Continuous. The points go up from left to right.';
  const m=mk(disc?A:B,[disc?B:A,C,D],()=>C);
  return{skill:'Discrete & continuous domains',prompt:`Is the domain of the function graphed here <b>discrete</b> or <b>continuous</b>?`,
    vis:{type:'graph',win:[0,7,0,ymax],gx:1,items,reveal:[]},...m,
    explain:disc?`The graph is separate points with gaps between them, so only certain ${V('x')}-values (0, 1, 2, …) are in the domain. That makes it discrete.`:`The graph is a solid line from ${V('x')} = 0 to ${V('x')} = 6, so every value in between (like 2.5) is in the domain. That makes it continuous.`};
}
const DISC=[
  {s:'The money raised, y, by selling x raffle tickets at $2 each.',d:true,why:'You can only sell whole tickets',m:2},
  {s:'The cost, y, of pumping x gallons of gas at $4 per gallon.',d:false,why:'You can pump any amount of gas, like 3.7 gallons',m:4},
  {s:'The total cost, y, of buying x pizzas at $11 each.',d:true,why:'You can only buy whole pizzas',m:11},
  {s:'The distance, y, in miles a car travels in x hours at 55 miles per hour.',d:false,why:'Time can be any amount, like 1.5 hours',m:55},
  {s:'The number of wheels, y, on x bicycles.',d:true,why:'You cannot have part of a bicycle',m:2},
  {s:'The weight, y, in kilograms of x liters of water.',d:false,why:'You can pour any amount of water, like 2.25 liters',m:1},
  {s:'The earnings, y, from washing x cars at $8 per car.',d:true,why:'You can only wash whole cars',m:8}
];
function s3_word_discrete(){
  const c=pick(DISC);const A=`Discrete. ${c.why}.`,B=`Continuous. ${c.why}.`;
  const m=mk(c.d?A:B,[c.d?B:A,c.d?'Continuous. The graph would rise at a constant rate.':'Discrete. The amount goes up by the same number each time.',c.d?'Continuous. More items always cost more.':'Discrete. You would label the axes with whole numbers.'],()=>B);
  const f=x=>c.m*x;const ymax=niceCeil(c.m*6);
  return{skill:'Discrete or continuous (context)',prompt:`${c.s.replace(/, (x|y),/g,(t,v)=>`, ${V(v)},`).replace(/ (x) /,' <i>x</i> ')} Is the domain <b>discrete</b> or <b>continuous</b>?`,
    vis:{type:'card',title:'Remember',big:'separate points or a solid line?',body:'Discrete: only whole items make sense. Continuous: any amount in between makes sense.'},
    rvis:{type:'graph',win:[0,7,0,ymax],gx:1,items:c.d?[0,1,2,3,4,5,6].map(x=>Gpt(x,f(x),null,'dot')):[Gfn(f,'curve',0,6)],reveal:[]},
    ...m,explain:`${c.why}, so the domain is ${c.d?'<b>discrete</b> and the graph is separate points.':'<b>continuous</b> and the graph is an unbroken line.'}`};
}
const PAT_L=[
  {s:'A plant is measured at the end of each week.',u:'week',x:'week',y:'height (cm)',start:()=>R(2,6),add:()=>R(1,3),unit:' cm'},
  {s:'Your savings account balance is checked each month.',u:'month',x:'month',y:'balance ($)',start:()=>25*R(2,6),add:()=>5*R(3,8),pre:'$'},
  {s:'A theater counts the seats in each row, starting from the front.',u:'row',x:'row',y:'seats',start:()=>R(10,16),add:()=>R(2,4),unit:' seats'}
];
const PAT_N=[
  {s:'A bacteria colony is counted every hour.',u:'hour',x:'hour',y:'bacteria',start:()=>pick([2,3,5,10])},
  {s:'The number of people who have seen a viral video is recorded each day, in thousands.',u:'day',x:'day',y:'viewers (thousands)',start:()=>pick([1,2,3])}
];
function s3_word_pattern(){
  const lin=Math.random()<.5;const c=lin?pick(PAT_L):pick(PAT_N);const s0=c.start();const add=lin?c.add():0;
  const xs=[0,1,2,3,4],ys=xs.map(i=>lin?s0+add*i:s0*2**i);const d1=ys[1]-ys[0];
  const fmt=v=>(c.pre||'')+v+(c.unit||'');
  const by=v=>`increases by ${fmt(v)} each ${c.u}`;
  const opts=lin?[`Linear. It ${by(add)}.`,`Nonlinear. It does not increase by the same amount.`,`Linear. It doubles each ${c.u}.`,`Nonlinear. It ${by(add)}.`]
               :[`Nonlinear. It doubles each ${c.u}, so the increase is not constant.`,`Linear. It doubles each ${c.u}.`,`Linear. It ${by(d1)}.`,`Nonlinear. It ${by(d1)}.`];
  const m=mk(opts[0],opts.slice(1),()=>opts[1]);
  const diffs=ys.slice(1).map((y,i)=>'+'+(y-ys[i])).join(', ');
  return{skill:'Linear or nonlinear (context)',prompt:`${c.s} Does the table show a <b>linear</b> or <b>nonlinear</b> function?`,
    vis:{type:'table',head:[c.x,c.y],xs,ys,hl:[],note:`Compare the change from one ${c.u} to the next.`,revNote:`Changes: ${diffs}`},
    ...m,explain:lin?`The amount goes up by ${fmt(add)} every ${c.u}. A constant rate of change means it is linear.`:`The changes are ${diffs}. The amount doubles, so it grows by more each ${c.u}. The rate of change is not constant, so it is nonlinear.`};
}

/* ============ 3.4 Function Notation ============ */
const RULES=[
  {f:'C',v:'h',M:()=>pick([8,10,12,15]),B:()=>pick([10,15,20,25]),d:'gives the cost, in dollars, of renting a kayak for <i>h</i> hours.',inQ:n=>`What is the cost of renting the kayak for ${n} hours?`,solveQ:T=>`You paid $${T}. For how many hours did you rent the kayak?`,inU:'hours'},
  {f:'S',v:'w',M:()=>pick([15,20,25,30]),B:()=>pick([40,50,75,100]),d:'gives your savings, in dollars, after <i>w</i> weeks.',inQ:n=>`How much will you have saved after ${n} weeks?`,solveQ:T=>`After how many weeks will you have $${T}?`,inU:'weeks'},
  {f:'T',v:'n',M:()=>pick([12,15,18,20]),B:()=>pick([100,125,150,200]),d:'gives the total cost, in dollars, of a class field trip for <i>n</i> students (a bus fee plus tickets).',inQ:n=>`What is the total cost for ${n} students?`,solveQ:T=>`The total cost is $${T}. How many students went?`,inU:'students',n:()=>R(10,30)}
];
function s4_word_rule(){
  const c=pick(RULES),M=c.M(),B=c.B(),n=c.n?c.n():R(2,9),T=M*n+B;const def=`${fx(c.f,c.v)} = ${M}${V(c.v)} + ${B}`;
  const ask=pick(['eval','solve']);let m,prompt,explain,vis;
  if(ask==='eval'){
    prompt=`The function ${def} ${c.d} ${c.inQ(n)}`;
    m=mk(`$${T}`,[`$${(M+B)*n}`,`$${M*n}`,`$${B*n+M}`],()=>`$${T+M*nz(-2,2)}`);
    vis={type:'machine',inp:String(n),out:'?',revOut:`$${T}`,rule:def,inLabel:c.inU,outLabel:'dollars'};
    explain=`Substitute ${V(c.v)} = ${n}: ${F(c.f,n)} = ${M}(${n}) + ${B} = ${M*n} + ${B} = ${T}. So the answer is $${T}.`;
  }else{
    prompt=`The function ${def} ${c.d} ${c.solveQ(T)}`;const alt=(T+B)/M;
    m=mk(`${n} ${c.inU}`,[`${M*T+B} ${c.inU}`,isInt(alt)&&alt!==n?`${alt} ${c.inU}`:`${n+1} ${c.inU}`,`${T-B} ${c.inU}`],()=>`${n+nz(-3,3)} ${c.inU}`);
    vis={type:'machine',inp:'?',out:`$${T}`,revIn:String(n),rule:def,inLabel:c.inU,outLabel:'dollars',note:'You know the output. Work backwards to find the input.'};
    explain=`Set ${fx(c.f,c.v)} = ${T}: ${M}${V(c.v)} + ${B} = ${T}. Subtract ${B}: ${M}${V(c.v)} = ${T-B}. Divide by ${M}: ${V(c.v)} = ${n}.`;
  }
  return{skill:'Function notation in context',prompt,vis,...m,explain};
}

/* ============ 3.5 Standard Form ============ */
function s5_intercepts(){
  const{A,B,C,p,q}=stdFromInts();const ask=pick(['x','y']);const eq=stdH(A,B,C);
  const ans=ask==='x'?p:q,oth=ask==='x'?q:p;
  const m=mk(sn(ans),[sn(oth),sn(ask==='x'?A:B),sn(-ans)],()=>sn(ans+nz(-3,3)));
  return{skill:'Intercepts of standard form',prompt:`What is the <b>${ask}-intercept</b> of the graph of ${eq}?`,
    vis:{type:'card',title:'Standard form',big:eq,body:'To find an intercept, set the other variable equal to 0.'},
    rvis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(x=>(C-A*x)/B)],reveal:[Gpt(p,0,ptH(p,0)),Gpt(0,q,ptH(0,q))]},
    ...m,explain:ask==='x'?`At the x-intercept, ${V('y')} = 0. Then ${stdTerm(A,'x')} = ${sn(C)}, so ${V('x')} = ${frHTML(sn(C),sn(A))} = ${sn(p)}.`:`At the y-intercept, ${V('x')} = 0. Then ${stdTerm(B,'y')} = ${sn(C)}, so ${V('y')} = ${frHTML(sn(C),sn(B))} = ${sn(q)}.`};
}
function s5_graphMatch(){
  const{A,B,C,p,q}=stdFromInts();
  const m=mk(stdH(A,B,C),[stdH(B,A,C),stdH(A,-B,C),stdH(A,B,-C)],()=>stdH(A,B,C+nz(-3,3)));
  return{skill:'Standard form from a graph',prompt:`Which equation in standard form matches this line?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(x=>(C-A*x)/B)],reveal:[Gpt(p,0,ptH(p,0)),Gpt(0,q,ptH(0,q))]},
    ...m,explain:`Check the intercepts. The line crosses at ${ptH(p,0)} and ${ptH(0,q)}. In ${stdH(A,B,C)}, setting ${V('y')} = 0 gives ${V('x')} = ${sn(p)}, and setting ${V('x')} = 0 gives ${V('y')} = ${sn(q)}. Both match.`};
}
function s5_hv(){
  const k=nz(-5,5),hor=Math.random()<.5;
  const items=hor?[Gfn(()=>k)]:[Gseg(k,-8,k,8)];
  const m=mk(hor?`${V('y')} = ${sn(k)}`:`${V('x')} = ${sn(k)}`,[hor?`${V('x')} = ${sn(k)}`:`${V('y')} = ${sn(k)}`,`${V('y')} = ${coefX(k,1,'x')}`,`${V('x')} + ${V('y')} = ${sn(k)}`],()=>`${V('y')} = ${sn(-k)}`);
  const pts=hor?[Gpt(-3,k,ptH(-3,k)),Gpt(3,k,ptH(3,k))]:[Gpt(k,-3,ptH(k,-3)),Gpt(k,3,ptH(k,3))];
  return{skill:'Horizontal & vertical lines',prompt:`Which equation represents this line?`,vis:{type:'graph',win:[-7,7,-7,7],items,reveal:pts},...m,
    explain:hor?`Every point on this horizontal line has a ${V('y')}-value of ${sn(k)}, such as ${ptH(-3,k)} and ${ptH(3,k)}. So the equation is ${V('y')} = ${sn(k)}. In standard form, ${V('A')} = 0.`:`Every point on this vertical line has an ${V('x')}-value of ${sn(k)}, such as ${ptH(k,-3)} and ${ptH(k,3)}. So the equation is ${V('x')} = ${sn(k)}. In standard form, ${V('B')} = 0. A vertical line is not a function.`};
}
function s5_toSlope(){
  let A,B,t;do{A=nz(-6,6);B=nz(-4,4);t=R(-5,5)}while(Math.abs(B)===1&&Math.random()<.6);
  let a=A,b=B,c=B*t;if(a<0){a=-a;b=-b;c=-c}
  const eq=stdH(a,b,c);
  const m=mk(yEq(-a,b,t),[yEq(a,b,t),yEq(-a,1,c),yEq(-a,b,-t)],()=>yEq(-a,b,t+nz(-2,2)));
  return{skill:'Standard form to slope-intercept',prompt:`Which is ${eq} written in <b>slope-intercept form</b>?`,
    vis:{type:'card',title:'Goal',big:`${V('y')} = ${V('m')}${V('x')} + ${V('b')}`,body:'Get y by itself on one side of the equation.'},
    rvis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(x=>-a/b*x+t)],reveal:[Gpt(0,t,ptH(0,t))]},
    ...m,explain:`Start with ${eq}. Subtract ${coefX(a,1,'x')} from both sides: ${coefX(b,1,'y')} = ${linE(-a,1,c)}. Divide every term by ${sn(b)}: ${yEq(-a,b,t)}.`};
}
const BUDGET=[
  {x:'adult tickets',y:'student tickets',a:[8,10,12],b:[4,5,6],lead:(A,B,T)=>`The drama club raised $${T} selling adult tickets for $${A} each and student tickets for $${B} each.`},
  {x:'large pizzas',y:'small pizzas',a:[12,15],b:[6,8],lead:(A,B,T)=>`Your class spent $${T} on large pizzas that cost $${A} each and small pizzas that cost $${B} each.`},
  {x:'hours babysitting',y:'hours mowing lawns',a:[10,12],b:[8,15],lead:(A,B,T)=>`You earned $${T} babysitting for $${A} per hour and mowing lawns for $${B} per hour.`}
];
function s5_word_budget(){
  const c=pick(BUDGET);let A,B;do{A=pick(c.a);B=pick(c.b)}while(A===B);const L=lcm(A,B);let k=R(2,4);while(L*k/B>30&&k>1)k--;const T=L*k;
  const X=T/A,Y=T/B;const ask=pick(['eq','solve','int']);
  const intro=`${c.lead(A,B,T)} Let ${V('x')} be the number of ${c.x} and ${V('y')} the number of ${c.y}.`;
  const eqS=`${A}${V('x')} + ${B}${V('y')} = ${T}`;
  let m,prompt,explain;const reveal=[Gpt(X,0,`(${X}, 0)`,'pdot',{anchor:'end',dx:-8,dy:-10}),Gpt(0,Y,`(0, ${Y})`,'pdot',{anchor:'start',dx:10,dy:14})];
  if(ask==='eq'){
    prompt=`${intro} Which equation models this situation?`;
    m=mk(eqS,[`${B}${V('x')} + ${A}${V('y')} = ${T}`,`${V('x')} + ${V('y')} = ${T}`,`${A}${V('x')} − ${B}${V('y')} = ${T}`],()=>`${A}${V('x')} + ${B}${V('y')} = ${T+5}`);
    explain=`The money from ${c.x} is ${A}${V('x')} and the money from ${c.y} is ${B}${V('y')}. Together they total $${T}: ${eqS}. This equation is in standard form.`;
  }else if(ask==='solve'){
    const step=B/gcd(A,B);const opts=[];for(let x0=step;x0<X;x0+=step)opts.push(x0);const x0=opts.length?pick(opts):0;const y0=(T-A*x0)/B;
    prompt=`${intro} The equation ${eqS} models this. If ${V('x')} = ${x0}, how many ${c.y} were there?`;
    const sw=(T-B*x0)/A;
    m=mk(String(y0),[String(Y-x0),isInt(sw)&&sw>=0?String(sw):String(y0+1),String(T-A*x0)],()=>String(y0+nz(-3,3)));
    reveal.push(Gpt(x0,y0,`(${x0}, ${y0})`,'pdot',{anchor:'start',dx:9,dy:-10}));
    explain=`Substitute ${V('x')} = ${x0}: ${A}(${x0}) + ${B}${V('y')} = ${T}. That gives ${B}${V('y')} = ${T-A*x0}, so ${V('y')} = ${y0}.`;
  }else{
    prompt=`${intro} The graph of ${eqS} has an x-intercept at (${X}, 0). What does it mean?`;
    m=mk(`${X} ${c.x} and 0 ${c.y}`,[`0 ${c.x} and ${X} ${c.y}`,`The total from ${c.x} was $${X}.`,`${X} ${c.x} and ${X} ${c.y}`],()=>`${Y} ${c.x} and 0 ${c.y}`);
    explain=`At the x-intercept, ${V('y')} = 0. So all $${T} came from ${c.x}: ${T} ÷ ${A} = ${X}. That means ${X} ${c.x} and 0 ${c.y}.`;
  }
  return{skill:'Standard form in context',prompt,vis:{type:'graph',win:[0,niceCeil(X*1.1),0,niceCeil(Y*1.1)],xTitle:c.x,yTitle:c.y,items:[Gfn(x=>(T-A*x)/B,'curve',0,X)],reveal},...m,explain};
}

/* ============ 3.7 Transformations ============ */
function s7_describe(){
  const t=pick(['up','down','right','left','rx','ry','vs','hs']);const k=R(2,5),a=R(2,4);
  const D={up:`a translation ${unitsW(k)} up`,down:`a translation ${unitsW(k)} down`,right:`a translation ${unitsW(k)} right`,left:`a translation ${unitsW(k)} left`,rx:'a reflection in the x-axis',ry:'a reflection in the y-axis',vs:`a vertical stretch by a factor of ${a}`,hs:`a horizontal shrink by a factor of ${frHTML(1,a)}`,hst:`a horizontal stretch by a factor of ${a}`,vsh:`a vertical shrink by a factor of ${frHTML(1,a)}`};
  const N={up:`${fx()} + ${k}`,down:`${fx()} − ${k}`,right:F('f',`${V('x')} − ${k}`),left:F('f',`${V('x')} + ${k}`),rx:`−${fx()}`,ry:F('f',`−${V('x')}`),vs:`${a}${fx()}`,hs:F('f',`${a}${V('x')}`)};
  const pools={up:['down','right','left'],down:['up','left','right'],right:['left','up','down'],left:['right','down','up'],rx:['ry','down','vsh'],ry:['rx','left','hst'],vs:['hst','vsh','hs'],hs:['vs','hst','vsh']};
  const m=mk(D[t],pools[t].map(x=>D[x]),()=>D.up);
  const mm=pick([2,-2,.5,-.5]),bb=R(-2,2),f=x=>mm*x+bb;
  const G={up:x=>f(x)+k,down:x=>f(x)-k,right:x=>f(x-k),left:x=>f(x+k),rx:x=>-f(x),ry:x=>f(-x),vs:x=>a*f(x),hs:x=>f(a*x)}[t];
  const EX={up:`Adding ${k} <b>outside</b> the function adds ${k} to every output, so the graph moves up ${unitsW(k)}.`,down:`Subtracting ${k} outside the function lowers every output by ${k}, so the graph moves down ${unitsW(k)}.`,right:`Subtracting inside the parentheses, ${F('f',`${V('x')} − ${k}`)}, moves the graph <b>right</b> ${unitsW(k)}. Changes inside work opposite to the sign you see.`,left:`Adding inside the parentheses, ${F('f',`${V('x')} + ${k}`)}, moves the graph <b>left</b> ${unitsW(k)}. Changes inside work opposite to the sign you see.`,rx:'Multiplying the output by −1 flips every point over the x-axis: (x, y) becomes (x, −y).',ry:'Replacing x with −x flips every point over the y-axis: (x, y) becomes (−x, y).',vs:`Multiplying the output by ${a} makes every y-value ${a} times as far from the x-axis. That is a vertical stretch by a factor of ${a}.`,hs:`Multiplying the input by ${a} squeezes the graph toward the y-axis. That is a horizontal shrink by a factor of ${frHTML(1,a)}.`};
  return{skill:'Describe a transformation',prompt:`Let ${fx('g')} = ${N[t]}. How is the graph of ${V('g')} related to the graph of ${V('f')}?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f),lbl(f,'f','')],reveal:[Gfn(G,'curve2'),lbl(G,'g','accent')]},...m,explain:EX[t]};
}
function s7_graph(){
  const mm=pick([2,-2,3,-3]),bb=R(-3,3),f=x=>mm*x+bb,k=nz(-4,4);const vert=Math.random()<.5;
  const g=vert?x=>f(x)+k:x=>f(x-k);
  const add=(s0,n)=>`${s0} ${n<0?'−':'+'} ${Math.abs(n)}`;
  const opts=[`${fx('g')} = ${add(fx(),k)}`,`${fx('g')} = ${add(fx(),-k)}`,`${fx('g')} = ${F('f',add(V('x'),k))}`,`${fx('g')} = ${F('f',add(V('x'),-k))}`];
  const correct=vert?opts[0]:opts[3];
  const m=mk(correct,opts.filter(o=>o!==correct),()=>opts[0]);
  const reveal=vert?[Gseg(0,bb,0,bb+k,'tri'),Gtxt(0,bb+k/2,`${k>0?'up':'down'} ${Math.abs(k)}`,{cls:'accent',dx:8,anchor:'start'})]
                   :[Gseg(0,bb,k,bb,'tri'),Gtxt(k/2,bb,`${k>0?'right':'left'} ${Math.abs(k)}`,{cls:'accent',dy:-10})];
  return{skill:'Translations from a graph',prompt:`The graph of ${V('g')} (pink) is a translation of the graph of ${V('f')} (teal). Which equation describes ${V('g')}?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f),Gfn(g,'curve2'),lbl(f,'f',''),lbl(g,'g','accent')],reveal},
    ...m,explain:vert?`Every point on ${V('g')} is ${unitsW(k)} ${k>0?'above':'below'} the matching point on ${V('f')}. A vertical shift changes the output, so ${correct}.`:`Every point on ${V('g')} is ${unitsW(k)} to the ${k>0?'right':'left'} of the matching point on ${V('f')}. A horizontal shift changes the input, and it works opposite to the sign: ${correct}.`};
}
function s7_rule(){
  const mm=nz(-4,4),bb=nz(-5,5),k=R(1,5),a=R(2,3);const t=pick(['up','down','right','left','rx','ry','vs','hs']);
  const G=(n,b)=>`${fx('g')} = ${linE(n,1,b)}`;
  const E={up:G(mm,bb+k),down:G(mm,bb-k),right:G(mm,bb-mm*k),left:G(mm,bb+mm*k),rx:G(-mm,-bb),ry:G(-mm,bb),vs:G(a*mm,a*bb),hs:G(a*mm,bb)};
  const W={up:[G(mm,bb-k),G(mm+k,bb),G(mm,bb+mm*k)],down:[G(mm,bb+k),G(mm-k,bb),G(mm,bb-mm*k)],right:[G(mm,bb+mm*k),G(mm,bb-k),G(mm,bb+k)],left:[G(mm,bb-mm*k),G(mm,bb+k),G(mm,bb-k)],
    rx:[G(-mm,bb),G(mm,-bb)],ry:[G(-mm,-bb),G(mm,-bb)],vs:[G(a*mm,bb),G(mm,a*bb),G(mm+a,bb)],hs:[G(a*mm,a*bb),G(mm,a*bb),G(mm+a,bb)]};
  const N={up:`${fx()} + ${k}`,down:`${fx()} − ${k}`,right:F('f',`${V('x')} − ${k}`),left:F('f',`${V('x')} + ${k}`),rx:`−${fx()}`,ry:F('f',`−${V('x')}`),vs:`${a}${fx()}`,hs:F('f',`${a}${V('x')}`)};
  const P=poly([mm,bb]),bS=`${bb<0?'−':'+'} ${Math.abs(bb)}`;
  const steps={up:`(${P}) + ${k}`,down:`(${P}) − ${k}`,right:`${sn(mm)}(${V('x')} − ${k}) ${bS}`,left:`${sn(mm)}(${V('x')} + ${k}) ${bS}`,rx:`−(${P})`,ry:`${sn(mm)}(−${V('x')}) ${bS}`,vs:`${a}(${P})`,hs:`${sn(mm)}(${a}${V('x')}) ${bS}`};
  const f=x=>mm*x+bb,g={up:x=>f(x)+k,down:x=>f(x)-k,right:x=>f(x-k),left:x=>f(x+k),rx:x=>-f(x),ry:x=>f(-x),vs:x=>a*f(x),hs:x=>f(a*x)}[t];
  const m=mk(E[t],W[t],()=>G(mm,bb+nz(-4,4)));
  return{skill:'Write a transformed function',prompt:`Let ${fx()} = ${P} and ${fx('g')} = ${N[t]}. Which is the rule for ${V('g')}?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f),lbl(f,'f','')],reveal:[Gfn(g,'curve2'),lbl(g,'g','accent')]},
    ...m,explain:`Replace ${fx()} with its rule: ${fx('g')} = ${N[t]} = ${steps[t]} = ${(([n,b])=>linE(n,1,b))({up:[mm,bb+k],down:[mm,bb-k],right:[mm,bb-mm*k],left:[mm,bb+mm*k],rx:[-mm,-bb],ry:[-mm,bb],vs:[a*mm,a*bb],hs:[a*mm,bb]}[t])}.`};
}
const SHOP=[{item:'T-shirts',biz:'A print shop',M:[6,8,10],B:[40,50,60]},{item:'mugs',biz:'A pottery studio',M:[4,6,8],B:[20,30,40]},{item:'banners',biz:'A sign company',M:[10,12,16],B:[50,80,100]}];
function s7_word(){
  const c=pick(SHOP),M=pick(c.M),B=pick(c.B),k=5*R(2,6);
  const ch=pick(['up','down','double','half']);
  const story={up:`The setup fee goes up by $${k}.`,down:`The setup fee is lowered by $${k}.`,double:'Both the setup fee and the price per item double.',half:'A sale cuts both the setup fee and the price per item in half.'}[ch];
  const def=`${fx('C')} = ${M}${V('x')} + ${B}`;
  const Nf=(n,b)=>`${fx('N')} = ${linE(n,1,b)}`;
  const rules={up:Nf(M,B+k),down:Nf(M,B-k),double:Nf(2*M,2*B),half:Nf(M/2,B/2)};
  const descs={up:`a translation ${k} units up`,down:`a translation ${k} units down`,double:'a vertical stretch by a factor of 2',half:`a vertical shrink by a factor of ${frHTML(1,2)}`};
  const extraR={up:[Nf(M+k,B),Nf(M,k)],down:[Nf(M-k,B),Nf(M,B+k)],double:[Nf(2*M,B),Nf(M,2*B)],half:[Nf(M/2,B),Nf(M,B/2)]};
  const extraD={up:[`a translation ${k} units right`,`a translation ${k} units left`],down:[`a translation ${k} units right`,`a translation ${k} units up`],double:['a horizontal stretch by a factor of 2','a translation 2 units up'],half:[`a horizontal shrink by a factor of ${frHTML(1,2)}`,'a translation 2 units down']};
  const ask=pick(['rule','desc']);
  const intro=`${c.biz} charges a setup fee plus a price per item. The cost of ${V('x')} ${c.item} is ${def}. ${story}`;
  let m,prompt;
  if(ask==='rule'){const others=Object.keys(rules).filter(x=>x!==ch).map(x=>rules[x]);m=mk(rules[ch],[...extraR[ch],others[0]],()=>others[1]);prompt=`${intro} Which function ${V('N')} gives the new cost?`}
  else{m=mk(descs[ch],[...extraD[ch],descs[ch==='up'?'down':'up']],()=>'a reflection in the x-axis');prompt=`${intro} How is the graph of the new cost function related to the graph of ${V('C')}?`}
  const explain={up:`A higher setup fee raises every cost by $${k}: ${fx('N')} = ${fx('C')} + ${k} = ${linE(M,1,B+k)}. Adding outside the function is ${descs.up}.`,
    down:`A lower setup fee lowers every cost by $${k}: ${fx('N')} = ${fx('C')} − ${k} = ${linE(M,1,B-k)}. Subtracting outside the function is ${descs.down}.`,
    double:`Doubling every price doubles every cost: ${fx('N')} = 2${fx('C')} = 2(${M}${V('x')} + ${B}) = ${linE(2*M,1,2*B)}. Multiplying the output by 2 is ${descs.double}.`,
    half:`Halving every price halves every cost: ${fx('N')} = ${frHTML(1,2)}${fx('C')} = ${linE(M/2,1,B/2)}. Multiplying the output by ${frHTML(1,2)} is ${descs.half}.`}[ch];
  const nf={up:x=>M*x+B+k,down:x=>M*x+B-k,double:x=>2*(M*x+B),half:x=>(M*x+B)/2}[ch];
  return{skill:'Transformations in context',prompt,vis:{type:'graph',win:[0,10,0,niceCeil(Math.max(2*(M*10+B),M*10+B+k))],xTitle:c.item,yTitle:'cost ($)',items:[Gfn(x=>M*x+B,'curve',0,10)],reveal:[Gfn(nf,'curve2',0,10)]},...m,explain};
}

/* ============ 3.8 Absolute Value ============ */
function s8_vertex(){
  const a=pick([1,-1,2,-2,.5]);let h,k;do{h=nz(-5,5);k=nz(-5,5)}while(Math.abs(h)===Math.abs(k));
  const m=mk(ptH(h,k),[ptH(-h,k),ptH(k,h),ptH(h,-k)],()=>ptH(h+nz(-2,2),k));
  const f=x=>a*Math.abs(x-h)+k;
  return{skill:'Vertex of an absolute value function',prompt:`What is the <b>vertex</b> of the graph of ${gAbs(a,h,k)}?`,
    vis:{type:'card',title:'Vertex form',big:`${fx('g')} = ${V('a')}|${V('x')} − ${V('h')}| + ${V('k')}`,body:'The vertex (h, k) is the point where the V changes direction.'},
    rvis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f)],reveal:[Gpt(h,k,`vertex ${ptH(h,k)}`,'pdot',{dy:a>0?20:-12})]},
    ...m,explain:`Compare with ${V('a')}|${V('x')} − ${V('h')}| + ${V('k')}. ${absIn(h)} means ${V('h')} = ${sn(h)}${h<0?`, because ${V('x')} + ${Math.abs(h)} = ${V('x')} − (${sn(h)})`:''}. The number outside is ${V('k')} = ${sn(k)}. So the vertex is ${ptH(h,k)}.`};
}
function s8_graphEq(){
  const a=pick([1,-1,2,-2]);let h,k;do{h=nz(-4,4);k=R(-4,4)}while(Math.abs(h)===Math.abs(k));const f=x=>a*Math.abs(x-h)+k;
  const m=mk(gAbs(a,h,k),[gAbs(a,-h,k),gAbs(-a,h,k),gAbs(a,k,h)],()=>gAbs(a,h,k+nz(-2,2)));
  return{skill:'Absolute value equation from a graph',prompt:`Which equation matches this graph?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f)],reveal:[Gpt(h,k,`vertex ${ptH(h,k)}`,'pdot',{dy:a>0?20:-12}),Gseg(h,k,h+1,k,'tri'),Gseg(h+1,k,h+1,k+a,'tri')]},
    ...m,explain:`The vertex is ${ptH(h,k)}, so ${V('h')} = ${sn(h)} and ${V('k')} = ${sn(k)}. The graph opens ${a>0?'up':'down'}. From the vertex, moving 1 right goes ${a>0?'up':'down'} ${Math.abs(a)}, so ${V('a')} = ${sn(a)}. The equation is ${gAbs(a,h,k)}.`};
}
function s8_describe(){
  const h=nz(-5,5),k=nz(-5,5),refl=Math.random()<.35;
  const hs=n=>`${unitsW(n)} ${n>0?'right':'left'}`,vs=n=>`${unitsW(n)} ${n>0?'up':'down'}`;
  const pre=refl?'Reflect in the x-axis, then translate ':'Translate ';
  const d=(p,q)=>`${pre}${hs(p)} and ${vs(q)}.`;
  const m=mk(d(h,k),[d(-h,k),d(h,-k),d(-h,-k)],()=>d(h,k+(k===-1?2:1)));
  const a=refl?-1:1;const f0=x=>Math.abs(x),g=x=>a*Math.abs(x-h)+k;
  return{skill:'Transformations of |x|',prompt:`How is the graph of ${gAbs(a,h,k)} related to the graph of ${fx()} = |${V('x')}|?`,
    vis:{type:'graph',win:[-8,8,-8,8],items:[Gfn(f0),lbl(f0,'f','')],reveal:[Gfn(g,'curve2'),Gpt(h,k,ptH(h,k)),Gseg(0,0,h,k,'guide')]},
    ...m,explain:`${absIn(h)} shifts the graph ${hs(h)}; inside the bars, the shift is opposite to the sign. The ${k>0?'+':'−'} ${Math.abs(k)} outside shifts it ${vs(k)}.${refl?' The negative sign in front reflects it in the x-axis, so it opens down.':''} The vertex moves from (0, 0) to ${ptH(h,k)}.`};
}
function s8_range(){
  const a=pick([1,-1,2,-2,.5]);let h,k;do{h=R(-4,4);k=nz(-4,4)}while(h===k);const f=x=>a*Math.abs(x-h)+k;const ask=Math.random()<.7?'range':'domain';
  const up=a>0;let m,reveal,explain;
  if(ask==='range'){
    m=mk(`${V('y')} ${up?'≥':'≤'} ${sn(k)}`,[`${V('y')} ${up?'≤':'≥'} ${sn(k)}`,`${V('y')} ${up?'≥':'≤'} ${sn(h)}`,'all real numbers'],()=>`${V('x')} ≥ ${sn(h)}`);
    reveal=[Gseg(0,k,0,up?7:-7,'band'),Gseg(-7,k,7,k,'guide'),Gpt(h,k,`vertex ${ptH(h,k)}`,'pdot',{dy:up?20:-12})];
    explain=`The vertex ${ptH(h,k)} is the ${up?'lowest':'highest'} point, and the graph goes ${up?'up':'down'} forever on both sides. So ${V('y')} takes every value ${up?'at or above':'at or below'} ${sn(k)}: ${V('y')} ${up?'≥':'≤'} ${sn(k)}.`;
  }else{
    m=mk('all real numbers',[`${V('x')} ≥ ${sn(h)}`,`${V('y')} ${up?'≥':'≤'} ${sn(k)}`,`${V('x')} ≤ ${sn(h)}`],()=>`${V('x')} ≥ ${sn(k)}`);
    reveal=[Gseg(-7,0,7,0,'band')];
    explain=`You can put any ${V('x')}-value into an absolute value expression, and the V keeps going left and right forever. So the domain is all real numbers. (${V('y')} ${up?'≥':'≤'} ${sn(k)} is the range.)`;
  }
  return{skill:'Domain & range of |x| graphs',prompt:`What is the <b>${ask}</b> of ${gAbs(a,h,k)}?`,vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f)],reveal},...m,explain};
}
function s8_word_thermo(){
  const T=pick([68,70,72,74]),d=R(2,5);const f=x=>Math.abs(x-T);
  const m=mk(`${T-d} °F and ${T+d} °F`,[`${T+d} °F only`,`${T-d} °F only`,`${d} °F and ${sn(-d)} °F`],()=>`${T} °F only`);
  return{skill:'Absolute value in context',prompt:`A thermostat is set to ${T} °F. The function ${fx('d','t')} = |${V('t')} − ${T}| gives how many degrees the room temperature ${V('t')} is from the setting. For which temperatures is ${fx('d','t')} = ${d}?`,
    vis:{type:'graph',win:[T-8,T+8,0,10],gx:1,lx:2,xTitle:'room temperature (°F)',yTitle:'degrees from setting',items:[Gfn(f)],reveal:[Gseg(T-8,d,T+8,d,'guide'),Gpt(T-d,d,`${T-d}`,'pdot',{anchor:'end',dx:-8}),Gpt(T+d,d,`${T+d}`,'pdot',{anchor:'start',dx:8})]},
    ...m,explain:`Being ${d} degrees from ${T} can mean ${d} below or ${d} above. Solve |${V('t')} − ${T}| = ${d}: ${V('t')} − ${T} = ${d} gives ${T+d}, and ${V('t')} − ${T} = −${d} gives ${T-d}. On the graph, the line ${V('y')} = ${d} meets the V twice.`};
}
function s8_word_bounce(){
  const h=R(3,7),a=pick([.5,1,2]);const f=x=>a*Math.abs(x-h);
  const m=mk(ptH(h,0),[ptH(0,h),ptH(-h,0),ptH(0,a*h)],()=>ptH(h+1,0));
  return{skill:'Absolute value in context',prompt:`A pool ball rolls toward the bottom cushion of a table, bounces off it, and rolls away. Its path is modeled by ${V('y')} = ${absE(a,h,0)}, where the cushion lies along the x-axis and units are feet. At what point does the ball hit the cushion?`,
    vis:{type:'graph',win:[0,10,0,niceCeil(a*Math.max(h,10-h))],gx:1,xTitle:'feet along the table',yTitle:'feet from cushion',items:[Gfn(f,'curve',0,10)],reveal:[Gpt(h,0,ptH(h,0),'pdot',{anchor:'start',dx:8,dy:-10})]},
    ...m,explain:`The ball hits the cushion where its path changes direction, which is the vertex. For ${V('y')} = ${absE(a,h,0)}, the vertex is ${ptH(h,0)}. It is on the x-axis, which is the cushion.`};
}
const SEC={
  '3.1':{name:'Functions',skills:'Relations, vertical line test, domain and range, independent and dependent variables',color:'var(--s1)',gens:[c_relations,c_vlt,c_domainRange,s1_pairsDR],word:[s1_word_vars,s1_word_domain]},
  '3.2':{name:'Characteristics of Functions',skills:'Intercepts, maximum and minimum, increasing and decreasing, positive and negative, end behavior',color:'var(--s2)',gens:[c_intercepts,c_maxmin,c_incdec,s2_posneg,s2_endBehavior],word:[s2_word_flight]},
  '3.3':{name:'Linear Functions',skills:'Linear or nonlinear from tables and equations, discrete and continuous domains',color:'var(--s3)',gens:[s3_tableLinear,s3_eqLinear,s3_discreteGraph],word:[s3_word_discrete,s3_word_pattern]},
  '3.4':{name:'Function Notation',skills:'Evaluate f(a), solve f(x) = k, read graphs and tables, interpret f(a) = b',color:'var(--s4)',gens:[n_eval,n_readGraph,n_solveGraph,n_solveAlg,n_table,n_subst],word:[n_interpret,s4_word_rule]},
  '3.5':{name:'Standard Form',skills:'Intercepts of Ax + By = C, horizontal and vertical lines, rewriting equations',color:'var(--s5)',gens:[s5_intercepts,s5_graphMatch,s5_hv,s5_toSlope],word:[s5_word_budget]},
  '3.6':{name:'Slope-Intercept Form',skills:'Slope, y-intercept, y = mx + b from graphs and tables, parallel and perpendicular lines',color:'var(--s6)',gens:[l_slopeGraph,l_yintGraph,l_eqGraph,l_slope2pts,l_table,l_parallel],word:[l_word]},
  '3.7':{name:'Transformations of Linear Functions',skills:'Translations, reflections, stretches and shrinks',color:'var(--s7)',gens:[s7_describe,s7_graph,s7_rule],word:[s7_word]},
  '3.8':{name:'Graphing Absolute Value Functions',skills:'Vertex, g(x) = a|x − h| + k, transformations of |x|, domain and range',color:'var(--s8)',gens:[s8_vertex,s8_graphEq,s8_describe,s8_range],word:[s8_word_thermo,s8_word_bounce]}
};
return SEC;
})();
/* ============ CHAPTER 4 ============ */
const CH4=(()=>{
/* ============ Chapter 4 helpers ============ */
const SL=[[1,1],[2,1],[3,1],[4,1],[-1,1],[-2,1],[-3,1],[-4,1],[1,2],[-1,2],[3,2],[-3,2],[1,3],[-1,3],[2,3],[-2,3]];
const coefS=(n,d)=>{const[p,q]=frac(n,d);const a=Math.abs(p);return(p<0?MINUS:'')+(q===1?(a===1?'':String(a)):frHTML(a,q))};
const subH=(v,c)=>c===0?V(v):`${V(v)} ${c>0?'−':'+'} ${Math.abs(c)}`;
const psH=(n,d,x1,y1)=>{const c=coefS(n,d);const inner=x1===0?V('x'):(c===''?subH('x',x1):`(${subH('x',x1)})`);return`${subH('y',y1)} = ${c}${inner}`};
const PSF=`${V('y')} − ${V('y')}<sub>1</sub> = ${V('m')}(${V('x')} − ${V('x')}<sub>1</sub>)`;
const fxEq=(n,d,b,f='f')=>`${fx(f)} = ${linE(n,d,b)}`;
const ltH=(v,c)=>`${V(v)} &lt; ${sn(c)}`,leH=(v,c)=>`${V(v)} ≤ ${sn(c)}`,gtH=(v,c)=>`${V(v)} &gt; ${sn(c)}`,geH=(v,c)=>`${V(v)} ≥ ${sn(c)}`;
const pwH=(lhs,rows)=>`<span class="pw"><span>${lhs} =</span><span class="pw-b" style="font-size:${(1.2+rows.length*.62).toFixed(2)}em">{</span><span class="pw-r">${rows.map(([e,c])=>`<span>${e}, &nbsp;if ${c}</span>`).join('')}</span></span>`;
const ord=n=>{const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])};
function slopeTri(x1,y1,run,rise,o={}){
  const x2=x1+run;
  return[Gseg(x1,y1,x2,y1,'tri'),Gseg(x2,y1,x2,y1+rise,'tri'),
    Gtxt(x1+run/2,y1,`run ${sn(run)}`,{cls:'accent',dy:rise>0?17:-9}),
    Gtxt(x2,y1+rise/2,`rise ${sn(rise)}`,{cls:'accent',dx:8,dy:4,anchor:'start',...o})];
}
function fitStats(pts){const n=pts.length;let mx=0,my=0;for(const[x,y]of pts){mx+=x;my+=y}mx/=n;my/=n;let sxx=0,syy=0,sxy=0;for(const[x,y]of pts){sxx+=(x-mx)**2;syy+=(y-my)**2;sxy+=(x-mx)*(y-my)}const m=sxy/sxx;return{m,b:my-m*mx,r:syy?sxy/Math.sqrt(sxx*syy):0}}
const gauss=()=>{let u=0;while(!u)u=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*Math.random())};
function scatter(n,fn,sd,x0,x1,y0,y1){const pts=[];const pad=(y1-y0)*.03;for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.5+(Math.random()-.5)*.8)/n;let y=fn(x)+gauss()*sd;y=Math.max(y0+pad,Math.min(y1-pad,y));pts.push([Math.round(x*10)/10,Math.round(y*10)/10])}return pts}
const dots=pts=>pts.map(([x,y])=>Gpt(x,y,null,'dot'));
const mapPts=(pts,xr,yr,dx=10,dy=10)=>pts.map(([x,y])=>[xr[0]+x/dx*(xr[1]-xr[0]),yr[0]+y/dy*(yr[1]-yr[0])]);

/* ============ 4.1 Slope-Intercept Form ============ */
function s1_graph(){
  const[n,d]=pick(SL.filter(s=>Math.abs(s[0])<=3&&s[1]<=2)),b=nz(-4,4);const f=x=>n/d*x+b;
  const m=mk(yEq(n,d,b),[yEq(n,d,-b),yEq(-n,d,b),yEq(d,n,b),yEq(b,1,n)],()=>yEq(n,d,b+nz(-2,2)));
  return{skill:'Slope-intercept form from a graph',prompt:`Which equation in <b>slope-intercept form</b> represents this line?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f),Gpt(0,b,null,'dot'),Gpt(d,b+n,null,'dot')],reveal:[Gpt(0,b,ptH(0,b),'pdot',{anchor:'end',dx:-9}),...slopeTri(0,b,d,n)]},
    ...m,explain:`Find ${V('b')} first: the line crosses the y-axis at ${ptH(0,b)}, so ${V('b')} = ${sn(b)}. From there, move to the next marked point: right ${d} and ${n>0?'up':'down'} ${Math.abs(n)}. So ${V('m')} = ${fracH(n,d)}, and the equation is ${yEq(n,d,b)}.`};
}
function s1_slopePt(){
  let n,d,x0,b,y0;do{[n,d]=pick(SL);x0=d*nz(-4,4);b=R(-8,8);y0=n/d*x0+b}while(Math.abs(y0)>10||y0===0||y0===b);
  const mx=n/d*x0;
  const m=mk(yEq(n,d,b),[yEq(n,d,y0+mx),yEq(n,d,y0),yEq(n,d,-b),yEq(d,n,b)],()=>yEq(n,d,b+nz(-3,3)));
  return{skill:'Slope and a point',prompt:`Write an equation in slope-intercept form of the line that passes through ${ptH(x0,y0)} and has a slope of ${fracH(n,d)}.`,
    vis:{type:'card',title:'Slope-intercept form',big:`${V('y')} = ${V('m')}${V('x')} + ${V('b')}`,body:'You know m. Substitute the point for x and y, then solve for b.'},
    rvis:{type:'graph',win:[-10,10,-10,10],items:[Gfn(x=>n/d*x+b),Gpt(x0,y0,ptH(x0,y0),'dot')],reveal:[Gpt(0,b,ptH(0,b),'pdot',{anchor:n/d>0?'end':'start',dx:n/d>0?-9:9})]},
    ...m,explain:`Substitute ${V('m')} = ${fracH(n,d)}, ${V('x')} = ${sn(x0)} and ${V('y')} = ${sn(y0)} into ${V('y')} = ${V('m')}${V('x')} + ${V('b')}: ${sn(y0)} = ${fracH(n,d)}(${sn(x0)}) + ${V('b')}, so ${sn(y0)} = ${sn(mx)} + ${V('b')} and ${V('b')} = ${sn(b)}. The equation is ${yEq(n,d,b)}.`};
}
function s1_twoPts(){
  let n,d,b,x1,x2,y1,y2,g=0;
  do{[n,d]=pick(SL);b=R(-9,9);x1=d*R(-4,4);x2=d*R(-4,4);y1=n/d*x1+b;y2=n/d*x2+b;g++}while(g<300&&(x1===x2||Math.abs(y1)>11||Math.abs(y2)>11||Math.abs(x2-x1)>9||Math.abs(x1)>9||Math.abs(x2)>9));
  const dy=y2-y1,dx=x2-x1,mx=n/d*x1;
  const m=mk(yEq(n,d,b),[yEq(n,d,y1+mx),yEq(n,d,y1),yEq(d,n,b),yEq(-n,d,b)],()=>yEq(n,d,b+nz(-3,3)));
  return{skill:'Two points',prompt:`Write an equation in slope-intercept form of the line that passes through ${ptH(x1,y1)} and ${ptH(x2,y2)}.`,
    vis:{type:'card',title:'Step 1: slope',big:`${V('m')} = ${frHTML(`${V('y')}<sub>2</sub> − ${V('y')}<sub>1</sub>`,`${V('x')}<sub>2</sub> − ${V('x')}<sub>1</sub>`)}`,body:'Step 2: substitute one point into y = mx + b to find b.'},
    rvis:{type:'graph',win:[-10,10,-12,12],items:[Gfn(x=>n/d*x+b),Gpt(x1,y1,ptH(x1,y1),'dot'),Gpt(x2,y2,ptH(x2,y2),'dot')],reveal:[Gpt(0,b,ptH(0,b),'pdot',{anchor:n/d>0?'end':'start',dx:n/d>0?-9:9})]},
    ...m,explain:`Slope: ${V('m')} = ${frHTML(`${sn(y2)} − ${par(y1)}`,`${sn(x2)} − ${par(x1)}`)} = ${frHTML(sn(dy),sn(dx))} = ${fracH(n,d)}. Substitute ${ptH(x1,y1)}: ${sn(y1)} = ${fracH(n,d)}(${sn(x1)}) + ${V('b')}, so ${sn(y1)} = ${sn(mx)} + ${V('b')} and ${V('b')} = ${sn(b)}. The equation is ${yEq(n,d,b)}.`};
}
const W41=[
  {s:(M,x,y)=>`A pool is being filled with water at a rate of ${M} gallons per minute. After ${x} minutes, the pool holds ${y} gallons.`,dec:false,M:()=>pick([5,6,8,10,12]),B:()=>10*R(4,25),u:'minute',fmt:v=>`${v} gallons`,xT:'time (min)',yT:'water (gal)',def:'the amount of water <i>y</i> (in gallons) in the pool after <i>x</i> minutes',start:'the amount of water in the pool when filling started',pq:x=>`How much water will the pool hold after ${x} minutes?`},
  {s:(M,x,y)=>`You buy a $${M} lunch every school day with a gift card. After ${x} days, the card has $${y} left.`,dec:true,M:()=>pick([5,6,8]),B:()=>pick([90,100,120,150]),u:'day',fmt:v=>`$${v}`,xT:'school days',yT:'balance ($)',def:'the balance <i>y</i> (in dollars) on the card after <i>x</i> days',start:'the starting balance on the gift card',pq:x=>`How much will be left on the card after ${x} days?`},
  {s:(M,x,y)=>`A sunflower grows ${M} centimeters each week. After ${x} weeks, it is ${y} centimeters tall.`,dec:false,M:()=>pick([3,4,5,6]),B:()=>R(5,20),u:'week',fmt:v=>`${v} cm`,xT:'weeks',yT:'height (cm)',def:'the height <i>y</i> (in centimeters) of the sunflower after <i>x</i> weeks',start:'the height of the sunflower when it was first measured',pq:x=>`How tall will the sunflower be after ${x} weeks?`},
  {s:(M,x,y)=>`A hiker walks down a trail, dropping ${M} feet in elevation each minute. After ${x} minutes, she is at an elevation of ${y} feet.`,dec:true,M:()=>pick([10,15,20,25]),B:()=>100*R(20,40),u:'minute',fmt:v=>`${v} ft`,xT:'time (min)',yT:'elevation (ft)',def:'the hiker’s elevation <i>y</i> (in feet) after <i>x</i> minutes',start:'the elevation where the hiker started',pq:x=>`What will her elevation be after ${x} minutes?`},
  {s:(M,x,y)=>`A new video channel gains ${M} subscribers each day. After ${x} days, it has ${y} subscribers.`,dec:false,M:()=>pick([12,15,20,25]),B:()=>R(30,120),u:'day',fmt:v=>`${v} subscribers`,xT:'days',yT:'subscribers',def:'the number of subscribers <i>y</i> after <i>x</i> days',start:'the number of subscribers the channel had at the start',pq:x=>`How many subscribers will the channel have after ${x} days?`}
];
function s1_word(){
  const c=pick(W41),M=c.M(),B=c.B(),s=c.dec?-M:M;
  const xmax=c.dec?Math.min(20,Math.floor(B/M)):(c.u==='minute'?20:12);
  const x1=R(2,Math.floor(xmax/2)),y1=B+s*x1;const ask=pick(['eq','start','predict']);
  const intro=c.s(M,x1,y1),eq=yEq(s,1,B);
  const work=`The rate is the slope, so ${V('m')} = ${sn(s)}${c.dec?' (negative because the amount goes down)':''}. Use the point ${ptH(x1,y1)} to find ${V('b')}: ${y1} = ${sn(s)}(${x1}) + ${V('b')}, so ${V('b')} = ${y1} ${s>0?'−':'+'} ${M*x1} = ${B}.`;
  const reveal=[Gpt(0,B,`(0, ${B})`,'pdot',{anchor:'start',dx:10,dy:c.dec?18:-10})];
  let m,prompt,explain;
  if(ask==='eq'){
    prompt=`${intro} Write an equation that represents ${c.def}.`;
    m=mk(eq,[yEq(s,1,y1),yEq(-s,1,B),yEq(s,1,y1+s*x1),yEq(B,1,s)],()=>yEq(s,1,B+M*nz(-2,2)));
    explain=`${work} The equation is ${eq}.`;
  }else if(ask==='start'){
    prompt=`${intro} What was ${c.start}?`;
    m=mk(c.fmt(B),[c.fmt(y1),c.fmt(y1+s*x1),c.fmt(M*x1)],()=>c.fmt(B+M*nz(-2,2)));
    explain=`The starting amount is the value of ${V('y')} when ${V('x')} = 0, which is the y-intercept. ${work} So the start was ${c.fmt(B)}.`;
  }else{
    const x3=Math.min(xmax,x1+R(2,5)),val=B+s*x3;
    prompt=`${intro} ${c.pq(x3)}`;
    m=mk(c.fmt(val),[c.fmt(y1+s*x3),c.fmt(M*x3),c.fmt(B+s*(x3-x1))],()=>c.fmt(val+M*nz(-2,2)));
    reveal.push(Gpt(x3,val,`(${x3}, ${val})`,'pdot',{anchor:'end',dx:-8,dy:c.dec?-10:-10}));
    explain=`${work} So ${eq}. Substitute ${V('x')} = ${x3}: ${V('y')} = ${sn(s)}(${x3}) + ${B} = ${val}.`;
  }
  const yTop=niceCeil(Math.max(B,B+s*xmax)*1.12);
  return{skill:'Writing linear models',prompt,vis:{type:'graph',win:[0,xmax,0,yTop],xTitle:c.xT,yTitle:c.yT,items:[Gfn(x=>B+s*x,'curve',0,xmax),Gpt(x1,y1,`(${x1}, ${y1})`,'dot',{anchor:'start',dx:9,dy:c.dec?-10:18})],reveal},...m,explain};
}

/* ============ 4.2 Point-Slope Form ============ */
function s2_ps(){
  let n,d,x1,y1;do{[n,d]=pick(SL);x1=nz(-7,7);y1=nz(-9,9)}while(Math.abs(x1)===Math.abs(y1));
  const m=mk(psH(n,d,x1,y1),[psH(n,d,-x1,-y1),psH(n,d,y1,x1),psH(-n,d,x1,y1),psH(n,d,x1,-y1)],()=>psH(n,d,x1+nz(-2,2),y1));
  return{skill:'Point-slope form',prompt:`Write in <b>point-slope form</b> an equation of the line that passes through ${ptH(x1,y1)} with slope ${fracH(n,d)}.`,
    vis:{type:'card',title:'Point-slope form',big:PSF,body:'(x₁, y₁) is a point on the line and m is the slope.'},
    rvis:{type:'graph',win:[-10,10,-10,10],items:[Gfn(x=>y1+n/d*(x-x1)),Gpt(x1,y1,ptH(x1,y1),'dot')],reveal:slopeTri(x1,y1,d,n)},
    ...m,explain:`Substitute ${V('m')} = ${fracH(n,d)}, ${V('x')}<sub>1</sub> = ${sn(x1)} and ${V('y')}<sub>1</sub> = ${sn(y1)}: ${V('y')} − ${par(y1)} = ${fracH(n,d)}(${V('x')} − ${par(x1)}). This simplifies to ${psH(n,d,x1,y1)}.${(x1<0||y1<0)?' Subtracting a negative number is the same as adding.':' The signs inside are opposite to the signs of the point.'}`};
}
function s2_twoPts(){
  let n,d,x1,y1,k,x2,y2;do{[n,d]=pick(SL);x1=R(-6,6);y1=R(-8,8);k=pick([1,2,-1,-2]);x2=x1+d*k;y2=y1+n*k}while(Math.abs(x2)>9||Math.abs(y2)>9||(x1===0&&y1===0)||x1===0||y1===0);
  const m=mk(psH(n,d,x1,y1),[psH(d,n,x1,y1),psH(-n,d,x1,y1),psH(n,d,-x1,-y1),psH(n,d,x2,y1)],()=>psH(n,d,x1,y1+nz(-2,2)));
  return{skill:'Point-slope form from two points',prompt:`Which equation in point-slope form represents the line through ${ptH(x1,y1)} and ${ptH(x2,y2)}?`,
    vis:{type:'card',title:'Two steps',big:PSF,body:'1. Find the slope. 2. Substitute the slope and one of the points.'},
    rvis:{type:'graph',win:[-10,10,-10,10],items:[Gfn(x=>y1+n/d*(x-x1)),Gpt(x1,y1,ptH(x1,y1),'dot'),Gpt(x2,y2,ptH(x2,y2),'dot')],reveal:[]},
    ...m,explain:`Slope: ${V('m')} = ${frHTML(`${sn(y2)} − ${par(y1)}`,`${sn(x2)} − ${par(x1)}`)} = ${frHTML(sn(y2-y1),sn(x2-x1))} = ${fracH(n,d)}. Using ${ptH(x1,y1)} gives ${psH(n,d,x1,y1)}. Using the other point gives ${psH(n,d,x2,y2)}, which describes the same line.`};
}
function s2_graph(){
  let n,d,x1,y1;do{[n,d]=pick(SL.filter(s=>Math.abs(s[0])<=3&&s[1]<=2));x1=nz(-4,4);y1=nz(-4,4)}while(Math.abs(x1+d)>6||Math.abs(y1+n)>6||Math.abs(x1)===Math.abs(y1));
  const f=x=>y1+n/d*(x-x1);
  const m=mk(psH(n,d,x1,y1),[psH(n,d,-x1,-y1),psH(-n,d,x1,y1),psH(d,n,x1,y1),psH(n,d,y1,x1)],()=>psH(n,d,x1,y1+nz(-2,2)));
  return{skill:'Point-slope form from a graph',prompt:`Which equation in point-slope form represents this line?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f),Gpt(x1,y1,ptH(x1,y1),'pdot',{anchor:n/d>0?'end':'start',dx:n/d>0?-9:9}),Gpt(x1+d,y1+n,null,'dot')],reveal:slopeTri(x1,y1,d,n)},
    ...m,explain:`Start at the labeled point ${ptH(x1,y1)}. Moving to the next point is right ${d} and ${n>0?'up':'down'} ${Math.abs(n)}, so ${V('m')} = ${fracH(n,d)}. Substitute into ${PSF}: ${psH(n,d,x1,y1)}.`};
}
function s2_toSI(){
  let n,d,x1,y1,b;do{[n,d]=pick(SL);x1=d*nz(-4,4);y1=nz(-8,8);b=y1-n/d*x1}while(Math.abs(b)>15||b===0);
  const mx=n/d*x1;
  const m=mk(yEq(n,d,b),[yEq(n,d,y1+mx),yEq(n,d,-mx-y1),yEq(n,d,y1-x1),yEq(-n,d,b)],()=>yEq(n,d,b+nz(-3,3)));
  return{skill:'Point-slope to slope-intercept',prompt:`Write ${psH(n,d,x1,y1)} in <b>slope-intercept form</b>.`,
    vis:{type:'card',title:'Goal',big:`${V('y')} = ${V('m')}${V('x')} + ${V('b')}`,body:'Distribute, then get y by itself.'},
    rvis:{type:'graph',win:[-10,10,-16,16],items:[Gfn(x=>n/d*x+b),Gpt(x1,y1,ptH(x1,y1),'dot')],reveal:[Gpt(0,b,ptH(0,b),'pdot',{anchor:n/d>0?'end':'start',dx:n/d>0?-9:9})]},
    ...m,explain:`Distribute ${fracH(n,d)} to both terms: ${subH('y',y1)} = ${linE(n,d,-mx)}. Then ${y1>0?'add':'subtract'} ${Math.abs(y1)} ${y1>0?'to':'from'} both sides: ${yEq(n,d,b)}.`};
}
function s2_fvals(){
  let n,d,a,c,b,p,q;do{[n,d]=pick(SL);a=d*R(-4,4);c=a+d*pick([1,2,3]);b=R(-8,8);p=n/d*a+b;q=n/d*c+b}while(Math.abs(p)>15||Math.abs(q)>15||a===0);
  const m=mk(fxEq(n,d,b),[fxEq(d,n,b),fxEq(n,d,p),fxEq(-n,d,b),fxEq(n,d,p+n/d*a)],()=>fxEq(n,d,b+nz(-3,3)));
  return{skill:'Linear function from two values',prompt:`Write a linear function ${V('f')} with ${F('f',sn(a))} = ${sn(p)} and ${F('f',sn(c))} = ${sn(q)}.`,
    vis:{type:'table',head:[V('x'),fx()],xs:[a,c],ys:[p,q],hl:[0,1],note:'Each function value is a point (x, f(x)) on the line.',revNote:`Points ${ptH(a,p)} and ${ptH(c,q)}. Slope = ${frHTML(sn(q-p),sn(c-a))} = ${fracH(n,d)}.`},
    ...m,explain:`${F('f',sn(a))} = ${sn(p)} means the point ${ptH(a,p)} is on the line, and likewise ${ptH(c,q)}. Slope = ${frHTML(`${sn(q)} − ${par(p)}`,`${sn(c)} − ${par(a)}`)} = ${fracH(n,d)}. Point-slope form: ${psH(n,d,a,p)}. Solve for ${V('y')}: ${V('y')} = ${linE(n,d,b)}, so ${fxEq(n,d,b)}.`};
}
const W42=[
  {s:(a,p,c,q)=>`A bowling alley charges a shoe rental fee plus a price for each game. Bowling ${a} games costs $${p}, and bowling ${c} games costs $${q}.`,M:()=>pick([4,5,6]),B:()=>pick([3,4,5]),dec:false,xs:()=>[R(1,3),R(4,7)],xd:'the number of games <i>x</i>',yd:'the total cost <i>y</i> (in dollars)',xT:'games',yT:'cost ($)',fmt:v=>`$${v}`,rate:M=>`Each game costs $${M}.`,start:B=>`Shoe rental costs $${B}.`,pq:x=>`How much does it cost to bowl ${x} games?`},
  {s:(a,p,c,q)=>`An oven heats up at a constant rate. After ${a} minutes, it is ${p}°F. After ${c} minutes, it is ${q}°F.`,M:()=>pick([25,30,35,40]),B:()=>pick([68,70,72,75]),dec:false,xs:()=>[R(1,3),R(5,8)],xd:'the time <i>x</i> (in minutes)',yd:'the temperature <i>y</i> (in °F)',xT:'time (min)',yT:'temperature (°F)',fmt:v=>`${v}°F`,rate:M=>`The temperature rises ${M}°F each minute.`,start:B=>`The oven was ${B}°F when it was turned on.`,pq:x=>`What will the temperature be after ${x} minutes?`},
  {s:(a,p,c,q)=>`A candle burns at a constant rate. After ${a} hours, it is ${p} centimeters tall. After ${c} hours, it is ${q} centimeters tall.`,M:()=>pick([1,2,3]),B:()=>R(22,30),dec:true,xs:()=>[R(1,3),R(4,6)],xd:'the time <i>x</i> (in hours)',yd:'the height <i>y</i> (in centimeters)',xT:'time (h)',yT:'height (cm)',fmt:v=>`${v} cm`,rate:M=>`The candle gets ${M} cm shorter each hour.`,start:B=>`The candle was ${B} cm tall before it was lit.`,pq:x=>`How tall will the candle be after ${x} hours?`},
  {s:(a,p,c,q)=>`Concert tickets are selling at a steady rate. On day ${a} of sales, ${p} tickets are left. On day ${c}, ${q} tickets are left.`,M:()=>pick([20,25,30,40]),B:()=>100*R(8,12),dec:true,xs:()=>[R(2,5),R(8,12)],xd:'the day of sales <i>x</i>',yd:'the number of tickets left <i>y</i>',xT:'day',yT:'tickets left',fmt:v=>`${v} tickets`,rate:M=>`${M} tickets are sold each day.`,start:B=>`There were ${B} tickets for sale at the start.`,pq:x=>`How many tickets will be left on day ${x}?`},
  {s:(a,p,c,q)=>`An electrician charges a service fee plus an hourly rate. A ${a}-hour job costs $${p}, and a ${c}-hour job costs $${q}.`,M:()=>5*R(12,18),B:()=>5*R(8,16),dec:false,xs:()=>[R(1,3),R(4,7)],xd:'the number of hours <i>x</i>',yd:'the total cost <i>y</i> (in dollars)',xT:'hours',yT:'cost ($)',fmt:v=>`$${v}`,rate:M=>`The electrician charges $${M} per hour.`,start:B=>`The service fee is $${B}.`,pq:x=>`How much does a ${x}-hour job cost?`}
];
function s2_word(){
  const c=pick(W42),M=c.M(),B=c.B(),s=c.dec?-M:M;const[a,cc]=c.xs();const p=B+s*a,q=B+s*cc;
  const ask=pick(['eq','rate','start','predict']);const intro=c.s(a,p,cc,q);
  const work=`Slope: ${V('m')} = ${frHTML(`${q} − ${p}`,`${cc} − ${a}`)} = ${frHTML(sn(q-p),cc-a)} = ${sn(s)}. Point-slope form with ${ptH(a,p)}: ${psH(s,1,a,p)}, which simplifies to ${yEq(s,1,B)}.`;
  const xmax=niceCeil(cc+3),yTop=niceCeil(Math.max(B,B+s*xmax,q)*1.12);
  const reveal=[Gfn(x=>B+s*x,'curve',0,xmax),Gpt(0,B,`(0, ${B})`,'pdot',{anchor:'start',dx:10,dy:c.dec?18:-10})];
  let m,prompt,explain;
  if(ask==='eq'){
    prompt=`${intro} Write an equation that represents ${c.yd} for ${c.xd}.`;
    m=mk(yEq(s,1,B),[yEq(s,1,p),yEq(-s,1,B),yEq(B,1,s),yEq(s,1,p+s*a)],()=>yEq(s,1,B+nz(1,5)));
    explain=work;
  }else if(ask==='rate'){
    prompt=`${intro} What does the <b>slope</b> of the line through these points represent?`;
    m=mk(c.rate(M),[c.start(B),c.rate(Math.abs(q-p)),c.rate(B)],()=>c.rate(M+nz(1,4)));
    explain=`${work} The slope is the rate of change: ${c.rate(M)} ${c.start(B)} is what the y-intercept tells you.`;
  }else if(ask==='start'){
    prompt=`${intro} What does the <b>y-intercept</b> represent?`;
    m=mk(c.start(B),[c.rate(M),c.start(p),c.start(M)],()=>c.start(B+nz(1,5)));
    explain=`${work} The y-intercept is the value when ${V('x')} = 0: ${c.start(B)}`;
  }else{
    const x3=cc+R(1,3),val=B+s*x3;
    prompt=`${intro} ${c.pq(x3)}`;
    m=mk(c.fmt(val),[c.fmt(q+s),c.fmt(M*x3),c.fmt(p+s*x3)],()=>c.fmt(val+M*nz(-2,2)));
    reveal.push(Gpt(x3,val,`(${x3}, ${val})`,'pdot',{anchor:'end',dx:-8,dy:-10}));
    explain=`${work} Substitute ${V('x')} = ${x3}: ${V('y')} = ${sn(s)}(${x3}) + ${B} = ${val}.`;
  }
  return{skill:'Writing models from two points',prompt,vis:{type:'graph',win:[0,xmax,0,yTop],xTitle:c.xT,yTitle:c.yT,items:[Gpt(a,p,`(${a}, ${p})`,'dot',{anchor:'end',dx:-8,dy:-10}),Gpt(cc,q,`(${cc}, ${q})`,'dot',{anchor:'start',dx:9,dy:-10})],reveal},...m,explain};
}

/* ============ 4.3 Parallel & Perpendicular ============ */
function lineH(n,d,b,std){if(!std)return yEq(n,d,b);let A=-n,B=d,C=d*b;if(B<0){A=-A;B=-B;C=-C}if(A<0){A=-A;B=-B;C=-C}return stdH(A,B,C)}
function s3_identify(){
  const[n,d]=pick(SL.filter(s=>!(Math.abs(s[0])===1&&s[1]===1)));const ask=pick(['parallel','perpendicular']);
  const sl=ask==='parallel'?[[n,d],[n,d],pick([[-n,d],[d,n]])]:[[n,d],[-d,n],pick([[d,n],[-n,d]])];
  let bs;do{bs=[R(-6,6),R(-6,6),R(-6,6)]}while(new Set(bs).size<3);
  const order=shuffle([0,1,2]);const stdIdx=R(0,2);
  const lines=order.map((k,i)=>{const[p,q]=frac(sl[k][0],sl[k][1]);return{n:p,d:q,b:bs[i],k,std:i===stdIdx||Math.random()<.25}});
  const txt=lines.map(L=>lineH(L.n,L.d,L.b,L.std));
  const pos=[order.indexOf(0),order.indexOf(1)].sort((a,b)=>a-b);
  const pairTxt=p=>`Lines ${p[0]+1} and ${p[1]+1}`;
  const m=mk(pairTxt(pos),[[0,1],[0,2],[1,2]].map(pairTxt).concat(['None of them']),()=>'None of them');
  const slopes=lines.map((L,i)=>`Line ${i+1}: ${V('m')} = ${fracH(L.n,L.d)}`).join('; ');
  const cols=lines.map((L,i)=>pos.includes(i)?'curve2':'curve');
  const fns=lines.map(L=>x=>L.n/L.d*x+L.b);
  return{skill:'Identify parallel & perpendicular lines',prompt:`Which two lines are <b>${ask}</b>?`,
    vis:{type:'card',title:'The lines',big:`<span style="font-size:20px;line-height:1.9">${txt.map((t,i)=>`Line ${i+1}: ${t}`).join('<br>')}</span>`,body:'Compare the slopes. For Ax + By = C, the slope is −A/B.'},
    rvis:{type:'graph',win:[-7,7,-7,7],items:[...fns.map((f,i)=>Gfn(f,cols[i])),...fns.map((f,i)=>lbl(f,String(i+1),cols[i]==='curve2'?'accent':''))],reveal:[]},
    ...m,explain:`Find each slope. ${slopes}. ${ask==='parallel'?`Lines ${pos[0]+1} and ${pos[1]+1} have the <b>same slope</b> (and different y-intercepts), so they are parallel.`:`Lines ${pos[0]+1} and ${pos[1]+1} have slopes that are <b>negative reciprocals</b>: ${fracH(lines[pos[0]].n,lines[pos[0]].d)} × ${fracH(lines[pos[1]].n,lines[pos[1]].d)} = −1, so they are perpendicular.`} A slope that is only flipped, or only has its sign changed, does not count.`};
}
function thruLine(kind){
  let n,d,b,x0,y0,tn,td,b2,g=0;
  do{[n,d]=pick(SL);b=nz(-6,6);
    if(kind==='parallel'){tn=n;td=d;x0=d*R(-3,3)}else{[tn,td]=frac(-d,n);x0=td*R(-3,3)}
    y0=R(-7,7);b2=y0-tn/td*x0;g++}
  while(g<400&&(b2===b||Math.abs(b2)>12||!isInt(b2)||x0===0||Math.abs(x0)>9));
  const sgnErr=y0+tn/td*x0;
  const ds=kind==='parallel'?[yEq(n,d,sgnErr),yEq(n,d,b),yEq(-d,n,b2),yEq(n,d,y0)]:[yEq(n,d,b2),yEq(d,n,b2),yEq(-n,d,b2),yEq(tn,td,sgnErr)];
  const m=mk(yEq(tn,td,b2),ds,()=>yEq(tn,td,b2+nz(-3,3)));
  const explain=(kind==='parallel'?`Parallel lines have the <b>same slope</b>, so ${V('m')} = ${fracH(n,d)}.`:`Perpendicular lines have slopes that are <b>negative reciprocals</b>. Flip ${fracH(n,d)} and change its sign to get ${V('m')} = ${fracH(tn,td)}.`)
    +` Substitute ${ptH(x0,y0)} into ${V('y')} = ${V('m')}${V('x')} + ${V('b')}: ${sn(y0)} = ${fracH(tn,td)}(${sn(x0)}) + ${V('b')}, so ${sn(y0)} = ${sn(tn/td*x0)} + ${V('b')} and ${V('b')} = ${sn(b2)}. The equation is ${yEq(tn,td,b2)}.`;
  return{n,d,b,x0,y0,tn,td,b2,m,explain,vis:{type:'graph',win:[-10,10,-10,10],items:[Gfn(x=>n/d*x+b),Gpt(x0,y0,ptH(x0,y0))],reveal:[Gfn(x=>tn/td*x+b2,'curve2')]}};
}
function s3_parThru(){const t=thruLine('parallel');
  return{skill:'Parallel line through a point',prompt:`Write an equation of the line that passes through ${ptH(t.x0,t.y0)} and is <b>parallel</b> to ${yEq(t.n,t.d,t.b)}.`,vis:t.vis,...t.m,explain:t.explain}}
function s3_perpThru(){const t=thruLine('perpendicular');
  return{skill:'Perpendicular line through a point',prompt:`Write an equation of the line that passes through ${ptH(t.x0,t.y0)} and is <b>perpendicular</b> to ${yEq(t.n,t.d,t.b)}.`,vis:t.vis,...t.m,explain:t.explain}}
function s3_challenge(){
  const s=pick([2,3,4,5,6,7,8,9]),k=s*s,q=nz(-6,6),t=nz(-6,6);
  const ans=(p,r)=>`${V('p')} = ${p}, &nbsp;${V('r')} = ${r}`;const inv=x=>frHTML(1,x);
  const m=mk(ans(String(s),MINUS+inv(s)),[ans(String(k),MINUS+inv(k)),ans(String(s),inv(s)),ans(MINUS+s,inv(s)),ans(inv(s),MINUS+s)],()=>ans(String(s+1),MINUS+inv(s+1)));
  const c=(v)=>`${v>0?'+':'−'} ${Math.abs(v)}`;
  return{skill:'Perpendicular slopes (challenge)',prompt:`The graphs of ${V('y')} = ${V('p')}${V('x')} ${c(q)} and ${V('y')} = ${V('r')}${V('x')} ${c(t)} are <b>perpendicular</b>, ${V('p')} = −${k}${V('r')}, and ${V('p')} &gt; 0. Find ${V('p')} and ${V('r')}.`,
    vis:{type:'card',title:'Perpendicular slopes',big:`${V('m')}<sub>1</sub> · ${V('m')}<sub>2</sub> = −1`,body:'Use this fact together with the other two facts you are given.'},
    rvis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(x=>s*x+q),Gfn(x=>-x/s+t,'curve2')],reveal:[]},
    ...m,explain:`Perpendicular slopes multiply to −1, so ${V('p')}${V('r')} = −1. Substitute ${V('p')} = −${k}${V('r')}: −${k}${V('r')}<sup>2</sup> = −1, so ${V('r')}<sup>2</sup> = ${frHTML(1,k)} and ${V('r')} = ±${frHTML(1,s)}. Since ${V('p')} &gt; 0 and ${V('p')} = −${k}${V('r')}, ${V('r')} must be negative: ${V('r')} = −${frHTML(1,s)}, so ${V('p')} = −${k}(−${frHTML(1,s)}) = ${s}. Check: ${s} × (−${frHTML(1,s)}) = −1.`};
}
const MAPS=[
  {road:'Main Street',place:'the library',build:'bike path'},
  {road:'Oak Avenue',place:'the school',build:'sidewalk'},
  {road:'the railroad track',place:'the town hall',build:'road'},
  {road:'River Trail',place:'the picnic area',build:'walking path'},
  {road:'Highway 9',place:'the gas station',build:'access road'}
];
function s3_word_map(){
  const c=pick(MAPS),kind=pick(['parallel','perpendicular']);const t=thruLine(kind);
  return{skill:'Parallel & perpendicular in context',prompt:`On a city map, ${c.road} follows the line ${yEq(t.n,t.d,t.b)}. A planner wants a new ${c.build} that goes through ${c.place} at ${ptH(t.x0,t.y0)} and is <b>${kind}</b> to ${c.road}${kind==='perpendicular'?' (meeting it at a right angle)':''}. Which equation describes the ${c.build}?`,
    vis:t.vis,...t.m,explain:t.explain};
}

/* ============ 4.4 Scatter Plots & Lines of Fit ============ */
const CORR={pos:'Positive correlation',neg:'Negative correlation',none:'No correlation'};
function corrPts(t,n=13){let pts,st,g=0;
  do{const sl=t==='none'?0:(t==='pos'?1:-1)*(.6+Math.random()*.3);pts=scatter(n,x=>5+sl*(x-5),t==='none'?2.3:.9,.4,9.6,0,10);st=fitStats(pts);g++}
  while(g<500&&(t==='pos'?st.r<.75:t==='neg'?st.r>-.75:Math.abs(st.r)>.15));return{pts,st}}
function s4_corr(){
  const t=pick(['pos','neg','none']);const{pts,st}=corrPts(t);
  const m=mk(CORR[t],[CORR.pos,CORR.neg,CORR.none],()=>CORR.none);
  const ex={pos:'As x increases, y tends to increase. The points rise from left to right, so there is a positive correlation.',neg:'As x increases, y tends to decrease. The points fall from left to right, so there is a negative correlation.',none:'The points are scattered with no clear upward or downward trend, so there is no correlation.'}[t];
  return{skill:'Correlation',prompt:`Describe the relationship between the data in the scatter plot.`,
    vis:{type:'graph',win:[0,10,0,10],items:dots(pts),reveal:t==='none'?[]:[Gfn(x=>st.m*x+st.b,'guide')]},...m,explain:ex};
}
function s4_fitEq(){
  const neg=Math.random()<.5;const[n,d]=pick([[1,2],[2,3],[3,4],[1,1],[3,5],[2,5]]);const sl=neg?-n:n;
  const b=neg?Math.ceil(10*n/d)+R(0,1):R(0,2);const f=x=>b+sl/d*x;const x2=d*Math.max(1,Math.floor(6/d)),y2=f(x2);
  const yTop=niceCeil(Math.max(f(0),f(10))+2);
  const pts=scatter(12,f,.8,.4,9.6,0,yTop);
  const m=mk(yEq(sl,d,b),[yEq(d,sl,b),yEq(-sl,d,b),yEq(sl,d,b+(neg?-2:2)),yEq(sl,d,y2)],()=>yEq(sl,d,b+nz(-3,3)));
  return{skill:'Writing a line of fit',prompt:`A line of fit is drawn for the data. Which equation represents the line of fit?`,
    vis:{type:'graph',win:[0,10,0,yTop],gx:1,items:[...dots(pts),Gfn(f,'curve2'),Gpt(0,b,ptH(0,b),'pdot',{anchor:'start',dx:10,dy:neg?16:-10}),Gpt(x2,y2,ptH(x2,y2),'pdot',{anchor:'start',dx:9,dy:neg?16:-10})],reveal:slopeTri(0,b,x2,sl/d*x2)},
    ...m,explain:`Use two points <b>on the line</b> (not data points): ${ptH(0,b)} and ${ptH(x2,y2)}. Slope = ${frHTML(sn(y2-b),x2)} = ${fracH(sl,d)}. The line crosses the y-axis at ${b}, so the line of fit is ${yEq(sl,d,b)}.`};
}
const CORRW=[
  {t:'pos',x:'study time (hours)',y:'test score',xr:[0,10],yr:[50,100],who:'students'},
  {t:'pos',x:'outside temperature (°F)',y:'lemonade sales (cups)',xr:[60,100],yr:[0,80],who:'days at a lemonade stand'},
  {t:'pos',x:'height (in.)',y:'arm span (in.)',xr:[55,75],yr:[55,75],who:'students'},
  {t:'neg',x:'outside temperature (°F)',y:'hot cocoa sales (cups)',xr:[20,70],yr:[0,60],who:'days at a café'},
  {t:'neg',x:'age of a car (years)',y:'value (thousands of dollars)',xr:[0,12],yr:[0,30],who:'used cars'},
  {t:'neg',x:'distance driven since filling up (mi)',y:'amount of gas left (gal)',xr:[0,300],yr:[0,14],who:'trips'},
  {t:'none',x:'shoe size',y:'math test score',xr:[5,13],yr:[50,100],who:'students'},
  {t:'none',x:'birth month (1 to 12)',y:'height (in.)',xr:[0,12],yr:[50,70],who:'students'}
];
function s4_word_corr(){
  const c=pick(CORRW);const{pts}=corrPts(c.t,12);const P=mapPts(pts,c.xr,c.yr).map(([x,y])=>[Math.round(x*10)/10,Math.round(y*10)/10]);
  const xn=c.x.replace(/ \(.*\)/,''),yn=c.y.replace(/ \(.*\)/,'');
  const T={pos:`Positive correlation. As the ${xn} increases, the ${yn} tends to increase.`,neg:`Negative correlation. As the ${xn} increases, the ${yn} tends to decrease.`,none:`No correlation. There is no clear relationship between the ${xn} and the ${yn}.`,bad:`Positive correlation. As the ${xn} increases, the ${yn} tends to decrease.`};
  const m=mk(T[c.t],[T.pos,T.neg,T.none,T.bad],()=>T.bad);
  return{skill:'Correlation in context',prompt:`The scatter plot shows the ${xn} and the ${yn} for several ${c.who}. Describe the relationship between the data.`,
    vis:{type:'graph',win:[c.xr[0],c.xr[1],c.yr[0],c.yr[1]],xTitle:c.x,yTitle:c.y,items:dots(P),reveal:[]},...m,
    explain:c.t==='none'?`The points are spread out with no upward or downward trend, so there is no correlation. Knowing the ${xn} does not help you predict the ${yn}.`:`Reading left to right, the points tend to go ${c.t==='pos'?'up':'down'}. So there is a ${c.t==='pos'?'positive':'negative'} correlation: as the ${xn} increases, the ${yn} tends to ${c.t==='pos'?'increase':'decrease'}.`};
}
const FITC=[
  {s:'The scatter plot shows the temperature <i>y</i> (in °F) <i>x</i> hours after sunrise on a spring day.',m:()=>pick([2,3,4]),b:()=>pick([45,50,55]),xr:[0,8],xT:'hours after sunrise',yT:'temperature (°F)',sl:m=>`The temperature rises about ${m}°F each hour.`,it:b=>`The temperature at sunrise was about ${b}°F.`,est:x=>`Estimate the temperature ${x} hours after sunrise.`,fmt:v=>`about ${v}°F`},
  {s:'The scatter plot shows the price <i>y</i> (in dollars) of a phone <i>x</i> months after it was released.',m:()=>-pick([10,15,20]),b:()=>pick([600,700,800]),xr:[0,12],xT:'months after release',yT:'price ($)',sl:m=>`The price drops about $${Math.abs(m)} each month.`,it:b=>`The price was about $${b} when the phone was released.`,est:x=>`Estimate the price ${x} months after release.`,fmt:v=>`about $${v}`},
  {s:'The scatter plot shows the height <i>y</i> (in feet) of several trees and their ages <i>x</i> (in years).',m:()=>pick([2,3]),b:()=>pick([1,2,3]),xr:[0,10],xT:'age (years)',yT:'height (ft)',sl:m=>`The trees grow about ${m} feet each year.`,it:b=>`A newly planted tree is about ${b} feet tall.`,est:x=>`Estimate the height of a tree that is ${x} years old.`,fmt:v=>`about ${v} ft`},
  {s:'The scatter plot shows the number <i>y</i> of customers per day at a new store <i>x</i> weeks after it opened.',m:()=>pick([8,10,12]),b:()=>pick([40,50,60]),xr:[0,10],xT:'weeks since opening',yT:'customers per day',sl:m=>`The store gains about ${m} customers per day each week.`,it:b=>`The store had about ${b} customers per day when it opened.`,est:x=>`Estimate the number of customers per day ${x} weeks after opening.`,fmt:v=>`about ${v} customers`},
  {s:'The scatter plot shows the amount of water <i>y</i> (in gallons) left in a bathtub <i>x</i> minutes after it starts draining.',m:()=>-pick([3,4,5]),b:()=>pick([40,45,50]),xr:[0,8],xT:'minutes draining',yT:'water left (gal)',sl:m=>`The tub loses about ${Math.abs(m)} gallons each minute.`,it:b=>`The tub held about ${b} gallons when it started draining.`,est:x=>`Estimate the water left after ${x} minutes.`,fmt:v=>`about ${v} gallons`}
];
function s4_word_fit(){
  const c=pick(FITC),M=c.m(),B=c.b(),f=x=>M*x+B;const xm=c.xr[1];
  const yTop=niceCeil(Math.max(f(0),f(xm))*1.15);
  const pts=scatter(11,f,yTop*.035,c.xr[0]+.3,xm-.3,0,yTop);
  const ask=pick(['slope','int','est']);const eq=yEq(M,1,B);let m,q,explain;const reveal=[Gfn(f,'curve2',0,xm)];
  if(ask==='slope'){q=`What does the <b>slope</b> of the line of fit represent?`;m=mk(c.sl(M),[c.it(B),c.it(Math.abs(M)),c.sl(B*Math.sign(M))],()=>c.sl(M+Math.sign(M)*R(1,6)));
    explain=`The slope, ${sn(M)}, is the rate of change: how much ${V('y')} changes for each 1-unit increase in ${V('x')}. ${c.sl(M)}`}
  else if(ask==='int'){q=`What does the <b>y-intercept</b> of the line of fit represent?`;m=mk(c.it(B),[c.sl(M),c.it(Math.abs(M)),c.sl(B*Math.sign(M))],()=>c.it(B+5*nz(-4,4)));
    explain=`The y-intercept, ${B}, is the value of ${V('y')} when ${V('x')} = 0. ${c.it(B)}`;reveal.push(Gpt(0,B,`(0, ${B})`,'pdot',{anchor:'start',dx:10,dy:M<0?18:-10}))}
  else{const x3=R(2,xm-1),v=f(x3);q=c.est(x3);m=mk(c.fmt(v),[c.fmt(Math.abs(M)*x3),c.fmt(B+M*(x3+1)),c.fmt(B-M*x3)],()=>c.fmt(v+Math.abs(M)*nz(-3,3)));
    explain=`Substitute ${V('x')} = ${x3} into the line of fit: ${V('y')} = ${sn(M)}(${x3}) + ${B} = ${v}. So the estimate is ${c.fmt(v)}.`;reveal.push(Gpt(x3,v,`(${x3}, ${v})`,'pdot',{anchor:'start',dx:9,dy:-12}))}
  return{skill:'Interpreting a line of fit',prompt:`${c.s} A line of fit for the data is ${eq}. ${q}`,vis:{type:'graph',win:[0,xm,0,yTop],xTitle:c.xT,yTitle:c.yT,items:dots(pts),reveal},...m,explain};
}

/* ============ 4.5 Analyzing Lines of Fit ============ */
function s5_residual(){
  const m=pick([1,2,-1,-2,.5,-.5,3]);let b,x0,yh,r,y0;do{b=R(-3,8);x0=R(1,9);yh=m*x0+b;r=nz(-5,5);y0=yh+r}while(!isInt(yh)||Math.abs(yh)>12||Math.abs(y0)>14);
  const lineS=m===.5?yEq(1,2,b):m===-.5?yEq(-1,2,b):yEq(m,1,b);const f=x=>m*x+b;
  const lo=Math.floor(Math.min(f(0),f(10),y0)-2),hi=Math.ceil(Math.max(f(0),f(10),y0)+2);
  const mm=mk(sn(r),[sn(-r),sn(yh),sn(y0)],()=>sn(r+nz(-3,3)));
  return{skill:'Residuals',prompt:`The line of fit for a data set is ${lineS}. One data point is ${ptH(x0,y0)}. What is the <b>residual</b> for this point?`,
    vis:{type:'graph',win:[0,10,lo,hi],items:[Gfn(f),Gpt(x0,y0,ptH(x0,y0),'pdot',{anchor:x0>6?'end':'start',dx:x0>6?-9:9,dy:r>0?-10:18})],reveal:[Gseg(x0,yh,x0,y0,'tri'),Gpt(x0,yh,null,'dot'),Gtxt(x0,(yh+y0)/2,`residual ${sn(r)}`,{cls:'accent',dx:x0>6?-8:8,anchor:x0>6?'end':'start'})]},
    ...mm,explain:`Residual = observed ${V('y')} − predicted ${V('y')}. The line predicts ${V('y')} = ${sn(m)}(${x0}) ${b<0?'−':'+'} ${Math.abs(b)} = ${sn(yh)} when ${V('x')} = ${x0}. So the residual is ${sn(y0)} − ${par(yh)} = ${sn(r)}. It is ${r>0?'positive because the point is above the line':'negative because the point is below the line'}.`};
}
function s5_resPlot(){
  const good=Math.random()<.5;let pts,trend=null;
  if(good){do{pts=[...Array(10)].map((_,i)=>[i+1,Math.round((Math.random()*4-2)*10)/10])}while(pts.filter(p=>p[1]>.2).length<4||pts.filter(p=>p[1]<-.2).length<4)}
  else{const k=pick(['U','arch','tilt']);trend=k==='U'?x=>.3*(x-5.5)**2-2.2:k==='arch'?x=>-.3*(x-5.5)**2+2.2:x=>.55*(x-5.5);
    pts=[...Array(10)].map((_,i)=>[i+1,Math.round((trend(i+1)+(Math.random()-.5)*.6)*10)/10])}
  const A='Yes. The residuals are spread out randomly above and below the x-axis.',B='No. The residuals form a pattern, so a line is not a good model.',C='Yes. The residuals form a pattern.',D='No. Some residuals are positive and some are negative.';
  const m=mk(good?A:B,[A,B,C,D],()=>C);
  return{skill:'Residual plots',prompt:`The residual plot below is for a line of fit. Does the line model the data well?`,
    vis:{type:'graph',win:[0,11,-4,4],gx:1,xTitle:'x',yTitle:'residual',items:dots(pts),reveal:trend?[Gfn(trend,'guide',.5,10.5)]:[Gseg(0,0,11,0,'band')]},
    ...m,explain:good?`When a line is a good fit, the residual points are scattered randomly above and below the x-axis with no pattern, like these. Having both positive and negative residuals is normal.`:`These residuals follow a clear pattern (shown by the dashed curve). A pattern in the residuals means the data are not really linear, so the line is not a good model.`};
}
function s5_r(){
  const T=[-.9,-.5,0,.5,.9];let target=pick(T),pts,st,g=0;
  do{const a=Math.abs(target),sd=a>.8?.7+Math.random()*.6:a>.3?3+Math.random()*1.3:3;
    pts=scatter(14,x=>5+(target===0?0:Math.sign(target)*.8)*(x-5),sd,.4,9.6,0,10);st=fitStats(pts);g++}
  while(g<600&&Math.abs(st.r-target)>.08);
  target=T.reduce((a,v)=>Math.abs(v-st.r)<Math.abs(a-st.r)?v:a,T[0]);
  const m=mk(sn(target),shuffle(T.filter(v=>v!==target)).slice(0,3).map(sn),()=>sn(0));
  const desc={'0.9':'The points lie close to a line that goes up, so there is a strong positive correlation and r is close to 1.','0.5':'The points go up overall but are spread out, so there is a weak positive correlation and r is about 0.5.','0':'The points show no upward or downward trend, so r is close to 0.','-0.5':'The points go down overall but are spread out, so there is a weak negative correlation and r is about −0.5.','-0.9':'The points lie close to a line that goes down, so there is a strong negative correlation and r is close to −1.'}[String(target)];
  return{skill:'Correlation coefficient',prompt:`Which value is closest to the <b>correlation coefficient</b> ${V('r')} for the data?`,
    vis:{type:'graph',win:[0,10,0,10],items:dots(pts),reveal:target===0?[]:[Gfn(x=>st.m*x+st.b,'guide')]},
    ...m,explain:`${desc} The sign of ${V('r')} gives the direction, and the closer |${V('r')}| is to 1, the closer the points are to a line.`};
}
const IE=[
  {d:'the height <i>y</i> (in centimeters) of a plant <i>x</i> days after it sprouted',lo:2,hi:20,v:'x'},
  {d:'the number of visitors <i>y</i> to a museum on days when the temperature was <i>x</i> °F',lo:45,hi:90,v:'x'},
  {d:'the cost <i>y</i> of a taxi ride of <i>x</i> miles',lo:1,hi:12,v:'x'},
  {d:'the price <i>y</i> of a used bike that is <i>x</i> years old',lo:1,hi:8,v:'x'}
];
function s5_interExtra(){
  const c=pick(IE),inside=Math.random()<.5;const x=inside?R(c.lo+1,c.hi-1):pick([R(c.hi+3,c.hi+15),Math.max(0,c.lo-R(1,Math.max(1,c.lo)))]);
  const isIn=x>=c.lo&&x<=c.hi;
  const A='Interpolation, because the x-value is inside the range of the data.',B='Extrapolation, because the x-value is outside the range of the data.',C='Interpolation, because the x-value is outside the range of the data.',D='Extrapolation, because the x-value is inside the range of the data.';
  const m=mk(isIn?A:B,[A,B,C,D],()=>C);
  return{skill:'Interpolation & extrapolation',prompt:`A line of best fit models ${c.d}. The data have ${V('x')}-values from ${c.lo} to ${c.hi}. You use the line to predict ${V('y')} when ${V('x')} = ${x}. Which describes this prediction?`,
    vis:{type:'card',title:'Range of the data',big:`${c.lo} ≤ ${V('x')} ≤ ${c.hi}`,body:'Is the new x-value inside or outside this range?'},
    ...m,explain:`${V('x')} = ${x} is ${isIn?'inside':'outside'} the range ${c.lo} to ${c.hi}, so this is <b>${isIn?'interpolation':'extrapolation'}</b>. ${isIn?'Interpolation predicts between known data values and is usually reliable.':'Extrapolation predicts beyond the data, so it is less reliable because the trend might not continue.'}`};
}
const CAUSE=[
  {a:'the number of hours students practice piano each week',b:'their scores at a recital',t:'positive',cause:true},
  {a:'daily ice cream sales at a beach',b:'the number of people treated for sunburn that day',t:'positive',cause:false,third:'hot, sunny weather'},
  {a:'the number of firefighters at a fire',b:'the amount of damage the fire causes',t:'positive',cause:false,third:'the size of the fire'},
  {a:'the number of miles a car is driven',b:'the amount of gas left in its tank',t:'negative',cause:true},
  {a:'shoe size',b:'reading level, for students in grades 1 through 8',t:'positive',cause:false,third:'age'},
  {a:'the number of hours a phone screen is on',b:'the phone’s battery charge',t:'negative',cause:true},
  {a:'the number of umbrellas sold in a city each day',b:'the number of car accidents that day',t:'positive',cause:false,third:'rainy weather'},
  {a:'the amount of fertilizer given to tomato plants',b:'the number of tomatoes each plant grows',t:'positive',cause:true}
];
function s5_word_cause(){
  const c=pick(CAUSE);
  const A='Yes. A change in one variable directly causes a change in the other.',B=`No. Both are likely affected by a third factor${c.cause?'':`, such as ${c.third}`}.`,C='Yes. A strong correlation always means there is causation.',D='No. A correlation can never show causation.';
  const m=mk(c.cause?A:B,[A,B,C,D],()=>C);
  return{skill:'Correlation & causation',prompt:`A study finds a strong ${c.t} correlation between ${c.a} and ${c.b}. Is there likely a <b>causal relationship</b>?`,
    vis:{type:'card',title:'Remember',big:'correlation ≠ causation',body:'Ask: would changing the first variable, by itself, change the second one?'},
    ...m,explain:c.cause?`It makes sense that changing ${c.a} would directly change ${c.b}, so this correlation likely does come from causation. Still, correlation alone never proves it.`:`Changing ${c.a} would not, by itself, change ${c.b}. Both are probably caused by a third factor, ${c.third}. A strong correlation does not mean one variable causes the other.`};
}
const BF=[
  {s:'The table shows the number of hours <i>x</i> that several students practiced typing each week and their typing speeds <i>y</i>, in words per minute.',m:()=>pick([3,4,5]),b:()=>pick([25,30,35]),xr:[0,10],sd:3,xT:'hours practiced',yT:'words per minute',sl:m=>`Typing speed increases by about ${m} words per minute for each extra hour of practice.`,it:b=>`A student who does not practice types about ${b} words per minute.`,est:x=>`Approximate the typing speed of a student who practices ${x} hours per week.`,fmt:v=>`about ${v} words per minute`},
  {s:'The table shows the price <i>x</i> (in dollars) of a T-shirt at a fundraiser and the number <i>y</i> of shirts sold that day.',m:()=>-pick([3,4,5]),b:()=>pick([90,100,110]),xr:[5,15],sd:3,xT:'price ($)',yT:'shirts sold',sl:m=>`About ${Math.abs(m)} fewer shirts are sold for each $1 increase in price.`,it:b=>`About ${b} shirts would be sold if they were free.`,est:x=>`Approximate the number of shirts sold at a price of $${x}.`,fmt:v=>`about ${v} shirts`},
  {s:'The table shows the number of days <i>x</i> since several bean plants sprouted and their heights <i>y</i>, in centimeters.',m:()=>pick([2,3]),b:()=>pick([1,2,3]),xr:[1,12],sd:1.5,xT:'days since sprouting',yT:'height (cm)',sl:m=>`The plants grow about ${m} cm each day.`,it:b=>`A plant is about ${b} cm tall when it sprouts.`,est:x=>`Approximate the height of a plant ${x} days after it sprouts.`,fmt:v=>`about ${v} cm`},
  {s:'The table shows the outside temperature <i>x</i> (in °F) and the number <i>y</i> of hot drinks a café sold on several days.',m:()=>-pick([2,3]),b:()=>pick([230,250]),xr:[30,70],sd:6,xT:'temperature (°F)',yT:'hot drinks sold',sl:m=>`The café sells about ${Math.abs(m)} fewer hot drinks for each 1°F increase in temperature.`,it:b=>`The model predicts about ${b} hot drinks sold when it is 0°F.`,est:x=>`Approximate the number of hot drinks sold on a ${x}°F day.`,fmt:v=>`about ${v} drinks`}
];
function s5_word_bestFit(){
  const c=pick(BF),M=c.m(),B=c.b();let xs,ys,st,mR,bR,g=0;
  do{xs=[...Array(8)].map(()=>R(c.xr[0],c.xr[1])).sort((a,b)=>a-b);ys=xs.map(x=>Math.round(M*x+B+gauss()*c.sd));st=fitStats(xs.map((x,i)=>[x,ys[i]]));mR=Math.round(st.m);bR=Math.round(st.b);g++}
  while(g<200&&(mR===0||new Set(xs).size<5||Math.abs(st.m-Math.round(st.m))>.42||Math.abs(st.b-Math.round(st.b))>.42));
  const ask=pick(['eq','slope','est']);const eq=yEq(mR,1,bR);let m,q,explain;
  const yTop=niceCeil(Math.max(...ys)*1.15),f=x=>mR*x+bR;const reveal=[Gfn(f,'curve2')];
  if(ask==='eq'){q=`Use a graphing calculator to find an equation of the line of best fit. Round the slope and y-intercept to the nearest integer.`;
    const off=Math.max(5,Math.round(Math.abs(bR)*.2));m=mk(eq,[yEq(-mR,1,bR),yEq(mR,1,bR+off),yEq(mR+Math.sign(mR)*2,1,bR-off)],()=>yEq(mR,1,bR-off));
    explain=`Enter the ${V('x')}-values in L1 and the ${V('y')}-values in L2, then run linear regression (LinReg). It gives ${V('y')} ≈ ${sn(Math.round(st.m*100)/100)}${V('x')} ${st.b<0?'−':'+'} ${Math.abs(Math.round(st.b*100)/100)}, which rounds to ${eq}. Quick check: the data ${mR>0?'rise':'fall'} from left to right, so the slope must be ${mR>0?'positive':'negative'}.`}
  else if(ask==='slope'){q=`The line of best fit is ${eq}. What does the <b>slope</b> represent?`;m=mk(c.sl(mR),[c.it(bR),c.it(Math.abs(mR)),c.sl(Math.sign(mR)*Math.abs(bR))],()=>c.sl(mR+Math.sign(mR)*R(1,5)));
    explain=`The slope, ${sn(mR)}, tells how much ${V('y')} changes when ${V('x')} increases by 1. ${c.sl(mR)} The y-intercept, ${bR}, is a different idea: ${c.it(bR)}`}
  else{const x3=R(c.xr[0]+1,c.xr[1]-1),v=f(x3);q=`The line of best fit is ${eq}. ${c.est(x3)}`;m=mk(c.fmt(v),[c.fmt(mR*x3),c.fmt(bR-mR*x3),c.fmt(v+mR)],()=>c.fmt(v+nz(-9,9)));
    explain=`Substitute ${V('x')} = ${x3}: ${V('y')} = ${sn(mR)}(${x3}) + ${bR} = ${v}. So the answer is ${c.fmt(v)}.`;reveal.push(Gpt(x3,v,`(${x3}, ${v})`,'pdot',{anchor:'start',dx:9,dy:-12}))}
  return{skill:'Line of best fit',prompt:`${c.s} ${q}`,
    vis:{type:'table',head:[V('x'),V('y')],xs,ys,hl:[],note:'Each column is one data point (x, y).'},
    rvis:{type:'graph',win:[c.xr[0]<=5?0:c.xr[0]-5,c.xr[1],0,yTop],xTitle:c.xT,yTitle:c.yT,items:dots(xs.map((x,i)=>[x,ys[i]])),reveal},...m,explain};
}

/* ============ 4.6 Arithmetic Sequences ============ */
const seqH=(a1,d,k=4)=>[...Array(k)].map((_,i)=>sn(a1+i*d)).join(', ')+', …';
const anL=`${V('a')}<sub>${V('n')}</sub>`;
const anH=(c,d)=>`${anL} = ${linE(d,1,c,'n')}`;
const anWork=(a1,d)=>`${anL} = ${V('a')}<sub>1</sub> + (${V('n')} − 1)${V('d')} = ${sn(a1)} + ${par(d)}(${V('n')} − 1) = ${sn(a1)} ${d<0?'−':'+'} ${coefX(Math.abs(d),1,'n')||V('n')} ${d<0?'+':'−'} ${Math.abs(d)} = ${linE(d,1,a1-d,'n')}`;
const AN_CARD={type:'card',title:'nth term of an arithmetic sequence',big:`${anL} = ${V('a')}<sub>1</sub> + (${V('n')} − 1)${V('d')}`,body:'a₁ is the first term and d is the common difference.'};
function s6_next(){
  const a1=R(-12,20),d=nz(-9,9);const a4=a1+3*d;
  const nx=dd=>[1,2,3].map(i=>sn(a4+i*dd)).join(', ');
  const m=mk(nx(d),[nx(-d),nx(d+(d>0?1:-1)),[2,3,4].map(i=>sn(a4+i*d)).join(', ')],()=>nx(d+nz(-3,3)));
  return{skill:'Next terms',prompt:`Write the next three terms of the arithmetic sequence ${seqH(a1,d)}.`,
    vis:{type:'table',head:[V('n'),anL],xs:[1,2,3,4],ys:[0,1,2,3].map(i=>a1+i*d),hl:[],note:'Find the amount added each time.',revNote:`Common difference: ${V('d')} = ${sn(d)}`},
    ...m,explain:`Each term is ${d>0?'':'−'}${Math.abs(d)} ${d>0?'more':'less'} than the one before: ${sn(a1+d)} − ${par(a1)} = ${sn(d)}, so ${V('d')} = ${sn(d)}. Keep ${d>0?'adding':'subtracting'} ${Math.abs(d)}: ${nx(d)}.`};
}
function s6_nth(){
  let a1,d;do{a1=R(-10,15);d=nz(-8,8)}while(a1===-1&&d===2);
  const ask=pick(['eq','eq','value']);let m,prompt,explain;
  if(ask==='eq'){
    prompt=`Write an equation for the ${V('n')}th term of the arithmetic sequence ${seqH(a1,d)}.`;
    m=mk(anH(a1-d,d),[anH(a1,d),`${anL} = ${linE(a1,1,d,'n')}`,anH(a1+d,d)],()=>anH(a1-d+nz(-3,3),d));
    explain=`The first term is ${V('a')}<sub>1</sub> = ${sn(a1)} and the common difference is ${V('d')} = ${sn(d)}. ${anWork(a1,d)}. Check: when ${V('n')} = 1, you get ${sn(a1)}.`;
  }else{
    const k=R(20,60),val=a1+(k-1)*d;
    prompt=`Find ${V('a')}<sub>${k}</sub> for the arithmetic sequence ${seqH(a1,d)}.`;
    m=mk(sn(val),[sn(a1+k*d),sn((k-1)*d),sn(k*d)],()=>sn(val+d*nz(-2,2)));
    explain=`${V('a')}<sub>1</sub> = ${sn(a1)} and ${V('d')} = ${sn(d)}. ${V('a')}<sub>${k}</sub> = ${sn(a1)} + (${k} − 1)(${sn(d)}) = ${sn(a1)} + ${par((k-1)*d)} = ${sn(val)}. Remember it is ${V('n')} − 1, not ${V('n')}: the first term already counts once.`;
  }
  return{skill:'nth term',prompt,vis:AN_CARD,rvis:{type:'table',head:[V('n'),anL],xs:[1,2,3,4,5],ys:[0,1,2,3,4].map(i=>a1+i*d),hl:[],note:`${V('d')} = ${sn(d)}`},...m,explain};
}
function s6_isArith(){
  const ask=pick(['is','not']);
  const ari=()=>{const a=R(-10,15),d=nz(-7,7);return[0,1,2,3].map(i=>a+i*d)};
  const gen=[()=>{const a=pick([1,2,3,-2]),r=pick([2,3,-2]);return[0,1,2,3].map(i=>a*r**i)},()=>{const c=R(-3,4);return[1,2,3,4].map(i=>i*i+c)},()=>{const a=R(-5,10),p=R(2,5),q=R(6,9);return[a,a+p,a+p+q,a+2*p+q]}];
  const fmt=a=>a.map(sn).join(', ')+', …';const diffs=a=>a.slice(1).map((v,i)=>sn(v-a[i])).join(', ');
  const non=shuffle(gen.slice()).map(g=>g()),ars=[ari(),ari(),ari()];
  const right=ask==='is'?ars[0]:non[0],wrong=ask==='is'?non:ars;
  const m=mk(fmt(right),wrong.map(fmt),()=>fmt(ask==='is'?gen[0]():ari()));
  return{skill:'Is it arithmetic?',prompt:ask==='is'?`Which sequence is <b>arithmetic</b>?`:`Which sequence is <b>not</b> arithmetic?`,
    vis:{type:'card',title:'Arithmetic sequence',big:'same difference every time',body:'Subtract each term from the next one. If the differences are all equal, the sequence is arithmetic.'},
    ...m,explain:ask==='is'?`In ${fmt(right)} the differences are ${diffs(right)}. They are all the same, so it is arithmetic. In each of the others, the differences change.`:`In ${fmt(right)} the differences are ${diffs(right)}. They are not all the same, so it is not arithmetic. Each of the other sequences has a constant difference.`};
}
function s6_graph(){
  let a1,d;do{a1=R(-6,8);d=nz(-4,4)}while(Math.abs(a1+4*d)>12);
  const vals=[1,2,3,4,5].map(n=>a1+(n-1)*d);const lo=Math.floor(Math.min(0,...vals)-1),hi=Math.ceil(Math.max(0,...vals)+1);
  const m=mk(anH(a1-d,d),[anH(a1,d),`${anL} = ${linE(a1,1,d,'n')}`,anH(a1-d,-d)],()=>anH(a1-d+nz(-3,3),d));
  return{skill:'Sequences from a graph',prompt:`The graph shows the first five terms of an arithmetic sequence. Which equation gives the ${V('n')}th term?`,
    vis:{type:'graph',win:[0,6,lo,hi],gx:1,xTitle:'n (term number)',yTitle:'aₙ (term value)',items:vals.map((v,i)=>Gpt(i+1,v,null,'dot')),reveal:vals.map((v,i)=>Gtxt(i+1,v,sn(v),{cls:'accent',dy:d>0?-12:18}))},
    ...m,explain:`Read the points: ${vals.slice(0,4).map((v,i)=>ptH(i+1,v)).join(', ')}, … So ${V('a')}<sub>1</sub> = ${sn(a1)} and each term ${d>0?'goes up':'goes down'} by ${Math.abs(d)}, so ${V('d')} = ${sn(d)}. ${anWork(a1,d)}. The points lie on a line because the sequence is a linear function of ${V('n')}.`};
}
function s6_findN(){
  const a1=R(-10,20),d=nz(-9,9),n=R(15,45),X=a1+(n-1)*d;const alt=(X)/d;
  const m=mk(`the ${ord(n)} term`,[`the ${ord(n-1)} term`,`the ${ord(n+1)} term`,isInt(alt)&&alt>0&&alt!==n?`the ${ord(alt)} term`:`the ${ord(n+2)} term`],()=>`the ${ord(n+3)} term`);
  return{skill:'Which term?',prompt:`Which term of the arithmetic sequence ${seqH(a1,d)} is ${sn(X)}?`,vis:AN_CARD,
    ...m,explain:`${anWork(a1,d)}. Set it equal to ${sn(X)}: ${linE(d,1,a1-d,'n')} = ${sn(X)}, so ${coefX(d,1,'n')} = ${sn(X-a1+d)} and ${V('n')} = ${n}. So ${sn(X)} is the ${ord(n)} term.`};
}
const SEQW=[
  ()=>{const a1=R(14,24),d=pick([2,3,4]);return{a1,d,s:`An auditorium has ${a1} seats in the first row. Each row after that has ${d} more seats than the row in front of it.`,head:['row','seats'],k:()=>R(10,25),q:k=>`How many seats are in row ${k}?`,fmt:v=>`${v} seats`,inv:X=>`Which row has ${X} seats?`,invf:n=>`row ${n}`,fn:'the number of seats in row <i>n</i>'}},
  ()=>{const M=pick([25,30,35,40]),B=pick([20,40,50,60]);return{a1:B+M,d:M,s:`A climbing gym charges a $${B} sign-up fee plus $${M} for each month of membership.`,head:['months','total cost ($)'],k:()=>R(6,12),q:k=>`What is the total cost for ${k} months?`,fmt:v=>`$${v}`,inv:X=>`After how many months will the total cost be $${X}?`,invf:n=>`${n} months`,fn:'the total cost after <i>n</i> months'}},
  ()=>{const H=pick([9,10,11,12]),k=pick([1,2]);return{a1:H,d:k,s:`One plastic cup is ${H} centimeters tall. Each cup you add to the stack adds ${k} ${k===1?'centimeter':'centimeters'} to the height.`,head:['cups','height (cm)'],k:()=>R(10,30),q:n=>`How tall is a stack of ${n} cups?`,fmt:v=>`${v} cm`,inv:X=>`How many cups are in a stack that is ${X} centimeters tall?`,invf:n=>`${n} cups`,fn:'the height of a stack of <i>n</i> cups'}},
  ()=>{const B=pick([200,240,300]),M=pick([8,10,12]);return{a1:B-M,d:-M,s:`You have $${B} saved and spend $${M} each week on bus fare.`,head:['weeks','money left ($)'],k:()=>R(6,Math.min(15,Math.floor(B/M)-2)),q:k=>`How much money is left after ${k} weeks?`,fmt:v=>`$${v}`,inv:X=>`After how many weeks will you have $${X} left?`,invf:n=>`${n} weeks`,fn:'the money left after <i>n</i> weeks'}},
  ()=>{const M=pick([2,3]),B=pick([10,15,20]);return{a1:B+M,d:M,s:`A bike-share program charges a $${B} membership fee plus $${M} for each ride.`,head:['rides','total cost ($)'],k:()=>R(8,25),q:k=>`What is the total cost for ${k} rides?`,fmt:v=>`$${v}`,inv:X=>`How many rides can you take for a total cost of $${X}?`,invf:n=>`${n} rides`,fn:'the total cost for <i>n</i> rides'}}
];
function s6_word(){
  const c=pick(SEQW)();const{a1,d}=c;const ask=pick(['func','value','inv']);const fN=fx('f','n');let m,prompt,explain;
  const fEq=`${fN} = ${linE(d,1,a1-d,'n')}`;const work=`The first term is ${a1} and the common difference is ${sn(d)}. ${fN} = ${a1} + ${par(d)}(${V('n')} − 1) = ${linE(d,1,a1-d,'n')}.`;
  if(ask==='func'){
    prompt=`${c.s} Write a function ${fN} that represents ${c.fn}.`;
    m=mk(fEq,[`${fN} = ${linE(d,1,a1,'n')}`,`${fN} = ${linE(a1,1,d,'n')}`,`${fN} = ${linE(a1-d,1,d,'n')}`],()=>`${fN} = ${linE(d,1,a1-d+nz(1,5),'n')}`);
    explain=work;
  }else if(ask==='value'){
    const k=c.k(),v=a1+(k-1)*d;prompt=`${c.s} ${c.q(k)}`;
    m=mk(c.fmt(v),[c.fmt(a1+k*d),c.fmt(k*d),c.fmt(a1*k)],()=>c.fmt(v+d*nz(-2,2)));
    explain=`${work} So ${F('f',k)} = ${sn(d)}(${k}) ${a1-d<0?'−':'+'} ${Math.abs(a1-d)} = ${v}.`;
  }else{
    const n=c.k(),X=a1+(n-1)*d;prompt=`${c.s} ${c.inv(X)}`;
    m=mk(c.invf(n),[c.invf(n-1),c.invf(n+1),c.invf(Math.round(X/Math.abs(d)))],()=>c.invf(n+2));
    explain=`${work} Set ${linE(d,1,a1-d,'n')} = ${X}. Then ${coefX(d,1,'n')} = ${X-(a1-d)}, so ${V('n')} = ${n}.`;
  }
  return{skill:'Arithmetic sequences in context',prompt,vis:{type:'table',head:c.head,xs:[1,2,3,4],ys:[0,1,2,3].map(i=>a1+i*d),hl:[],note:'The table shows the first four terms.',revNote:`Each term changes by ${sn(d)}.`},...m,explain};
}

/* ============ 4.7 Piecewise Functions ============ */
function pwItems(f1,f2,c,leftClosed,x0=-7,x1=7){return[Gfn(f1,'curve',x0,c),Gfn(f2,'curve',c,x1),Gpt(c,leftClosed?f2(c):f1(c),null,'dot',{open:true}),Gpt(c,leftClosed?f1(c):f2(c),null,'dot')]}
function s7_eval(){
  let m1,b1,m2,b2,c;do{m1=R(-3,3);b1=R(-5,5);m2=R(-3,3);b2=R(-5,5);c=R(-2,2)}while(m1*c+b1===m2*c+b2);
  const f1=x=>m1*x+b1,f2=x=>m2*x+b2,lc=Math.random()<.5;
  const rows=[[linE(m1,1,b1),lc?leH('x',c):ltH('x',c)],[linE(m2,1,b2),lc?gtH('x',c):geH('x',c)]];
  const k=Math.random()<.4?c:pick([c-R(1,4),c+R(1,4)]);const useLeft=k<c||(k===c&&lc);
  const val=useLeft?f1(k):f2(k),other=useLeft?f2(k):f1(k);
  const m=mk(sn(val),[sn(other),sn(-val),sn(f1(k)+f2(k))],()=>sn(val+nz(-4,4)));
  const cs=useLeft?[m1,b1]:[m2,b2];
  return{skill:'Evaluate a piecewise function',prompt:`Find ${F('f',sn(k))}.`,
    vis:{type:'card',title:'Piecewise function',big:pwH(fx(),rows),body:'First decide which condition the input meets.'},
    rvis:{type:'graph',win:[-7,7,-12,12],items:pwItems(f1,f2,c,lc),reveal:[Gpt(k,val,ptH(k,val))]},
    ...m,explain:`${V('x')} = ${sn(k)} meets the condition ${useLeft?rows[0][1]:rows[1][1]}, so use the ${useLeft?'first':'second'} piece${k===c?' (the boundary value belongs to the piece with the “equal to” sign)':''}. ${F('f',sn(k))} = ${polySub(cs,k)} = ${sn(val)}.`};
}
function s7_graph(){
  let m1,b1,m2,b2,c;do{m1=pick([-2,-1,0,1,2]);m2=pick([-2,-1,0,1,2]);c=R(-2,2);b1=R(-4,4);b2=R(-4,4)}
  while(m1===m2||m1*c+b1===m2*c+b2||Math.abs(m1*c+b1)>6||Math.abs(m2*c+b2)>6||(m1===1&&b1===-2&&m2===-2&&b2===0&&c===0));
  const f1=x=>m1*x+b1,f2=x=>m2*x+b2,lc=Math.random()<.5;const L=linE(m1,1,b1),Rr=linE(m2,1,b2);
  const cond=l=>l?[leH('x',c),gtH('x',c)]:[ltH('x',c),geH('x',c)];const P=(a,b,l)=>pwH(V('y'),[[a,cond(l)[0]],[b,cond(l)[1]]]);
  const L2=b1!==0?linE(m1,1,-b1):linE(m1,1,b1+2);
  const m=mk(P(L,Rr,lc),[P(L,Rr,!lc),P(Rr,L,lc),P(L2,Rr,lc)],()=>P(Rr,L,!lc));
  const piece=(mm,bb,side)=>`The ${side} piece has slope ${sn(mm)} and ${(side==='left'?c>0:c<0)?'crosses':'would cross (if you extended it)'} the y-axis at ${sn(bb)}, so its rule is ${linE(mm,1,bb)}.`;
  return{skill:'Write a piecewise function',prompt:`Write a piecewise function represented by the graph.`,
    vis:{type:'graph',win:[-7,7,-7,7],items:pwItems(f1,f2,c,lc),reveal:[Gseg(c,-7,c,7,'guide')]},
    ...m,explain:`${piece(m1,b1,'left')} ${piece(m2,b2,'right')} At ${V('x')} = ${sn(c)}, the ${lc?'left':'right'} piece has the closed dot, so ${V('x')} = ${sn(c)} belongs with the ${lc?'first piece (≤)':'second piece (≥)'}. The open dot means that endpoint is not included.`};
}
function s7_step(){
  let w,a,v0,s,vals,cr;do{w=pick([1,2]);a=R(-6,7-4*w);v0=R(-6,2);s=pick([1,2,3,-1,-2]);vals=[0,1,2,3].map(i=>v0+i*s);cr=Math.random()<.5}
  while(vals.some(v=>Math.abs(v)>6)||(a===-5&&w===2&&v0===-6&&s===2));
  const xl=i=>a+i*w,xr=i=>a+(i+1)*w;
  const items=[];for(let i=0;i<4;i++){items.push(Gseg(xl(i),vals[i],xr(i),vals[i]),Gpt(cr?xl(i):xr(i),vals[i],null,'dot',{open:true}),Gpt(cr?xr(i):xl(i),vals[i],null,'dot'))}
  const cnd=(i,r)=>r?`${sn(xl(i))} &lt; ${V('x')} ≤ ${sn(xr(i))}`:`${sn(xl(i))} ≤ ${V('x')} &lt; ${sn(xr(i))}`;
  const ask=pick(['value','write']);let m,prompt,explain;
  if(ask==='value'){
    const j=R(1,3),bnd=Math.random()<.65,k=bnd?xl(j):xl(j)+w/2;const val=bnd?(cr?vals[j-1]:vals[j]):vals[j],oth=bnd?(cr?vals[j]:vals[j-1]):vals[j-1];
    prompt=`The graph shows a step function ${V('f')}. What is ${F('f',sn(k))}?`;
    m=mk(sn(val),[sn(oth),sn(k),sn(vals[(j+1)%4])],()=>sn(val+nz(-3,3)));
    explain=bnd?`At ${V('x')} = ${sn(k)} two steps meet. The closed (filled) dot is on the step at ${V('y')} = ${sn(val)}, and the open dot is not included. So ${F('f',sn(k))} = ${sn(val)}.`:`At ${V('x')} = ${sn(k)} the graph is on the step at height ${sn(val)}, so ${F('f',sn(k))} = ${sn(val)}.`;
  }else{
    prompt=`Write the step function represented by the graph.`;
    const W=(vs,r)=>pwH(V('y'),vs.map((v,i)=>[sn(v),cnd(i,r)]));
    m=mk(W(vals,cr),[W(vals,!cr),W(vals.slice().reverse(),cr),W(vals.slice().reverse(),!cr)],()=>W(vals.map(v=>v+1),cr));
    explain=`Each step is a horizontal segment, so each piece is a constant. Reading left to right, the heights are ${vals.map(sn).join(', ')}. Each step has an open dot on the ${cr?'left':'right'} and a closed dot on the ${cr?'right':'left'}, so each interval looks like ${cnd(0,cr)}.`;
  }
  return{skill:'Step functions',prompt,vis:{type:'graph',win:[-7,7,-7,7],items,reveal:[]},...m,explain};
}
function s7_floor(){
  const kind=pick(['floor','ceil']);const x=Math.random()<.2?R(-5,5):Math.round((R(-5,5)+pick([.2,.3,.5,.6,.7,.8]))*10)/10;
  const c=Math.random()<.4?nz(-3,3):0;const br=kind==='floor'?['⌊','⌋']:['⌈','⌉'];
  const name=kind==='floor'?'greatest integer function':'least integer function',def=kind==='floor'?'the greatest integer less than or equal to x':'the least integer greater than or equal to x';
  const val=Math[kind](x)+c,alt=Math[kind==='floor'?'ceil':'floor'](x)+c;
  const m=mk(sn(val),[sn(alt),sn(Math.trunc(x)+c),sn(Math.round(x)+c)],()=>sn(val+nz(-2,2)));
  const expr=`${br[0]}${V('x')}${br[1]}${c===0?'':(c>0?' + ':' − ')+Math.abs(c)}`;
  const items=[];for(let n=-7;n<=7;n++){const y=n+c;if(kind==='floor'){items.push(Gseg(n,y,n+1,y),Gpt(n+1,y,null,'dot',{open:true}),Gpt(n,y,null,'dot'))}else{items.push(Gseg(n-1,y,n,y),Gpt(n-1,y,null,'dot',{open:true}),Gpt(n,y,null,'dot'))}}
  return{skill:kind==='floor'?'Greatest integer function':'Least integer function',prompt:`The ${name} ${br[0]}${V('x')}${br[1]} gives ${def}. Let ${fx()} = ${expr}. What is ${F('f',sn(x))}?`,
    vis:{type:'card',title:name,big:`${br[0]}${V('x')}${br[1]}`,body:kind==='floor'?'Round down to the integer at or below x (toward the left on a number line).':'Round up to the integer at or above x (toward the right on a number line).'},
    rvis:{type:'graph',win:[-6,6,-8,8],items,reveal:[Gpt(x,val,ptH(x,val),'pdot',{dy:-12})]},
    ...m,explain:`${isInt(x)?`${sn(x)} is already an integer, so ${br[0]}${sn(x)}${br[1]} = ${sn(x)}.`:`The integers on either side of ${sn(x)} are ${Math.floor(x)} and ${Math.ceil(x)}. ${kind==='floor'?`The greatest one that is less than or equal to ${sn(x)} is ${sn(Math.floor(x))}.`:`The least one that is greater than or equal to ${sn(x)} is ${sn(Math.ceil(x))}.`}${x<0?` Careful with negatives: ${sn(Math.floor(x))} is less than ${sn(Math.ceil(x))}.`:''}`}${c?` Then ${c>0?'add':'subtract'} ${Math.abs(c)}: ${sn(val)}.`:''}`};
}
function s7_absPw(){
  const a=pick([1,1,2,-1,3]),h=nz(-5,5),k=R(-5,5);
  const L=linE(-a,1,a*h+k),Rr=linE(a,1,k-a*h);
  const P=(l,r,hh)=>pwH(fx(),[[l,ltH('x',hh)],[r,geH('x',hh)]]);
  const m=mk(P(L,Rr,h),[P(Rr,L,h),P(linE(-a,1,k-a*h),linE(a,1,a*h+k),h),P(L,Rr,-h)],()=>P(Rr,L,-h));
  const f1=x=>-a*x+a*h+k,f2=x=>a*x+k-a*h;
  return{skill:'Absolute value as piecewise',prompt:`Which piecewise function is the same as ${fx()} = ${absE(a,h,k)}?`,
    vis:{type:'card',title:'Hint',big:`|${V('u')}| = ${pwH('',[[`−${V('u')}`,`${V('u')} &lt; 0`],[V('u'),`${V('u')} ≥ 0`]]).replace('<span> =</span>','')}`,body:'Split where the expression inside the bars equals 0.'},
    rvis:{type:'graph',win:[-8,8,-10,10],items:[Gfn(f1,'curve',-8,h),Gfn(f2,'curve2',h,8)],reveal:[Gpt(h,k,`vertex ${ptH(h,k)}`,'pdot',{dy:a>0?20:-12})]},
    ...m,explain:`The inside, ${subH('x',h)}, equals 0 at ${V('x')} = ${sn(h)}. For ${ltH('x',h)} it is negative, so |${subH('x',h)}| = −(${subH('x',h)}) and ${fx()} = ${aStr(a)}(−${V('x')} ${h>0?'+':'−'} ${Math.abs(h)})${k?` ${k>0?'+':'−'} ${Math.abs(k)}`:''} = ${L}. For ${geH('x',h)} it is not negative, so ${fx()} = ${aStr(a)}(${subH('x',h)})${k?` ${k>0?'+':'−'} ${Math.abs(k)}`:''} = ${Rr}.`};
}
const WAITC=[{v:'A shuttle',p:'shuttle stop',w:'shuttle'},{v:'A train',p:'train station',w:'train'},{v:'A ferry',p:'ferry dock',w:'ferry'},{v:'A city bus',p:'bus stop',w:'bus'}];
function s7_word_wait(){
  const c=pick(WAITC);let k,H,T,r;do{k=pick([6,8,9,11,12,14,15]);H=R(5,8);T=R(35,170);r=T%k}while(r===0);
  const wait=k-r,q=Math.floor(T/k);
  const tm=min=>{const t=H*60+min,h=Math.floor(t/60),mm=t%60;return`${h>12?h-12:h}:${String(mm).padStart(2,'0')} ${h>=12?'P.M.':'A.M.'}`};
  const mn=v=>`${v} minute${v===1?'':'s'}`;const m=mk(mn(wait),[mn(r),mn(k),mn(q)],()=>mn(R(1,k+3)));
  return{skill:'Step functions in context',prompt:`${c.v} arrives at a ${c.p} every ${k} minutes, starting at ${tm(0)} You get to the ${c.p} at ${tm(T)} How long must you wait for the next ${c.w}?`,
    vis:{type:'card',title:`Every ${k} minutes`,big:`${tm(0)}, ${tm(k)}, ${tm(2*k)}, …`,body:'How many minutes after the first one do you arrive?'},
    rvis:{type:'card',title:'Around your arrival',big:`${tm(q*k)} · <b>you: ${tm(T)}</b> · ${tm((q+1)*k)}`,body:`You wait from ${tm(T)} to ${tm((q+1)*k)}`},
    ...m,explain:`From ${tm(0)} to ${tm(T)} is ${T} minutes. ${T} ÷ ${k} = ${q} remainder ${r}, so the last ${c.w} came ${r} minute${r===1?'':'s'} before you arrived, at ${tm(q*k)} The next one comes at ${tm((q+1)*k)}, so you wait ${k} − ${r} = ${mn(wait)}.`};
}
const FEE=[
  {s:(p,q)=>`A parking garage charges $${p} for the first hour or less, plus $${q} for each additional hour or part of an hour.`,q:t=>`How much does it cost to park for ${t} hours?`,xT:'hours parked',yT:'cost ($)',P:()=>pick([4,5,6,8]),Q:()=>pick([2,3,4]),u:'hour'},
  {s:(p,q)=>`A shipping company charges $${p} for a package that weighs 1 pound or less, plus $${q} for each additional pound or part of a pound.`,q:t=>`How much does it cost to ship a package that weighs ${t} pounds?`,xT:'weight (lb)',yT:'cost ($)',P:()=>pick([5,6,7,9]),Q:()=>pick([1,2,3]),u:'pound'},
  {s:(p,q)=>`A tutoring center charges $${p} for the first hour or less, plus $${q} for each additional hour or part of an hour.`,q:t=>`How much does a ${t}-hour session cost?`,xT:'hours',yT:'cost ($)',P:()=>pick([20,25,30]),Q:()=>pick([10,15]),u:'hour'}
];
function s7_word_fee(){
  const c=pick(FEE),p=c.P(),q=c.Q(),t=R(1,4)+pick([.25,.5,.75]);const extra=Math.ceil(t-1),cost=p+q*extra;
  const m=mk(`$${cost}`,[`$${p+q*Math.floor(t-1)}`,`$${q*Math.ceil(t)}`,`$${p+q*Math.ceil(t)}`],()=>`$${cost+q*2}`);
  const items=[];for(let n=1;n<=6;n++){const y=p+q*(n-1);items.push(Gseg(n-1,y,n,y),Gpt(n-1,y,null,'dot',{open:true}),Gpt(n,y,null,'dot'))}
  return{skill:'Step functions in context',prompt:`${c.s(p,q)} ${c.q(t)}`,
    vis:{type:'card',title:'Think about it',big:`first ${c.u}: $${p} &nbsp;·&nbsp; each extra ${c.u}: $${q}`,body:`Part of ${c.u==='hour'?'an':'a'} ${c.u} counts as a whole ${c.u}.`},
    rvis:{type:'graph',win:[0,6,0,niceCeil(p+6*q)],gx:.5,lx:1,xTitle:c.xT,yTitle:c.yT,items,reveal:[Gpt(t,cost,`(${t}, ${cost})`,'pdot',{anchor:'end',dx:-8,dy:-10})]},
    ...m,explain:`The first ${c.u} costs $${p}. That leaves ${sn(t-1)} more ${c.u}s, and a part of ${c.u==='hour'?'an':'a'} ${c.u} is charged as a whole one, so that is ${extra} additional ${c.u}${extra===1?'':'s'}. Cost = ${p} + ${q}(${extra}) = $${cost}. This is a step function: the cost jumps at each whole number.`};
}

/* ============ sections ============ */
const SEC={
  '4.1':{name:'Writing Equations in Slope-Intercept Form',skills:'From a graph, a slope and a point, or two points; linear models',color:'var(--s1)',gens:[s1_graph,s1_slopePt,s1_twoPts],word:[s1_word]},
  '4.2':{name:'Writing Equations in Point-Slope Form',skills:'Point-slope form from a point, two points or a graph; rewriting; f(a) and f(c)',color:'var(--s2)',gens:[s2_ps,s2_twoPts,s2_graph,s2_toSI,s2_fvals],word:[s2_word]},
  '4.3':{name:'Parallel & Perpendicular Lines',skills:'Identify by slopes, write equations through a point, perpendicular slope puzzles',color:'var(--s3)',gens:[s3_identify,s3_parThru,s3_perpThru,s3_challenge],word:[s3_word_map]},
  '4.4':{name:'Scatter Plots & Lines of Fit',skills:'Positive, negative and no correlation; writing and interpreting a line of fit',color:'var(--s4)',gens:[s4_corr,s4_fitEq],word:[s4_word_corr,s4_word_fit]},
  '4.5':{name:'Analyzing Lines of Fit',skills:'Residuals, correlation coefficient, line of best fit, interpolation, causation',color:'var(--s5)',gens:[s5_residual,s5_resPlot,s5_r,s5_interExtra],word:[s5_word_cause,s5_word_bestFit]},
  '4.6':{name:'Arithmetic Sequences',skills:'Common difference, next terms, nth term equations, sequences as functions',color:'var(--s6)',gens:[s6_next,s6_nth,s6_isArith,s6_graph,s6_findN],word:[s6_word]},
  '4.7':{name:'Piecewise Functions',skills:'Evaluate and write piecewise functions, step functions, greatest and least integer functions',color:'var(--s7)',gens:[s7_eval,s7_graph,s7_step,s7_floor,s7_absPw],word:[s7_word_wait,s7_word_fee]}
};

return SEC;
})();
/* ============ CHAPTER 5: Solving Systems of Linear Equations ============ */
const Ghalf=(m,b,above,cls='shade',xr=[-10,10])=>({k:'poly',cls,pts:[[xr[0],m*xr[0]+b],[xr[1],m*xr[1]+b],[xr[1],above?1e4:-1e4],[xr[0],above?1e4:-1e4]]});
const CH5=(()=>{
const L=(a,b,v='x')=>linE(a,1,b,v);
const OPH={'<':'&lt;','<=':'≤','>':'&gt;','>=':'≥'},FLIP={'<':'>','<=':'>=','>':'<','>=':'<='},TOG={'<':'<=','<=':'<','>':'>=','>=':'>'};
const tst=(o,v,c)=>o==='<'?v<c-1e-9:o==='<='?v<=c+1e-9:o==='>'?v>c+1e-9:v>=c-1e-9;
const strict=o=>o==='<'||o==='>';
const card=(title,big,body)=>({type:'card',title,big,body});
const sysH=rows=>`<span class="pw"><span class="pw-b" style="font-size:2.4em">{</span><span class="pw-r">${rows.map(r=>`<span>${r}</span>`).join('')}</span></span>`;
const eqStd=(A,B,C)=>{if(A<0||(A===0&&B<0)){A=-A;B=-B;C=-C}return stdH(A,B,C)};
const P=(x,y)=>ptH(x,y);
const SLS=[[1,1],[2,1],[3,1],[-1,1],[-2,1],[-3,1],[1,2],[-1,2],[1,3],[-1,3],[3,2],[-3,2]];
const yIn=(o,n,d,b)=>`${V('y')} ${OPH[o]} ${linE(n,d,b)}`;
const sameish=(n1,d1,n2,d2)=>n1*d2===n2*d1;
function twoLines(lim=5){let n1,d1,n2,d2,x0,y0,b1,b2,g=0;
  do{[n1,d1]=pick(SLS);[n2,d2]=pick(SLS);x0=R(-lim,lim);y0=R(-lim,lim);b1=y0-n1/d1*x0;b2=y0-n2/d2*x0;g++}
  while(g<500&&(sameish(n1,d1,n2,d2)||!isInt(b1)||!isInt(b2)||Math.abs(b1)>8||Math.abs(b2)>8||(x0===0&&y0===0)));
  return{n1,d1,n2,d2,x0,y0,b1,b2}}
function stdThru(x0,y0,avoid){let A,B;do{A=nz(-5,5);B=nz(-5,5);if(A<0){A=-A;B=-B}}while(gcd(A,B)!==1||(avoid&&avoid(A,B)));return{A,B,C:A*x0+B*y0}}

/* ---------- 5.1 Solving Systems by Graphing ---------- */
function s51_check(){
  const x0=nz(-6,6),y0=nz(-6,6),m1=nz(-3,3),b1=y0-m1*x0;const{A,B,C}=stdThru(x0,y0,(A,B)=>-A*1===m1*B);
  const kind=pick(['both','first','second','neither']);let px,py;
  if(kind==='both'){px=x0;py=y0}
  else if(kind==='first'){const t=nz(-3,3);px=x0+t;py=m1*px+b1}
  else if(kind==='second'){const t=nz(-2,2);px=x0+B*t;py=y0-A*t}
  else{do{px=R(-7,7);py=R(-7,7)}while(py===m1*px+b1||A*px+B*py===C)}
  const ok1=py===m1*px+b1,ok2=A*px+B*py===C;
  const S={both:'Yes. It satisfies both equations.',first:'No. It satisfies only the first equation.',second:'No. It satisfies only the second equation.',neither:'No. It satisfies neither equation.'};
  const right=ok1&&ok2?S.both:ok1?S.first:ok2?S.second:S.neither;
  const m=mk(right,Object.values(S),()=>S.neither);
  const e1=yEq(m1,1,b1),e2=eqStd(A,B,C);
  return{skill:'Checking solutions',prompt:`Is ${P(px,py)} a solution of the system ${sysH([e1,e2])}?`,vis:card('A solution of a system','makes <b>every</b> equation true','Substitute the point into each equation.'),
    rvis:{type:'graph',win:[-10,10,-10,10],items:[Gfn(x=>m1*x+b1),Gfn(x=>(C-A*x)/B,'curve2'),Gpt(px,py,P(px,py))],reveal:[]},
    ...m,explain:`Equation 1: ${sn(m1)}(${sn(px)}) ${b1<0?'−':'+'} ${Math.abs(b1)} = ${sn(m1*px+b1)}, which ${ok1?'equals':'does not equal'} ${sn(py)}. Equation 2: ${sn(A)}(${sn(px)}) ${B<0?'−':'+'} ${Math.abs(B)}(${sn(py)}) = ${sn(A*px+B*py)}, which ${ok2?'equals':'does not equal'} ${sn(C)}. ${ok1&&ok2?'Both are true, so it is a solution.':'A solution must make both equations true.'}`};
}
function s51_graph(){
  const t=twoLines(5);const f1=x=>t.n1/t.d1*x+t.b1,f2=x=>t.n2/t.d2*x+t.b2;
  const m=mk(P(t.x0,t.y0),[P(t.y0,t.x0),P(0,t.b1),P(t.x0,-t.y0),P(-t.x0,t.y0)],()=>P(t.x0+1,t.y0));
  return{skill:'Solving by graphing',prompt:`The graph shows the system ${sysH([yEq(t.n1,t.d1,t.b1),yEq(t.n2,t.d2,t.b2)])}. What is the solution?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f1),Gfn(f2,'curve2')],reveal:[Gpt(t.x0,t.y0,P(t.x0,t.y0))]},
    ...m,explain:`The solution is the point where the lines <b>intersect</b>: ${P(t.x0,t.y0)}. Check: ${sn(t.y0)} = ${fracH(t.n1,t.d1)}(${sn(t.x0)}) ${t.b1<0?'−':'+'} ${Math.abs(t.b1)} ✓ and ${sn(t.y0)} = ${fracH(t.n2,t.d2)}(${sn(t.x0)}) ${t.b2<0?'−':'+'} ${Math.abs(t.b2)} ✓.`};
}
function s51_solve(){
  const t=twoLines(4);const f1=x=>t.n1/t.d1*x+t.b1,f2=x=>t.n2/t.d2*x+t.b2;
  const m=mk(P(t.x0,t.y0),[P(t.y0,t.x0),P(0,t.b2),P(-t.x0,-t.y0),P(t.x0+t.d1,t.y0+t.n1)],()=>P(t.x0,t.y0+1));
  return{skill:'Graph, then solve',prompt:`Solve the system by graphing: ${sysH([yEq(t.n1,t.d1,t.b1),yEq(t.n2,t.d2,t.b2)])}`,
    vis:card('Steps','graph both lines → find the crossing point','Use each y-intercept and slope. Check the point in both equations.'),
    rvis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f1),Gfn(f2,'curve2'),Gpt(0,t.b1,null,'dot'),Gpt(0,t.b2,null,'dot')],reveal:[Gpt(t.x0,t.y0,P(t.x0,t.y0))]},
    ...m,explain:`Line 1 starts at (0, ${sn(t.b1)}) with slope ${fracH(t.n1,t.d1)}. Line 2 starts at (0, ${sn(t.b2)}) with slope ${fracH(t.n2,t.d2)}. They cross at ${P(t.x0,t.y0)}, so that is the solution. (${P(t.x0+t.d1,t.y0+t.n1)} is on line 1 only.)`};
}

/* ---------- shared word problems (5.1–5.3) ---------- */
const SYSW=[
  ()=>{const c=pick([6,8,10,12]),a=c+pick([4,6,8,10]);let n1,m1,n2,m2;do{n1=R(2,9);m1=R(2,9);n2=R(2,9);m2=R(2,9)}while(n1*m2===n2*m1);
    return{s:`A museum sells ${n1} child tickets and ${m1} adult tickets for $${n1*c+m1*a}. Later it sells ${n2} child tickets and ${m2} adult tickets for $${n2*c+m2*a}.`,q:'Find the price of one child ticket and one adult ticket.',x:c,y:a,ans:(x,y)=>`Child $${x}, adult $${y}`,
      e:[`${n1}${V('x')} + ${m1}${V('y')} = ${n1*c+m1*a}`,`${n2}${V('x')} + ${m2}${V('y')} = ${n2*c+m2*a}`],l:[[n1,m1,n1*c+m1*a],[n2,m2,n2*c+m2*a]],xd:'child ticket price',yd:'adult ticket price',how:'elim'}},
  ()=>{const s=pick([4,5,6]),l=s+pick([2,3]),x=R(10,30),y=R(8,25);
    return{s:`You sell small smoothies for $${s} and large smoothies for $${l}. You sell ${x+y} smoothies in all and collect $${s*x+l*y}.`,q:'How many of each size did you sell?',x,y,ans:(a,b)=>`${a} small, ${b} large`,
      e:[`${V('x')} + ${V('y')} = ${x+y}`,`${s}${V('x')} + ${l}${V('y')} = ${s*x+l*y}`],l:[[1,1,x+y],[s,l,s*x+l*y]],xd:'number of small smoothies',yd:'number of large smoothies',how:'sub'}},
  ()=>{let y,x;do{y=pick([4,6,8,10,12]);x=(100-5*y)/2}while(x-y<=0);const k=x-y;
    return{s:`A test is worth 100 points. Each problem is worth either 2 points or 5 points. The number of 5-point problems is ${k} less than the number of 2-point problems.`,q:'How many problems of each type are on the test?',x,y,ans:(a,b)=>`${a} two-point, ${b} five-point`,
      e:[`2${V('x')} + 5${V('y')} = 100`,`${V('y')} = ${V('x')} − ${k}`],l:[[2,5,100],[-1,1,-k]],xd:'number of 2-point problems',yd:'number of 5-point problems',how:'sub'}},
  ()=>{const r1=pick([8,9,10]),r2=pick([5,6,7]),x=R(10,30),y=R(8,25);
    return{s:`An elliptical trainer burns ${r1} calories per minute and a stationary bike burns ${r2} calories per minute. You exercise for ${x+y} minutes and burn ${r1*x+r2*y} calories.`,q:'How many minutes did you spend on each machine?',x,y,ans:(a,b)=>`${a} min elliptical, ${b} min bike`,
      e:[`${V('x')} + ${V('y')} = ${x+y}`,`${r1}${V('x')} + ${r2}${V('y')} = ${r1*x+r2*y}`],l:[[1,1,x+y],[r1,r2,r1*x+r2*y]],xd:'minutes on the elliptical',yd:'minutes on the bike',how:'sub'}},
  ()=>{const fee=pick([15,18,20,22]),q=pick([4,5,6]);const a=R(4,5),b=a+R(2,3);
    return{s:`A service center charges a fee plus a price per quart of oil. Customer A gets ${a} quarts and pays $${fee+q*a}. Customer B gets ${b} quarts and pays $${fee+q*b}.`,q:'Find the fee and the price per quart.',x:fee,y:q,ans:(x,y)=>`Fee $${x}, $${y} per quart`,
      e:[`${V('x')} + ${a}${V('y')} = ${fee+q*a}`,`${V('x')} + ${b}${V('y')} = ${fee+q*b}`],l:[[1,a,fee+q*a],[1,b,fee+q*b]],xd:'fee',yd:'price per quart',how:'elim'}},
  ()=>{const big=pick([30,35,40]),sm=pick([20,25]);let n1,m1,n2,m2;do{n1=R(2,5);m1=R(1,4);n2=R(1,4);m2=R(2,5)}while(n1*m2===n2*m1);
    return{s:`A business buys large and small delivery vans for two locations. Location A gets ${n1} large and ${m1} small vans for $${(n1*big+m1*sm)},000. Location B gets ${n2} large and ${m2} small vans for $${(n2*big+m2*sm)},000.`,q:'What is the cost of each type of van?',x:big,y:sm,ans:(x,y)=>`Large $${x},000, small $${y},000`,
      e:[`${n1}${V('x')} + ${m1}${V('y')} = ${n1*big+m1*sm}`,`${n2}${V('x')} + ${m2}${V('y')} = ${n2*big+m2*sm}`],l:[[n1,m1,n1*big+m1*sm],[n2,m2,n2*big+m2*sm]],xd:'cost of a large van (thousands)',yd:'cost of a small van (thousands)',how:'elim'}}
];
function sysWord(method){
  let c;do{c=pick(SYSW)()}while(method==='sub'&&!(c.how==='sub'||c.l[0][0]===1));const{x,y}=c;const[[a1,b1,c1],[a2,b2,c2]]=c.l;
  const m=mk(c.ans(x,y),[c.ans(y,x),c.ans(x+1,y-1),c.ans(x-1,y+2)],()=>c.ans(x+2,y));
  const intro=`Let ${V('x')} be the ${c.xd} and ${V('y')} the ${c.yd}. The system is ${sysH(c.e)}`;
  let how;
  if(method==='graph')how=`Graph both equations. They intersect at ${P(x,y)}, so ${V('x')} = ${x} and ${V('y')} = ${y}.`;
  else if(method==='sub'||(method==='any'&&c.how==='sub')){
    if(b2===1&&a2===-1){const k=-c2;how=`Substitute ${V('y')} = ${V('x')} − ${k} into the first equation: ${a1}${V('x')} + ${b1}(${V('x')} − ${k}) = ${c1}. Then ${a1+b1}${V('x')} − ${b1*k} = ${c1}, so ${a1+b1}${V('x')} = ${c1+b1*k} and ${V('x')} = ${x}. Then ${V('y')} = ${x} − ${k} = ${y}.`}
    else if(a1===1&&b1===1)how=`Solve the first equation for ${V('y')}: ${V('y')} = ${c1} − ${V('x')}. Substitute into the second: ${a2}${V('x')} + ${b2}(${c1} − ${V('x')}) = ${c2}, so ${a2-b2}${V('x')} = ${c2-b2*c1} and ${V('x')} = ${x}. Then ${V('y')} = ${c1} − ${x} = ${y}.`;
    else if(a1===1&&a2===1)how=`Solve the first equation for ${V('x')}: ${V('x')} = ${c1} − ${b1}${V('y')}. Substitute into the second: (${c1} − ${b1}${V('y')}) + ${b2}${V('y')} = ${c2}, so ${b2-b1}${V('y')} = ${c2-c1} and ${V('y')} = ${y}. Then ${V('x')} = ${c1} − ${b1}(${y}) = ${x}.`;
    else how=`Solve one equation for a variable and substitute into the other. The solution is ${V('x')} = ${x}, ${V('y')} = ${y}.`;
  }else{
    const g=lcm(Math.abs(b1),Math.abs(b2)),k1=g/b1,k2=g/b2;
    how=`To eliminate ${V('y')}, ${k1===1&&k2===1?'notice both':`multiply ${[k1>1?`the first equation by ${k1}`:'',k2>1?`the second equation by ${k2}`:''].filter(Boolean).join(' and ')} so both`} ${V('y')}-terms are ${g}${V('y')}. Subtract: ${sn(a1*k1-a2*k2)}${V('x')} = ${sn(c1*k1-c2*k2)}, so ${V('x')} = ${x}. Substitute back to get ${V('y')} = ${y}.`;
  }
  return{skill:method==='graph'?'Systems in context':method==='sub'?'Substitution in context':'Elimination in context',prompt:`${c.s} ${c.q}`,
    vis:card('Set up a system','one unknown → x, the other → y','Write one equation for each fact you are given.'),
    rvis:{type:'graph',win:[0,niceCeil(Math.max(x,y)*1.6),0,niceCeil(Math.max(x,y)*1.6)],xTitle:c.xd,yTitle:c.yd,items:[Gfn(t=>(c1-a1*t)/b1),Gfn(t=>(c2-a2*t)/b2,'curve2')],reveal:[Gpt(x,y,P(x,y))]},
    ...m,explain:`${intro}. ${how} Check: ${a1}(${x}) + ${b1}(${y}) = ${a1*x+b1*y} ✓ and ${a2}(${x}) + ${b2}(${y}) = ${a2*x+b2*y} ✓.`};
}
const s51_word=()=>sysWord('graph'),s52_word=()=>sysWord('sub'),s53_word=()=>sysWord('elim');

/* ---------- 5.2 Substitution ---------- */
function s52_solve(){
  const x0=nz(-6,6),y0=nz(-6,6);const solvedX=Math.random()<.3;let e1,sub,A,B,C,m,b,wrongOn1;
  if(!solvedX){m=nz(-4,4);b=y0-m*x0;({A,B,C}=stdThru(x0,y0,(A,B)=>A+B*m===0));e1=yEq(m,1,b);
    sub=`Substitute ${L(m,b)} for ${V('y')} in the second equation: ${coefX(A,1,'x')} ${B<0?'−':'+'} ${Math.abs(B)}(${L(m,b)}) = ${sn(C)}. Simplify: ${L(A+B*m,B*b)} = ${sn(C)}, so ${coefX(A+B*m,1,'x')} = ${sn(C-B*b)} and ${V('x')} = ${sn(x0)}. Then ${V('y')} = ${sn(m)}(${sn(x0)}) ${b<0?'−':'+'} ${Math.abs(b)} = ${sn(y0)}.`;
    wrongOn1=P(x0+1,m*(x0+1)+b)}
  else{m=nz(-4,4);b=x0-m*y0;({A,B,C}=stdThru(x0,y0,(A,B)=>A*m+B===0));e1=`${V('x')} = ${L(m,b,'y')}`;
    sub=`Substitute ${L(m,b,'y')} for ${V('x')} in the second equation: ${sn(A)}(${L(m,b,'y')}) ${B<0?'−':'+'} ${Math.abs(B)}${V('y')} = ${sn(C)}. Simplify: ${L(A*m+B,A*b,'y')} = ${sn(C)}, so ${V('y')} = ${sn(y0)}. Then ${V('x')} = ${sn(m)}(${sn(y0)}) ${b<0?'−':'+'} ${Math.abs(b)} = ${sn(x0)}.`;
    wrongOn1=P(m*(y0+1)+b,y0+1)}
  const mm=mk(P(x0,y0),[P(y0,x0),wrongOn1,P(-x0,y0),P(x0,-y0)],()=>P(x0+1,y0+1));
  return{skill:'Solving by substitution',prompt:`Solve the system by substitution: ${sysH([e1,eqStd(A,B,C)])}`,vis:card('Substitution','replace a variable with an equal expression','One equation is already solved for a variable. Substitute it into the other one.'),
    rvis:{type:'graph',win:[-10,10,-10,10],items:[solvedX?Gfn(x=>(x-b)/m):Gfn(x=>m*x+b),Gfn(x=>(C-A*x)/B,'curve2')],reveal:[Gpt(x0,y0,P(x0,y0))]},...mm,explain:sub};
}
function s52_setup(){
  const x0=nz(-5,5),y0=nz(-5,5),m=nz(-4,4),b=nz(-8,8);const{A,B,C}=stdThru(x0,y0,(A,B)=>A+B*m===0);
  const Ax=coefX(A,1,'x'),Bn=Math.abs(B)===1?'':Math.abs(B);const Bs=`${B<0?'−':'+'} ${Bn}`;
  const right=`${Ax} ${Bs}(${L(m,b)}) = ${sn(C)}`;
  const opts=[`${A===1?'':sn(A)}(${L(m,b)}) ${Bs}${V('y')} = ${sn(C)}`,`${Ax} ${Bs}${L(m,b)} = ${sn(C)}`,`${Ax} ${Bs}(${L(m,-b)}) = ${sn(C)}`];
  const mm=mk(right,opts,()=>`${Ax} ${Bs}(${L(-m,b)}) = ${sn(C)}`);
  return{skill:'Setting up substitution',prompt:`To solve ${sysH([yEq(m,1,b),eqStd(A,B,C)])} by substitution, which equation should you write next?`,vis:card('Substitution','y = … → put (…) where y is',''),
    ...mm,explain:`The first equation says ${V('y')} = ${L(m,b)}, so replace ${V('y')} in the second equation with (${L(m,b)}). Keep the parentheses so ${B<0?'−':''}${Math.abs(B)===1?'the sign':Math.abs(B)} multiplies <b>both</b> terms: ${right}.`};
}

/* ---------- 5.3 Elimination ---------- */
function elimSys(){
  let x0,y0,a1,b1,a2,b2,f;
  do{x0=nz(-6,6);y0=nz(-6,6);const t=pick(['add','sub','mul','mul']);b2=nz(-4,4);
    f=t==='add'?1:t==='sub'?-1:pick([2,3,-2,-3]);if(Math.abs(f)>1&&Math.abs(b2)>2)b2=b2>0?1:-1;
    b1=-f*b2;a1=nz(-6,6);a2=nz(-5,5)}while(a1*b2-a2*b1===0||Math.abs(b1)>9||(Math.abs(f)===1&&Math.random()<.3&&false));
  const c1=a1*x0+b1*y0,c2=a2*x0+b2*y0;return{x0,y0,a1,b1,a2,b2,c1,c2,f}
}
const eqR=(a,b,c)=>`${coefX(a,1,'x')} ${b<0?'−':'+'} ${coefX(Math.abs(b),1,'y')} = ${sn(c)}`;
const fDesc=f=>f===1?'Add the equations':f===-1?'Subtract Equation 2 from Equation 1':f>0?`Multiply Equation 2 by ${f}, then add the equations`:`Multiply Equation 2 by ${-f}, then subtract it from Equation 1`;
function s53_solve(){
  const s=elimSys();const nx=s.a1+s.f*s.a2,nc=s.c1+s.f*s.c2;
  const m=mk(P(s.x0,s.y0),[P(s.y0,s.x0),P(-s.x0,s.y0),P(s.x0,-s.y0),P(s.x0,s.y0+1)],()=>P(s.x0+1,s.y0));
  return{skill:'Solving by elimination',prompt:`Solve the system by elimination: ${sysH([eqR(s.a1,s.b1,s.c1),eqR(s.a2,s.b2,s.c2)])}`,vis:card('Elimination','make one variable cancel','Add or subtract the equations (multiplying first if needed) so x or y disappears.'),
    rvis:{type:'graph',win:[-10,10,-10,10],items:[Gfn(x=>(s.c1-s.a1*x)/s.b1),Gfn(x=>(s.c2-s.a2*x)/s.b2,'curve2')],reveal:[Gpt(s.x0,s.y0,P(s.x0,s.y0))]},
    ...m,explain:`${fDesc(s.f)} to eliminate ${V('y')}: ${coefX(nx,1,'x')} = ${sn(nc)}, so ${V('x')} = ${sn(s.x0)}. Substitute into Equation 1: ${sn(s.a1)}(${sn(s.x0)}) ${s.b1<0?'−':'+'} ${Math.abs(s.b1)}${V('y')} = ${sn(s.c1)}, so ${V('y')} = ${sn(s.y0)}. The solution is ${P(s.x0,s.y0)}.`};
}
function s53_step(){
  const s=elimSys();const f=s.f;const right=fDesc(f);
  const alt=f===1?'Subtract Equation 2 from Equation 1':f===-1?'Add the equations':f>0?`Multiply Equation 2 by ${f}, then subtract it from Equation 1`:`Multiply Equation 2 by ${-f}, then add the equations`;
  const m=mk(right,[alt,Math.abs(f)>1?'Add the equations':`Multiply Equation 2 by 2, then add the equations`,`Multiply Equation 1 by ${Math.max(2,Math.abs(f))}, then add the equations`],()=>'Subtract Equation 2 from Equation 1');
  return{skill:'Choosing an elimination step',prompt:`Which step eliminates ${V('y')} from the system ${sysH([eqR(s.a1,s.b1,s.c1),eqR(s.a2,s.b2,s.c2)])}?`,vis:card('Goal','y-terms that add to 0','Opposite coefficients → add. Equal coefficients → subtract.'),
    ...m,explain:`The ${V('y')}-coefficients are ${sn(s.b1)} and ${sn(s.b2)}. ${Math.abs(f)>1?`Multiplying Equation 2 by ${Math.abs(f)} makes its ${V('y')}-term ${sn(s.b2*Math.abs(f))}${V('y')}. `:''}${f>0?`Now the ${V('y')}-terms are opposites, so <b>add</b>`:`Now the ${V('y')}-terms are equal, so <b>subtract</b>`}: the ${V('y')}-terms cancel and you get ${coefX(s.a1+f*s.a2,1,'x')} = ${sn(s.c1+f*s.c2)}.`};
}

/* ---------- 5.4 Special Systems ---------- */
const SPEC={one:'One solution',none:'No solution',inf:'Infinitely many solutions',two:'Exactly two solutions'};
function specSys(kind){
  const[n,d]=pick(SLS);const b=nz(-5,5),k=pick([2,3,-2,-1]);let b2=b,n2=n,d2=d;
  if(kind==='none'){do{b2=nz(-6,6)}while(b2===b)}
  if(kind==='one'){do{[n2,d2]=pick(SLS)}while(sameish(n,d,n2,d2));b2=nz(-5,5)}
  const e1=yEq(n,d,b);const e2=kind==='one'?eqStd(-n2,d2,d2*b2):eqStd(-n*k,d*k,d*k*b2);
  return{n,d,b,n2,d2,b2,k,e1,e2};
}
function s54_count(){
  const kind=pick(['one','none','inf']);const s=specSys(kind);
  const m=mk(SPEC[kind],Object.values(SPEC),()=>SPEC.two);
  const why=kind==='one'?`The slopes are different (${fracH(s.n,s.d)} and ${fracH(s.n2,s.d2)}), so the lines cross exactly once: one solution.`
    :kind==='none'?`Solve the second equation for ${V('y')}: ${yEq(s.n,s.d,s.b2)}. Same slope (${fracH(s.n,s.d)}) but different y-intercepts (${sn(s.b)} and ${sn(s.b2)}), so the lines are <b>parallel</b>: no solution.`
    :`Solve the second equation for ${V('y')}: ${yEq(s.n,s.d,s.b)}. That is the <b>same line</b> as the first equation, so every point on it is a solution: infinitely many.`;
  return{skill:'How many solutions?',prompt:`How many solutions does the system ${sysH([s.e1,s.e2])} have?`,vis:card('Compare slopes and y-intercepts','different slopes → 1 · same slope, different b → 0 · same line → ∞',''),
    rvis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(x=>s.n/s.d*x+s.b),kind==='one'?Gfn(x=>s.n2/s.d2*x+s.b2,'curve2'):Gfn(x=>s.n/s.d*x+s.b2,'curve2 dash')],reveal:[]},...m,explain:why};
}
function s54_graph(){
  const kind=pick(['one','none','inf']);const s=specSys(kind);const f1=x=>s.n/s.d*x+s.b,f2=kind==='one'?x=>s.n2/s.d2*x+s.b2:x=>s.n/s.d*x+s.b2;
  const m=mk(SPEC[kind],Object.values(SPEC),()=>SPEC.two);
  return{skill:'Reading special systems',prompt:`The graph shows a system of two linear equations${kind==='inf'?' (the pink dashed line lies on top of the teal line)':''}. How many solutions does it have?`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(f1),Gfn(f2,kind==='inf'?'curve2 dash':'curve2')],reveal:[]},
    ...m,explain:kind==='one'?'The lines cross at exactly one point, so there is one solution.':kind==='none'?'The lines are parallel (same slope, different y-intercepts). They never meet, so there is no solution.':'Both equations graph as the same line. Every point on it is a solution, so there are infinitely many solutions.'};
}
function s54_solve(){
  const kind=pick(['one','none','inf']);let A,B,C,k,d=0,x0,y0,e1,e2,rhs;
  do{A=nz(-5,5);B=nz(-5,5)}while(gcd(A,B)!==1);k=pick([2,3,-2,-3]);x0=nz(-4,4);y0=nz(-4,4);C=A*x0+B*y0;
  if(kind==='one'){let A2,B2;do{A2=nz(-5,5);B2=nz(-5,5)}while(A2*B===A*B2);e1=eqR(A,B,C);e2=eqR(A2,B2,A2*x0+B2*y0);rhs=null}
  else{d=kind==='none'?nz(-6,6):0;e1=eqR(A,B,C);e2=eqR(k*A,k*B,k*C+d)}
  const right=kind==='one'?P(x0,y0):SPEC[kind];
  const m=mk(right,[SPEC.none,SPEC.inf,P(x0,y0),P(0,0)].filter(v=>v!==right),()=>P(y0,x0));
  const ex=kind==='one'?`The ${V('x')}- and ${V('y')}-coefficients are not proportional, so the lines have different slopes and cross once. Eliminating a variable gives ${P(x0,y0)}. Check it in both equations.`
    :`Multiply Equation 1 by ${sn(k)}: ${eqR(k*A,k*B,k*C)}. Subtract Equation 2: the variables all cancel and you get 0 = ${sn(-d)}. ${d?'That is <b>false</b>, so there is no solution (the lines are parallel).':'That is <b>always true</b>, so there are infinitely many solutions (the equations are the same line).'}`;
  return{skill:'Solving special systems',prompt:`Solve the system ${sysH([e1,e2])}.`,vis:card('Watch for','0 = 0 or 0 = a nonzero number','If both variables cancel, check whether the statement left is true or false.'),...m,explain:ex};
}
const SPW=[
  ()=>{const r=pick([3,4,5]),h=pick([1,2]);return{s:`You and a friend both walk at ${r} miles per hour on the same trail. Your friend starts ${h} mile${h>1?'s':''} ahead of you. Will you catch up?`,sys:[`${V('y')} = ${r}${V('x')}`,`${V('y')} = ${r}${V('x')} + ${h}`],k:'none',
      ans:'No solution: you never catch up.',why:`The distances are ${V('y')} = ${r}${V('x')} and ${V('y')} = ${r}${V('x')} + ${h}. Same slope, different y-intercepts, so the lines are parallel and never meet.`}},
  ()=>{const f=pick([10,15,20]),m=pick([8,10,12]);return{s:`Streaming service A charges a $${f} sign-up fee plus $${m} per month. Service B charges $${m} per month plus a $${f} activation fee. When do they cost the same?`,sys:[`${V('y')} = ${m}${V('x')} + ${f}`,`${V('y')} = ${m}${V('x')} + ${f}`],k:'inf',
      ans:'Infinitely many solutions: they always cost the same.',why:`Both costs are ${V('y')} = ${m}${V('x')} + ${f}. The equations are the same line, so the costs are equal for every number of months.`}},
  ()=>{const h1=pick([10,12]),h2=h1-pick([2,3]),r=pick([1,2]);return{s:`Candle A is ${h1} inches tall and candle B is ${h2} inches tall. Both burn ${r} inch${r>1?'es':''} per hour. When will they be the same height?`,sys:[`${V('y')} = ${h1} − ${r===1?'':r}${V('x')}`,`${V('y')} = ${h2} − ${r===1?'':r}${V('x')}`],k:'none',
      ans:'No solution: they are never the same height.',why:`Same rate (slope −${r}) but different starting heights, so the lines are parallel and never meet.`}},
  ()=>{const f1=pick([20,30]),r1=pick([12,15]),r2=r1-pick([3,5]),t=R(3,8),f2=f1+(r1-r2)*t;return{s:`Gym A charges $${f1} plus $${r1} per month. Gym B charges $${f2} plus $${r2} per month. When do they cost the same?`,sys:[`${V('y')} = ${r1}${V('x')} + ${f1}`,`${V('y')} = ${r2}${V('x')} + ${f2}`],k:'one',
      ans:`One solution: after ${t} months.`,why:`The slopes are different, so the lines cross once. ${r1}${V('x')} + ${f1} = ${r2}${V('x')} + ${f2} gives ${r1-r2}${V('x')} = ${f2-f1}, so ${V('x')} = ${t}.`}}
];
function s54_word(){
  const c=pick(SPW)();const opts=['No solution: '+(c.k==='none'?c.ans.split(': ')[1]:'they never meet.'),'Infinitely many solutions: '+(c.k==='inf'?c.ans.split(': ')[1]:'they are always equal.'),c.k==='one'?c.ans:'One solution: after 1 hour.','One solution: at the start.'];
  const m=mk(c.ans,opts,()=>opts[3]);
  return{skill:'Special systems in context',prompt:`${c.s}`,vis:card('The system',sysH(c.sys),'Compare the slopes and y-intercepts.'),...m,explain:c.why};
}

/* ---------- 5.5 Solving Equations by Graphing ---------- */
function s55_linear(){
  let a,b,c,d,x0,y0;do{a=nz(-3,3);c=nz(-3,3);x0=nz(-5,5);b=R(-6,6);y0=a*x0+b;d=y0-c*x0}while(a===c||Math.abs(y0)>6||Math.abs(d)>8||x0===y0);
  const m=mk(`${V('x')} = ${sn(x0)}`,[`${V('x')} = ${sn(y0)}`,`${V('x')} = ${sn(-x0)}`,`${V('x')} = ${sn(b)}`],()=>`${V('x')} = ${sn(x0+1)}`);
  return{skill:'Solving equations by graphing',prompt:`The graph shows ${V('y')} = ${L(a,b)} and ${V('y')} = ${L(c,d)}. Use it to solve ${L(a,b)} = ${L(c,d)}.`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[Gfn(x=>a*x+b),Gfn(x=>c*x+d,'curve2')],reveal:[Gpt(x0,y0,P(x0,y0)),Gseg(x0,y0,x0,0,'guide')]},
    ...m,explain:`The lines intersect at ${P(x0,y0)}. The solution of the equation is the <b>x-coordinate</b>, ${V('x')} = ${sn(x0)}, because that is where both sides have the same value (${sn(y0)}). Check: ${sn(a*x0+b)} = ${sn(c*x0+d)} ✓.`};
}
function s55_abs(){
  let h,m,b,sols,g=0;
  do{h=R(-4,4);m=pick([0,0,2,-2,3,-3]);b=R(-2,6);const c1=(b+h)/(1-m),c2=(h-b)/(1+m);sols=[c1,c2].filter(x=>m*x+b>=0&&isFinite(x));g++;
    if(sols.some(x=>!isInt(x)))sols=null}while(g<500&&(!sols||!sols.length||sols.some(x=>Math.abs(x)>7)));
  sols=[...new Set(sols)].sort((p,q)=>p-q);
  const SH=a=>a.length?a.map(v=>`${V('x')} = ${sn(v)}`).join(' and '):'No solution';
  const m2=mk(SH(sols),[SH(sols.map(v=>-v)),SH([sols[0]]),SH(sols.map(v=>m*v+b)),'No solution'],()=>SH([sols[0]+1]));
  return{skill:'Absolute value equations by graphing',prompt:`Use the graph to solve |${L(1,-h)}| = ${L(m,b)}.`,
    vis:{type:'graph',win:[-8,8,-4,12],items:[Gfn(x=>Math.abs(x-h)),Gfn(x=>m*x+b,'curve2')],reveal:sols.map(v=>Gpt(v,m*v+b,P(v,m*v+b)))},
    ...m2,explain:`Graph ${V('y')} = |${L(1,-h)}| (the V) and ${V('y')} = ${L(m,b)}. They meet at ${sols.map(v=>P(v,m*v+b)).join(' and ')}, so ${SH(sols)}. ${sols.length===1?'They cross only once.':'Each intersection gives one solution.'}`};
}
const BAL=[
  ()=>{let h1,r1,h2,r2,t;do{h1=10*R(1,8);r1=pick([10,15,20]);r2=pick([5,10,15]);t=R(2,8);h2=h1+(r1+r2)*t}while(h2>300);
    return{s:`Hot-air balloon A is ${h1} feet high and rises ${r1} feet per minute. Balloon B is ${h2} feet high and descends ${r2} feet per minute. Their heights are ${fx('f')} = ${r1}${V('x')} + ${h1} and ${fx('g')} = −${r2}${V('x')} + ${h2}.`,q:'After how many minutes are the balloons at the same height?',t,f:x=>r1*x+h1,g:x=>-r2*x+h2,u:'minutes',xT:'minutes',yT:'height (ft)'}},
  ()=>{let a,ra,b,rb,t;do{a=pick([20,24,30]);ra=pick([2,3]);rb=ra-1;t=R(2,8);b=a-(ra-rb)*t}while(b<=0||a-ra*t<=1);
    return{s:`Candle A is ${a} cm tall and burns ${ra} cm per hour. Candle B is ${b} cm tall and burns ${rb} cm per hour. Their heights are ${fx('f')} = −${ra}${V('x')} + ${a} and ${fx('g')} = −${rb===1?'':rb}${V('x')} + ${b}.`,q:'After how many hours are the candles the same height?',t,f:x=>-ra*x+a,g:x=>-rb*x+b,u:'hours',xT:'hours',yT:'height (cm)'}}
];
function s55_word(){
  const c=pick(BAL)();const val=c.f(c.t);
  const U=v=>`${v} ${v===1?c.u.slice(0,-1):c.u}`;const m=mk(U(c.t),[U(val),U(c.t+1),U(Math.max(1,c.t-2))],()=>U(c.t+2));
  const xm=niceCeil(c.t*1.8),ym=niceCeil(Math.max(c.f(0),c.g(0),c.f(xm),c.g(xm),val)*1.1);
  return{skill:'Solving equations by graphing in context',prompt:`${c.s} ${c.q}`,
    vis:{type:'graph',win:[0,xm,0,ym],xTitle:c.xT,yTitle:c.yT,items:[Gfn(c.f,'curve',0,xm),Gfn(c.g,'curve2',0,xm)],reveal:[Gpt(c.t,val,P(c.t,val))]},
    ...m,explain:`Solve ${fx('f')} = ${fx('g')} by finding where the graphs intersect: ${P(c.t,val)}. The <b>x-coordinate</b> is the answer: after ${c.t} ${c.u}, both are at ${val}.`};
}

/* ---------- 5.6 Linear Inequalities in Two Variables ---------- */
function halfSpec(){const[n,d]=pick([[1,1],[2,1],[-1,1],[-2,1],[1,2],[-1,2],[3,1],[-3,1],[0,1]]);const b=nz(-4,4),o=pick(['<','<=','>','>=']);return{n,d,b,o,f:x=>n/d*x+b}}
const halfItems=(h,cls='shade',xr)=>[Ghalf(h.n/h.d,h.b,h.o[0]==='>',cls,xr),Gfn(h.f,strict(h.o)?(cls==='shade'?'curve dash':'curve2 dash'):(cls==='shade'?'curve':'curve2'))];
function s56_check(){
  const h=halfSpec();const pts=[];for(let x=-6;x<=6;x++)for(let y=-6;y<=6;y++)pts.push([x,y]);
  const yes=shuffle(pts.filter(([x,y])=>tst(h.o,y,h.f(x))&&Math.abs(y-h.f(x))>.5)),no=shuffle(pts.filter(([x,y])=>!tst(h.o,y,h.f(x))));
  const on=pts.filter(([x,y])=>Math.abs(y-h.f(x))<1e-9);
  const right=yes[0],wrongs=strict(h.o)&&on.length?[pick(on),...no.slice(0,2)]:no.slice(0,3);
  const m=mk(P(...right),wrongs.map(p=>P(...p)),()=>P(...no[3]));
  return{skill:'Checking solutions',prompt:`Which ordered pair is a solution of ${yIn(h.o,h.n,h.d,h.b)}?`,vis:card('Check','substitute x and y','The point is a solution if the inequality is true.'),
    rvis:{type:'graph',win:[-7,7,-7,7],items:[...halfItems(h),Gpt(right[0],right[1],P(...right))],reveal:[]},
    ...m,explain:`Substitute ${P(...right)}: ${sn(right[1])} ${OPH[h.o]} ${fracH(h.n,h.d)==='0'?'':`${fracH(h.n,h.d)}(${sn(right[0])}) ${h.b<0?'−':'+'} `}${fracH(h.n,h.d)==='0'?sn(h.b):Math.abs(h.b)} → ${sn(right[1])} ${OPH[h.o]} ${sn(h.f(right[0]))}, which is true. Each of the other points makes it false${strict(h.o)?' (a point on a dashed boundary is not a solution)':''}.`};
}
function s56_fromGraph(){
  const h=halfSpec();const m=mk(yIn(h.o,h.n,h.d,h.b),[yIn(TOG[h.o],h.n,h.d,h.b),yIn(FLIP[h.o],h.n,h.d,h.b),yIn(FLIP[TOG[h.o]],h.n,h.d,h.b)],()=>yIn(h.o,h.n,h.d,h.b+1));
  return{skill:'Reading inequality graphs',prompt:`Which inequality is represented by the graph?`,vis:{type:'graph',win:[-7,7,-7,7],items:halfItems(h),reveal:[Gpt(0,h.b,P(0,h.b),'pdot',{anchor:'end',dx:-9})]},
    ...m,explain:`The boundary line is ${V('y')} = ${linE(h.n,h.d,h.b)}. It is ${strict(h.o)?'<b>dashed</b>, so points on it are not included (&lt; or &gt;)':'<b>solid</b>, so points on it are included (≤ or ≥)'}. The shading is ${h.o[0]==='>'?'<b>above</b> the line, so use &gt; or ≥':'<b>below</b> the line, so use &lt; or ≤'}. The inequality is ${yIn(h.o,h.n,h.d,h.b)}.`};
}
function s56_toGraph(){
  const h=halfSpec();const vs=[h.o,TOG[h.o],FLIP[h.o],FLIP[TOG[h.o]]].map(o=>graphSVG({win:[-6,6,-6,6],mini:true,lx:2,ly:2,items:halfItems({...h,o})},false));
  const m=mk(vs[0],vs.slice(1),()=>vs[1]);
  return{skill:'Graphing inequalities in two variables',prompt:`Which graph represents ${yIn(h.o,h.n,h.d,h.b)}?`,vis:card('Two decisions','dashed or solid? · above or below?','&lt;, &gt; → dashed. ≤, ≥ → solid. y &gt; → shade above. y &lt; → shade below.'),
    ...m,explain:`Graph the boundary ${V('y')} = ${linE(h.n,h.d,h.b)} as a ${strict(h.o)?'dashed':'solid'} line, because the symbol is ${OPH[h.o]}. Then shade ${h.o[0]==='>'?'above':'below'} the line, because ${V('y')} is ${h.o[0]==='>'?'greater':'less'} than the expression. (Test (0, 0): 0 ${OPH[h.o]} ${sn(h.b)} is ${tst(h.o,0,h.b)?'true, so (0, 0) is in the shaded region':'false, so (0, 0) is not shaded'}.)`};
}
const INW=[
  ()=>{const a=pick([10,12,15]),b=pick([8,9,10]),T=pick([120,150,180]);return{s:`You earn $${a} per hour tutoring and $${b} per hour mowing lawns. You want to earn at least $${T} this month.`,xd:'hours tutoring',yd:'hours mowing',a,b,T,o:'>=',goal:'meets your goal'}},
  ()=>{const a=pick([3,4]),b=pick([2,5]),T=pick([30,36,40]);return{s:`Apples cost $${a} per pound and bananas cost $${b} per pound. You can spend at most $${T}.`,xd:'pounds of apples',yd:'pounds of bananas',a,b,T,o:'<=',goal:'you can afford'}},
  ()=>{const a=pick([5,6]),b=pick([8,10]),T=pick([100,120]);return{s:`A fundraiser sells pies for $${a} each and cakes for $${b} each. The club wants to raise more than $${T}.`,xd:'pies sold',yd:'cakes sold',a,b,T,o:'>',goal:'reaches the club’s goal'}}
];
function s56_word(){
  const c=pick(INW)();const ok=(x,y)=>tst(c.o,c.a*x+c.b*y,c.T);const cand=[];for(let x=0;x<=Math.ceil(c.T/c.a)+2;x++)for(let y=0;y<=Math.ceil(c.T/c.b)+2;y++)cand.push([x,y]);
  const yes=shuffle(cand.filter(([x,y])=>ok(x,y)&&Math.abs(c.a*x+c.b*y-c.T)<=c.T*.25)),no=shuffle(cand.filter(([x,y])=>!ok(x,y)&&Math.abs(c.a*x+c.b*y-c.T)<=c.T*.25));
  const ask=pick(['ineq','pt']);const ineq=`${c.a}${V('x')} + ${c.b}${V('y')} ${OPH[c.o]} ${c.T}`;let m;
  if(ask==='ineq')m=mk(ineq,[`${c.a}${V('x')} + ${c.b}${V('y')} ${OPH[FLIP[c.o]]} ${c.T}`,`${c.b}${V('x')} + ${c.a}${V('y')} ${OPH[c.o]} ${c.T}`,`${c.a}${V('x')} + ${c.b}${V('y')} ${OPH[TOG[c.o]]} ${c.T}`],()=>`${V('x')} + ${V('y')} ${OPH[c.o]} ${c.T}`);
  else{const r=yes[0];m=mk(`${r[0]} ${c.xd}, ${r[1]} ${c.yd}`,no.slice(0,3).map(([x,y])=>`${x} ${c.xd}, ${y} ${c.yd}`),()=>`0 ${c.xd}, 0 ${c.yd}`)}
  const X=niceCeil(c.T/c.a*1.15),Y=niceCeil(c.T/c.b*1.15);
  return{skill:'Inequalities in two variables in context',prompt:`${c.s} Let ${V('x')} be the ${c.xd} and ${V('y')} the ${c.yd}. ${ask==='ineq'?'Which inequality models the situation?':`Which combination ${c.goal}?`}`,
    vis:card('Model',ask==='ineq'?'total ? limit':ineq,'Multiply each rate by its amount, add, then compare to the target.'),
    rvis:{type:'graph',win:[0,X,0,Y],xTitle:c.xd,yTitle:c.yd,items:[Ghalf(-c.a/c.b,c.T/c.b,c.o[0]==='>','shade',[0,X]),Gfn(x=>(c.T-c.a*x)/c.b,strict(c.o)?'curve dash':'curve')],reveal:[]},
    ...m,explain:ask==='ineq'?`Total = ${c.a}${V('x')} + ${c.b}${V('y')}. “${c.o==='>='?'At least':c.o==='<='?'At most':'More than'}” means ${OPH[c.o]}, so ${ineq}.`:`Check each pair in ${ineq}. For ${yes[0][0]} and ${yes[0][1]}: ${c.a}(${yes[0][0]}) + ${c.b}(${yes[0][1]}) = ${c.a*yes[0][0]+c.b*yes[0][1]}, and ${c.a*yes[0][0]+c.b*yes[0][1]} ${OPH[c.o]} ${c.T} is true. The other choices make it false.`};
}

/* ---------- 5.7 Systems of Linear Inequalities ---------- */
function twoHalves(){let h1,h2;do{h1=halfSpec();h2=halfSpec()}while(sameish(h1.n,h1.d,h2.n,h2.d));return[h1,h2]}
function s57_check(){
  const[h1,h2]=twoHalves();const pts=[];for(let x=-6;x<=6;x++)for(let y=-6;y<=6;y++)pts.push([x,y]);
  const in1=(x,y)=>tst(h1.o,y,h1.f(x)),in2=(x,y)=>tst(h2.o,y,h2.f(x));
  const yes=shuffle(pts.filter(([x,y])=>in1(x,y)&&in2(x,y))),one=shuffle(pts.filter(([x,y])=>in1(x,y)!==in2(x,y))),none=shuffle(pts.filter(([x,y])=>!in1(x,y)&&!in2(x,y)));
  if(!yes.length)return s57_check();
  const r=yes[0];const wr=[one[0],one[1],none[0]||one[2]].filter(Boolean);
  const m=mk(P(...r),wr.map(p=>P(...p)),()=>P(...(none[1]||one[3])));
  return{skill:'Checking solutions of systems',prompt:`Which ordered pair is a solution of the system ${sysH([yIn(h1.o,h1.n,h1.d,h1.b),yIn(h2.o,h2.n,h2.d,h2.b)])}?`,vis:card('A solution of the system','makes <b>both</b> inequalities true',''),
    rvis:{type:'graph',win:[-7,7,-7,7],items:[...halfItems(h1),...halfItems(h2,'shade2'),Gpt(r[0],r[1],P(...r))],reveal:[]},
    ...m,explain:`${P(...r)} makes both inequalities true, so it lies in the region where the two shadings overlap. Each other choice fails at least one inequality.`};
}
function s57_fromGraph(){
  const[h1,h2]=twoHalves();const S=(o1,o2)=>sysH([yIn(o1,h1.n,h1.d,h1.b),yIn(o2,h2.n,h2.d,h2.b)]);
  const m=mk(S(h1.o,h2.o),[S(FLIP[h1.o],h2.o),S(h1.o,FLIP[h2.o]),S(FLIP[h1.o],FLIP[h2.o]),S(TOG[h1.o],h2.o)],()=>S(TOG[h1.o],TOG[h2.o]));
  const d=h=>`${V('y')} = ${linE(h.n,h.d,h.b)} is ${strict(h.o)?'dashed':'solid'} with shading ${h.o[0]==='>'?'above':'below'} → ${yIn(h.o,h.n,h.d,h.b)}`;
  return{skill:'Writing systems from a graph',prompt:`Which system of inequalities is represented by the graph? (The solution is where the shadings overlap.)`,
    vis:{type:'graph',win:[-7,7,-7,7],items:[...halfItems(h1),...halfItems(h2,'shade2')],reveal:[]},...m,explain:`Teal line: ${d(h1)}. Pink line: ${d(h2)}.`};
}
const SYIN=[
  ()=>{const a=pick([8,10,12]),b=pick([5,6]),T=pick([80,90,100]),N=pick([8,9,10]);return{s:`You can spend at most $${T} on T-shirts that cost $${a} each and hats that cost $${b} each. You want to buy at least ${N} items in all.`,xd:'T-shirts',yd:'hats',a,b,T,N,o1:'<=',o2:'>='}},
  ()=>{const a=pick([2,3]),b=pick([1,2]),T=pick([20,24]),N=pick([8,10]);return{s:`You have at most ${T} hours this week for practice. Each soccer practice takes ${a} hours and each piano lesson takes ${b} hour${b>1?'s':''}. You want at least ${N} practices and lessons in all.`,xd:'soccer practices',yd:'piano lessons',a,b,T,N,o1:'<=',o2:'>='}}
];
function s57_word(){
  const c=pick(SYIN)();const ok1=(x,y)=>c.a*x+c.b*y<=c.T,ok2=(x,y)=>x+y>=c.N;const cand=[];for(let x=0;x<=c.T/c.a+2;x++)for(let y=0;y<=c.T/c.b+2;y++)cand.push([x,y]);
  const yes=shuffle(cand.filter(([x,y])=>ok1(x,y)&&ok2(x,y))),bad1=shuffle(cand.filter(([x,y])=>!ok1(x,y)&&ok2(x,y)&&c.a*x+c.b*y<=c.T*1.3)),bad2=shuffle(cand.filter(([x,y])=>ok1(x,y)&&!ok2(x,y)&&x+y>=c.N-3));
  const ask=pick(['pt','sys']);const sys=sysH([`${c.a}${V('x')} + ${c.b}${V('y')} ≤ ${c.T}`,`${V('x')} + ${V('y')} ≥ ${c.N}`]);let m;
  if(ask==='sys')m=mk(sys,[sysH([`${c.a}${V('x')} + ${c.b}${V('y')} ≥ ${c.T}`,`${V('x')} + ${V('y')} ≥ ${c.N}`]),sysH([`${c.a}${V('x')} + ${c.b}${V('y')} ≤ ${c.T}`,`${V('x')} + ${V('y')} ≤ ${c.N}`]),sysH([`${V('x')} + ${V('y')} ≤ ${c.T}`,`${c.a}${V('x')} + ${c.b}${V('y')} ≥ ${c.N}`])],()=>sysH([`${c.a}${V('x')} + ${c.b}${V('y')} &lt; ${c.T}`,`${V('x')} + ${V('y')} &gt; ${c.N}`]));
  else{const r=yes[0];const F=([x,y])=>`${x} ${c.xd}, ${y} ${c.yd}`;m=mk(F(r),[bad1[0],bad1[1],bad2[0]].filter(Boolean).map(F),()=>F(bad2[1]||[0,0]))}
  const X=niceCeil(Math.max(c.T/c.a,c.N)*1.15),Y=niceCeil(Math.max(c.T/c.b,c.N)*1.15);
  return{skill:'Systems of inequalities in context',prompt:`${c.s} Let ${V('x')} be the number of ${c.xd} and ${V('y')} the number of ${c.yd}. ${ask==='sys'?'Which system models the situation?':'Which purchase plan meets both conditions?'.replace('purchase plan',c.xd==='T-shirts'?'purchase':'plan')}`,
    vis:card('Two conditions → two inequalities',ask==='sys'?'cost limit · item count':sys,''),
    rvis:{type:'graph',win:[0,X,0,Y],xTitle:c.xd,yTitle:c.yd,items:[Ghalf(-c.a/c.b,c.T/c.b,false,'shade',[0,X]),Gfn(x=>(c.T-c.a*x)/c.b),Ghalf(-1,c.N,true,'shade2',[0,X]),Gfn(x=>c.N-x,'curve2')],reveal:[]},
    ...m,explain:ask==='sys'?`The ${c.xd==='T-shirts'?'cost':'time'} is ${c.a}${V('x')} + ${c.b}${V('y')}, which must be at most ${c.T}: ≤. The total number is ${V('x')} + ${V('y')}, which must be at least ${c.N}: ≥.`:`A plan works only if it satisfies both ${c.a}${V('x')} + ${c.b}${V('y')} ≤ ${c.T} and ${V('x')} + ${V('y')} ≥ ${c.N}. ${yes[0][0]} and ${yes[0][1]} give ${c.a*yes[0][0]+c.b*yes[0][1]} ≤ ${c.T} and ${yes[0][0]+yes[0][1]} ≥ ${c.N}. Each other plan breaks one of the conditions.`};
}

return{
  '5.1':{name:'Solving Systems by Graphing',skills:'Check solutions, read and graph systems, real-life systems',color:'var(--s1)',gens:[s51_check,s51_graph,s51_solve],word:[s51_word]},
  '5.2':{name:'Solving Systems by Substitution',skills:'Substitute an expression, solve, real-life problems',color:'var(--s2)',gens:[s52_solve,s52_setup],word:[s52_word]},
  '5.3':{name:'Solving Systems by Elimination',skills:'Add, subtract or multiply to eliminate a variable',color:'var(--s3)',gens:[s53_solve,s53_step],word:[s53_word]},
  '5.4':{name:'Solving Special Systems',skills:'One, none or infinitely many solutions',color:'var(--s4)',gens:[s54_count,s54_graph,s54_solve],word:[s54_word]},
  '5.5':{name:'Solving Equations by Graphing',skills:'f(x) = g(x) by graphing, absolute value equations',color:'var(--s5)',gens:[s55_linear,s55_abs],word:[s55_word]},
  '5.6':{name:'Linear Inequalities in Two Variables',skills:'Check solutions, dashed vs. solid, shading, real-life constraints',color:'var(--s6)',gens:[s56_check,s56_fromGraph,s56_toGraph],word:[s56_word]},
  '5.7':{name:'Systems of Linear Inequalities',skills:'Overlapping regions, write systems from graphs, real-life systems',color:'var(--s7)',gens:[s57_check,s57_fromGraph],word:[s57_word]}
};
})();

/* ============ game ============ */
const CHAPTERS=[
  {id:'1',name:'Solving Linear Equations',sec:CH1},
  {id:'2',name:'Solving Linear Inequalities',sec:CH2},
  {id:'3',name:'Graphing Linear Functions',sec:CH3},
  {id:'4',name:'Writing Linear Functions',sec:CH4},
  {id:'5',name:'Solving Systems of Linear Equations',sec:CH5}
];
const PRESETS=[
  {id:'final',num:'Final exam review',name:'Chapters 1 – 5.2',cls:'final',ids:Object.keys(Object.assign({},CH1,CH2,CH3,CH4)).concat(['5.1','5.2'])},
  {id:'mix',num:'Mixed review',name:'Chapters 1–5',cls:'mix',ids:null}
];
const SEC=Object.assign({},...CHAPTERS.map(c=>c.sec));
const SEC_IDS=Object.keys(SEC);
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const nSecs=CHAPTERS.reduce((n,c)=>n+Object.keys(c.sec).length,0);
$('#chapGrid').innerHTML=CHAPTERS.map(c=>`<label class="chap"><input type="radio" name="chap" value="${c.id}"><span class="chap-num">Chapter ${c.id}</span><span class="chap-name">${c.name}</span><span class="chap-meta">${Object.keys(c.sec).length} sections</span></label>`).join('')
  +PRESETS.map(p=>`<label class="chap ${p.cls}"><input type="radio" name="chap" value="${p.id}"><span class="chap-num">${p.num}</span><span class="chap-name">${p.name}</span><span class="chap-meta">${p.ids?p.ids.length:nSecs} sections</span></label>`).join('');
const curChap=()=>(document.querySelector('input[name=chap]:checked')||{}).value||CHAPTERS.at(-1).id;
const bestKey=()=>'as-best-'+curChap();
function secLabel(id){const s=SEC[id];return`<label class="sec" style="--tc:${s.color}"><input type="checkbox" id="s${id.replace('.','_')}" value="${id}" checked><span class="sec-num">${id}</span><span class="sec-name">${s.name}</span><span class="sec-skills">${s.skills}</span><span class="check" aria-hidden="true"></span></label>`}
function renderSecs(){
  const ch=curChap(),pre=PRESETS.find(p=>p.id===ch);
  const list=pre?CHAPTERS.map(c=>({c,ids:Object.keys(c.sec).filter(id=>!pre.ids||pre.ids.includes(id))})).filter(x=>x.ids.length):CHAPTERS.filter(c=>c.id===ch).map(c=>({c,ids:Object.keys(c.sec)}));
  $('#secGrid').innerHTML=list.map(({c,ids})=>(pre?`<div class="sec-head">Chapter ${c.id} · ${c.name}</div>`:'')+ids.map(secLabel).join('')).join('');
  const b=+(store.get(bestKey())||0);$('#bestLine').textContent=b?`Your best score${pre?` in ${pre.num.toLowerCase()}`:` in Chapter ${ch}`}: ${b}`:'';
  $('#setupMsg').textContent='';
}
{const saved=store.get('as-chap');const inp=document.querySelector(`input[name=chap][value="${saved}"]`)||document.querySelector(`input[name=chap][value="${CHAPTERS.at(-1).id}"]`);inp.checked=true}
document.querySelectorAll('input[name=chap]').forEach(i=>i.addEventListener('change',()=>{store.set('as-chap',i.value);renderSecs()}));
renderSecs();
$('#selAll').addEventListener('click',()=>{document.querySelectorAll('#secGrid input').forEach(i=>i.checked=true);$('#setupMsg').textContent=''});
$('#selNone').addEventListener('click',()=>{document.querySelectorAll('#secGrid input').forEach(i=>i.checked=false)});

const CIRC=113.1;
let settings={mode:'practice',secs:SEC_IDS.slice(),count:10,limit:60};
let game=null,tick=null;
const fmtClock=ms=>{const s=Math.floor(ms/1000);return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
const fmtLong=ms=>{const s=Math.round(ms/1000),m=Math.floor(s/60),r=s%60;return m?`${m} min ${r} s`:`${r} s`};
const quizMode=()=>settings.mode==='quiz';

function show(id){for(const s of['start','quiz','end'])$('#'+s).hidden=s!==id;window.scrollTo({top:0})}
function readSettings(){
  settings.mode=document.querySelector('input[name=mode]:checked').value;
  settings.secs=[...document.querySelectorAll('#secGrid input:checked')].map(i=>i.value);
  settings.count=+document.querySelector('input[name=count]:checked').value;
  settings.limit=+document.querySelector('input[name=limit]:checked').value;
}
function buildPlan(){
  const N=settings.count;
  const nWord=Math.min(N,Math.max(2,Math.round(N*.3)));
  const wordSlots=new Set(shuffle([...Array(N).keys()]).slice(0,nWord));
  const seq=[];while(seq.length<N)seq.push(...shuffle(settings.secs.slice()));seq.length=N;
  const bags={};
  const draw=(key,arr)=>{if(!bags[key]||!bags[key].length)bags[key]=shuffle(arr.map((_,i)=>i));return bags[key].pop()};
  return seq.map((sid,i)=>{const w=wordSlots.has(i);return{sid,w,g:draw(sid+(w?'w':'g'),w?SEC[sid].word:SEC[sid].gens)}});
}
function startGame(){
  game={i:0,score:0,streak:0,best:0,results:[],plan:buildPlan(),t0:performance.now(),q:null,answered:false,qt0:0,pick:null};
  $('#qScoreLab').textContent=quizMode()?'Answered':'Score';
  $('#qScore').textContent='0';show('quiz');loadQ();
  clearInterval(tick);tick=setInterval(onTick,100);
}
function loadQ(){
  const p=game.plan[game.i];const s=SEC[p.sid];const list=p.w?s.word:s.gens;let q;
  for(let tries=0;tries<6;tries++){try{q=list[p.g]();break}catch(e){console.error(e);p.g=R(0,list.length-1)}}
  q.sid=p.sid;q.word=p.w;game.q=q;game.answered=false;game.pick=null;game.qt0=performance.now();
  const chip=$('#qTopic');chip.style.setProperty('--tc',s.color);chip.innerHTML=`${p.sid} ${s.name} <span class="sk">${q.skill}</span>`;
  $('#qWord').hidden=!p.w;
  $('#qCount').textContent=`Question ${game.i+1} of ${settings.count}`;
  $('#qProg').style.width=`${game.i/settings.count*100}%`;
  $('#prompt').innerHTML=q.prompt;
  $('#visual').innerHTML=renderVisual(q,false);
  $('#choices').innerHTML=q.choices.map((c,i)=>`<button type="button" class="choice" data-i="${i}" id="ch${i}"><span class="key">${i+1}</span><span>${c}</span><span class="tag"></span></button>`).join('');
  $('#feedback').hidden=true;$('#nextBtn').hidden=true;
  $('#timer').hidden=!settings.limit;
  updateTimer(settings.limit*1000);
  resetQuit();
}
function updateTimer(remain){
  if(!settings.limit)return;
  const frac=Math.max(0,remain)/(settings.limit*1000);
  $('#tRing').style.strokeDashoffset=(CIRC*(1-frac)).toFixed(2);
  $('#tNum').textContent=Math.ceil(Math.max(0,remain)/1000);
  $('#timer').classList.toggle('low',remain<=5000);
}
function onTick(){
  if(!game)return;const now=performance.now();
  $('#qClock').textContent=fmtClock(now-game.t0);
  if(!game.answered&&settings.limit){const remain=settings.limit*1000-(now-game.qt0);updateTimer(remain);if(remain<=0){quizMode()?submitQuiz():answer(-1)}}
}
function record(idx){
  const q=game.q,used=(performance.now()-game.qt0)/1000,ok=idx===q.answer;let pts=0;
  if(ok){pts=100+(settings.limit?Math.round(50*Math.max(0,settings.limit-used)/settings.limit):0);game.score+=pts;game.streak++;game.best=Math.max(game.best,game.streak)}else game.streak=0;
  game.results.push({sid:q.sid,skill:q.skill,word:q.word,ok,idx,used:settings.limit?Math.min(used,settings.limit):used,q});
  return{ok,pts};
}
function choose(i){
  if(!game||game.answered)return;
  if(!quizMode()){answer(i);return}
  game.pick=i;document.querySelectorAll('.choice').forEach((b,j)=>b.classList.toggle('picked',j===i));
  const nb=$('#nextBtn');nb.innerHTML=(game.i+1>=settings.count?'Finish quiz':'Lock in and continue')+' <span class="kbd">Enter</span>';nb.hidden=false;
}
function submitQuiz(){
  if(!game||game.answered)return;game.answered=true;
  record(game.pick??-1);$('#qScore').textContent=game.results.length;
  if(game.i+1>=settings.count)finish();else{game.i++;loadQ()}
}
function answer(idx){
  if(!game||game.answered)return;game.answered=true;
  const q=game.q;const{ok,pts}=record(idx);
  $('#qScore').textContent=game.score;
  if(ok){const p=$('#pop');p.textContent='+'+pts;p.classList.remove('go');void p.offsetWidth;p.classList.add('go')}
  document.querySelectorAll('.choice').forEach((b,i)=>{b.disabled=true;
    if(i===q.answer){b.classList.add('correct');b.querySelector('.tag').textContent='Answer'}
    else if(i===idx){b.classList.add('wrong');b.querySelector('.tag').textContent='Your pick'}
    else b.classList.add('dim')});
  const fb=$('#feedback');fb.className='feedback '+(ok?'ok':'no');
  const head=ok?(game.streak>=3?`Correct! ${game.streak} in a row`:'Correct!'):(idx<0?"Time's up":'Not quite');
  fb.innerHTML=`<div class="head">${head}${ok?` <span class="mono" style="font-size:15px">+${pts}</span>`:''}</div><div class="why">${q.explain}</div>`;
  fb.hidden=false;
  $('#visual').innerHTML=renderVisual(q,true);
  $('#qProg').style.width=`${(game.i+1)/settings.count*100}%`;
  const nb=$('#nextBtn');nb.innerHTML=(game.i+1>=settings.count?'See results':'Next question')+' <span class="kbd">Enter</span>';nb.hidden=false;nb.focus({preventScroll:true});
}
function next(){if(!game||!game.answered)return;if(game.i+1>=settings.count)finish();else{game.i++;loadQ()}}
function finish(){
  clearInterval(tick);const total=performance.now()-game.t0;const r=game.results;const n=r.length;const quiz=quizMode();
  const correct=r.filter(x=>x.ok).length,acc=n?Math.round(correct/n*100):0;
  const avg=n?r.reduce((s,x)=>s+x.used,0)/n:0;const tos=r.filter(x=>x.idx<0).length;
  const words=r.filter(x=>x.word),wordOk=words.filter(x=>x.ok).length;
  const prevBest=+(store.get(bestKey())||0);const isBest=game.score>prevBest;if(isBest)store.set(bestKey(),String(game.score));
  $('#rMode').textContent=quiz?'Quiz complete':'Practice round complete';
  $('#rSummary').innerHTML=`You answered <b>${n} questions</b> in <b>${fmtLong(total)}</b> with <b>${acc}% accuracy</b>.`;
  $('#rScore').textContent=game.score;
  $('#rBest').textContent=isBest&&game.score>0?'New personal best!':`Personal best: ${Math.max(prevBest,game.score)} · Max possible: ${settings.count*(settings.limit?150:100)}`;
  const[title,sub]=acc>=90?['Excellent','You handled graphs, equations and word problems with confidence.']:acc>=70?['Strong work','A few slips. Check the explanations below and try another round.']:acc>=50?['Getting there','You have the basics. Review the explanations below, then play again.']:['Keep practicing','Every round has new questions. Read the explanations below, then try Practice mode.'];
  $('#rTitle').textContent=title;$('#rSub').textContent=sub;
  $('#sQ').textContent=n;$('#sQsub').textContent=`${words.length} word problem${words.length===1?'':'s'}`;
  $('#sAcc').textContent=`${acc}%`;$('#sAccSub').textContent=`${correct} of ${n} correct${settings.limit&&tos?` · ${tos} timed out`:''}`;
  $('#sTotal').textContent=fmtClock(total);$('#sAvg').textContent=`${avg.toFixed(1)}s`;$('#sAvgSub').textContent=`per question · best streak ${game.best}`;
  const row=(label,color,c,t)=>{const pct=t?Math.round(c/t*100):0;return`<div class="trow" style="--tc:${color}"><div class="top"><b>${label}</b><span>${c}/${t} · ${pct}%</span></div><div class="tbar"><span style="width:${pct}%"></span></div></div>`};
  $('#rTopics').innerHTML=settings.secs.map(id=>{const rs=r.filter(x=>x.sid===id);return rs.length?row(`${id} ${SEC[id].name}`,SEC[id].color,rs.filter(x=>x.ok).length,rs.length):''}).join('')
    +row('Word problems','var(--ink-2)',wordOk,words.length)
    +(()=>{const sk={};r.forEach(x=>{sk[x.skill]=sk[x.skill]||[0,0];sk[x.skill][1]++;if(x.ok)sk[x.skill][0]++});const weak=Object.entries(sk).filter(([,v])=>v[0]<v[1]).map(([k])=>k);
      return weak.length?`<p class="best">Skills to review: ${weak.join(', ')}</p>`:''})();
  const list=quiz?r.map((x,i)=>({...x,num:i+1})):r.map((x,i)=>({...x,num:i+1})).filter(x=>!x.ok);
  $('#rRevTitle').textContent=quiz?'Review every question':'Review your misses';
  $('#rReview').innerHTML=list.length?list.map(x=>{const q=x.q;const tbl=q.vis.type==='table'?tableHTML(q.vis.head,q.vis.xs,q.vis.ys,q.vis.hl):'';
    const st=x.ok?'<span class="st ok">✓ Correct</span>':x.idx<0?'<span class="st no">✗ No answer</span>':'<span class="st no">✗ Incorrect</span>';
    return`<div class="rev panel"><div class="rq"><div class="rhead"><span class="qn">Q${x.num}</span><span class="chip" style="--tc:${SEC[x.sid].color}">${x.sid} ${x.skill}</span>${x.word?'<span class="wtag">Word problem</span>':''}${st}</div><div>${q.prompt}</div>${tbl}</div><div class="ra">${x.ok?`<span class="c">Your answer: ${q.choices[x.idx]}</span>`:`<span class="y">Your answer: ${x.idx<0?(quiz?'none':'none (time ran out)'):q.choices[x.idx]}</span><span class="c">Correct: ${q.choices[q.answer]}</span>`}</div><div class="rx">${q.explain}</div></div>`}).join('')
    :`<div class="allgood panel">No misses this round. Try more questions, a shorter timer, or Quiz mode for a bigger challenge.</div>`;
  game=null;show('end');
}
let quitArmed=false;
function resetQuit(){quitArmed=false;$('#quitBtn').textContent='Quit round'}
$('#quitBtn').addEventListener('click',()=>{if(!quitArmed){quitArmed=true;$('#quitBtn').textContent='Click again to quit (progress is lost)';return}clearInterval(tick);game=null;show('start');startHero()});
$('#choices').addEventListener('click',e=>{const b=e.target.closest('.choice');if(b)choose(+b.dataset.i)});
$('#nextBtn').addEventListener('click',()=>quizMode()?submitQuiz():next());
$('#setup').addEventListener('submit',e=>{e.preventDefault();readSettings();if(!settings.secs.length){$('#setupMsg').textContent='Pick at least one section to start.';return}$('#setupMsg').textContent='';stopHero();startGame()});
$('#setup').addEventListener('change',()=>{$('#setupMsg').textContent=''});
$('#againBtn').addEventListener('click',startGame);
$('#setupBtn').addEventListener('click',()=>{show('start');renderSecs();startHero()});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if($('#quiz').hidden||!game)return;
  if(!game.answered&&/^[1-4]$/.test(e.key)){const i=+e.key-1;if(i<game.q.choices.length){e.preventDefault();choose(i)}}
  else if(e.key==='Enter'){
    if(quizMode()&&!game.answered&&game.pick!=null){e.preventDefault();submitQuiz()}
    else if(!quizMode()&&game.answered){e.preventDefault();next()}
  }
});

/* ============ hero demo ============ */
let heroRAF=null;
const heroPts=[[1,1.2],[1.8,2.5],[2.6,1.9],[3.2,3.4],[4.1,3.0],[4.8,4.4],[5.5,3.8],[6.3,5.3],[7.1,4.7],[7.8,6.1],[8.6,5.8],[9.2,6.9]];
const heroSpec={win:[0,10,0,8],items:[...heroPts.map(([x,y])=>Gpt(x,y,null,'dot')),Gfn(x=>.6*x+1,'curve2')],reveal:[]};
function heroInit(){
  $('#heroGraph').innerHTML=graphSVG({...heroSpec,alt:'Scatter plot with a line of fit y = 0.6x + 1 and a point moving along the line'},false);
  const svg=$('#heroGraph svg');const ns='http://www.w3.org/2000/svg';
  const mkEl=(tag,attrs)=>{const el=document.createElementNS(ns,tag);for(const k in attrs)el.setAttribute(k,attrs[k]);svg.appendChild(el);return el};
  heroInit.v=mkEl('line',{class:'guide'});heroInit.h=mkEl('line',{class:'guide'});heroInit.d=mkEl('circle',{class:'pdot',r:7});
}
function heroDraw(x){
  const W=360,H=360,[x0,x1,y0,y1]=heroSpec.win,X=v=>(v-x0)/(x1-x0)*W,Y=v=>H-(v-y0)/(y1-y0)*H;
  const y=.6*x+1,px=X(x),py=Y(y),ax=X(0),ay=Y(0);
  const set=(el,a)=>{for(const k in a)el.setAttribute(k,a[k])};
  set(heroInit.v,{x1:px,y1:ay,x2:px,y2:py});set(heroInit.h,{x1:px,y1:py,x2:ax,y2:py});set(heroInit.d,{cx:px,cy:py});
  $('#heroRead').textContent=`x = ${x.toFixed(1)}, y = ${y.toFixed(2)}`;
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function startHero(){stopHero();if(reduced){heroDraw(4);return}const t0=performance.now();const loop=t=>{heroDraw(5+4*Math.sin((t-t0)/2200));heroRAF=requestAnimationFrame(loop)};heroRAF=requestAnimationFrame(loop)}
function stopHero(){if(heroRAF)cancelAnimationFrame(heroRAF);heroRAF=null}
heroInit();heroDraw(4);startHero();
