let usuarios = [];

function inicializarUsuarios() {
    const usuariosGuardados = localStorage.getItem('cafetin_usuarios');
    if (usuariosGuardados) {
        usuarios = JSON.parse(usuariosGuardados);
    } else {
        usuarios = [
            { id: 1, nombre: "Juan Pérez", email: "juan@email.com", password: "juan123", rol: "cliente", puntos: 150 },
            { id: 2, nombre: "María García", email: "maria@email.com", password: "maria123", rol: "cliente", puntos: 150 },
            { id: 3, nombre: "Carlos López", email: "carlos@email.com", password: "carlos123", rol: "admin", puntos: 0 },
            { id: 4, nombre: "Ana Rodríguez", email: "ana@email.com", password: "ana123", rol: "cocina", puntos: 0 },
            { id: 5, nombre: "Pedro Martínez", email: "pedro@email.com", password: "pedro123", rol: "reparto", puntos: 0 }
        ];
        guardarUsuarios();
    }
}

function guardarUsuarios() {
    localStorage.setItem('cafetin_usuarios', JSON.stringify(usuarios));
}

const productos = [
    { id: 1, nombre: "Café", precio: 2.00, stock: 25, categoria: "bebidas" },
    { id: 2, nombre: "Empanada", precio: 1.00, stock: 30, categoria: "comidas" },
    { id: 3, nombre: "Nestea", precio: 1.00, stock: 40, categoria: "bebidas" },
    { id: 4, nombre: "Pastelito", precio: 1.00, stock: 25, categoria: "comidas" },
    { id: 5, nombre: "Perro Caliente", precio: 2.00, stock: 20, categoria: "comidas" },
    { id: 6, nombre: "Tequeños", precio: 1.00, stock: 25, categoria: "comidas" },
    { id: 7, nombre: "Platanitos", precio: 1.20, stock: 30, categoria: "acompanamientos" },
    { id: 8, nombre: "Doritos", precio: 1.40, stock: 35, categoria: "acompanamientos" },
    { id: 9, nombre: "Refresco", precio: 2.00, stock: 50, categoria: "bebidas" },
    { id: 10, nombre: "Gatorade", precio: 3.00, stock: 20, categoria: "bebidas" }
];

const resenas = [
    { id: 1, clienteId: 1, cliente: "Juan Pérez", estrellas: 5, texto: "Excelente comida, muy recomendada!" },
    { id: 2, clienteId: 2, cliente: "María García", estrellas: 4, texto: "Buena atención y sabores deliciosos." }
];

let pedidos = [];
let carrito = [];
let usuarioActual = null;

function iniciarSesion(email, password) {
    const usuario = usuarios.find(u => u.email === email && u.password === password);
    if (usuario) {
        const puntosGuardados = localStorage.getItem('cafetin_puntos');
        if (puntosGuardados) {
            usuario.puntos = parseInt(puntosGuardados);
        }
        
        usuarioActual = usuario;
        localStorage.setItem('cafetin_usuario_actual', JSON.stringify(usuario));
        actualizarInterfazAutenticado();
        mostrarModal(`¡Bienvenido, ${usuario.nombre}!`);
        return true;
    } else {
        mostrarModal('Email o contraseña incorrectos');
        return false;
    }
}

function registrarUsuario(nombre, email, password) {
    const existeEmail = usuarios.some(u => u.email === email);
    if (existeEmail) {
        mostrarModal('El email ya está registrado');
        return false;
    }

    const nuevoUsuario = {
        id: usuarios.length + 1,
        nombre: nombre,
        email: email,
        password: password,
        rol: 'cliente',
        puntos: 0
    };

    usuarios.push(nuevoUsuario);
    guardarUsuarios();
    
    usuarioActual = nuevoUsuario;
    localStorage.setItem('cafetin_usuario_actual', JSON.stringify(nuevoUsuario));
    guardarEnLocalStorage();
    actualizarInterfazAutenticado();
    mostrarModal(`¡Registro exitoso! Bienvenido, ${nombre}`);
    return true;
}

function cerrarSesion() {
    usuarioActual = null;
    localStorage.removeItem('cafetin_usuario_actual');
    
    const userInfo = document.getElementById('user-info');
    if (userInfo) {
        userInfo.style.display = 'none';
    }
    
    actualizarInterfazNoAutenticado();
}

function verificarUsuarioLogueado() {
    const usuarioGuardado = localStorage.getItem('cafetin_usuario_actual');
    if (usuarioGuardado) {
        usuarioActual = JSON.parse(usuarioGuardado);
        const usuarioEnLista = usuarios.find(u => u.id === usuarioActual.id);
        if (!usuarioEnLista) {
            const usuarioPorEmail = usuarios.find(u => u.email === usuarioActual.email);
            if (usuarioPorEmail) {
                usuarioActual = usuarioPorEmail;
                localStorage.setItem('cafetin_usuario_actual', JSON.stringify(usuarioActual));
            } else {
                usuarioActual = null;
                localStorage.removeItem('cafetin_usuario_actual');
            }
        }
        
        const puntosGuardados = localStorage.getItem('cafetin_puntos');
        if (puntosGuardados) {
            usuarioActual.puntos = parseInt(puntosGuardados);
        }
    }
    return usuarioActual !== null;
}

function actualizarInterfazAutenticado() {
    const loginScreen = document.getElementById('login-screen');
    const appContainer = document.getElementById('app-container');
    
    if (loginScreen && appContainer) {
        loginScreen.style.display = 'none';
        appContainer.style.display = 'flex';
        
        const userInfo = document.getElementById('user-info');
        if (userInfo) {
            userInfo.style.display = 'flex';
            document.getElementById('user-name').textContent = usuarioActual.nombre;
            document.getElementById('user-role').textContent = obtenerNombreRol(usuarioActual.rol);
        }
        
        cambiarVista(usuarioActual.rol);
    }
}

function actualizarInterfazNoAutenticado() {
    const loginScreen = document.getElementById('login-screen');
    const appContainer = document.getElementById('app-container');
    
    if (loginScreen && appContainer) {
        loginScreen.style.display = 'flex';
        appContainer.style.display = 'none';
    }
}

function obtenerNombreRol(rol) {
    const roles = {
        'cliente': 'Cliente',
        'admin': 'Administrador',
        'cocina': 'Cocina',
        'reparto': 'Reparto'
    };
    return roles[rol] || rol;
}

const respuestasFAQ = {
    'Como hago un pedido?': 'Para hacer un pedido, simplemente agrega los productos que deseas al carrito y luego haz clic en "Realizar Pedido". Puedes elegir entre delivery o retiro en tienda.',
    'Cuales son los metodos de pago?': 'Aceptamos efectivo y transferencias como metodos de pago. El pago se realiza al momento de recibir tu pedido.',
    'Cuanto tiempo tarda el delivery?': 'El tiempo de entrega promedio es de 20-30 minutos dependiendo de la ubicacion y la cantidad de pedidos.',
    'Tienen servicio a domicilio?': 'Si, contamos con servicio a domicilio (delivery) para toda el area cercana. Tambien puedes retirar tu pedido en nuestro local.',
    'Puedo cancelar mi pedido?': 'Si, puedes cancelar tu pedido siempre y cuando este en estado "Pendiente" o "En Preparacion". Contactanos lo antes posible.',
    'Cuales son los horarios?': 'Nuestro horario de atencion es de Lunes a Domingo de 8:00 AM a 10:00 PM.',
    'default': 'Gracias por tu mensaje. Un representante te atendera en breve. Tambien puedes revisar las preguntas frecuentes arriba.'
};

function enviarFAQ(pregunta) {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;

    const mensajeCliente = document.createElement('div');
    mensajeCliente.className = 'chat-message client';
    mensajeCliente.innerHTML = `<div class="message-content"><strong>Cliente:</strong> ${pregunta}</div>`;
    chatMessages.appendChild(mensajeCliente);

    const respuesta = respuestasFAQ[pregunta] || respuestasFAQ['default'];

    setTimeout(() => {
        const mensajeBot = document.createElement('div');
        mensajeBot.className = 'chat-message bot';
        mensajeBot.innerHTML = `<div class="message-content"><strong>Bot:</strong> ${respuesta}</div>`;
        chatMessages.appendChild(mensajeBot);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 500);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function enviarFAQCliente(pregunta) {
    const chatMensajes = document.getElementById('chat-cliente-mensajes');
    if (!chatMensajes) return;
    
    const mensajeDiv = document.createElement('div');
    mensajeDiv.className = 'chat-message client';
    mensajeDiv.innerHTML = `<div class="message-content"><strong>Tú:</strong> ${pregunta}</div>`;
    chatMensajes.appendChild(mensajeDiv);
    
    chatMensajes.scrollTop = chatMensajes.scrollHeight;
    
    const respuesta = respuestasFAQ[pregunta] || respuestasFAQ['default'];
    
    setTimeout(() => {
        const respuestaBot = document.createElement('div');
        respuestaBot.className = 'chat-message bot';
        respuestaBot.innerHTML = `<div class="message-content"><strong>Bot:</strong> ${respuesta}</div>`;
        chatMensajes.appendChild(respuestaBot);
        chatMensajes.scrollTop = chatMensajes.scrollHeight;
    }, 500);
}

document.addEventListener('DOMContentLoaded', () => {
    cargarDatosLocalStorage();
    inicializarEventos();
    renderizarProductos();
    actualizarCarrito();
    actualizarPuntos();
    
    if (usuarioActual) {
        actualizarInterfazAutenticado();
    } else {
        actualizarInterfazNoAutenticado();
    }
});

function cargarDatosLocalStorage() {
    inicializarUsuarios();
    verificarUsuarioLogueado();
    
    if (!usuarioActual) {
        usuarioActual = usuarios.find(u => u.rol === 'cliente') || usuarios[0];
    }
    
    const pedidosGuardados = localStorage.getItem('cafetin_pedidos');
    if (pedidosGuardados) {
        pedidos = JSON.parse(pedidosGuardados);
    }

    const carritoGuardado = localStorage.getItem('cafetin_carrito');
    if (carritoGuardado) {
        carrito = JSON.parse(carritoGuardado);
    }

    const puntosGuardados = localStorage.getItem('cafetin_puntos');
    if (puntosGuardados) {
        usuarioActual.puntos = parseInt(puntosGuardados);
    }
}

function guardarEnLocalStorage() {
    localStorage.setItem('cafetin_pedidos', JSON.stringify(pedidos));
    localStorage.setItem('cafetin_carrito', JSON.stringify(carrito));
    localStorage.setItem('cafetin_puntos', usuarioActual.puntos.toString());
}

function inicializarEventos() {
    document.getElementById('btn-realizar-pedido').addEventListener('click', realizarPedido);
    document.getElementById('modal-close').addEventListener('click', cerrarModal);

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            iniciarSesion(email, password);
        });
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nombre = document.getElementById('register-name').value;
            const email = document.getElementById('register-email').value;
            const password = document.getElementById('register-password').value;
            const confirmPassword = document.getElementById('register-confirm').value;
            
            if (password !== confirmPassword) {
                mostrarModal('Las contraseñas no coinciden');
                return;
            }
            
            registrarUsuario(nombre, email, password);
        });
    }

    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', cerrarSesion);
    }

    const btnShowAuth = document.getElementById('btn-show-auth');
    const authModal = document.getElementById('auth-modal');
    const authModalClose = document.getElementById('auth-modal-close');
    
    if (btnShowAuth) {
        btnShowAuth.addEventListener('click', () => {
            authModal.classList.add('activa');
        });
    }
    
    if (authModalClose) {
        authModalClose.addEventListener('click', () => {
            authModal.classList.remove('activa');
        });
    }
    
    if (authModal) {
        authModal.addEventListener('click', (e) => {
            if (e.target === authModal) {
                authModal.classList.remove('activa');
            }
        });
    }

    const switchToRegister = document.getElementById('switch-to-register');
    const switchToLogin = document.getElementById('switch-to-login');
    const loginSection = document.getElementById('login-section');
    const registerSection = document.getElementById('register-section');
    
    if (switchToRegister) {
        switchToRegister.addEventListener('click', () => {
            loginSection.style.display = 'none';
            registerSection.style.display = 'block';
        });
    }
    
    if (switchToLogin) {
        switchToLogin.addEventListener('click', () => {
            registerSection.style.display = 'none';
            loginSection.style.display = 'block';
        });
    }
}

function cambiarVista(rol) {
    document.querySelectorAll('.vista').forEach(vista => {
        vista.classList.remove('activa');
    });

    const vistaId = `vista-${rol}`;
    document.getElementById(vistaId).classList.add('activa');

    actualizarVistas();
}

function actualizarVistas() {
    if (usuarioActual) {
        switch (usuarioActual.rol) {
            case 'cliente':
                renderizarProductos();
                actualizarCarrito();
                actualizarPuntos();
                renderizarHistorialCliente();
                break;
            case 'admin':
                renderizarInventario();
                renderizarResenas();
                actualizarEstadisticas();
                break;
            case 'cocina':
                renderizarTableroCocina();
                break;
            case 'reparto':
                renderizarTableroReparto();
                break;
        }
    }
}

function renderizarProductos() {
    const container = document.getElementById('productos-container');
    container.innerHTML = '';

    productos.forEach(producto => {
        const card = document.createElement('div');
        card.className = 'producto-card';
        
        const stockClass = producto.stock === 0 ? 'producto-stock agotado' : 'producto-stock';
        const stockText = producto.stock === 0 ? 'Agotado' : `Stock: ${producto.stock}`;
        const disabled = producto.stock === 0 ? 'disabled' : '';

        card.innerHTML = `
            <div class="producto-nombre">${producto.nombre}</div>
            <div class="producto-precio">$${producto.precio.toFixed(2)}</div>
            <div class="${stockClass}">${stockText}</div>
            <button class="btn-agregar" onclick="agregarAlCarrito(${producto.id})" ${disabled}>
                Agregar al Carrito
            </button>
        `;
        
        container.appendChild(card);
    });
}

function agregarAlCarrito(productoId) {
    const producto = productos.find(p => p.id === productoId);
    
    if (producto && producto.stock > 0) {
        const itemExistente = carrito.find(item => item.productoId === productoId);
        
        if (itemExistente) {
            if (itemExistente.cantidad < producto.stock) {
                itemExistente.cantidad++;
            } else {
                mostrarModal('No hay más stock disponible de este producto');
                return;
            }
        } else {
            carrito.push({
                productoId: productoId,
                cantidad: 1,
                precio: producto.precio
            });
        }
        
        actualizarCarrito();
        guardarEnLocalStorage();
    }
}

function actualizarCarrito() {
    const carritoItems = document.getElementById('carrito-items');
    const carritoTotal = document.getElementById('carrito-total');
    
    if (!carritoItems || !carritoTotal) return;
    
    if (carrito.length === 0) {
        carritoItems.innerHTML = '<p class="carrito-vacio">El carrito está vacío</p>';
        carritoTotal.textContent = '$0.00';
        return;
    }
    
    let total = 0;
    let html = '';
    
    carrito.forEach((item, index) => {
        const producto = productos.find(p => p.id === item.productoId);
        if (producto) {
            const subtotal = item.cantidad * item.precio;
            total += subtotal;
            
            html += `
                <div class="carrito-item">
                    <div class="carrito-item-info">
                        <span class="carrito-item-nombre">${producto.nombre}</span>
                        <span class="carrito-item-cantidad">x${item.cantidad}</span>
                    </div>
                    <div class="carrito-item-acciones">
                        <span class="carrito-item-precio">$${subtotal.toFixed(2)}</span>
                        <button class="btn-eliminar" onclick="eliminarDelCarrito(${index})">X</button>
                    </div>
                </div>
            `;
        }
    });
    
    carritoItems.innerHTML = html;
    carritoTotal.textContent = `$${total.toFixed(2)}`;
}

function eliminarDelCarrito(index) {
    if (carrito[index]) {
        carrito.splice(index, 1);
        actualizarCarrito();
        guardarEnLocalStorage();
    }
}

function realizarPedido() {
    if (carrito.length === 0) {
        mostrarModal('El carrito está vacío');
        return;
    }
    
    const entregaType = document.querySelector('input[name="entrega"]:checked').value;
    
    let total = 0;
    carrito.forEach(item => {
        total += item.cantidad * item.precio;
    });
    
    const pedido = {
        id: pedidos.length + 1,
        usuarioId: usuarioActual.id,
        usuario: usuarioActual.nombre,
        items: [...carrito],
        total: total,
        estado: 'pendiente',
        tipoEntrega: entregaType,
        fecha: new Date().toLocaleDateString(),
        hora: new Date().toLocaleTimeString()
    };
    
    pedidos.push(pedido);
    
    const puntosGanados = Math.floor(total);
    usuarioActual.puntos += puntosGanados;
    
    carrito = [];
    
    guardarEnLocalStorage();
    
    actualizarCarrito();
    actualizarPuntos();
    renderizarHistorialCliente();
    
    if (entregaType === 'delivery') {
        mostrarModal(`¡Pedido realizado con éxito! Has ganado ${puntosGanados} puntos. El pedido será entregado en 20-30 minutos.`);
    } else {
        mostrarModal(`¡Pedido realizado con éxito! Has ganado ${puntosGanados} puntos. Puedes retirar tu pedido en 15-20 minutos.`);
    }
}

function actualizarPuntos() {
    const puntosDisplay = document.getElementById('puntos-display');
    if (puntosDisplay && usuarioActual) {
        puntosDisplay.textContent = `${usuarioActual.puntos} puntos`;
    }
}

function renderizarHistorialCliente() {
    const historialContainer = document.getElementById('historial-cliente');
    if (!historialContainer) return;
    
    const pedidosCliente = pedidos.filter(p => p.usuarioId === usuarioActual.id);
    
    if (pedidosCliente.length === 0) {
        historialContainer.innerHTML = '<p>No hay pedidos aún</p>';
        return;
    }
    
    let html = '';
    pedidosCliente.forEach(pedido => {
        const itemsHtml = pedido.items.map(item => {
            const producto = productos.find(p => p.id === item.productoId);
            return producto ? `${producto.nombre} x${item.cantidad}` : '';
        }).join(', ');
        
        html += `
            <div class="pedido-card">
                <div class="pedido-header">
                    <span class="pedido-id">Pedido #${pedido.id}</span>
                    <span class="pedido-estado estado-${pedido.estado}">${pedido.estado}</span>
                </div>
                <div class="pedido-info">
                    <p><strong>Fecha:</strong> ${pedido.fecha} ${pedido.hora}</p>
                    <p><strong>Tipo:</strong> ${pedido.tipoEntrega === 'delivery' ? 'Delivery' : 'Retiro en tienda'}</p>
                    <p><strong>Items:</strong> ${itemsHtml}</p>
                    <p><strong>Total:</strong> $${pedido.total.toFixed(2)}</p>
                </div>
            </div>
        `;
    });
    
    historialContainer.innerHTML = html;
}

function renderizarInventario() {
    const tabla = document.getElementById('tabla-inventario');
    if (!tabla) return;
    
    let html = '';
    productos.forEach(producto => {
        html += `
            <tr>
                <td>${producto.nombre}</td>
                <td>$${producto.precio.toFixed(2)}</td>
                <td>${producto.stock}</td>
                <td>
                    <button onclick="editarProducto(${producto.id})">Editar</button>
                </td>
            </tr>
        `;
    });
    tabla.innerHTML = html;
}

function renderizarResenas() {
    const container = document.getElementById('resenas-container');
    if (!container) return;
    
    if (resenas.length === 0) {
        container.innerHTML = '<p>No hay reseñas aún</p>';
        return;
    }
    
    let html = '';
    resenas.forEach(resena => {
        const estrellas = '★'.repeat(resena.estrellas) + '☆'.repeat(5 - resena.estrellas);
        html += `
            <div class="resena-card">
                <div class="resena-estrellas">${estrellas}</div>
                <div class="resena-texto">${resena.texto}</div>
                <div class="resena-autor">- ${resena.cliente}</div>
            </div>
        `;
    });
    container.innerHTML = html;
}

function actualizarEstadisticas() {
    const hoy = new Date().toLocaleDateString();
    const pedidosHoy = pedidos.filter(p => p.fecha === hoy);
    document.getElementById('stat-pedidos-hoy').textContent = pedidosHoy.length;
    
    const ingresosHoy = pedidosHoy.reduce((sum, p) => sum + p.total, 0);
    document.getElementById('stat-ingresos-hoy').textContent = `$${ingresosHoy.toFixed(2)}`;
    
    document.getElementById('stat-clientes').textContent = usuarios.filter(u => u.rol === 'cliente').length;
}

function editarProducto(id) {
    const producto = productos.find(p => p.id === id);
    if (producto) {
        const nuevoStock = prompt('Ingrese el nuevo stock:', producto.stock);
        if (nuevoStock !== null && !isNaN(nuevoStock)) {
            producto.stock = parseInt(nuevoStock);
            renderizarInventario();
            mostrarModal('Stock actualizado');
        }
    }
}

function renderizarTableroCocina() {
    renderizarColumnaCocina('cocina-pendientes', 'pendiente');
    renderizarColumnaCocina('cocina-preparacion', 'en_preparacion');
    renderizarColumnaCocina('cocina-listos', 'listo');
}

function renderizarColumnaCocina(containerId, estado) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const pedidosFiltrados = pedidos.filter(p => p.estado === estado);
    
    if (pedidosFiltrados.length === 0) {
        container.innerHTML = '<p class="vacio">No hay pedidos</p>';
        return;
    }
    
    let html = '';
    pedidosFiltrados.forEach(pedido => {
        const itemsHtml = pedido.items.map(item => {
            const producto = productos.find(p => p.id === item.productoId);
            return producto ? `${producto.nombre} x${item.cantidad}` : '';
        }).join(', ');
        
        let botones = '';
        if (estado === 'pendiente') {
            botones = `<button onclick="cambiarEstadoPedido(${pedido.id}, 'en_preparacion')">Iniciar Preparación</button>`;
        } else if (estado === 'en_preparacion') {
            botones = `<button onclick="cambiarEstadoPedido(${pedido.id}, 'listo')">Marcar Listo</button>`;
        }
        
        html += `
            <div class="pedido-card">
                <div class="pedido-header">
                    <span>#${pedido.id}</span>
                    <span>${pedido.tipoEntrega}</span>
                </div>
                <div class="pedido-items">${itemsHtml}</div>
                <div class="pedido-acciones">${botones}</div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function renderizarTableroReparto() {
    renderizarColumnaReparto('reparto-pendientes', 'listo');
    renderizarColumnaReparto('reparto-en-camino', 'en_camino');
    renderizarColumnaReparto('reparto-entregados', 'entregado');
}

function renderizarColumnaReparto(containerId, estado) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const pedidosFiltrados = pedidos.filter(p => p.tipoEntrega === 'delivery' && p.estado === estado);
    
    if (pedidosFiltrados.length === 0) {
        container.innerHTML = '<p class="vacio">No hay pedidos</p>';
        return;
    }
    
    let html = '';
    pedidosFiltrados.forEach(pedido => {
        const itemsHtml = pedido.items.map(item => {
            const producto = productos.find(p => p.id === item.productoId);
            return producto ? `${producto.nombre} x${item.cantidad}` : '';
        }).join(', ');
        
        let botones = '';
        if (estado === 'listo') {
            botones = `<button onclick="cambiarEstadoPedido(${pedido.id}, 'en_camino')">Iniciar Entrega</button>`;
        } else if (estado === 'en_camino') {
            botones = `<button onclick="cambiarEstadoPedido(${pedido.id}, 'entregado')">Marcar Entregado</button>`;
        }
        
        html += `
            <div class="pedido-card">
                <div class="pedido-header">
                    <span>#${pedido.id}</span>
                    <span>${pedido.usuario}</span>
                </div>
                <div class="pedido-items">${itemsHtml}</div>
                <div class="pedido-total">$${pedido.total.toFixed(2)}</div>
                <div class="pedido-acciones">${botones}</div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function cambiarEstadoPedido(pedidoId, nuevoEstado) {
    const pedido = pedidos.find(p => p.id === pedidoId);
    if (pedido) {
        pedido.estado = nuevoEstado;
        guardarEnLocalStorage();
        
        if (usuarioActual.rol === 'cocina') {
            renderizarTableroCocina();
        } else if (usuarioActual.rol === 'reparto') {
            renderizarTableroReparto();
        }
        
        mostrarModal('Estado actualizado');
    }
}

function mostrarModal(mensaje) {
    const modal = document.getElementById('modal-mensaje');
    const modalTexto = document.getElementById('modal-texto');
    
    if (modal && modalTexto) {
        modalTexto.textContent = mensaje;
        modal.style.display = 'flex';
    }
}

function cerrarModal() {
    const modal = document.getElementById('modal-mensaje');
    if (modal) {
        modal.style.display = 'none';
    }
}

window.onclick = function(event) {
    const modal = document.getElementById('modal-mensaje');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}
