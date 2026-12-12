// v553 (kullanıcı: "saniye başlayınca sporcuların skorları tek tek gezsin ekranda, güzel bir şekilde, veli mutlu olacak şekilde").
// Büyük sayaç şeridinde sahne kartı: hedef sırasıyla her sporcu 4,5 sn (foto/baş harf, ad, toplam, son seriler, olumlu söz);
// sıra yalnız ilk 3'te; molada gizli.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { p, hatalar } = await sayfaAc({ genislik: 1920, yukseklik: 1080 });
  await uygulamaAc(p); await karisikSinifArac(p, 'yarisma', 'yzCiz');
  const yd = await p.evaluate(() => ({ yz: localStorage.getItem(yzAnahtar()), dev: localStorage.getItem('dag_yz_dev_sayac') }));
  try {
    const kat = await p.evaluate(() => {
      localStorage.removeItem(yzAnahtar()); _yz.kurulum = null; yzModAyarla('siralama'); localStorage.setItem('dag_yz_dev_sayac', '1');
      const l = []; for (const g of Object.keys(turnuvaDB)) for (const ad of Object.keys(turnuvaDB[g] || {})) if (!turnuvaDB[g][ad].pasif && !yzGelmediMi(g + '|' + ad)) l.push(g + '|' + ad);
      const t = yzKurulumTaslak(); t.katilimci = l.slice(0, 5); t.kayit = false; t.format = yzFormatAnahtar(10, 3); yzBaslat();
      const pu = [['10', '9', '9'], ['X', '10', '9'], ['8', '8', '7'], ['6', '5', '5'], ['4', '3', '2']];
      for (let s = 0; s < 2; s++) { yzGuncelle((o) => { o.durum.seri = s; }); yzOku().durum.katilimci.forEach((k, i) => { yzGirisAc(yzEnc(k), s); pu[i].forEach((v) => yzOkEkle(v)); yzGirisKaydet(); yzGirisKapat(); }); }
      yzGuncelle((o) => { o.durum.seri = 2; }); yzTvAc(); yzSayacBaslat();
      return yzOku().durum.katilimci;
    });
    await p.waitForSelector('#yz-dev-sayac .yz-sahne', { timeout: 8000 });
    const oku = () => p.evaluate(() => { const e = document.querySelector('#yz-dev-sayac .yz-sahne:not(.gidiyor)'); return e ? { k: e.getAttribute('data-k').split('#')[0], ad: e.querySelector('.yz-sahne-ad').textContent, soz: e.querySelector('.yz-sahne-soz').textContent, alt: e.querySelector('.yz-sahne-alt').textContent, seri: e.querySelectorAll('.yz-sahne-seri span').length } : null; });
    const a = await oku(); dogrula(a && kat.includes(a.k), 'sahne kartı yok');
    esit(a.seri, 2, 'son seri baloncukları');
    dogrula(a.soz.length > 5, 'olumlu söz yok');
    await p.waitForTimeout(800); await p.screenshot({ path: 'tests/e2e/_cikti/224-sahne.png' });
    // 4,5 sn sonra başka sporcu
    await p.waitForTimeout(4600);
    const b = await oku(); dogrula(b && b.k !== a.k, 'kart sıradakine geçmedi');
    // her sporcunun sözleri: 4. ve 5. için "sırada" yazmaz; olumsuz kelime yok
    const sozler = await p.evaluate(() => { const o = yzOku(), l = yzSiralama(o); return l.map((r) => ({ sira: r.sira, s: yzSahneSoz(r, l, o.durum).join(' | ') })); });
    sozler.forEach((x) => { if (x.sira > 3) dogrula(!/sırada/.test(x.s), 'alt sırada olanın sırası yazıldı: ' + x.s); dogrula(!/son|kötü|düşük|geride/i.test(x.s), 'olumsuz söz: ' + x.s); });
    // mola → kart gizli
    const mola = await p.evaluate(() => { const e = document.getElementById('yz-dev-sayac'); e.classList.add('mola'); const s = e.querySelector('.yz-sahne'); const g = s ? getComputedStyle(s).display : 'none'; e.classList.remove('mola'); return g; });
    esit(mola, 'none', 'molada kart görünmemeli');
    log('sahne: ' + a.ad + ' → ' + b.ad + ' · ' + sozler.map((x) => x.sira + ':' + x.s).join(' / '));
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
  } finally {
    await p.evaluate((y) => { try { yzSayacDurdur(); yzTvKapat(); } catch (e) {} if (y.yz) localStorage.setItem(yzAnahtar(), y.yz); else localStorage.removeItem(yzAnahtar()); if (y.dev == null) localStorage.removeItem('dag_yz_dev_sayac'); else localStorage.setItem('dag_yz_dev_sayac', y.dev); }, yd).catch(() => {});
  }
}
