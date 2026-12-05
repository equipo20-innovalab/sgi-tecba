# 📘 Manual de Usuario — Habilitación Inteligente (SGI TECBA)

**Versión de la plataforma:** Producción Web (`https://habilitacioninteligente.vercel.app/`)  
**Ámbito:** Ciudad Autónoma de Buenos Aires (CABA)  
**Última actualización:** Diciembre 2026

---

## 1. ¿Qué es Habilitación Inteligente?

**Habilitación Inteligente (SGI TECBA)** es una plataforma web gratuita y de consulta orientativa que reúne en un solo lugar la información territorial, catastral y normativa necesaria para evaluar la apertura de un comercio o actividad económica en la Ciudad Autónoma de Buenos Aires.

El sistema combina datos públicos oficiales de la Ciudad (USIG, EPOK / Ciudad 3D, BA Data y guías de trámites de AGC/GCBA) y ofrece:
- Un **buscador guiado** por actividad comercial (rubro) y ubicación, con soporte de **dictado por voz**.
- Un **Visor Geográfico Urbano 3D** con la parcela destacada y su ficha urbanística.
- Un **panel de datos territoriales y antecedentes** del inmueble y la comuna.
- Una **hoja de ruta interactiva de trámites** con seguimiento visual de avance.
- Un **Asistente SGI** conversacional con inteligencia artificial para responder dudas sobre tu trámite.
- Secciones abiertas de exploración: **Rubros**, **Cobertura** y **Fuentes**.

> ⚠️ **Carácter orientativo:** La información mostrada tiene fines informativos y de pre-factibilidad. No reemplaza el asesoramiento de un profesional matriculado ni los canales oficiales de tramitación del Gobierno de la Ciudad de Buenos Aires.

---

## 2. Acceso y Requisitos

- **Dirección web:** [https://habilitacioninteligente.vercel.app/](https://habilitacioninteligente.vercel.app/)
- **Dispositivos compatibles:** Computadoras de escritorio, notebooks, tablets y teléfonos celulares (diseño adaptable).
- **Navegadores recomendados:** Google Chrome, Mozilla Firefox, Microsoft Edge o Safari actualizados.
- **Permisos opcionales:** Si querés usar la búsqueda por voz, el navegador te pedirá permiso para acceder al micrófono.

---

## 3. Navegación Principal

En la parte superior de la pantalla encontrás la barra de navegación con el logo **Habilitación Inteligente** y cuatro secciones:

1. **Inicio:** Buscador principal, Visor Geográfico 3D y resultados de consulta.
2. **Rubros:** Catálogo completo de actividades habilitables, sus requisitos y el ranking por comuna.
3. **Cobertura:** Panel de transparencia y calidad de datos del padrón histórico.
4. **Fuentes:** Origen de la información, metodología de cruce de datos y límites del sistema.

📱 **En celulares:** Las secciones se agrupan dentro del botón de menú (**☰**) ubicado arriba a la derecha. Al tocarlo se despliega el menú y se cierra automáticamente al elegir una opción.

---

## 4. Cómo Realizar una Consulta (Paso a Paso)

### Paso 1: Elegir la actividad comercial (Rubro)
1. Hacé clic o tocá el campo **"¿Qué actividad querés habilitar?"**.
2. Empezá a escribir al menos una letra relacionada con tu negocio (por ejemplo: `cafetería`, `pizza`, `peluquería`, `ropa`).
   - *Nota:* La lista de sugerencias permanece oculta mientras el campo está vacío para mantener la pantalla despejada y se despliega automáticamente apenas empezás a escribir.
3. Recorré las opciones sugeridas (podés usar el mouse, el dedo o las flechas `↑` / `↓` + `Enter` del teclado; `Esc` cierra la lista) y seleccioná la actividad que corresponda.

### Paso 2: Ingresar la dirección del local
1. Hacé clic o tocá el campo **"¿Dónde querés abrirlo?"**.
2. Escribí la dirección exacta en CABA con **nombre de calle y altura** (por ejemplo: `Av. Corrientes 2500` o `Lavalle 1345, CABA`).
   - *Tip:* Si te equivocaste al escribir, tocá el botón **`✕`** que aparece dentro del campo a la derecha para borrar toda la dirección en un clic.

### Uso opcional: Dictado por voz 🎙️
Si preferís dictar la consulta en lugar de escribir:
1. Tocá el botón circular del **micrófono** junto al botón Buscar.
2. Permití el uso del micrófono si el navegador lo solicita.
3. Hablá de forma natural, por ejemplo: *"Quiero abrir una cafetería en Lavalle 1345"*.
4. El sistema completará automáticamente el rubro y la dirección detectados para que puedas revisarlos antes de confirmar.
5. Si necesitás frenar la grabación antes de tiempo, volvé a tocar el botón del micrófono.

### Paso 3: Iniciar la búsqueda
1. Una vez completados ambos campos, presioná el botón **"Buscar →"**.
2. Aparecerá un aviso de carga mientras el sistema cruza la actividad y la parcela en las fuentes oficiales (puede demorar unos segundos).
3. Al recibir la respuesta, la pantalla se desplazará automáticamente hacia el mapa y los resultados.

---

## 5. Barra de Resumen, Edición y Nueva Búsqueda

Una vez que obtenés resultados, el formulario completo se contrae en una **barra compacta superior** (`Consulta actual`) que muestra el rubro y la dirección consultada junto a dos acciones rápidas:

- **✏️ Modificar:** Vuelve a abrir el buscador con tu actividad y dirección precargadas para ajustar algún dato sin empezar de cero. Si cambiás de opinión, podés tocar **"✕ Cancelar y volver al resultado actual"**.
- **↺ Nueva búsqueda:** Limpia toda la consulta actual y te devuelve al inicio limpio para realizar una búsqueda completamente nueva.

---

## 6. Interpretación de los Resultados

Debajo del buscador vas a encontrar tres bloques principales:

### 6.1. Visor Geográfico Urbano (Mapa 3D)
- Muestra una vista aérea/satelital de la Ciudad de Buenos Aires con volumetría 3D de edificios.
- Al buscar una dirección válida en CABA, el mapa centra la cámara en la parcela, resalta el lote y despliega una **ficha emergente (popup)** con información oficial de **Ciudad 3D / EPOK**:
  - Dirección normalizada y clave catastral **SMP** (Sección - Manzana - Parcela).
  - Barrio y Comuna.
  - Superficie edificada, unidades funcionales, pisos sobre/bajo rasante y superficie de parcela.
  - Altura máxima permitida (Código Urbanístico), incidencia UVA, alícuota, distrito y catalogación (si aplica).
  - Enlaces directos a planos (**Croquis de parcela**, **Perímetro de manzana**, **Plano índice**) y **"Ver ficha en Ciudad 3D ↗"**.
- **Controles del mapa:** Botones **`+`** y **`-`** arriba a la izquierda para hacer zoom; podés arrastrar con el mouse o dedo para desplazarte.
- **Botón principal:** Debajo del mapa aparece el botón **"Ver trámites →"**, que te lleva a tu hoja de ruta personalizada.

### 6.2. Panel "Resultado de consulta"
Presenta un resumen estructurado de la parcela:
- **Tarjetas principales:**
  1. **Comuna y Barrio** (incluyendo el origen y nivel de confianza del dato).
  2. **Superficie y Catastro (S-M-P)** con el desglose de Sección, Manzana y Parcela.
  3. **Habilitaciones en la comuna**, según el padrón histórico de BA Data.
- **Actividad detectada:** Confirma el rubro asignado a la consulta.
- **Información Catastral y Territorial (USIG · GCBA):** Detalla Barrio, Sección, Manzana, Parcela, Código Postal, Área Hospitalaria, Comisaría Vecinal y Distrito Escolar.
- **Habilitaciones asociadas a esta parcela:** Listado histórico de habilitaciones registradas en ese mismo inmueble (rubro, dirección, año y superficie).
- **Código Urbanístico de la parcela:** Sección desplegable (*"Ver todos los atributos del Código Urbanístico"*) cuando hay atributos técnicos disponibles.
- **Habilitaciones del mismo rubro:** Antecedentes cercanos de la misma actividad comercial (cuando existen registros).
- **Fuentes:** Enlaces a las fuentes oficiales utilizadas en la consulta.

### 6.3. Accesos rápidos ("Explorar el sistema")
Al final de la pantalla de inicio tenés accesos directos a **Rubros y requisitos**, **Cobertura del padrón** y **Fuentes y metodología**.

---

## 7. Hoja de Ruta: "Tu camino para abrir el local" y Asistente SGI

Al hacer clic en **"Ver trámites →"**, accedés a la vista de gestión de trámites. Podés volver en cualquier momento con el botón **"← Volver"** (arriba a la izquierda).

### 7.1. Circuito de Trámites y Meta
- En la parte superior de la lista se muestra una barra visual en forma de recorrido (**Circuito de Trámites y Meta**) con la cantidad y porcentaje de pasos completados (ej.: `1 de 9 completados (11%)`).
- A medida que marcás trámites como realizados, el circuito se va iluminando en amarillo hasta llegar a la bandera roja de meta.

### 7.2. Listado de pasos interactivos
Cada tarjeta numerada representa un trámite o requisito para tu actividad e incluye:
- **Título y descripción** de la documentación necesaria.
- **Etapa y obligatoriedad** (ej.: previa, habilitación, operativa; obligatorio o condicional).
- **Botón "Marcar como hecho" / "Completado ✓":** Tocá este botón para llevar tu propio control de avance (cambia la tarjeta a verde y actualiza el circuito). Podés desmarcarlo volviendo a tocarlo.
- **Botón "Información oficial ↗" (o "Iniciar gestión"):** En los trámites que cuentan con guía oficial en el portal de GCBA, abre el sitio oficial en una pestaña nueva.

### 7.3. Asistente SGI (Chat Inteligente)
En computadoras aparece a la **izquierda** de los trámites; en celulares aparece **debajo** de la lista de trámites para que veas primero los pasos a seguir sin tener que hacer scroll largo.

**¿Cómo usarlo?**
- **Contexto automático:** El asistente ya sabe qué **rubro** y **dirección** consultaste, por lo que no hace falta repetirlos en cada pregunta.
- **Consultas rápidas:** Podés tocar cualquiera de los 4 accesos rápidos sobre la caja de texto:
  - *Tu avance*
  - *Fuentes oficiales*
  - *Preguntas frecuentes*
  - *Ver más opciones*
- **Pregunta libre:** Escribí tu consulta en *"Escribí tu consulta..."* y presioná `Enter` o el botón **`➤`**.
- **Sugerencias post-respuesta:** Luego de cada respuesta, el asistente ofrece botones de seguimiento rápido (como *"¿Qué documentación necesito?"* o *"Explicame el paso 1"*).
- **Alcance del asistente:** Está diseñado exclusivamente para orientar sobre habilitaciones comerciales, requisitos y normativa de CABA; declinará preguntas ajenas a esa temática.

---

## 8. Secciones Complementarias del Sistema

### 8.1. Rubros y requisitos (`Rubros`)
Ideal si querés explorar actividades antes de definir un local:
- **Buscador de rubros:** Filtrá en tiempo real entre más de 900 rubros habilitables.
- **Detalle por etapas:** Al elegir un rubro de la lista, se muestran sus requisitos agrupados por etapa, organismo interviniente, cuándo aplica y enlace oficial.
- **Panorama territorial ("Rubros más habilitados por comuna"):** Al final de la página podés elegir cualquier **Comuna (1 a 15)** en el selector para ver el ranking de las 10 actividades más registradas en esa zona.

### 8.2. Cobertura del padrón (`Cobertura`)
Tablero de transparencia sobre los datos del padrón histórico (+216.000 habilitaciones):
- **Tarjetas resumen:** Registros analizados, campos monitoreados, expectativas cumplidas y comunas con datos.
- **Tabla "Cobertura por campo":** Porcentaje de completitud de los 22 campos monitoreados y su estado (*Cumple*, *Debajo*, *Sin umbral*).
- **Origen de la comuna y distribución:** Proporción de registros geocodificados por Catastro, Archivo original o Callejero, y volumen total de habilitaciones por comuna.

### 8.3. Fuentes y metodología (`Fuentes`)
Explica de dónde provienen los datos y cómo se construyen las respuestas:
- **Contadores en vivo:** Cantidad actualizada de registros en Habilitaciones, Fichas EPOK, Requisitos y Código Urbanístico.
- **Detalle de fuentes:** Habilitaciones aprobadas, Fichas EPOK, Catastro y callejero, Rubros y requisitos, y Código Urbanístico, con enlace al Portal de Datos Abiertos de Buenos Aires.
- **Cómo se arma una respuesta:** Flujo de 5 etapas (Interpretación → Geolocalización → Cruce de datos → Requisitos → Cobertura).
- **Alcances y límites:** Advertencias metodológicas y de reproducibilidad.

---

## 9. Recomendaciones para Uso en Celular (Mobile)

- Para desplazarte por el mapa sin mover toda la página, arrastrá dentro del recuadro del visor o usá los botones `+` / `-` para acercar o alejar.
- En la vista de trámites, primero verás el **Circuito y los pasos**; si necesitás consultar al **Asistente SGI**, desplazate hacia el final de los pasos.
- En la sección **Cobertura**, la tabla *"Cobertura por campo"* permite deslizar horizontalmente con el dedo sobre la tabla para ver todas las columnas sin perder el formato de la pantalla.
- Para volver a la pantalla principal desde cualquier sección en celular, abrí el menú **`☰`** arriba a la derecha y tocá **"Inicio"** (o tocá el logo superior de **Habilitación Inteligente**).

---

## 10. Preguntas Frecuentes y Solución de Problemas

| Situación | Qué significa / Cómo resolverlo |
| :--- | :--- |
| **El botón "Buscar" aparece deshabilitado** | Verificá que hayas seleccionado un rubro de la lista desplegable y escrito una dirección en *"¿Dónde querés abrirlo?"*. |
| **Escribí un rubro pero no aparece ninguna lista** | Si el campo está vacío no se despliega lista; escribí al menos 1 o 2 letras (ej. `cafe`, `ropa`, `kiosco`). Si no hay coincidencias, probá con un término más general. |
| **El mapa no marca el punto o dice "No disponible"** | Asegurate de ingresar una dirección real dentro de **CABA** con calle y altura exacta (ej. `Av. Santa Fe 1800`). |
| **Error de conexión o demora en la búsqueda** | Algunos servicios externos de la Ciudad (USIG/EPOK) pueden tardar unos segundos. Esperá a que finalice el indicador *"Estamos buscando..."* o volvé a intentar. |
| **El micrófono no transcribe lo que digo** | Verificá los permisos de micrófono del navegador en el ícono de candado junto a la URL, o ingresá los campos manualmente. |
| **En "Rubros" no aparece una actividad muy específica** | Probá buscar sin tildes ni abreviaturas, o consultá al **Asistente SGI** dentro de la vista de trámites para orientación adicional. |
