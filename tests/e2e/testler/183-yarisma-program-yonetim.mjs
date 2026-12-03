// 📋 v502 Yarışma Programı yönetilemiyordu (2026-12-03, kullanıcı: "her şeyi yönetmek istiyorum yönetemiyorum, grup isimlerini
// bile değiştiremiyorum"). Kök neden: Yapılacaklar kartı (dagsk-yapilacaklar.js) da global ypCiz kullanıyordu; program modülü
// window.ypCiz'i ezince her senkron/yönetici paneli yenilemesi programı baştan çiziyor, yazılan grup adı ve açık seçimler siliniyordu.
// Ayrıca grup adı kutusu saydamdı (yazı sanılıyordu). Bu test: arka plan yenilemesi yazarken ekranı silmez, grup adı Enter ile ve
// soldaki ✎ ile değişir, sunucuya yazılır; ayar ve sporcu taşıma yenilemeden sonra yerinde kalır.
import { sayfaAc, uygulamaAc, api, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 900 });
  try {
    await uygulamaAc(p);
    await p.evaluate(() => { localStorage.setItem('dag_yp_gorunum', 'pano'); yarismaProgramiAc(); });
    await p.waitForSelector('#yp-kok .yp-pg-bas input.ad', { timeout: 20000 }); await p.waitForTimeout(1500);
    // 1) global ad çakışması yok: window.ypCiz Yapılacaklar'ın kendisi kalır
    const cakisma = await p.evaluate(() => typeof ypCiz === 'function' && /yp-kart/.test(String(ypCiz)));
    dogrula(cakisma, 'window.ypCiz Yapılacaklar kartının fonksiyonu olmalı (program ezmemeli)');
    const gid = await p.evaluate(() => document.querySelector('#yp-kok .yp-pg').id.slice(5));
    const eskiAd = await p.inputValue('#yp-g-' + gid + ' .yp-pg-bas input.ad');
    const eskiMesafe = await p.locator('#yp-g-' + gid + ' .yp-pg-ayar select').first().inputValue();
    // 2) grup adını yazarken arka planda yönetici paneli / Yapılacaklar yenilenir → yazı silinmemeli
    const kutu = p.locator('#yp-g-' + gid + ' .yp-pg-bas input.ad');
    await kutu.click(); await kutu.fill('');
    await kutu.pressSequentially('Deneme Grubu');
    await p.evaluate(() => { try { const k = document.getElementById('yp-kart'); if (k) k.remove(); } catch (e) {} try { ypCiz(); } catch (e) {} try { if (typeof yoneticiOzetCiz === 'function') yoneticiOzetCiz(); } catch (e) {} });
    await p.waitForTimeout(400);
    esit(await kutu.inputValue(), 'Deneme Grubu', 'yazarken arka plan yenilemesi kutuyu silmemeli');
    await kutu.press('Enter'); await p.waitForTimeout(400);
    const solAd = await p.textContent('#yp-kok .yp-gl[data-g="' + gid + '"] b');
    esit(solAd, 'Deneme Grubu', 'Enter sonrası soldaki listede yeni ad');
    // 3) soldaki ✎ ile ad değişir
    await p.evaluate((g) => { const o = window.prompt; window.prompt = () => 'Deneme 2'; try { document.querySelector('#yp-kok .yp-gl[data-g="' + g + '"] .kalem').click(); } finally { window.prompt = o; } }, gid);
    await p.waitForTimeout(300);
    esit(await p.inputValue('#yp-g-' + gid + ' .yp-pg-bas input.ad'), 'Deneme 2', '✎ ile ad değişmeli');
    // 4) ayar (mesafe) değişikliği ve yeniden çizim sonrası kalır
    await p.locator('#yp-g-' + gid + ' .yp-pg-ayar select').first().selectOption('25m');
    await p.evaluate(() => { try { ypProgramCiz(); } catch (e) {} });
    dogrula(/25m/.test(await p.textContent('#yp-g-' + gid + ' .yp-ozet')), 'mesafe 25m kalmalı');
    // 5) sunucuya yazıldı
    await p.waitForTimeout(2500);
    const uzak = JSON.parse((await api('/api/meta/yarisma_programlari')).d.value || '{}');
    const sg = Object.values(uzak).flatMap((x) => (x && x.gruplar) || []).find((g) => g.id === gid);
    dogrula(sg && sg.ad === 'Deneme 2' && sg.mesafe === '25m', 'sunucuda yeni ad + mesafe: ' + JSON.stringify(sg && { ad: sg.ad, mesafe: sg.mesafe }));
    // geri al: eski ad + mesafe
    await p.evaluate(([g, a, m]) => { ypG(g, 'ad', a); ypG(g, 'mesafe', m); ypKapat(); }, [gid, eskiAd, eskiMesafe]);
    await p.waitForFunction(async ([g, a]) => { const r = await (await fetch('/api/meta/yarisma_programlari')).json(); return Object.values(JSON.parse(r.value || '{}')).some((x) => x && x.gruplar && x.gruplar.some((y) => y.id === g && y.ad === a)); }, [gid, eskiAd], { timeout: 15000, polling: 500 });
    log('grup adı yazarken korunuyor, Enter/✎ ile değişiyor, sunucuya yazılıyor');
    dogrula(!hatalar.length, 'sayfa hatası: ' + hatalar.join(' | '));
  } finally { await p.context().close(); }
}
