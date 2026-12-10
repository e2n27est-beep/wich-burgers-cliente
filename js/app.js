/* Wich Burgers · sitio del cliente. Sin frameworks: cada pantalla se arma con HTML en texto. */
(function () {
  'use strict';
  WB.init();

  var $app = document.getElementById('app');
  var e = WB.esc, money = WB.money;
  var forceOpen = /[?&]abierto=1\b/.test(location.search);

  /* ---------- Íconos ---------- */
  var I = {
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    pin: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#FEC801" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    pin18: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FEC801" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;margin-top:2px"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    plusDark: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    plusWhite: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    plus16: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    check14: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    check38: '<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x38: '<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#FFB4A8" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    truck: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FEC801" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><rect x="2" y="7" width="12" height="9" rx="1"/><path d="M14 10h4l3 3v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg>',
    bag: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FEC801" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    wa: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z"/></svg>',
    clock: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FF8A7A" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="flex:none;margin-top:1px"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    food: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11h16M5 11a7 5 0 0 1 14 0M4 15h16M6 19h12"/></svg>'
  };

  /* ---------- Estado ---------- */
  var S = {
    menu: WB.menu(),
    settings: WB.settings(),
    cart: WB.read(WB.K.cart, null) || { mode: 'delivery', items: [] },
    search: false, q: '',
    menuY: 0,
    form: { name: '', phone: '', addr: '', addrNote: '', pay: 'transfer', note: '', privacy: false },
    errors: {}
  };
  function saveCart() { WB.write(WB.K.cart, S.cart); }
  function local() { return S.menu.local; }
  function isOpen() { return S.settings.open !== false && (forceOpen || WB.inSchedule(local())); }
  function product(id) { return WB.product(S.menu, id); }
  function promo(id) { return S.menu.promos.filter(function (p) { return p.id === id; })[0] || null; }

  /* ---------- Utilidades ---------- */
  var toastTimer;
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  function imgOrPh(src, alt, cls) {
    if (src) return '<img src="' + e(src) + '" alt="' + e(alt) + '"' + (cls ? ' class="' + cls + '"' : '') + ' loading="lazy">';
    return '<span class="ph' + (cls ? ' ' + cls : '') + '" role="img" aria-label="' + e(alt) + '">' + I.food + '</span>';
  }
  function sizePriceHTML(p, s, lower) {
    var sp = WB.sizePrice(p, s.id);
    var label = p.sizes.length > 1 ? (lower ? s.label.toLowerCase() : s.label) + ' ' : '';
    return { label: label, price: money(sp.price), old: sp.old ? money(sp.old) : '' };
  }
  function offerOn(p) { return p.offer && WB.offerActive(p.offer) && p.sizes.some(function (s) { return s.id === p.offer.size && p.offer.price < s.price; }); }
  function visible(cat) { return S.menu.products.filter(function (p) { return p.cat === cat && p.inStock; }); }
  function promosVisible() { return S.menu.promos.filter(function (p) { return WB.promoAvailable(S.menu, p); }); }
  function extraCats() {
    var base = ['Burgers', 'Pollo', 'Veggie', 'Entradas', 'Adicionales'];
    var out = [];
    S.menu.products.forEach(function (p) { if (base.indexOf(p.cat) < 0 && out.indexOf(p.cat) < 0 && p.inStock) out.push(p.cat); });
    return out;
  }
  function slug(s) { return 'cat-' + String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-'); }

  /* ---------- Carrito ---------- */
  function lineInfo(it) {
    if (it.promoId) {
      var pr = promo(it.promoId);
      if (!pr || !WB.promoAvailable(S.menu, pr)) return { ok: false, name: pr ? pr.name : 'Promo', qty: it.qty };
      return { ok: true, promo: pr, name: 'Promo ' + pr.name, unit: pr.price, total: pr.price * it.qty, qty: it.qty,
        detail: WB.promoItemsText(S.menu, pr), label: 'Promo ' + pr.name + ' (' + WB.promoItemsText(S.menu, pr) + ')' };
    }
    var p = product(it.pid);
    if (!p || !p.inStock) return { ok: false, name: p ? p.name : 'Producto', qty: it.qty };
    var sp = WB.sizePrice(p, it.size);
    var exs = (it.extras || []).map(product).filter(function (x) { return x && x.inStock; });
    var add = exs.reduce(function (s, x) { return s + x.sizes[0].price; }, 0);
    var unit = sp.price + add;
    var parts = [];
    if (p.sizes.length > 1) parts.push(sp.size.label);
    exs.forEach(function (x) { parts.push('+ ' + (x.extraName || x.name).toLowerCase()); });
    var detail = parts.join(' · ');
    if (it.note) detail += (detail ? ' · ' : '') + 'Nota: ' + it.note;
    var label = p.name + (p.sizes.length > 1 ? ' ' + sp.size.label.toLowerCase() : '') + exs.map(function (x) { return ' + ' + (x.extraName || x.name).toLowerCase(); }).join('');
    return { ok: true, p: p, name: p.name, unit: unit, total: unit * it.qty, qty: it.qty, detail: detail || (p.sizes[0].label !== 'Precio' ? p.sizes[0].label : ''), label: label, img: p.img };
  }
  function cartTotals() {
    var n = 0, t = 0;
    S.cart.items.forEach(function (it) { var li = lineInfo(it); if (li.ok) { n += it.qty; t += li.total; } });
    return { n: n, t: t };
  }
  function sameLine(a, b) {
    return a.pid === b.pid && a.promoId === b.promoId && a.size === b.size && (a.note || '') === (b.note || '') &&
      (a.extras || []).slice().sort().join() === (b.extras || []).slice().sort().join();
  }
  function addLine(line) {
    var found = S.cart.items.filter(function (x) { return sameLine(x, line); })[0];
    if (found) found.qty += line.qty;
    else { line.key = 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); S.cart.items.push(line); }
    saveCart();
  }

  /* ---------- Partes comunes ---------- */
  function brandHeader(withSearch) {
    return '<header class="hdr"><a href="#/" class="brand" aria-label="Wich Burgers, inicio" data-top>' +
      '<span class="logo" aria-hidden="true"><b>WICH</b><b>BURGERS</b></span>' +
      '<span class="brand-txt"><strong>WICH <span>BURGERS</span></strong><small>Smash burgers · Ituzaingó</small></span></a>' +
      '<span style="flex:1"></span>' +
      (withSearch ? '<button class="icon-btn" data-act="search" aria-label="Buscar en el menú" aria-expanded="' + S.search + '" aria-controls="buscador">' + I.search + '</button>' : '') +
      '</header>';
  }
  function subHeader(title, backHash, backLabel, aside) {
    return '<header class="hdr sub"><a href="' + backHash + '" class="icon-btn" aria-label="' + backLabel + '">' + I.back + '</a>' +
      '<h1 class="hdr-title">' + title + '</h1>' + (aside ? '<span class="hdr-aside">' + aside + '</span>' : '') + '</header>';
  }

  /* ---------- Pantalla: menú ---------- */
  function promoCard(pr, open) {
    var normal = WB.promoNormal(S.menu, pr);
    var today = WB.promoToday(pr);
    var dl = WB.promoDaysLabel(pr.days);
    var btn;
    if (!open) btn = '';
    else if (today) btn = '<button class="btn-y" data-act="add-promo" data-id="' + e(pr.id) + '">Agregar la promo</button>';
    else btn = '<button class="btn-y" disabled>Disponible ' + e(dl.toLowerCase()) + '</button>';
    return '<article id="promos" class="promo tx" aria-label="Promo ' + e(pr.name) + '">' +
      '<div class="promo-days"><span>' + e(dl) + '</span></div>' +
      '<div class="promo-art"><div class="promo-word" aria-hidden="true"><span>PROMO</span><span>PROMO</span><span>PROMO</span></div>' +
      '<img src="' + e(pr.img || 'img/promo-cheese-recortada.png') + '" alt="' + e(pr.desc || pr.name) + '">' +
      '<span class="price-tag"><b>' + money(pr.price) + '</b>' + (normal > pr.price ? '<s>antes ' + money(normal) + '</s>' : '') + '</span></div>' +
      '<div class="promo-txt"><strong>' + e(pr.name) + '</strong><span>' + e(pr.desc || WB.promoItemsText(S.menu, pr)) + (pr.to ? ' · hasta el ' + WB.ddmm(pr.to) : '') + '</span></div>' +
      btn + '</article>';
  }
  function burgerCard(p, open, veg) {
    var tag = offerOn(p) ? '<span class="tag of">Oferta</span>' : (p.tag ? '<span class="tag">' + e(p.tag) + '</span>' : '');
    var l = p.sizes.map(function (s, i) { var x = sizePriceHTML(p, s); return i === 0 ? '<b>' + e(x.label) + x.price + (x.old ? ' <s>' + x.old + '</s>' : '') + '</b>' : '<small>' + e(x.label) + x.price + (x.old ? ' <s>' + x.old + '</s>' : '') + '</small>'; }).join('');
    var inner = imgOrPh(p.img, p.name) + tag +
      '<span class="card-body"><span class="card-name">' + e(p.name) + '</span><span class="card-desc">' + e(p.short || p.desc || '') + '</span>' +
      '<span class="card-foot"><span class="prices">' + l + '</span>' + (open ? '<span class="plus" aria-hidden="true">' + (veg ? I.plusWhite : I.plusDark) + '</span>' : '') + '</span></span>';
    var cls = 'card' + (veg ? ' veg' : '');
    return open ? '<a href="#/producto/' + e(p.id) + '" class="' + cls + '">' + inner + '</a>' : '<div class="' + cls + '">' + inner + '</div>';
  }
  function rowCard(p, open, side) {
    var price = p.sizes.map(function (s, i) {
      var x = sizePriceHTML(p, s, i > 0);
      var t = e(x.label) + x.price + (x.old ? ' <s>' + x.old + '</s>' : '');
      return i === 0 ? t : ' <small>· ' + t + '</small>';
    }).join('');
    var inner = '<span><span class="card-name">' + e(side ? p.name.toUpperCase() : p.name.toUpperCase()) + '</span>' +
      '<span class="card-desc">' + e(p.short || p.desc || '') + '</span><span class="rp">' + price + '</span></span>' + imgOrPh(p.img, p.name);
    var cls = 'row-card' + (side ? ' side' : '');
    return open ? '<a href="#/producto/' + e(p.id) + '" class="' + cls + '">' + inner + '</a>' : '<div class="' + cls + '">' + inner + '</div>';
  }

  function viewMenu() {
    var open = isOpen();
    var L = local();
    var promos = promosVisible();
    var smash = visible('Burgers'), pollo = visible('Pollo'), veggie = visible('Veggie');
    var adic = visible('Adicionales'), entr = visible('Entradas');
    var others = extraCats();
    var tabs = [['burgers', 'Burgers'], ['adicionales', 'Adicionales'], ['entradas', 'Entradas']].concat(others.map(function (c) { return [slug(c), c]; }));
    var h = '';
    h += brandHeader(open);
    if (open && S.search) {
      h += '<div class="search" id="buscador"><label for="q" class="sr">Buscar en el menú</label><div class="search-row">' +
        '<input id="q" class="f" type="search" placeholder="¿Qué tenés ganas de comer?" autocomplete="off" value="' + e(S.q) + '">' +
        '<button class="icon-btn" data-act="search" aria-label="Cerrar el buscador">' + I.x + '</button></div><div id="results" class="results" aria-live="polite"></div></div>';
    }
    if (open) {
      h += '<section class="top" id="top"><div class="status-row"><span class="open-pill"><i></i>Abierto · hasta las ' + L.cierra + ' h</span>' +
        '<span class="hours">Martes a domingo, ' + L.abre + ' a ' + L.cierra + ' h</span></div>' +
        '<div class="seg" role="group" aria-label="Forma de entrega">' +
        '<button data-act="mode" data-mode="delivery" aria-pressed="' + (S.cart.mode === 'delivery') + '">Delivery</button>' +
        '<button data-act="mode" data-mode="pickup" aria-pressed="' + (S.cart.mode === 'pickup') + '">Retiro en el local</button></div>' +
        '<p class="ship">' + I.pin + (S.cart.mode === 'delivery' ? 'Envío sin cargo a ' + e(L.zona) : 'Retirás en ' + e(L.direccion)) + '</p></section>';
    } else {
      var when = WB.nextOpening(L);
      var byHand = S.settings.open === false && (forceOpen || WB.inSchedule(L));
      h += '<section class="top" id="top"><div class="closed-box" role="status">' + I.clock + '<div><strong>Ahora estamos cerrados</strong><span>' +
        (byHand ? 'Por ahora no estamos tomando pedidos por la web. Podés mirar el menú y volver en un rato.'
          : 'Abrimos ' + when + ' a las ' + L.abre + ' h. Podés mirar el menú, los pedidos se habilitan en horario.') +
        '</span></div></div></section>';
    }
    h += '<nav class="tabs" aria-label="Secciones del menú"><div>' + tabs.map(function (t, i) {
      return '<a href="#' + t[0] + '" data-jump="' + t[0] + '"' + (i === 0 ? ' class="on" aria-current="true"' : '') + '>' + e(t[1]) + '</a>';
    }).join('') + '</div></nav>';

    h += '<div class="' + (open ? '' : 'closed') + '">';
    // Burgers
    h += '<section class="sec" id="burgers"><div class="sec-head"><h1 class="big">Burgers</h1>' +
      '<p class="lead">Medallones smash de 100 g en pan de papa. Todas con doble cheddar, salvo la Wild Blue. Elegís doble o triple.</p></div>';
    var chips = [];
    if (promos.length) chips.push('<a href="#promos" data-jump="promos" class="c-promo">Promos · ' + promos.length + '</a>');
    if (smash.length) chips.push('<a href="#smash" data-jump="smash" class="smash">Smash' + (smash.length > 1 ? ' · ' + smash.length : '') + '</a>');
    if (pollo.length) chips.push('<a href="#pollo" data-jump="pollo">Pollo' + (pollo.length > 1 ? ' · ' + pollo.length : '') + '</a>');
    if (veggie.length) chips.push('<a href="#veggie" data-jump="veggie" class="veg">Veggie' + (veggie.length > 1 ? ' · ' + veggie.length : '') + '</a>');
    if (chips.length) h += '<div class="chips">' + chips.join('') + '</div>';
    promos.forEach(function (pr, i) { h += promoCard(pr, open).replace(i ? 'id="promos" ' : '@@', ''); });
    if (smash.length) h += '<h2 id="smash" class="sub-h">Smash</h2><div class="grid2">' + smash.map(function (p) { return burgerCard(p, open); }).join('') + '</div>';
    if (pollo.length) h += '<h2 id="pollo" class="sub-h gap">Pollo</h2>' + pollo.map(function (p) { return rowCard(p, open); }).join('');
    if (veggie.length) h += '<h2 id="veggie" class="sub-h gap">Veggie <small>con medallón NotBurger</small></h2><div class="grid2">' + veggie.map(function (p) { return burgerCard(p, open, true); }).join('') + '</div>';
    h += '</section>';
    // Adicionales
    h += '<section class="sec" id="adicionales"><div class="sec-head"><h2 class="big">Adicionales</h2><p class="lead">Sumalos a tu burger cuando la elegís, o pedilos sueltos.</p></div>';
    h += adic.length ? '<div class="list">' + adic.map(function (p) {
      var sp = WB.sizePrice(p, p.sizes[0].id);
      return '<div class="list-row"><span>' + e(p.name) + '</span><b>' + money(sp.price) + (sp.old ? ' <s style="color:#A8A8A8;font-weight:500;font-size:12px">' + money(sp.old) + '</s>' : '') + '</b>' +
        (open ? '<button class="add-btn" data-act="add-extra" data-id="' + e(p.id) + '" aria-label="Agregar ' + e(p.name) + '"><i>' + I.plus16 + '</i></button>' : '') + '</div>';
    }).join('') + '</div>' : '<p class="lead">Hoy no hay adicionales disponibles.</p>';
    h += '</section>';
    // Entradas
    h += '<section class="sec" id="entradas"><div class="sec-head"><h2 class="big">Entradas</h2><p class="lead">Para compartir mientras llegan las burgers.</p></div>';
    h += entr.map(function (p) { return rowCard(p, open, true); }).join('') || '<p class="lead">Hoy no hay entradas disponibles.</p>';
    h += '</section>';
    // Categorías nuevas
    others.forEach(function (c) {
      h += '<section class="sec" id="' + slug(c) + '"><div class="sec-head"><h2 class="big">' + e(c) + '</h2></div>' +
        visible(c).map(function (p) { return rowCard(p, open, true); }).join('') + '</section>';
    });
    h += '</div>';
    h += footer();
    if (open) {
      var tt = cartTotals();
      if (tt.n > 0) h += '<a href="#/pedido" class="cartbar"><i>' + tt.n + '</i><span>Ver mi pedido</span><b>' + money(tt.t) + '</b><span class="sr">, ' + tt.n + ' productos</span></a>';
    } else {
      var manual = S.settings.open === false && (forceOpen || WB.inSchedule(L));
      h += '<div class="cartbar off" role="note">' + (manual ? 'Ahora no tomamos pedidos' : 'Pedidos desde ' + (WB.nextOpening(L) === 'hoy' ? '' : WB.nextOpening(L) + ' ') + 'las ' + L.abre + ' h') + '</div>';
    }
    return h;
  }
  function footer() {
    var L = local();
    return '<footer class="foot"><strong>WICH <span class="y">BURGERS</span></strong><span>' + e(L.direccion) + '</span><span>Martes a domingo · ' + L.abre + ' a ' + L.cierra + ' h</span>' +
      '<nav aria-label="Contacto"><a href="https://wa.me/' + e(L.whatsapp) + '" target="_blank" rel="noopener">WhatsApp</a><a href="https://instagram.com/' + e(L.instagram) + '" target="_blank" rel="noopener">@' + e(L.instagram) + '</a><a href="#/privacidad">Política de privacidad</a></nav>' +
      '<span class="demo-note">Sitio de demostración: los precios y pedidos son de ejemplo.</span></footer>';
  }

  /* ---------- Pantalla: ficha ---------- */
  var F = null; // estado de la ficha abierta
  function viewProduct(id, editKey) {
    var p = product(id);
    if (!p || !p.inStock) return null;
    if (!F || F.id !== id || F.editKey !== editKey) {
      var line = editKey ? S.cart.items.filter(function (x) { return x.key === editKey; })[0] : null;
      F = { id: id, editKey: editKey || '', size: line ? line.size : p.sizes[0].id, on: {}, qty: line ? line.qty : 1, note: line ? line.note : '', err: '' };
      if (line) (line.extras || []).forEach(function (x) { F.on[x] = true; });
    }
    var exs = WB.extrasFor(S.menu, p);
    var cur = WB.sizePrice(p, F.size);
    var add = exs.reduce(function (s, x) { return s + (F.on[x.id] ? x.sizes[0].price : 0); }, 0);
    var total = (cur.price + add) * F.qty;
    var photo = p.photo || p.img;
    var h = '<div class="photo"><a href="' + (editKey ? '#/pedido' : '#/') + '" class="close' + (p.closeRight ? ' right' : '') + '" aria-label="' + (editKey ? 'Volver a tu pedido' : 'Volver al menú') + '">' + I.x + '</a>' +
      (photo ? (p.photo ? '<img src="' + e(photo) + '" alt="' + e(p.name) + '">' : '<span class="ph cream"><img src="' + e(photo) + '" alt="' + e(p.name) + '"></span>') : '<span class="ph" role="img" aria-label="' + e(p.name) + '">' + I.food + '</span>') + '</div>';
    h += '<main class="sheet"><div class="p-title"><h1>' + e(p.name) + '</h1>' + (p.desc ? '<p>' + e(p.desc) + '</p>' : '') + '</div>';
    h += '<fieldset><legend><span class="t">Elegí el tamaño</span><span class="req">Obligatorio</span></legend><div class="sizes">' +
      p.sizes.map(function (s) {
        var sp = WB.sizePrice(p, s.id);
        return '<button type="button" class="size" data-act="size" data-id="' + e(s.id) + '" aria-pressed="' + (F.size === s.id) + '"><b>' + e(s.label === 'Precio' ? 'Único' : s.label) + '</b><span>' + money(sp.price) + (sp.old ? ' <s>' + money(sp.old) + '</s>' : '') + '</span></button>';
      }).join('') + '</div>' + (F.err ? '<p class="err" role="alert">' + e(F.err) + '</p>' : '') + '</fieldset>';
    if (exs.length) {
      h += '<fieldset><legend style="margin-bottom:6px"><span class="t">Sumale algo</span><span class="opt">Opcional</span></legend><div class="extras">' +
        exs.map(function (x) {
          var on = !!F.on[x.id];
          return '<button type="button" class="extra" data-act="extra" data-id="' + e(x.id) + '" aria-pressed="' + on + '"><span class="box">' + (on ? I.check14 : '') + '</span><span>' + e(x.extraName || x.name) + '</span><b>+' + money(x.sizes[0].price) + '</b></button>';
        }).join('') + '</div></fieldset>';
    }
    h += '<div class="field-col"><label for="nota" class="lbl-big">¿Algo para aclarar?</label><textarea id="nota" class="note" rows="2" maxlength="140" placeholder="Ej: sin cebolla, cortada al medio">' + e(F.note) + '</textarea></div></main>';
    h += '<div class="bottom"><div class="qty" role="group" aria-label="Cantidad"><button type="button" data-act="fless" aria-label="Uno menos">−</button><span aria-live="polite">' + F.qty + '</span><button type="button" data-act="fmore" aria-label="Uno más">+</button></div>' +
      '<button type="button" class="add-main" data-act="fadd"><span>' + (editKey ? 'Guardar cambios' : 'Agregar') + '</span><span>' + money(total) + '</span></button></div>';
    return h;
  }

  /* ---------- Pantalla: tu pedido ---------- */
  function viewCart() {
    var L = local();
    var h = subHeader('Tu pedido', '#/', 'Volver al menú');
    var items = S.cart.items;
    if (!items.length) {
      return h + '<div class="empty"><p style="margin:0;font-size:15px">Todavía no agregaste nada.</p><a href="#/" class="btn-y" style="max-width:280px">Ver el menú</a></div>';
    }
    var tt = cartTotals();
    var gone = items.filter(function (it) { return !lineInfo(it).ok; });
    h += '<main class="pad">';
    h += '<div class="info">' + (S.cart.mode === 'delivery' ? I.truck + '<span><b>Delivery</b> · ' + e(L.zona.replace(' y ', ' o ')) + '</span>' : I.bag + '<span><b>Retiro en el local</b> · ' + e(L.direccion.split(',')[0]) + '</span>') +
      '<button class="link-btn" data-act="toggle-mode">Cambiar</button></div>';
    if (gone.length) h += '<p class="notice" role="status">' + (gone.length === 1 ? 'Un producto ya no está disponible' : gone.length + ' productos ya no están disponibles') + ' y no se cobra. Podés sacarlo de la lista.</p>';
    h += '<ul class="items" style="list-style:none;margin:0;padding:0">' + items.map(function (it) {
      var li = lineInfo(it);
      var pic = li.promo ? '<span class="mini-promo tx" aria-hidden="true"><span>PROMO<br>PROMO</span><img src="' + e(li.promo.img || 'img/promo-cheese-recortada.png') + '" alt=""></span>' : imgOrPh(li.img, '', '');
      var editable = li.ok && li.p && (li.p.sizes.length > 1 || WB.extrasFor(S.menu, li.p).length);
      return '<li class="item">' + pic + '<div class="item-main"><div class="item-top"><span>' + e(li.name) + '</span><b>' + (li.ok ? money(li.total) : '—') + '</b></div>' +
        '<span class="item-detail">' + (li.ok ? e(li.detail) : 'Ya no está disponible') + '</span>' +
        '<div class="item-acts">' + (li.ok ? '<div class="qty sm" role="group" aria-label="Cantidad de ' + e(li.name) + '"><button data-act="cless" data-key="' + it.key + '" aria-label="Uno menos de ' + e(li.name) + '">−</button><span>' + it.qty + '</span><button data-act="cmore" data-key="' + it.key + '" aria-label="Uno más de ' + e(li.name) + '">+</button></div>' : '') +
        (editable ? '<a href="#/producto/' + e(it.pid) + '/editar/' + it.key + '">Editar</a>' : '') +
        '<button class="txt-btn rm" data-act="cdel" data-key="' + it.key + '" aria-label="Sacar ' + e(li.name) + ' del pedido">Sacar</button></div></div></li>';
    }).join('') + '</ul>';
    h += '<a href="#/" class="dashed">' + I.plus16 + 'Agregar algo más</a>';
    h += '<div class="sum"><div><span>Subtotal</span><span>' + money(tt.t) + '</span></div><div><span>Envío</span><span class="free">Sin cargo</span></div><hr><div class="tot"><span>Total</span><span>' + money(tt.t) + '</span></div></div>';
    h += '</main><div class="bottom"><a href="#/datos" class="btn-y lg"' + (tt.n ? '' : ' aria-disabled="true"') + '>Continuar</a></div>';
    return h;
  }

  /* ---------- Pantalla: datos y pago ---------- */
  function viewCheckout() {
    var L = local();
    var tt = cartTotals();
    if (!tt.n) return null;
    var f = S.form, er = S.errors;
    var mode = S.cart.mode;
    function err(k) { return er[k] ? '<span class="err" id="err-' + k + '">' + e(er[k]) + '</span>' : ''; }
    function inv(k, hintId) { return (er[k] ? ' aria-invalid="true"' : '') + ' aria-describedby="' + (er[k] ? 'err-' + k : '') + (hintId ? ' ' + hintId : '') + '"'; }
    var h = subHeader('Datos y pago', '#/pedido', 'Volver a tu pedido', tt.n + (tt.n === 1 ? ' producto' : ' productos'));
    h += '<form class="form" id="checkout" novalidate>';
    if (Object.keys(er).length) h += '<p class="err-sum" role="alert">Revisá los datos marcados en rojo.</p>';
    h += '<section><h2>Tus datos</h2>' +
      '<div class="fld"><label for="nom" class="l">Nombre</label><input id="nom" name="name" class="f" placeholder="Cómo te llamás" autocomplete="name" maxlength="60" value="' + e(f.name) + '"' + inv('name') + '>' + err('name') + '</div>' +
      '<div class="fld"><label for="tel" class="l">WhatsApp</label><div style="display:flex;gap:8px"><span class="pre" aria-hidden="true">+54</span>' +
      '<input id="tel" name="phone" class="f" type="tel" inputmode="tel" placeholder="11 2345 6789" autocomplete="tel-national" maxlength="20" value="' + e(f.phone) + '"' + inv('phone', 'tel-hint') + '></div>' +
      '<span class="hint" id="tel-hint">Con código de área, sin 0 ni 15. Te confirmamos el pedido por acá.</span>' + err('phone') + '</div></section>';
    h += '<section><h2>Entrega</h2><div class="seg" role="group" aria-label="Forma de entrega">' +
      '<button type="button" data-act="mode" data-mode="delivery" aria-pressed="' + (mode === 'delivery') + '">Delivery</button>' +
      '<button type="button" data-act="mode" data-mode="pickup" aria-pressed="' + (mode === 'pickup') + '">Retiro en el local</button></div>';
    if (mode === 'delivery') {
      h += '<div style="display:flex;flex-direction:column;gap:12px"><div class="fld"><label for="dir" class="l">Dirección</label><input id="dir" name="addr" class="f" placeholder="Calle y número" autocomplete="street-address" maxlength="80" value="' + e(f.addr) + '"' + inv('addr') + '>' + err('addr') + '</div>' +
        '<div class="fld"><label for="acl" class="l">Aclaraciones <small>(opcional)</small></label><input id="acl" name="addrNote" class="f" placeholder="Ej: timbre 2B, entre Rivadavia y Ratti" maxlength="80" value="' + e(f.addrNote) + '"></div>' +
        '<span class="hint">Llegamos a ' + e(L.zona) + '. Envío sin cargo.</span></div>';
    } else {
      h += '<div class="pickup-box">' + I.pin18 + '<span>Lo retirás en <b>' + e(L.direccion) + '</b>. Te avisamos por WhatsApp cuando esté listo.</span></div>';
    }
    h += '</section>';
    h += '<section><h2 id="pay-h">Forma de pago</h2><div role="radiogroup" aria-labelledby="pay-h" style="display:flex;flex-direction:column;gap:12px">' +
      [['cash', 'Efectivo', mode === 'pickup' ? 'Pagás cuando lo retirás.' : 'Pagás cuando te llega el pedido.'],
        ['transfer', 'Transferencia', 'Te mandamos el alias y el total por WhatsApp. Lo confirmamos cuando vemos la plata.']].map(function (p) {
        var on = f.pay === p[0];
        return '<button type="button" class="pay" role="radio" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-act="pay" data-id="' + p[0] + '"><span class="dot"></span><span class="pay-txt"><b>' + p[1] + '</b><span>' + p[2] + '</span></span></button>';
      }).join('') + '</div>' + err('pay') + '</section>';
    h += '<section class="fld" style="gap:6px"><label for="nota2" class="l">Nota para el local <small>(opcional)</small></label><textarea id="nota2" name="note" rows="2" class="f" maxlength="200" placeholder="Algo que tengamos que saber">' + e(f.note) + '</textarea></section>';
    h += '<div class="fld"><label class="check"><input type="checkbox" id="priv" name="privacy"' + (f.privacy ? ' checked' : '') + inv('privacy') + '><span>Acepto la <a href="#/privacidad">política de privacidad</a>. Usamos tus datos solo para este pedido.</span></label>' + err('privacy') + '</div>';
    h += '</form><div class="bottom col"><div class="tot-line"><span>Total · envío sin cargo</span><b>' + money(tt.t) + '</b></div>' +
      '<button type="submit" form="checkout" class="btn-y lg">Confirmar pedido</button></div>';
    return h;
  }
  function readForm() {
    var fm = document.getElementById('checkout');
    if (!fm) return;
    ['name', 'phone', 'addr', 'addrNote', 'note'].forEach(function (k) { if (fm.elements[k]) S.form[k] = fm.elements[k].value; });
    if (fm.elements.privacy) S.form.privacy = fm.elements.privacy.checked;
  }
  function validate() {
    var f = S.form, er = {};
    var name = f.name.trim();
    if (name.length < 2) er.name = 'Escribí tu nombre.';
    var raw = f.phone.replace(/\D/g, '');
    if (!raw) er.phone = 'Escribí tu número de WhatsApp.';
    else if (raw.charAt(0) === '0') er.phone = 'Escribilo sin el 0 adelante. Ej: 11 2345 6789';
    else if (raw.length === 12 && WB.phoneDigits(raw).length === 10) er.phone = 'Escribilo sin el 15. Ej: 11 2345 6789';
    else if (raw.length !== 10) er.phone = 'Tienen que ser 10 números: código de área y número, sin 0 ni 15.';
    if (S.cart.mode === 'delivery' && f.addr.trim().length < 4) er.addr = 'Escribí la calle y el número.';
    if (f.pay !== 'cash' && f.pay !== 'transfer') er.pay = 'Elegí cómo vas a pagar.';
    if (!f.privacy) er.privacy = 'Para seguir, aceptá la política de privacidad.';
    return er;
  }
  function submitOrder() {
    readForm();
    S.errors = validate();
    if (Object.keys(S.errors).length) {
      render();
      var first = { name: 'nom', phone: 'tel', addr: 'dir', pay: 'pay-h', privacy: 'priv' };
      var k = ['name', 'phone', 'addr', 'pay', 'privacy'].filter(function (x) { return S.errors[x]; })[0];
      var el = document.getElementById(first[k]);
      if (el) { el.focus(); el.scrollIntoView({ block: 'center' }); }
      return;
    }
    if (!isOpen()) { toast('Ahora estamos cerrados: no se puede confirmar.'); go('#/'); return; }
    var lines = S.cart.items.map(lineInfo).filter(function (li) { return li.ok; });
    var t = WB.now();
    var f = S.form;
    var order = {
      date: t.date, time: t.time, st: 'new', mode: S.cart.mode, pay: f.pay, ok: false,
      name: f.name.trim(), addr: S.cart.mode === 'delivery' ? f.addr.trim() : '', addrNote: S.cart.mode === 'delivery' ? f.addrNote.trim() : '',
      phone: WB.phoneDigits(f.phone), note: f.note.trim(),
      items: S.cart.items.filter(function (it) { return lineInfo(it).ok; }).map(function (it) {
        var li = lineInfo(it);
        return { q: it.qty, pid: it.promoId || it.pid, n: li.label, p: li.total, note: it.note || '' };
      }),
      total: lines.reduce(function (s, li) { return s + li.total; }, 0),
      doneDate: '', doneTime: '', source: 'web'
    };
    var id = WB.addOrder(order);
    var mine = WB.read(WB.K.mine, []); mine.push(id); WB.write(WB.K.mine, mine.slice(-20));
    S.cart.items = []; saveCart();
    S.form.note = ''; S.form.privacy = false; S.errors = {};
    go('#/listo/' + id);
  }

  /* ---------- Pantalla: pedido recibido ---------- */
  function viewDone(id) {
    var o = WB.findOrder(id);
    var L = local();
    if (!o) {
      return subHeader('Tu pedido', '#/', 'Volver al menú') + '<div class="empty"><p style="margin:0">No encontramos el pedido #' + e(id) + '. Si reiniciaron la demo, se borró.</p><a href="#/" class="btn-y" style="max-width:280px">Volver al menú</a></div>';
    }
    var pickup = o.mode === 'pickup';
    var cancel = o.st === 'cancel';
    var idx = { 'new': 1, conf: 2, prep: 2, road: 3, done: 5 }[o.st] || 0;
    var steps = [
      ['Pedido recibido', (o.st === 'new' ? 'Recién, a las ' : 'A las ') + o.time],
      [o.st === 'new' ? 'Te confirmamos por WhatsApp' : 'Te confirmamos por WhatsApp', o.pay === 'transfer' ? 'Con el alias y el total para transferir' : 'Te escribimos para confirmarlo'],
      ['En preparación', o.st === 'prep' ? 'Lo estamos preparando' : (o.pay === 'transfer' && !o.ok ? 'Arrancamos cuando vemos la transferencia' : 'Enseguida entra a la cocina')],
      [pickup ? 'Listo para retirar' : 'En camino', pickup ? (o.st === 'road' ? 'Ya podés pasar a buscarlo' : 'Te avisamos por WhatsApp cuando esté listo') : (o.st === 'road' ? 'Ya salió, llega en un rato' : 'Te avisamos por WhatsApp cuando sale')],
      ['Entregado', '¡A disfrutar!']
    ];
    var h = '<main class="done"><div class="done-head">' +
      (cancel ? '<span class="tick x">' + I.x38 + '</span>' : '<span class="tick">' + I.check38 + '</span>') +
      '<span class="done-num">PEDIDO #' + o.id + '</span>' +
      (cancel ? '<h1>Pedido cancelado</h1><p>Si tenés dudas, escribinos por WhatsApp.</p>'
        : o.st === 'done' ? '<h1>¡Entregado!</h1><p>Gracias por pedir en Wich Burgers.</p>'
          : '<h1>¡Lo recibimos!</h1><p>Te vamos a confirmar por WhatsApp al <b>' + e(WB.phoneShow(o.phone).replace('-', ' ')) + '</b>.</p>') + '</div>';
    if (!cancel) {
      h += '<ol class="steps" aria-label="Estado del pedido">' + steps.map(function (s, i) {
        var cls = i < idx ? 'ok' : (i === idx ? 'now' : '');
        return '<li class="step ' + cls + '"' + (i === idx ? ' aria-current="step"' : '') + '><div class="step-rail"><span class="step-dot"></span>' + (i < steps.length - 1 ? '<span class="step-line"></span>' : '') + '</div>' +
          '<div class="step-txt"><b>' + s[0] + '</b><span>' + s[1] + '</span></div></li>';
      }).join('') + '</ol>';
    }
    h += '<div class="recap">' + o.items.map(function (it) {
      return '<div><span>' + it.q + ' × ' + e(it.n) + (it.note ? ' <small style="color:#A8A8A8">(' + e(it.note) + ')</small>' : '') + '</span><span>' + money(it.p) + '</span></div>';
    }).join('') + '<hr><div class="tot"><span>Total</span><span>' + money(o.total) + '</span></div>' +
      '<div class="meta"><span>Pago</span><span style="text-align:right">' + (o.pay === 'transfer' ? (o.ok ? 'Transferencia · aprobada' : 'Transferencia · alias por WhatsApp') : (pickup ? 'Efectivo · al retirar' : 'Efectivo · al recibir')) + '</span></div>' +
      '<div class="meta"><span>Entrega</span><span style="text-align:right">' + (pickup ? 'Retiro en el local' : 'Delivery · ' + e(o.addr)) + '</span></div></div>';
    h += '<div class="btns"><a href="https://wa.me/' + e(L.whatsapp) + '" target="_blank" rel="noopener" class="btn-ghost">' + I.wa + '¿Dudas? Escribinos</a><a href="#/" class="btn-y lg" style="min-height:52px;font-size:15px">Volver al menú</a></div>';
    h += '<p class="demo-note" style="text-align:center;margin:0">Esta pantalla se actualiza sola cuando el local mueve el pedido.</p></main>';
    return h;
  }

  /* ---------- Pantalla: privacidad ---------- */
  function viewPrivacy() {
    var L = local();
    return subHeader('Privacidad', '#/', 'Volver al menú') + '<main class="prose">' +
      '<p><b>Texto de ejemplo para la demo.</b> El local tiene que revisar la versión final con su contador o abogado.</p>' +
      '<h2>Qué datos pedimos</h2><p>Tu nombre, tu WhatsApp y, si pedís delivery, la dirección. No pedimos DNI, mail ni cuenta.</p>' +
      '<h2>Para qué los usamos</h2><p>Solo para preparar, confirmar y entregar tu pedido, y para escribirte por WhatsApp sobre ese pedido.</p>' +
      '<h2>Cuánto tiempo los guardamos</h2><p>Los pedidos viejos se anonimizan a los 90 días: quedan los números de venta, sin tus datos.</p>' +
      '<h2>Tus derechos</h2><p>Podés pedir ver, corregir o borrar tus datos escribiéndonos por WhatsApp. Aplica la Ley 25.326 de Protección de Datos Personales.</p>' +
      '<h2>Quién es responsable</h2><p>' + e(L.nombre) + ', ' + e(L.direccion) + '.</p>' +
      '<p style="margin-top:24px"><a href="javascript:history.back()" class="btn-y" style="max-width:280px">Volver</a></p></main>';
  }

  /* ---------- Router ---------- */
  var lastRoute = '';
  function route() {
    var h = location.hash || '';
    if (h.indexOf('#/') !== 0) return { name: 'menu' };
    var parts = h.slice(2).split('/');
    if (parts[0] === 'producto') return { name: 'product', id: decodeURIComponent(parts[1] || ''), edit: parts[2] === 'editar' ? parts[3] : '' };
    if (parts[0] === 'pedido') return { name: 'cart' };
    if (parts[0] === 'datos') return { name: 'checkout' };
    if (parts[0] === 'listo') return { name: 'done', id: parseInt(parts[1], 10) };
    if (parts[0] === 'privacidad') return { name: 'privacy' };
    return { name: 'menu' };
  }
  var TITLES = { menu: 'Menú', product: 'Producto', cart: 'Tu pedido', checkout: 'Datos y pago', done: 'Pedido recibido', privacy: 'Privacidad' };
  function render(keepScroll) {
    var r = route();
    var open = isOpen();
    if (!open && (r.name === 'product' || r.name === 'cart' || r.name === 'checkout')) { r = { name: 'menu' }; if (location.hash !== '#/') history.replaceState(null, '', location.pathname + location.search + '#/'); }
    var html = null;
    if (r.name === 'product') { html = viewProduct(r.id, r.edit); if (html === null) { toast('Ese producto ya no está disponible.'); r = { name: 'menu' }; } }
    else F = null;
    if (r.name === 'checkout') { html = viewCheckout(); if (html === null) r = { name: 'cart' }; }
    if (r.name === 'menu') html = viewMenu();
    if (r.name === 'cart') html = viewCart();
    if (r.name === 'done') html = viewDone(r.id);
    if (r.name === 'privacy') html = viewPrivacy();
    var key = r.name + (r.id || '') + (r.edit || '');
    var y = window.scrollY;
    var focusId = document.activeElement && document.activeElement.id;
    $app.innerHTML = html;
    document.title = 'Wich Burgers · ' + (r.name === 'product' ? product(r.id).name : TITLES[r.name]);
    if (keepScroll && key === lastRoute) {
      window.scrollTo(0, y);
      if (focusId && document.getElementById(focusId)) document.getElementById(focusId).focus({ preventScroll: true });
    } else if (r.name === 'menu' && lastRoute.indexOf('product') === 0) {
      window.scrollTo({ top: S.menuY, behavior: 'instant' });
    } else if (key !== lastRoute) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    lastRoute = key;
    if (r.name === 'menu') { bindMenu(); if (S.search && document.getElementById('q')) { if (!keepScroll) document.getElementById('q').focus(); renderResults(); } }
  }

  /* ---------- Menú: pestañas, saltos y búsqueda ---------- */
  function jump(id) {
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  function bindMenu() { onScroll(); }
  function onScroll() {
    var tabs = document.querySelectorAll('.tabs a');
    if (!tabs.length) return;
    var cur = tabs[0];
    tabs.forEach(function (a) {
      var sec = document.getElementById(a.getAttribute('data-jump'));
      if (sec && sec.getBoundingClientRect().top < 140) cur = a;
    });
    tabs.forEach(function (a) { var on = a === cur; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  window.addEventListener('scroll', function () { if (route().name === 'menu') onScroll(); }, { passive: true });
  function renderResults() {
    var box = document.getElementById('results');
    if (!box) return;
    var q = S.q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (!q) { box.innerHTML = ''; box.hidden = true; return; }
    box.hidden = false;
    var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    var hits = S.menu.products.filter(function (p) { return p.inStock && (norm(p.name).indexOf(q) >= 0 || norm(p.desc).indexOf(q) >= 0 || norm(p.cat).indexOf(q) >= 0); });
    box.innerHTML = hits.length ? hits.slice(0, 12).map(function (p) {
      var sp = WB.sizePrice(p, p.sizes[0].id);
      if (p.cat === 'Adicionales') return '<a href="#adicionales" data-jump="adicionales">' + imgOrPh(p.img, '') + '<span>' + e(p.name) + '</span><b>' + money(sp.price) + '</b></a>';
      return '<a href="#/producto/' + e(p.id) + '">' + imgOrPh(p.img, '') + '<span>' + e(p.name) + '</span><b>' + money(sp.price) + '</b></a>';
    }).join('') : '<p>No encontramos “' + e(S.q) + '” en el menú.</p>';
  }

  /* ---------- Eventos ---------- */
  document.addEventListener('click', function (ev) {
    var j = ev.target.closest('[data-jump]');
    if (j) { ev.preventDefault(); if (S.search && j.closest('#results')) { S.search = false; S.q = ''; render(true); } jump(j.getAttribute('data-jump')); return; }
    if (ev.target.closest('[data-top]') && route().name === 'menu') { ev.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    var a = ev.target.closest('a[href^="#/producto/"]');
    if (a && route().name === 'menu') S.menuY = window.scrollY;
    var b = ev.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act'), id = b.getAttribute('data-id'), key = b.getAttribute('data-key');
    switch (act) {
      case 'search': S.search = !S.search; if (!S.search) S.q = ''; render(true); if (!S.search) { var sb = document.querySelector('[data-act="search"]'); if (sb) sb.focus(); } break;
      case 'mode': readForm(); S.cart.mode = b.getAttribute('data-mode'); saveCart(); render(true); break;
      case 'toggle-mode': S.cart.mode = S.cart.mode === 'delivery' ? 'pickup' : 'delivery'; saveCart(); render(true); toast(S.cart.mode === 'delivery' ? 'Cambiaste a delivery' : 'Cambiaste a retiro en el local'); break;
      case 'add-promo': {
        var pr = promo(id); if (!pr) break;
        addLine({ promoId: id, qty: 1, extras: [], note: '' });
        toast('Sumaste la promo ' + pr.name); render(true); break;
      }
      case 'add-extra': {
        var px = product(id); if (!px) break;
        addLine({ pid: id, size: px.sizes[0].id, extras: [], note: '', qty: 1 });
        toast('Sumaste ' + px.name); render(true); break;
      }
      case 'size': F.size = id; F.err = ''; render(true); break;
      case 'extra': F.on[id] = !F.on[id]; render(true); break;
      case 'fless': F.qty = Math.max(1, F.qty - 1); render(true); break;
      case 'fmore': F.qty = Math.min(50, F.qty + 1); render(true); break;
      case 'fadd': {
        var p = product(F.id);
        if (!F.size || !p.sizes.some(function (s) { return s.id === F.size; })) { F.err = 'Elegí un tamaño para seguir.'; render(true); break; }
        var line = { pid: F.id, size: F.size, extras: Object.keys(F.on).filter(function (k) { return F.on[k]; }), note: (document.getElementById('nota').value || '').trim(), qty: F.qty };
        if (F.editKey) {
          // Se reemplaza en el mismo lugar de la lista
          var at = -1;
          S.cart.items.forEach(function (x, i) { if (x.key === F.editKey) at = i; });
          line.key = F.editKey;
          if (at >= 0) S.cart.items[at] = line; else S.cart.items.push(line);
          saveCart(); F = null; toast('Guardamos los cambios'); go('#/pedido');
        } else {
          addLine(line); F = null; toast('Agregaste ' + p.name); go('#/');
        }
        break;
      }
      case 'cless': case 'cmore': case 'cdel': {
        var it = S.cart.items.filter(function (x) { return x.key === key; })[0]; if (!it) break;
        var name = lineInfo(it).name;
        if (act === 'cmore') it.qty = Math.min(50, it.qty + 1);
        else if (act === 'cless' && it.qty > 1) it.qty -= 1;
        else { S.cart.items = S.cart.items.filter(function (x) { return x !== it; }); toast('Sacaste ' + name); }
        saveCart(); render(true);
        if (act !== 'cdel' && S.cart.items.indexOf(it) >= 0) { var nb = document.querySelector('[data-act="' + act + '"][data-key="' + key + '"]'); if (nb) nb.focus(); }
        break;
      }
      case 'pay': readForm(); S.form.pay = id; delete S.errors.pay; render(true); var pb = document.querySelector('[data-act="pay"][data-id="' + id + '"]'); if (pb) pb.focus(); break;
    }
  });
  document.addEventListener('input', function (ev) {
    if (ev.target.id === 'q') { S.q = ev.target.value; renderResults(); }
    if (ev.target.id === 'nota' && F) F.note = ev.target.value;
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && S.search) { S.search = false; S.q = ''; render(true); }
    var r = ev.target.closest && ev.target.closest('[role="radio"]');
    if (r && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp' || ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) {
      ev.preventDefault(); readForm(); S.form.pay = S.form.pay === 'cash' ? 'transfer' : 'cash'; render(true);
      var nb = document.querySelector('[data-act="pay"][data-id="' + S.form.pay + '"]'); if (nb) nb.focus();
    }
  });
  document.addEventListener('submit', function (ev) { if (ev.target.id === 'checkout') { ev.preventDefault(); submitOrder(); } });
  document.addEventListener('change', function (ev) { if (ev.target.form && ev.target.form.id === 'checkout') readForm(); });

  window.addEventListener('hashchange', function () { readForm(); render(); });

  // Cambios hechos en la caja (precios, ofertas, stock, promos, horario, estado del pedido)
  WB.onChange(function (key) {
    if (key === null) { S.cart = { mode: 'delivery', items: [] }; }
    S.menu = WB.menu();
    S.settings = WB.settings();
    if (key === WB.K.cart || key === null) S.cart = WB.read(WB.K.cart, null) || { mode: 'delivery', items: [] };
    readForm();
    render(true);
  });
  // Revisa el horario cada minuto (abre a las 20 y cierra a las 23 sin recargar)
  var wasOpen = isOpen();
  setInterval(function () { var o = isOpen(); if (o !== wasOpen) { wasOpen = o; render(true); } }, 30000);

  render();
})();
