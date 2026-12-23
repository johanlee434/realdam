document.getElementById('year').textContent = new Date().getFullYear();

// Default Sample BD Tech Price Data (Reference Estimates)
const defaultProducts = [
  { name: 'Redmi Buds 6 Play', category: 'Audio', realPrice: 1450, fakePrice: 2490, note: 'Commonly listed with fake 40%+ cut price.' },
  { name: 'QCY HT05 ANC Earbuds', category: 'Audio', realPrice: 3600, fakePrice: 5200, note: 'Real price hovers around ৳3,500–৳3,800.' },
  { name: 'AULA F75 Mechanical Keyboard', category: 'Keyboard', realPrice: 6800, fakePrice: 8900, note: 'Flash sales rarely drop below ৳6,400.' },
  { name: 'Redragon K552 Kumara', category: 'Keyboard', realPrice: 3100, fakePrice: 4200, note: 'Avoid shops claiming ৳4,000+ regular.' },
  { name: 'Anker 20W PD Charger', category: 'Accessory', realPrice: 1350, fakePrice: 2200, note: 'Watch out for clone adapters priced too low.' },
  { name: 'Baseus 100W GaN Charger', category: 'Accessory', realPrice: 3400, fakePrice: 4990, note: 'Check warranty sticker before buying.' },
  { name: 'Redmi Note 13 (8/256GB)', category: 'Phone', realPrice: 21500, fakePrice: 24999, note: 'Unofficial & official prices differ sharply.' },
  { name: 'Samsung Galaxy A15 (6/128GB)', category: 'Phone', realPrice: 18500, fakePrice: 21990, note: 'Compare Bashundhara City / Jamuna rates.' }
];

// Load from localStorage + defaults
function loadProducts() {
  const saved = JSON.parse(localStorage.getItem('realdam_custom_products') || '[]');
  return [...saved, ...defaultProducts];
}

// 1. Fake Discount Detector Logic
const checkerForm = document.getElementById('checkerForm');
const checkerResult = document.getElementById('checkerResult');

checkerForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const regular = Number(document.getElementById('shopRegular').value);
  const offer = Number(document.getElementById('shopOffer').value);
  const real = Number(document.getElementById('realMarket').value);

  if (regular <= 0 || offer <= 0) return;

  const claimedDiscount = Math.round(((regular - offer) / regular) * 100);
  let badgeClass = 'v-warn';
  let verdict = 'CHECK MARKET FIRST';
  let details = `Shop claim korche <strong>${claimedDiscount}% discount</strong> (৳${(regular - offer).toLocaleString()} off).`;

  if (real > 0) {
    const diff = offer - real;
    const realPct = Math.round(((real - offer) / real) * 100);

    if (offer < real * 0.95) {
      badgeClass = 'v-good';
      verdict = 'REAL DEAL';
      details += `<br>Asol market price (৳${real.toLocaleString()}) er cheye <strong>৳${Math.abs(diff).toLocaleString()} kom</strong> (~${realPct}% real savings)!`;
    } else if (offer <= real * 1.05) {
      badgeClass = 'v-warn';
      verdict = 'NORMAL PRICE (FAKE HYPE)';
      details += `<br>Discount dekhte boro lagleo asole etai <strong>normal market price</strong> (৳${real.toLocaleString()}).`;
    } else {
      badgeClass = 'v-bad';
      verdict = 'OVERPRICED / FAKE OFFER';
      details += `<br>Sabbhan! Offer price asol market price (৳${real.toLocaleString()}) er cheye <strong>৳${diff.toLocaleString()} beshi</strong>!`;
    }
  } else {
    if (claimedDiscount >= 50) {
      badgeClass = 'v-bad';
      verdict = 'SUSPICIOUS HIGH DISCOUNT';
      details += `<br>50%+ discount tech product-e rare. Real market price boshiye abr verify koro.`;
    } else if (claimedDiscount <= 0) {
      badgeClass = 'v-bad';
      verdict = 'NO DISCOUNT';
      details += `<br>Offer price regular price er soman ba beshi.`;
    }
  }

  checkerResult.classList.remove('hidden');
  checkerResult.innerHTML = `
    <div class="verdict-badge ${badgeClass}">${verdict}</div>
    <p>${details}</p>
  `;
});

// 2. Render Product Grid
const productGrid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');

function renderProducts() {
  const q = searchInput.value.trim().toLowerCase();
  const cat = categoryFilter.value;
  const all = loadProducts();

  const filtered = all.filter(p => {
    const matchCat = cat === 'all' || p.category === cat;
    const matchQ = !q || p.name.toLowerCase().includes(q) || (p.note || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (!filtered.length) {
    productGrid.innerHTML = `<div class="p-card"><p class="muted">Kono product pawa jayni.</p></div>`;
    return;
  }

  productGrid.innerHTML = filtered.map(p => {
    const inflationPct = Math.round(((p.fakePrice - p.realPrice) / p.realPrice) * 100);
    const fill = Math.min(100, Math.max(15, inflationPct));
    return `
      <article class="p-card">
        <div class="p-top">
          <span class="cat-tag">${p.category}</span>
          <span class="tiny" style="color: var(--danger);">+${inflationPct}% inflated</span>
        </div>
        <h3>${p.name}</h3>
        <div class="price-row">
          <span>Real: <span class="price-real">৳${p.realPrice.toLocaleString()}</span></span>
          <span>Fake: <span class="price-fake">৳${p.fakePrice.toLocaleString()}</span></span>
        </div>
        <div class="bar-wrap"><div class="bar-fill" style="width:${fill}%"></div></div>
        <p class="tiny">${p.note || 'User-submitted local entry.'}</p>
      </article>
    `;
  }).join('');
}

searchInput.addEventListener('input', renderProducts);
categoryFilter.addEventListener('change', renderProducts);
renderProducts();

// 3. Submit Custom Price (localStorage)
document.getElementById('submitForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const entry = {
    name: document.getElementById('pName').value.trim(),
    category: document.getElementById('pCat').value,
    realPrice: Number(document.getElementById('pReal').value),
    fakePrice: Number(document.getElementById('pFake').value),
    note: 'Added by you (saved locally on this device).'
  };

  if (!entry.name || entry.realPrice <= 0 || entry.fakePrice <= 0) return;

  const saved = JSON.parse(localStorage.getItem('realdam_custom_products') || '[]');
  saved.unshift(entry);
  localStorage.setItem('realdam_custom_products', JSON.stringify(saved));

  e.target.reset();
  renderProducts();
  document.getElementById('database').scrollIntoView({ behavior: 'smooth' });
});
