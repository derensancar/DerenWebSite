const PRODUCTS = [
  { id: 1, name: 'Pudra Saten Elbise', category: 'giyim', categoryName: 'Giyim', price: 1290, oldPrice: 1490, image: 'assets/images/product-dress.jpg', label: 'YENİ SEZON' },
  { id: 2, name: 'Nora Mini Çanta', category: 'canta', categoryName: 'Çanta', price: 980, oldPrice: null, image: 'assets/images/category-bags.jpg', label: 'ÇOK SEVİLEN' },
  { id: 3, name: 'Luna Babet & Topuklu', category: 'ayakkabi', categoryName: 'Ayakkabı', price: 1150, oldPrice: 1290, image: 'assets/images/category-shoes.jpg', label: 'YENİ' },
  { id: 4, name: 'Soft Touch Trençkot', category: 'giyim', categoryName: 'Giyim', price: 1890, oldPrice: null, image: 'assets/images/product-trench.jpg', label: 'ZAMANSIZ' },
  { id: 5, name: 'Golden Hour Takı Seti', category: 'aksesuar', categoryName: 'Aksesuar', price: 590, oldPrice: null, image: 'assets/images/product-accessories.jpg', label: 'KÜÇÜK MUTLULUK' },
  { id: 6, name: 'Daily Chic Omuz Çantası', category: 'canta', categoryName: 'Çanta', price: 1090, oldPrice: 1250, image: 'assets/images/category-bags.jpg', label: 'FAVORİ' },
  { id: 7, name: 'Rose Evening Elbise', category: 'giyim', categoryName: 'Giyim', price: 1540, oldPrice: null, image: 'assets/images/product-dress.jpg', label: 'ÖZEL SEÇİM' },
  { id: 8, name: 'Nude Elegance Ayakkabı', category: 'ayakkabi', categoryName: 'Ayakkabı', price: 1390, oldPrice: null, image: 'assets/images/category-shoes.jpg', label: 'YENİ SEZON' }
];

const currency = value => `${Number(value).toLocaleString('tr-TR')} TL`;
let activeCategory = 'all';
let searchTerm = '';
let cart = readStorage('derenCart', []);
let favorites = readStorage('derenFavorites', []);
let toastTimer;

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch (error) {
    return fallback;
  }
}

function saveStorage() {
  try {
    localStorage.setItem('derenCart', JSON.stringify(cart));
    localStorage.setItem('derenFavorites', JSON.stringify(favorites));
  } catch (error) {
    console.warn('Tarayıcı depolaması kullanılamıyor:', error);
  }
}

function showToast(message) {
  const toast = document.getElementById('toastMessage');
  document.getElementById('toastText').textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
}

function renderProducts() {
  const grid = document.getElementById('productGrid');
  const filtered = PRODUCTS.filter(product => {
    const categoryMatches = activeCategory === 'all' || product.category === activeCategory;
    const text = `${product.name} ${product.categoryName}`.toLocaleLowerCase('tr-TR');
    return categoryMatches && text.includes(searchTerm);
  });

  grid.innerHTML = filtered.map(product => {
    const isFavorite = favorites.includes(product.id);
    return `
      <div class="col-6 col-lg-3 col-md-4 product-column">
        <article class="product-card">
          <div class="product-image-box">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            <span class="product-label">${product.label}</span>
            <button class="product-favorite ${isFavorite ? 'active' : ''}" type="button" data-favorite="${product.id}" aria-label="Favorilere ekle"><i class="bi ${isFavorite ? 'bi-heart-fill' : 'bi-heart'}"></i></button>
          </div>
          <div class="product-info">
            <span class="product-category">${product.categoryName}</span>
            <h3 class="product-title">${product.name}</h3>
            <div class="product-bottom">
              <div class="product-price">${currency(product.price)}${product.oldPrice ? `<span class="product-old-price">${currency(product.oldPrice)}</span>` : ''}</div>
              <button class="add-cart-btn" type="button" data-add="${product.id}"><i class="bi bi-bag-plus"></i> Sepete ekle</button>
            </div>
          </div>
        </article>
      </div>`;
  }).join('');

  document.getElementById('noResults').classList.toggle('d-none', filtered.length > 0);
}

function updateCounts() {
  const quantity = cart.reduce((total, item) => total + item.quantity, 0);
  document.getElementById('cartCount').textContent = quantity;
  document.getElementById('cartTitleCount').textContent = `(${quantity})`;
  document.getElementById('favoriteCount').textContent = favorites.length;
}

function addToCart(id) {
  const item = cart.find(entry => entry.id === id);
  if (item) item.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveStorage();
  renderCart();
  updateCounts();
  const product = PRODUCTS.find(entry => entry.id === id);
  showToast(`${product.name} sepetine eklendi.`);
}

function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(value => value !== id);
    showToast('Ürün favorilerinden çıkarıldı.');
  } else {
    favorites.push(id);
    showToast('Ürün favorilerine eklendi.');
  }
  saveStorage();
  renderProducts();
  updateCounts();
}

function changeQuantity(id, change) {
  const item = cart.find(entry => entry.id === id);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) cart = cart.filter(entry => entry.id !== id);
  saveStorage();
  renderCart();
  updateCounts();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveStorage();
  renderCart();
  updateCounts();
  showToast('Ürün sepetinden kaldırıldı.');
}

function renderCart() {
  const cartItems = document.getElementById('cartItems');
  const empty = document.getElementById('cartEmpty');
  const footer = document.querySelector('.cart-footer');
  const totalQuantity = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => {
    const product = PRODUCTS.find(entry => entry.id === item.id);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);

  cartItems.innerHTML = cart.map(item => {
    const product = PRODUCTS.find(entry => entry.id === item.id);
    if (!product) return '';
    return `
      <div class="cart-item">
        <img src="${product.image}" alt="${product.name}">
        <div>
          <h6>${product.name}</h6>
          <small>${product.categoryName}</small><br>
          <div class="quantity-control">
            <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Azalt">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-quantity="${product.id}" data-change="1" aria-label="Arttır">+</button>
          </div>
        </div>
        <div class="text-right"><div class="cart-item-price">${currency(product.price * item.quantity)}</div><button class="remove-item" type="button" data-remove="${product.id}" aria-label="Ürünü sil"><i class="bi bi-trash3"></i></button></div>
      </div>`;
  }).join('');

  empty.classList.toggle('show', totalQuantity === 0);
  footer.style.display = totalQuantity === 0 ? 'none' : 'grid';
  document.getElementById('cartSubtotal').textContent = currency(subtotal);
}

function setSearch(value) {
  searchTerm = value.trim().toLocaleLowerCase('tr-TR');
  renderProducts();
}

// Product actions
const productGrid = document.getElementById('productGrid');
productGrid.addEventListener('click', event => {
  const addButton = event.target.closest('[data-add]');
  const favoriteButton = event.target.closest('[data-favorite]');
  if (addButton) addToCart(Number(addButton.dataset.add));
  if (favoriteButton) toggleFavorite(Number(favoriteButton.dataset.favorite));
});

// Category filters
 document.querySelectorAll('.filter-btn').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
    activeCategory = button.dataset.filter;
    renderProducts();
  });
});

document.querySelectorAll('[data-category-link]').forEach(link => {
  link.addEventListener('click', () => {
    activeCategory = link.dataset.categoryLink;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.filter === activeCategory));
    renderProducts();
  });
});

// Search fields
const searchInput = document.getElementById('searchInput');
const mobileSearchInput = document.getElementById('mobileSearchInput');
searchInput.addEventListener('input', () => {
  mobileSearchInput.value = searchInput.value;
  setSearch(searchInput.value);
});
mobileSearchInput.addEventListener('input', () => {
  searchInput.value = mobileSearchInput.value;
  setSearch(mobileSearchInput.value);
});
document.getElementById('mobileSearchToggle').addEventListener('click', () => {
  document.getElementById('mobileSearchBox').classList.toggle('show');
  if (document.getElementById('mobileSearchBox').classList.contains('show')) mobileSearchInput.focus();
});

// Cart modal action delegation
document.getElementById('cartItems').addEventListener('click', event => {
  const quantityButton = event.target.closest('[data-quantity]');
  const removeButton = event.target.closest('[data-remove]');
  if (quantityButton) changeQuantity(Number(quantityButton.dataset.quantity), Number(quantityButton.dataset.change));
  if (removeButton) removeFromCart(Number(removeButton.dataset.remove));
});

document.getElementById('favoriteHeader').addEventListener('click', () => {
  if (favorites.length === 0) {
    showToast('Henüz favori ürünün yok. Beğendiğin ürünlerdeki kalbe dokun.');
    return;
  }
  activeCategory = 'all';
  searchTerm = '';
  searchInput.value = '';
  mobileSearchInput.value = '';
  renderProducts();
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.filter === 'all'));
  productGrid.querySelectorAll('.product-column').forEach(column => {
    const id = Number(column.querySelector('[data-favorite]')?.dataset.favorite);
    column.classList.toggle('d-none', !favorites.includes(id));
  });
  document.getElementById('urunler').scrollIntoView({ behavior: 'smooth' });
  showToast('Favori ürünlerin listelendi.');
});

document.getElementById('checkoutButton').addEventListener('click', () => {
  if (cart.length === 0) return;
  showToast('Bu okul projesinde ödeme adımı demo olarak gösterilmektedir.');
});

document.getElementById('newsletterForm').addEventListener('submit', event => {
  event.preventDefault();
  const email = document.getElementById('newsletterEmail');
  if (!email.checkValidity()) { email.reportValidity(); return; }
  showToast('Teşekkürler! E-posta adresin demo kaydına eklendi.');
  email.value = '';
});

// Back to top
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', () => backToTop.classList.toggle('show', window.scrollY > 500));
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Initial page state
renderProducts();
renderCart();
updateCounts();
