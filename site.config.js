// Axiom Software Web Store & CheatGlobal Kural Uygunluk Yapilandirmasi
// Fiyatlari, iletisim adreslerini, odeme hesaplarini ve harici video linkini buradan kolayca guncelleyebilirsiniz.

window.AXIOM_SITE_CONFIG = {
  brandName: "Axiom Software",
  productTagline: "Windows x64 Harici ESP, Aimbot, Triggerbot & Oyun Ozel Modulleri",
  version: "v1.2.0 (BETA)",
  betaNotice: "Yazilim su anda BETA asamasindadir. Bazi ozelliklerde ve guncel oyun yamalarinda bilinen sorunlar/kararsizliklar yasanabilir; duzeltmeler otomatik guncelleyici ile yayinlanmaktadir.",
  websiteUrl: "https://srt1s.github.io/AxiomSoftware/",
  loaderDownloadUrl: "https://github.com/srt1s/AxiomSoftware/releases/latest/download/AxiomSoftware_Client.exe",
  releaseRepoUrl: "https://github.com/srt1s/AxiomSoftware/releases/latest",

  // Kural 11/Z & 13/Z: Onay yontemi durumu ("loader_key" | "cg_auth")
  // Kural 13/Z uyarinca key + loader iletimi aktif oldugundan varsayilan olarak "loader_key" secilidir.
  verificationMode: "loader_key",
  sellerForumRank: "Bronz Uye+ Uyumlu",
  adminReviewStatus: "Yetkili Incelemesine & Test Key Teslimine Hazir",

  // Kural 5/Z: Kendi videonuzu eklemek icin ikisinden birini doldurun:
  // 1) Yerel dosya: Videonuzu website/assets/ klasorune koyup localVideoUrl: "assets/videom.mp4" yazin
  // 2) Harici embed: YouTube / Streamable embed linkini externalVideoEmbedUrl alanina yazin
  localVideoUrl: "assets/tanitim.mp4",
  externalVideoEmbedUrl: "",

  // Iletisim ve siparis kanallari
  contact: {
    discord: "srt1s",
    forumPm: "https://cheatglobal.com",
  },

  plans: [
    {
      id: "1d",
      duration: "Günlük",
      badge: "1 Gün",
      priceUsd: "$1.5",
      priceTry: "80 TL",
      popular: false,
      hwidLimit: "1 PC (HWID)",
      perks: ["Tüm özellikler", "Streamproof & Otomatik güncelleme"],
    },
    {
      id: "7d",
      duration: "Haftalık",
      badge: "7 Gün",
      priceUsd: "$4.5",
      priceTry: "220 TL",
      popular: false,
      hwidLimit: "1 PC (HWID)",
      perks: ["Tüm özellikler", "Streamproof & Otomatik güncelleme"],
    },
    {
      id: "30d",
      duration: "Aylık",
      badge: "En Popüler",
      priceUsd: "$7",
      priceTry: "350 TL",
      popular: true,
      hwidLimit: "1 PC (HWID)",
      perks: ["Tüm özellikler", "Öncelikli destek", "+ 1 Haftalık Hediye Dahil"],
    },
    {
      id: "lifetime",
      duration: "Sınırsız",
      badge: "Beta Özel",
      priceUsd: "$9.5",
      priceTry: "490 TL",
      popular: false,
      hwidLimit: "1 PC (HWID)",
      perks: ["Tüm özellikler", "Gelecek güncellemeler", "Ömür Boyu Support"],
    },
  ],

  paymentMethods: [
    {
      name: "IBAN (Havale / EFT)",
      tag: "FAST 7/24",
      detail: "Ödeme bilgileri açık paylaşılmaz; satın almak için Discord üzerinden ulaşın.",
      copyLabel: "Discord: srt1s",
      copyValue: "srt1s",
    },
    {
      name: "Papara",
      tag: "Anlık",
      detail: "Ödeme bilgileri açık paylaşılmaz; satın almak için Discord üzerinden ulaşın.",
      copyLabel: "Discord: srt1s",
      copyValue: "srt1s",
    },
    {
      name: "Kripto (ETH)",
      tag: "ERC-20",
      detail: "Cüzdan adresi ve ödeme detayı için Discord üzerinden ulaşın.",
      copyLabel: "Discord: srt1s",
      copyValue: "srt1s",
    },
  ],
};
