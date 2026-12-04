/* PureScan Cosmetics tanıtım sayfası metinleri (tr / en).
   Uygulamadan doğrulandı (2026-12-04): PRO = sınırsız tarama, kabin, reklamsız; haftalık çark; kampanya kodu girişle.
   Kural: kullanıcıya görünen metinde uzun tire (em/en dash) yok. */
(function () {
  const TR = {
    meta: {
      title: `PureScan Cosmetics: Cildine ne sürdüğünü bil`,
      desc: `Kozmetik ürünün içerik listesini tara. Her bileşeni, dikkat edilecekleri ve cilt uyumunu saniyeler içinde gör. Kabin, uyum kontrolü ve Guru ile rutinini tek yerden yönet.`,
    },
    nav: { tour: `Nasıl çalışır`, guru: `Guru`, wheel: `Haftalık çark`, faq: `Sorular`, download: `İndir` },
    hero: {
      title: `Arkadaki o küçük yazı <span class="hl">ne diyor?</span>`,
      desc: `Ambalajın arkasındaki içerik listesinin fotoğrafını çek. PureScan her bileşeni sade bir dille açıklar, dikkat edilecekleri işaretler ve cilt tipine uyup uymadığını söyler.`,
      note: `Google Play'de ücretsiz. iOS sürümü yakında.`,
      scroll: `Kaydır`,
    },
    roles: { hum: `nemlendirici`, act: `aktif`, fra: `koku verici`, pre: `koruyucu` },
    tour: {
      heading: `Bir etiketten net bir cevaba`,
      sub: `Aşağı kaydırdıkça Damla bir sonraki adıma zıplar.`,
      s1: { tag: `Aqua`, role: `çözücü`, title: `Üç yoldan biriyle tara`, text: `İçerik listesinin fotoğrafını çek, barkodu okut ya da listeyi metin olarak yapıştır. Analiz hemen başlar.`, a: `İçerik fotoğrafı`, b: `Barkod`, c: `Metin` },
      s2: { tag: `Parfum`, role: `koku verici`, title: `Tek puan, kısa bir özet`, text: `Ürün puanı, sade bir özet ve koku alerjenleri gibi dikkat edilecek noktalar tek ekranda. Cilt tipine göre uyum da yanında.`, a: `Ürün puanı`, b: `Dikkat edilecekler`, c: `Cilt uyumu` },
      s3: { tag: `Niacinamide`, role: `aktif`, title: `Her bileşenin rolü yazıyor`, text: `Listenin tamamına göz at, ada göre ara. Risk, alerjen ya da gebelik notuna göre süz. Her bileşenin yanında ne işe yaradığı yazar: nemlendirici, koruyucu, koku verici gibi.`, a: `Risk grupları`, b: `Ara ve süz`, c: `Bileşen rolleri` },
      s4: { tag: `Kabin`, role: `3 ürün`, title: `Kullandıkların kabinde`, text: `Kabin PRO ile açılır. Ürünlerini kaydet, puanlarını bir bakışta gör, birine dokununca tam analiz yeniden açılsın.`, a: `Kayıtlı ürünler`, b: `Bir bakışta puan`, c: `Hızlı erişim` },
      s5: { tag: `Retinol + AHA`, role: `birlikte dikkat`, title: `Birlikte kullanınca ne olur?`, text: `Kabinden ürünleri seç, uyum kontrolünü çalıştır. Çakışabilecek içerikleri, her üründeki aktifleri ve rutinin için kısa notları görürsün.`, a: `Çakışan içerikler`, b: `Aktif içerikler`, c: `Rutin notları` },
    },
    guru: {
      heading: `Kabinindeki bir ürünü Guru'ya sor`,
      text: `Bir ürün seç ve sor. Cevap o ürünün içerik listesine göre yazılır, istersen sesli dinlersin. Guru hata yapabilir ve tıbbi tavsiye vermez.`,
      q: `Bu kremde koku kaynaklı içerik var mı?`,
      a: `Evet, iki tane: Parfum ve Linalool. Linalool, AB'de etikette ayrıca yazılması gereken koku alerjenlerinden biri. Hassas ciltte önce küçük bir bölgede denemek iyi olur.`,
    },
    wheel: {
      heading: `Her hafta bir çevirme hakkı`,
      text: `Haftalık çarkı çevir, hediyeni al. Bazen ek tarama hakkı çıkar, bazen bir aylık PRO, bazen de arkadaşına hediye. Bazen de haftaya.`,
      p1: `Ek tarama hakkı`, p2: `Birkaç gün ek tarama`, p3: `1 ay PRO`, p4: `Arkadaşa hediye`, p5: `Sürpriz`,
      small: `Çevirme hakkın her hafta yenilenir. Ödüller yalnız uygulamada geçerlidir.`,
      seg: [`+3`, `1 AY PRO`, `HEDİYE`, `+5`, `ARKADAŞA`, `HAFTAYA`],
    },
    faq: {
      heading: `Sık sorulanlar`,
      items: [
        { q: `Bir ürünü nasıl tarıyorum?`, a: `Ana ekranda üç yol var: içerik listesinin fotoğrafını çekmek, barkodu okutmak ya da listeyi metin olarak yapıştırmak. Taramadan sonra puan, dikkat edilecekler ve her bileşen tek ekranda görünür.` },
        { q: `Ücretsiz mi? PRO ne ekliyor?`, a: `Ücretsiz tarayıp analiz edebilirsin. PureScan PRO sınırsız tarama, kabin ve reklamsız kullanım açar.` },
        { q: `Cilt uyumu nedir?`, a: `Cilt uyumu, ürünün içeriklerini uygulamada belirlediğin cilt tipiyle karşılaştırır. İstersen selfie ile inceltebilirsin. Sonuç bir rehberdir, teşhis değildir.` },
        { q: `Kampanya kodunu nereye yazacağım?`, a: `Ayarlar'daki "Kampanya kodum var" bölümüne. Kodlar hesabına tanımlandığı için giriş yapman gerekir.` },
        { q: `Bu tıbbi tavsiye mi?`, a: `Hayır. PureScan tıbbi bir cihaz değildir ve tıbbi tavsiye vermez. Etiketteki bilgiyi okunur hale getirir, seçim senindir. Cilt sorunları için bir uzmana danış.` },
        { q: `Verilerimi nasıl silerim?`, a: `Uygulamada Ayarlar bölümünden verilerini ve hesabını yönetebilir ya da silebilirsin. Başka bir konu için <a href="mailto:info@septimuslab.com">info@septimuslab.com</a> adresine yaz.` },
      ],
    },
    cta: {
      heading: `Bir sonraki etiketi bu akşam oku.`,
      text: `Google Play'de ücretsiz. iOS sürümü yolda.`,
    },
    mascot: {
      label: `PureScan Cosmetics'i indir`,
      bubbles: [`Bana dokun, mağazaya götüreyim.`, `Etiketi birlikte okuyalım.`, `İndirmesi ücretsiz.`],
    },
    soon: `Çok yakında`,
    footer: {
      tagline: `Cildine ne sürdüğünü bil.`,
      product: `Ürün`, legal: `Yasal`, company: `Şirket`,
      privacy: `Gizlilik Politikası`, terms: `Kullanım Koşulları`, contact: `İletişim`,
      rights: `Tüm hakları saklıdır.`,
      disclaimer: `PureScan Cosmetics tıbbi tavsiye vermez. Yapay zeka destekli analizler yalnızca bilgilendirme amaçlıdır.`,
    },
  };

  const EN = {
    meta: {
      title: `PureScan Cosmetics: Know what you put on your skin`,
      desc: `Scan a cosmetic ingredient list and see every ingredient, what needs attention and how it suits your skin, in seconds. Keep your routine in one place with the cabinet, compatibility check and Guru.`,
    },
    nav: { tour: `How it works`, guru: `Guru`, wheel: `Weekly wheel`, faq: `FAQ`, download: `Download` },
    hero: {
      title: `What does that <span class="hl">tiny print</span> say?`,
      desc: `Take a photo of the ingredient list on the back of the pack. PureScan explains each ingredient in plain words, flags what needs attention and tells you whether it suits your skin type.`,
      note: `Free on Google Play. iOS version coming soon.`,
      scroll: `Scroll`,
    },
    roles: { hum: `humectant`, act: `active`, fra: `fragrance`, pre: `preservative` },
    tour: {
      heading: `From a label to a clear answer`,
      sub: `Scroll down and Damla hops to the next step.`,
      s1: { tag: `Aqua`, role: `solvent`, title: `Scan it one of three ways`, text: `Photograph the ingredient list, scan the barcode or paste the list as text. The analysis starts right away.`, a: `Ingredient photo`, b: `Barcode`, c: `Text` },
      s2: { tag: `Parfum`, role: `fragrance`, title: `One score, a short summary`, text: `A product score, a plain summary and points to watch, like fragrance allergens, on one screen. The match with your skin type sits right next to it.`, a: `Product score`, b: `Points to watch`, c: `Skin match` },
      s3: { tag: `Niacinamide`, role: `active`, title: `Every ingredient shows its job`, text: `Browse the full list and search by name. Filter by risk, allergen or pregnancy note. Each ingredient shows what it does: humectant, preservative, fragrance and so on.`, a: `Risk groups`, b: `Search and filter`, c: `Ingredient roles` },
      s4: { tag: `Cabinet`, role: `3 products`, title: `What you use, in your cabinet`, text: `The cabinet comes with PRO. Save your products, see their scores at a glance and tap one to open the full analysis again.`, a: `Saved products`, b: `Scores at a glance`, c: `Quick access` },
      s5: { tag: `Retinol + AHA`, role: `use with care`, title: `What happens when you use them together?`, text: `Pick products from your cabinet and run a compatibility check. You'll see ingredients that may clash, the actives in each product and short notes for your routine.`, a: `Clashing ingredients`, b: `Actives`, c: `Routine notes` },
    },
    guru: {
      heading: `Ask Guru about a product in your cabinet`,
      text: `Pick a product and ask. The answer is written for that product's ingredient list, and you can listen to it out loud. Guru can make mistakes and doesn't give medical advice.`,
      q: `Does this cream have fragrance ingredients?`,
      a: `Yes, two: Parfum and Linalool. Linalool is one of the fragrance allergens the EU requires to be listed on the label. On sensitive skin, try it on a small area first.`,
    },
    wheel: {
      heading: `One free spin every week`,
      text: `Spin the weekly wheel and take your gift. Sometimes it's extra scans, sometimes a month of PRO, sometimes a gift for a friend. And sometimes it's see you next week.`,
      p1: `Extra scans`, p2: `A few days of extra scans`, p3: `1 month of PRO`, p4: `A gift for a friend`, p5: `Surprise`,
      small: `Your spin comes back every week. Prizes only work inside the app.`,
      seg: [`+3`, `1 MO PRO`, `GIFT`, `+5`, `FRIEND`, `NEXT WEEK`],
    },
    faq: {
      heading: `Questions people ask`,
      items: [
        { q: `How do I scan a product?`, a: `There are three ways on the home screen: photograph the ingredient list, scan the barcode or paste the list as text. After the scan, the score, points to watch and every ingredient appear on one screen.` },
        { q: `Is it free? What does PRO add?`, a: `You can scan and analyze for free. PureScan PRO adds unlimited scans, the cabinet and an ad-free experience.` },
        { q: `What is skin match?`, a: `Skin match compares a product's ingredients with the skin type you set in the app. You can refine it with a selfie if you like. The result is a guide, not a diagnosis.` },
        { q: `Where do I enter an offer code?`, a: `In Settings, under "I have a campaign code". Codes are added to your account, so you need to sign in.` },
        { q: `Is this medical advice?`, a: `No. PureScan is not a medical device and doesn't give medical advice. It makes the label readable, and the choice is yours. Talk to a professional about skin problems.` },
        { q: `How do I delete my data?`, a: `In the app, go to Settings to manage or delete your data and your account. For anything else, write to <a href="mailto:info@septimuslab.com">info@septimuslab.com</a>.` },
      ],
    },
    cta: {
      heading: `Read your next label tonight.`,
      text: `Free on Google Play. The iOS version is on its way.`,
    },
    mascot: {
      label: `Download PureScan Cosmetics`,
      bubbles: [`Tap me, I'll take you to the store.`, `Let's read the label together.`, `It's free to download.`],
    },
    soon: `Coming soon`,
    footer: {
      tagline: `Know what you put on your skin.`,
      product: `Product`, legal: `Legal`, company: `Company`,
      privacy: `Privacy Policy`, terms: `Terms of Use`, contact: `Contact`,
      rights: `All rights reserved.`,
      disclaimer: `PureScan Cosmetics does not provide medical advice. AI-powered analyses are for information only.`,
    },
  };

  window.I18N = { tr: TR, en: EN };
})();
