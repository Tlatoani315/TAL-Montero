// c:/Users/lperezh2301/Documents/GENERAL/TAL-Montero/js/admin.js
// Lógica de autenticación y operaciones CRUD completas del panel de administrador

let docExistenteUrl = ""; // Guarda la URL del archivo para usarla si no se sube uno nuevo
let docExistenteImgUrl = ""; // Guarda la URL de la portada para usarla si no se sube una nueva

document.addEventListener("DOMContentLoaded", async () => {
    const loginContainer = document.getElementById("login-container");
    const adminPanel = document.getElementById("admin-panel");
    const formLogin = document.getElementById("form-login");
    const btnLogout = document.getElementById("btn-logout");

    // Verificar si el cliente de Supabase se inicializó correctamente
    if (!window.supabaseClient) {
        mostrarAlertaLogin("Error crítico: El cliente de base de datos no está configurado. Revisa js/config.js");
        return;
    }

    // Verificar si ya hay una sesión activa al cargar la página
    const { data: { session } } = await window.supabaseClient.auth.getSession();
    if (session) {
        mostrarPanelAdmin();
    } else {
        mostrarPanelLogin();
    }

    // Manejo de inicio de sesión
    formLogin.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("login-email").value;
        const password = document.getElementById("login-password").value;

        ocultarAlertaLogin();
        
        try {
            const { data, error } = await window.supabaseClient.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;

            mostrarAlertaGlobal("Sesión iniciada con éxito.", "success");
            mostrarPanelAdmin();
        } catch (err) {
            console.error("Error al iniciar sesión:", err);
            mostrarAlertaLogin("Credenciales incorrectas o error de conexión. Intente de nuevo.");
        }
    });

    // Manejo de cierre de sesión
    btnLogout.addEventListener("click", async () => {
        try {
            await window.supabaseClient.auth.signOut();
            mostrarAlertaGlobal("Sesión cerrada correctamente.", "success");
            mostrarPanelLogin();
            cancelarEdicionDoc();
            cancelarEdicionConv();
        } catch (err) {
            console.error("Error al cerrar sesión:", err);
            mostrarAlertaGlobal("Error al cerrar sesión.", "danger");
        }
    });

    // Configurar los formularios de subida/edición de datos
    document.getElementById("form-documento").addEventListener("submit", gestionarDocumento);
    document.getElementById("form-convocatoria").addEventListener("submit", gestionarConvocatoria);

    // Botones de cancelar edición
    document.getElementById("btn-cancel-edit-doc").addEventListener("click", cancelarEdicionDoc);
    document.getElementById("btn-cancel-edit-conv").addEventListener("click", cancelarEdicionConv);

    // Lógica dinámica para mostrar/ocultar input de portada según tipo
    const docTipoEl = document.getElementById("doc-tipo");
    const grpDocImagenEl = document.getElementById("grp-doc-imagen");

    function ajustarVisibilidadImagen() {
        if (docTipoEl.value === "circular") {
            grpDocImagenEl.style.display = "block";
        } else {
            grpDocImagenEl.style.display = "none";
        }
    }

    docTipoEl.addEventListener("change", ajustarVisibilidadImagen);
    ajustarVisibilidadImagen(); // Ejecutar al cargar
});

// Cambios de Vista del Panel
function mostrarPanelAdmin() {
    document.getElementById("login-container").style.display = "none";
    document.getElementById("admin-panel").style.display = "flex"; // Usar flex para el layout sidebar
    mostrarTab('inicio');
    cargarDatosAdmin();
}

function mostrarPanelLogin() {
    document.getElementById("login-container").style.display = "flex"; // Flex centrado para la tarjeta login
    document.getElementById("admin-panel").style.display = "none";
}

// Carga general de datos en las tablas administrativas
function cargarDatosAdmin() {
    listarDocumentosAdmin();
    listarConvocatoriasAdmin();
    actualizarMetricas();
}

// Control de navegación por pestañas en el Dashboard
function mostrarTab(tabName) {
    // Ocultar todos los contenidos de pestaña
    document.querySelectorAll(".tab-content").forEach(el => el.style.display = "none");
    
    // Mostrar el seleccionado
    const tabEl = document.getElementById(`tab-content-${tabName}`);
    if (tabEl) tabEl.style.display = "block";

    // Actualizar nombre de la pestaña activa en el topbar
    const paths = {
        'inicio': 'Resumen General',
        'documentos': 'Documentos y Circulares',
        'avisos': 'Banners y Avisos'
    };
    const pathActiveEl = document.getElementById("current-tab-name");
    if (pathActiveEl) {
        pathActiveEl.textContent = paths[tabName] || tabName;
    }

    // Actualizar la clase activa en los enlaces del sidebar
    document.querySelectorAll(".sidebar-nav li").forEach(li => li.classList.remove("active"));
    const activeLink = document.querySelector(`.sidebar-nav a[href="#db-${tabName}"]`);
    if (activeLink) {
        activeLink.parentElement.classList.add("active");
    }
}

// Función rápida para iniciar una nueva circular
function iniciarNuevaDoc() {
    cancelarEdicionDoc();
    const docTipoEl = document.getElementById("doc-tipo");
    if (docTipoEl) docTipoEl.value = "circular";
    
    // Forzar cambio de visibilidad del campo imagen
    const grpDocImagenEl = document.getElementById("grp-doc-imagen");
    if (grpDocImagenEl) grpDocImagenEl.style.display = "block";
    
    // Enfocar
    const tituloEl = document.getElementById("doc-titulo");
    if (tituloEl) tituloEl.focus();
}

// Actualizar métricas dinámicas en tiempo real
async function actualizarMetricas() {
    if (!window.supabaseClient) return;

    try {
        // Consultar documentos
        const { data: docs, error: docError } = await window.supabaseClient
            .from("documentos")
            .select("tipo");
        
        if (!docError && docs) {
            const circularesCount = docs.filter(d => d.tipo === 'circular').length;
            const formatosCount = docs.filter(d => d.tipo === 'formato').length;
            
            const mCirculares = document.getElementById("metric-circulares");
            const mFormatos = document.getElementById("metric-formatos");
            if (mCirculares) mCirculares.textContent = circularesCount;
            if (mFormatos) mFormatos.textContent = formatosCount;
        }

        // Consultar banners activos
        const { data: avisos, error: avisosError } = await window.supabaseClient
            .from("convocatorias")
            .select("activo");
        
        if (!avisosError && avisos) {
            const avisosActivosCount = avisos.filter(a => a.activo).length;
            const mAvisos = document.getElementById("metric-avisos-activos");
            if (mAvisos) mAvisos.textContent = avisosActivosCount;
        }
    } catch (err) {
        console.error("Error al actualizar métricas:", err);
    }
}

/* ==========================================================================
   Operaciones CRUD: Documentos (Circulares y Formatos)
   ========================================================================= */

// Listar Documentos
async function listarDocumentosAdmin() {
    const tableBody = document.getElementById("admin-table-docs");
    tableBody.innerHTML = `<tr><td colspan="4" style="text-align: center;">Cargando documentos...</td></tr>`;

    try {
        const { data, error } = await window.supabaseClient
            .from("documentos")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        tableBody.innerHTML = "";

        if (data && data.length > 0) {
            data.forEach(doc => {
                const tr = document.createElement("tr");

                // Renderizar thumbnail para circulares, o fallback "N/A" para formatos
                let thumbHtml = "";
                if (doc.tipo === "circular") {
                    const coverUrl = doc.imagen_url || "img/logo-snte.avif";
                    thumbHtml = `<td><img src="${coverUrl}" class="thumbnail-admin" alt="portada"></td>`;
                } else {
                    thumbHtml = `<td><span style="font-size: 0.8rem; color: var(--text-muted); padding-left: 10px;">N/A</span></td>`;
                }

                tr.innerHTML = `
                    ${thumbHtml}
                    <td><strong style="font-size:0.88rem;">${escapeHTML(doc.titulo)}</strong></td>
                    <td><span class="badge-tipo ${doc.tipo}">${doc.tipo}</span></td>
                    <td style="text-align: center; white-space: nowrap;">
                        <button onclick="iniciarEdicionDoc('${doc.id}', '${escapeJS(doc.titulo)}', '${doc.tipo}', '${doc.archivo_url}', '${doc.imagen_url || ''}')" class="btn-primary" style="padding:6px 12px;font-size:0.78rem;margin-right:6px;">
                            Editar
                        </button>
                        <button onclick="eliminarDocumento('${doc.id}', '${doc.archivo_url}', '${doc.imagen_url || ''}')" class="btn-primary btn-danger" style="padding:6px 12px;font-size:0.78rem;">
                            Eliminar
                        </button>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
        } else {
            tableBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">No hay documentos registrados.</td></tr>`;
        }
        actualizarMetricas();
    } catch (err) {
        console.error("Error al listar documentos:", err);
        tableBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--danger-color);">Error al cargar documentos.</td></tr>`;
    }
}

// Iniciar Modo Edición Documento
function iniciarEdicionDoc(id, titulo, tipo, archivoUrl, imagenUrl) {
    document.getElementById("edit-doc-id").value = id;
    document.getElementById("doc-titulo").value = titulo;
    document.getElementById("doc-tipo").value = tipo;
    docExistenteUrl = archivoUrl;
    docExistenteImgUrl = imagenUrl || "";

    // Ajustar visibilidad e inputs para portada
    const grpDocImagenEl = document.getElementById("grp-doc-imagen");
    if (tipo === "circular") {
        grpDocImagenEl.style.display = "block";
        document.getElementById("doc-imagen").required = false;
        document.getElementById("lbl-doc-imagen").textContent = "Reemplazar Portada de la Circular (Opcional)";
    } else {
        grpDocImagenEl.style.display = "none";
    }

    // Cambiar estilos y etiquetas del formulario
    document.getElementById("card-doc-form").classList.add("form-editando");
    document.getElementById("edit-doc-badge").style.display = "inline-block";
    document.getElementById("btn-cancel-edit-doc").style.display = "block";
    document.getElementById("form-doc-title").textContent = "Editar Circular o Formato";
    document.getElementById("btn-subir-doc").textContent = "Guardar Cambios";
    
    // El archivo principal ya no es obligatorio al editar
    document.getElementById("doc-file").required = false;
    document.getElementById("lbl-doc-file").textContent = "Reemplazar Archivo (Opcional)";

    document.getElementById("card-doc-form").scrollIntoView({ behavior: "smooth" });
}

// Cancelar Edición Documento
function cancelarEdicionDoc() {
    document.getElementById("edit-doc-id").value = "";
    document.getElementById("form-documento").reset();
    docExistenteUrl = "";
    docExistenteImgUrl = "";

    document.getElementById("card-doc-form").classList.remove("form-editando");
    document.getElementById("edit-doc-badge").style.display = "none";
    document.getElementById("btn-cancel-edit-doc").style.display = "none";
    document.getElementById("form-doc-title").textContent = "Subir Nueva Circular o Formato";
    document.getElementById("btn-subir-doc").textContent = "Subir y Registrar";
    document.getElementById("lbl-doc-file").textContent = "Seleccionar Archivo";
    document.getElementById("lbl-doc-imagen").textContent = "Imagen de Portada de la Circular";

    // Ajustar visibilidad del selector de imagen según el tipo seleccionado al reiniciar
    const docTipoEl = document.getElementById("doc-tipo");
    const grpDocImagenEl = document.getElementById("grp-doc-imagen");
    if (docTipoEl.value === "circular") {
        grpDocImagenEl.style.display = "block";
    } else {
        grpDocImagenEl.style.display = "none";
    }
}

// Agregar o Editar Documento
async function gestionarDocumento(e) {
    e.preventDefault();
    const docId = document.getElementById("edit-doc-id").value;
    const titulo = document.getElementById("doc-titulo").value;
    const tipo = document.getElementById("doc-tipo").value;
    const fileInput = document.getElementById("doc-file");
    const file = fileInput.files[0];
    const imageInput = document.getElementById("doc-imagen");
    const imageFile = imageInput.files[0];
    const btn = document.getElementById("btn-subir-doc");

    const esEdicion = docId !== "";

    // Si no es edición, el archivo principal es obligatorio
    if (!esEdicion && !file) {
        mostrarAlertaGlobal("Por favor seleccione un archivo para subir.", "danger");
        return;
    }

    // Si no es edición y es una circular, la imagen de portada es obligatoria
    if (!esEdicion && tipo === "circular" && !imageFile) {
        mostrarAlertaGlobal("Por favor seleccione una imagen de portada para la circular.", "danger");
        return;
    }

    btn.disabled = true;
    btn.textContent = esEdicion ? "Guardando cambios..." : "Subiendo archivos...";
    ocultarAlertaGlobal();

    try {
        let finalUrl = docExistenteUrl;
        let finalImgUrl = tipo === "circular" ? docExistenteImgUrl : null;

        // 1. Subir archivo principal si se seleccionó uno
        if (file) {
            const uniqueFileName = `${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
            const { data: uploadData, error: uploadError } = await window.supabaseClient.storage
                .from("repositorio")
                .upload(uniqueFileName, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = window.supabaseClient.storage
                .from("repositorio")
                .getPublicUrl(uniqueFileName);
            
            finalUrl = publicUrl;

            // Intentar borrar archivo anterior si es edición
            if (esEdicion && docExistenteUrl) {
                const oldFileName = docExistenteUrl.substring(docExistenteUrl.lastIndexOf('/') + 1);
                await window.supabaseClient.storage.from("repositorio").remove([oldFileName]);
            }
        }

        // 2. Subir imagen de portada si es circular y se seleccionó una
        if (tipo === "circular" && imageFile) {
            const uniqueImgName = `cover_${Date.now()}_${imageFile.name.replace(/\s+/g, '_')}`;
            const { data: uploadImgData, error: uploadImgError } = await window.supabaseClient.storage
                .from("repositorio")
                .upload(uniqueImgName, imageFile);

            if (uploadImgError) throw uploadImgError;

            const { data: { publicUrl: publicImgUrl } } = window.supabaseClient.storage
                .from("repositorio")
                .getPublicUrl(uniqueImgName);

            finalImgUrl = publicImgUrl;

            // Intentar borrar portada anterior si es edición
            if (esEdicion && docExistenteImgUrl) {
                const oldImgName = docExistenteImgUrl.substring(docExistenteImgUrl.lastIndexOf('/') + 1);
                await window.supabaseClient.storage.from("repositorio").remove([oldImgName]);
            }
        }

        if (esEdicion) {
            // Actualizar en base de datos
            const { error: dbError } = await window.supabaseClient
                .from("documentos")
                .update({
                    titulo,
                    tipo,
                    archivo_url: finalUrl,
                    imagen_url: finalImgUrl
                })
                .eq("id", docId);

            if (dbError) throw dbError;
            mostrarAlertaGlobal(`Documento "${titulo}" actualizado con éxito.`, "success");
            cancelarEdicionDoc();
        } else {
            // Registrar nuevo en base de datos
            const { error: dbError } = await window.supabaseClient
                .from("documentos")
                .insert({
                    titulo,
                    tipo,
                    archivo_url: finalUrl,
                    imagen_url: finalImgUrl
                });

            if (dbError) throw dbError;
            mostrarAlertaGlobal(`Documento "${titulo}" subido y registrado con éxito.`, "success");
            document.getElementById("form-documento").reset();
            cancelarEdicionDoc();
        }

        listarDocumentosAdmin();
    } catch (err) {
        console.error("Error al gestionar documento:", err);
        mostrarAlertaGlobal("Error al guardar la información en Supabase.", "danger");
    } finally {
        btn.disabled = false;
        btn.textContent = esEdicion ? "Guardar Cambios" : "Subir y Registrar";
    }
}

// Eliminar Documento
async function eliminarDocumento(id, archivoUrl, imagenUrl) {
    if (!confirm("¿Está seguro de que desea eliminar este documento? Se borrará de la base de datos y el Storage.")) return;

    ocultarAlertaGlobal();

    try {
        // Borrar registro de la base de datos primero
        const { error: dbError } = await window.supabaseClient
            .from("documentos")
            .delete()
            .eq("id", id);

        if (dbError) throw dbError;

        // Borrar archivos del Storage
        const filesToDelete = [];
        if (archivoUrl) {
            const fileName = archivoUrl.substring(archivoUrl.lastIndexOf('/') + 1);
            filesToDelete.push(fileName);
        }
        if (imagenUrl) {
            const imgName = imagenUrl.substring(imagenUrl.lastIndexOf('/') + 1);
            filesToDelete.push(imgName);
        }

        if (filesToDelete.length > 0) {
            const { error: storageError } = await window.supabaseClient.storage
                .from("repositorio")
                .remove(filesToDelete);

            if (storageError) {
                console.warn("Se eliminó el registro de base de datos, pero hubo problemas al borrar archivos físicos del Storage:", storageError);
            }
        }

        mostrarAlertaGlobal("Documento eliminado correctamente.", "success");
        listarDocumentosAdmin();
    } catch (err) {
        console.error("Error al eliminar documento:", err);
        mostrarAlertaGlobal("Error al eliminar el documento.", "danger");
    }
}

/* ==========================================================================
   Operaciones CRUD: Avisos (Banners)
   ========================================================================== */

// Listar Avisos
async function listarConvocatoriasAdmin() {
    const tableBody = document.getElementById("admin-table-convs");
    tableBody.innerHTML = `<tr><td colspan="4" style="text-align: center;">Cargando avisos...</td></tr>`;

    try {
        const { data, error } = await window.supabaseClient
            .from("convocatorias")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        tableBody.innerHTML = "";

        if (data && data.length > 0) {
            data.forEach(aviso => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td><img src="${aviso.archivo_url}" class="thumbnail-admin" alt="miniatura"></td>
                    <td><strong style="font-size:0.88rem;">${escapeHTML(aviso.titulo)}</strong></td>
                    <td style="text-align: center;">
                        <label class="switch">
                            <input type="checkbox" ${aviso.activo ? 'checked' : ''} onchange="toggleEstadoConvocatoria('${aviso.id}', this.checked)">
                            <span class="slider"></span>
                        </label>
                    </td>
                    <td style="text-align: center; white-space: nowrap;">
                        <button onclick="iniciarEdicionConv('${aviso.id}', '${escapeJS(aviso.titulo)}', '${escapeJS(aviso.descripcion || '')}', '${aviso.archivo_url}')" class="btn-primary" style="padding:6px 12px;font-size:0.78rem;margin-right:6px;">
                            Editar
                        </button>
                        <button onclick="eliminarConvocatoria('${aviso.id}', '${aviso.archivo_url}')" class="btn-primary btn-danger" style="padding:6px 12px;font-size:0.78rem;">
                            Eliminar
                        </button>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
        } else {
            tableBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">No hay avisos registrados.</td></tr>`;
        }
        actualizarMetricas();
    } catch (err) {
        console.error("Error al listar convocatorias/avisos:", err);
        tableBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--danger-color);">Error al cargar avisos.</td></tr>`;
    }
}

// Iniciar Modo Edición Convocatoria/Aviso
let convExistenteUrl = "";
function iniciarEdicionConv(id, titulo, descripcion, archivoUrl) {
    document.getElementById("edit-conv-id").value = id;
    document.getElementById("conv-titulo").value = titulo;
    document.getElementById("conv-descripcion").value = descripcion;
    convExistenteUrl = archivoUrl;

    // Cambiar estilos y etiquetas
    document.getElementById("card-conv-form").classList.add("form-editando");
    document.getElementById("edit-conv-badge").style.display = "inline-block";
    document.getElementById("btn-cancel-edit-conv").style.display = "block";
    document.getElementById("form-conv-title").textContent = "Editar Aviso (Banner)";
    document.getElementById("btn-subir-conv").textContent = "Guardar Cambios";
    
    // Archivo opcional al editar
    document.getElementById("lbl-conv-file").textContent = "Reemplazar Imagen de Banner (Opcional)";

    document.getElementById("card-conv-form").scrollIntoView({ behavior: "smooth" });
}

// Cancelar Edición Convocatoria/Aviso
function cancelarEdicionConv() {
    document.getElementById("edit-conv-id").value = "";
    document.getElementById("form-convocatoria").reset();
    convExistenteUrl = "";

    document.getElementById("card-conv-form").classList.remove("form-editando");
    document.getElementById("edit-conv-badge").style.display = "none";
    document.getElementById("btn-cancel-edit-conv").style.display = "none";
    document.getElementById("form-conv-title").textContent = "Publicar Nuevo Aviso (Banner)";
    document.getElementById("btn-subir-conv").textContent = "Publicar Banner";
    document.getElementById("lbl-conv-file").textContent = "Seleccionar Imagen de Banner";
}

// Agregar o Editar Convocatoria/Aviso (Banner)
async function gestionarConvocatoria(e) {
    e.preventDefault();
    const convId = document.getElementById("edit-conv-id").value;
    const titulo = document.getElementById("conv-titulo").value;
    const descripcion = document.getElementById("conv-descripcion").value; // enlace_url
    const fileInput = document.getElementById("conv-file");
    const file = fileInput.files[0];
    const btn = document.getElementById("btn-subir-conv");

    const esEdicion = convId !== "";

    // Si no es edición, la imagen de banner es obligatoria
    if (!esEdicion && !file) {
        mostrarAlertaGlobal("Por favor seleccione una imagen de banner.", "danger");
        return;
    }

    btn.disabled = true;
    btn.textContent = esEdicion ? "Guardando cambios..." : "Publicando aviso...";
    ocultarAlertaGlobal();

    try {
        let finalUrl = convExistenteUrl;

        // Si se seleccionó un archivo nuevo, subirlo
        if (file) {
            const uniqueFileName = `${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
            const { data: uploadData, error: uploadError } = await window.supabaseClient.storage
                .from("repositorio")
                .upload(uniqueFileName, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = window.supabaseClient.storage
                .from("repositorio")
                .getPublicUrl(uniqueFileName);
            
            finalUrl = publicUrl;

            // Borrar banner anterior del Storage si es edición
            if (esEdicion && convExistenteUrl) {
                const oldFileName = convExistenteUrl.substring(convExistenteUrl.lastIndexOf('/') + 1);
                await window.supabaseClient.storage.from("repositorio").remove([oldFileName]);
            }
        }

        if (esEdicion) {
            // Actualizar
            const { error: dbError } = await window.supabaseClient
                .from("convocatorias")
                .update({
                    titulo,
                    descripcion, // enlace
                    archivo_url: finalUrl
                })
                .eq("id", convId);

            if (dbError) throw dbError;
            mostrarAlertaGlobal(`Aviso "${titulo}" actualizado con éxito.`, "success");
            cancelarEdicionConv();
        } else {
            // Insertar
            const { error: dbError } = await window.supabaseClient
                .from("convocatorias")
                .insert({
                    titulo,
                    descripcion, // enlace
                    archivo_url: finalUrl,
                    activo: true
                });

            if (dbError) throw dbError;
            mostrarAlertaGlobal(`Aviso "${titulo}" publicado con éxito.`, "success");
            document.getElementById("form-convocatoria").reset();
        }

        listarConvocatoriasAdmin();
    } catch (err) {
        console.error("Error al gestionar aviso:", err);
        mostrarAlertaGlobal("Error al guardar el aviso en Supabase.", "danger");
    } finally {
        btn.disabled = false;
        btn.textContent = esEdicion ? "Guardar Cambios" : "Publicar Banner";
    }
}

// Alternar estado activo de convocatoria
async function toggleEstadoConvocatoria(id, nuevoEstado) {
    ocultarAlertaGlobal();
    try {
        const { error } = await window.supabaseClient
            .from("convocatorias")
            .update({ activo: nuevoEstado })
            .eq("id", id);

        if (error) throw error;
        
        mostrarAlertaGlobal(`Estado de aviso/banner actualizado correctamente.`, "success");
    } catch (err) {
        console.error("Error al actualizar estado:", err);
        mostrarAlertaGlobal("Error al cambiar el estado del aviso.", "danger");
        listarConvocatoriasAdmin(); // Revertir switch
    }
}

// Eliminar Convocatoria/Aviso
async function eliminarConvocatoria(id, archivoUrl) {
    if (!confirm("¿Está seguro de que desea eliminar este aviso? Se borrará permanentemente de la base de datos y la imagen del Storage.")) return;

    ocultarAlertaGlobal();

    try {
        const { error: dbError } = await window.supabaseClient
            .from("convocatorias")
            .delete()
            .eq("id", id);

        if (dbError) throw dbError;

        if (archivoUrl) {
            const fileName = archivoUrl.substring(archivoUrl.lastIndexOf('/') + 1);
            const { error: storageError } = await window.supabaseClient.storage
                .from("repositorio")
                .remove([fileName]);

            if (storageError) {
                console.warn("Aviso eliminado pero la imagen no pudo ser borrada del Storage:", storageError);
            }
        }

        mostrarAlertaGlobal("Aviso eliminado correctamente.", "success");
        listarConvocatoriasAdmin();
    } catch (err) {
        console.error("Error al eliminar convocatoria:", err);
        mostrarAlertaGlobal("Error al eliminar el aviso.", "danger");
    }
}

/* ==========================================================================
   Funciones Auxiliares de Alertas y Escapado
   ========================================================================== */

function mostrarAlertaLogin(msg) {
    const alertEl = document.getElementById("login-alert");
    alertEl.textContent = msg;
    alertEl.style.display = "block";
}

function ocultarAlertaLogin() {
    document.getElementById("login-alert").style.display = "none";
}

function mostrarAlertaGlobal(msg, tipo) {
    const alertEl = document.getElementById("panel-alert");
    alertEl.className = `alert alert-${tipo}`;
    alertEl.textContent = msg;
    alertEl.style.display = "block";
    
    // Auto-ocultar después de 5 segundos
    setTimeout(() => {
        alertEl.style.display = "none";
    }, 5000);
}

function ocultarAlertaGlobal() {
    document.getElementById("panel-alert").style.display = "none";
}

// Escapar caracteres HTML para evitar XSS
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

// Escapar strings para argumentos JS dentro de atributos HTML
function escapeJS(str) {
    if (!str) return "";
    return str
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'")
        .replace(/"/g, '\\"')
        .replace(/\n/g, "\\n")
        .replace(/\r/g, "\\r");
}

/* ==========================================================================
   Navegación móvil — Drawer sidebar
   ========================================================================== */
(function () {
    function initMobileNav() {
        const hamburger = document.getElementById('mobile-hamburger');
        const sidebar   = document.querySelector('.dashboard-sidebar');
        const overlay   = document.getElementById('sidebar-overlay');

        if (!hamburger || !sidebar || !overlay) return;

        function openSidebar() {
            sidebar.classList.add('sidebar-open');
            overlay.classList.add('visible');
            hamburger.classList.add('open');
            hamburger.setAttribute('aria-expanded', 'true');
            document.body.style.overflow = 'hidden';
        }

        function closeSidebar() {
            sidebar.classList.remove('sidebar-open');
            overlay.classList.remove('visible');
            hamburger.classList.remove('open');
            hamburger.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        }

        hamburger.addEventListener('click', () => {
            sidebar.classList.contains('sidebar-open') ? closeSidebar() : openSidebar();
        });

        overlay.addEventListener('click', closeSidebar);

        sidebar.querySelectorAll('.sidebar-nav a').forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 768) closeSidebar();
            });
        });

        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') closeSidebar();
        });

        // Asegurar que el sidebar arranca cerrado en móvil
        if (window.innerWidth <= 768) {
            closeSidebar();
        }
    }

    // Inicializar cuando el panel admin se hace visible
    const adminPanel = document.getElementById('admin-panel');
    if (adminPanel) {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach(m => {
                if (m.attributeName === 'style' && adminPanel.style.display !== 'none') {
                    initMobileNav();
                    observer.disconnect();
                }
            });
        });
        observer.observe(adminPanel, { attributes: true });
    }
})();
