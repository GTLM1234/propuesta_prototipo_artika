/* js/main.js - Lógica completa del Prototipo Artika */

// 1. BASE DE DATOS DE PRODUCTOS
// Asegúrate de que las imágenes existan en tu carpeta img/, si no, usa los enlaces https
const productsDB = [
    { id: 1, name: "Ron con Pasas", description: "El clásico sabor tradicional.", price: 2.50, image: "img/ron_con_pasas.png", category: "clasicos" },
    { id: 2, name: "Aguaje", description: "Fruta exótica de la selva.", price: 3.00, image: "img/aguaje.png", category: "frutales" },
    { id: 3, name: "Lúcuma", description: "El sabor bandera del Perú.", price: 2.50, image: "img/lucuma.png", category: "clasicos" },
    { id: 4, name: "Chocolate", description: "Cremoso y delicioso.", price: 2.00, image: "img/chocolate.png", category: "clasicos" },
    { id: 5, name: "Fresa Natural", description: "Hecha con fresas selectas.", price: 1.50, image: "img/fresa.png", category: "frutales" },
    { id: 6, name: "Sándwich Clásico", description: "Helado de vainilla y galleta.", price: 2.00, image: "img/sandwich_clasico.png", category: "sandwich" },
    { id: 7, name: "Chispeka", description: "Con chispas de chocolate.", price: 2.50, image: "img/chispekas.jpg", category: "premium" },
    { id: 8, name: "Vaso Tricolor", description: "Fresa, Vainilla y Chocolate.", price: 3.00, image: "img/vaso_tricolor.jpg", category: "vaso" },
    { id: 9, name: "Mango", description: "Puro mango norteño.", price: 1.50, image: "img/mango.jpg", category: "frutales" }
];

// 2. ESTADO DEL CARRITO (Leemos de la memoria o iniciamos vacío)
let cart = JSON.parse(localStorage.getItem('artika-cart')) || [];

// Función para guardar cambios en memoria
function saveCart() {
    localStorage.setItem('artika-cart', JSON.stringify(cart));
}

// 3. INICIALIZACIÓN (Detectar en qué página estamos)
//document.addEventListener('DOMContentLoaded', () => {
document.addEventListener('DOMContentLoaded', () => {
    
    // Si estamos en el CATÁLOGO, renderizar productos
    const productsContainer = document.getElementById('products-container');
    if (productsContainer) {
        renderCatalog(productsContainer);
    }

    // Si estamos en el CARRITO, renderizar lista de compra
    const cartItemsContainer = document.getElementById('cart-items');
    if (cartItemsContainer) {
        renderCartPage(cartItemsContainer);
    }

    // Si estamos en el CHECKOUT
    if (document.getElementById('opt-card')) {
        selectPayment('card');
    }

    // NUEVO: Si estamos en CONFIRMACIÓN, cargar los datos
    if (document.getElementById('order-id')) {
        loadConfirmationData();
    }
});


/* --- LÓGICA DEL CATÁLOGO --- */

function renderCatalog(container) {
    container.innerHTML = ''; // Limpiar
    productsDB.forEach(product => {
        const cardHTML = `
            <div class="bg-white p-4 rounded-xl shadow-lg hover:shadow-xl transition duration-300 transform hover:-translate-y-1 group">
                <div class="bg-artika-light-red rounded-lg h-40 flex items-center justify-center mb-4 overflow-hidden">
                    <img src="${product.image}" alt="${product.name}" class="object-contain h-full w-full transition duration-300 group-hover:scale-105">
                </div>
                <h3 class="text-lg font-bold text-gray-900 mb-1">${product.name}</h3>
                <p class="text-sm text-gray-500 mb-2 truncate">${product.description}</p>
                <p class="text-xl font-extrabold text-artika-red mb-3">S/ ${product.price.toFixed(2)}</p>
                <button class="w-full bg-artika-red text-white py-2 rounded-lg font-semibold hover:bg-artika-red/90 transition duration-300" 
                    onclick="openQuantityModal(${product.id})"> Agregar al Carrito
                </button>
            </div>
        `;
        container.innerHTML += cardHTML;
    });
}


// Función addToCart ACTUALIZADA
function addToCart(id, quantityToAdd = 1) { // Acepta cantidad opcional (por defecto 1)
    const product = productsDB.find(p => p.id === id);
    
    // Verificar si ya está en el carrito
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.quantity += quantityToAdd; // Sumar la cantidad del modal
    } else {
        cart.push({ ...product, quantity: quantityToAdd }); // Agregar con la cantidad del modal
    }

    saveCart(); // Guardar en memoria
    
    // Feedback visual mejorado (opcional, si quieres usar console o alert)
    // alert(`¡Se agregaron ${quantityToAdd} un. de ${product.name}!`);
    
    // Si hubiera un contador en el header, aquí se actualizaría
    updateHeaderCounter(); 
}

// Función extra para actualizar el numerito rojo del carrito en el header
function updateHeaderCounter() {
    // Calcula total de items (no solo productos únicos, sino sumando cantidades)
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    // Busca todos los elementos con clase cart-count (por si está en móvil y desktop)
    /* Nota: Asegúrate de tener <span id="cart-count">0</span> en tu header */
}

/* --- LÓGICA DEL MODAL DE CANTIDAD --- */

let currentModalProductId = null;
let currentModalQty = 1;

function openQuantityModal(id) {
    const product = productsDB.find(p => p.id === id);
    if (!product) return;

    // 1. Guardar ID actual y resetear cantidad
    currentModalProductId = id;
    currentModalQty = 1;

    // 2. Llenar datos en el HTML del modal
    document.getElementById('modal-product-name').textContent = product.name;
    document.getElementById('modal-quantity').textContent = currentModalQty;

    // 3. Mostrar el modal (quitando la clase 'hidden' y poniendo 'flex')
    const modal = document.getElementById('quantity-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeQuantityModal() {
    const modal = document.getElementById('quantity-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    currentModalProductId = null;
}

function updateModalQuantity(change) {
    // Evitar que baje de 1
    if (currentModalQty === 1 && change === -1) return;
    
    currentModalQty += change;
    document.getElementById('modal-quantity').textContent = currentModalQty;
}

function confirmAddToCart() {
    if (currentModalProductId !== null) {
        // Llamamos a addToCart pasándole la cantidad seleccionada
        addToCart(currentModalProductId, currentModalQty);
        closeQuantityModal();
    }
}

/* --- LÓGICA DEL CARRITO --- */

function renderCartPage(container) {
    const emptyMsg = document.getElementById('empty-cart-msg');
    const checkoutBtn = document.getElementById('checkout-btn');

    // Limpiar vista
    container.innerHTML = '';

    if (cart.length === 0) {
        emptyMsg.classList.remove('hidden'); // Mostrar mensaje vacío
        if(checkoutBtn) {
            checkoutBtn.classList.add('opacity-50', 'cursor-not-allowed', 'pointer-events-none');
        }
        updateTotals();
        return;
    }

    emptyMsg.classList.add('hidden');
    if(checkoutBtn) {
        checkoutBtn.classList.remove('opacity-50', 'cursor-not-allowed', 'pointer-events-none');
    }

    // Generar HTML de cada item
    cart.forEach(item => {
        const itemHTML = `
            <div class="flex items-center border-b pb-4 last:border-b-0 last:pb-0 item-row">
                <div class="w-16 h-16 bg-artika-gray rounded-lg flex items-center justify-center p-1 mr-4">
                    <img src="${item.image}" alt="${item.name}" class="object-contain">
                </div>
                <div class="flex-grow">
                    <h3 class="font-semibold text-gray-900">${item.name}</h3>
                    <p class="text-sm text-gray-500">S/ ${item.price.toFixed(2)} c/u</p>
                </div>
                <div class="flex items-center space-x-4">
                    <div class="flex items-center border border-gray-300 rounded-lg">
                        <button onclick="changeQuantity(${item.id}, -1)" class="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-l-lg">-</button>
                        <span class="w-8 text-center text-gray-900 font-medium">${item.quantity}</span>
                        <button onclick="changeQuantity(${item.id}, 1)" class="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-r-lg">+</button>
                    </div>
                    <p class="text-lg font-bold text-gray-900 w-20 text-right">S/ ${(item.price * item.quantity).toFixed(2)}</p>
                    <button onclick="removeFromCart(${item.id})" class="text-gray-400 hover:text-artika-red transition">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                </div>
            </div>
        `;
        container.innerHTML += itemHTML;
    });

    updateTotals();
}

function changeQuantity(id, change) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity < 1) item.quantity = 1; // Mínimo 1
        saveCart();
        renderCartPage(document.getElementById('cart-items')); // Re-renderizar
    }
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    renderCartPage(document.getElementById('cart-items'));
}

function updateTotals() {
    const subtotalEl = document.getElementById('subtotal');
    const shippingEl = document.getElementById('shipping');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');

    if (!subtotalEl) return; // Si no estamos en la página correcta

    const IGV_RATE = 0.18;
    const SHIPPING_COST = 5.00;

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * IGV_RATE;
    const shipping = subtotal > 0 ? SHIPPING_COST : 0;
    const total = subtotal + shipping + tax;

    subtotalEl.textContent = `S/ ${subtotal.toFixed(2)}`;
    shippingEl.textContent = `S/ ${shipping.toFixed(2)}`;
    taxEl.textContent = `S/ ${tax.toFixed(2)}`;
    totalEl.textContent = `S/ ${total.toFixed(2)}`;
}


/* --- LÓGICA DEL CHECKOUT --- */

function selectPayment(method) {
    const cardForm = document.getElementById('form-card');
    const yapeForm = document.getElementById('form-yape');
    const btnCard = document.getElementById('opt-card');
    const btnYape = document.getElementById('opt-yape');

    if (!cardForm || !yapeForm) return;

    if (method === 'card') {
        cardForm.classList.remove('hidden');
        yapeForm.classList.add('hidden');
        btnCard.className = "cursor-pointer w-1/2 border-2 border-artika-red bg-red-50 rounded-lg p-4 flex justify-center font-semibold text-artika-red transition";
        btnYape.className = "cursor-pointer w-1/2 border-2 border-gray-200 rounded-lg p-4 flex justify-center font-semibold text-gray-500 hover:border-gray-400 transition";
    } else {
        cardForm.classList.add('hidden');
        yapeForm.classList.remove('hidden');
        btnYape.className = "cursor-pointer w-1/2 border-2 border-purple-600 bg-purple-50 rounded-lg p-4 flex justify-center font-semibold text-purple-700 transition";
        btnCard.className = "cursor-pointer w-1/2 border-2 border-gray-200 rounded-lg p-4 flex justify-center font-semibold text-gray-500 hover:border-gray-400 transition";
    }
}


// 2. Reemplaza la función processCheckout por esta NUEVA versión:
function processCheckout() {
    const btn = document.getElementById('pay-btn');
    if(!btn) return;

    // Detectar método de pago activo (Si el form de Yape no está oculto, es Yape)
    const isYape = !document.getElementById('form-yape').classList.contains('hidden');
    
    let operationCode = "";

    if (isYape) {
        // Obtener lo que escribió el usuario
        const inputVal = document.getElementById('yape-code').value;
        // Si no escribió nada, ponemos un genérico para que no se vea vacío
        operationCode = inputVal ? inputVal : "YAPE-" + Math.floor(Math.random() * 10000);
    } else {
        // Si es Tarjeta, generamos un código de autorización falso
        operationCode = "VISA-" + Math.floor(Math.random() * 100000000);
    }

    // GUARDAR EN MEMORIA para usarlo en la siguiente página
    localStorage.setItem('lastOrderData', JSON.stringify({
        code: operationCode,
        method: isYape ? 'Yape / Plin' : 'Tarjeta Crédito/Débito'
    }));

    // Efecto visual de carga
    btn.innerHTML = `<svg class="animate-spin h-5 w-5 mr-3 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Procesando...`;
    btn.disabled = true;
    btn.classList.add('opacity-75', 'cursor-not-allowed');

    setTimeout(() => {
        cart = []; // Vaciar carrito
        saveCart();
        window.location.href = 'confirmacion.html';
    }, 2000);
}

// 3. Agrega esta NUEVA función al final del archivo para la página de confirmación:
function loadConfirmationData() {
    // Generar ID de Orden Aleatorio
    const randomOrder = "#ORD-" + Math.floor(Math.random() * 90000 + 10000);
    
    // Recuperar datos guardados
    const orderData = JSON.parse(localStorage.getItem('lastOrderData')) || { code: 'GEN-000', method: 'Desconocido' };
    
    // Calcular fecha de hoy
    const date = new Date().toLocaleDateString('es-PE', { year: 'numeric', month: 'long', day: 'numeric' });

    // Llenar el HTML
    document.getElementById('order-id').innerText = randomOrder;
    document.getElementById('order-date').innerText = date;
    document.getElementById('order-method').innerText = orderData.method;
    document.getElementById('operation-code').innerText = orderData.code; // Aquí va el código Yape/Tarjeta
}