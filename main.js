// Main JS - Customer Side Logic

document.addEventListener('DOMContentLoaded', () => {
    const menuGrid = document.getElementById('menuGrid');
    const categoryTabs = document.getElementById('categoryTabs');
    const menuSearch = document.getElementById('menuSearch');
    const cartBadge = document.getElementById('cartBadge');

    let activeCategory = 'All';
    let searchQuery = '';

    // Initialize Page
    function init() {
        renderCategories();
        renderMenu();
        updateCartBadge();

        // Navbar background on scroll
        window.addEventListener('scroll', () => {
            const navbar = document.querySelector('.navbar');
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // Render Categories
    function renderCategories() {
        const categories = db.getCategories();
        categoryTabs.innerHTML = `<button class="filter-btn ${activeCategory === 'All' ? 'active' : ''}" data-category="All">All Items</button>`;

        categories.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = `filter-btn ${activeCategory === cat ? 'active' : ''}`;
            btn.textContent = cat;
            btn.dataset.category = cat;
            btn.onclick = () => {
                activeCategory = cat;
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderMenu();
            };
            categoryTabs.appendChild(btn);
        });

        // Handle "All Items" click
        categoryTabs.querySelector('[data-category="All"]').onclick = (e) => {
            activeCategory = 'All';
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderMenu();
        };
    }

    // Render Menu Items
    function renderMenu() {
        const items = db.getMenuItems();
        const filtered = items.filter(item => {
            const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
            const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.description.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch && item.available !== false;
        });

        menuGrid.innerHTML = '';

        if (filtered.length === 0) {
            menuGrid.innerHTML = `
                <div class="col-12 text-center py-5">
                    <i class="fas fa-utensils fa-3x mb-3 text-muted"></i>
                    <p class="text-muted">No dishes found matching your criteria.</p>
                </div>
            `;
            return;
        }

        filtered.forEach(item => {
            const col = document.createElement('div');
            col.className = 'col-md-6 col-lg-4 animate-up';
            col.innerHTML = `
                <div class="glass-card menu-card p-3">
                    <div class="menu-img-wrapper mb-3">
                        <img src="${item.image}" alt="${item.name}" class="menu-img">
                        <div class="menu-badge">${item.category}</div>
                    </div>
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h4 class="mb-0">${item.name}</h4>
                        <span class="price-tag">$${item.price.toFixed(2)}</span>
                    </div>
                    <p class="text-muted small mb-4" style="height: 40px; overflow: hidden;">${item.description}</p>
                    <button class="btn btn-primary-custom w-100 add-to-cart" data-id="${item.id}">
                        <i class="fas fa-plus me-2"></i> Add to Cart
                    </button>
                </div>
            `;

            // Add to Cart Event
            col.querySelector('.add-to-cart').onclick = () => {
                db.addToCart(item);
                updateCartBadge();

                // Alert
                Swal.fire({
                    title: 'Added to Cart!',
                    text: `${item.name} has been added to your order.`,
                    icon: 'success',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 3000,
                    background: '#1a1a1a',
                    color: '#fff'
                });
            };

            menuGrid.appendChild(col);
        });
    }

    // Update Cart Badge
    function updateCartBadge() {
        const cart = db.getCart();
        const count = cart.reduce((acc, item) => acc + item.quantity, 0);
        cartBadge.textContent = count;

        if (count > 0) {
            cartBadge.style.display = 'flex';
        } else {
            cartBadge.style.display = 'none';
        }
    }

    // Search Logic
    menuSearch.oninput = (e) => {
        searchQuery = e.target.value;
        renderMenu();
    };

    init();
});
