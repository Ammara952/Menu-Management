// Initial Data
const DEFAULT_CATEGORIES = ["Starters", "Main Course", "Desserts", "Drinks"];

const DEFAULT_MENU_ITEMS = [
    {
        id: "1",
        name: "Truffle Mushroom Arancini",
        description: "Crispy risotto balls filled with truffle-infused wild mushrooms and mozzarella.",
        price: 14.99,
        category: "Starters",
        image: "https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&q=80&w=800",
        available: true
    },
    {
        id: "2",
        name: "Pan-Seared Sea Bass",
        description: "Fresh sea bass served with lemon butter sauce and seasonal roasted vegetables.",
        price: 28.50,
        category: "Main Course",
        image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=800",
        available: true
    },
    {
        id: "3",
        name: "Classic Wagyu Burger",
        description: "Premium Wagyu beef patty, caramelized onions, truffle aioli on a brioche bun.",
        price: 19.99,
        category: "Main Course",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800",
        available: true
    },
    {
        id: "4",
        name: "Velvet Cheesecake",
        description: "Creamy New York style cheesecake with a berry compote and gold leaf.",
        price: 12.00,
        category: "Desserts",
        image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&q=80&w=800",
        available: true
    },
    {
        id: "5",
        name: "Signature Mocktail",
        description: "Refreshing blend of hibiscus, lime, mint, and soda water.",
        price: 8.50,
        category: "Drinks",
        image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=800",
        available: true
    },
    {
        id: "6",
        name: "Lobster Thermidor",
        description: "Fresh lobster meat cooked in a rich, creamy cognac sauce, topped with parmesan.",
        price: 45.00,
        category: "Main Course",
        image: "https://images.unsplash.com/photo-1559742811-8242895276c0?q=80&w=800&auto=format&fit=crop",
        available: true
    },
    {
        id: "7",
        name: "Saffron Infused Risotto",
        description: "Creamy arborio rice with premium Persian saffron and delicate peas.",
        price: 22.99,
        category: "Main Course",
        image: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&q=80&w=800",
        available: true
    },
    {
        id: "8",
        name: "Crispy Calamari",
        description: "Lightly battered squids served with a zesty lemon garlic aioli.",
        price: 16.50,
        category: "Starters",
        image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&q=80&w=800",
        available: true
    }
];

// LocalStorage Persistence Class
class MenuDB {
    constructor() {
        this.init();
    }

    init() {
        if (!localStorage.getItem('menuItems') || !localStorage.getItem('v6_update')) {
            localStorage.setItem('menuItems', JSON.stringify(DEFAULT_MENU_ITEMS));
            localStorage.setItem('v6_update', 'true'); // Final Force Update
        } else {
            const currentItems = JSON.parse(localStorage.getItem('menuItems'));
            const lobster = currentItems.find(i => i.name === 'Lobster Thermidor');
            if (lobster) {
                lobster.image = "https://images.unsplash.com/photo-1559742811-8242895276c0?q=80&w=800&auto=format&fit=crop";
                localStorage.setItem('menuItems', JSON.stringify(currentItems));
            }
        }
        if (!localStorage.getItem('categories')) {
            localStorage.setItem('categories', JSON.stringify(DEFAULT_CATEGORIES));
        }
        if (!localStorage.getItem('orders')) {
            localStorage.setItem('orders', JSON.stringify([]));
        }
        if (!localStorage.getItem('cart')) {
            localStorage.setItem('cart', JSON.stringify([]));
        }
    }

    // Menu Items
    getMenuItems() {
        return JSON.parse(localStorage.getItem('menuItems'));
    }

    saveMenuItems(items) {
        localStorage.setItem('menuItems', JSON.stringify(items));
    }

    addMenuItem(item) {
        const items = this.getMenuItems();
        item.id = Date.now().toString();
        items.push(item);
        this.saveMenuItems(items);
        return item;
    }

    updateMenuItem(updatedItem) {
        const items = this.getMenuItems();
        const index = items.findIndex(item => item.id === updatedItem.id);
        if (index !== -1) {
            items[index] = updatedItem;
            this.saveMenuItems(items);
        }
    }

    deleteMenuItem(id) {
        const items = this.getMenuItems();
        const filtered = items.filter(item => item.id !== id);
        this.saveMenuItems(filtered);
    }

    // Categories
    getCategories() {
        return JSON.parse(localStorage.getItem('categories'));
    }

    addCategory(category) {
        const categories = this.getCategories();
        if (!categories.includes(category)) {
            categories.push(category);
            localStorage.setItem('categories', JSON.stringify(categories));
        }
    }

    deleteCategory(category) {
        let categories = this.getCategories();
        categories = categories.filter(c => c !== category);
        localStorage.setItem('categories', JSON.stringify(categories));
    }

    // Cart
    getCart() {
        return JSON.parse(localStorage.getItem('cart'));
    }

    addToCart(product) {
        const cart = this.getCart();
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        return cart;
    }

    updateCartQuantity(id, delta) {
        let cart = this.getCart();
        const item = cart.find(item => item.id === id);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) {
                cart = cart.filter(i => i.id !== id);
            }
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        return cart;
    }

    clearCart() {
        localStorage.setItem('cart', JSON.stringify([]));
    }

    // Orders
    getOrders() {
        return JSON.parse(localStorage.getItem('orders'));
    }

    placeOrder(customerData) {
        const cart = this.getCart();
        if (cart.length === 0) return null;

        const orders = this.getOrders();
        const newOrder = {
            id: 'ORD' + Date.now(),
            items: cart,
            total: cart.reduce((acc, item) => acc + (item.price * item.quantity), 0),
            status: 'Pending',
            date: new Date().toISOString(),
            customer: customerData
        };

        orders.push(newOrder);
        localStorage.setItem('orders', JSON.stringify(orders));
        this.clearCart();
        return newOrder;
    }

    resetSystem() {
        localStorage.clear();
        location.reload();
    }
}

const db = new MenuDB();
