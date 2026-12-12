// v548 (kullanıcı: "4'te biten maçta X 2-0 önde; X'in skorunu ilk girince Y'ninkini girmeme izin vermiyordun, direkt X yendi").
// Eleme maçında set, İKİ taraf da girilmeden sayılmaz; X girilince giriş Y'ye geçer, kazanan ilan edilmez. Set ve toplam sistemi.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 900 });
  await uygulamaAc(p); await karisikSinifArac(p, 'yarisma', 'yzCiz');
  const yd = await p.evaluate(() => localStorage.getItem(yzAnahtar()));
  try {
    for (const sis of ['set', 'toplam']) {
      const r = await p.evaluate((sis) => {
        localStorage.removeItem(yzAnahtar()); _yz.kurulum = null;
        const l = []; for (const g of Object.keys(turnuvaDB)) for (const ad of Object.keys(turnuvaDB[g] || {})) if (!turnuvaDB[g][ad].pasif && !yzGelmediMi(g + '|' + ad)) l.push(g + '|' + ad);
        const t = yzKurulumTaslak(); t.katilimci = l.slice(0, 4); t.kayit = false; t.tur = 'eleme';
        t.eleme = Object.assign({}, t.eleme || {}, { sistem: sis, hedefler: { erken: 4, ceyrek: 4, yari: 4, final: 4 }, turSor: false, bronz: true });
        yzDogrudanBaslat();
        const m = yzElemeHesapla(yzOku()).maclar.find((x) => x.oynanabilir);
        _yz.siradaki = true; const out = [];
        const gir = (taraf, s, ok) => { yzMacSetGir(m.id, taraf, s); ok.forEach((v) => yzOkEkle(v)); yzGirisKaydet(); const g = _yz.giris; const mm = yzMacBul(yzOku(), m.id); out.push({ p: mm.puanA + '-' + mm.puanB, kaz: mm.kazanan || null, sonraki: g ? g.taraf + g.setNo : null }); if (g) yzGirisKapat(); };
        gir('a', 0, ['10', '10', '10']); gir('b', 0, ['5', '5', '5']); gir('a', 1, ['10', '10', '10']); gir('b', 1, ['9', '9', '9']);
        return out;
      }, sis);
      // X set1 → sıra Y'de; Y set1 → (set: 2-0); X set2 → kazanan YOK, sıra Y'de; Y set2 → set sisteminde 4-0 kazanır
      esit(r[0].kaz, null, sis + ': X ilk girişte kazanan olmamalı'); esit(r[0].sonraki, 'b0', sis + ': X sonrası giriş Y set1');
      esit(r[2].kaz, null, sis + ': 2. sette yalnız X girilince maç bitmemeli (' + r[2].p + ')'); esit(r[2].sonraki, 'b1', sis + ': X sonrası giriş Y set2');
      if (sis === 'set') { esit(r[1].p, '2-0', 'set1 sonrası'); esit(r[3].kaz, 'a', 'iki taraf girince X 4-0 kazanır'); }
      log(sis + ': ' + r.map((x) => x.p + (x.kaz ? '🏆' + x.kaz : '') + (x.sonraki ? '→' + x.sonraki : '')).join(' | ') + ' ✓');
    }
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
  } finally { await p.evaluate((y) => { if (y) localStorage.setItem(yzAnahtar(), y); else localStorage.removeItem(yzAnahtar()); }, yd).catch(() => {}); }
}
