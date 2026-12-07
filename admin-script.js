let products = [];
let currentEditId = null;

// Load products when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    setupEventListeners();
});

// Load products from JSON file
async function loadProducts() {
    try {
        const response = await fetch('products.json');
        const data = await response.json();
        products = data.products;
        displayProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        alert('Error loading products. Please check if products.json exists.');
    }
}

// Display products in admin table
function displayProducts(filteredProducts = products) {
    const tbody = document.getElementById('products-tbody');
    tbody.innerHTML = '';
    
    filteredProducts.forEach(product => {
        const row = createProductRow(product);
        tbody.appendChild(row);
    });
}

// Create product row for admin table
function createProductRow(product) {
    const row = document.createElement('tr');
    
    // Stock status
    let stockStatus = 'In Stock';
    let stockClass = 'status-in-stock';
    
    if (product.stock === 0) {
        stockStatus = 'Out of Stock';
        stockClass = 'status-out-of-stock';
    } else if (product.stock <= 5) {
        stockStatus = 'Low Stock';
        stockClass = 'status-low-stock';
    }
    
    row.innerHTML = `
        <td>${product.id}</td>
        <td><img src="${product.image}" alt="${product.name}" class="product-image-admin"></td>
        <td>${product.name}</td>
        <td>₹${product.price}</td>
        <td>${product.category}</td>
        <td>
            <input type="number" value="${product.stock}" class="stock-input" 
                   onchange="updateStock(${product.id}, this.value)" min="0">
        </td>
        <td><span class="status-badge ${stockClass}">${stockStatus}</span></td>
        <td>
            <label class="toggle-switch">
                <input type="checkbox" ${product.isActive ? 'checked' : ''} 
                       onchange="toggleActive(${product.id}, this.checked)">
                <span class="slider"></span>
            </label>
        </td>
        <td>
            <div class="action-buttons">
                <button class="edit-btn" onclick="editProduct(${product.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="delete-btn" onclick="deleteProduct(${product.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </td>
    `;
    
    return row;
}

// Setup event listeners
function setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('admin-search');
    searchInput.addEventListener('input', filterProducts);
    
    // Category filter
    const categoryFilter = document.getElementById('category-filter');
    categoryFilter.addEventListener('change', filterProducts);
    
    // Modal close
    const modal = document.getElementById('edit-modal');
    const closeBtn = document.querySelector('.close');
    
    closeBtn.addEventListener('click', closeModal);
    
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeModal();
        }
    });
    
    // Form submission
    const form = document.getElementById('product-form');
    form.addEventListener('submit', handleFormSubmit);
}

// Filter products based on search and category
function filterProducts() {
    const searchTerm = document.getElementById('admin-search').value.toLowerCase();
    const selectedCategory = document.getElementById('category-filter').value;
    
    let filtered = products;
    
    // Filter by search term
    if (searchTerm) {
        filtered = filtered.filter(product =>
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm)
        );
    }
    
    // Filter by category
    if (selectedCategory !== 'all') {
        filtered = filtered.filter(product => product.category === selectedCategory);
    }
    
    displayProducts(filtered);
}

// Update stock quantity
function updateStock(productId, newStock) {
    const product = products.find(p => p.id === productId);
    if (product) {
        product.stock = parseInt(newStock);
        product.inStock = product.stock > 0;
        
        // Refresh display to update stock status
        filterProducts();
        
        // Show save reminder
        showSaveReminder();
    }
}

// Toggle product active status
function toggleActive(productId, isActive) {
    const product = products.find(p => p.id === productId);
    if (product) {
        product.isActive = isActive;
        showSaveReminder();
    }
}

// Add new product
function addNewProduct() {
    currentEditId = null;
    document.getElementById('modal-title').textContent = 'Add New Product';
    clearForm();
    
    // Set default values for new product
    document.getElementById('product-active').checked = true;
    document.getElementById('product-rating').value = 4.0;
    document.getElementById('product-reviews').value = 0;
    document.getElementById('product-stock').value = 10;
    
    document.getElementById('edit-modal').style.display = 'block';
}

// Edit existing product
function editProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    currentEditId = productId;
    document.getElementById('modal-title').textContent = 'Edit Product';
    
    // Fill form with product data
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-category').value = product.category;
    document.getElementById('product-image').value = product.image;
    document.getElementById('product-description').value = product.description;
    document.getElementById('product-stock').value = product.stock;
    document.getElementById('product-rating').value = product.rating;
    document.getElementById('product-reviews').value = product.reviews;
    document.getElementById('product-active').checked = product.isActive;
    
    document.getElementById('edit-modal').style.display = 'block';
}

// Delete product
function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        products = products.filter(p => p.id !== productId);
        displayProducts();
        showSaveReminder();
    }
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('product-name').value,
        price: parseInt(document.getElementById('product-price').value),
        category: document.getElementById('product-category').value,
        image: document.getElementById('product-image').value,
        description: document.getElementById('product-description').value,
        stock: parseInt(document.getElementById('product-stock').value),
        rating: parseFloat(document.getElementById('product-rating').value),
        reviews: parseInt(document.getElementById('product-reviews').value),
        isActive: document.getElementById('product-active').checked
    };
    
    formData.inStock = formData.stock > 0;
    
    if (currentEditId) {
        // Update existing product
        const productIndex = products.findIndex(p => p.id === currentEditId);
        if (productIndex !== -1) {
            products[productIndex] = { ...products[productIndex], ...formData };
        }
    } else {
        // Add new product
        const newId = Math.max(...products.map(p => p.id), 0) + 1;
        const newProduct = { id: newId, ...formData };
        products.push(newProduct);
    }
    
    displayProducts();
    closeModal();
    showSaveReminder();
}

// Clear form
function clearForm() {
    document.getElementById('product-form').reset();
}

// Close modal
function closeModal() {
    document.getElementById('edit-modal').style.display = 'none';
    clearForm();
    currentEditId = null;
}

// Save products to JSON file (this will show the JSON data to copy)
function saveProducts() {
    const dataToSave = {
        products: products
    };
    
    const jsonString = JSON.stringify(dataToSave, null, 2);
    
    // Create a downloadable file
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    alert('Products saved! The products.json file has been downloaded. Replace the existing products.json file with this new one.');
}

// Show save reminder
function showSaveReminder() {
    const saveBtn = document.querySelector('.save-btn');
    saveBtn.style.background = '#e74c3c';
    saveBtn.style.animation = 'pulse 1s infinite';
    
    setTimeout(() => {
        saveBtn.style.background = '#27ae60';
        saveBtn.style.animation = 'none';
    }, 3000);
}

// Add CSS animation for save reminder
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
    }
`;
document.head.appendChild(style);
