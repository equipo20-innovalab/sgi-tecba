# Informe de funcionamiento del backend SGI-TECBA

**Estado revisado:** 12 de noviembre de 2026  
**Audiencia:** incorporación y transferencia técnica a una persona del equipo.

## 1. Resumen ejecutivo

El backend es una API REST implementada con FastAPI. Su función es servir al
frontend datos del padrón de habilitaciones comerciales de CABA, los requisitos
por rubro, información catastral y datos para el mapa. También integra consultas
de apertura de locales y expone un asistente conversacional.

La aplicación principal se crea en `app/main.py`. Los endpoints leen datos desde
PostgreSQL mediante SQLAlchemy. El chatbot utiliza LangChain y Groq en el
servidor, y reutiliza funciones de consulta del backend para basar sus respuestas
en los datos del sistema.

En alto nivel:

```text
Navegador / frontend React
        │ HTTP / JSON
        ▼
FastAPI (app/main.py)
        ├── Endpoints REST
        ├── Servicios de negocio y agente conversacional
        ├── PostgreSQL + PostGIS
        └── GeoJSON local de comunas
                 │
                 └── USIG como alternativa de geocodificación
```

## 2. Inicio y organización

La entrada de la aplicación es `app/main.py`:

- Construye la instancia `FastAPI` llamada `app`.
- Define los metadatos de la API y habilita Swagger (`/docs`) y ReDoc
  (`/redoc`).
- Configura CORS para los orígenes permitidos en `CORS_ORIGINS`.
- Registra los routers bajo el prefijo `/api/v1`.
- Expone `/` como ruta raíz informativa.

En desarrollo, desde `backend-api` y usando Git Bash para Windows:

```bash
bash run.sh
```

El script `run.sh` inicia Uvicorn en `127.0.0.1:8000` con recarga automática.
La documentación interactiva queda en `http://localhost:8000/docs`.

La estructura principal es:

```text
backend-api/
├── app/
│   ├── main.py
│   ├── api/v1/endpoints/  # Rutas HTTP agrupadas por funcionalidad
│   ├── core/              # Configuración, conexión DB y rutas de datos
│   ├── models/            # Tablas PostgreSQL representadas en SQLAlchemy
│   ├── schemas/           # Validación y forma de requests/responses
│   └── services/          # Consultas, geocodificación y agente de chat
├── db/
│   ├── schema.sql
│   └── seed/
├── run.sh
├── requirements.txt
└── README.md
```

## 3. Configuración y dependencias

El proyecto documenta Python 3.11 o superior; el entorno validado en el README
es Python 3.11.1. El setup crea un entorno virtual `.venv-py311`, instala las
dependencias desde `requirements.txt` y ejecuta el backend dentro de ese
entorno.

Dependencias y servicios centrales:

- **FastAPI / Uvicorn:** API web y servidor ASGI.
- **Pydantic / pydantic-settings:** validación de datos y configuración.
- **SQLAlchemy / psycopg 3:** consultas ORM y conexión con PostgreSQL.
- **PostgreSQL 15 + PostGIS 3.3:** almacenamiento de las tablas de referencia.
- **LangChain / langchain-groq:** selección y ejecución de herramientas del
  asistente.
- **Groq:** modelo de lenguaje configurado por `GROQ_MODEL`.
- **USIG:** servicio externo utilizado como alternativa para geocodificar.

Variables descritas en `backend-api/.env.example`:

| Variable | Propósito |
|---|---|
| `DATABASE_URL` | URL PostgreSQL con el driver `postgresql+psycopg`. |
| `ENVIRONMENT` | Entorno de ejecución; por defecto, desarrollo. |
| `CORS_ORIGINS` | Orígenes web autorizados, separados por coma. |
| `GROQ_API_KEY` | Secreto necesario para habilitar respuestas del chatbot. |
| `GROQ_MODEL` | Modelo usado por el agente; tiene un valor predeterminado. |
| `INNOVALAB_DATA_DIR` | Ruta opcional a la carpeta `data` que contiene `geo/`. |

### Punto importante de configuración de base de datos

Hay una diferencia que el equipo debe resolver o confirmar antes de una nueva
instalación o despliegue: `app/core/config.py` requiere `DATABASE_URL`, y tanto
`.env.example` como el README documentan esa variable. Sin embargo,
`app/core/database.py` construye la conexión leyendo `PGUSER`, `PGPASSWORD`,
`PGHOST`, `PGPORT` y `PGDATABASE` directamente del entorno; no usa
`settings.DATABASE_URL`. Por eso, configurar únicamente `DATABASE_URL` según el
ejemplo no garantiza que el código actual conecte a esa base.

En Railway esto puede funcionar si el servicio tiene las variables individuales
`PG*` configuradas. En local, hay que comprobar qué variables espera el entorno
real antes de dar por válida la conexión. Esta observación es una discrepancia
entre la documentación/configuración y la implementación actual, no una
instrucción para publicar credenciales. Las claves y contraseñas deben
compartirse por un canal seguro y nunca subirse al repositorio.

## 4. Base de datos y fuentes de información

Los modelos representan cuatro tablas principales:

| Tabla | Contenido y uso |
|---|---|
| `rubros_requisitos` | Checklist curado de trámites y requisitos por rubro y etapa. |
| `habilitaciones` | Padrón histórico de habilitaciones comerciales; registra rubro, comuna, dirección, SMP y otros datos de trazabilidad. |
| `epok_fichas` | Fichas catastrales por SMP, con dirección, coordenadas, superficies y datos originales. |
| `codigo_urbanistico` | Datos del Código Urbanístico por SMP, preservados como JSONB. |

Las fuentes funcionales son:

1. **Padrón de habilitaciones de BA Data:** antecedentes y distribución de
   actividades registradas.
2. **Catastro EPOK:** datos del inmueble asociados al identificador SMP.
3. **Checklist TECBA:** requisitos curados para los trámites.
4. **Código Urbanístico:** atributos disponibles para la parcela.
5. **GeoJSON de comunas:** capa local de límites administrativos que usa el
   mapa.

Los modelos y servicios describen las tablas de consulta como datos de
referencia/solo lectura. El esquema está en `db/schema.sql`; los datasets grandes
se cargan mediante procesos de datos y no se generan automáticamente al iniciar
FastAPI.

## 5. Endpoints disponibles

Todas las rutas de dominio mencionadas abajo están bajo el prefijo `/api/v1`.

| Método y ruta | Función |
|---|---|
| `GET /` | Mensaje, versión y enlace a la documentación. |
| `GET /api/v1/health` | Intenta consultar las tablas principales y devuelve conteos. |
| `GET /api/v1/rubros` | Lista rubros con requisitos disponibles. |
| `GET /api/v1/rubros/{rubro}/requisitos` | Devuelve requisitos generales y específicos del rubro. |
| `GET /api/v1/habilitaciones/cobertura` | Mide datos presentes/ausentes por columna y, cuando existe, su procedencia. |
| `GET /api/v1/habilitaciones/por-comuna/{comuna}` | Cuenta habilitaciones de una comuna. |
| `GET /api/v1/habilitaciones/rubros-por-comuna/{comuna}` | Devuelve rubros más frecuentes, con límite configurable. |
| `GET /api/v1/habilitaciones/buscar-cafeterias` | Busca cafeterías/pizzerías; acepta filtro opcional por comuna. |
| `GET /api/v1/catastro/{smp}` | Busca la ficha EPOK por identificador catastral SMP. |
| `GET /api/v1/mapa/comunas` | Devuelve el GeoJSON local de comunas. |
| `GET /api/v1/mapa/parcelas` | Devuelve parcelas georreferenciadas y sus habilitaciones agrupadas. |
| `POST /api/v1/consulta` | Integra rubro, dirección/SMP, requisitos, antecedentes y catastro. |
| `POST /api/v1/chat` | Genera una respuesta conversacional mediante Groq y herramientas del backend. |

La API también está descrita en Swagger en `/docs`, lo que permite ver los
schemas y probar solicitudes en el entorno local.

## 6. Flujo de consulta integrada (`POST /api/v1/consulta`)

Este endpoint recibe texto libre o un par estructurado `rubro` + `direccion`.
Ejemplo:

```json
{
  "texto": "Quiero abrir una cafetería en Av. Corrientes 2500"
}
```

El servicio `consulta_service.py` realiza, en términos generales, estos pasos:

1. Detecta un SMP si está escrito explícitamente en el texto.
2. Si no se recibió el modo estructurado, intenta extraer actividad y dirección
   con patrones y sinónimos conocidos.
3. Geocodifica una dirección con altura. La estrategia intenta, en orden:
   - un caso piloto precargado para Corrientes 2500;
   - coincidencia aproximada con las direcciones de `epok_fichas`;
   - el servicio USIG.
4. Busca requisitos generales y específicos de la actividad.
5. Busca antecedentes de la actividad en la comuna cuando se conoce.
6. Busca habilitaciones asociadas al SMP o, si no hay SMP, por calle/altura.
7. Obtiene ficha catastral, datos urbanísticos y contexto territorial cuando hay
   identificadores suficientes.
8. Devuelve fuentes, datos de cobertura y pasos sugeridos.
9. Si falta rubro, dirección o altura, devuelve un mensaje aclaratorio en vez de
   adivinar esos datos.

La respuesta se valida con `ConsultaResponse`. Incluye, entre otros campos,
`actividad_detectada`, `ubicacion`, `requisitos`, `competencia_cercana`,
`habilitaciones_parcela`, `ficha_catastral`, `codigo_urbanistico`,
`contexto_territorial`, `cobertura_datos`, `pasos_sugeridos`, `fuentes` y
`mensaje`.

La geocodificación por texto es una ayuda para ubicar la consulta: la asociación
con habilitaciones por dirección requiere coincidencia de calle y altura en el
padrón. El servicio no debe interpretarse como una determinación legal de
habilitabilidad del inmueble.

## 7. Mapa

El backend ofrece dos recursos:

- `GET /api/v1/mapa/comunas` lee `geo/comunas.geojson` desde
  `INNOVALAB_DATA_DIR` (o desde la ruta predeterminada del proyecto). Si el
  archivo no existe, responde `404`.
- `GET /api/v1/mapa/parcelas` cruza `epok_fichas` y `habilitaciones` por SMP.
  Devuelve coordenadas, dirección, cantidad de habilitaciones y rubros. Puede
  filtrar por los límites visibles del mapa (`oeste`, `sur`, `este`, `norte`),
  comuna y rubro; usa `limite` y `offset` para limitar/paginar resultados.

En el componente de mapa del frontend revisado, la interfaz obtiene el GeoJSON
de comunas y muestra la ubicación de una consulta cuando esta trae coordenadas.
El endpoint de parcelas existe, pero el componente revisado no lo solicita
actualmente. Si se espera ver una capa de parcelas en la interfaz, el equipo debe
confirmar si la integración está en otro componente o si todavía falta conectar
esa ruta.

**[INSERTAR CAPTURA 1 — Mapa funcionando en la interfaz: límites de comunas y ubicación consultada.]**

## 8. Chatbot

El frontend envía solicitudes a `POST /api/v1/chat` con esta forma:

```json
{
  "messages": [
    {"role": "user", "content": "¿Qué documentación necesito?"}
  ],
  "context": {
    "rubro": "Cafetería",
    "direccion": "Av. Corrientes 2500",
    "ciudad": "CABA"
  }
}
```

La respuesta es:

```json
{"reply": "Respuesta conversacional del asistente"}
```

El flujo del backend es:

1. FastAPI valida cada mensaje (`role`: `user` o `assistant`; contenido de 1 a
   4000 caracteres), verifica que el último mensaje sea del usuario y revisa que
   exista `GROQ_API_KEY`.
2. El agente prepara el prompt con el contexto opcional del trámite y hasta los
   últimos 40 mensajes válidos.
3. Para saludos y algunos casos conocidos responde directamente sin llamar al
   modelo. Para consultas de plazos aclara que no tiene un plazo oficial
   disponible.
4. En consultas de datos, LangChain permite que el modelo elija entre seis
   herramientas del backend:
   - `consulta_integrada`: consulta por rubro/ubicación con contexto;
   - `listar_rubros`;
   - `consultar_requisitos_rubro`;
   - `rubros_frecuentes_por_comuna`;
   - `buscar_cafeterias`;
   - `consultar_catastro_smp`.
5. Las herramientas invocan funciones/endpoints existentes usando la sesión DB
   del request; no hacen una segunda llamada HTTP al propio backend.
6. El modelo redacta la respuesta en español rioplatense. El prompt le indica
   que use los resultados disponibles, no invente datos o plazos y pida
   aclaración si falta información esencial.

La clave de Groq permanece en el backend. Si falta `GROQ_API_KEY` o el proveedor
no está disponible, el endpoint devuelve `503`; no debe configurarse la clave
en el frontend.

**[INSERTAR CAPTURA 2 — Chatbot funcionando: contexto del trámite y una respuesta basada en datos.]**

## 9. Validación y errores esperables

- **422:** el cuerpo no cumple el schema o los parámetros del mapa son
  inconsistentes (por ejemplo, se envía solo parte del rectángulo geográfico).
- **400:** el chat no tiene mensajes o el último mensaje no es del usuario.
- **404:** no hay requisitos/ficha para el identificador solicitado, o falta el
  GeoJSON de comunas.
- **503:** falta la clave de Groq o Groq no puede atender la solicitud.
- **500:** error interno al procesar `/consulta` o `/chat`.

Nota: el endpoint de salud captura errores de base de datos y devuelve un objeto
con `status: "error"`; en el código actual esto no cambia el HTTP status, por lo
que el cliente puede recibir `200` aunque el chequeo interno haya fallado.

## 10. Alcance y limitaciones actuales

- La extracción de rubro y dirección para `/consulta` se basa principalmente en
  patrones y un conjunto limitado de sinónimos; no es un parser general de
  lenguaje natural.
- La geocodificación depende de los datos locales o de la disponibilidad de
  USIG; puede devolver una ubicación sin coordenadas si no encuentra una
  coincidencia.
- El asistente depende de conectividad y configuración de Groq para consultas
  que requieren el modelo.
- Los datos son registros disponibles en las fuentes integradas. No se debe
  presentar el padrón como listado completo de locales actualmente activos ni
  como una confirmación legal de que un inmueble puede habilitarse.
- `respuesta_ia` de `/consulta` se devuelve actualmente como `null`; el chat
  conversacional es una ruta separada (`/api/v1/chat`).
- El endpoint de mapa de parcelas está implementado en el backend, pero no se
  observó su consumo en el componente de mapa revisado.
- La conexión real a DB debe verificarse debido a la diferencia entre
  `DATABASE_URL` documentada y las variables `PG*` utilizadas por
  `app/core/database.py`.

## 11. Lista de comprobación para transferir el proyecto

1. Seleccionar el intérprete `.venv-py311` e instalar
   `backend-api/requirements.txt` dentro de ese entorno.
2. Confirmar con el equipo qué variables de conexión PostgreSQL se usan en el
   entorno actual (`DATABASE_URL` o las variables `PG*`).
3. Confirmar que PostgreSQL tiene cargadas las tablas necesarias y que el
   usuario de la API puede leerlas.
4. Configurar `INNOVALAB_DATA_DIR` para que apunte al directorio `data` con
   `geo/comunas.geojson`.
5. Configurar `GROQ_API_KEY` solo si se va a probar el chatbot.
6. Iniciar el backend y verificar `/docs` y `/api/v1/health`.
7. Probar una consulta de rubros, una consulta integrada, el mapa y el chatbot.
8. Confirmar si el frontend debe consumir también `/api/v1/mapa/parcelas`.

## 12. Ubicación del código relacionado

- Aplicación y routers: `backend-api/app/main.py`
- Configuración: `backend-api/app/core/config.py`
- Sesiones de base de datos: `backend-api/app/core/database.py`
- Endpoints: `backend-api/app/api/v1/endpoints/`
- Servicios de consulta y geocodificación: `backend-api/app/services/`
- Agente conversacional: `backend-api/app/services/chat_agent.py`
- Modelos y schemas: `backend-api/app/models/` y `backend-api/app/schemas/`
- Esquema SQL: `backend-api/db/schema.sql`
- Guía de instalación y ejecución: `backend-api/README.md`
