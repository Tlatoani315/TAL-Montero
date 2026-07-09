# Portal Web — Supervisión Escolar Sección 36 SNTE
### Región Tecámac · Estado de México

> Proyecto de estadía profesional desarrollado por **Christian Manuel Montero Martínez**  
> Técnico en Informática · CBT No. 2 Lic. Carlos Pichardo

---

## Descripción

Portal de consulta y recursos digitales para la Supervisión Escolar Sección 36 de la Región Tecámac (SNTE). Centraliza el acceso a circulares, formatos oficiales y avisos institucionales para directivos y docentes de la región.

---

## Características

- **Carrusel de avisos** — banners rotativos configurables desde el panel admin
- **Circulares informativas** — grid visual con imagen de portada, abre PDF al hacer clic
- **Formatos oficiales** — descarga directa de plantillas (.pdf, .xlsx, .docx)
- **Panel de administración** — dashboard privado con autenticación, CRUD completo de documentos y avisos
- **Formulario de contacto** — integrado con Netlify Forms, envío AJAX sin recarga
- **Diseño responsive** — adaptado para escritorio, tablet y móvil
- **Interfaz moderna** — glassmorphism, animaciones CSS, dark sidebar en el admin

---

## Stack Tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | HTML5, CSS3 (vanilla), JavaScript ES6 |
| Base de datos | [Supabase](https://supabase.com) (PostgreSQL) |
| Autenticación | Supabase Auth (email/password) |
| Storage | Supabase Storage (bucket `repositorio`) |
| Formulario | Netlify Forms |
| Deploy | Netlify / GitHub Pages |

---

## Estructura del Proyecto

```
TAL-Montero/
├── index.html          # Página pública principal
├── admin.html          # Panel de administración (requiere login)
├── estilos.css         # Estilos de la página pública
├── dashboard.css       # Estilos del panel admin
├── img/
│   ├── logo-snte.avif
│   ├── snte-fachada.png
│   └── snte-lema.avif
└── js/
    ├── config.js       # Inicialización del cliente Supabase
    ├── app.js          # Lógica pública (carrusel, carga de datos, contacto)
    └── admin.js        # Lógica admin (auth, CRUD documentos y avisos)
```

---

## Base de Datos (Supabase)

### Tabla `documentos`
| Campo | Tipo | Descripción |
|---|---|---|
| `id` | uuid | Clave primaria |
| `titulo` | text | Nombre del documento |
| `tipo` | text | `circular` o `formato` |
| `archivo_url` | text | URL pública del archivo en Storage |
| `imagen_url` | text | URL de portada (solo circulares) |
| `created_at` | timestamp | Fecha de creación |

### Tabla `convocatorias`
| Campo | Tipo | Descripción |
|---|---|---|
| `id` | uuid | Clave primaria |
| `titulo` | text | Identificador del banner |
| `descripcion` | text | Enlace de redirección al hacer clic (opcional) |
| `archivo_url` | text | URL de la imagen del banner |
| `activo` | boolean | Controla si aparece en el carrusel |
| `created_at` | timestamp | Fecha de creación |

### Storage
- Bucket: `repositorio` (público)
- Archivos nombrados como `{timestamp}_{nombre_original}`

---

## Configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/Tlatoani315/TAL-Montero.git
cd TAL-Montero
```

### 2. Configurar Supabase

Edita `js/config.js` con las credenciales de tu proyecto:

```js
const SUPABASE_URL      = "https://TU_PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "TU_ANON_KEY_PUBLICA";
```

> La `ANON_KEY` es pública por diseño. Asegúrate de tener **RLS (Row Level Security)** habilitado en tus tablas.

### 3. Políticas RLS recomendadas

```sql
-- documentos: lectura pública, escritura solo autenticados
CREATE POLICY "Lectura pública" ON documentos FOR SELECT USING (true);
CREATE POLICY "Solo admin escribe" ON documentos FOR ALL USING (auth.role() = 'authenticated');

-- convocatorias: igual
CREATE POLICY "Lectura pública" ON convocatorias FOR SELECT USING (true);
CREATE POLICY "Solo admin escribe" ON convocatorias FOR ALL USING (auth.role() = 'authenticated');
```

### 4. Deploy en Netlify

1. Conecta el repositorio de GitHub en [app.netlify.com](https://app.netlify.com)
2. Sin configuración de build — es un sitio estático puro
3. Netlify detecta automáticamente el formulario `data-netlify="true"`
4. Los envíos del formulario aparecen en **Netlify → Forms**

---

## Contacto Institucional

| | |
|---|---|
| **Dirección** | Calle José Revueltas s/n, entre Sor Juana y Agricultura, Col. San Cristóbal Centro, Ecatepec, Estado de México, C.P. 55000 |
| **Teléfonos** | 51 16 71 12 · 51 16 74 44 |
| **Correo** | contactoseccion36@snte.org.mx |
| **Horario** | Lunes a Viernes, 9:00 — 16:00 hrs. |

---

## Autor

**Christian Manuel Montero Martínez**  
Técnico en Informática  
CBT No. 2 Lic. Carlos Pichardo · 2026

---

<div align="center">
  <sub>Desarrollado con dedicación para la Supervisión Escolar Sección 36 SNTE · Región Tecámac</sub>
</div>
