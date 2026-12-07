// 👥 Sıralama turu grupları (v527). Kullanıcı: "ayırdığım grupların çıktısını ve o düzeni yaşa göre ya da ayarlamalarıma göre düzelt —
// gruplar saat dilimlerine göre ayarlanmış, bazı sporcular bilerek kendi yaş kategorisinde değil". Kendi gruplarım (kulüp grubu, yaş
// hesaplanmaz) · Yaşa göre (≤10 · 11-12 · 13-14 · 15-17 · 18+) · ✋ elle taşıma (ortak duruma yazılır) → tablo, tören, PDF aynı gruplar.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 900 });
  const O = 'tests/e2e/_cikti/202-';
  let yedek = null, gorYedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'yarisma', 'kmYarismaGiris');
    yedek = await p.evaluate(() => localStorage.getItem(yzAnahtar()));
    gorYedek = await p.evaluate(() => localStorage.getItem('dag_yz_gorunum'));
    // 2 grup × 3 sporcu; doğum yılları geçici olarak ayarlanır (sonunda geri)
    const sp = await p.evaluate(() => {
      const al = (g) => Object.keys(turnuvaDB[g] || {}).filter((ad) => !turnuvaDB[g][ad].pasif).slice(0, 3).map((ad) => g + '|' + ad);
      const l = al('kucukler').concat(al('yildizlar'));
      const yil = new Date().getFullYear(), yaslar = [9, 10, 13, 12, 13, 16];
      window.__dyYedek = l.map((k) => { const [g, ad] = k.split('|'), s = turnuvaDB[g][ad]; return [k, s.dogumYili, s.dogumTarihi]; });
      l.forEach((k, i) => { const [g, ad] = k.split('|'), s = turnuvaDB[g][ad]; s.dogumTarihi = (yil - yaslar[i]) + '-03-01'; s.dogumYili = yil - yaslar[i]; s.yay = 'Klasik'; });
      _kmListe = l.map((k) => ({ g: k.split('|')[0], ad: k.split('|')[1] }));
      localStorage.removeItem(yzAnahtar()); _yz.kurulum = null; yzModAyarla('siralama'); yzCiz();
      return l;
    });
    esit(sp.length, 6, '6 sporcu');
    await p.evaluate((sp) => {
      yzKurAyar('tur', 'siralama'); yzKurAyar('kayit', false); const t = yzKurulumTaslak(); t.katilimci = sp.slice(); yzBaslat();
      const o = yzOku(), f = yzFormat(o.durum);
      yzGuncelle((x) => { sp.forEach((k, i) => { const v = String(10 - i); x[yzSKey(x.durum.id, k)] = Array.from({ length: f.seri }, () => Array.from({ length: f.ok }, () => v)); }); x.durum.asama = 'bitti'; });
      const m = document.getElementById('onay-modal'); if (m) m.style.display = 'none';
    }, sp);
    const gruplar = () => p.evaluate(() => yzGruplar(yzOku(), yzSiralama(yzOku())).map((g) => g.ad + ':' + g.liste.map((r) => r.k.split('|')[1].slice(0, 4) + '#' + r.sira).join(',')));
    // 👥 Kendi gruplarım: kulüp grubu, yaş fark etmez
    await p.evaluate(() => yzGorunumAyarla('grup', 'ayri'));
    let g = await gruplar();
    esit(g.length, 2, 'kendi gruplarım 2 grup: ' + g.join(' | '));
    dogrula(await p.locator('button:has-text("🎂 Yaşa göre")').count() > 0 && await p.locator('button:has-text("✋ Düzenle")').count() > 0, 'çipler yok');
    // 🎂 Yaşa göre: 9,10 → ≤10 · 12 → 11-12 · 13,13 → 13-14 · 16 → 15-17
    await p.evaluate(() => yzGorunumAyarla('grup', 'yas'));
    g = await gruplar();
    esit(g.map((x) => x.split(':')[0]).join(','), '10 yaş ve altı,11-12 yaş,13-14 yaş,15-17 yaş', 'yaş grupları: ' + g.join(' | '));
    dogrula(g[2].includes('#1') && g[2].split(',').length === 2, 'her grup kendi sıralaması: ' + g[2]);
    // ✋ elle taşı: 16 yaşındakini 13-14'e al (yalnız yaş düzeninde; kendi gruplarım etkilenmez)
    await p.evaluate(() => yzGrupDuzenle());
    await p.waitForSelector('.yz-gd-sat select');
    await p.screenshot({ path: O + 'duzenle.png' });
    await p.evaluate((k) => yzGrupElleSec(encodeURIComponent(k), 'y14'), sp[5]);
    g = await gruplar();
    esit(g.length, 3, 'taşıdıktan sonra 3 yaş grubu: ' + g.join(' | '));
    esit(g[2].split(',').length, 3, '13-14 artık 3 kişi');
    dogrula(await p.evaluate(() => !!yzOku().durum.grupElle.yas), 'elle taşıma ortak duruma yazılmadı');
    await p.evaluate(() => yzGorunumAyarla('grup', 'ayri'));
    esit((await gruplar()).length, 2, 'kendi gruplarım elle taşımadan etkilenmemeli');
    await p.evaluate(() => yzGorunumAyarla('grup', 'yas'));
    // tören sahneleri gruplara göre
    const sahne = await p.evaluate(() => yzTorenSahneler(yzOku()).map((s) => s.ad));
    esit(sahne.join(','), '10 yaş ve altı,11-12 yaş,13-14 yaş', 'tören sahneleri: ' + sahne);
    // PDF: grup başlıkları
    const pdfMetin = await p.evaluate(async () => {
      const yazilar = []; const eski = _yeniPdfAl;
      _yeniPdfAl = (y) => eski(y).then((pdf) => { const t = pdf.text.bind(pdf); pdf.text = function (s) { yazilar.push(String(s)); return t.apply(null, arguments); }; pdf.save = () => {}; return pdf; });
      try { yzPdf(); await new Promise((r) => setTimeout(r, 2500)); } finally { _yeniPdfAl = eski; }
      return yazilar.join('|');
    });
    dogrula(/10 YA[SŞ] VE ALTI/.test(pdfMetin) && /13-14 YA[SŞ]/.test(pdfMetin), 'PDF grup başlıkları yok: ' + pdfMetin.slice(0, 300));
    await p.evaluate(() => { const m = document.getElementById('onay-modal'); if (m) m.style.display = 'none'; yzCiz(); });
    await p.screenshot({ path: O + 'tablo.png' });
    esit(hatalar.filter((h) => !/favicon|ERR_|Failed to load/.test(h)).length, 0, 'sayfa hatası: ' + hatalar.join(' / '));
    log('gruplar: ' + g.join(' | '));
  } finally {
    try {
      await p.evaluate(([y, gy]) => {
        (window.__dyYedek || []).forEach(([k, dy, dt]) => { const [g, ad] = k.split('|'), s = turnuvaDB[g] && turnuvaDB[g][ad]; if (!s) return; if (dy === undefined) delete s.dogumYili; else s.dogumYili = dy; if (dt === undefined) delete s.dogumTarihi; else s.dogumTarihi = dt; });
        if (y) localStorage.setItem(yzAnahtar(), y); else localStorage.removeItem(yzAnahtar());
        if (gy) localStorage.setItem('dag_yz_gorunum', gy); else localStorage.removeItem('dag_yz_gorunum');
      }, [yedek, gorYedek]);
    } catch (e) {}
    await ctx.close();
  }
}
