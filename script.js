// Enhanced JavaScript functionality for DAMISHADES website
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all features
    initializeProductFeatures();
    initializeSearchAndFilters();
    initializeModals();
    initializeWishlist();
    initializeRecentlyViewed();
    initializeDarkMode();
    initializeAnimations();
    initializeLazyLoading();
    initializeNewsletter();

    console.log('DAMISHADES enhanced features loaded');
});

// Product data for enhanced functionality
const products = [
    {
        id: 1,
        name: 'Mags Shades',
        price: 45.99,
        category: 'mags',
        image: '8471d380c745e0c4a45ecb4336877f4a.jpg',
        rating: 5,
        reviews: 24,
        description: 'Premium mags shades available in different colors with the best quality. Perfect for everyday wear and special occasions.',
        sizes: ['Small', 'Medium', 'Large'],
        colors: ['Black', 'Brown', 'Blue', 'Green']
    },
    {
        id: 2,
        name: 'Boss Shades',
        price: 52.99,
        category: 'boss',
        image: '927f04ddc21f47aabcf25f95774deaa5.jpg',
        rating: 4,
        reviews: 18,
        description: 'Premium boss shades available in different colors with the best quality. Designed for the modern professional.',
        sizes: ['Small', 'Medium', 'Large'],
        colors: ['Black', 'Silver', 'Gold', 'Rose Gold']
    },
    {
        id: 3,
        name: 'Pros Shades',
        price: 38.99,
        category: 'pros',
        image: 'a01d26a0924576a5ac6f3dcc8be61b0c.jpg',
        rating: 5,
        reviews: 31,
        description: 'Premium pros shades available in different colors with the best quality. Ideal for outdoor activities and sports.',
        sizes: ['Small', 'Medium', 'Large'],
        colors: ['Black', 'White', 'Red', 'Navy']
    },
    {
        id: 4,
        name: 'Shads Shades',
        price: 41.99,
        category: 'shads',
        image: 'cfefb880193565e6ce846b3f8c56026b.jpg',
        rating: 4,
        reviews: 15,
        description: 'Premium shads shades available in different colors with the best quality. Stylish and comfortable for all-day wear.',
        sizes: ['Small', 'Medium', 'Large'],
        colors: ['Black', 'Gray', 'Purple', 'Teal']
    }
];

// Product Features
function initializeProductFeatures() {
    // Add to cart functionality with variants
    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = parseInt(button.closest('.product-item')?.getAttribute('data-id') ||
                                 button.getAttribute('data-product-id'));
            const product = products.find(p => p.id === productId);
            if (product) {
                // Get selected size and color
                const sizeSelect = document.querySelector(`.size-select[data-product-id="${productId}"]`);
                const colorSelect = document.querySelector(`.color-select[data-product-id="${productId}"]`);
                const selectedSize = sizeSelect ? sizeSelect.value : null;
                const selectedColor = colorSelect ? colorSelect.value : null;

                // Validate selections if variants exist
                if (product.sizes && product.sizes.length > 0 && (!selectedSize || selectedSize === '')) {
                    showNotification('Please select a size.', 'error');
                    return;
                }
                if (product.colors && product.colors.length > 0 && (!selectedColor || selectedColor === '')) {
                    showNotification('Please select a color.', 'error');
                    return;
                }

                cart.addItem(product, selectedSize, selectedColor);
                showNotification(`${product.name} added to cart!`, 'success');
            }
        });
    });

    // Compare functionality
    document.querySelectorAll('.compare-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = parseInt(button.getAttribute('data-product-id'));
            toggleCompare(productId);
        });
    });
}

// Search and Filter Functionality
function initializeSearchAndFilters() {
    const searchInput = document.getElementById('product-search');
    const searchBtn = document.getElementById('search-btn');
    const sortSelect = document.getElementById('sort-select');
    const filterToggle = document.getElementById('filter-toggle');
    const filterPanel = document.getElementById('filter-panel');

    // Search functionality
    if (searchInput && searchBtn) {
        searchBtn.addEventListener('click', () => filterProducts());
        searchInput.addEventListener('input', () => filterProducts());
    }

    // Sort functionality
    if (sortSelect) {
        sortSelect.addEventListener('change', () => sortProducts());
    }

    // Filter toggle
    if (filterToggle && filterPanel) {
        filterToggle.addEventListener('click', () => {
            filterPanel.classList.toggle('show');
        });
    }

    // Price range filters
    const minPriceInput = document.getElementById('min-price');
    const maxPriceInput = document.getElementById('max-price');
    const minPriceDisplay = document.getElementById('min-price-display');
    const maxPriceDisplay = document.getElementById('max-price-display');

    if (minPriceInput && maxPriceInput) {
        minPriceInput.addEventListener('input', () => {
            minPriceDisplay.textContent = `$${minPriceInput.value}`;
            filterProducts();
        });
        maxPriceInput.addEventListener('input', () => {
            maxPriceDisplay.textContent = `$${maxPriceInput.value}`;
            filterProducts();
        });
    }

    // Category filters
    document.querySelectorAll('#filter-panel input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', () => filterProducts());
    });
}

function filterProducts() {
    const searchTerm = document.getElementById('product-search')?.value.toLowerCase() || '';
    const minPrice = parseFloat(document.getElementById('min-price')?.value) || 0;
    const maxPrice = parseFloat(document.getElementById('max-price')?.value) || 60;
    const selectedCategories = Array.from(document.querySelectorAll('#filter-panel input[type="checkbox"]:checked'))
        .map(cb => cb.value);

    const productItems = document.querySelectorAll('.product-item');

    productItems.forEach(item => {
        const name = item.querySelector('h2').textContent.toLowerCase();
        const price = parseFloat(item.getAttribute('data-price'));
        const category = item.getAttribute('data-category');

        const matchesSearch = name.includes(searchTerm);
        const matchesPrice = price >= minPrice && price <= maxPrice;
        const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(category);

        if (matchesSearch && matchesPrice && matchesCategory) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function sortProducts() {
    const sortValue = document.getElementById('sort-select').value;
    const productList = document.querySelector('.product-list');
    const productItems = Array.from(document.querySelectorAll('.product-item'));

    productItems.sort((a, b) => {
        const priceA = parseFloat(a.getAttribute('data-price'));
        const priceB = parseFloat(b.getAttribute('data-price'));
        const nameA = a.querySelector('h2').textContent.toLowerCase();
        const nameB = b.querySelector('h2').textContent.toLowerCase();

        switch (sortValue) {
            case 'price-low':
                return priceA - priceB;
            case 'price-high':
                return priceB - priceA;
            case 'name':
                return nameA.localeCompare(nameB);
            default:
                return 0;
        }
    });

    productItems.forEach(item => productList.appendChild(item));
}

// Modal Functionality
function initializeModals() {
    // Quick view modal
    document.querySelectorAll('.quick-view-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = parseInt(button.getAttribute('data-product-id'));
            openQuickViewModal(productId);
        });
    });

    // Close modal
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal') || e.target.classList.contains('close-modal')) {
            closeModal();
        }
    });
}

function openQuickViewModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const modal = document.getElementById('quick-view-modal');
    const modalImage = document.getElementById('modal-product-image');
    const modalTitle = document.getElementById('modal-product-title');
    const modalStars = document.getElementById('modal-stars');
    const modalRatingCount = document.getElementById('modal-rating-count');
    const modalPrice = document.getElementById('modal-price');
    const modalDescription = document.getElementById('modal-description');

    modalImage.src = product.image;
    modalImage.alt = product.name;
    modalTitle.textContent = product.name;
    modalStars.textContent = '★'.repeat(product.rating) + '☆'.repeat(5 - product.rating);
    modalRatingCount.textContent = `(${product.reviews} reviews)`;
    modalPrice.textContent = `$${product.price}`;
    modalDescription.textContent = product.description;

    modal.classList.add('show');
    addToRecentlyViewed(product);
}

function closeModal() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('show');
    });
}

// Wishlist Functionality
function initializeWishlist() {
    document.querySelectorAll('.wishlist-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = parseInt(button.getAttribute('data-product-id'));
            toggleWishlist(productId, button);
        });
    });

    // Load wishlist from localStorage
    loadWishlist();
}

function toggleWishlist(productId, button) {
    const wishlist = JSON.parse(localStorage.getItem('damishades_wishlist') || '[]');
    const index = wishlist.indexOf(productId);

    if (index > -1) {
        wishlist.splice(index, 1);
        button.innerHTML = '<i class="far fa-heart"></i>';
        button.classList.remove('active');
        showNotification('Removed from wishlist', 'info');
    } else {
        wishlist.push(productId);
        button.innerHTML = '<i class="fas fa-heart"></i>';
        button.classList.add('active');
        showNotification('Added to wishlist!', 'success');
    }

    localStorage.setItem('damishades_wishlist', JSON.stringify(wishlist));
}

function loadWishlist() {
    const wishlist = JSON.parse(localStorage.getItem('damishades_wishlist') || '[]');
    document.querySelectorAll('.wishlist-btn').forEach(button => {
        const productId = parseInt(button.getAttribute('data-product-id'));
        if (wishlist.includes(productId)) {
            button.innerHTML = '<i class="fas fa-heart"></i>';
            button.classList.add('active');
        }
    });
}

// Recently Viewed
function initializeRecentlyViewed() {
    // Load recently viewed on page load
    loadRecentlyViewed();
}

function addToRecentlyViewed(product) {
    const recentlyViewed = JSON.parse(localStorage.getItem('damishades_recently_viewed') || '[]');
    const index = recentlyViewed.findIndex(p => p.id === product.id);

    if (index > -1) {
        recentlyViewed.splice(index, 1);
    }

    recentlyViewed.unshift(product);
    if (recentlyViewed.length > 5) {
        recentlyViewed.pop();
    }

    localStorage.setItem('damishades_recently_viewed', JSON.stringify(recentlyViewed));
    updateRecentlyViewedUI(recentlyViewed);
}

function loadRecentlyViewed() {
    const recentlyViewed = JSON.parse(localStorage.getItem('damishades_recently_viewed') || '[]');
    updateRecentlyViewedUI(recentlyViewed);
}

function updateRecentlyViewedUI(recentlyViewed) {
    const container = document.getElementById('recently-viewed-list');
    if (!container) return;

    container.innerHTML = '';

    recentlyViewed.forEach(product => {
        const item = document.createElement('div');
        item.className = 'recently-viewed-item';
        item.innerHTML = `
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            <h4>${product.name}</h4>
        `;
        item.addEventListener('click', () => openQuickViewModal(product.id));
        container.appendChild(item);
    });
}

// Dark Mode
function initializeDarkMode() {
    const toggle = document.createElement('button');
    toggle.className = 'dark-mode-toggle';
    toggle.innerHTML = '<i class="fas fa-moon"></i>';
    toggle.title = 'Toggle Dark Mode';
    document.body.appendChild(toggle);

    // Load saved preference
    if (localStorage.getItem('damishades_dark_mode') === 'true') {
        document.body.classList.add('dark-mode');
        toggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    toggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('damishades_dark_mode', isDark);
        toggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    });
}

// Animations
function initializeAnimations() {
    // Intersection Observer for scroll animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.product-item, .about-card, .contact-us').forEach(el => {
        observer.observe(el);
    });
}

// Lazy Loading
function initializeLazyLoading() {
    const images = document.querySelectorAll('img[loading="lazy"]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.classList.add('lazy-loaded');
                observer.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

// Newsletter
function initializeNewsletter() {
    const newsletterForm = document.querySelector('.newsletter');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = newsletterForm.querySelector('input').value;
            if (email) {
                showNotification('Thank you for subscribing!', 'success');
                newsletterForm.reset();
            }
        });
    }
}

// Cart functionality (enhanced)
function addToCart(product) {
    const cart = JSON.parse(localStorage.getItem('damishades_cart') || '[]');
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    localStorage.setItem('damishades_cart', JSON.stringify(cart));
    updateCartCount();
}

// Compare functionality
function toggleCompare(productId) {
    const compare = JSON.parse(localStorage.getItem('damishades_compare') || '[]');
    const index = compare.indexOf(productId);

    if (index > -1) {
        compare.splice(index, 1);
        showNotification('Removed from comparison', 'info');
    } else {
        if (compare.length >= 4) {
            showNotification('Maximum 4 products can be compared', 'error');
            return;
        }
        compare.push(productId);
        showNotification('Added to comparison!', 'success');
    }

    localStorage.setItem('damishades_compare', JSON.stringify(compare));
}

// Utility functions
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('damishades_cart') || '[]');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    // Update cart count in header if exists
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('show');
    }, 100);

    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Initialize cart count on load
updateCartCount();
