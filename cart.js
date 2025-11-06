// Cart functionality using localStorage
class ShoppingCart {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('damishades_cart')) || [];
        this.updateCartCount();
    }

    addItem(product, size = null, color = null) {
        // Create a unique key for the product variant
        const variantKey = `${product.id}-${size || 'default'}-${color || 'default'}`;
        const existingItem = this.cart.find(item => item.variantKey === variantKey);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                ...product,
                quantity: 1,
                variantKey,
                selectedSize: size,
                selectedColor: color
            });
        }
        this.saveCart();
        this.updateCartCount();
        const variantInfo = (size && color) ? ` (${size}, ${color})` : '';
        this.showNotification(`${product.name}${variantInfo} added to cart!`);
    }

    removeItem(variantKey) {
        this.cart = this.cart.filter(item => item.variantKey !== variantKey);
        this.saveCart();
        this.updateCartCount();
    }

    updateQuantity(variantKey, quantity) {
        const item = this.cart.find(item => item.variantKey === variantKey);
        if (item) {
            item.quantity = Math.max(0, quantity);
            if (item.quantity === 0) {
                this.removeItem(variantKey);
            } else {
                this.saveCart();
            }
        }
    }

    getTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getItemCount() {
        return this.cart.reduce((count, item) => count + item.quantity, 0);
    }

    saveCart() {
        localStorage.setItem('damishades_cart', JSON.stringify(this.cart));
    }

    updateCartCount() {
        const count = this.getItemCount();
        const cartCountElements = document.querySelectorAll('#cart-count');
        cartCountElements.forEach(element => {
            element.textContent = `(${count})`;
        });
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    clearCart() {
        this.cart = [];
        this.saveCart();
        this.updateCartCount();
    }
}

// Initialize cart
const cart = new ShoppingCart();

// Product data (in a real app, this would come from a database)
const products = [
    {
        id: 1,
        name: 'Mags Shades',
        price: 45.99,
        image: '8471d380c745e0c4a45ecb4336877f4a.jpg',
        description: 'Premium mags shades available in different colors with the best quality.',
        sizes: ['Small', 'Medium', 'Large'],
        colors: ['Black', 'Brown', 'Blue', 'Green']
    },
    {
        id: 2,
        name: 'Boss Shades',
        price: 52.99,
        image: '927f04ddc21f47aabcf25f95774deaa5.jpg',
        description: 'Premium boss shades available in different colors with the best quality.',
        sizes: ['Small', 'Medium', 'Large'],
        colors: ['Black', 'Silver', 'Gold', 'Rose Gold']
    },
    {
        id: 3,
        name: 'Pros Shades',
        price: 38.99,
        image: 'a01d26a0924576a5ac6f3dcc8be61b0c.jpg',
        description: 'Premium pros shades available in different colors with the best quality.',
        sizes: ['Small', 'Medium', 'Large'],
        colors: ['Black', 'White', 'Red', 'Navy']
    },
    {
        id: 4,
        name: 'Shads Shades',
        price: 41.99,
        image: 'cfefb880193565e6ce846b3f8c56026b.jpg',
        description: 'Premium shads shades available in different colors with the best quality.',
        sizes: ['Small', 'Medium', 'Large'],
        colors: ['Black', 'Gray', 'Purple', 'Teal']
    }
];

// Make cart globally available
window.ShoppingCart = ShoppingCart;
window.cart = cart;
window.products = products;
