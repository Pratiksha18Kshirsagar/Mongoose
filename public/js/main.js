// ============================================
// SHOPX — Main Application JavaScript
// ============================================

// --- SPA Navigation ---
const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('.nav-link');
const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
const backdrop = document.getElementById('backdrop');
const mobileNav = document.getElementById('mobile-nav');
const menuToggle = document.getElementById('side-menu-toggle');
const toast = document.getElementById('toast');

let currentEditId = null;

function navigateTo(pageName) {
  pages.forEach(p => p.classList.remove('active'));
  navLinks.forEach(l => l.classList.remove('active'));
  mobileNavLinks.forEach(l => l.classList.remove('active'));

  const target = document.getElementById('page-' + pageName);
  if (target) target.classList.add('active');

  navLinks.forEach(l => {
    if (l.dataset.page === pageName) l.classList.add('active');
  });
  mobileNavLinks.forEach(l => {
    if (l.dataset.page === pageName) l.classList.add('active');
  });

  closeMobileNav();

  // Load data for the page
  switch (pageName) {
    case 'shop':
      loadShopProducts();
      break;
    case 'products':
      loadAllProducts();
      break;
    case 'cart':
      loadCart();
      break;
    case 'orders':
      loadOrders();
      break;
    case 'admin-products':
      loadAdminProducts();
      break;
    case 'add-product':
      resetProductForm();
      break;
  }
}

// Nav click handlers
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo(link.dataset.page);
  });
});

mobileNavLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo(link.dataset.page);
  });
});

document.querySelector('.logo').addEventListener('click', (e) => {
  e.preventDefault();
  navigateTo('shop');
});

// Mobile menu
function openMobileNav() {
  mobileNav.classList.add('open');
  backdrop.classList.add('show');
}

function closeMobileNav() {
  mobileNav.classList.remove('open');
  backdrop.classList.remove('show');
}

menuToggle.addEventListener('click', openMobileNav);
backdrop.addEventListener('click', closeMobileNav);

// --- Toast Notifications ---
function showToast(message, type = '') {
  toast.textContent = message;
  toast.className = 'toast ' + type;
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// --- Loading Helper ---
function showLoading(containerId) {
  const el = document.getElementById(containerId);
  if (el) {
    el.innerHTML = '<div class="loading-spinner"><div class="spinner"></div><p>Loading...</p></div>';
  }
}

// ============================================
// SHOP PAGE
// ============================================
function loadShopProducts() {
  showLoading('shop-product-grid');
  fetch('/products')
    .then(res => res.json())
    .then(data => {
      renderProductCards('shop-product-grid', data.products, 'shop');
    })
    .catch(err => {
      console.error(err);
      document.getElementById('shop-product-grid').innerHTML =
        '<div class="empty-state"><div class="empty-icon">😞</div><h2>Failed to load products</h2></div>';
    });
}

// ============================================
// PRODUCTS PAGE
// ============================================
function loadAllProducts() {
  showLoading('products-grid');
  fetch('/products')
    .then(res => res.json())
    .then(data => {
      renderProductCards('products-grid', data.products, 'products');
    })
    .catch(err => {
      console.error(err);
      document.getElementById('products-grid').innerHTML =
        '<div class="empty-state"><div class="empty-icon">😞</div><h2>Failed to load products</h2></div>';
    });
}

// ============================================
// RENDER PRODUCT CARDS
// ============================================
function renderProductCards(containerId, products, mode) {
  const container = document.getElementById(containerId);
  if (!products || products.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">📦</div><h2>No Products Found</h2><p>Add some products to get started!</p></div>';
    return;
  }

  container.innerHTML = products.map(p => `
    <article class="product-card">
      <div class="product-card__image">
        <img src="${p.imageUrl}" alt="${p.title}" onerror="this.src='https://via.placeholder.com/400x200/1a1a2e/6c63ff?text=No+Image'">
      </div>
      <div class="product-card__body">
        <h3 class="product-card__title">${p.title}</h3>
        <div class="product-card__price">$${Number(p.price).toFixed(2)}</div>
        <p class="product-card__description">${p.description}</p>
        <div class="product-card__actions">
          <button class="btn btn-secondary btn-sm" onclick="viewProductDetail('${p._id}')">Details</button>
          <button class="btn btn-primary btn-sm" onclick="addToCart('${p._id}')">Add to Cart</button>
        </div>
      </div>
    </article>
  `).join('');
}

// ============================================
// PRODUCT DETAIL
// ============================================
function viewProductDetail(productId) {
  navigateToPage('product-detail');
  const container = document.getElementById('product-detail-container');
  container.innerHTML = '<div class="loading-spinner"><div class="spinner"></div><p>Loading product...</p></div>';

  fetch('/products/' + productId)
    .then(res => res.json())
    .then(data => {
      const p = data.product;
      container.innerHTML = `
        <button class="btn btn-secondary" onclick="navigateTo('shop')" style="margin-bottom:1.5rem;">← Back to Shop</button>
        <div class="detail-card">
          <div class="detail-card__image">
            <img src="${p.imageUrl}" alt="${p.title}" onerror="this.src='https://via.placeholder.com/700x350/1a1a2e/6c63ff?text=No+Image'">
          </div>
          <div class="detail-card__body">
            <h1 class="detail-card__title">${p.title}</h1>
            <div class="detail-card__price">$${Number(p.price).toFixed(2)}</div>
            <p class="detail-card__description">${p.description}</p>
            <div class="detail-card__actions">
              <button class="btn btn-primary" onclick="addToCart('${p._id}')">🛒 Add to Cart</button>
              <button class="btn btn-secondary" onclick="navigateTo('shop')">Continue Shopping</button>
            </div>
          </div>
        </div>
      `;
    })
    .catch(err => {
      console.error(err);
      container.innerHTML = '<div class="empty-state"><div class="empty-icon">😞</div><h2>Product not found</h2></div>';
    });
}

function navigateToPage(pageName) {
  pages.forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + pageName);
  if (target) target.classList.add('active');
}

// ============================================
// ADD TO CART
// ============================================
function addToCart(productId) {
  fetch('/cart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId })
  })
    .then(res => res.json())
    .then(data => {
      showToast('Product added to cart! 🛒', 'success');
      updateCartBadge();
    })
    .catch(err => {
      console.error(err);
      showToast('Failed to add to cart', 'error');
    });
}

// ============================================
// CART
// ============================================
function loadCart() {
  showLoading('cart-container');
  fetch('/cart')
    .then(res => res.json())
    .then(data => {
      renderCart(data.cartItems);
    })
    .catch(err => {
      console.error(err);
      document.getElementById('cart-container').innerHTML =
        '<div class="empty-state"><div class="empty-icon">😞</div><h2>Failed to load cart</h2></div>';
    });
}

function renderCart(items) {
  const container = document.getElementById('cart-container');
  if (!items || items.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">🛒</div><h2>Your Cart is Empty</h2><p>Start shopping to add items to your cart!</p></div>';
    return;
  }

  let html = '<div class="cart-list">';
  items.forEach(item => {
    const product = item.productId;
    if (product) {
      html += `
        <div class="cart-item">
          <div class="cart-item__info">
            <h3>${product.title}</h3>
            <p class="cart-item__qty">Quantity: <span>${item.quantity}</span></p>
          </div>
          <button class="btn btn-danger btn-sm" onclick="deleteFromCart('${product._id}')">Remove</button>
        </div>
      `;
    }
  });
  html += '</div>';

  html += `
    <div class="cart-summary">
      <p style="color: var(--text-secondary); margin-bottom: 1rem;">${items.length} item(s) in your cart</p>
      <button class="btn btn-primary" onclick="createOrder()">🎉 Place Order</button>
    </div>
  `;

  container.innerHTML = html;
}

function deleteFromCart(productId) {
  fetch('/cart-delete-item', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: productId })
  })
    .then(res => res.json())
    .then(data => {
      showToast('Item removed from cart', 'success');
      loadCart();
      updateCartBadge();
    })
    .catch(err => {
      console.error(err);
      showToast('Failed to remove item', 'error');
    });
}

function createOrder() {
  fetch('/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  })
    .then(res => res.json())
    .then(data => {
      showToast('Order placed successfully! 🎉', 'success');
      updateCartBadge();
      navigateTo('orders');
    })
    .catch(err => {
      console.error(err);
      showToast('Failed to place order', 'error');
    });
}

// ============================================
// ORDERS
// ============================================
function loadOrders() {
  showLoading('orders-container');
  fetch('/orders')
    .then(res => res.json())
    .then(data => {
      renderOrders(data.orders);
    })
    .catch(err => {
      console.error(err);
      document.getElementById('orders-container').innerHTML =
        '<div class="empty-state"><div class="empty-icon">😞</div><h2>Failed to load orders</h2></div>';
    });
}

function renderOrders(orders) {
  const container = document.getElementById('orders-container');
  if (!orders || orders.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">📋</div><h2>No Orders Yet</h2><p>Place your first order from the cart!</p></div>';
    return;
  }

  let html = '<div class="orders-list">';
  orders.forEach(order => {
    html += `
      <div class="order-card">
        <div class="order-card__header">
          <span class="order-card__id">Order #${order._id.slice(-8).toUpperCase()}</span>
          <span class="order-card__badge">Completed</span>
        </div>
        <div class="order-card__items">
    `;
    if (order.products) {
      order.products.forEach(item => {
        html += `
          <div class="order-product">
            <span class="order-product__name">${item.product.title}</span>
            <span class="order-product__qty">x${item.quantity}</span>
          </div>
        `;
      });
    }
    html += '</div></div>';
  });
  html += '</div>';
  container.innerHTML = html;
}

// ============================================
// ADD / EDIT PRODUCT FORM
// ============================================
const productForm = document.getElementById('product-form');

productForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('title').value;
  const imageUrl = document.getElementById('imageUrl').value;
  const price = document.getElementById('price').value;
  const description = document.getElementById('description').value;
  const editId = document.getElementById('edit-product-id').value;

  if (editId) {
    // Update existing product
    fetch('/admin/edit-product', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: editId, title, imageUrl, price, description })
    })
      .then(res => res.json())
      .then(data => {
        showToast('Product updated successfully! ✏️', 'success');
        resetProductForm();
        navigateTo('admin-products');
      })
      .catch(err => {
        console.error(err);
        showToast('Failed to update product', 'error');
      });
  } else {
    // Add new product
    fetch('/admin/add-product', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, imageUrl, price, description })
    })
      .then(res => res.json())
      .then(data => {
        showToast('Product added successfully! 🎉', 'success');
        resetProductForm();
        navigateTo('shop');
      })
      .catch(err => {
        console.error(err);
        showToast('Failed to add product', 'error');
      });
  }
});

function resetProductForm() {
  productForm.reset();
  document.getElementById('edit-product-id').value = '';
  document.getElementById('product-form-title').textContent = 'Add New Product';
  document.getElementById('product-form-subtitle').textContent = 'Fill in the details below';
  document.getElementById('product-form-btn').innerHTML = '<span class="btn-icon">+</span> Add Product';
  document.getElementById('cancel-edit-btn').style.display = 'none';
}

function editProduct(productId) {
  fetch('/admin/edit-product/' + productId)
    .then(res => res.json())
    .then(data => {
      const p = data.product;
      document.getElementById('edit-product-id').value = p._id;
      document.getElementById('title').value = p.title;
      document.getElementById('imageUrl').value = p.imageUrl;
      document.getElementById('price').value = p.price;
      document.getElementById('description').value = p.description;
      document.getElementById('product-form-title').textContent = 'Edit Product';
      document.getElementById('product-form-subtitle').textContent = 'Update the product details';
      document.getElementById('product-form-btn').innerHTML = '<span class="btn-icon">✏️</span> Update Product';
      document.getElementById('cancel-edit-btn').style.display = 'inline-flex';
      navigateTo('add-product');
    })
    .catch(err => {
      console.error(err);
      showToast('Failed to load product for editing', 'error');
    });
}

function cancelEdit() {
  resetProductForm();
  navigateTo('admin-products');
}

// ============================================
// ADMIN PRODUCTS
// ============================================
function loadAdminProducts() {
  showLoading('admin-product-grid');
  fetch('/admin/products')
    .then(res => res.json())
    .then(data => {
      renderAdminProducts(data.products);
    })
    .catch(err => {
      console.error(err);
      document.getElementById('admin-product-grid').innerHTML =
        '<div class="empty-state"><div class="empty-icon">😞</div><h2>Failed to load products</h2></div>';
    });
}

function renderAdminProducts(products) {
  const container = document.getElementById('admin-product-grid');
  if (!products || products.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">📦</div><h2>No Products Yet</h2><p>Add your first product!</p></div>';
    return;
  }

  container.innerHTML = products.map(p => `
    <article class="product-card">
      <div class="product-card__image">
        <img src="${p.imageUrl}" alt="${p.title}" onerror="this.src='https://via.placeholder.com/400x200/1a1a2e/6c63ff?text=No+Image'">
      </div>
      <div class="product-card__body">
        <h3 class="product-card__title">${p.title}</h3>
        <div class="product-card__price">$${Number(p.price).toFixed(2)}</div>
        <p class="product-card__description">${p.description}</p>
        <div class="product-card__actions">
          <button class="btn btn-secondary btn-sm" onclick="editProduct('${p._id}')">✏️ Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteProduct('${p._id}')">🗑️ Delete</button>
        </div>
      </div>
    </article>
  `).join('');
}

function deleteProduct(productId) {
  if (!confirm('Are you sure you want to delete this product?')) return;
  
  fetch('/admin/delete-product/' + productId, {
    method: 'DELETE'
  })
    .then(res => res.json())
    .then(data => {
      showToast('Product deleted! 🗑️', 'success');
      loadAdminProducts();
    })
    .catch(err => {
      console.error(err);
      showToast('Failed to delete product', 'error');
    });
}

// ============================================
// CART BADGE
// ============================================
function updateCartBadge() {
  fetch('/cart')
    .then(res => res.json())
    .then(data => {
      const badge = document.getElementById('cart-badge');
      const count = data.cartItems ? data.cartItems.reduce((sum, item) => sum + item.quantity, 0) : 0;
      badge.textContent = count;
    })
    .catch(() => {});
}

// ============================================
// INITIAL LOAD
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  loadShopProducts();
  updateCartBadge();
});
