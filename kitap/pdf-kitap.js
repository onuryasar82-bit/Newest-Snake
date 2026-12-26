// PDF'in yazısını okuyup okuyucunun blok biçimine çevirir. Yalnızca PDF eklenince yüklenir.
import * as pdfjs from './pdf.js';
pdfjs.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.js',import.meta.url).href;

const duz=t=>(t||'').replace(/\s+/g,' ').trim();
const say=(m,k,n=1)=>m.set(k,(m.get(k)||0)+n),enCok=m=>[...m].sort((a,b)=>b[1]-a[1])[0]?.[0];
// Eski dizgi PDF'lerinde harften ayrı duran işaretler: "¨u" ü, "˘g" ğ, "s¸" ş
const isaret=t=>t.replace(/¨\s?([aeiouıAEIOU])/g,(_,h)=>(h==='ı'?'i':h)+'\u0308').replace(/˘\s?([gG])/g,'$1\u0306').replace(/([scSC])\s?¸/g,'$1\u0327').replace(/¸\s?([scSC])/g,'$1\u0327').replace(/˙\s?I/g,'İ').normalize('NFC');
const son=/[.!?…:]["”’»)]*$/;

// Sayfadaki parçaları satırlara topla. Dosyadaki sıra korunur, iki sütunlu sayfalar da böyle doğru akar.
function satirlar(items){const L=[];let l=null;
  for(const i of items){const[a,b,,,x,y]=i.transform,s=Math.hypot(a,b);if(!i.str||s<3||Math.abs(b)>Math.abs(a)*.2)continue;
    if(!i.str.trim()){if(l&&Math.abs(l.y-y)<l.s*.5)l.bos=true;continue}
    const ayni=l&&Math.abs(l.y-y)<Math.max(l.s,s)*.6&&x>l.b-l.s*1.5&&x-l.b<l.s*6;
    if(!ayni){l={x,y,s,b:x,t:'',m:new Map,bos:false};L.push(l)}
    else if(l.bos||x-l.b>s*.17)l.t+=' ';
    l.t+=i.str;l.b=x+i.width;l.bos=/\s$/.test(i.str);say(l.m,Math.round(s*2)/2,i.str.length);l.s=enCok(l.m);if(l.s===Math.round(s*2)/2)l.y=y}
  for(const l of L)l.t=duz(isaret(l.t));return L.filter(l=>l.t)}

const madde=/^[•▪◦‣]/;
const kenarlar=L=>{const y=[...L].sort((a,b)=>b.y-a.y);return new Set([...y.slice(0,2),...y.slice(-2)])};

export async function pdfKitap(buf,dosyaAdi,ilerleme){
  let d;try{d=await pdfjs.getDocument({data:new Uint8Array(buf),isEvalSupported:false}).promise}
  catch(e){throw Error(e?.name==='PasswordException'?'Bu PDF parola korumalı. Parolasız bir kopyasını ekle.':'Bu PDF açılamadı, bozuk ya da eksik inmiş olabilir.')}
  try{
    const S=[],boy=new Map,tekrar=new Map,kal=l=>l.t.toLowerCase().replace(/\d+/g,'#')+'@'+Math.round(l.y/6);
    for(let n=1;n<=d.numPages;n++){if(n%5===1)ilerleme(n,d.numPages);const p=await d.getPage(n),L=satirlar((await p.getTextContent()).items);S.push(L);p.cleanup();
      for(const l of L)say(boy,l.s,l.t.length);
for(const l of kenarlar(L))say(tekrar,kal(l))}
    const harf=S.flat().reduce((n,l)=>n+l.t.length,0);
    if(harf<d.numPages*20)throw Error('Bu PDF taranmış resimlerden oluşuyor, içinde yazı yok. Yazısı seçilebilen bir PDF ya da EPUB dene.');
    const ana=enCok(boy),esik=Math.max(3,Math.min(8,d.numPages*.05)),B=[],ilk=[];
    let c=null,o=null; // c: açık paragraf, o: önceki satır
    S.forEach((L,si)=>{
      const ara=new Map;L.forEach((l,i)=>{const f=i&&L[i-1].y-l.y;if(f>0&&f<l.s*4&&l.s===ana)say(ara,Math.round(f*2)/2)});const adim=enCok(ara)||ana*1.3;
      // Üst ve alt yazılar, sayfa numaraları: metinden boşlukla ayrılan, başlık boyunda olmayan kenar satırları. İçten dışa ayıkla.
      const orta=L.reduce((n,l)=>n+l.y,0)/L.length;
      for(const l of [...kenarlar(L)].sort((a,b)=>Math.abs(a.y-orta)-Math.abs(b.y-orta))){
        if(l.s>=ana*1.18||!(/^[-–—\s|]*(\d{1,4}|[ivxlc]{1,7})[-–—\s|]*$/i.test(l.t)||l.t.length<120&&tekrar.get(kal(l))>=esik))continue;
        const ic=L.filter(q=>q!==l&&(l.y>orta?q.y<l.y-2:q.y>l.y+2)).map(q=>Math.abs(q.y-l.y));if(!ic.length||Math.min(...ic)>adim*1.25)L=L.filter(q=>q!==l)}
      let basi=true;ilk[si]=null;
      for(const l of L){const h=l.s>=ana*1.18&&l.t.length<140&&/\p{L}|\d/u.test(l.t),f=o?o.y-l.y:0;let yeni=!c||(c.t==='h')!==h;
        if(!yeni&&h)yeni=basi||f<0||f>l.s*2.2;
        else if(!yeni){const sutun=basi||f<=0,girinti=l.x-o.x,kisa=o.b-o.x<c.en*.8;
          yeni=!sutun&&(f>adim*1.4||girinti>l.s*.7&&girinti<l.s*5&&!(c.n===1&&madde.test(c.r[0][0])))||madde.test(l.t)||kisa&&son.test(c.r[0][0])||sutun&&son.test(c.r[0][0])&&(kisa||L.some(q=>q!==l&&Math.abs(q.x-l.x)>l.s*.7&&l.x-q.x>0&&l.x-q.x<l.s*5&&q.b>l.x))}
        if(yeni){if(ilk[si]===null)ilk[si]=B.length;c={t:h?'h':'p',r:[[l.t,0]],en:l.b-l.x,n:1};B.push(c)}
        else{if(ilk[si]===null)ilk[si]=B.length-1;const r=c.r[0];
          if(/\p{L}[-\u00ad\u2010]$/u.test(r[0])&&/^\p{Ll}/u.test(l.t))r[0]=r[0].slice(0,-1)+l.t;else r[0]+=(/\p{L}-$/u.test(r[0])?'':' ')+l.t;c.n++;c.en=Math.max(c.en,l.b-l.x)}
        o=l;basi=false}});
    if(!B.length)throw Error('PDF içinde okunacak yazı bulunamadı.');
    for(const b of B){delete b.en;delete b.n;b.r[0][0]=b.r[0][0].replace(/\u00ad/g,'')}
    for(let i=S.length,z=B.length-1;i--;)ilk[i]===null?ilk[i]=z:z=ilk[i];
    // İçindekiler: PDF yer imleri, yoksa başlıklar, o da yoksa sayfa aralıkları
    const toc=[];try{const gez=async(l,k)=>{for(const u of l||[]){try{const h=typeof u.dest==='string'?await d.getDestination(u.dest):u.dest,r=h?.[0],n=typeof r==='number'?r:r?await d.getPageIndex(r):-1;
        if(n>=0&&n<S.length&&duz(u.title)){const ad=duz(u.title),sade=t=>t.toLowerCase().replace(/[^\p{L}\d]/gu,''),bit=n+1<S.length?ilk[n+1]+1:B.length;let b=ilk[n];for(let i=ilk[n];i<bit;i++)if(B[i].t==='h'&&sade(B[i].r[0][0]).includes(sade(ad))){b=i;break}toc.push([ad,b])}}catch{}
        if(k<1)await gez(u.items,k+1)}};await gez(await d.getOutline(),0)}catch{}
    if(!toc.length&&!B.some(b=>b.t==='h'))for(let i=0;i<S.length;i+=20)toc.push([`PDF sayfası ${i+1}-${Math.min(S.length,i+20)}`,ilk[i]]);
    const M=(await d.getMetadata().catch(()=>null))?.info||{},ad=duz(M.Title),iyi=ad.length>2&&!/\.(docx?|pdf|indd|qxd|rtf|tex)\b|microsoft|untitled|adsız|^belge\d*$|^document\d*$/i.test(ad);
    const metin=B.slice(0,400).map(b=>b.r[0][0]).join(' '),tr=(metin.match(/[ığşİĞŞ]/g)||[]).length>metin.length*.01;
    let kapak=null;try{const p=await d.getPage(1),v0=p.getViewport({scale:1}),v=p.getViewport({scale:360/v0.width}),cv=document.createElement('canvas');cv.width=v.width;cv.height=v.height;await p.render({canvas:cv,canvasContext:cv.getContext('2d'),viewport:v}).promise;
      const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.85));kapak={b:await b.arrayBuffer(),m:'image/jpeg'}}catch{}
    return{ad:iyi?ad:duz(dosyaAdi.replace(/\.pdf$/i,'').replace(/[_]+/g,' '))||'Adsız kitap',yazar:duz(M.Author),dil:tr?'tr':'en',B,bas:[...new Set(toc.map(t=>t[1]))].filter(b=>B[b].t==='h'),toc,R:{},kapak}
  }finally{d.loadingTask.destroy()}}
