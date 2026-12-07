// Product data - will be loaded from JSON file
let products = [];

// Load products from JSON file
async function loadProducts() {
    try {
        const response = await fetch('products.json');
        const data = await response.json();
        products = data.products.filter(product => product.isActive); // Only show active products
        console.log('Products loaded:', products.length);
        displayProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        // Fallback to hardcoded products if JSON fails
        loadFallbackProducts();
    }
}

// Fallback products in case JSON loading fails
function loadFallbackProducts() {
    products = [
        {
            id: 1,
            name: "Classic White Dress Shirt",
            price: 749,
            category: "formal",
            image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
            description: "Elegant white dress shirt perfect for formal occasions. Made from premium cotton with a tailored fit.",
            rating: 4.5,
            reviews: 128,
            stock: 25,
            inStock: true,
            isActive: true
        },
        // ... other fallback products
    ];
    displayProducts();
}

// Cart functionality
let cart = JSON.parse(localStorage.getItem('gizaCart')) || [];
let currentProduct = null;
let quantity = 1;

// Initialize the website
document.addEventListener('DOMContentLoaded', function() {
    loadProducts(); // Load products from JSON first
    updateCartCount();
    setupEventListeners();
    setupHeaderEffects(); // Add header scroll effects
});

// Setup header scroll effects
function setupHeaderEffects() {
    const header = document.querySelector('.header');
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            header.classList.add('scrolled');
            navbar.style.padding = '0.5rem 0';
        } else {
            header.classList.remove('scrolled');
            navbar.style.padding = '0.8rem 0';
        }
    });
    
    // Add logo click effect
    const logo = document.querySelector('.logo');
    logo.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Display products
function displayProducts(filter = 'all') {
    const productsGrid = document.getElementById('products-grid');
    const filteredProducts = filter === 'all' ? products : products.filter(product => product.category === filter);
    
    productsGrid.innerHTML = '';
    
    filteredProducts.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Create product card
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    // Add out-of-stock class if needed
    if (!product.inStock) {
        card.classList.add('out-of-stock');
    }
    
    card.onclick = () => openProductModal(product);
    
    const stars = '★'.repeat(Math.floor(product.rating)) + '☆'.repeat(5 - Math.floor(product.rating));
    
    // Stock status display
    const stockStatus = product.inStock 
        ? (product.stock <= 5 ? `<span class="low-stock">Only ${product.stock} left!</span>` : `<span class="in-stock">In Stock</span>`)
        : '<span class="out-of-stock-label">Out of Stock</span>';
    
    // Button text based on stock
    const buttonText = product.inStock ? 'Add to Cart' : 'Out of Stock';
    const buttonDisabled = product.inStock ? '' : 'disabled';
    
    card.innerHTML = `
        <img src="${product.image}" alt="${product.name}" class="product-image">
        <div class="product-info">
            <h3 class="product-name">${product.name}</h3>
            <p class="product-price">₹${product.price}</p>
            <p class="product-description">${product.description.substring(0, 100)}...</p>
            <div class="product-rating">
                <span class="stars">${stars}</span>
                <span class="rating-count">(${product.reviews})</span>
            </div>
            <div class="stock-info">${stockStatus}</div>
            <button class="add-to-cart" onclick="event.stopPropagation(); quickAddToCart(${product.id})" ${buttonDisabled}>
                ${buttonText}
            </button>
        </div>
    `;
    
    return card;
}

// Setup event listeners
function setupEventListeners() {
    // Filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            displayProducts(this.dataset.filter);
        });
    });
    
    // Mobile menu toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }
    
    // Modal close functionality
    const modal = document.getElementById('product-modal');
    const closeModal = document.querySelector('.close-modal');
    
    closeModal.addEventListener('click', function() {
        modal.style.display = 'none';
    });
    
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // Contact form submission
    const contactForm = document.querySelector('.contact-form');
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        alert('Thank you for your message! We will get back to you soon.');
        this.reset();
    });
    
    // Newsletter form submission
    const newsletterForm = document.querySelector('.newsletter-form');
    newsletterForm.addEventListener('submit', function(e) {
        e.preventDefault();
        alert('Thank you for subscribing to our newsletter!');
        this.reset();
    });
}

// Open product modal
function openProductModal(product) {
    currentProduct = product;
    quantity = 1;
    
    const modal = document.getElementById('product-modal');
    const modalImage = document.getElementById('modal-product-image');
    const modalName = document.getElementById('modal-product-name');
    const modalPrice = document.getElementById('modal-product-price');
    const modalDescription = document.getElementById('modal-product-description');
    const quantitySpan = document.getElementById('quantity');
    
    modalImage.src = product.image;
    modalImage.alt = product.name;
    modalName.textContent = product.name;
    modalPrice.textContent = product.price;
    modalDescription.textContent = product.description;
    quantitySpan.textContent = quantity;
    
    modal.style.display = 'block';
}

// Quantity controls
function increaseQuantity() {
    quantity++;
    document.getElementById('quantity').textContent = quantity;
}

function decreaseQuantity() {
    if (quantity > 1) {
        quantity--;
        document.getElementById('quantity').textContent = quantity;
    }
}

// Add to cart from modal
function addToCart() {
    if (!currentProduct) return;
    
    // Check if product is in stock
    if (!currentProduct.inStock) {
        alert('Sorry, this product is currently out of stock!');
        return;
    }
    
    const size = document.getElementById('size-select').value;
    const cartItem = {
        id: currentProduct.id,
        name: currentProduct.name,
        price: currentProduct.price,
        image: currentProduct.image,
        size: size,
        quantity: quantity
    };
    
    const existingItemIndex = cart.findIndex(item => 
        item.id === cartItem.id && item.size === cartItem.size
    );
    
    if (existingItemIndex > -1) {
        cart[existingItemIndex].quantity += cartItem.quantity;
    } else {
        cart.push(cartItem);
    }
    
    updateCartDisplay();
    updateCartCount();
    saveCart();
    
    // Close modal and show success
    document.getElementById('product-modal').style.display = 'none';
    showCartAnimation();
    
    alert('Product added to cart successfully!');
}

// Quick add to cart (from product card)
function quickAddToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    // Check if product is in stock
    if (!product.inStock) {
        alert('Sorry, this product is currently out of stock!');
        return;
    }
    
    const cartItem = {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        size: 'M', // Default size
        quantity: 1
    };
    
    const existingItemIndex = cart.findIndex(item => 
        item.id === cartItem.id && item.size === cartItem.size
    );
    
    if (existingItemIndex > -1) {
        cart[existingItemIndex].quantity += 1;
    } else {
        cart.push(cartItem);
    }
    
    updateCartDisplay();
    updateCartCount();
    saveCart();
    showCartAnimation();
    
    alert('Product added to cart successfully!');
}

// Toggle cart sidebar
function toggleCart() {
    const cartSidebar = document.getElementById('cart-sidebar');
    cartSidebar.classList.toggle('open');
    updateCartDisplay();
}

// Update cart display
function updateCartDisplay() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">Your cart is empty</p>';
        cartTotal.textContent = '0.00';
        return;
    }
    
    let total = 0;
    
    cart.forEach((item, index) => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${item.price}</div>
                <div class="cart-item-size">Size: ${item.size}</div>
                <div class="cart-item-quantity">
                    <button onclick="changeCartItemQuantity(${index}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeCartItemQuantity(${index}, 1)">+</button>
                    <button onclick="removeCartItem(${index})" class="remove-item">Remove</button>
                </div>
            </div>
        `;
        cartItems.appendChild(cartItem);
        total += item.price * item.quantity;
    });
    
    cartTotal.textContent = total.toFixed(2);
}

// Change cart item quantity
function changeCartItemQuantity(index, change) {
    cart[index].quantity += change;
    
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    
    updateCartDisplay();
    updateCartCount();
    saveCart();
}

// Remove cart item
function removeCartItem(index) {
    cart.splice(index, 1);
    updateCartDisplay();
    updateCartCount();
    saveCart();
}

// Update cart count
function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('gizaCart', JSON.stringify(cart));
}

// Show cart animation
function showCartAnimation() {
    const cartIcon = document.querySelector('.cart-icon');
    cartIcon.classList.add('bounce');
    setTimeout(() => {
        cartIcon.classList.remove('bounce');
    }, 600);
}

// Smooth scroll to products section
function scrollToProducts() {
    document.getElementById('products').scrollIntoView({
        behavior: 'smooth'
    });
}

// Search functionality
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.querySelector('.search-input');
    
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            searchProducts(searchTerm);
        });
    }
});

function searchProducts(searchTerm) {
    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );
    
    const productsGrid = document.getElementById('products-grid');
    productsGrid.innerHTML = '';
    
    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = '<p style="text-align: center; color: #666; grid-column: 1 / -1; padding: 2rem;">No products found matching your search.</p>';
        return;
    }
    
    filteredProducts.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Smooth scrolling for navigation links
document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.nav-menu a, .footer-section ul li a');
    
    navLinks.forEach(link => {
        if (link.getAttribute('href').startsWith('#')) {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    const headerHeight = document.querySelector('.header').offsetHeight;
                    const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
                    
                    window.scrollTo({
                        top: targetPosition - headerHeight - 20, // Add some extra padding
                        behavior: 'smooth'
                    });
                    
                    // Close mobile menu if open
                    const navMenu = document.querySelector('.nav-menu');
                    if (navMenu && navMenu.classList.contains('active')) {
                        navMenu.classList.remove('active');
                        const hamburger = document.querySelector('.hamburger');
                        if (hamburger) hamburger.classList.remove('active');
                    }
                }
            });
        }
    });
});

// Checkout functionality (placeholder)
document.addEventListener('DOMContentLoaded', function() {
    const checkoutBtn = document.querySelector('.checkout-btn');
    
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            if (cart.length === 0) {
                alert('Your cart is empty!');
                return;
            }
            
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
            
            const confirmation = confirm(`
                Order Summary:
                Items: ${itemCount}
                Total: ₹${total.toFixed(2)}
                
                Proceed to checkout?
            `);
            
            if (confirmation) {
                alert('Thank you for your order! You will be redirected to the payment page.');
                // Here you would typically redirect to a payment processor
                // For demo purposes, we'll clear the cart
                cart = [];
                updateCartDisplay();
                updateCartCount();
                saveCart();
                toggleCart();
            }
        });
    }
});

// Add animation on scroll
function isElementInViewport(el) {
    const rect = el.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

function handleScrollAnimation() {
    const elements = document.querySelectorAll('.product-card, .feature');
    elements.forEach(element => {
        if (isElementInViewport(element)) {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }
    });
    
    // Always ensure about content is visible
    const aboutContent = document.querySelector('.about-content');
    if (aboutContent) {
        aboutContent.style.opacity = '1';
        aboutContent.style.transform = 'translateY(0)';
    }
}

// Initialize scroll animations
document.addEventListener('DOMContentLoaded', function() {
    const elements = document.querySelectorAll('.product-card, .feature');
    elements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });
    
    // Make sure about content is visible
    const aboutContent = document.querySelector('.about-content');
    if (aboutContent) {
        aboutContent.style.opacity = '1';
        aboutContent.style.transform = 'translateY(0)';
    }
    
    window.addEventListener('scroll', handleScrollAnimation);
    handleScrollAnimation(); // Check initial state
});

// Mobile menu functionality
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            this.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close menu when clicking on a link
        const navLinks = document.querySelectorAll('.nav-menu a');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
});

// Add CSS for mobile menu
const mobileMenuCSS = `
    @media (max-width: 768px) {
        .nav-menu {
            position: fixed;
            left: -100%;
            top: 70px;
            flex-direction: column;
            background-color: white;
            width: 100%;
            text-align: center;
            transition: 0.3s;
            box-shadow: 0 10px 27px rgba(0, 0, 0, 0.05);
            padding: 2rem 0;
        }
        
        .nav-menu.active {
            left: 0;
        }
        
        .nav-menu li {
            margin: 1rem 0;
        }
        
        .hamburger.active span:nth-child(2) {
            opacity: 0;
        }
        
        .hamburger.active span:nth-child(1) {
            transform: translateY(8px) rotate(45deg);
        }
        
        .hamburger.active span:nth-child(3) {
            transform: translateY(-8px) rotate(-45deg);
        }
    }
`;

// Add the mobile menu CSS to the document
const style = document.createElement('style');
style.textContent = mobileMenuCSS;
document.head.appendChild(style);

// Simple highlight for about section
function highlightAboutSection() {
    const aboutSection = document.querySelector('#about');
    if (aboutSection) {
        aboutSection.classList.add('loaded');
    }
}

// Run on page load
document.addEventListener('DOMContentLoaded', function() {
    // Add simple highlight for about section
    setTimeout(function() {
        highlightAboutSection();
    }, 500);
});
