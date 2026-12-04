// 🎙️ Spiker kişiye göre (2026-12-05, v504). Kullanıcı: "gemini sesleri ekle ve çocukları farklı farklı öv ya da tavsiye ver, çok
// hoşlarına gitti". Spiker çocuğun bugünkü serilerine + kendi ortalamasına bakar: övgü (rekor, ilk sarı, seri ateşi, toparlanma,
// istikrar, ortalamasını geçti) ya da tavsiye (son ok, ilk ok, dağınık, zayıf). Sesler /ses/an/k_<kat>-0-<j>.mp3 (60 kayıt).
import { sayfaAc, uygulamaAc, dogrula, esit, B } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 800 });
  try {
    await uygulamaAc(p);
    const r = await p.evaluate(async () => {
      await dagskEkYukle('dagsk-km-an.js?v=11'); const K = window._anKisi, bos = () => ({ s: [], iyi: 0, sari: false });
      const o = {};
      o.sonok = K.kisiKategori(bos(), [9, 8, 3], 6);
      o.ilkok = K.kisiKategori(bos(), [2, 8, 7], 6);
      o.ilksari = K.kisiKategori(bos(), [10, 6, 5], 6);
      o.rekor = K.kisiKategori({ s: [15, 18], iyi: 0, sari: true }, [8, 9, 7], 6);
      o.ates = K.kisiKategori({ s: [30], iyi: 2, sari: true }, [8, 7, 7], 6);
      o.toparlanma = K.kisiKategori({ s: [24, 6], iyi: 0, sari: true }, [7, 6, 8], 6);
      o.yumusak = K.kisiKategori({ s: [10], iyi: 0, sari: false }, [3, 4, 2], 6);
      o.dagnik = K.kisiKategori({ s: [10], iyi: 0, sari: true }, [1, 6, 5], 4);
      const v = await (await fetch('/ses/an/var.json?v=' + Date.now())).json();
      o.ses = ['rekor', 'ortalama', 'toparlanma', 'istikrar', 'ates', 'ilksari', 'dagnik', 'sonok', 'ilkok', 'yumusak'].every((k) => v['k_' + k] && v['k_' + k][0].length === 6);
      o.cumle = ['rekor', 'sonok'].every((k) => AN_CUMLE['k_' + k][0].length === 6);
      // geçmiş: aynı çocuk üst üste — ikinci seride ilk sarı tekrar gelmez
      localStorage.removeItem('dag_km_an_kisi'); const s = { g: 'test', ad: 'Deneme Çocuk' };
      K.kisiSec(s, ['X', '6', '5']); const G = K.kisiGecmis().k['test|Deneme Çocuk'];
      o.gecmis = G && G.sari === true && G.s.length === 1 && G.son === 'ilksari';
      localStorage.removeItem('dag_km_an_kisi');
      return o;
    });
    esit([r.sonok, r.ilkok, r.ilksari, r.rekor, r.ates, r.toparlanma, r.yumusak, r.dagnik].join(','), 'sonok,ilkok,ilksari,rekor,ates,toparlanma,yumusak,dagnik', 'kategoriler');
    dogrula(r.ses && r.cumle, 'her kategoride 6 sesli cümle olmalı');
    dogrula(r.gecmis, 'günlük geçmiş yazılmalı');
    const mp3 = await fetch(B + '/ses/an/k_sonok-0-3.mp3'); esit(mp3.status, 200, 'ses dosyası');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('🎙️ spiker kişiye göre: 10 kategori (övgü + tavsiye), 60 Gemini sesi, günlük geçmiş ✓');
  } finally { await ctx.close(); }
}
