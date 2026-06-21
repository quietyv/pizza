const sizeButtons = document.querySelectorAll('.size-btn');
const toppingsCheckboxes = document.querySelectorAll('.toppings-options input[type="checkbox"]');
const totalPriceElement = document.getElementById('total-price');
const pizzaDough = document.getElementById('pizza-dough');

const cartButton = document.querySelector('.cart-button');
const cartDrawer = document.getElementById('cart-drawer');
const cartCloseBtn = document.getElementById('cart-close-btn');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartTotalPriceElement = document.getElementById('cart-total-price');
const checkoutBtn = document.querySelector('.cart-checkout-btn');

const catalogAddButtons = document.querySelectorAll('.catalog .add-button');
const constructorAddButton = document.querySelector('.add-to-cart-btn');

let basePrice = 8.99; 
let sizePriceAddition = 0.00; 
let currentSizeName = "Small"; 
pizzaDough.style.transform = 'scale(0.8)';

let cart = [];

const toppingEmojis = {
    'topping-pepperoni': '🔴', 
    'topping-mushrooms': '🍄', 
    'topping-olives': 'o',     
    'topping-cheese': '🧀' , 
    'topping-tomato': '🍅',    
    'topping-bacon': '🥓'      
};

const toppingLayouts = {
    'topping-pepperoni': [
        { r: 140, count: 8, startAngle: 0 },
        { r: 75,  count: 4, startAngle: 45 }
    ],
    'topping-mushrooms': [
        { r: 155, count: 7, startAngle: 25 },
        { r: 90,  count: 4, startAngle: 10 }
    ],
    'topping-olives': [
        { r: 165, count: 10, startAngle: 12 },
        { r: 105, count: 6,  startAngle: 50 },
        { r: 35,  count: 2,  startAngle: 0 }
    ],
    'topping-cheese': [
        { r: 125, count: 9,  startAngle: 35 },
        { r: 60, count: 5,  startAngle: 15 }
    ],
    'topping-tomato': [
        { r: 115, count: 6,  startAngle: 20 },
        { r: 50,  count: 3,  startAngle: 0 }
    ],
    'topping-bacon': [
        { r: 135, count: 8,  startAngle: 10 },
        { r: 70,  count: 4,  startAngle: 35 }
    ]
};

function calculateConstructorPrice() {
    let toppingsTotal = 0;
    toppingsCheckboxes.forEach(checkbox => {
        if (checkbox.checked) {
            toppingsTotal += parseFloat(checkbox.value);
        }
    });
    const finalPrice = basePrice + sizePriceAddition + toppingsTotal;
    totalPriceElement.textContent = `$${finalPrice.toFixed(2)}`;
    return finalPrice;
}

function addToppings(toppingId) {
    const emoji = toppingEmojis[toppingId];
    const layout = toppingLayouts[toppingId];
    
    if (!emoji || !layout) return;

    const currentDoughWidth = pizzaDough.offsetWidth; 
    const pizzaRadius = currentDoughWidth / 2;        
    const scaleFactor = currentDoughWidth / 420;      
    
    const emojiOffset = currentDoughWidth < 300 ? 8 : 15; 

    layout.forEach(ring => {
        for (let i = 0; i < ring.count; i++) {
            const emojiElement = document.createElement('span');
            emojiElement.classList.add('emoji-topping', `${toppingId}-item`);
            emojiElement.textContent = emoji;

            const angle = (ring.startAngle * Math.PI / 180) + (i / ring.count) * 2 * Math.PI;

            const x = pizzaRadius + (ring.r * scaleFactor) * Math.cos(angle) - emojiOffset;
            const y = pizzaRadius + (ring.r * scaleFactor) * Math.sin(angle) - emojiOffset;

            emojiElement.style.left = `${x}px`;
            emojiElement.style.top = `${y}px`;

            const rotateAngle = (i * (360 / ring.count)) + 45;
            emojiElement.style.transform = `rotate(${rotateAngle}deg)`;

            pizzaDough.appendChild(emojiElement);
        }
    });
}

function removeToppings(toppingId) {
    const itemsToRemove = document.querySelectorAll(`.${toppingId}-item`);
    itemsToRemove.forEach(item => item.remove());
}

sizeButtons.forEach(button => {
    button.addEventListener('click', () => {
        sizeButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        if (button.classList.contains('small')) {
            sizePriceAddition = 0.00;
            currentSizeName = "Small";
            pizzaDough.style.transform = 'scale(0.8)';
        } else if (button.classList.contains('medium')) {
            sizePriceAddition = 2.00;
            currentSizeName = "Medium";
            pizzaDough.style.transform = 'scale(1.0)';
        } else if (button.classList.contains('large')) {
            sizePriceAddition = 4.00;
            currentSizeName = "Large";
            pizzaDough.style.transform = 'scale(1.15)';
        }
        calculateConstructorPrice();
    });
});

toppingsCheckboxes.forEach(checkbox => {
    checkbox.addEventListener('change', () => {
        const toppingId = checkbox.id;
        if (checkbox.checked) {
            addToppings(toppingId);
        } else {
            removeToppings(toppingId);
        }
        calculateConstructorPrice();
    });
});

function addItemToCart(name, details, price) {
    const cartItem = {
        id: Date.now(), 
        name: name,
        details: details,
        price: price
    };

    cart.push(cartItem); 
    renderCart();        
    
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
}

function removeItemFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    renderCart(); 
}

function renderCart() {
    cartItemsContainer.innerHTML = '';

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Your cart is empty. Add some pizza!</p>';
        cartTotalPriceElement.textContent = '$0.00';
        return;
    }

    let grandTotal = 0;

    cart.forEach(item => {
        grandTotal += item.price;

        const itemElement = document.createElement('div');
        itemElement.classList.add('cart-item');

        itemElement.innerHTML = `
            <div class="cart-item-info">
                <span class="cart-item-name">${item.name}</span>
                <span class="cart-item-details">${item.details}</span>
            </div>
            <span class="cart-item-price">$${item.price.toFixed(2)}</span>
            <button class="cart-item-remove" onclick="removeItemFromCart(${item.id})">&times;</button>
        `;

        cartItemsContainer.appendChild(itemElement);
    });

    cartTotalPriceElement.textContent = `$${grandTotal.toFixed(2)}`;
}

catalogAddButtons.forEach(button => {
    button.addEventListener('click', () => {
        const card = button.parentElement.parentElement;
        const title = card.querySelector('.pizza-title').textContent;
        const priceText = card.querySelector('.price-badge').textContent;
        const price = parseFloat(priceText.replace('$', ''));

        addItemToCart(title, "Traditional recipe, 30cm", price);
    });
});

constructorAddButton.addEventListener('click', () => {
    const price = calculateConstructorPrice();
    
    let selectedToppings = [];
    toppingsCheckboxes.forEach(checkbox => {
        if (checkbox.checked) {
            const label = checkbox.parentElement.textContent.trim().split('+')[0].trim();
            selectedToppings.push(label);
        }
    });

    const toppingsText = selectedToppings.length > 0 
        ? "Toppings: " + selectedToppings.join(', ') 
        : "No toppings";

    const details = `Size: ${currentSizeName}, ${toppingsText}`;

    addItemToCart("Custom Pizza", details, price);

    toppingsCheckboxes.forEach(checkbox => {
        checkbox.checked = false;
        removeToppings(checkbox.id);
    });
    sizeButtons.forEach(btn => btn.classList.remove('active'));
    document.querySelector('.size-btn.small').classList.add('active');
    sizePriceAddition = 0.00;
    currentSizeName = "Small";
    pizzaDough.style.transform = 'scale(0.8)';
    
    calculateConstructorPrice();
});

checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
        alert("Your cart is empty! Add some delicious pizza first.");
        return;
    }
    const finalTotal = cartTotalPriceElement.textContent;
    alert(`🎉 Thank you for your order!\nOur courier is already on his way.\nTotal paid: ${finalTotal}`);
    
    cart = [];
    renderCart();
    
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
});

cartButton.addEventListener('click', () => {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
});

cartCloseBtn.addEventListener('click', () => {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
});

cartOverlay.addEventListener('click', () => {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
});

function repositionToppings() {
    const allEmojis = document.querySelectorAll('.emoji-topping');
    allEmojis.forEach(emoji => emoji.remove());

    toppingsCheckboxes.forEach(checkbox => {
        if (checkbox.checked) {
            addToppings(checkbox.id);
        }
    });
}

window.addEventListener('resize', repositionToppings);