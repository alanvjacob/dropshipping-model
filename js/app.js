document.addEventListener('DOMContentLoaded', () => {
    // --- Sticky Navbar ---
    const header = document.getElementById('header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // --- Mobile Menu Toggle ---
    const menuBtn = document.getElementById('menuBtn');
    const navLinks = document.getElementById('navLinks');
    
    menuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = menuBtn.querySelector('i');
        if (navLinks.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });

    // Close menu when clicking a link
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            menuBtn.querySelector('i').classList.remove('fa-times');
            menuBtn.querySelector('i').classList.add('fa-bars');
        });
    });

    // --- Scroll Animations (Intersection Observer) ---
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });

    // Trigger hero animation immediately
    setTimeout(() => {
        document.querySelector('.hero-content.reveal').classList.add('active');
    }, 100);

    // --- Shopping Cart Functionality ---
    const cartBtn = document.getElementById('cartBtn');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartCount = document.getElementById('cartCount');
    const cartSubtotal = document.getElementById('cartSubtotal');
    
    // State
    let cart = [];

    // Toggle Cart
    function toggleCart() {
        cartSidebar.classList.toggle('active');
        cartOverlay.classList.toggle('active');
    }

    cartBtn.addEventListener('click', toggleCart);
    closeCartBtn.addEventListener('click', toggleCart);
    cartOverlay.addEventListener('click', toggleCart);

    // Add to cart buttons
    const addToCartBtns = document.querySelectorAll('.add-to-cart-action');
    
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Button animation
            btn.innerHTML = '<i class="fas fa-check"></i>';
            btn.style.background = 'var(--accent-cyan)';
            btn.style.color = '#0a0e1a';
            
            setTimeout(() => {
                btn.innerHTML = '<i class="fas fa-plus"></i>';
                btn.style.background = '';
                btn.style.color = '';
            }, 1000);

            // Get product data
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = parseFloat(btn.getAttribute('data-price'));
            const img = btn.getAttribute('data-img');

            addToCart({id, name, price, img, quantity: 1});
            
            // Open cart
            if(!cartSidebar.classList.contains('active')) {
                toggleCart();
            }
        });
    });

    function addToCart(product) {
        const existingItem = cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push(product);
        }
        
        updateCartUI();
    }

    function removeFromCart(id) {
        cart = cart.filter(item => item.id !== id);
        updateCartUI();
    }

    function changeQuantity(id, amount) {
        const item = cart.find(item => item.id === id);
        if (item) {
            item.quantity += amount;
            if (item.quantity <= 0) {
                removeFromCart(id);
            } else {
                updateCartUI();
            }
        }
    }

    function updateCartUI() {
        // Update count badge
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.innerText = totalItems;
        
        // Render items
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Your cart is currently empty.</div>';
            cartSubtotal.innerText = '$0.00';
            return;
        }

        let html = '';
        let total = 0;

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            
            html += `
                <div class="cart-item">
                    <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-info">
                        <div class="cart-item-title">${item.name}</div>
                        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                        <div class="cart-item-controls">
                            <div class="qty-control">
                                <button class="qty-btn minus" data-id="${item.id}">-</button>
                                <span>${item.quantity}</span>
                                <button class="qty-btn plus" data-id="${item.id}">+</button>
                            </div>
                            <button class="remove-item" data-id="${item.id}"><i class="fas fa-trash"></i></button>
                        </div>
                    </div>
                </div>
            `;
        });

        cartItemsContainer.innerHTML = html;
        cartSubtotal.innerText = `$${total.toFixed(2)}`;

        // Attach event listeners to new elements
        document.querySelectorAll('.qty-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => changeQuantity(e.target.getAttribute('data-id'), -1));
        });
        
        document.querySelectorAll('.qty-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => changeQuantity(e.target.getAttribute('data-id'), 1));
        });
        
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Find nearest button in case icon is clicked
                const button = e.target.closest('.remove-item');
                removeFromCart(button.getAttribute('data-id'));
            });
        });
    }

    // --- Product Database ---
    const productsDB = {
        '1': {
            id: '1', name: 'Aura Smart Purifier V2', price: 189.00,
            category: 'Air Quality',
            img: 'https://images.unsplash.com/photo-1626379953822-ba31950e2788?auto=format&fit=crop&w=800&q=80',
            desc: 'The Aura Smart Purifier V2 utilizes medical-grade HEPA filters to remove 99.97% of airborne particles. Connect to the LUXEWAVE app to monitor your home air quality in real-time, set schedules, and activate whisper-quiet sleep mode.',
            ratingHTML: '<i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star-half-alt"></i> <span>4.8 (124 Reviews)</span>',
            reviews: [
                { author: 'Sarah M.', rating: 5, text: 'Completely changed my allergies. So quiet I forget it is on.' },
                { author: 'James T.', rating: 4, text: 'Great design, looks like a piece of modern art in my living room.' }
            ]
        },
        '2': {
            id: '2', name: 'Sonic Pro Massage Gun', price: 129.50,
            category: 'Wellness',
            img: 'https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&w=800&q=80',
            desc: 'Accelerate your muscle recovery with the Sonic Pro. Featuring 5 adjustable speeds and 4 interchangeable heads, it delivers targeted deep-tissue relief. Ultra-quiet motor and an extended 6-hour battery life.',
            ratingHTML: '<i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i> <span>5.0 (89 Reviews)</span>',
            reviews: [
                { author: 'David L.', rating: 5, text: 'Best recovery tool I have ever used post-workout.' },
                { author: 'Emma K.', rating: 5, text: 'Very powerful but incredibly quiet compared to others.' }
            ]
        },
        '3': {
            id: '3', name: 'Lumina Wireless Charge Lamp', price: 85.00,
            category: 'Workspace',
            img: 'https://images.unsplash.com/photo-1518444065439-e91be138e418?auto=format&fit=crop&w=800&q=80',
            desc: 'Declutter your desk with the Lumina Lamp. It features adjustable color temperatures to reduce eye strain, a built-in 15W fast wireless charging pad for your phone, and a sleek, minimalist aluminum design.',
            ratingHTML: '<i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="far fa-star"></i> <span>4.0 (42 Reviews)</span>',
            reviews: [
                { author: 'Michael C.', rating: 4, text: 'Looks fantastic on my desk. The charger is a nice bonus.' },
                { author: 'Jessica W.', rating: 4, text: 'Light is very easy on the eyes during late-night work sessions.' }
            ]
        },
        '4': {
            id: '4', name: 'DreamScape White Noise', price: 59.99,
            category: 'Sleep Tech',
            img: 'https://images.unsplash.com/photo-1563298723-dcfebaa392e3?auto=format&fit=crop&w=800&q=80',
            desc: 'Achieve deeper sleep with the DreamScape. Choose from 20 soothing nature sounds and fan noises. Features a dimmable warm night light, sleep timer, and seamless smart-home integration for voice control.',
            ratingHTML: '<i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star-half-alt"></i> <span>4.5 (215 Reviews)</span>',
            reviews: [
                { author: 'Amanda B.', rating: 5, text: 'Drowns out the city traffic perfectly. I sleep like a baby now.' },
                { author: 'Chris R.', rating: 4, text: 'Good sound quality and the timer function is very handy.' }
            ]
        }
    };

    // --- Product Modal Logic ---
    const productModal = document.getElementById('productModal');
    const productModalOverlay = document.getElementById('productModalOverlay');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modalContent = document.getElementById('modalContent');

    function openModal(id) {
        const product = productsDB[id];
        if(!product) return;

        let reviewsHTML = '';
        product.reviews.forEach(rev => {
            let stars = '';
            for(let i=0; i<5; i++) {
                if(i < rev.rating) stars += '<i class="fas fa-star" style="color:var(--accent-gold)"></i>';
                else stars += '<i class="far fa-star" style="color:var(--accent-gold)"></i>';
            }
            reviewsHTML += `
                <div class="review-item">
                    <div class="review-author"><span>${rev.author}</span> <span>${stars}</span></div>
                    <div class="review-text">${rev.text}</div>
                </div>
            `;
        });

        modalContent.innerHTML = `
            <div class="modal-img-col">
                <img src="${product.img}" alt="${product.name}" class="modal-img">
            </div>
            <div class="modal-info-col">
                <div class="modal-category">${product.category}</div>
                <h2 class="modal-title">${product.name}</h2>
                <div class="modal-rating">${product.ratingHTML}</div>
                <div class="modal-price">$${product.price.toFixed(2)}</div>
                <div class="modal-desc">${product.desc}</div>
                
                <button class="btn btn-primary modal-add-to-cart" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}" data-img="${product.img}">Add to Cart</button>
                
                <div class="modal-reviews">
                    <h4>Customer Reviews</h4>
                    ${reviewsHTML}
                </div>
            </div>
        `;

        // Attach add to cart listener for the modal button
        modalContent.querySelector('.modal-add-to-cart').addEventListener('click', function(e) {
            e.preventDefault();
            this.innerHTML = '<i class="fas fa-check"></i> Added';
            addToCart({
                id: this.getAttribute('data-id'),
                name: this.getAttribute('data-name'),
                price: parseFloat(this.getAttribute('data-price')),
                img: this.getAttribute('data-img'),
                quantity: 1
            });
            
            // Open cart
            if(!cartSidebar.classList.contains('active')) {
                toggleCart();
            }
            
            setTimeout(() => {
                this.innerHTML = 'Add to Cart';
            }, 1000);
        });

        productModal.classList.add('active');
        productModalOverlay.classList.add('active');
    }

    function closeModal() {
        productModal.classList.remove('active');
        productModalOverlay.classList.remove('active');
    }

    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (productModalOverlay) productModalOverlay.addEventListener('click', closeModal);

    // Attach click to product cards
    document.querySelectorAll('.product-card').forEach(card => {
        // Find the add-to-cart button inside to get the ID
        const addBtn = card.querySelector('.add-to-cart-action');
        if (!addBtn) return;
        const id = addBtn.getAttribute('data-id');
        
        card.addEventListener('click', (e) => {
            // Prevent opening modal if clicking add to cart button directly
            if(e.target.closest('.add-to-cart-action')) return;
            openModal(id);
        });
        
        // Add pointer cursor to indicate clickability
        card.style.cursor = 'pointer';
    });
    // --- Currency Logic ---
    const exchangeRates = {
        'USD': { rate: 1, symbol: '$' },
        'EUR': { rate: 0.92, symbol: '€' },
        'GBP': { rate: 0.79, symbol: '£' },
        'INR': { rate: 83.12, symbol: '₹' },
        'CAD': { rate: 1.36, symbol: 'CA$' },
        'AUD': { rate: 1.52, symbol: 'A$' }
    };
    
    let currentCurrency = 'USD';
    const currencySelector = document.getElementById('currencySelector');
    
    function formatPrice(priceInUSD) {
        const rate = exchangeRates[currentCurrency].rate;
        const symbol = exchangeRates[currentCurrency].symbol;
        const converted = priceInUSD * rate;
        return `${symbol}${converted.toFixed(2)}`;
    }
    
    function updateAllPrices() {
        // Update product cards
        document.querySelectorAll('.product-card').forEach(card => {
            const addBtn = card.querySelector('.add-to-cart-action');
            if (addBtn) {
                const basePrice = parseFloat(addBtn.getAttribute('data-price'));
                const priceDisplay = card.querySelector('.product-price span:not(.old)');
                if (priceDisplay) priceDisplay.innerText = formatPrice(basePrice);
                
                // if there is an old price, mock it (e.g. 1.3x higher)
                const oldDisplay = card.querySelector('.product-price .old');
                if (oldDisplay) oldDisplay.innerText = formatPrice(basePrice * 1.3);
            }
        });
        
        // Update modal if open
        const modalPriceDisplay = document.querySelector('.modal-price');
        if (modalPriceDisplay && productModal.classList.contains('active')) {
            const activeAddBtn = document.querySelector('.modal-add-to-cart');
            if(activeAddBtn) {
                const basePrice = parseFloat(activeAddBtn.getAttribute('data-price'));
                modalPriceDisplay.innerText = formatPrice(basePrice);
            }
        }
        
        // Update cart UI
        updateCartUI();
    }
    
    if (currencySelector) {
        currencySelector.addEventListener('change', (e) => {
            currentCurrency = e.target.value;
            updateAllPrices();
        });
    }

    // Override updateCartUI to use formatPrice
    const originalUpdateCartUI = updateCartUI;
    updateCartUI = function() {
        // Update count badge
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.innerText = totalItems;
        
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Your cart is currently empty.</div>';
            cartSubtotal.innerText = formatPrice(0);
            return;
        }

        let html = '';
        let total = 0;

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            
            html += `
                <div class="cart-item">
                    <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-info">
                        <div class="cart-item-title">${item.name}</div>
                        <div class="cart-item-price">${formatPrice(item.price)}</div>
                        <div class="cart-item-controls">
                            <div class="qty-control">
                                <button class="qty-btn minus" data-id="${item.id}">-</button>
                                <span>${item.quantity}</span>
                                <button class="qty-btn plus" data-id="${item.id}">+</button>
                            </div>
                            <button class="remove-item" data-id="${item.id}"><i class="fas fa-trash"></i></button>
                        </div>
                    </div>
                </div>
            `;
        });

        cartItemsContainer.innerHTML = html;
        cartSubtotal.innerText = formatPrice(total);

        // Re-attach listeners
        document.querySelectorAll('.qty-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => changeQuantity(e.target.getAttribute('data-id'), -1));
        });
        document.querySelectorAll('.qty-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => changeQuantity(e.target.getAttribute('data-id'), 1));
        });
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const button = e.target.closest('.remove-item');
                removeFromCart(button.getAttribute('data-id'));
            });
        });
    };

    // Override openModal to use formatPrice
    const originalOpenModal = openModal;
    openModal = function(id) {
        originalOpenModal(id);
        const product = productsDB[id];
        if(product) {
            document.querySelector('.modal-price').innerText = formatPrice(product.price);
        }
    };

    // Initialize prices immediately
    updateAllPrices();

    // --- Auth Logic ---
    const authBtn = document.getElementById('authBtn');
    const authModal = document.getElementById('authModal');
    const authModalOverlay = document.getElementById('authModalOverlay');
    const closeAuthBtn = document.getElementById('closeAuthBtn');
    
    function toggleAuthModal() {
        authModal.classList.toggle('active');
        authModalOverlay.classList.toggle('active');
    }
    
    if(authBtn) authBtn.addEventListener('click', toggleAuthModal);
    if(closeAuthBtn) closeAuthBtn.addEventListener('click', toggleAuthModal);
    if(authModalOverlay) authModalOverlay.addEventListener('click', toggleAuthModal);
    
    // Auth Tabs
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
            
            tab.classList.add('active');
            document.getElementById(tab.getAttribute('data-tab') + 'Form').classList.add('active');
        });
    });
    
    // Mock Auth Submit
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        authBtn.innerHTML = '<i class="fas fa-user-check" style="color:var(--accent-cyan)"></i>';
        toggleAuthModal();
    });
    
    document.getElementById('signupForm').addEventListener('submit', (e) => {
        e.preventDefault();
        authBtn.innerHTML = '<i class="fas fa-user-check" style="color:var(--accent-cyan)"></i>';
        toggleAuthModal();
    });

    // --- Checkout Logic ---
    const checkoutBtn = document.querySelector('.checkout-btn');
    const checkoutModal = document.getElementById('checkoutModal');
    const checkoutOverlay = document.getElementById('checkoutOverlay');
    const closeCheckoutBtn = document.getElementById('closeCheckoutBtn');
    
    function closeCheckout() {
        checkoutModal.classList.remove('active');
        checkoutOverlay.classList.remove('active');
    }
    
    if(closeCheckoutBtn) closeCheckoutBtn.addEventListener('click', closeCheckout);
    if(checkoutOverlay) checkoutOverlay.addEventListener('click', closeCheckout);
    
    checkoutBtn.addEventListener('click', () => {
        if(cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        toggleCart(); // close cart sidebar
        
        // Open checkout
        checkoutModal.classList.add('active');
        checkoutOverlay.classList.add('active');
        
        // Reset to step 1
        document.querySelectorAll('.checkout-step').forEach(s => s.classList.remove('active'));
        document.getElementById('checkoutStep1').classList.add('active');
        document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
        document.getElementById('step1Indicator').classList.add('active');
    });
    
    // Step 1 to Step 2
    document.getElementById('addressForm').addEventListener('submit', (e) => {
        e.preventDefault();
        document.getElementById('checkoutStep1').classList.remove('active');
        document.getElementById('checkoutStep2').classList.add('active');
        
        document.getElementById('step1Indicator').classList.remove('active');
        document.getElementById('step2Indicator').classList.add('active');
        
        // Update summary total
        const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        document.getElementById('checkoutTotalDisplay').innerText = formatPrice(total);
    });
    
    // Back button
    document.getElementById('backToAddressBtn').addEventListener('click', () => {
        document.getElementById('checkoutStep2').classList.remove('active');
        document.getElementById('checkoutStep1').classList.add('active');
        document.getElementById('step2Indicator').classList.remove('active');
        document.getElementById('step1Indicator').classList.add('active');
    });
    
    // Payment Method Selection
    const cardDetailsForm = document.getElementById('cardDetailsForm');
    document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            if(e.target.value === 'card') {
                cardDetailsForm.style.display = 'block';
            } else {
                cardDetailsForm.style.display = 'none';
            }
        });
    });
    
    // Step 2 to Step 3 (Place Order)
    document.getElementById('placeOrderBtn').addEventListener('click', () => {
        // Mock order placement
        const btn = document.getElementById('placeOrderBtn');
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        
        setTimeout(() => {
            btn.innerHTML = 'Place Order';
            document.getElementById('checkoutStep2').classList.remove('active');
            document.getElementById('checkoutStep3').classList.add('active');
            
            document.getElementById('step2Indicator').classList.remove('active');
            document.getElementById('step3Indicator').classList.add('active');
            
            // Clear cart
            cart = [];
            updateCartUI();
        }, 1500);
    });
    
    // Finish
    document.getElementById('finishOrderBtn').addEventListener('click', () => {
        closeCheckout();
    });
});
