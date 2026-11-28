// DATOS DEL MENÚ DE BENITO'S
const menuProducts = [
  {
    id: 1,
    name: "Pizza Benito's Especial",
    category: "pizzas",
    price: 12.50,
    description: "Pepperoni, carne molida, champiñones, pimientos y doble queso mozzarella artesanal.",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    name: "Pizza Hawaiana",
    category: "pizzas",
    price: 10.00,
    description: "Jamón seleccionado, piña caramelizada al horno y queso mozzarella artesanal.",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    name: "Pizza Pepperoni Lover",
    category: "pizzas",
    price: 11.00,
    description: "Doble porción de pepperoni crujiente con abundante queso fundido.",
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    name: "Combo 12 Alitas + Salsa a elección",
    category: "alitas",
    price: 8.50,
    description: "Alitas súper crujientes bañadas en BBQ, BBQ Picante o Miel Mostaza.",
    image: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    name: "Papas Fritas Especiales Benito's",
    category: "alitas",
    price: 5.00,
    description: "Papas fritas doradas cubiertas con queso cheddar derretido y tocino crujiente.",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    name: "Coca-Cola 1.35L",
    category: "bebidas",
    price: 2.50,
    description: "Bebida refrescante familiar para acompañar tu pizza.",
    image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80"
  }
];

// ESTADO DEL CARRITO Y FILTROS
let cart = [];
let activeCategory = "todos";
let searchQuery = "";

// ELEMENTOS DEL DOM
const menuGrid = document.getElementById("menu-grid");
const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll(".filter-btn");

const cartModal = document.getElementById("cart-modal");
const btnOpenCart = document.getElementById("btn-open-cart");
const btnCloseCart = document.getElementById("btn-close-cart");
const cartBadge = document.getElementById("cart-badge");
const cartItemsContainer = document.getElementById("cart-items-container");
const cartSubtotalEl = document.getElementById("cart-subtotal");
const cartShippingEl = document.getElementById("cart-shipping");
const cartTotalEl = document.getElementById("cart-total");
const deliveryOptionEl = document.getElementById("delivery-option");
const btnCheckout = document.getElementById("btn-checkout");

// INICIALIZACIÓN
document.addEventListener("DOMContentLoaded", () => {
  renderMenu();
  setupEvents();
});

// EVENTOS PRINCIPALES
function setupEvents() {
  // Filtros de categoría
  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      filterButtons.forEach(b => {
        b.classList.remove("active-filter");
        b.classList.add("bg-gray-800", "text-gray-300");
      });
      btn.classList.add("active-filter");
      btn.classList.remove("bg-gray-800", "text-gray-300");

      activeCategory = btn.dataset.category;
      renderMenu();
    });
  });

  // Buscador
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase();
    renderMenu();
  });

  // Modales del carrito
  btnOpenCart.addEventListener("click", () => cartModal.classList.remove("hidden"));
  btnCloseCart.addEventListener("click", () => cartModal.classList.add("hidden"));
  deliveryOptionEl.addEventListener("change", updateCartTotals);

  // Enviar a WhatsApp
  btnCheckout.addEventListener("click", sendWhatsAppOrder);
}

// RENDERIZAR MENÚ
function renderMenu() {
  const filtered = menuProducts.filter(item => {
    const matchesCategory = activeCategory === "todos" || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery) || item.description.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    menuGrid.innerHTML = `
      <div class="col-span-full text-center py-12 text-gray-500">
        <i class="fa-solid fa-utensils text-4xl mb-3"></i>
        <p>No se encontraron platos que coincidan con tu búsqueda.</p>
      </div>
    `;
    return;
  }

  menuGrid.innerHTML = filtered.map(product => `
    <div class="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden hover:border-red-900/60 transition-all flex flex-col group">
      <div class="relative h-48 overflow-hidden">
        <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        <span class="absolute top-3 right-3 bg-gray-950/80 backdrop-blur-md text-yellow-400 font-extrabold px-3 py-1 rounded-full text-sm border border-gray-800">
          $${product.price.toFixed(2)}
        </span>
      </div>
      <div class="p-5 flex flex-col flex-grow">
        <h3 class="text-xl font-bold text-white mb-2">${product.name}</h3>
        <p class="text-gray-400 text-sm mb-6 flex-grow leading-relaxed">${product.description}</p>
        <button onclick="addToCart(${product.id})" class="w-full bg-red-600/10 hover:bg-red-600 border border-red-600/30 hover:border-red-600 text-red-400 hover:text-white font-bold py-2.5 rounded-xl transition-all flex items-center justify-center gap-2">
          <i class="fa-solid fa-plus"></i> Agregar al Pedido
        </button>
      </div>
    </div>
  `).join("");
}

// FUNCIONES DEL CARRITO
function addToCart(productId) {
  const product = menuProducts.find(p => p.id === productId);
  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateCartUI();
  cartModal.classList.remove("hidden");
}

function updateQuantity(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }

  updateCartUI();
}

function updateCartUI() {
  // Actualizar Badge
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (totalItems > 0) {
    cartBadge.textContent = totalItems;
    cartBadge.classList.remove("hidden");
  } else {
    cartBadge.classList.add("hidden");
  }

  // Actualizar Items en Modal
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="text-center py-12 text-gray-500">
        <i class="fa-solid fa-cart-flatbed text-4xl mb-3"></i>
        <p>Tu carrito está vacío.</p>
      </div>
    `;
  } else {
    cartItemsContainer.innerHTML = cart.map(item => `
      <div class="flex items-center justify-between bg-gray-950 p-3 rounded-xl border border-gray-800">
        <div class="flex-1 pr-3">
          <h4 class="font-bold text-white text-sm">${item.name}</h4>
          <p class="text-xs text-yellow-400 font-semibold">$${item.price.toFixed(2)} c/u</p>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="updateQuantity(${item.id}, -1)" class="w-7 h-7 bg-gray-800 hover:bg-gray-700 text-white rounded-lg flex items-center justify-center font-bold text-sm">-</button>
          <span class="text-sm font-bold w-5 text-center">${item.quantity}</span>
          <button onclick="updateQuantity(${item.id}, 1)" class="w-7 h-7 bg-gray-800 hover:bg-gray-700 text-white rounded-lg flex items-center justify-center font-bold text-sm">+</button>
        </div>
      </div>
    `).join("");
  }

  updateCartTotals();
}

function updateCartTotals() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryType = deliveryOptionEl.value;
  const shipping = deliveryType === "envio" ? 2.00 : 0.00;
  const total = subtotal + shipping;

  cartSubtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  cartShippingEl.textContent = `$${shipping.toFixed(2)}`;
  cartTotalEl.textContent = `$${total.toFixed(2)}`;
}

// ENVIAR A WHATSAPP
function sendWhatsAppOrder() {
  if (cart.length === 0) {
    alert("Agrega al menos un producto a tu pedido.");
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryType = deliveryOptionEl.value;
  const shipping = deliveryType === "envio" ? 2.00 : 0.00;
  const total = subtotal + shipping;

  let message = `*¡Hola Benito's Pizza! Quisiera hacer el siguiente pedido:*\n\n`;
  cart.forEach(item => {
    message += `• ${item.quantity}x ${item.name} - $${(item.price * item.quantity).toFixed(2)}\n`;
  });

  message += `\n*Método de entrega:* ${deliveryOptionEl.options[deliveryOptionEl.selectedIndex].text}`;
  message += `\n*Total a pagar:* $${total.toFixed(2)}`;
  message += `\n\n_Ubicación de entrega / Dirección:_ `;

  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/593962686864?text=${encodedMessage}`;
  
  window.open(whatsappUrl, "_blank");
}