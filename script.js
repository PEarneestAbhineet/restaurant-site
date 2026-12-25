'use strict';
/* ===== CONFIGURATION: everything under "restaurant" is FICTIONAL DEMO DATA ===== */
const CONFIG = {
  restaurant: {
    name: 'AURELLE', announcement: 'Discover our seasonal tasting experience.',
    locale: 'en-US', currency: 'USD', timeZone: 'America/New_York',
    phone: '+1 202 555 0147', email: 'hello@example.com',
    address: 'Demo address. Replace before launch.', mapQuery: '', // real address enables map
    hours: [['Tuesday to Thursday','17:30','22:00'], ['Friday and Saturday','17:30','23:00']],
    closedNote: 'Closed Sunday and Monday', closedDays: [0, 1],
    social: { Instagram: '', Facebook: '' },
    countryCodes: ['+1','+44','+33','+49','+39','+34','+61','+91','+971'],
    times: ['17:30','18:00','18:30','19:00','19:30','20:00','20:30','21:00'],
    guests: { min: 1, max: 10 },
    charges: [], // e.g. [{label:'Service charge', rate:0.1}]
    orderTypes: ['Collection', 'Dine-in pre-order']
  },
  integrations: { // leave blank until real. Never put secret keys here.
    reservationEndpoint: '', reservationUrl: '', reservationEmail: '', reservationPhone: '',
    orderEndpoint: '', whatsapp: '', orderUrl: '', orderEmail: ''
  }
};
const img = (id, w = 800) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&fit=crop`;
// [category, name, description, price, photo id, dietary]
const MENU = [
 ['Starters','Truffle Mushroom Velouté','Forest mushrooms, truffle cream, chive.',16,'1547592166-23ac45744acd','Vegetarian'],
 ['Starters','Burrata Garden Salad','Burrata, garden leaves, tomato, basil oil.',18,'1546069901-ba9599a7e63c','Vegetarian'],
 ['Starters','Seared Scallops','Cauliflower purée, brown butter, lemon.',24,'1532550907401-a500c9a57435','Contains shellfish, dairy'],
 ['Main Course','Herb-Crusted Tenderloin','Potato fondant, seasonal greens, red wine jus.',48,'1600891964092-4316c288032e',''],
 ['Main Course','Wild Mushroom Risotto','Carnaroli rice, wild mushrooms, aged cheese.',32,'1476124369491-e7addf5db371','Vegetarian'],
 ['Main Course','Pan-Seared Salmon','Crisp skin, fennel, citrus beurre blanc.',38,'1467003909585-2f8a72700288','Contains fish'],
 ['Main Course','Truffle Tagliatelle','Fresh egg pasta, truffle butter, parmesan.',34,'1473093295043-cdd812d0e601','Vegetarian'],
 ['Main Course','Roasted Vegetable Wellington','Root vegetables, spinach, golden pastry.',30,'1512621776951-a57141f2eefd','Vegetarian'],
 ['Desserts','Dark Chocolate Fondant','Molten centre, vanilla ice cream.',15,'1624353365286-3f8d62daad51','Vegetarian'],
 ['Desserts','Vanilla Crème Brûlée','Vanilla custard, caramel crust.',13,'1470124182917-cc6e71b22ecc','Contains dairy, egg'],
 ['Desserts','Raspberry Panna Cotta','Set cream, raspberry compote.',13,'1488477181946-6428a0291777',''],
 ['Beverages','Signature Citrus Spritz','Alcohol-free citrus, rosemary, soda.',11,'1513558161293-cdaf765ed2fd','Vegan'],
 ['Beverages','Artisan Espresso','Small-batch roast.',5,'1510591509098-f4fdc6d0ff04','Vegan']
].map(([cat,name,desc,price,photo,diet], id) => ({id,cat,name,desc,price,photo,diet}));
const FEATURED = 3;
const GALLERY = [['1504674900247-0877df9cc836','Selection of plated dishes'],['1517248135467-4c7edcad34c4','Restaurant interior'],['1414235077428-338989a2e8c0','Dining arrangement'],['1577219491135-ce391730fb2c','Chef in the kitchen'],['1556910103-1c02745aae4d','Food preparation'],['1559339352-11d035aa65de','Evening dining room']];
const REVIEWS = [['A calm, beautifully paced evening.','Sample guest A'],['The risotto alone is worth returning for.','Sample guest B'],['Thoughtful service from start to finish.','Sample guest C']];
/* ===== END CONFIGURATION ===== */

const R = CONFIG.restaurant, I = CONFIG.integrations;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const money = n => new Intl.NumberFormat(R.locale, {style:'currency', currency:R.currency}).format(n);
const clock = t => new Intl.DateTimeFormat(R.locale, {hour:'numeric', minute:'2-digit', timeZone:'UTC'}).format(new Date(`2000-01-01T${t}Z`));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.addEventListener('error', e => e.target.tagName === 'IMG' && e.target.classList.add('broken'), true);
$$('img[data-img]').forEach(el => { el.loading = 'lazy'; el.width = 800; el.height = 1000; el.src = img(el.dataset.img); });
const picture = (d, w) => `<img src="${img(d.photo, w)}" alt="${d.name}" width="800" height="600" loading="lazy">`;
const addBtn = d => `<button data-add="${d.id}" aria-label="Add ${d.name} to order">Add to order</button>`;

// Menu
const cats = [...new Set(MENU.map(d => d.cat))];
function showMenu(cat) {
  $$('#filters button').forEach(b => b.setAttribute('aria-pressed', b.textContent === cat));
  const list = MENU.filter(d => d.cat === cat);
  $('#dishes').innerHTML = list.map(d => `<article class="dish"><div>${picture(d)}</div><h3>${d.name}</h3><p>${d.desc}</p>${d.diet ? `<p><small>${d.diet}</small></p>` : ''}<p class="price">${money(d.price)}</p>${addBtn(d)}</article>`).join('') || '<p>No dishes here yet. Choose another category.</p>';
  if (window.gsap && !calm) gsap.from('.dish', {opacity:0, y:12, stagger:.05, duration:.4});
  window.ScrollTrigger?.refresh();
}
cats.forEach(c => { const b = document.createElement('button'); b.textContent = c; b.onclick = () => showMenu(c); $('#filters').append(b); });
showMenu(cats[0]);
const f = MENU[FEATURED];
$('#chef').innerHTML = `${picture(f,1400)}<div><h2>Chef’s selection</h2><h3>${f.name}</h3><p>${f.desc} Rested slowly and carved to order.</p><p class="price">${money(f.price)}</p>${addBtn(f)}</div>`;

// Cart (memory only; nothing personal is stored)
const cart = new Map();
function totals() {
  const sub = [...cart].reduce((s,[id,q]) => s + MENU[id].price * q, 0);
  const extra = R.charges.map(c => [c.label, sub * c.rate]);
  return [['Subtotal', sub], ...extra, ['Estimated total', extra.reduce((s,x) => s + x[1], sub)]];
}
function renderCart() {
  $('#count').textContent = [...cart.values()].reduce((a,b) => a+b, 0);
  $('#lines').innerHTML = [...cart].map(([id,q]) => { const d = MENU[id]; return `<li>${picture(d,160)}<div>${d.name}<br><small>${money(d.price)} each</small><br><button data-q="${id}:-1" aria-label="One less ${d.name}">−</button> ${q} <button data-q="${id}:1" aria-label="One more ${d.name}">+</button> <button data-q="${id}:0">Remove</button></div></li>`; }).join('') || '<li>Your cart is empty.</li>';
  $('#totals').innerHTML = totals().map(([l,v]) => `<p>${l}: ${money(v)}</p>`).join('');
  $('#orderForm').hidden = $('#clear').hidden = !cart.size;
}
document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]'), q = e.target.closest('[data-q]');
  if (add) { const id = +add.dataset.add; cart.set(id, Math.min((cart.get(id)||0) + 1, 20)); renderCart(); add.textContent = 'Added'; setTimeout(() => add.textContent = 'Add to order', 900); }
  if (q) { const [id,step] = q.dataset.q.split(':').map(Number); const n = step ? Math.min(cart.get(id) + step, 20) : 0; n > 0 ? cart.set(id,n) : cart.delete(id); renderCart(); $(`[data-q="${q.dataset.q}"]`)?.focus(); }
  if (e.target.matches('.close')) e.target.closest('dialog').close();
});
$('#cartBtn').onclick = () => $('#cart').showModal();
$('#clear').onclick = () => { cart.clear(); renderCart(); };
renderCart();

// Forms: endpoint, then WhatsApp / URL / email / phone, else demo notice
async function send(form, routes, text, data) {
  const status = form.querySelector('.status'), btn = form.querySelector('.btn');
  if (btn.disabled) return;
  btn.disabled = true; status.textContent = 'Sending…';
  try {
    if (routes.endpoint) {
      const res = await fetch(routes.endpoint, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)});
      if (!res.ok) throw new Error(res.status);
      status.textContent = 'Request received. It is not confirmed until the restaurant contacts you.'; form.reset();
    } else if (routes.whatsapp || routes.url || routes.email) {
      const href = routes.whatsapp ? `https://wa.me/${routes.whatsapp}?text=${encodeURIComponent(text)}` : routes.url || `mailto:${routes.email}?subject=Enquiry&body=${encodeURIComponent(text)}`;
      status.innerHTML = '<a class="btn" target="_blank" rel="noopener">Continue to send</a>';
      status.firstChild.href = href;
    } else status.textContent = routes.phone ? `Please call ${routes.phone} to make your request.` : 'Demo only: nothing was sent. No booking or order has been made.';
  } catch { status.textContent = 'Your request was not sent. Please try again or call the restaurant.'; }
  btn.disabled = false;
}
const res = $('#resForm'), fields = res.elements;
const today = () => new Intl.DateTimeFormat('en-CA', {timeZone:R.timeZone, year:'numeric', month:'2-digit', day:'2-digit'}).format(new Date());
R.countryCodes.forEach(c => fields.code.add(new Option(c)));
fields.time.add(new Option('Choose a time', ''));
R.times.forEach(t => fields.time.add(new Option(clock(t), t)));
Object.assign(fields.guests, R.guests); fields.date.min = today();
function checkDate() {
  const v = fields.date.value;
  const now = new Intl.DateTimeFormat('en-GB', {timeZone:R.timeZone, hour:'2-digit', minute:'2-digit', hourCycle:'h23'}).format(new Date());
  fields.date.setCustomValidity(v && v < today() ? 'Choose today or a later date.' : v && R.closedDays.includes(new Date(v).getUTCDay()) ? R.closedNote : '');
  fields.time.setCustomValidity(v === today() && fields.time.value && fields.time.value <= now ? 'That time has passed. Choose a later one.' : '');
}
fields.date.onchange = fields.time.onchange = checkDate;
res.onsubmit = e => {
  e.preventDefault(); checkDate(); if (!res.reportValidity()) return;
  const d = Object.fromEntries(new FormData(res));
  send(res, {endpoint:I.reservationEndpoint, url:I.reservationUrl, email:I.reservationEmail, phone:I.reservationPhone}, `Table request (${R.timeZone})\n` + Object.entries(d).map(x => x.join(': ')).join('\n'), d);
};
const order = $('#orderForm');
R.orderTypes.forEach(t => order.elements.type.add(new Option(t)));
order.onsubmit = e => {
  e.preventDefault();
  const d = {...Object.fromEntries(new FormData(order)), items:[...cart].map(([id,q]) => ({id, name:MENU[id].name, quantity:q}))};
  const text = `Order enquiry\n${d.items.map(x => `${x.quantity} x ${x.name}`).join('\n')}\nEstimated total: ${money(totals().at(-1)[1])}\n${d.name}, ${d.email}, ${d.phone}\n${d.type}\n${d.notes}`;
  send(order, {endpoint:I.orderEndpoint, whatsapp:I.whatsapp, url:I.orderUrl, email:I.orderEmail}, text, d);
};

// Gallery
let shot = 0;
const show = n => { shot = (n + GALLERY.length) % GALLERY.length; const el = $('#box img'); el.classList.remove('broken'); el.src = img(GALLERY[shot][0], 1400); el.alt = GALLERY[shot][1]; };
GALLERY.forEach(([id,alt], n) => { const b = document.createElement('button'); b.innerHTML = `<img src="${img(id,600)}" alt="${alt}" width="600" height="600" loading="lazy">`; b.onclick = () => { show(n); $('#box').showModal(); }; $('#shots').append(b); });
$$('[data-go]').forEach(b => b.onclick = () => show(shot + +b.dataset.go));
$('#box').onkeydown = e => { if (e.key === 'ArrowRight') show(shot+1); if (e.key === 'ArrowLeft') show(shot-1); };

// Reviews, contact, chrome
let rev = 0;
const review = step => { rev = (rev + step + REVIEWS.length) % REVIEWS.length; $('blockquote').textContent = `“${REVIEWS[rev][0]}” (${REVIEWS[rev][1]})`; };
$$('[data-step]').forEach(b => b.onclick = () => review(+b.dataset.step)); review(0);
const hours = R.hours.map(([d,a,b]) => `<p>${d}: ${clock(a)} to ${clock(b)}</p>`).join('') + `<p>${R.closedNote}</p>`;
const contact = `<p>${R.address}</p><p><a href="tel:${R.phone.replace(/\s/g,'')}">${R.phone}</a><br><a href="mailto:${R.email}">${R.email}</a></p>${hours}<p>${Object.entries(R.social).map(([n,u]) => u ? `<a href="${u}">${n}</a>` : `${n} (not linked)`).join(', ')}</p>`;
$('#info').innerHTML = $('#foot').innerHTML = contact;
const q = encodeURIComponent(R.mapQuery);
$('#map').innerHTML = q ? `<iframe title="Restaurant location" loading="lazy" src="https://www.google.com/maps?q=${q}&output=embed"></iframe><a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${q}">Get directions</a>` : '<p>Map and directions appear once a real address is configured.</p><button disabled>Get directions</button>';
$('#year').textContent = new Date().getFullYear();
$('#announce span').textContent = R.announcement; $('#announce').hidden = !R.announcement;
$('#announce button').onclick = () => $('#announce').hidden = true;
const head = $('header'), burger = $('#burger');
const menu = open => { head.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.onclick = () => menu(!head.classList.contains('open'));
$('#nav').onclick = e => e.target.closest('a') && menu(false);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && head.classList.contains('open')) { menu(false); burger.focus(); } });
addEventListener('scroll', () => head.classList.toggle('solid', scrollY > 40), {passive:true});
const spy = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && $$('#nav a:not(.btn)').forEach(a => a.hash === '#' + e.target.id ? a.setAttribute('aria-current','true') : a.removeAttribute('aria-current'))), {rootMargin:'-40% 0px -55%'});
$$('main section').forEach(s => spy.observe(s));
window.lucide?.createIcons();

// Motion (content stays visible if GSAP fails to load)
if (window.gsap && window.ScrollTrigger && !calm) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero>img', {scale:1.12, duration:2.2, ease:'power2.out'});
  gsap.from('.hero>div>*', {y:30, opacity:0, stagger:.15, duration:1, delay:.2, ease:'power3.out'});
  $$('.split>img, .trio img, .feature>img').forEach(el => gsap.from(el, {clipPath:'inset(0 0 100% 0)', duration:1.2, ease:'power3.inOut', scrollTrigger:{trigger:el, start:'top 85%'}}));
  $$('main h2:not(dialog h2)').forEach(el => gsap.from(el, {y:24, opacity:0, duration:.8, scrollTrigger:{trigger:el, start:'top 88%'}}));
  if (innerWidth > 900) gsap.to('.hero>img', {yPercent:10, ease:'none', scrollTrigger:{trigger:'.hero', start:'top top', end:'bottom top', scrub:true}});
}
