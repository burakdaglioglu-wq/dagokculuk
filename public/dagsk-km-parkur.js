/* ================================================================================================
   🥷 NİNJA PARKUR — Oyunlar teması 'parkur' (2026-12-16, v556). Kullanıcı: "Ninja Obby Parkour … bu oyuna benzer oyun yapalım"
   → oynanır taslak https://claude.ai/artifact/7rNZuqye73ApqXVXEYmAvd → "YAYINLA". Çizim ve kurallar özgün; dış dosya/görsel yok.
   KURAL (tek cümle): her ok bir engel. Çocuğun kendi seviyesi ve üstü = taklayla geçer + 1 halka (9–10: çifte takla, 2 halka),
     seviyesinin altı = kenara tutunur, KIL PAYI geçer, M = düşer ve aynı engeli sıradaki ok yeniden dener, X = NİNJA GÜCÜ (uçar, 3 halka).
     Düşmek sınıfın yolunu ASLA geri götürmez. Kazanan / sıralama / yıldız YOK.
   CAM KAPI: 3 engelde bir; sınıf hep birlikte "Kİ-AY!" der, ninja camı kırar, yeni dünya başlar.
   BEKLEYENLER: kapının arkasındaki dünyayı seçer (Bulutlar / Lav fabrikası / Gece tapınağı); seçmezlerse oyun seçmiştir.
   DURUM: parkur kalıcı 'dag_km_pkk_<konum>' (gelecek ders kaldığı yerden); günün turu 'dag_km_parkur_<konum>' (12 saat kuralı).
     Seri sonucu animasyondan ÖNCE yazılır; animasyon yalnız olayları (ev) oynatır.
   KABUK: pkSahneKur · pkGuncelle · pkSeri(s, i, kaydedilecek, done) · pkAnlik · pkGeriYukle · pkSporcu.
   SEVİYE + AMAÇ (v568, kullanıcı: "seviye ve amaç koymak gerekebilir"): kapılar kuşak kazandırır. Beyaz 8 · Sarı 10 · Turuncu 12 · Yeşil 14 ·
     Mavi 16 · Mor 18 · Kahverengi 20 · Siyah 24 kapı, sonra Siyah kuşak 2., 3. dan (24'er). Seviye sınıfındır (kalıcı K.kapi'den hesaplanır),
     kimse kaybetmez. Kuşak kapısı altın; kırılınca bütün ninjalar yeni kuşağı takar. Üstte: Seviye N · Amaç · x/y kapı.
   3B: three r128 (vendor). WebGL yoksa sade görünüm (şerit + sonuç yazısı), kurallar aynı.
   ================================================================================================ */
(function () {
    'use strict';
    const el = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const bugun = () => (typeof bugunISO === 'function' ? bugunISO() : new Date().toLocaleDateString('sv-SE'));
    const konum = () => ((typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) ? _kmAktifKonum : 'varsayilan');
    const ilkAd = (ad) => (typeof kmOyunIlkAd === 'function' ? kmOyunIlkAd(ad) : String(ad).split(' ')[0]);
    const liste = () => (typeof _kmOyunRosterCache !== 'undefined' && _kmOyunRosterCache) || [];
    const atabilenler = () => liste().filter((s) => typeof turnuvaDB === 'undefined' || (turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]));
    const kimlik = (s) => s.g + '|' + s.ad;
    const panel = () => el('km-oyun-panel-parkur');
    const sessiz = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') === '1'; } catch (e) { return false; } };
    const renkOf = (s) => { const i = Math.max(0, liste().findIndex((x) => x.g === s.g && x.ad === s.ad)); return typeof kmOyunRenk === 'function' ? kmOyunRenk('parkur', i) : ['#ff5d8f', '#2fd3c6', '#ffb020', '#5b8cff', '#b56bff', '#7ddc3a'][i % 6]; };
    function siradaki() { try { const s = liste()[_kmOyunAktifIndex]; return s && atabilenler().indexOf(s) !== -1 ? s : null; } catch (e) { return null; } }

    /* ================================================================ kurallar (saf) */
    const TEMAD = { gok: 'Bulutlar', lav: 'Lav fabrikası', tapinak: 'Gece tapınağı', orman: 'Bambu ormanı' }; // v575: 4. dünya
    const ENGEL = { gok: ['disk', 'tramp', 'cark'], lav: ['testere', 'cekic', 'cark'], tapinak: ['duvar', 'ip', 'kayan'], orman: ['bambu', 'kutuk', 'nilufer'] };
    const AD = { disk: 'Yüzen taşlar', tramp: 'Trambolin', cark: 'Dönen kırmızı kollar', testere: 'Testereler', cekic: 'Sallanan çekiçler', duvar: 'Duvardan duvara', ip: 'Halattan kayış', kayan: 'Düşen basamaklar', bambu: 'Bambu sırıkları', kutuk: 'Yuvarlanan kütükler', nilufer: 'Batan nilüferler' };
    const HALKA = { guc: 3, cift: 2, takla: 1, pay: 0, dus: 0 };
    const esikOf = (ort) => (ort >= 7 ? 9 : ort >= 5 ? 7 : 5); // Zombi / Macera 3B ile aynı seviye kuralı
    function ortalama(s) { try { if (typeof kmCanavarSporcuOrtalama === 'function') return kmCanavarSporcuOrtalama(s.g, s.ad) || 0; } catch (e) { } return 0; }
    const puanOf = (v) => { v = String(v == null ? '' : v).toUpperCase(); return v === 'X' ? 11 : v === 'M' ? 0 : (+v || 0); };
    const tipOf = (v, esik) => { const p = puanOf(v); return p === 11 ? 'guc' : p === 0 ? 'dus' : p < esik ? 'pay' : p >= 9 ? 'cift' : 'takla'; };
    const bolumUret = (t) => ({ t: t, e: ENGEL[t].slice().sort(() => Math.random() - 0.5) });
    const baskaTema = (t) => { const l = Object.keys(TEMAD).filter((x) => x !== t); return l[Math.floor(Math.random() * l.length)]; };
    const KUSAK = [['Beyaz', '#f4f4f4', 8], ['Sarı', '#ffd23f', 10], ['Turuncu', '#ff8a1f', 12], ['Yeşil', '#3cc35a', 14], ['Mavi', '#2f7bff', 16], ['Mor', '#9b4dff', 18], ['Kahverengi', '#8a5a2b', 20], ['Siyah', '#121218', 24]];
    const kusakAd = (i) => (i < KUSAK.length ? KUSAK[i][0] + ' kuşak' : 'Siyah kuşak ' + (i - KUSAK.length + 2) + '. dan'), kusakL = (i) => KUSAK[Math.min(i, KUSAK.length - 1)];
    // toplam kapı → şu anki seviye: amaç (sıradaki kuşak), kaç kapı yapıldı/kaldı, takılı kuşak
    function seviyeOf(kapi) { kapi = Math.max(0, kapi | 0); let bas = 0; for (let i = 0; ; i++) { const L = kusakL(i); if (kapi < bas + L[2]) return { no: i + 1, hedef: kusakAd(i), renk: L[1], gerek: L[2], yapilan: kapi - bas, kalan: bas + L[2] - kapi, kusak: i ? kusakL(i - 1)[1] : '', kusakAd: i ? kusakAd(i - 1) : '' }; bas += L[2]; } }
    const yeniParkur = () => ({ kapi: 0, halka: 0, adim: 0, bol: bolumUret('gok'), son: bolumUret('lav') });
    // tek ok → olay; K (kalıcı parkur) değişir
    function okUygula(K, v, esik) {
        const tip = tipOf(v, esik), ev = { v: String(v).toUpperCase(), tip: tip, halka: HALKA[tip], engel: K.bol.e[K.adim] };
        K.halka += ev.halka;
        if (tip !== 'dus') { K.adim++; if (K.adim >= 3) { K.kapi++; K.adim = 0; K.bol = K.son; K.son = bolumUret(baskaTema(K.bol.t)); ev.kapi = K.kapi; ev.son = K.son; const sv = seviyeOf(K.kapi); if (sv.no > seviyeOf(K.kapi - 1).no) ev.sev = { no: sv.no, ad: sv.kusakAd, renk: sv.kusak, hedef: sv.hedef, gerek: sv.gerek }; } }
        return ev;
    }

    /* ================================================================ durum */
    const A_GUN = () => 'dag_km_parkur_' + konum(), A_KAL = () => 'dag_km_pkk_' + konum();
    const oku = (a) => { try { return JSON.parse(localStorage.getItem(a) || 'null'); } catch (e) { return null; } };
    const yaz = (a, x) => { try { localStorage.setItem(a, JSON.stringify(x)); } catch (e) { } };
    function gun() { let st = oku(A_GUN()); if (!st || st.tarih !== bugun()) { st = { tarih: bugun(), tur: 1, atan: {}, halka: {}, kapi: 0 }; yaz(A_GUN(), st); } return st; }
    const bolumTamam = (b) => !!(b && ENGEL[b.t] && Array.isArray(b.e) && b.e.length === 3 && b.e.every((x) => AD[x]));
    function kal() { let K = oku(A_KAL()); if (!K || !bolumTamam(K.bol) || !bolumTamam(K.son) || !(K.adim >= 0 && K.adim < 3)) { K = yeniParkur(); yaz(A_KAL(), K); } return K; }
    const herkesAtti = (st) => { const l = atabilenler(); return l.length > 0 && l.every((x) => (st.atan[kimlik(x)] || 0) >= st.tur); };

    /* ================================================================ ses */
    let AC = null;
    function ses(f, d, tip, f2, v) { if (sessiz()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = tip || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v || 0.09, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(AC.destination); o.start(); o.stop(t + d); } catch (e) { } }

    /* ================================================================ 3B dünya (THREE yüklendikten sonra kurulur) */
    function dunyaKur(kap) {
        const yaz=yaziGoster,simdi=simdiYaz,T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),R=Math.random,PI=Math.PI,sakin=matchMedia('(prefers-reduced-motion:reduce)').matches;
        const TEMA={gok:{ust:'#1f86e8',uf:'#c9efff',d1:'#8fcdf2',d2:'#ffffff',gun:'#fff3d6',p:'#ffffff',k:'#35b5ff',q:'#ffcf3a',hi:.62,gi:.95,par:0},
        lav:{ust:'#5b1638',uf:'#ff9a4d',d1:'#b3200c',d2:'#ffc02e',gun:'#ffc890',p:'#5a4a5e',k:'#ff6a2b',q:'#ffd23f',hi:.6,gi:.95,par:1},
        tapinak:{ust:'#151a52',uf:'#8a64c9',d1:'#39398c',d2:'#b9a6ee',gun:'#c8d4ff',p:'#6f86b8',k:'#e0455e',q:'#ffc45c',hi:.62,gi:.8,par:0},
        orman:{ust:'#2f9a8c',uf:'#dff3d2',d1:'#8fcf98',d2:'#f6fff0',gun:'#fff0c8',p:'#a07a52',k:'#3fae4c',q:'#ffcf3a',hi:.66,gi:.92,par:0}};
        const rn=new T.WebGLRenderer({antialias:true});rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFShadowMap;rn.outputEncoding=T.sRGBEncoding;kap.insertBefore(rn.domElement,kap.firstChild);
        const S=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.1,900);S.fog=new T.Fog('#c9efff',60,210);
        const col=h=>new T.Color(h).convertSRGBToLinear();
        const hemi=new T.HemisphereLight('#ffffff','#8fa8d8',.7);S.add(hemi);const gun=new T.DirectionalLight('#fff',1);gun.castShadow=true;gun.shadow.mapSize.set(1024,1024);Object.assign(gun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,far:90});gun.shadow.bias=-.0006;gun.shadow.normalBias=.03;S.add(gun,gun.target);
        // gök + aşağıdaki bulut / lav denizi
        const U={ust:{value:col('#1f86e8')},uf:{value:col('#c9efff')},sc:{value:col('#fff3d6')},d1:{value:col('#8fcdf2')},d2:{value:col('#fff')},par:{value:0},t:{value:0}};
        const GB=256,gd=new Uint8Array(GB*GB*4);{const iz=[];for(let o=0,h=8;o<5;o++,h*=2){const a=new Float32Array(h*h);for(let i=0;i<a.length;i++)a[i]=Math.random();iz.push([h,a])}for(let y=0;y<GB;y++)for(let x=0;x<GB;x++){let v=0,w=.5;for(const[h,a]of iz){const X=x/GB*h,Y=y/GB*h,i=X|0,j=Y|0,i1=(i+1)%h,j1=(j+1)%h;let u=X-i,q=Y-j;u=u*u*(3-2*u);q=q*q*(3-2*q);v+=w*((a[j*h+i]*(1-u)+a[j*h+i1]*u)*(1-q)+(a[j1*h+i]*(1-u)+a[j1*h+i1]*u)*q);w*=.5}const k=(y*GB+x)*4;gd[k]=gd[k+1]=gd[k+2]=Math.min(255,v*255);gd[k+3]=255}}
        const GT=new T.DataTexture(gd,GB,GB,T.RGBAFormat);GT.wrapS=GT.wrapT=T.RepeatWrapping;GT.magFilter=T.LinearFilter;GT.minFilter=T.LinearMipmapLinearFilter;GT.generateMipmaps=true;GT.needsUpdate=true;U.gt={value:GT};
        const NO='uniform sampler2D gt;float fb(vec2 p){return texture2D(gt,p*.125).r;}';
        const SR='vec4 o(vec3 c){return vec4(pow(max(c,0.),vec3(1./2.2)),1.);}';
        const gok=new T.Mesh(new T.SphereGeometry(600,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NO+SR+'uniform vec3 ust,uf,sc;uniform float t;varying vec3 d;void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(uf,ust,pow(y,.55));vec3 g=normalize(vec3(-.45,.34,.83));float s=max(dot(v,g),0.);c+=sc*(smoothstep(.9965,.9975,s)*.9+pow(s,40.)*.35+pow(s,6.)*.14);vec2 p=v.xz/(y+.22)*2.2+t*.012;float b=smoothstep(.5,.78,fb(p))*smoothstep(.02,.22,v.y);c=mix(c,mix(uf,vec3(1.),.6),b*.75);gl_FragColor=o(c);}'}));S.add(gok);
        const dg=new T.PlaneGeometry(900,900,1,1);dg.rotateX(-PI/2);
        const deniz=new T.Mesh(dg,new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:NO+SR+'uniform vec3 d1,d2,uf;uniform float t,par;varying vec3 w;void main(){vec2 p=w.xz*.045;vec2 e=p+vec2(t*.05,0.)+fb(p*1.7-t*.04);float a=fb(e),b=fb(e+vec2(.12,.2));float k=smoothstep(.45,.85,a);vec3 c=mix(d1,d2,par>.5?pow(max(0.,1.-abs(a-.56)*2.2),9.):k);c*=1.+(a-b)*1.6*(1.-par);float D=length(cameraPosition-w);gl_FragColor=o(mix(c,uf,smoothstep(70.,260.,D)));}'}));S.add(deniz);
        // yardımcılar
        const bell={};function mat(h,o){const e=o&&o.e?1+o.e*1.1:1,k=h+e;return bell[k]||(bell[k]={renk:col(h).multiplyScalar(e)})}
        const ORT=new T.MeshLambertMaterial({vertexColors:true});
        const har=o=>{o.userData.har=1;return o}; // ayrı hareket eden parça: kendi içinde birleşir, ana ağa katılmaz
        function topla(kok,golge){const kokler=[kok];kok.traverse(o=>{if(o!==kok&&o.userData.har)kokler.push(o)});for(const r of kokler){const l=[];const gez=(o,M)=>{for(const c of o.children){if(c.userData.har)continue;c.updateMatrix();const m=M.clone().multiply(c.matrix);if(c.isMesh&&c.material.renk)l.push([c,m]);gez(c,m)}};if(r.isMesh)l.push([r,new T.Matrix4()]);gez(r,new T.Matrix4());if(!l.length)continue;
        let n=0;for(const[c]of l){const g=c.geometry;n+=g.index?g.index.count:g.attributes.position.count}const P3=new Float32Array(n*3),N3=new Float32Array(n*3),C3=new Float32Array(n*3),v=V(0,0,0),nm=new T.Matrix3();let k=0;for(const[c,m]of l){const g=c.geometry,ix=g.index,p=g.attributes.position,q=g.attributes.normal,f=c.material.renk,a=ix?ix.count:p.count;nm.getNormalMatrix(m);for(let i=0;i<a;i++){const j=ix?ix.getX(i):i;v.fromBufferAttribute(p,j).applyMatrix4(m);P3[k]=v.x;P3[k+1]=v.y;P3[k+2]=v.z;v.fromBufferAttribute(q,j).applyMatrix3(nm).normalize();N3[k]=v.x;N3[k+1]=v.y;N3[k+2]=v.z;C3[k]=f.r;C3[k+1]=f.g;C3[k+2]=f.b;k+=3}}
        const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P3,3));g.setAttribute('normal',new T.BufferAttribute(N3,3));g.setAttribute('color',new T.BufferAttribute(C3,3));for(const[c]of l)if(c!==r&&c.parent)c.parent.remove(c);let b=r;if(r.isMesh){r.geometry=g;r.material=ORT}else{b=new T.Mesh(g,ORT);r.add(b)}b.userData.bir=1;b.castShadow=r!==kok||!!golge;b.receiveShadow=r===kok}return kok}
        const sok=g=>{S.remove(g);g.traverse(o=>{if(o.userData.bir)o.geometry.dispose()})};
        const gb={};function kut(w,h,d,r){r=Math.min(r==null?.14:r,w/2.1,h/2.1,d/2.1);const k=[w,h,d,r].join();if(gb[k])return gb[k];const s=new T.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2});g.translate(0,0,-d/2+r);return gb[k]=g}
        function mk(g,m,x,y,z,p){const k=new T.Mesh(g,m);k.position.set(x,y,z);k.castShadow=k.receiveShadow=true;p.add(k);return k}
        const sil=(r,h,n)=>gb['s'+[r,h,n]]||(gb['s'+[r,h,n]]=new T.CylinderGeometry(r,r,h,n||24)),tor=(r,t)=>gb['t'+[r,t]]||(gb['t'+[r,t]]=new T.TorusGeometry(r,t,10,30));
        const pc=document.createElement('canvas');pc.width=pc.height=64;{const x=pc.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.5,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}const PT=new T.CanvasTexture(pc);
        let parts=[],tws=[],kal=[],hiz=1,zmn=0,sars=0;
        function duman(p,n,c,v,b,add,g){for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map:PT,color:col(c),transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}));s.position.copy(p);S.add(s);const a=R()*6.3,e=R()*2-1,w=v*(.4+R());parts.push({s,v:V(Math.cos(a)*w,e*w*.7+v*.35,Math.sin(a)*w),l:0,L:.6+R()*.7,b:b*(.6+R()*.8),g:g||0})}}
        const tw=(d,f)=>new Promise(r=>tws.push({t:0,d,f,r})),bek=d=>tw(d,()=>{}),yum=q=>q*q*(3-2*q);
        // ninja
        function ninja(r,kb){const k=new T.Group(),g=new T.Group();k.add(g);g.position.y=1.05;const s=mat('#262a3d'),c=mat(r),te=mat('#ffd9b5'),u={g,kol:[],bac:[],at:[]};har(g);
        mk(kut(.86,.9,.5,.16),s,0,.1,0,g);const ku=kb?mat(kb):c;mk(kut(.92,.2,.56,.07),ku,0,-.2,0,g);mk(kut(.2,.3,.1,.04),ku,.22,-.42,.26,g);mk(kut(.14,.26,.1,.04),ku,.06,-.4,.27,g);
        const b=har(new T.Group());b.position.y=.98;g.add(b);mk(kut(.86,.78,.78,.24),s,0,0,0,b);mk(kut(.7,.27,.12,.05),te,0,.02,.36,b);mk(kut(.9,.17,.82,.07),c,0,.24,0,b);for(const x of[-1,1])mk(kut(.11,.17,.06,.03),mat('#10121c'),x*.17,.02,.42,b);
        for(let i=0;i<4;i++){const q=har(new T.Group());q.position.set(0,i?0:.24,i?-.34:-.42);(i?u.at[i-1]:b).add(q);mk(kut(.24-i*.03,.07,.36,.02),c,0,0,-.17,q);u.at.push(q)}
        for(const x of[-1,1]){const a=har(new T.Group());a.position.set(x*.56,.44,0);g.add(a);mk(kut(.28,.74,.3,.1),s,0,-.3,0,a);mk(kut(.3,.2,.32,.08),c,0,-.6,0,a);u.kol.push(a);const l=har(new T.Group());l.position.set(x*.22,-.36,0);g.add(l);mk(kut(.34,.7,.36,.1),s,0,-.33,0,l);mk(kut(.36,.16,.46,.06),c,0,-.62,.05,l);u.bac.push(l)}
        const kl=new T.Group();kl.position.set(0,.2,-.34);kl.rotation.z=.75;g.add(kl);mk(kut(.1,1.3,.1,.03),mat('#3b2230'),0,0,0,kl);mk(kut(.3,.06,.16,.02),mat('#ffd23f'),0,.5,0,kl);mk(kut(.1,.4,.1,.03),c,0,.74,0,kl);k.userData=u;topla(k);S.add(k);return k}
        function poz(k,ad,f){const u=k.userData,[a,b]=u.kol,[l,m]=u.bac;let p;
        if(ad==='kos'){const s=Math.sin(f*15);p=[s*1.1,-s*1.1,-s,s,.15]}else if(ad==='zip')p=[-2.5,-2.2,-1.1,.5,.4];else if(ad==='top')p=[-1.5,-1.5,-1.9,-1.7,.1];else if(ad==='asil'){const s=Math.sin(f*11)*.5;p=[-3,-3,s,-s,.05]}else if(ad==='tek')p=[-.6,.9,-1.65,.35,.5];else if(ad==='dus'){const s=Math.sin(f*22);p=[-2.6+s,-2.6-s,s,-s,.7]}else if(ad==='sev'){const s=Math.abs(Math.sin(f*7));p=[-2.9,-2.9,0,0,.3*s]}else{const s=Math.sin(f*2.6)*.06;p=[s,-s,0,0,.14]}
        a.rotation.x+=(p[0]-a.rotation.x)*.4;b.rotation.x+=(p[1]-b.rotation.x)*.4;l.rotation.x+=(p[2]-l.rotation.x)*.4;m.rotation.x+=(p[3]-m.rotation.x)*.4;a.rotation.z=-p[4];b.rotation.z=p[4];u.at.forEach((q,i)=>{q.rotation.x=(ad?-.05:-.5)*(i?.5:1)+Math.sin(f*9-i)*.16;q.rotation.y=Math.sin(f*6-i*.8)*.2})}
        // parkur
        const P=[V(0,0,0)],E=[],B=[];
        function plat(g,c,t){mk(kut(7,.9,6,.22),mat(t.p),c.x,c.y-.45,c.z,g);mk(kut(7.16,.26,6.16,.1),mat(t.k),c.x,c.y-.52,c.z,g);const n=mk(new T.ConeGeometry(2.8,3.4,6),mat(t===TEMA.lav?'#33222f':t===TEMA.gok?'#e0a877':t===TEMA.orman?'#7a5a3a':'#3d4678'),c.x,c.y-2.6,c.z,g);n.rotation.x=PI}
        function halkaKoy(g,p){const h=har(mk(tor(.62,.13),mat('#ffc91f',{e:.45}),p.x,p.y,p.z,g));kal.push({g,f:()=>{h.rotation.y=zmn*2.6}});return h}
        const kirm=()=>mat('#ff2436',{e:.5});
        function kopru(g,a,t,L){mk(kut(2.7,.5,L-6,.14),mat(t.p),a.x,a.y-.25,a.z+L/2,g);for(const s of[-1,1])mk(kut(.16,.2,L-6,.05),mat(t.k),a.x+s*1.36,a.y-.14,a.z+L/2,g)}
        const ENG={
        disk(g,a,t){const y=[],b=a.clone().add(V(0,1.2,19.6));for(let i=0;i<4;i++){const p=a.clone().add(V((i%2?1:-1)*1.5,.25*(i+1),5.2+i*3.1));const q=har(new T.Group());q.position.copy(p);g.add(q);mk(sil(1.15,.5),mat(t.p),0,-.25,0,q);mk(sil(1.22,.18),mat(i%2?t.q:t.k),0,-.22,0,q);y.push({a:'zip',p,h:1.7,d:.5,kr:i===2,bas:q})}y.push({a:'zip',p:b.clone().add(V(0,0,-2)),h:1.5,d:.5});return[b,y]},
        tramp(g,a,t){const b=a.clone().add(V(0,3.4,21)),y=[];[[0,0,6.2],[0,1.2,12.4]].forEach((o,i)=>{const p=a.clone().add(V(...o)),q=har(new T.Group());q.position.copy(p);g.add(q);const r=mk(tor(1.5,.2),mat(t.q),0,0,0,q);r.rotation.x=PI/2;mk(sil(1.45,.1),mat('#2b3150'),0,-.03,0,q);mk(tor(.7,.06),mat(t.k),0,.04,0,q).rotation.x=PI/2;for(let j=0;j<4;j++)mk(sil(.09,1.2,8),mat(t.k),Math.cos(j*1.57+.8)*1.4,-.6,Math.sin(j*1.57+.8)*1.4,q);y.push({a:'zip',p,h:i?4.8:2.2,d:i?1:.65,kr:i===1,bas:q})});y.push({a:'zip',p:b.clone().add(V(0,0,-1.9)),h:4.6,d:1});return[b,y]},
        cark(g,a,t){const L=20,b=a.clone().add(V(0,0,L)),y=[];kopru(g,a,t,L);[6.5,13.5].forEach((z,i)=>{const q=new T.Group();q.position.set(a.x,a.y,a.z+z);g.add(q);mk(sil(.36,1.1),mat(t.q),0,.55,0,q);const d=har(new T.Group());d.position.y=.62;q.add(d);mk(kut(6.4,.34,.34,.13),kirm(),0,0,0,d);for(const s of[-1,1])mk(new T.IcosahedronGeometry(.42,1),kirm(),s*3.2,0,0,d);kal.push({g,f:()=>d.rotation.y=zmn*(i?-2.3:2.3)});y.push({a:'kos',p:a.clone().add(V(0,0,z-2.3)),d:.45},{a:'zip',p:a.clone().add(V(0,0,z+2.3)),h:2.5,d:.72,kr:i===1,yan:1})});return[b,y]},
        testere(g,a,t){const L=20.5,b=a.clone().add(V(0,0,L)),y=[];kopru(g,a,t,L);const sh=new T.Shape();for(let i=0;i<=36;i++){const r=i%2?1.25:.98,q=i/36*2*PI;sh[i?'lineTo':'moveTo'](Math.cos(q)*r,Math.sin(q)*r)}const sg=new T.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:true,bevelSize:.02,bevelThickness:.03,bevelSegments:1});[5.8,10.2,14.6].forEach((z,i)=>{const s=har(mk(sg,mat('#e3e9f4'),a.x,a.y+.05,a.z+z,g));mk(sil(.5,.3),kirm(),0,0,.05,s).rotation.x=PI/2;kal.push({g,f:()=>{s.rotation.z=-zmn*9;s.position.x=a.x+Math.sin(zmn*1.9+i*2)*.75}});y.push({a:'kos',p:a.clone().add(V(0,0,z-1.5)),d:.26},{a:'zip',p:a.clone().add(V(0,0,z+1.7)),h:2.3,d:.6,kr:i===1,yan:1})});return[b,y]},
        cekic(g,a,t){const L=21,b=a.clone().add(V(0,0,L)),y=[];kopru(g,a,t,L);[6,10.5,15].forEach((z,i)=>{const X=a.x,Y=a.y,Z=a.z+z;for(const s of[-1,1])mk(kut(.4,7.6,.4,.1),mat(t.k),X+s*3.6,Y+2.2,Z,g);mk(kut(8,.5,.6,.14),mat(t.q),X,Y+6.1,Z,g);const d=har(new T.Group());d.position.set(X,Y+6,Z);g.add(d);mk(sil(.11,4.2,10),mat('#ccd3e2'),0,-2.1,0,d);const h=mk(sil(.85,2,22),kirm(),0,-4.7,0,d);h.rotation.z=PI/2;for(const s of[-1,1])mk(sil(.92,.22,22),mat('#ccd3e2'),0,s*.85,0,h);let k=0;kal.push({g,f:()=>{const yk=kosu&&Math.abs(N.position.z-Z)<2.6;k+=((yk?1:0)-k)*.16;d.rotation.z=Math.sin(zmn*2.1+i*1.5)*.95*(1-k)+(i%2?1:-1)*1.05*k}});y.push({a:'kos',p:a.clone().add(V(0,0,z-1.6)),d:.3},{a:'zip',p:a.clone().add(V(0,0,z+1.5)),h:1.1,d:.46,kr:i===1,yan:1})});return[b,y]},
        duvar(g,a,t){const b=a.clone().add(V(0,5.6,20)),y=[];for(let i=0;i<4;i++){const s=i%2?1:-1,p=a.clone().add(V(s*1.75,1.3+i*1.35,5+i*3));mk(kut(.7,4.6,3.4,.16),mat(t.p),a.x+s*2.75,p.y+.4,p.z,g);mk(kut(.8,.4,3.5,.1),mat(t.k),a.x+s*2.75,p.y+2.5,p.z,g);const o=mk(sil(.6,.1,20),mat(t.q,{e:.5}),a.x+s*2.36,p.y+.8,p.z,g);o.rotation.z=PI/2;y.push({a:'duvar',p,h:.9,d:.5,s,kr:i===2,yan:-s})}y.push({a:'zip',p:b.clone().add(V(0,0,-2)),h:1.7,d:.62});return[b,y]},
        ip(g,a,t){const b=a.clone().add(V(0,-2,27)),A=a.clone().add(V(0,4,2.4)),Z=b.clone().add(V(0,4,-2.2)),y=[];[A,Z].forEach(p=>{for(const s of[-1,1])mk(sil(.17,4.6,12),mat(t.k),p.x+s*2.3,p.y-1.9,p.z,g);mk(kut(5.8,.36,.5,.1),mat(t.k),p.x,p.y+.45,p.z,g);mk(kut(4.8,.2,.4,.06),mat(t.q),p.x,p.y-.3,p.z,g)});const L=A.distanceTo(Z),c=mk(sil(.06,L,8),mat('#f4e7c8'),0,0,0,g);c.position.copy(A).lerp(Z,.5);c.quaternion.setFromUnitVectors(V(0,1,0),Z.clone().sub(A).normalize());for(let i=1;i<8;i++){const p=A.clone().lerp(Z,i/8);mk(kut(.34,.46,.34,.12),mat('#ffb54a',{e:.9}),p.x+1.5*(i%2?1:-1),p.y+1,p.z,g)}y.push({a:'zip',p:A.clone().add(V(0,-2.55,.3)),h:.5,d:.42},{a:'ip',p:Z.clone().add(V(0,-2.55,-2.4)),h:-.15,d:1.35},{a:'zip',p:b.clone().add(V(0,0,-1.9)),h:.5,d:.5,kr:1});return[b,y]},
        // v575 🎋 Bambu ormanı: sallanan sırıkların tepesinden tepesine · köprüde gidip gelen kütükler · basınca batan nilüferler
        bambu(g,a,t){const b=a.clone().add(V(0,1,20)),y=[];[0,.8,1.6,1,.4].forEach((d,i)=>{const h=1.2+d,p=a.clone().add(V((i%2?1:-1)*1.3,h,4.4+i*2.9)),q=har(new T.Group());q.position.set(p.x,a.y-11,p.z);g.add(q);const L=h+11;mk(sil(.42,L,10),mat('#6fbf4a'),0,L/2,0,q);for(let j=8.9;j<L-.2;j+=1.1)mk(sil(.47,.12,10),mat('#3f8f35'),0,j,0,q);mk(sil(.72,.16,14),mat(i===2?t.k:t.q),0,L+.02,0,q);const s=R()*6;kal.push({g,f:()=>{if(q.userData.y==null||Math.abs(q.position.y-q.userData.y)<.01){q.rotation.z=Math.sin(zmn*1.6+s)*.035;q.rotation.x=Math.cos(zmn*1.3+s)*.03}}});y.push({a:'zip',p,h:1.4,d:.5,kr:i===2,bas:q})});y.push({a:'zip',p:b.clone().add(V(0,0,-2)),h:1.2,d:.5});return[b,y]},
        kutuk(g,a,t){const L=21,b=a.clone().add(V(0,0,L)),y=[];kopru(g,a,t,L);[6,10.5,15].forEach((z,i)=>{const s=har(new T.Group());s.position.set(a.x,a.y+.55,a.z+z);g.add(s);mk(sil(.55,3.1,14),mat('#8a5a3a'),0,0,0,s).rotation.z=PI/2;for(const x of[-1,1])mk(sil(.565,.08,14),mat('#e8c99a'),x*1.56,0,0,s).rotation.z=PI/2;mk(sil(.575,.34,14),kirm(),0,0,0,s).rotation.z=PI/2;kal.push({g,f:()=>{const d=Math.sin(zmn*1.4+i*2.1)*.9;s.position.z=a.z+z+d;s.rotation.x=d/.55}});y.push({a:'kos',p:a.clone().add(V(0,0,z-1.75)),d:.28},{a:'zip',p:a.clone().add(V(0,0,z+1.8)),h:2.4,d:.6,kr:i===1,yan:1})});return[b,y]},
        nilufer(g,a,t){const b=a.clone().add(V(0,0,20)),y=[];mk(kut(7.4,.3,15,.1),mat('#2f8fb3',{e:.15}),a.x,a.y-1.1,a.z+10,g);for(let i=0;i<4;i++)mk(sil(.12,1.6,6),mat('#5aa84a'),a.x+(i%2?3.2:-3.2),a.y-.4,a.z+5+i*3.4,g);for(let i=0;i<5;i++){const p=a.clone().add(V(Math.sin(i*2.3)*1.6,0,4.6+i*2.7)),q=har(new T.Group());q.position.copy(p);g.add(q);mk(sil(1.05,.2,16),mat(i%2?'#4caf5c':'#3f9a4e'),0,-.1,0,q);if(i%2===0)mk(new T.IcosahedronGeometry(.24,0),mat('#ff8fc4',{e:.3}),.5,.14,.3,q);y.push({a:'zip',p,h:1.1,d:.4,kr:i===2,bas:q,kay:1})}y.push({a:'zip',p:b.clone().add(V(0,0,-2)),h:1.1,d:.42});return[b,y]},
        kayan(g,a,t){const b=a.clone().add(V(0,0,20)),y=[];for(let i=0;i<5;i++){const p=a.clone().add(V(Math.sin(i*1.9)*1.2,0,4.7+i*2.65)),q=har(new T.Group());q.position.copy(p);g.add(q);mk(kut(2.3,.45,1.9,.12),mat(i%2?t.q:t.p),0,-.23,0,q);mk(kut(2.4,.14,2,.05),mat(t.k),0,-.3,0,q);y.push({a:'zip',p,h:1,d:.36,kr:i===3,bas:q,kay:1})}y.push({a:'zip',p:b.clone().add(V(0,0,-2)),h:1.2,d:.42});return[b,y]}};
        const camm=new T.MeshLambertMaterial({color:col('#a8ecff'),transparent:true,opacity:.42,emissive:col('#4cc9f0'),emissiveIntensity:.25,side:T.DoubleSide});
        function bolum(i,u){const ad=u.t,t=TEMA[ad],g=new T.Group();S.add(g);const s=u.e;P.length=i*3+1;E.length=i*3;
        s.forEach((e,j)=>{const a=P[i*3+j],[b,y]=ENG[e](g,a,t);P.push(b);plat(g,b,t);const kr=y.find(q=>q.kr),i0=y.indexOf(kr),o=i0?y[i0-1].p:a;const h=halkaKoy(g,o.clone().lerp(kr.p,.5).add(V(0,Math.max(kr.h,.4)+1.1,0)));E.push({e,y,h,t});
        for(const x of[-1,1]){const px=b.x+x*3,pz=b.z-2.5;mk(sil(.07,2.4,8),mat('#f5f7ff'),px,b.y+1.2,pz,g);const f=har(mk(kut(.9,.55,.06,.02),mat(t.k),px+x*.47,b.y+2.1,pz,g));kal.push({g,f:()=>f.rotation.y=Math.sin(zmn*4+px)*.25})}});
        const b=P[i*3+3],kp=new T.Group();kp.position.set(b.x,b.y,b.z+2.2);g.add(kp);const sv=seviyeOf(tb+i),sk=sv.kalan===1,ka=sk?mat('#ffcf3a',{e:.35}):mat(t.k);for(const x of[-1,1]){mk(kut(.6,5,.7,.15),ka,x*2.8,2.5,0,kp);mk(sil(.5,.3),sk?mat(sv.renk):mat(t.q),x*2.8,5.1,0,kp)}mk(kut(7.4,.55,.95,.18),ka,0,5.5,0,kp);mk(kut(5.8,sk?.5:.3,.6,.1),sk?mat(sv.renk):mat(t.q),0,4.7,0,kp);if(sk)for(const x of[-1,1])mk(kut(.3,1.1,.12,.04),mat(sv.renk),x*.5,3.95,.2,kp);const cam1=mk(new T.BoxGeometry(5,4.4,.12),camm,0,2.3,0,kp);cam1.castShadow=false;const hd=har(new T.Group());hd.position.set(0,2.3,-.12);kp.add(hd);[['#f3f6fb',1.2],['#20283c',1],['#2c8be0',.8],['#e5383b',.6],['#ffd23f',.36]].forEach((h,j)=>{const d=mk(sil(h[1],.04,36),mat(h[0]),0,0,-j*.025,hd);d.rotation.x=PI/2;d.castShadow=false});
        // uzak adalar
        for(let j=0;j<9;j++){const x=(j%2?1:-1)*(17+R()*38),z=P[i*3].z+j*8+R()*8,y=b.y-9+R()*9,r=2.6+R()*3.4;const q=new T.Group();q.position.set(x,y,z);g.add(q);mk(sil(r,.9,9),mat(ad==='gok'?'#62c955':ad==='lav'?'#4a3442':ad==='orman'?'#4fa84a':'#42559a'),0,0,0,q);const n=mk(new T.ConeGeometry(r*.96,r*1.7,9),mat(ad==='gok'?'#c98f62':ad==='lav'?'#2d1c28':ad==='orman'?'#7a5a3a':'#2c3570'),0,-r*.85-.4,0,q);n.rotation.x=PI;
        if(ad==='gok')for(let m=0;m<3;m++){const tx=(R()-.5)*r,tz=(R()-.5)*r;mk(sil(.16,1.6,7),mat('#8a5a3a'),tx,1.1,tz,q);mk(new T.IcosahedronGeometry(.95+R()*.5,1),mat(m?'#3fae4c':'#ff9ec4'),tx,2.4,tz,q)}
        else if(ad==='orman')for(let m=0;m<5;m++){const tx=(R()-.5)*r*1.2,tz=(R()-.5)*r*1.2,h=3+R()*3;mk(sil(.16,h,7),mat(m%2?'#6fbf4a':'#4fa84a'),tx,h/2+.4,tz,q);mk(kut(.9,.12,.3,.04),mat('#7fd36a'),tx+.4,h*.8,tz,q).rotation.z=-.5}
        else if(ad==='tapinak')for(let m=0;m<3;m++){mk(kut(2.6-m*.6,1.1,2.6-m*.6,.08),mat('#ffd9a0',{e:.55}),0,1+m*1.7,0,q);const c=mk(new T.ConeGeometry(2.7-m*.6,.9,4),mat('#c8394f'),0,1.95+m*1.7,0,q);c.rotation.y=PI/4}
        else{mk(new T.CylinderGeometry(.6,1,4,10),mat('#6d5668'),0,2.2,0,q);mk(tor(.6,.14),mat('#ff6a2b',{e:1}),0,4.2,0,q).rotation.x=PI/2;kal.push({g,f:()=>{if(R()<.012&&Math.abs(z-N.position.z)<70)duman(V(x,y+4.6,z),1,'#7a6674',.8,2.4)}})}}
        topla(g);B[i]={g,u,kp,cam1,hd,sk}}
        function bolumSil(i){const b=B[i];if(!b)return;sok(b.g);kal=kal.filter(k=>k.g!==b.g);B[i]=null}
        let N=null,kosu=false,k=0,kmr='gen',pz='',at={ad:'',r:'#2fd3c6'},bek5=[],sinif=[],ninKey='',bg=null,zorla=true,ilk=true,tema=TEMA.gok,tb=0,kus='';
        const YER=[[-3,-.2],[3,-1.1],[-3,-1.3],[3,-2.3],[-3,-2.4]];
        function dizil(puf){const key=JSON.stringify([at,bek5,kus]);if(key!==ninKey){ninKey=key;sinif.forEach(sok);sinif=[ninja(at.r,kus)].concat(bek5.map(b=>ninja(b.r,kus)));N=sinif[0];isim()}
        sinif.forEach((n,i)=>{n.rotation.y=0;n.userData.g.rotation.set(0,0,0);if(!i){n.scale.setScalar(1.1);n.position.copy(P[k]).add(V(0,0,1));if(puf)duman(n.position.clone().add(V(0,1,0)),12,at.r,2.6,1.4);return}n.scale.setScalar(.72);n.position.copy(P[k]).add(V(YER[i-1][0],0,YER[i-1][1]));if(puf)duman(n.position.clone().add(V(0,1,0)),5,'#ffffff',1.6,1.3)})}
        const ik=document.createElement('canvas');ik.width=512;ik.height=128;const itx=new T.CanvasTexture(ik),isp=new T.Sprite(new T.SpriteMaterial({map:itx,transparent:true,depthTest:false}));isp.scale.set(4.4,1.1,1);isp.renderOrder=9;S.add(isp);
        function isim(){const x=ik.getContext('2d'),c=at;x.clearRect(0,0,512,128);x.font='800 84px "Baloo 2",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=22;x.strokeStyle='#14244a';x.strokeText(c.ad,256,68,490);x.fillStyle=c.r;x.fillText(c.ad,256,68,490);itx.needsUpdate=true}
        document.fonts&&document.fonts.ready.then(()=>isim());
        async function adim(s,o){o=o||{};const f=N.position.clone(),u=N.userData,e=o.p||s.p;if(Math.abs(e.x-f.x)+Math.abs(e.z-f.z)>.1)N.rotation.y=Math.atan2(e.x-f.x,e.z-f.z)*(s.a==='duvar'?.4:1);
        if(s.a!=='kos'&&s.a!=='ip'){ses(280,.16,'square',620,.035);duman(f,4,'#ffffff',1.2,.7)}
        const don=o.tur||0,ek=o.eksen||'x';let iz=0;await tw(o.d||s.d,q=>{N.position.lerpVectors(f,e,q);N.position.y+=(o.h==null?s.h||0:o.h)*4*q*(1-q);pz=o.poz||(s.a==='kos'?'kos':s.a==='ip'?'asil':don?'top':'zip');u.g.rotation.set(0,0,0);if(don)u.g.rotation[ek]=yum(q)*2*PI*don;if(s.a==='duvar')u.g.rotation.z+=-s.s*.5*q;if(don>=2||o.iz){if(++iz%3===0)duman(N.position.clone().add(V(0,1,0)),1,at.r,.2,.85,true)}});
        u.g.rotation.set(0,0,0);if(s.a==='zip'){duman(N.position,4,'#ffffff',1.4,.7);if(s.bas){const b=s.bas,y0=b.userData.y==null?(b.userData.y=b.position.y):b.userData.y;s.kay?tw(1.3,q=>{b.position.y=y0-Math.max(0,q-.25)**2*30;b.rotation.z=Math.max(0,q-.25)*1.2}):tw(.4,q=>b.position.y=y0-Math.sin(q*PI)*.35)}}}
        function tas(e){e.y.forEach(s=>{if(s.bas&&s.bas.userData.y!=null){tws=tws.filter(w=>w.b!==s.bas);s.bas.position.y=s.bas.userData.y;s.bas.rotation.z=0}})}
        function halkaAl(e,n,cb){if(e.h.visible){duman(e.h.getWorldPosition(V(0,0,0)),14,'#ffd23f',4,.7,true,5);e.h.visible=false}cb.halka(n);[880,1175,1568].forEach((f,i)=>setTimeout(()=>ses(f,.2,'triangle',0,.09),i*70))}
        async function engel(ev,c,cb){const e=E[k],hedef=P[k+1].clone().add(V(0,0,-.4));tas(e);const v=puanOf(ev.v);kmr=R()<.5?'ark':'yan';
        if(v===11){kmr='guc';yaz('NİNJA GÜCÜ!','#ffd23f');pz='top';for(let i=0;i<3;i++){duman(N.position.clone().add(V(0,1,0)),10,'#ffd23f',3,1.2,true);ses(200+i*120,.2,'sawtooth',500+i*200,.04);await bek(.22)}
        hiz=.75;await adim({a:'zip',p:hedef,h:Math.max(6.5,hedef.y-N.position.y+5),d:1.9},{tur:4,iz:1});hiz=1;sars=.5;ses(120,.5,'sine',40,.25);duman(N.position,30,'#ffd23f',7,1.1,true,4);halkaAl(e,3,cb);pz='sev';await bek(.7);k++;cb.gecti();return}
        const iyi=ev.tip==='cift'||ev.tip==='takla',eks=['x','x','y','z'][R()*4|0];
        for(const s of e.y){
        if(s.kr&&v===0){const y=N.position.clone().lerp(s.p,.72);kmr='yan';await adim(s,{p:y,poz:'zip'});yaz(['HOPPALA!','AY AY AY!','ŞUUUP!'][R()*3|0],'#ff8fa3');ses(700,1,'sine',110,.12);const f=N.position.clone(),yn=(s.a==='duvar'?s.yan:-1)*3.2;await tw(1.15,q=>{N.position.set(f.x+yn*q,f.y+1.4*q-15*q*q,f.z+q);N.userData.g.rotation.set(q*5,0,q*7);pz='dus'});duman(N.position,26,e.t.par?'#ff9a2e':'#ffffff',5,2.2,false,3);ses(160,.4,'triangle',60,.16);await bek(.35);N.userData.g.rotation.set(0,0,0);tas(e);kmr='gen';N.position.copy(P[k]).add(V(0,0,.3));N.rotation.y=0;pz='';duman(N.position.clone().add(V(0,1,0)),16,c.r,2.6,1.5);ses(500,.2,'triangle',900);cb.dustu();await bek(.7);return}
        if(s.kr&&!iyi){const as=s.p.clone().add(s.a==='duvar'?V(0,-.9,0):s.yan?V(-1.75,-2.2,0):V(0,-2.1,s.bas?-1.25:-1.35));kmr='yan';await adim(s,{p:as,poz:'zip',h:Math.max(.8,s.h*.7)});yaz('TUTUN!','#ffb020');const b=N.position.clone();N.rotation.y=s.yan&&s.a!=='duvar'?PI/2:0;for(let i=0;i<3;i++)setTimeout(()=>ses(300-i*40,.12,'square',0,.04),i*300);await tw(1.15,q=>{pz='asil';N.position.x=b.x+Math.sin(q*16)*.12;N.userData.g.rotation.z=Math.sin(q*12)*.16});N.userData.g.rotation.set(0,0,0);await adim({a:'zip',p:s.p,h:.9,d:.45},{poz:'zip'});yaz('KIL PAYI!','#ffe08a');continue}
        if(s.kr){hiz=v>=9?.55:.8;yaz(v>=9?['ÇİFTE TAKLA!','EFSANE!','UÇTU GİTTİ!'][R()*3|0]:['HOP!','TERTEMİZ!','TAKLA!'][R()*3|0],v>=9?'#ffd23f':'#8ff5c0');setTimeout(()=>halkaAl(e,v>=9?2:1,cb),s.d/hiz*500);await adim(s,{tur:v>=9?2:1,eksen:v>=9?'x':eks,h:s.h+(v>=9?.8:.3),d:s.d*1.15});hiz=1;continue}
        await adim(s,v>=9&&s.a==='zip'&&s.h>1.4?{tur:1}:{})}
        e.h.visible=false;await adim({a:'kos',p:hedef,d:.32});pz=iyi?'sev':'';N.rotation.y=0;k++;cb.gecti();await bek(iyi?.45:.2)}
        async function kapiKir(ev,cb){const i=k/3-1,b=B[i];kmr='kapi';yaz('HEP BİRLİKTE: Kİ\u2060-\u2060AY!','#7df0ff');simdi('Bütün sınıf bağırır, ninja camı kırar');pz='top';await bek(1.15);hiz=.8;await adim({a:'zip',p:P[k].clone().add(V(0,.7,1.2)),h:.8,d:.45},{poz:'tek'});hiz=.35;sars=.6;
        b.cam1.visible=b.hd.visible=false;for(let j=0;j<16;j++)ses(1500+R()*3500,.25+R()*.3,'triangle',900,.025);ses(140,.4,'square',50,.12);const c=V(0,0,0);b.cam1.getWorldPosition(c);
        for(let j=0;j<34;j++){const a=.26+R()*.5,g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-a,-a*R(),0,a*R(),-a,0,a*(R()-.5),a,0],3));g.computeVertexNormals();const m=new T.Mesh(g,camm);m.position.copy(c).add(V((R()-.5)*4.8,(R()-.5)*4.2,0));S.add(m);parts.push({s:m,v:V(m.position.x-c.x+R()-.5,(m.position.y-c.y)+2*R(),4+R()*9),l:0,L:2.2,b:0,g:11,r:V(R()*9,R()*9,R()*9)})}
        cb.kapi(ev.kapi);yaz(ev.sev?ev.sev.ad.toLocaleUpperCase('tr-TR')+'!':ev.kapi+'. KAPI KIRILDI!',ev.sev?'#ffd23f':'#7df0ff');await tw(.35,()=>{pz='tek'});hiz=1;await adim({a:'zip',p:P[k].clone().add(V(0,0,.6)),h:.4,d:.35});pz='sev';
        if(ev.sev){kus=ev.sev.renk;kmr='guc';dizil(true);sinif.forEach(n=>duman(n.position.clone().add(V(0,1,0)),10,ev.sev.renk,3.4,1.3,true,2));[523,659,784,1047,1319].forEach((f,j)=>setTimeout(()=>ses(f,.3,'triangle',0,.11),j*120));cb.seviye(ev.sev);simdi('Seviye '+ev.sev.no+' · Amaç: '+ev.sev.hedef+' ('+ev.sev.gerek+' kapı)');await bek(1.8);yaz('SEVİYE '+ev.sev.no+'!','#ffffff');await bek(1)}
        tema=TEMA[B[i+1].u.t];bolum(i+2,ev.son);bolumSil(i-1);await bek(1)}
        async function oyna(evler,c,cb){at=c;kosu=true;dizil(false);for(let j=0;j<evler.length;j++){const ev=evler[j];cb.basla(ev,j);await bek(.35);await engel(ev,c,cb);if(ev.tip!=='dus'){if(ev.kapi)await kapiKir(ev,cb);dizil(false)}}kosu=false;pz='';kmr='gen'}
        const ayni=(a,b)=>a&&b&&a.t===b.t&&a.e.join()===b.e.join();
        // sahneyi kayıtlı parkurla eşitle: aynıysa dokunma, yalnız sonraki dünya değiştiyse onu, hiç uymuyorsa hepsini yeniden kur
        function esitle(K,c,bek){if(kosu)return;kus=c.kus||'';const i=Math.floor(k/3);if(zorla||!B[i]||!ayni(B[i].u,K.bol)||k%3!==K.adim){B.forEach((b,j)=>bolumSil(j));B.length=0;E.length=0;P.length=1;tb=K.kapi;if(bg)sok(bg);bg=new T.Group();S.add(bg);k=K.adim;tema=TEMA[K.bol.t];plat(bg,P[0],tema);topla(bg);bolum(0,K.bol);bolum(1,K.son);
        if(zorla){for(const a of['ust','uf','d1','d2'])U[a].value.copy(col(tema[a]));U.sc.value.copy(col(tema.gun));gun.color.copy(col(tema.gun));gun.intensity=tema.gi;hemi.intensity=tema.hi}zorla=false}
        else if(!B[i+1]||!ayni(B[i+1].u,K.son)){bolumSil(i+1);bolum(i+1,K.son)}
        const yeni=c.ad!==at.ad||c.r!==at.r;at={ad:c.ad,r:c.r};bek5=bek;kmr='gen';pz='';dizil(yeni&&!ilk);if(ilk){cp.copy(P[k]).add(V(8,9,-16));cb.copy(P[k]).add(V(0,0,6));ilk=false}}
        function sifirla(){tws=[];parts.forEach(p=>S.remove(p.s));parts=[];kosu=false;hiz=1;zorla=true;ninKey=''}
        // kamera + döngü
        const KM={gen:[6.4,6.6,-11.5,-1,.6,7.5],ark:[3.4,4.6,-9.5,0,1.2,4],yan:[-9,3.6,-3.5,0,1,2.2],guc:[8.5,2.6,-5,0,1.6,2],kapi:[4.6,2.9,-7.5,0,2,2.4]},cp=V(8,9,-16),cb=V(0,0,6),tp=V(0,0,0);
        let son=0,raf=0,TH=1,sagP=0,altP=0,kal0=0,ort=0,say=0,kapali=false;
        function boyut(){const w=kap.clientWidth,h=kap.clientHeight;if(!w||!h)return;oran();rn.setSize(w,h,false);const a=(w-sagP)/Math.max(80,h-altP);cam.aspect=w/h;cam.fov=a<1.1?66:50;if(sagP||altP)cam.setViewOffset(w,h,sagP/2,altP/2,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()}
        function alan(s,a){if(Math.abs(s-sagP)<2&&Math.abs(a-altP)<2)return;sagP=s;altP=a;boyut()}
        // piksel bütçesi + yavaş cihazda ~1 sn içinde: çözünürlük → gölge → düşük çözünürlük
        const BUT=[1.5e6,.95e6,.95e6,.6e6,.38e6];
        function oran(){const w=kap.clientWidth||1,h=kap.clientHeight||1;rn.setPixelRatio(Math.min(devicePixelRatio||1,1.5,Math.sqrt(BUT[kal0]/(w*h))))}
        let yavas=0;function hizOlc(h){if(h>.15)return;ort+=h;if(++say<28)return;const o=ort/say;ort=say=0;if(o<.024||kal0>=BUT.length-1){yavas=0;return}if(++yavas<2)return;yavas=0;kal0++;if(kal0===2)gun.castShadow=false;boyut()}
        function kare(z){if(kapali)return;raf=requestAnimationFrame(kare);if(!kosu&&z-son<28)return;const hamG=(z-son)/1000||.016,ham=Math.min(.2,hamG);son=z;if(!N)return;const gor=kap.offsetParent!==null;if(gor&&kosu&&document.visibilityState==='visible')hizOlc(hamG);const dt=ham*hiz*TH;zmn+=dt;U.t.value=zmn;
        for(const w of tws.slice()){w.t+=dt;const q=Math.min(1,w.t/w.d);w.f(q);if(q>=1){const j=tws.indexOf(w);if(j>=0)tws.splice(j,1);w.r()}}
        kal.forEach(a=>a.f());for(const p of parts){p.l+=dt;p.v.y-=p.g*dt;if(!p.r)p.v.multiplyScalar(1-1.8*dt);p.s.position.addScaledVector(p.v,dt);const q=Math.min(1,p.l/p.L);if(p.r){p.s.rotation.x+=p.r.x*dt;p.s.rotation.y+=p.r.y*dt}else{p.s.scale.setScalar(p.b*(.5+q));p.s.material.opacity=1-q*q}if(q>=1){S.remove(p.s);p.r?p.s.geometry.dispose():p.s.material.dispose()}}parts=parts.filter(p=>p.l<p.L);
        sinif.forEach((n,i)=>{if(!i)return;const s=kosu&&(pz==='sev'||Math.sin(zmn*1.3+i)>.2);poz(n,s?'sev':'',zmn+i);n.userData.g.position.y=1.05+(s?Math.abs(Math.sin(zmn*7+i))*.4:0)});poz(N,pz,zmn);N.userData.g.position.y=1.05+(pz==='sev'?Math.abs(Math.sin(zmn*9))*.5:0);if(pz==='kos')N.userData.g.rotation.x=.22;else if(pz==='sev'||!pz)N.userData.g.rotation.x=0;
        const l=1-Math.exp(-ham*1.6);for(const a of['ust','uf','d1','d2'])U[a].value.lerp(col(tema[a]),l);U.sc.value.lerp(col(tema.gun),l);U.par.value=tema.par;S.fog.color.copy(U.uf.value);gun.color.lerp(col(tema.gun),l);gun.intensity+=(tema.gi-gun.intensity)*l;hemi.intensity+=(tema.hi-hemi.intensity)*l;
        const m=KM[kmr],o=N.position,dar=cam.aspect<1.1?1.15:1,e=1-Math.exp(-ham*(kmr==='gen'?2.2:4));const oy=Math.max(o.y,P[k].y-3);tp.set(o.x*.5+m[0]*dar,oy+m[1]*dar,o.z+m[2]*dar);cp.lerp(tp,e);tp.set(o.x*.6+m[3],oy+m[4],o.z+m[5]);cb.lerp(tp,e);cam.position.copy(cp);if(sars>0){sars-=ham;if(!sakin){cam.position.x+=(R()-.5)*sars*.6;cam.position.y+=(R()-.5)*sars*.6}}cam.lookAt(cb);
        isp.visible=!!at.ad;isp.position.copy(o).add(V(0,3.5,0));gok.position.copy(cam.position);deniz.position.set(cam.position.x,P[k].y-15,cam.position.z);gun.target.position.copy(o).add(V(0,0,5));gun.position.copy(gun.target.position).add(V(-18,34,-12));if(gor)rn.render(S,cam)}
        boyut();raf=requestAnimationFrame(kare);
        function kapat(){kapali=true;cancelAnimationFrame(raf);tws=[];S.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}});PT.dispose();GT.dispose();rn.dispose();try{rn.forceContextLoss()}catch(e){}if(rn.domElement.parentNode)rn.domElement.parentNode.removeChild(rn.domElement)}
        return{oyna,esitle,sifirla,boyut,alan,kapat,hizlandir:h=>{TH=h},durum:()=>({k,kosu,tema:Object.keys(TEMA).find(a=>TEMA[a]===tema),bolum:B.filter(Boolean).map(b=>b.u.t),ad:at.ad,bek:bek5.length,kus,tb,altin:B.filter(Boolean).map(b=>b.sk?1:0).join(''),kalite:kal0,ag:(()=>{let n=0;S.traverse(o=>{if(o.isMesh)n++});return n})()})};
    }

    /* ================================================================ arayüz */
    let D = null, _kilit = false, _bitir = null, _kurNo = 0, _sade = false, _goster = null, _webgl = null;
    function webglVar() { if (_webgl != null) return _webgl; try { const c = document.createElement('canvas'), g = c.getContext('webgl'); _webgl = !!g && !(window.__pkSade); const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { _webgl = false; } return _webgl; }
    function threeHazir() { return typeof THREE !== 'undefined' ? Promise.resolve() : dagskEkYukle('vendor/three-r128.min.js'); }
    /* ---- hız (v558, kullanıcı: "çok sporcu olursa bekleme çok fazla olur, görünür yerde hızlandırma"): cihazda kalır; seçilmediyse 12+ sporcuda Hızlı başlar */
    const HIZ = [[1, 'Normal'], [2, 'Hızlı'], [4, 'Turbo']];
    function hizOku() { try { const v = +localStorage.getItem('dag_km_pk_hiz'); if (HIZ.some((h) => h[0] === v)) return v; } catch (e) { } return atabilenler().length >= 12 ? 2 : 1; }
    function hizUygula() { const v = hizOku(); if (D) D.hizlandir(v); document.querySelectorAll('#pk-ust [data-pk="hiz"]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.h === v))); }
    function hizSec(v) { try { localStorage.setItem('dag_km_pk_hiz', String(v)); } catch (e) { } hizUygula(); }
    // ⏭ Geç: animasyonu bırak, sonucu hemen göster (seri zaten kayıtlı)
    function gec() { if (!_kilit || !_bitir) return; const b = _bitir; if (D) D.sifirla(); b(); }
    function css() {
        if (el('pk-css')) return;
        if (!document.querySelector('link[href*="Baloo+2"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&display=swap'; document.head.appendChild(l); }
        const st = document.createElement('style'); st.id = 'pk-css';
        st.textContent = [
            '.pk-sahne{position:relative;width:100%;height:100%;min-height:300px;overflow:hidden;background:linear-gradient(#3b9cf0,#c9efff);font:600 16px/1.3 "Baloo 2",Nunito,system-ui,sans-serif;color:#fff;--pk-sag:0px;--pk-alt:0px;--pk-ust:0px}',
            '.pk-sahne canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
            '.pk-ust{position:absolute;left:10px;right:calc(var(--pk-ust) + 10px);top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:stretch;z-index:2;pointer-events:none}',
            '.pk-kutu{background:rgba(12,26,52,.82);border-radius:14px;padding:6px 12px;pointer-events:auto;display:flex;align-items:center;gap:12px}',
            '.pk-kutu small{display:block;font-size:13px;color:#d3e1f8;font-weight:600}.pk-sayi b{font-size:26px;line-height:1;color:#ffd23f;display:block}',
            '.pk-yol{display:flex;gap:5px;align-items:center}.pk-yol i{width:15px;height:15px;border-radius:50%;background:#34507f}.pk-yol i.ok{background:#4ade80}.pk-yol i.su{box-shadow:0 0 0 3px #ffd23f}.pk-yol em{width:14px;height:22px;border:3px solid #8fe6ff;background:rgba(143,230,255,.35);border-radius:3px}',
            '.pk-sira{cursor:pointer}.pk-sira b{font-size:clamp(18px,2vw,26px);line-height:1.05}.pk-sonra{font-size:13px;color:#d3e1f8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px}.pk-sonra span{text-decoration:underline dotted;text-underline-offset:3px;padding:4px 2px;color:#fff}',
            '.pk-sev{gap:10px}.pk-sev b{font-size:22px;line-height:1.05;display:block}.pk-sev em{font-style:normal;color:#ffd23f;font-weight:800;margin-left:6px}.pk-kusak{flex:0 0 auto;width:34px;height:14px;border-radius:4px;box-shadow:0 0 0 2px rgba(255,255,255,.45);position:relative}.pk-kusak.yok{background:transparent!important;box-shadow:none;border:2px dashed rgba(255,255,255,.5)}.pk-bar{display:block;height:7px;border-radius:4px;background:#34507f;margin-top:3px;min-width:120px;overflow:hidden}.pk-bar i{display:block;height:100%;border-radius:4px;transition:width .5s}',
            '.pk-oy{flex-wrap:wrap;gap:6px}.pk-oy button,.pk-dug button{font:inherit;color:#fff;background:#2a4370;border:0;border-radius:10px;min-height:40px;min-width:40px;padding:2px 12px;cursor:pointer}.pk-oy button[aria-pressed=true]{background:#fff;color:#15243f}',
            '.pk-hiz{gap:4px}.pk-hiz small{margin-right:4px}.pk-hiz button{font:inherit;color:#fff;background:#2a4370;border:0;border-radius:10px;min-height:40px;padding:2px 12px;cursor:pointer}.pk-hiz button[aria-pressed=true]{background:#ffd23f;color:#15243f}.pk-hiz .pk-gec{display:none;background:#24b35c;font-weight:800;font-size:18px;padding:2px 18px}.pk-ust.kilit .pk-gec{display:block}',
            '.pk-dug{display:flex;gap:6px;pointer-events:auto;margin-left:auto}.pk-dug button{background:rgba(12,26,52,.82)}',
            '.pk-sahne button:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}',
            '.pk-ust.kilit .pk-dug,.pk-ust.kilit .pk-oy,.pk-ust.kilit .pk-sonra{display:none}',
            '.pk-yazi{position:absolute;left:0;right:var(--pk-sag);bottom:calc(var(--pk-alt) + 13%);text-align:center;font-weight:800;font-size:clamp(32px,6vw,92px);line-height:1;opacity:0;-webkit-text-stroke:10px #14244a;paint-order:stroke fill;pointer-events:none;z-index:2;padding:0 10px}',
            '.pk-yazi.ac{animation:pkpat 1.6s both}@keyframes pkpat{0%{opacity:0;transform:scale(.4)}14%{opacity:1;transform:scale(1.12)}24%,78%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-20px)}}',
            '.pk-simdi{position:absolute;left:10px;right:calc(var(--pk-sag) + 10px);bottom:calc(var(--pk-alt) + 10px);text-align:center;pointer-events:none;z-index:2}.pk-simdi span{display:inline-block;background:rgba(12,26,52,.82);border-radius:14px;padding:6px 14px;font-size:clamp(15px,1.5vw,24px)}',
            '.pk-kart{position:absolute;inset:0;z-index:8;display:grid;place-items:center;background:rgba(10,20,42,.8);padding:12px}',
            '.pk-kart-ic{background:#15243f;border-radius:18px;padding:16px 18px;max-width:600px;width:100%;display:grid;gap:10px;max-height:calc(100% - 8px);overflow:auto}.pk-kart h3{margin:0;font-size:26px;text-align:center}.pk-kart p{margin:0;font-size:16px;color:#dbe7fb}',
            '.pk-tablo{display:grid;gap:5px}.pk-tablo div{display:flex;gap:10px;align-items:center;background:#0c1830;border-radius:10px;padding:6px 10px;font-size:15px}.pk-tablo b{flex:0 0 118px;text-align:center;border-radius:8px;padding:2px 4px}',
            '.pk-kart button{font:inherit;font-weight:800;font-size:18px;color:#fff;background:#24b35c;border:0;border-radius:12px;min-height:48px;cursor:pointer}',
            '@media (max-width:700px){.pk-sev b{font-size:17px}.pk-bar{min-width:80px}.pk-hiz button{padding:2px 9px;font-size:14px}.pk-hiz small .dag-yeni{display:none}.pk-sonra{display:none}.pk-kutu{padding:4px 9px;gap:8px}.pk-sayi b{font-size:20px}.pk-kutu small{font-size:12px}.pk-oy small{width:100%}.pk-oy button{min-height:40px;padding:2px 9px;font-size:14px}.pk-tablo b{flex-basis:92px}.pk-simdi span{font-size:14px}}'
        ].join('\n');
        document.head.appendChild(st);
    }
    function yaziGoster(m, c) { const y = el('pk-yazi'); if (!y) return; y.textContent = m; y.style.color = c || '#fff'; y.classList.remove('ac'); void y.offsetWidth; y.classList.add('ac'); }
    function simdiYaz(m) { const y = el('pk-simdi'); if (y) y.textContent = m; }
    function kilitle(v) { _kilit = !!v; const u = el('pk-ust'); if (u) u.classList.toggle('kilit', _kilit); }
    function sayilar() { const g = _goster || kal(); const k = el('pk-sev'), h = el('pk-halka'), y = el('pk-yol'), sv = seviyeOf(g.kapi);
        if (k) { k.title = 'Seviye ' + sv.no + ': ' + sv.hedef + ' için ' + sv.kalan + ' kapı kaldı'; k.innerHTML = '<span class="pk-kusak' + (sv.kusak ? '' : ' yok') + '" style="background:' + (sv.kusak || 'none') + '" title="' + esc(sv.kusakAd || 'Henüz kuşak yok') + '"></span><span><small>Seviye ' + sv.no + ' · Amaç: ' + esc(sv.hedef) + ' ' + (typeof yeniRozet === 'function' ? yeniRozet('2027-01-17') : '') + '</small><b>' + sv.yapilan + ' / ' + sv.gerek + ' kapı' + (sv.kalan === 1 ? '<em>Son kapı!</em>' : '') + '</b><span class="pk-bar"><i style="width:' + Math.round(sv.yapilan / sv.gerek * 100) + '%;background:' + sv.renk + '"></i></span></span>'; } if (h) h.textContent = g.halka; if (y) y.innerHTML = [0, 1, 2].map((i) => '<i class="' + (i < g.adim ? 'ok' : i === g.adim ? 'su' : '') + '"></i>').join('') + '<em></em>'; }
    // Skor Gir paneli sahnenin üstünde durur: yazılar ve kamera ortası panelin kapatmadığı alana kayar
    function alanOlc() {
        const p = panel(), sh = p && p.querySelector('.pk-sahne'); if (!sh) return; const r = sh.getBoundingClientRect(); if (!r.width) return;
        const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'), q = d && d.offsetParent ? d.getBoundingClientRect() : null; let sag = 0, alt = 0;
        if (q && q.width > 20 && q.height > 20) { if (q.width < r.width * 0.6) { if (q.left > r.left + r.width * 0.35) sag = Math.max(0, r.right - q.left); } else alt = Math.max(0, Math.min(r.height * 0.7, r.bottom - q.top)); }
        sh.style.setProperty('--pk-sag', Math.round(sag) + 'px'); sh.style.setProperty('--pk-ust', (sag && q.top < r.top + 170 ? Math.round(sag) : 0) + 'px'); sh.style.setProperty('--pk-alt', Math.round(alt) + 'px'); if (D) D.alan(sag, alt);
    }
    function hud() {
        const u = el('pk-ust'); if (!u) return; const K = kal(), st = gun(), l = liste(), s = siradaki(), at = atabilenler();
        const tamam = at.filter((x) => (st.atan[kimlik(x)] || 0) >= st.tur).length, attiIdx = l.map((x, j) => ((st.atan[kimlik(x)] || 0) >= st.tur ? j : -1)).filter((j) => j >= 0).join(',');
        const sonra = []; if (s) { const i0 = l.indexOf(s); for (let k = 1; k <= 3 && k < l.length; k++) { const j = (i0 + k) % l.length; sonra.push('<span data-km-sec="' + j + '" title="' + esc(l[j].ad) + ' — şimdi seç">' + esc(ilkAd(l[j].ad)) + '</span>'); } }
                u.innerHTML = '<div class="pk-kutu pk-sev" id="pk-sev"></div><div class="pk-kutu"><span class="pk-sayi"><b id="pk-halka"></b><small>halka</small></span><span><small>Kapıya yol</small><span class="pk-yol" id="pk-yol"></span></span></div>'
            + '<div class="pk-kutu pk-sira" data-km-secici data-km-atti="' + attiIdx + '" title="Dokun: kim atacak?"><span><small>Sırada · ' + st.tur + '. tur · ' + tamam + '/' + at.length + '</small><b' + (s ? ' style="color:' + renkOf(s) + '"' : '') + '>' + (s ? esc(ilkAd(s.ad)) : 'Sporcu seç') + '</b></span>' + (sonra.length ? '<span class="pk-sonra">sonra: ' + sonra.join(' · ') + '</span>' : '') + '</div>'
            + '<div class="pk-kutu pk-hiz"><small>⏩ Hız</small>' + HIZ.map((h) => '<button type="button" data-pk="hiz" data-h="' + h[0] + '" aria-pressed="' + (h[0] === hizOku()) + '">' + h[1] + '</button>').join('') + '<button type="button" class="pk-gec" data-pk="gec" title="Hareketi atla, sonucu göster">⏭ Geç</button></div>'
            + '<div class="pk-kutu pk-oy"><small>🙋 Bekleyenler seçsin: kapının arkasında ne olsun?</small>' + Object.keys(TEMAD).filter((t) => t !== K.bol.t).map((t) => '<button type="button" data-pk="tema" data-t="' + t + '" aria-pressed="' + (t === K.son.t) + '">' + TEMAD[t] + '</button>').join('') + '</div>'
            + '<div class="pk-dug"><button type="button" data-pk="nasil" title="Nasıl oynanır" aria-label="Nasıl oynanır">📜</button><button type="button" id="pk-yeni-btn" data-pk="yeni" title="Turu baştan başlat" aria-label="Turu baştan başlat">↺</button></div>';
        sayilar(); simdiYaz(s ? 'Sıradaki: ' + ilkAd(s.ad) + ' · Önünde: ' + AD[K.bol.e[K.adim]] + ' · ' + esikOf(ortalama(s)) + ' ve üstü taklayla geçer' : 'Önümüzde: ' + AD[K.bol.e[K.adim]]);
        if (D && !_kilit) { const i0 = Math.max(0, l.indexOf(s)), bek = [], kus = seviyeOf(K.kapi).kusak; for (let k = 1; k < l.length && bek.length < 5; k++) { const x = l[(i0 + k) % l.length]; bek.push({ ad: ilkAd(x.ad), r: renkOf(x) }); } D.esitle(K, s ? { ad: ilkAd(s.ad), r: renkOf(s), kus } : { ad: '', r: '#2fd3c6', kus }, bek); }
    }
    const TABLO = [['X', '#ffd23f;color:#15243f', 'NİNJA GÜCÜ! Engelin üstünden uçar, 3 halka'], ['9 – 10', '#ffd23f;color:#15243f', 'Çifte takla, 2 halka'], ['Senin seviyen +', '#e5383b', 'Taklayla geçer, 1 halka'], ['Daha düşük', '#2c8be0', 'Kenara tutunur, kıl payı geçer'], ['M', '#4b5b78', 'Düşer; aynı engeli sıradaki ok yeniden dener']];
    function kartKapat() { const k = el('pk-kart'); if (k) k.remove(); if (_kuralSes) { try { _kuralSes.pause(); } catch (e) { } _kuralSes = null; } }
    let _kuralSes = null;
    function nasilAc(sesli) {
        const sh = panel() && panel().querySelector('.pk-sahne'); if (!sh) return; kartKapat();
        const d = document.createElement('div'); d.className = 'pk-kart'; d.id = 'pk-kart';
        d.innerHTML = '<div class="pk-kart-ic"><h3>🥷 Ninja Parkur</h3><p><b>Her ok bir engel!</b> İyi ok taklayla geçer, zayıf ok kenara tutunur, kaçıran düşer ve yeniden denenir. Düşmek yolu geri götürmez.</p><div class="pk-tablo">' + TABLO.map((r) => '<div><b style="background:' + r[1] + '">' + r[0] + '</b>' + r[2] + '</div>').join('') + '</div><p>🚪 Üç engelde bir <b>cam kapı</b> var: bütün sınıf “<b>Kİ-AY!</b>” diye bağırır, ninja camı kırar. Arkasındaki dünyayı bekleyenler seçer.</p><p>🥋 <b>Seviye ve amaç:</b> kırılan kapılar sınıfa kuşak kazandırır: Beyaz → Sarı → Turuncu → Yeşil → Mavi → Mor → Kahverengi → Siyah. Üstte hangi kuşağa gidildiği ve kaç kapı kaldığı yazar; kuşak kapısı altın renklidir.</p><p>Parkur bitmez: gelecek ders kaldığınız yerden sürer.</p><button type="button" data-k="kapat">▶ Başlayalım</button></div>';
        sh.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-k]')) kartKapat(); });
        if (sesli && !sessiz()) { try { _kuralSes = new Audio('/ses/kural/parkur.mp3?v=1'); const q = _kuralSes.play(); if (q && q.catch) q.catch(() => { }); } catch (e) { } }
    }
    function yeniSor() {
        const f = () => { const st = gun(); st.tur = 1; st.atan = {}; st.halka = {}; yaz(A_GUN(), st); hud(); };
        if (typeof onayIste === 'function' && !document.fullscreenElement) onayIste('Ninja Parkur turu baştan başlasın mı?<br><small>Parkurda gelinen yer, kapılar ve halkalar silinmez.</small>', f, 'Baştan başla', 'Vazgeç'); else f();
    }
    function temaSec(t) { if (_kilit || !TEMAD[t]) return; const K = kal(); if (K.bol.t === t || K.son.t === t) return; K.son = bolumUret(t); yaz(A_KAL(), K); hud(); yaziGoster(TEMAD[t].toLocaleUpperCase('tr-TR') + '!'); }

    /* ================================================================ kabuk */
    let _ro = null, _olcZ = null;
    function pkSahneKur() {
        const p = panel(); if (!p) return; css();
        if (_bitir) { const b = _bitir; _bitir = null; b(); } // yarım kalan seri kilitli kalmasın
        if (D) { D.kapat(); D = null; } if (_ro) { _ro.disconnect(); _ro = null; } clearInterval(_olcZ); _kilit = false; _goster = null;
        const no = ++_kurNo;
        p.innerHTML = '<div class="pk-sahne"><div class="pk-ust" id="pk-ust"></div><div class="pk-yazi" id="pk-yazi" aria-live="polite"></div><div class="pk-simdi"><span id="pk-simdi"></span></div></div>';
        p.onclick = (e) => { const b = e.target.closest ? e.target.closest('button[data-pk]') : null; if (!b) return; const m = b.dataset.pk; if (m === 'nasil') nasilAc(true); else if (m === 'yeni') yeniSor(); else if (m === 'tema') temaSec(b.dataset.t); else if (m === 'hiz') hizSec(+b.dataset.h); else if (m === 'gec') gec(); };
        hud(); const sh = p.querySelector('.pk-sahne');
        try { _ro = new ResizeObserver(() => { if (D) D.boyut(); alanOlc(); }); _ro.observe(sh); } catch (e) { }
        _olcZ = setInterval(alanOlc, 700); alanOlc();
        _sade = !webglVar();
        if (!_sade) threeHazir().then(() => { if (no !== _kurNo || !sh.isConnected) return; try { D = dunyaKur(sh); } catch (e) { D = null; _sade = true; return; } hizUygula(); alanOlc(); if (!_kilit) hud(); }).catch(() => { _sade = true; });
        try { const an = 'dag_km_kural_parkur', b = bugun(), test = !!navigator.webdriver && !window.__pkTest; if (localStorage.getItem(an) !== b && !test) { localStorage.setItem(an, b); nasilAc(false); } } catch (e) { }
    }
    function pkGuncelle() { const p = panel(); if (!p) return; if (!p.querySelector('.pk-sahne')) return pkSahneKur(); if (_kilit) return; hud(); }
    function pkSeri(s, i, kaydedilecek, done) {
        kartKapat(); if (!s) { done(); return; }
        const st = gun(), K = kal(), key = kimlik(s), esik = esikOf(ortalama(s));
        const oklar = (kaydedilecek || []).map((k) => String(k && typeof k === 'object' ? k.puan : k).toUpperCase());
        const once = { kapi: K.kapi, halka: K.halka, adim: K.adim }, evler = oklar.map((v) => okUygula(K, v, esik));
        st.atan[key] = st.tur; st.halka[key] = (st.halka[key] || 0) + evler.reduce((a, e) => a + e.halka, 0); st.kapi = (st.kapi || 0) + evler.filter((e) => e.kapi).length;
        const turBitti = herkesAtti(st); if (turBitti) st.tur++;
        yaz(A_GUN(), st); yaz(A_KAL(), K);
        let bitti = false; const bit = () => { if (bitti) return; bitti = true; if (_bitir === bit) _bitir = null; _goster = null; kilitle(false); try { done(); } catch (e) { } hud(); };
        const turYaz = () => { yaziGoster('HEP BİRLİKTE ' + K.kapi + ' KAPI!', '#ffd23f'); simdiYaz('Herkes attı! ' + (st.tur - 1) + '. tur tamam · ' + K.kapi + ' kapı, ' + K.halka + ' halka'); [523, 659, 784, 1047].forEach((f, j) => setTimeout(() => ses(f, 0.25, 'triangle', 0, 0.1), j * 110)); };
        if (!panel()) { bit(); return; }
        _bitir = bit; _goster = once; kilitle(true); sayilar(); hizUygula(); const hz = hizOku();
        const ad = ilkAd(s.ad);
        if (!D) { const M = { guc: 'NİNJA GÜCÜ!', cift: 'ÇİFTE TAKLA!', takla: 'TAKLA!', pay: 'KIL PAYI!', dus: 'HOPPALA!' }; evler.forEach((e, j) => setTimeout(() => { if (bitti) return; yaziGoster(e.sev ? e.sev.ad.toLocaleUpperCase('tr-TR') + '!' : e.kapi ? e.kapi + '. KAPI KIRILDI!' : M[e.tip], '#ffd23f'); simdiYaz(ad + ' · ' + (j + 1) + '. ok: ' + e.v + ' · ' + AD[e.engel]); }, j * 1300 / hz)); const g = (evler.length * 1300 + 300) / hz; if (turBitti) setTimeout(() => { if (!bitti) turYaz(); }, g); setTimeout(bit, g + (turBitti ? 1900 / Math.min(2, hz) : 0)); return; }
        D.oyna(evler, { ad: ad, r: renkOf(s) }, {
            basla: (e, j) => simdiYaz(ad + ' · ' + (j + 1) + '. ok: ' + e.v + ' · ' + AD[e.engel]),
            halka: (n) => { if (!_goster) return; _goster.halka += n; sayilar(); }, gecti: () => { if (!_goster) return; _goster.adim++; sayilar(); }, kapi: (n) => { if (!_goster) return; _goster.kapi = n; _goster.adim = 0; sayilar(); }, seviye: () => sayilar(),
            dustu: () => simdiYaz(ad + ' bayrağa döndü. Aynı engel, yeni ok!')
        }).then(() => { if (bitti) return; if (turBitti) { turYaz(); setTimeout(bit, 2100 / Math.min(2, hz)); } else bit(); }).catch((e) => { try { console.warn('parkur', e); } catch (x) { } bit(); });
    }
    const kopya = (x) => JSON.parse(JSON.stringify(x));
    function pkAnlik() { return { gun: kopya(gun()), kal: kopya(kal()) }; }
    function pkGeriYukle(x) { if (!x) return; if (_bitir) { const b = _bitir; _bitir = null; b(); } if (x.gun) yaz(A_GUN(), x.gun); if (x.kal) yaz(A_KAL(), x.kal); kilitle(false); if (D) D.sifirla(); hud(); }

    window.pkSahneKur = pkSahneKur; window.pkGuncelle = pkGuncelle; window.pkSeri = pkSeri; window.pkAnlik = pkAnlik; window.pkGeriYukle = pkGeriYukle;
    window.pkSporcu = (g, ad) => (gun().halka[g + '|' + ad] || 0);
    window._pkIc = { KUSAK, seviyeOf, TEMAD, ENGEL, AD, esikOf, tipOf, okUygula, yeniParkur, bolumUret, gun, kal, temaSec, durum: () => ({ kilit: _kilit, uc: !!D, sade: _sade, d: D ? D.durum() : null }), hizSec, hizOku, gec };
})();
