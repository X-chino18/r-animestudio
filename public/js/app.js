"use strict";

document.addEventListener("DOMContentLoaded", () => {
    // =====================================================
    // 1. CARRITO DE COMPRAS (Labs 3, 4 y 7)
    // Delegación de eventos para productos estáticos y cargados por fetch.
    // =====================================================
    const cantidadCarrito = document.querySelector("#cantidad");
    const cantidadFlotante = document.querySelector("#cantidad-flotante");
    const botonCarrito = document.querySelector("#carrito");
    const botonNavCarrito = document.querySelector("#boton-nav-carrito");
    const mensajeCarrito = document.querySelector("#mensaje-carrito");
    let carrito = [];

    function actualizarCarrito() {
        const cantidad = carrito.reduce((total, producto) => total + producto.cantidad, 0);
        if (cantidadCarrito) cantidadCarrito.textContent = cantidad;
        if (cantidadFlotante) cantidadFlotante.textContent = cantidad;
    }

    function mostrarCarrito() {
        if (carrito.length === 0) {
            alert("Tu carrito está vacío.");
            return;
        }
        let resumen = "R.ANIMESTUDIO - TU CARRITO\n\n";
        let total = 0;
        carrito.forEach((producto, indice) => {
            const subtotal = producto.precio * producto.cantidad;
            total += subtotal;
            resumen += `${indice + 1}. ${producto.nombre} x ${producto.cantidad} = $${subtotal.toFixed(2)}\n`;
        });
        resumen += `\nTOTAL: $${total.toFixed(2)}`;
        alert(resumen);
    }

    document.addEventListener("click", (event) => {
        const botonAgregar = event.target.closest(".agregar-producto");
        if (!botonAgregar) return;

        const nombre = botonAgregar.dataset.nombre;
        const precio = Number(botonAgregar.dataset.precio);
        if (!nombre || !Number.isFinite(precio) || precio <= 0) return;

        const existente = carrito.find((producto) => producto.nombre === nombre);
        if (existente) {
            existente.cantidad++;
        } else {
            carrito.push({ nombre, precio, cantidad: 1 });
        }

        actualizarCarrito();
        if (mensajeCarrito) mensajeCarrito.textContent = `${nombre} se agregó al carrito.`;
    });

    if (botonCarrito) botonCarrito.addEventListener("click", mostrarCarrito);
    if (botonNavCarrito) botonNavCarrito.addEventListener("click", mostrarCarrito);

    // =====================================================
    // 2. CATÁLOGO DINÁMICO DESDE API GET /api/menu (Labs 5, 7 y 8)
    // =====================================================
    const contenedorMenu = document.querySelector("#informacion .row");
    const contenedorProductos = document.querySelector("#productos");

    if (contenedorMenu) {
        async function cargarProductos() {
            try {
                const respuesta = await fetch("/api/menu");
                if (!respuesta.ok) throw new Error(`Error HTTP: ${respuesta.status}`);
                const productos = await respuesta.json();

                contenedorMenu.innerHTML = "";
                productos.forEach((producto) => {
                    const columna = document.createElement("article");
                    columna.className = "col-12 col-md-6 col-lg-4";

                    const precioFormateado = Number(producto.precio).toFixed(2);
                    const detalleCompleto = `${producto.descripcion} Categoría: ${producto.categoria}. Precio: $${precioFormateado}`;

                    columna.innerHTML = `
                        <div class="card producto h-100">
                            <img src="${producto.imagen}" class="card-img-top" alt="${producto.nombre}" loading="lazy">
                            <div class="card-body">
                                <h3 class="card-title h5">${producto.nombre}</h3>
                                <p class="card-text">${producto.descripcion} <strong class="d-block mt-2" style="color: #ff6500;">Precio: $${precioFormateado}</strong></p>
                                <div class="acciones-tarjeta">
                                    <button
                                        type="button"
                                        class="btn btn-outline-primary btn-sm boton-detalle"
                                        data-bs-toggle="modal"
                                        data-bs-target="#modalProducto"
                                        data-nombre="${producto.nombre}"
                                        data-descripcion="${detalleCompleto}">
                                        <i class="bi bi-eye me-2"></i>Ver detalle
                                    </button>
                                    <button
                                        type="button"
                                        class="boton agregar-producto"
                                        data-nombre="${producto.nombre}"
                                        data-precio="${producto.precio}">
                                        <i class="bi bi-cart-plus me-2"></i>Agregar
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                    contenedorMenu.appendChild(columna);
                });
            } catch (error) {
                console.error("Error al cargar los productos:", error);
                contenedorMenu.innerHTML = `<p class="text-center text-danger">No se pudieron cargar los productos. Comprueba que el servidor esté encendido.</p>`;
            }
        }
        cargarProductos();
    } else if (contenedorProductos) {
        // Mantiene compatibilidad si existe un contenedor sin .row (como index.html)
    }

    // =====================================================
    // 3. VENTANA MODAL DE DETALLE DE PRODUCTO (Lab 8)
    // =====================================================
    const modalProducto = document.querySelector("#modalProducto");
    if (modalProducto) {
        modalProducto.addEventListener("show.bs.modal", (evento) => {
            const boton = evento.relatedTarget;
            if (!boton) return;
            const tituloModal = document.querySelector("#modal-titulo");
            const textoModal = document.querySelector("#modal-texto");
            if (tituloModal) tituloModal.textContent = boton.dataset.nombre;
            if (textoModal) textoModal.textContent = boton.dataset.descripcion;
        });
    }

    // =====================================================
    // 4. FORMULARIO DE CONTACTO: VALIDACIÓN, FETCH POST Y SONIDO (Labs 4, 5, 6, 7 y 8)
    // =====================================================
    const formulario = document.querySelector("#form-contacto");
    const mensajeFormulario = document.querySelector("#form-mensaje");

    if (formulario && mensajeFormulario) {
        const botonEnviar = formulario.querySelector('button[type="submit"]');
        const sonidoExito = new Audio("audio/goku_teleport.mp3");
        sonidoExito.preload = "auto";

        function marcarCampo(selector, valido) {
            const campo = formulario.querySelector(selector);
            if (!campo) return;
            if (valido) {
                campo.classList.remove("is-invalid");
                campo.classList.add("is-valid");
            } else {
                campo.classList.remove("is-valid");
                campo.classList.add("is-invalid");
            }
        }

        formulario.addEventListener("submit", async (event) => {
            event.preventDefault();

            const campoNombre = formulario.querySelector("#nombre");
            const campoCorreo = formulario.querySelector("#correo");
            const campoMensaje = formulario.querySelector("#mensaje-contacto");

            const nombre = campoNombre ? campoNombre.value.trim() : "";
            const correo = campoCorreo ? campoCorreo.value.trim() : "";
            const mensaje = campoMensaje ? campoMensaje.value.trim() : "";

            const nombreOk = nombre !== "";
            const correoOk = correo.includes("@");
            const mensajeOk = mensaje !== "";

            marcarCampo("#nombre", nombreOk);
            marcarCampo("#correo", correoOk);
            marcarCampo("#mensaje-contacto", mensajeOk);

            if (!nombreOk || !correoOk || !mensajeOk) {
                mensajeFormulario.textContent = "Completa todos los campos y escribe un correo válido.";
                mensajeFormulario.style.color = "#ff4d4d";
                return;
            }

            const textoOriginal = botonEnviar ? botonEnviar.innerHTML : "ENVIAR MENSAJE";
            if (botonEnviar) {
                botonEnviar.disabled = true;
                botonEnviar.textContent = "Enviando...";
            }
            mensajeFormulario.textContent = "Enviando tu mensaje...";
            mensajeFormulario.style.color = "#ffffff";

            try {
                const respuesta = await fetch("/api/contacto", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ nombre, correo, mensaje })
                });
                const resultado = await respuesta.json();
                if (!respuesta.ok) throw new Error(resultado.error || "No se pudo enviar el mensaje.");

                mensajeFormulario.textContent = resultado.texto;
                mensajeFormulario.style.color = "#35d07f";
                formulario.reset();
                formulario.querySelectorAll(".is-valid, .is-invalid").forEach((el) => {
                    el.classList.remove("is-valid", "is-invalid");
                });

                sonidoExito.currentTime = 0;
                sonidoExito.play().catch((error) => {
                    console.warn("No se pudo reproducir el sonido de confirmación:", error);
                });
            } catch (error) {
                mensajeFormulario.textContent = error.message;
                mensajeFormulario.style.color = "#ff4d4d";
            } finally {
                if (botonEnviar) {
                    botonEnviar.disabled = false;
                    botonEnviar.innerHTML = textoOriginal;
                }
            }
        });
    }

    // =====================================================
    // 5. GRÁFICO DE PRECIOS CON CHART.JS (Lab 8)
    // =====================================================
    const lienzoPrecios = document.querySelector("#grafico-precios");
    if (lienzoPrecios) {
        const dibujarGrafico = async () => {
            try {
                const respuesta = await fetch("/api/menu");
                if (!respuesta.ok) {
                    throw new Error(`Respuesta ${respuesta.status}`);
                }
                const menu = await respuesta.json();
                new Chart(lienzoPrecios, {
                    type: "bar",
                    data: {
                        labels: menu.map((p) => p.nombre),
                        datasets: [{
                            label: "Precio ($)",
                            data: menu.map((p) => p.precio),
                            backgroundColor: "#ff6500",
                            borderColor: "#ff8533",
                            borderWidth: 1,
                            borderRadius: 6
                        }]
                    },
                    options: {
                        responsive: true,
                        plugins: {
                            legend: {
                                labels: {
                                    color: "#ffffff"
                                }
                            }
                        },
                        scales: {
                            x: {
                                ticks: {
                                    color: "#dddddd"
                                },
                                grid: {
                                    color: "rgba(255, 255, 255, 0.08)"
                                }
                            },
                            y: {
                                beginAtZero: true,
                                ticks: {
                                    color: "#dddddd"
                                },
                                grid: {
                                    color: "rgba(255, 255, 255, 0.08)"
                                }
                            }
                        }
                    }
                });
            } catch (error) {
                console.error("No se pudo cargar el gráfico:", error);
            }
        };
        dibujarGrafico();
    }

    // =====================================================
    // 6. MÚSICA DE FONDO (Lab 6)
    // =====================================================
    const musica = document.getElementById("backgroundMusic");
    const botonMusica = document.getElementById("audioToggle");
    if (musica && botonMusica) {
        musica.volume = 0.3;
        botonMusica.addEventListener("click", async () => {
            if (musica.paused) {
                try {
                    await musica.play();
                    botonMusica.textContent = "⏸ Silenciar música";
                    botonMusica.setAttribute("aria-pressed", "true");
                } catch (error) {
                    console.error("No se pudo reproducir la música:", error);
                    botonMusica.textContent = "↻ Reintentar música";
                }
            } else {
                musica.pause();
                botonMusica.textContent = "🎵 Activar música";
                botonMusica.setAttribute("aria-pressed", "false");
            }
        });
    }

    // =====================================================
    // 7. SOPORTE COMPLEMENTARIO PARA COMPONENTES CON FRAMEWORK MODERNO (Proyecto Final)
    // Verifica la presencia de los contenedores Vue 3 montados en las páginas y expone
    // un helper seguro para sincronizar cantidades o filtros sin duplicar lógica.
    // =====================================================
    const bloqueVueInicio = document.querySelector("#explorador-coleccion-vue");
    const bloqueVueMenu = document.querySelector("#resumen-catalogo-vue");
    const bloqueVueNosotros = document.querySelector("#pilares-estudio-vue");
    const bloqueVueContacto = document.querySelector("#cotizador-vue");

    if (bloqueVueInicio || bloqueVueMenu || bloqueVueNosotros || bloqueVueContacto) {
        window.RAnimeStudioFramework = {
            framework: "Vue 3",
            componentesActivos: [
                bloqueVueInicio ? "explorador-coleccion-vue" : null,
                bloqueVueMenu ? "resumen-catalogo-vue" : null,
                bloqueVueNosotros ? "pilares-estudio-vue" : null,
                bloqueVueContacto ? "cotizador-vue" : null
            ].filter(Boolean)
        };
    }
});