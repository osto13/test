'use strict';

/* ============================================================
   Data
   ============================================================ */
const products = [
  { id: 1,  name: 'Мягкий медведь Тедди',      category: 'soft',     emoji: '🧸', price: 890,  oldPrice: 1200, age: '0+',  rating: 4.9, reviews: 128, badge: 'hit' },
  { id: 2,  name: 'Конструктор LEGO Classic',   category: 'edu',      emoji: '🧩', price: 2490, oldPrice: null, age: '4+',  rating: 5.0, reviews: 214, badge: 'new' },
  { id: 3,  name: 'Радиоуправляемая машинка',   category: 'cars',     emoji: '🚗', price: 1790, oldPrice: 2200, age: '6+',  rating: 4.7, reviews: 89,  badge: 'sale' },
  { id: 4,  name: 'Кукла Принцесса',            category: 'dolls',    emoji: '👑', price: 1290, oldPrice: null, age: '3+',  rating: 4.8, reviews: 156, badge: 'hit' },
  { id: 5,  name: 'Набор красок и кистей',      category: 'creative', emoji: '🎨', price: 650,  oldPrice: 850,  age: '5+',  rating: 4.6, reviews: 67,  badge: 'sale' },
  { id: 6,  name: 'Самокат трёхколёсный',       category: 'outdoor',  emoji: '🛴', price: 3490, oldPrice: null, age: '2+',  rating: 4.9, reviews: 93,  badge: 'new' },
  { id: 7,  name: 'Настольная игра «Уно»',      category: 'board',    emoji: '🎲', price: 790,  oldPrice: null, age: '7+',  rating: 4.8, reviews: 201, badge: 'hit' },
  { id: 8,  name: 'Паровоз деревянный',         category: 'edu',      emoji: '🚂', price: 1150, oldPrice: 1400, age: '1+',  rating: 4.7, reviews: 44,  badge: null  },
  { id: 9,  name: 'Лиса мягкая игрушка',        category: 'soft',     emoji: '🦊', price: 750,  oldPrice: null, age: '0+',  rating: 4.9, reviews: 78,  badge: 'new' },
  { id: 10, name: 'Гоночный трек Speed',        category: 'cars',     emoji: '🏎️', price: 2990, oldPrice: 3500, age: '5+',  rating: 4.8, reviews: 112, badge: 'sale' },
  { id: 11, name: 'Кукольный домик',            category: 'dolls',    emoji: '🏠', price: 4200, oldPrice: null, age: '4+',  rating: 4.9, reviews: 66,  badge: 'new' },
  { id: 12, name: 'Пластилин 12 цветов',        category: 'creative', emoji: '🌈', price: 480,  oldPrice: null, age: '3+',  rating: 4.5, reviews: 133, badge: null  },
  { id: 13, name: 'Баскетбольное кольцо',       category: 'outdoor',  emoji: '🏀', price: 1890, oldPrice: 2200, age: '5+',  rating: 4.6, reviews: 55,  badge: 'sale' },
  { id: 14, name: 'Монополия (рус.)',            category: 'board',    emoji: '🏦', price: 1490, oldPrice: null, age: '8+',  rating: 4.7, reviews: 189, badge: null  },
  { id: 15, name: 'Слон плюшевый XL',           category: 'soft',     emoji: '🐘', price: 1850, oldPrice: null, age: '0+',  rating: 5.0, reviews: 38,  badge: 'new' },
  { id: 16, name: 'Детская кухня',              category: 'dolls',    emoji: '🍳', price: 5900, oldPrice: 7200, age: '3+',  rating: 4.9, reviews: 82,  badge: 'sale' },
];

/* ============================================================
   State
   ============================================================ */
let cart       = JSON.parse(localStorage.getItem('igm_cart') || '[]');
let activeFilter = 'all';
let sortMode   = 'default';
let searchQuery = '';
let wishlist   = JSON.parse(localStorage.getItem('igm_wish') || '[]');

/* ============================================================
   Helpers
   ============================================================ */
const $ = id => document.getElementById(id);
const fmt = n => n.toLocaleString('ru-RU') + ' ₽';

function saveCart() { localStorage.setItem('igm_cart', JSON.stringify(cart)); }
function saveWish()  { localStorage.setItem('igm_wish',  JSON.stringify(wishlist)); }

function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

function starsHtml(r) {
  const full = Math.floor(r), half = r % 1 >= .5;
  let s = '';
  for (let i = 0; i < full; i++) s += '★';
  if (half) s += '½';
  return `<span class="product-card__stars">${s}</span> ${r.toFixed(1)} (${''})`;
}

/* ============================================================
   Cart
   ============================================================ */
function cartTotal() { return cart.reduce((s, i) => s + i.price * i.qty, 0); }

function updateCartCount() {
  const n = cart.reduce((s, i) => s + i.qty, 0);
  const el = $('cartCount');
  el.textContent = n;
  el.classList.add('bump');
  setTimeout(() => el.classList.remove('bump'), 300);
}

function renderCart() {
  const empty   = $('cartEmpty');
  const items   = $('cartItems');
  const footer  = $('cartFooter');
  const totalEl = $('cartTotal');

  items.innerHTML = '';

  if (!cart.length) {
    empty.style.display  = 'flex';
    footer.style.display = 'none';
    return;
  }

  empty.style.display  = 'none';
  footer.style.display = 'block';
  totalEl.textContent  = fmt(cartTotal());

  cart.forEach(item => {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.dataset.id = item.id;
    div.innerHTML = `
      <div class="cart-item__emoji">${item.emoji}</div>
      <div class="cart-item__info">
        <div class="cart-item__name">${item.name}</div>
        <div class="cart-item__price">${fmt(item.price)}</div>
      </div>
      <div class="cart-item__controls">
        <button class="qty-btn" data-action="dec" data-id="${item.id}">−</button>
        <span class="qty-val">${item.qty}</span>
        <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
      </div>
    `;
    items.appendChild(div);
  });
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id: product.id, name: product.name, emoji: product.emoji, price: product.price, qty: 1 });
  }
  saveCart(); updateCartCount(); renderCart();
  showToast(`✅ «${product.name}» добавлена в корзину!`);
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  saveCart(); updateCartCount(); renderCart();
}

/* ============================================================
   Products
   ============================================================ */
function getFiltered() {
  let list = [...products];
  if (activeFilter !== 'all') list = list.filter(p => p.category === activeFilter);
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(q));
  }
  switch (sortMode) {
    case 'price-asc':  list.sort((a, b) => a.price - b.price); break;
    case 'price-desc': list.sort((a, b) => b.price - a.price); break;
    case 'rating':     list.sort((a, b) => b.rating - a.rating); break;
  }
  return list;
}

function badgeHtml(b) {
  if (!b) return '';
  const labels = { new: 'Новинка', sale: 'Скидка', hit: 'Хит' };
  return `<span class="product-card__badge product-card__badge--${b}">${labels[b]}</span>`;
}

function renderProducts() {
  const grid  = $('productsGrid');
  const none  = $('noResults');
  const list  = getFiltered();
  grid.innerHTML = '';

  if (!list.length) { none.style.display = 'block'; return; }
  none.style.display = 'none';

  list.forEach(p => {
    const liked = wishlist.includes(p.id);
    const card  = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-card__img">
        ${badgeHtml(p.badge)}
        <button class="product-card__wishlist ${liked ? 'active' : ''}" data-id="${p.id}" title="В избранное">
          ${liked ? '❤️' : '🤍'}
        </button>
        <span>${p.emoji}</span>
      </div>
      <div class="product-card__body">
        <div class="product-card__age">Возраст ${p.age}</div>
        <div class="product-card__name">${p.name}</div>
        <div class="product-card__rating">
          <span class="product-card__stars">★</span> ${p.rating} · ${p.reviews} отзывов
        </div>
        <div class="product-card__footer">
          <div class="product-card__price-wrap">
            ${p.oldPrice ? `<span class="product-card__price-old">${fmt(p.oldPrice)}</span>` : ''}
            <span class="product-card__price">${fmt(p.price)}</span>
          </div>
          <button class="add-to-cart" data-id="${p.id}">В корзину</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

/* ============================================================
   Event Listeners
   ============================================================ */

/* Header scroll */
window.addEventListener('scroll', () => {
  document.querySelector('.header').classList.toggle('scrolled', window.scrollY > 10);
});

/* Burger */
$('burgerBtn').addEventListener('click', () => {
  $('mobileMenu').classList.toggle('open');
});

/* Search */
$('searchBtn').addEventListener('click', () => {
  $('searchBar').classList.toggle('open');
  if ($('searchBar').classList.contains('open')) $('searchInput').focus();
});
$('searchClose').addEventListener('click', () => {
  $('searchBar').classList.remove('open');
  searchQuery = '';
  $('searchInput').value = '';
  renderProducts();
});
$('searchInput').addEventListener('input', e => {
  searchQuery = e.target.value.trim();
  renderProducts();
});

/* Cart open/close */
function openCart()  { $('cartDrawer').classList.add('open'); $('cartOverlay').classList.add('open'); renderCart(); }
function closeCart() { $('cartDrawer').classList.remove('open'); $('cartOverlay').classList.remove('open'); }

$('cartBtn').addEventListener('click', openCart);
$('cartClose').addEventListener('click', closeCart);
$('cartOverlay').addEventListener('click', closeCart);

/* Catalog btn in header */
$('headerCatalogBtn').addEventListener('click', () => {
  document.querySelector('#products').scrollIntoView({ behavior: 'smooth' });
});

/* Cart qty buttons (event delegation) */
$('cartItems').addEventListener('click', e => {
  const btn = e.target.closest('.qty-btn');
  if (!btn) return;
  const id    = parseInt(btn.dataset.id);
  const delta = btn.dataset.action === 'inc' ? 1 : -1;
  changeQty(id, delta);
});

/* Checkout */
$('checkoutBtn').addEventListener('click', () => {
  showToast('🎉 Заказ принят! Мы свяжемся с вами.');
  cart = [];
  saveCart(); updateCartCount(); renderCart(); closeCart();
});

/* Category filter */
document.querySelector('.categories-grid').addEventListener('click', e => {
  const card = e.target.closest('.category-card');
  if (!card) return;
  document.querySelectorAll('.category-card').forEach(c => c.classList.remove('category-card--active'));
  card.classList.add('category-card--active');
  activeFilter = card.dataset.filter;
  renderProducts();
  document.querySelector('#products').scrollIntoView({ behavior: 'smooth' });
});

/* Sort */
$('sortSelect').addEventListener('change', e => { sortMode = e.target.value; renderProducts(); });

/* Products grid (add-to-cart + wishlist) */
$('productsGrid').addEventListener('click', e => {
  const addBtn  = e.target.closest('.add-to-cart');
  const wishBtn = e.target.closest('.product-card__wishlist');

  if (addBtn)  addToCart(parseInt(addBtn.dataset.id));

  if (wishBtn) {
    const id = parseInt(wishBtn.dataset.id);
    if (wishlist.includes(id)) {
      wishlist = wishlist.filter(w => w !== id);
      wishBtn.textContent = '🤍';
      wishBtn.classList.remove('active');
      showToast('Убрано из избранного');
    } else {
      wishlist.push(id);
      wishBtn.textContent = '❤️';
      wishBtn.classList.add('active');
      showToast('❤️ Добавлено в избранное!');
    }
    saveWish();
  }
});

/* Contact form */
$('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  showToast('📨 Сообщение отправлено! Спасибо, мы ответим скоро.');
  e.target.reset();
});

/* Mobile menu close on link click */
document.querySelectorAll('.mobile-menu a').forEach(a => {
  a.addEventListener('click', () => $('mobileMenu').classList.remove('open'));
});

/* ============================================================
   Init
   ============================================================ */
renderProducts();
updateCartCount();
