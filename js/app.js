// c:/Users/lperezh2301/Documents/GENERAL/TAL-Montero/js/app.js
// Lógica para la página pública del portal

document.addEventListener("DOMContentLoaded", () => {
    // Manejo de clase activa en navegación al hacer scroll
    const sections = document.querySelectorAll("section");
    const navItems = document.querySelectorAll("nav ul li");

    window.addEventListener("scroll", () => {
        let current = "";
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - 120)) {
                current = section.getAttribute("id");
            }
        });

        navItems.forEach(li => {
            li.classList.remove("active");
            const linkHref = li.querySelector("a").getAttribute("href");
            if (linkHref === `#${current}`) {
                li.classList.add("active");
            }
        });
    });

    // Carga de datos de Supabase
    if (window.supabaseClient) {
        cargarFormatos();
        cargarCirculares();
        cargarAvisos();
    } else {
        mostrarErroresConexion();
    }

    // Lógica del Formulario de Contacto (Netlify Forms con AJAX)
    const formContacto = document.getElementById("form-contacto");
    const mensajeTextarea = document.getElementById("form-mensaje");
    const counterEl = document.getElementById("mensaje-counter");

    if (mensajeTextarea && counterEl) {
        mensajeTextarea.addEventListener("input", () => {
            const length = mensajeTextarea.value.length;
            counterEl.textContent = `${length} / 500 caracteres`;
        });
    }

    if (formContacto) {
        formContacto.addEventListener("submit", (e) => {
            e.preventDefault();
            const formData = new FormData(formContacto);
            const successAlert = document.getElementById("contacto-alert-success");
            const errorAlert = document.getElementById("contacto-alert-error");
            const submitBtn = formContacto.querySelector("button[type='submit']");

            submitBtn.disabled = true;
            submitBtn.textContent = "Enviando...";
            if (successAlert) successAlert.style.display = "none";
            if (errorAlert) errorAlert.style.display = "none";

            fetch("/", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams(formData).toString(),
            })
                .then((response) => {
                    if (response.ok) {
                        if (successAlert) successAlert.style.display = "block";
                        formContacto.reset();
                        if (counterEl) counterEl.textContent = "0 / 500 caracteres";
                    } else {
                        throw new Error("Respuesta de red no válida");
                    }
                })
                .catch((error) => {
                    console.error("Error al enviar formulario:", error);
                    if (errorAlert) errorAlert.style.display = "block";
                })
                .finally(() => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = `
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" width="16" height="16" style="margin-right: 8px; transform: rotate(-45deg); vertical-align: middle; display: inline-block;">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg> Enviar Mensaje
                    `;
                });
        });
    }
});

// Función para mostrar error general si Supabase no está configurado
function mostrarErroresConexion() {
    const ids = ["loading-formatos", "loading-circulares", "loading-avisos"];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.innerHTML = `<span style="color: var(--danger-color)">Error: Cliente de base de datos no configurado.</span>`;
        }
    });
}

// Cargar Formatos
async function cargarFormatos() {
    const loadingEl = document.getElementById("loading-formatos");
    const gridEl = document.getElementById("grid-formatos");
    const noFormatosEl = document.getElementById("no-formatos");

    try {
        const { data, error } = await window.supabaseClient
            .from("documentos")
            .select("*")
            .eq("tipo", "formato")
            .order("created_at", { ascending: false });

        if (error) throw error;

        loadingEl.style.display = "none";
        gridEl.innerHTML = "";

        if (data && data.length > 0) {
            data.forEach(formato => {
                // Obtener extensión del archivo
                const rawExt = formato.archivo_url.split('?')[0].split('.').pop().toUpperCase();
                const extension = rawExt.length <= 5 ? rawExt : 'DOC';

                const card = document.createElement("div");
                card.className = "tarjeta-recurso";
                card.innerHTML = `
                    <div>
                        <h4>${escapeHTML(formato.titulo)}</h4>
                        <p>Formato oficial disponible para descarga inmediata.</p>
                    </div>
                    <a href="${formato.archivo_url}" target="_blank" rel="noopener" class="btn-descarga">
                        <span>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" width="14" height="14" style="display:inline-block;vertical-align:middle;margin-right:5px"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                            Descargar (.${extension})
                        </span>
                    </a>
                `;
                gridEl.appendChild(card);
            });
            gridEl.style.display = "grid";
            noFormatosEl.style.display = "none";
        } else {
            gridEl.style.display = "none";
            noFormatosEl.style.display = "block";
        }
    } catch (err) {
        console.error("Error al cargar formatos:", err);
        loadingEl.innerHTML = `<span style="color: var(--danger-color)">Error al cargar los formatos oficiales.</span>`;
    }
}

// Cargar Circulares
async function cargarCirculares() {
    const loadingEl = document.getElementById("loading-circulares");
    const gridEl = document.getElementById("grid-circulares");
    const noCircularesEl = document.getElementById("no-circulares");

    try {
        const { data, error } = await window.supabaseClient
            .from("documentos")
            .select("*")
            .eq("tipo", "circular")
            .order("created_at", { ascending: false });

        if (error) throw error;

        loadingEl.style.display = "none";
        gridEl.innerHTML = "";

        if (data && data.length > 0) {
            data.forEach(circular => {
                // Usar logo-snte.avif por defecto si no tiene imagen_url cargada
                const coverImg = circular.imagen_url || "img/logo-snte.avif";
                
                const card = document.createElement("div");
                card.className = "circular-card";
                card.setAttribute("role", "button");
                card.setAttribute("tabindex", "0");
                card.setAttribute("title", `Abrir: ${escapeHTML(circular.titulo)}`);
                card.onclick = () => window.open(circular.archivo_url, "_blank");
                card.onkeydown = (e) => { if(e.key === 'Enter') window.open(circular.archivo_url, "_blank"); };
                card.innerHTML = `
                    <img src="${coverImg}" alt="${escapeHTML(circular.titulo)}" loading="lazy">
                    <div class="circular-card-open">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" width="18" height="18"><path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
                    </div>
                    <div class="circular-card-overlay">${escapeHTML(circular.titulo)}</div>
                `;
                gridEl.appendChild(card);
            });
            gridEl.style.display = "flex";
            noCircularesEl.style.display = "none";
        } else {
            gridEl.style.display = "none";
            noCircularesEl.style.display = "block";
        }
    } catch (err) {
        console.error("Error al cargar circulares:", err);
        loadingEl.innerHTML = `<span style="color: var(--danger-color)">Error al cargar las circulares informativas.</span>`;
    }
}

let currentSlide = 0;
let carruselTimer = null;

// Cargar Avisos (Banners)
async function cargarAvisos() {
    const loadingEl = document.getElementById("loading-avisos");
    const carruselWrapper = document.getElementById("carrusel-wrapper");
    const slidesContainer = document.getElementById("carrusel-slides");
    const dotsContainer = document.getElementById("carrusel-dots");
    const sectionAvisos = document.getElementById("avisos");

    try {
        const { data, error } = await window.supabaseClient
            .from("convocatorias")
            .select("*")
            .eq("activo", true)
            .order("created_at", { ascending: false });

        if (error) throw error;

        loadingEl.style.display = "none";
        slidesContainer.innerHTML = "";
        dotsContainer.innerHTML = "";

        if (data && data.length > 0) {
            sectionAvisos.style.display = "block";
            carruselWrapper.style.display = "block";

            data.forEach((aviso, index) => {
                // Crear slide
                const slide = document.createElement("div");
                slide.className = `carrusel-slide ${index === 0 ? 'active' : ''}`;
                
                // Mapeo: archivo_url es la imagen del banner, descripcion es el link de destino
                const imgHTML = `<img src="${aviso.archivo_url}" alt="${escapeHTML(aviso.titulo)}">`;
                
                if (aviso.descripcion && (aviso.descripcion.startsWith("http") || aviso.descripcion.includes("/storage/"))) {
                    slide.innerHTML = `<a href="${aviso.descripcion}" target="_blank">${imgHTML}</a>`;
                } else {
                    slide.innerHTML = imgHTML;
                }
                
                slidesContainer.appendChild(slide);

                // Crear dot indicador
                const dot = document.createElement("div");
                dot.className = `carrusel-dot ${index === 0 ? 'active' : ''}`;
                dot.addEventListener("click", () => irASlide(index));
                dotsContainer.appendChild(dot);
            });

            // Configurar botones de navegación manual
            document.getElementById("carrusel-prev-btn").onclick = () => moverCarrusel(-1);
            document.getElementById("carrusel-next-btn").onclick = () => moverCarrusel(1);

            // Iniciar temporizador de rotación
            currentSlide = 0;
            resetCarruselTimer();
        } else {
            // Ocultar sección si no hay banners
            sectionAvisos.style.display = "none";
        }
    } catch (err) {
        console.error("Error al cargar avisos:", err);
        loadingEl.innerHTML = `<span style="color: var(--danger-color)">Error al cargar los avisos de banner.</span>`;
    }
}

function showSlide(index) {
    const slidesElements = document.querySelectorAll(".carrusel-slide");
    const dotsElements = document.querySelectorAll(".carrusel-dot");
    if (slidesElements.length === 0) return;
    
    if (index >= slidesElements.length) {
        currentSlide = 0;
    } else if (index < 0) {
        currentSlide = slidesElements.length - 1;
    } else {
        currentSlide = index;
    }
    
    slidesElements.forEach((slide, i) => {
        if (i === currentSlide) {
            slide.classList.add("active");
        } else {
            slide.classList.remove("active");
        }
    });
    
    dotsElements.forEach((dot, i) => {
        if (i === currentSlide) {
            dot.classList.add("active");
        } else {
            dot.classList.remove("active");
        }
    });
}

function moverCarrusel(direccion) {
    resetCarruselTimer();
    showSlide(currentSlide + direccion);
}

function irASlide(index) {
    resetCarruselTimer();
    showSlide(index);
}

function resetCarruselTimer() {
    if (carruselTimer) clearInterval(carruselTimer);
    carruselTimer = setInterval(() => {
        showSlide(currentSlide + 1);
    }, 5000);
}

// Función auxiliar para escapar caracteres HTML peligrosos (Seguridad XSS)
function escapeHTML(str) {
    if (!str) return "";
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// ── Menú hamburguesa responsive ──────────────────────────────────────────
(function () {
    const toggle = document.getElementById('nav-toggle');
    const menu = document.getElementById('nav-menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
        const isOpen = menu.classList.toggle('nav-open');
        toggle.classList.toggle('open', isOpen);
        toggle.setAttribute('aria-expanded', isOpen);
    });

    // Cierra el menú al hacer clic en un enlace
    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            menu.classList.remove('nav-open');
            toggle.classList.remove('open');
            toggle.setAttribute('aria-expanded', 'false');
        });
    });

    // Cierra al hacer clic fuera
    document.addEventListener('click', (e) => {
        if (!toggle.contains(e.target) && !menu.contains(e.target)) {
            menu.classList.remove('nav-open');
            toggle.classList.remove('open');
            toggle.setAttribute('aria-expanded', 'false');
        }
    });
})();
