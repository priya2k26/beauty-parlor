const servicesGrid = document.getElementById('servicesGrid');
const cartItems = document.getElementById('cartItems');
const cartBadge = document.getElementById('cartBadge');
const cartItemCount = document.getElementById('cartItemCount');
const billLines = document.getElementById('billLines');
const billTotal = document.getElementById('billTotal');
const payNowBtn = document.getElementById('payNowBtn');
const printBillBtn = document.getElementById('printBillBtn');
const clearCartBtn = document.getElementById('clearCartBtn');
const toast = document.getElementById('toast');
const paymentModal = document.getElementById('paymentModal');
const closePaymentModal = document.getElementById('closePaymentModal');
const confirmPaymentBtn = document.getElementById('confirmPaymentBtn');
const paymentAmount = document.getElementById('paymentAmount');
const paymentId = document.getElementById('paymentId');
const printArea = document.getElementById('printArea');

let pendingPayment = null;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('show'), 1800);
}

function renderServices() {
  if (!servicesGrid) return;
  const services = getServices();
  servicesGrid.innerHTML = services
    .map(
      (service) => `
        <article class="service-card">
          <img src="${service.image}" alt="${service.name}" />
          <div class="service-body">
            <div class="service-title">
              <h3>${service.name}</h3>
              <span class="price">${formatCurrency(service.price)}</span>
            </div>
            <p class="service-description">${service.description}</p>
            <button class="btn btn-primary" data-service-id="${service.id}">Add to Cart</button>
          </div>
        </article>
      `
    )
    .join('');
}

function renderCart() {
  const cart = getCart();
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  cartBadge.textContent = totalItems;
  cartItemCount.textContent = `${totalItems} item${totalItems === 1 ? '' : 's'}`;

  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-state">Your cart is empty. Select a service above.</p>';
    payNowBtn.disabled = true;
    printBillBtn.disabled = true;
    clearCartBtn.disabled = true;
    renderBill([]);
    return;
  }

  payNowBtn.disabled = false;
  printBillBtn.disabled = false;
  clearCartBtn.disabled = false;

  cartItems.innerHTML = cart
    .map(
      (item) => `
        <div class="cart-item">
          <div>
            <div class="cart-title">${item.name}</div>
            <div class="price">${formatCurrency(item.price)} each</div>
            <div class="qty-controls">
              <button class="qty-btn" data-action="decrease" data-service-id="${item.id}">−</button>
              <span>${item.qty}</span>
              <button class="qty-btn" data-action="increase" data-service-id="${item.id}">+</button>
            </div>
          </div>
          <div>
            <div class="price">${formatCurrency(item.price * item.qty)}</div>
            <button class="btn btn-ghost" data-action="remove" data-service-id="${item.id}">Remove</button>
          </div>
        </div>
      `
    )
    .join('');

  renderBill(cart);
}

function renderBill(cart) {
  const total = cartTotal(cart);
  if (!cart.length) {
    billLines.innerHTML = '<p class="empty-bill">Your bill will appear here once you add services.</p>';
    billTotal.textContent = formatCurrency(0);
    return;
  }

  billLines.innerHTML = cart
    .map(
      (item) => `
        <div class="bill-row">
          <span>${item.name} × ${item.qty}</span>
          <span>${formatCurrency(item.price * item.qty)}</span>
        </div>
      `
    )
    .join('');
  billTotal.textContent = formatCurrency(total);
}

function openPaymentModal() {
  const cart = getCart();
  if (!cart.length) return;
  const total = cartTotal(cart);
  pendingPayment = {
    id: `PAY-${Math.floor(100000 + Math.random() * 900000)}`,
    total,
  };
  paymentAmount.textContent = formatCurrency(total);
  paymentId.textContent = pendingPayment.id;
  paymentModal.classList.remove('hidden');
  paymentModal.hidden = false;
  if (window.QRCode) {
    const canvas = document.getElementById('qrCanvas');
    QRCode.toCanvas(canvas, `upi://pay?pa=priya.salon@okaxis&pn=Lumiere%20Salon&am=${total}&cu=INR`, {
      width: 220,
      margin: 1,
    }).catch(() => {
      canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
      canvas.getContext('2d').fillText('QR unavailable', 70, 110);
    });
  }
}

function closeModal() {
  paymentModal.classList.add('hidden');
  paymentModal.hidden = true;
  pendingPayment = null;
}

function completePayment() {
  const cart = getCart();
  if (!cart.length) return;
  const total = cartTotal(cart);
  recordSale(cart, total);
  clearCart();
  closeModal();
  renderCart();
  showToast('Payment confirmed. Thank you!');
}

function printBill() {
  const cart = getCart();
  if (!cart.length) return;
  const total = cartTotal(cart);
  printArea.hidden = false;
  printArea.innerHTML = `
    <h2>Lumière Salon</h2>
    <p>Service Bill</p>
    <hr />
    ${cart
      .map((item) => `<p>${item.name} × ${item.qty} = ${formatCurrency(item.price * item.qty)}</p>`)
      .join('')}
    <hr />
    <p><strong>Total: ${formatCurrency(total)}</strong></p>
  `;
  window.print();
  printArea.hidden = true;
}

servicesGrid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-service-id]');
  if (!button) return;
  const serviceId = button.getAttribute('data-service-id');
  if (addToCart(serviceId)) {
    renderCart();
    showToast('Service added to cart');
  }
});

cartItems.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const serviceId = button.getAttribute('data-service-id');
  const action = button.getAttribute('data-action');

  if (action === 'increase') {
    updateCartQty(serviceId, getCart().find((item) => item.id === serviceId).qty + 1);
    renderCart();
  }
  if (action === 'decrease') {
    const item = getCart().find((item) => item.id === serviceId);
    if (item) {
      updateCartQty(serviceId, item.qty - 1);
      renderCart();
    }
  }
  if (action === 'remove') {
    removeFromCart(serviceId);
    renderCart();
  }
});

payNowBtn.addEventListener('click', openPaymentModal);
printBillBtn.addEventListener('click', printBill);
clearCartBtn.addEventListener('click', () => {
  clearCart();
  renderCart();
  showToast('Cart cleared');
});
closePaymentModal.addEventListener('click', closeModal);
confirmPaymentBtn.addEventListener('click', completePayment);
paymentModal.addEventListener('click', (event) => {
  if (event.target === paymentModal) closeModal();
});

document.addEventListener('DOMContentLoaded', () => {
  renderServices();
  renderCart();
});
