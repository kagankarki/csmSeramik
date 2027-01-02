/* Ürün sayfalarının ortak ayarları: hem sayfa üreticisi (node) hem görsel üreticisi (tarayıcı) okur. */
window.SITE = 'https://csmseramik.vercel.app'; // asıl alan adına geçerken yalnız burayı değiştirip sayfalar.mjs çalıştırın
// Ürünün tanıtım görselindeki mekân: [sahne, stüdyodaki oda, yer]
window.MEKAN = (p, i) => {
  const d = { mutfak: ['mutfak', 'mutfak', 'tezgah'], banyo: ['banyo', 'banyo', 'duvar'], bar: ['bar', 'bar', 'bar'], arka: ['bar-arka', 'bar', 'arka'], salon: ['salon', 'salon', 'duvar'] }, z = o => [o + '-zemin', o, 'zemin'];
  const l = { 'Sırlı': [d.mutfak, d.banyo, d.bar, d.arka], Metro: [d.mutfak, d.bar], Desenli: p.w > 40 ? [d.banyo] : [z('balkon'), z('mutfak'), z('bar')], 'Taş ve beton': [z('salon'), z('teras'), z('bar'), z('balkon')], Mermer: [z('salon'), z('banyo'), d.salon], 'Ahşap': p.w <= 20 ? [z('balkon'), z('teras'), z('salon')] : [d.salon], Terrazzo: [z('bar'), z('mutfak')], 'Düz': [d.bar, z('mutfak')], 'Bar çubuğu': [d.bar] }[p.gor];
  return l[i % l.length];
};
