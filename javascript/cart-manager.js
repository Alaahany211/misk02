// cart-manager.js
const CART_KEY = 'misk_cart';

function getCart() {
    const saved = localStorage.getItem(CART_KEY);
    return saved ? JSON.parse(saved) : [];
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
}

// تنظيف البيانات القديمة (إزالة shape والحقول غير المتوافقة)
function sanitizeCartData() {
    let cart = getCart();
    let changed = false;
    cart = cart.filter(item => {
        if (!item.productName) {
            changed = true;
            return false;
        }
        if (item.shape) {
            delete item.shape;
            changed = true;
        }
        if (!item.size) item.size = "غير محدد";
        if (!item.concentration) item.concentration = "غير محدد";
        if (item.price === undefined) item.price = 0;
        return true;
    });
    if (changed) saveCart(cart);
}

// دوال التحكم في التمرير والواتساب
function hideWhatsAppAndDisableScroll() {
    const waLink = document.querySelector('.fa-whatsapp-main')?.closest('a');
    if (waLink) waLink.style.display = 'none';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
}

function showWhatsAppAndEnableScroll() {
    const waLink = document.querySelector('.fa-whatsapp-main')?.closest('a');
    if (waLink) waLink.style.display = '';
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
}

// إضافة منتج
function addToCart(product) {
    let cart = getCart();
    cart.push({ id: Date.now() + Math.random(), ...product });
    saveCart(cart);
    renderCart();
    openCartSidebar();
    hideWhatsAppAndDisableScroll(); // تأكيد إضافي
}

function removeFromCart(itemId) {
    let cart = getCart();
    cart = cart.filter(item => item.id != itemId);
    saveCart(cart);
    renderCart();
}

function renderCart() {
    const container = document.getElementById('cartItemsList');
    const totalSpan = document.getElementById('cartTotalPrice');
    const countSpan = document.getElementById('cartCount');
    if (!container) return;

    const cart = getCart();
    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-cart">🛒 السلة فارغة</div>';
        if (totalSpan) totalSpan.innerText = '0 جنيه';
        if (countSpan) countSpan.innerText = '0';
        return;
    }

    let total = 0;
    let html = '';
    cart.forEach(item => {
        total += item.price || 0;
        html += `
            <div class="cart-item" data-id="${item.id}">
                <button class="remove-item" data-id="${item.id}"><i class="fas fa-trash-alt"></i></button>
                <div class="item-title">✨ ${item.productName}</div>
                <div class="item-details">📦 الحجم: ${item.size || 'غير محدد'}</div>
                <div class="item-details">⚖️ التركيز: ${item.concentration || 'غير محدد'}</div>
                <div class="item-price">💰 ${item.price ? item.price.toLocaleString() + ' جنيه' : 'يحدد لاحقاً'}</div>
            </div>
        `;
    });
    container.innerHTML = html;
    if (totalSpan) totalSpan.innerText = total === 0 ? 'يحدد لاحقاً' : total.toLocaleString() + ' جنيه';
    if (countSpan) countSpan.innerText = cart.length;

    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseFloat(btn.getAttribute('data-id'));
            removeFromCart(id);
        });
    });
}

function openCartSidebar() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    const floatingBtn = document.getElementById('floatingCartBtn');
    if (sidebar) sidebar.classList.add('open');
    if (overlay) overlay.classList.add('active');
    if (floatingBtn) floatingBtn.style.display = 'none';
    hideWhatsAppAndDisableScroll();
}

function closeCartSidebar() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    const floatingBtn = document.getElementById('floatingCartBtn');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('active');
    if (floatingBtn) floatingBtn.style.display = 'flex';
    showWhatsAppAndEnableScroll();
}

function initCart() {
    sanitizeCartData();   // تنظيف البيانات القديمة أولاً
    renderCart();
    const floatingBtn = document.getElementById('floatingCartBtn');
    const closeBtn = document.getElementById('closeCartBtn');
    const overlay = document.getElementById('cartOverlay');
    if (floatingBtn) floatingBtn.onclick = openCartSidebar;
    if (closeBtn) closeBtn.onclick = closeCartSidebar;
    if (overlay) overlay.onclick = closeCartSidebar;
    window.addEventListener('storage', () => renderCart());
    window.addEventListener('cartUpdated', () => renderCart());
}

// تصدير الدوال
window.getCart = getCart;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.renderCart = renderCart;
window.openCartSidebar = openCartSidebar;
window.closeCartSidebar = closeCartSidebar;
window.initCart = initCart;
window.hideWhatsAppAndDisableScroll = hideWhatsAppAndDisableScroll;
window.showWhatsAppAndEnableScroll = showWhatsAppAndEnableScroll;