// --- Global State ---
let cart = [];
const TAX_RATE = 0.08; // 8% sales tax
const STORAGE_KEY = 'coffeeToyCart'; // Key for Local Storage

// --- DOM Elements ---
// Elements that might not exist on every page are handled in DOMContentLoaded
const messageBox = document.getElementById('message-box');
const checkoutModal = document.getElementById('checkout-modal');
const cartList = document.getElementById('cart-items-list');
const paymentForm = document.getElementById('payment-form');

let cartCountElement; // Will be set after dynamic creation

// --- Utility Functions ---
function showMessage(message, type = 'success') {
    if (!messageBox) return; // Stop if message box element isn't on the page
    messageBox.textContent = message;
    messageBox.style.backgroundColor = type === 'success' ? '#4CAF50' : '#f44336';
    messageBox.style.opacity = '1';
    
    setTimeout(() => {
        messageBox.style.opacity = '0';
    }, 3000);
}

function formatCurrency(amount) {
    return `$${amount.toFixed(2)}`;
}

// --- Local Storage Functions ---
function saveCart() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function loadCart() {
    const storedCart = localStorage.getItem(STORAGE_KEY);
    if (storedCart) {
        try {
            cart = JSON.parse(storedCart);
        } catch (e) {
            console.error("Error loading cart from storage:", e);
            cart = [];
        }
    }
}

// --- Cart Logic ---
window.addToCart = function(name, price) {
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ name, price, quantity: 1 });
    }
    
    saveCart(); 
    updateCartCount();
    showMessage(`${name} added to cart!`, 'success');
};

function updateCartCount() {
    // Ensure cartCountElement exists before updating
    if (!cartCountElement) {
         cartCountElement = document.getElementById('cart-count');
    }
    if (cartCountElement) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountElement.textContent = totalItems;
    }
}

function renderCart() {
    let subtotal = 0;
    cartList.innerHTML = ''; 
    
    if (cart.length === 0) {
        cartList.innerHTML = '<li style="justify-content:center; padding: 20px 0; color: #888;">Your cart is empty.</li>';
        document.getElementById('pay-now-btn').disabled = true;
    } else {
        document.getElementById('pay-now-btn').disabled = false;
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${item.name} (x${item.quantity})</span>
                <span>${formatCurrency(itemTotal)}</span>
            `;
            cartList.appendChild(li);
        });
    }
    
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;
    document.getElementById('cart-subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('cart-tax').textContent = formatCurrency(tax);
    document.getElementById('cart-total-final').textContent = formatCurrency(total);
}

// --- Modal Logic ---
window.openCheckoutModal = function() {
    if (checkoutModal) {
        renderCart();
        checkoutModal.style.display = 'flex';
    } else {
        // If checkout modal is not on the current page (e.g., about/contact)
        // Redirect to the menu page where the modal lives
        window.location.href = 'menu.html#checkout'; 
    }
};

window.closeCheckoutModal = function() {
    if (checkoutModal) {
        checkoutModal.style.display = 'none';
    }
};

// --- Payment Processing ---
function processPayment(event) {
    event.preventDefault(); 
    
    if (cart.length === 0) {
        showMessage("Cannot process empty cart!", 'error');
        closeCheckoutModal();
        return;
    }
    
    document.getElementById('pay-now-btn').textContent = "Processing...";
    document.getElementById('pay-now-btn').disabled = true;

    setTimeout(() => {
        const finalTotal = document.getElementById('cart-total-final').textContent;
        
        showMessage(`Payment successful! Total Paid: ${finalTotal}. Your order will be ready soon.`, 'success');
        
        // Clear the cart and Local Storage
        cart = [];
        localStorage.removeItem(STORAGE_KEY); 
        
        updateCartCount();
        document.getElementById('pay-now-btn').textContent = "PAY NOW";
        document.getElementById('pay-now-btn').disabled = false;
        paymentForm.reset();
        closeCheckoutModal();
    }, 2000); 
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    loadCart(); 

    // Create and insert the Cart display button in the navigation bar
    const nav = document.querySelector('nav');
    const cartDisplay = document.createElement('div');
    cartDisplay.id = 'nav-cart-display';
    cartDisplay.innerHTML = `<button class="order-btn" style="margin-top:0; padding: 10px 15px; font-size: 14px;" onclick="openCheckoutModal()">
        Cart <span id="cart-count">0</span>
    </button>`;
    
    const navLinks = document.querySelector('.nav-links');
    nav.insertBefore(cartDisplay, navLinks.nextSibling);
    
    updateCartCount(); 

    // Only attach payment listener if form exists (i.e., on menu.html)
    if (paymentForm) {
        paymentForm.addEventListener('submit', processPayment);
    }
    
    // Auto-highlight active nav link logic (kept only for index.html/menu.html internal scrolling)
    if (document.body.id === 'index-page' || document.body.id === 'menu-page') {
        const sections = document.querySelectorAll('section, header');
        const navLinksElements = document.querySelectorAll('.nav-link');
        const options = {
            root: null,
            rootMargin: '0px',
            threshold: 0.7
        };
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const currentId = entry.target.id;
                    navLinksElements.forEach(link => {
                        link.classList.remove('active');
                        // Use data-target to match the current section/header ID
                        if (link.getAttribute('data-target') === currentId) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }, options);
        sections.forEach(section => {
            observer.observe(section);
        });
    }
});