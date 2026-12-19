(function () {
  var C = window.ELEYA || {};
  var P = window.PRODUCTS || [];
  var page = document.body.getAttribute('data-page');

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function img(name) { return 'assets/img/' + name; }
  function price(p) { return p.price ? C.currency + ' ' + Number(p.price).toLocaleString() : 'Price on request'; }

  // WhatsApp link with a pre-written message. Falls back to the contact page until a number is set.
  function wa(msg) {
    if (!C.whatsapp) return 'contact.html';
    return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg || 'Hello ELEYA, ');
  }
  window.eleyaWa = wa;

  /* ---------- Header, footer, banner ---------- */
  var links = [
    ['index.html', 'Home'], ['shop.html', 'Shop'], ['bespoke.html', 'Bespoke'],
    ['about.html', 'About'], ['contact.html', 'Contact']
  ];
  var here = location.pathname.split('/').pop() || 'index.html';
  if (here === 'product.html') here = 'shop.html';

  var nav = links.map(function (l) {
    return '<a href="' + l[0] + '"' + (l[0] === here ? ' class="active" aria-current="page"' : '') + '>' + l[1] + '</a>';
  }).join('');

  var header = document.getElementById('site-header');
  if (header) {
    header.className = 'site-header';
    header.innerHTML =
      (C.draft ? '<div class="draft-banner">Preview site</div>' : '') +
      '<div class="wrap">' +
      '<a class="logo" href="index.html" aria-label="ELEYA Ghana home"><b>ELEYA</b><small>GHANA</small></a>' +
      '<nav class="nav" id="nav" aria-label="Main">' + nav + '</nav>' +
      '<a class="btn header-cta" href="' + wa('Hello ELEYA, I would like to place an order.') + '">Order on WhatsApp</a>' +
      '<button class="menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>' +
      '</div>';
    var btn = header.querySelector('.menu-btn');
    var navEl = header.querySelector('.nav');
    btn.addEventListener('click', function () {
      var open = navEl.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
  }

  var footer = document.getElementById('site-footer');
  if (footer) {
    footer.className = 'site-footer';
    var social = [];
    if (C.instagram) social.push('<a href="https://instagram.com/' + esc(C.instagram) + '">Instagram</a>');
    if (C.tiktok) social.push('<a href="https://tiktok.com/@' + esc(C.tiktok) + '">TikTok</a>');
    footer.innerHTML =
      '<div class="wrap"><div class="cols">' +
      '<div><a class="logo" href="index.html"><b>ELEYA</b><small>GHANA</small></a>' +
      '<p class="muted" style="color:#bdbdbd;margin:16px 0 0">Where elegance meets intention.</p></div>' +
      '<nav aria-label="Footer">' + nav.replace(/ class="active" aria-current="page"/, '') + social.join('') + '</nav>' +
      '</div><div class="fine">© ' + new Date().getFullYear() + ' ELEYA Ghana. Ready-to-wear &amp; bespoke.</div></div>';
  }

  var float = document.createElement('a');
  float.className = 'wa-float';
  float.href = wa('Hello ELEYA, ');
  float.setAttribute('aria-label', 'Chat with ELEYA on WhatsApp');
  float.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.5A8.4 8.4 0 1 1 21 11.5z"/></svg>';
  document.body.appendChild(float);

  /* ---------- Shared bits ---------- */
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = wa(a.getAttribute('data-wa'));
    if (C.phone && a.hasAttribute('data-wa-number')) a.textContent = C.phone;
  });
  document.querySelectorAll('[data-social]').forEach(function (el) {
    var s = [];
    if (C.instagram) s.push('<a href="https://instagram.com/' + esc(C.instagram) + '">@' + esc(C.instagram) + '</a> (Instagram)');
    if (C.tiktok) s.push('<a href="https://tiktok.com/@' + esc(C.tiktok) + '">@' + esc(C.tiktok) + '</a> (TikTok)');
    if (s.length) el.innerHTML = s.join(' · ');
  });
  document.querySelectorAll('[data-cfg]').forEach(function (el) {
    var k = el.getAttribute('data-cfg');
    if (C[k]) el.textContent = C[k];
  });

  function card(p) {
    var alt = p.images[1];
    return '<a class="card" href="product.html?id=' + esc(p.id) + '">' +
      '<div class="img"><img class="main' + (p.contain ? ' contain' : '') + '" src="' + img(p.images[0]) + '" alt="' + esc(p.name) + '" loading="lazy">' +
      (alt ? '<img class="alt' + (p.contain ? ' contain' : '') + '" src="' + img(alt) + '" alt="" loading="lazy">' : '') + '</div>' +
      '<div class="row"><span>' + esc(p.name) + '</span><span class="price">' + price(p) + '</span></div>' +
      (p.colours.length > 1 ? '<div class="meta">' + p.colours.length + ' colours: ' + esc(p.colours.join(', ')) + '</div>' : '') +
      '</a>';
  }

  /* Respect reduced-motion: no autoplay, give controls instead */
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('video[autoplay]').forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
  }

  /* ---------- Home ---------- */
  if (page === 'home') {
    var f = document.getElementById('featured');
    if (f) f.innerHTML = P.filter(function (p) { return p.featured; }).map(card).join('');
  }

  /* ---------- Shop ---------- */
  if (page === 'shop') {
    var grid = document.getElementById('shop-grid');
    var filters = document.getElementById('filters');
    var cats = ['All'].concat(P.map(function (p) { return p.category; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
    var current = new URLSearchParams(location.search).get('c') || 'All';
    function draw() {
      filters.innerHTML = cats.map(function (c) {
        return '<button class="chip" type="button" aria-pressed="' + (c === current) + '" data-c="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('');
      grid.innerHTML = P.filter(function (p) { return current === 'All' || p.category === current; }).map(card).join('');
    }
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      current = b.getAttribute('data-c');
      draw();
    });
    draw();
  }

  /* ---------- Product ---------- */
  if (page === 'product') {
    var id = new URLSearchParams(location.search).get('id');
    var p = P.filter(function (x) { return x.id === id; })[0];
    var root = document.getElementById('product');
    if (!p) {
      root.innerHTML = '<div class="page-title"><h1>Not found</h1><p>That piece is not in the collection. <a href="shop.html">Back to the shop</a>.</p></div>';
      return;
    }
    document.title = p.name + ' · ELEYA Ghana';
    var colour = p.colours[0];
    root.innerHTML =
      '<p class="breadcrumb"><a href="shop.html">Shop</a> / <a href="shop.html?c=' + encodeURIComponent(p.category) + '">' + esc(p.category) + '</a> / ' + esc(p.name) + '</p>' +
      '<div class="product">' +
      '<div class="gallery"><img class="main' + (p.contain ? ' contain' : '') + '" id="main-img" src="' + img(p.images[0]) + '" alt="' + esc(p.name) + '">' +
      (p.images.length > 1 ? '<div class="thumbs">' + p.images.map(function (im, i) {
        return '<button type="button" data-i="' + i + '" aria-label="Show photo ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : '') + '><img src="' + img(im) + '" alt=""></button>';
      }).join('') + '</div>' : '') + '</div>' +
      '<div><p class="eyebrow">' + esc(p.category) + '</p><h1>' + esc(p.name.toUpperCase()) + '</h1>' +
      '<p class="price">' + price(p) + '</p><p>' + esc(p.description) + '</p>' +
      '<fieldset class="field"><legend>Colour</legend><div class="swatches" id="colours">' + p.colours.map(function (c) {
        return '<button class="chip" type="button" aria-pressed="' + (c === colour) + '" data-c="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('') + '</div></fieldset>' +
      '<div class="field"><label for="size">Size</label><select id="size">' +
      ['UK 6', 'UK 8', 'UK 10', 'UK 12', 'UK 14', 'UK 16', 'UK 18', 'Made to my measurements'].map(function (s) { return '<option>' + s + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="field"><a class="btn block" id="order">Order on WhatsApp</a></div>' +
      '<div class="note"><strong>Payment:</strong> ready-to-wear is paid in full before dispatch. Want it made to your measurements? That is a bespoke order: 70% deposit to start, 30% balance on completion.</div>' +
      '<details><summary>Delivery</summary><p>' + esc(C.delivery) + '</p></details>' +
      '<details><summary>Sizing &amp; fit</summary><p>Between sizes, or want it adjusted? Choose "Made to my measurements" and we will guide you. See the <a href="bespoke.html#measure">measurement guide</a>.</p></details>' +
      '</div></div>';

    var order = document.getElementById('order');
    var sizeEl = document.getElementById('size');
    function updateOrder() {
      order.href = wa('Hello ELEYA, I would like to order the ' + p.name + ' in ' + colour + ', size: ' + sizeEl.value + '.');
    }
    sizeEl.addEventListener('change', updateOrder);
    document.getElementById('colours').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      colour = b.getAttribute('data-c');
      this.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var key = colour.toLowerCase().split(' ')[0];
      for (var i = 0; i < p.images.length; i++) {
        if (p.images[i].indexOf(key) > -1) { show(i); break; }
      }
      updateOrder();
    });
    var thumbs = root.querySelector('.thumbs');
    function show(i) {
      document.getElementById('main-img').src = img(p.images[i]);
      if (thumbs) thumbs.querySelectorAll('button').forEach(function (b, j) { b.setAttribute('aria-current', j === i); });
    }
    if (thumbs) thumbs.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b) show(+b.getAttribute('data-i'));
    });
    updateOrder();

    var more = document.getElementById('more');
    if (more) more.innerHTML = P.filter(function (x) { return x.id !== p.id; }).slice(0, 4).map(card).join('');
  }

  /* ---------- Bespoke request ---------- */
  if (page === 'bespoke') {
    var form = document.getElementById('bespoke-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var msg = 'Hello ELEYA, I would like a bespoke piece.\n\n' +
        'Name: ' + d.get('name') + '\n' +
        'Occasion: ' + d.get('occasion') + '\n' +
        'Date needed: ' + (d.get('date') || 'Flexible') + '\n' +
        'Idea: ' + d.get('idea') + '\n' +
        'Budget: ' + (d.get('budget') || 'Open') + '\n\n' +
        'I will send my inspiration pictures here.';
      var url = wa(msg);
      if (url === 'contact.html') { alert('The WhatsApp number is not set up yet. Please use the contact page.'); }
      window.open(url, '_blank', 'noopener');
    });
  }
})();
