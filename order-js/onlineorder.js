const CART_STORAGE_KEY = 'scoobys-cafe-cart';
const DELIVERY_FEE = 400;

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
    } catch (error) {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function formatCurrency(amount) {
    return `Rs:${amount.toFixed(2)}`;
}

function parsePrice(priceText) {
    // Handles both "Rs:" and "RS:" (case-insensitive) and commas
    const normalized = (priceText || '').replace(/,/g, '').replace(/rs:/i, '');
    const match = normalized.match(/(\d+(?:\.\d+)?)/);
    return match ? Number(match[1]) : 0;
}

function getProductFromCard(button) {
    const card = button.closest('.dashboard-card');
    if (!card) return null;

    const titleElement = card.querySelector('h4');
    if (!titleElement) return null;

    // Get the text node (name) — everything before the <span>
    const nameNode = Array.from(titleElement.childNodes).find(
        (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()
    );
    const name = nameNode ? nameNode.textContent.trim() : titleElement.firstChild.textContent.trim();

    const priceSpan = titleElement.querySelector('span');
    const price = parsePrice(priceSpan ? priceSpan.textContent : '0');

    const imageElement = card.querySelector('.card-image');

    if (!name) return null;

    return {
        name,
        price,
        image: imageElement ? imageElement.getAttribute('src') : '',
        quantity: 1,
    };
}

function addToCart(product) {
    const cart = getCart();
    const existingItem = cart.find((item) => item.name === product.name);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push(product);
    }

    saveCart(cart);
    renderCart();

    // Visual feedback on the button
    const buttons = document.querySelectorAll('.addtocart');
    buttons.forEach((btn) => {
        const card = btn.closest('.dashboard-card');
        if (!card) return;
        const h4 = card.querySelector('h4');
        const nameNode = Array.from(h4.childNodes).find(
            (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()
        );
        const btnName = nameNode ? nameNode.textContent.trim() : '';
        if (btnName === product.name) {
            const original = btn.textContent;
            btn.textContent = 'Added ✓';
            btn.style.background = '#28a745';
            setTimeout(() => {
                btn.textContent = original;
                btn.style.background = '#15B5BE';
            }, 900);
        }
    });
}

function updateCartBadge(cart) {
    const cartLabel = document.querySelector('.label-cart');
    if (!cartLabel) return;

    let badge = cartLabel.querySelector('.cart-badge');
    if (!badge) {
        badge = document.createElement('span');
        badge.className = 'cart-badge';
        cartLabel.appendChild(badge);
    }

    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    badge.textContent = totalItems;
    badge.style.display = totalItems > 0 ? 'inline-flex' : 'none';
}

function renderCart() {
    const cart = getCart();
    updateCartBadge(cart);

    const orderWrapper = document.querySelector('.dashboard-order .order-wrapper');
    const totalsContainer = document.querySelector('.dashboard-order .order-total');

    if (!orderWrapper || !totalsContainer) return;

    // Render cart items or empty message
    if (cart.length === 0) {
        orderWrapper.innerHTML = '<p class="empty-cart">Your cart is empty. Add items from the menu to continue.</p>';
    } else {
        orderWrapper.innerHTML = cart.map((item) => {
            const lineTotal = item.price * item.quantity;
            return `
                <div class="order-card" data-name="${item.name}">
                    <img class="order-image" src="${item.image}" alt="${item.name}" onerror="this.style.background='#ddd'">
                    <div class="order-detail">
                        <p>${item.name}</p>
                        <button type="button" class="cart-remove" data-name="${item.name}">Remove</button>
                        <input type="number" min="1" value="${item.quantity}" class="cart-quantity" data-name="${item.name}">
                    </div>
                    <h4 class="order-price">${formatCurrency(lineTotal)}</h4>
                </div>
            `;
        }).join('');
    }

    // Always recalculate totals based on actual cart state
    const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    const deliveryFee = subtotal > 0 ? DELIVERY_FEE : 0;
    const total = subtotal + deliveryFee;

    // Update the spans inside .order-total paragraphs
    const amountFields = totalsContainer.querySelectorAll('p span');
    if (amountFields[0]) amountFields[0].textContent = '\u00a0' + formatCurrency(subtotal);
    if (amountFields[1]) amountFields[1].textContent = '\u00a0' + formatCurrency(deliveryFee);
    if (amountFields[2]) amountFields[2].textContent = '\u00a0' + formatCurrency(total);
}

function updateCartQuantity(name, quantity) {
    const cart = getCart();
    const item = cart.find((cartItem) => cartItem.name === name);
    if (!item) return;

    if (quantity < 1) {
        removeCartItem(name);
        return;
    }

    item.quantity = quantity;
    saveCart(cart);
    renderCart();
}

function removeCartItem(name) {
    const cart = getCart().filter((item) => item.name !== name);
    saveCart(cart);
    renderCart();
}

function wireCartButtons() {
    // Add to cart buttons
    document.querySelectorAll('.addtocart').forEach((button) => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const product = getProductFromCard(button);
            if (product) {
                addToCart(product);
            }
        });
    });

    // Quantity input (delegated)
    document.addEventListener('input', (event) => {
        const target = event.target;
        if (!target.classList.contains('cart-quantity')) return;

        const quantity = Number(target.value);
        if (Number.isNaN(quantity) || quantity < 1) {
            target.value = '1';
            updateCartQuantity(target.dataset.name, 1);
            return;
        }
        updateCartQuantity(target.dataset.name, quantity);
    });

    // Remove button (delegated)
    document.addEventListener('click', (event) => {
        const target = event.target;
        if (!target.classList.contains('cart-remove')) return;
        removeCartItem(target.dataset.name);
    });
}

function openpopup() {
    const popup = document.getElementById('popup');
    if (popup) {
        popup.classList.add('open-popup');
        saveCart([]);
        renderCart();
    }
}

function closepopup() {
    const popup = document.getElementById('popup');
    if (popup) {
        popup.classList.remove('open-popup');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    wireCartButtons();
    renderCart(); // This will set totals to Rs:0.00 on load if cart is empty
});