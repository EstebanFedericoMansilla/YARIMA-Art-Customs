// ===== COLECCIÓN YARIMA =====
// Datos de ejemplo 'Artísticos'
const productos = [
    {
        id: 1,
        name: "Nebula Jacket",
        category: "caperas",
        price: 45, // Precio en USD para simplificar referencial internacional
        description: "Denim intervenido con acrílicos textiles. Motivos cósmicos abstractos.",
        emoji: "🎨"
    },
    {
        id: 2,
        name: "Floral Chaos",
        category: "zapatillas",
        price: 35,
        description: "Sneakers clásicos reinventados con flora tropical de Margarita.",
        emoji: "�"
    },
    {
        id: 3,
        name: "Raw Canvas",
        category: "caperas",
        price: 50,
        description: "Estilo minimalista industrial. Trazos fuertes y decisivos.",
        emoji: "🧥"
    },
    {
        id: 4,
        name: "Urban Soul",
        category: "zapatillas",
        price: 40,
        description: "Inspirado en el street art de Caracas. Colores neón sobre blanco.",
        emoji: "👟"
    },
    {
        id: 5,
        name: "Sunset Gradient",
        category: "caperas",
        price: 48,
        description: "Capturando los atardeceres de Juan Griego en una pieza textil.",
        emoji: "�"
    },
    {
        id: 6,
        name: "Midnight Blooms",
        category: "zapatillas",
        price: 38,
        description: "Elegancia nocturna. Flores oscuras sobre fondo negro.",
        emoji: "🌑"
    }
];

let carrito = JSON.parse(localStorage.getItem('yarima_cart')) || [];

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', () => {
    renderGrid();
    initInteractions();
    updateCartDisplay();
});

// ===== RENDERIZADO ARTÍSTICO =====
function renderGrid(filter = 'all') {
    const grid = document.getElementById('productosGrid');
    const filtered = filter === 'all'
        ? productos
        : productos.filter(p => p.category === filter);

    grid.innerHTML = filtered.map(p => `
        <article class="art-card" onclick="openProduct(${p.id})">
            <div class="art-image-wrapper">
                <div class="art-placeholder">${p.emoji}</div>
            </div>
            <div class="art-info">
                <div>
                    <h3 class="art-title">${p.name}</h3>
                    <span class="art-category">${p.category}</span>
                </div>
                <div class="art-price">$${p.price}</div>
            </div>
        </article>
    `).join('');
}

// ===== INTERACCIONES =====
function initInteractions() {
    // Filtros
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderGrid(e.target.dataset.filter);
        });
    });

    // Carrito Sidebar
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');

    document.getElementById('cartBtn').addEventListener('click', () => {
        sidebar.classList.add('open');
        overlay.classList.add('active');
        renderCartItems();
    });

    const closeCart = () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
    };

    document.getElementById('closeCart').addEventListener('click', closeCart);
    overlay.addEventListener('click', closeCart);

    // Checkout Flow
    document.getElementById('checkoutBtn').addEventListener('click', () => {
        if (carrito.length === 0) return alert("Tu cesta está vacía.");
        closeCart();
        document.getElementById('checkoutModal').classList.add('active');
    });

    document.getElementById('closeCheckout').addEventListener('click', () => {
        document.getElementById('checkoutModal').classList.remove('active');
    });

    // Close Checkout Modal on Click Outside
    document.getElementById('checkoutModal').addEventListener('click', (e) => {
        if (e.target === document.getElementById('checkoutModal')) {
            document.getElementById('checkoutModal').classList.remove('active');
        }
    });

    document.getElementById('confirmOrderBtn').addEventListener('click', processOrderToWhatsApp);
}

// ===== LÓGICA DEL CARRITO =====
function addToCart(id) {
    const product = productos.find(p => p.id === id);
    const existing = carrito.find(i => i.id === id);

    if (existing) {
        existing.qty++;
    } else {
        carrito.push({ ...product, qty: 1 });
    }

    saveCart();
    updateCartDisplay();
    // Abrir carrito automáticamente para feedback visual elegante
    document.getElementById('cartBtn').click();
    document.getElementById('productModal').classList.remove('active');
}

function removeFromCart(id) {
    carrito = carrito.filter(i => i.id !== id);
    saveCart();
    renderCartItems();
    updateCartDisplay();
}

function saveCart() {
    localStorage.setItem('yarima_cart', JSON.stringify(carrito));
}

function updateCartDisplay() {
    const count = carrito.reduce((sum, i) => sum + i.qty, 0);
    document.getElementById('cartCount').textContent = count;
}

function renderCartItems() {
    const container = document.getElementById('cartItems');
    let total = 0;

    if (carrito.length === 0) {
        container.innerHTML = '<p style="opacity:0.5; padding:2rem; text-align:center;">Tu cesta está vacía.</p>';
        document.getElementById('cartTotal').textContent = "$0.00";
        return;
    }

    container.innerHTML = carrito.map(item => {
        total += item.price * item.qty;
        return `
        <div class="cart-item">
            <div class="c-item-img">${item.emoji}</div>
            <div class="c-item-info">
                <div class="c-item-title">${item.name}</div>
                <div class="c-item-price">$${item.price} x ${item.qty}</div>
                <button class="c-item-remove" onclick="removeFromCart(${item.id})">Quitar</button>
            </div>
        </div>
        `;
    }).join('');

    document.getElementById('cartTotal').textContent = "$" + total.toFixed(2);
}

// ===== PRODUCT MODAL =====
function openProduct(id) {
    const p = productos.find(x => x.id === id);
    const modal = document.getElementById('productModal');
    const body = document.getElementById('productModalBody');

    // Layout minimal para el producto
    body.innerHTML = `
        <div style="background:#f9f9f9; display:flex; align-items:center; justify-content:center; font-size:5rem;">
            ${p.emoji}
        </div>
        <div style="padding: 2rem;">
            <p style="text-transform:uppercase; letter-spacing:0.1em; font-size:0.8rem; margin-bottom:1rem; color:#666;">${p.category}</p>
            <h2 style="font-family:var(--font-serif); font-size:3rem; line-height:1; margin-bottom:1.5rem;">${p.name}</h2>
            <p style="font-size:1.5rem; margin-bottom:2rem; font-weight:500;">$${p.price}</p>
            <p style="margin-bottom:3rem; line-height:1.8; opacity:0.8;">${p.description}</p>
            <button onclick="addToCart(${p.id})" style="width:100%; background:#111; color:#fff; padding:1.5rem; text-transform:uppercase; letter-spacing:0.2em;">
                Añadir a la Cesta
            </button>
        </div>
    `;

    // Crear estilo grid on the fly para el modal
    body.style.display = 'grid';
    body.style.gridTemplateColumns = '1fr 1fr';
    body.style.gap = '4rem';

    if (window.innerWidth < 768) {
        body.style.gridTemplateColumns = '1fr';
    }

    modal.classList.add('active');

    // Close logic
    document.getElementById('closeProduct').onclick = () => {
        modal.classList.remove('active');
    };

    // Close on Click Outside for Product Modal
    modal.onclick = (e) => {
        // Obtenemos el contenedor interno para saber si el click fue fuera
        const content = document.querySelector('.viewer-content');
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    };
}

// ===== WHATSAPP ORDER GENERATOR =====
function processOrderToWhatsApp() {
    const selectedPayment = document.querySelector('input[name="payment"]:checked');

    if (!selectedPayment) {
        alert("Por favor selecciona un método de pago.");
        return;
    }

    const paymentMethod = selectedPayment.value;
    const paymentLabels = {
        'pago_movil': 'Pago Móvil (Bs)',
        'zelle': 'Zelle (USD)',
        'binance': 'Binance (USDT)',
        'paypal': 'PayPal',
        'efectivo': 'Efectivo (Margarita)'
    };

    let message = `Hola Yarima! 👋 Quiero hacer un pedido:\n\n`;

    carrito.forEach(item => {
        message += `▫️ ${item.name} (x${item.qty}) - $${item.price * item.qty}\n`;
    });

    const total = carrito.reduce((sum, i) => sum + (i.price * i.qty), 0);

    message += `\n💰 *Total Estimado: $${total}*\n`;
    message += `💳 Método de Pago: *${paymentLabels[paymentMethod]}*\n\n`;
    message += `Quedo atento/a para coordinar el pago y el envío. Gracias!`;

    // Reemplaza con el número real de Yarima
    const phone = "5491112345678";

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
}
