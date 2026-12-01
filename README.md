# Copilito para la Inclusión

Prototipo web para apoyar la comunicación entre personas sordas y oyentes mediante Lengua de Señas Colombiana (LSC), texto y voz. El proyecto combina un frontend en React con una API en FastAPI y PostgreSQL para gestionar consentimiento, sesiones, reconocimiento, traducción, administración y evaluación piloto.

> Proyecto de grado en desarrollo, con enfoque en accesibilidad e inclusión comunicativa en contextos educativos y laborales de Cali, Colombia.
>
> **Nota sobre el despliegue público:** la instancia publicada en GitHub Pages corresponde exclusivamente al frontend, compilado como sitio estático y ejecutado en modo *mock* (datos en memoria). No mantiene conectividad con la API FastAPI ni con la base de datos PostgreSQL; por consiguiente, no representa el estado actual de la persistencia, la lógica de negocio del backend ni el comportamiento integrado extremo a extremo del sistema. Para el cierre del corte y semestre actual, la ejecución de referencia es local. La publicación en GitHub Pages se conserva como evidencia de avance del frontend.

## Estado actual

El repositorio incluye un prototipo funcional con dos modalidades de ejecución:

- **Mock (`VITE_USE_MOCK=true`)**: ejecuta el flujo desde el frontend con datos simulados en memoria. Es útil para demostraciones de interfaz y para el despliegue estático, pero no ejerce persistencia real ni servicios de backend.
- **Integrado local (`VITE_USE_MOCK=false`)**: conecta el frontend con la API FastAPI y la base de datos PostgreSQL. Esta es la modalidad de referencia para validar el comportamiento funcional actual del sistema.

### Alcance del despliegue en GitHub Pages

- **Contenido publicado:** únicamente la capa de presentación (frontend).
- **Conectividad:** sin integración con FastAPI, PostgreSQL, autenticación administrativa real, STT, clasificación remota ni persistencia de sesiones en base de datos.
- **Fuente de datos:** mock en memoria durante la sesión del navegador.
- **Finalidad:** evidencia de avance y validación visual/navegacional del frontend.
- **Limitación:** no debe interpretarse como reflejo fiel del estado actual del backend, del esquema de datos, de la configuración de modelos ni del flujo integrado en producción/local completo.

### Capacidades implementadas

- **Consentimiento informado**: registro de participante, visualización de identificador y revocación con constancia.
- **Preparación de dispositivos**: solicitud de cámara/micrófono, verificación de manos/luz y selección de dispositivos.
- **Turno de señas**: captura de landmarks con MediaPipe en navegador, envío de vector de 126 valores al endpoint `/predict`, confirmación y síntesis de voz local en navegador.
- **Turno de voz**: grabación de audio, transcripción por `/stt`, traducción a glosas/animaciones por `/translate` y reproducción con avatar 3D/secuencia.
- **Cierre de sesión**: historial, duración, exportación de texto y finalización de sesión.
- **Cuestionario SUS**: habilitable con `VITE_PILOT_MODE=true`.
- **Administración**: login, catálogo de señas, carga de muestras, consulta/registro de versión de modelo y métricas.
- **Catálogo público**: visualización de señas disponibles y fichas con animación cuando existe.

## Arquitectura

```text
Navegador (React + Vite)
  ├─ UI, rutas, estado, accesibilidad
  ├─ MediaPipe Hand Landmarker (worker + WASM local)
  ├─ Vector de 126 valores (21 puntos XYZ por mano, izquierda/derecha)
  └─ Cliente API / Mock
          │
          ▼
FastAPI (/api/v1)
  ├─ Validación Pydantic
  ├─ Consentimientos, sesiones, intervenciones, SUS
  ├─ Predicción de seña (ONNX/Keras, opcional)
  ├─ STT local (faster-whisper, opcional)
  ├─ Traducción texto→glosas desde catálogo activo
  └─ Administración (token Bearer)
          │
          ▼
PostgreSQL
  ├─ participantes, consentimientos, sesiones, intervenciones
  ├─ señas, muestras, versiones de modelo
  ├─ respuestas SUS, tokens API, revisiones de letras
  └─ funciones SQL de revocación/consentimiento
```

## Stack técnico

| Capa | Tecnologías |
| --- | --- |
| Frontend | React 18, TypeScript, Vite 7, React Router 7, Tailwind CSS 4, Three.js / React Three Fiber / Drei |
| Visión en cliente | `@mediapipe/tasks-vision`, Web Worker, WASM local |
| Voz/avatar en cliente | MediaRecorder, Web Speech/voz local, `mespeak`, avatar 3D GLB/poses |
| Backend | FastAPI, Pydantic 2, Uvicorn, psycopg 3, python-multipart |
| IA opcional | ONNX Runtime o Keras/JAX para clasificación; faster-whisper + PyAV para STT |
| Base de datos | PostgreSQL 17, pgcrypto, SQL de migración |
| Calidad | Vitest, Testing Library, ESLint, TypeScript, script de verificación de integración |

## Estructura del repositorio

```text
.
├── .github/workflows/           # Despliegue del frontend a GitHub Pages
├── backend/                     # API FastAPI, acceso a datos, motores y SQL
│   ├── database/                # Esquema base y migraciones
│   ├── main.py                  # Rutas HTTP /api/v1
│   ├── esquemas.py              # Contratos Pydantic
│   ├── datos.py                 # Conexión PostgreSQL y autenticación
│   ├── motores.py               # Clasificación y transcripción
│   ├── crear_admin.py           # Alta de administrador
│   ├── iniciar-local.ps1        # Arranque local preparado (Windows)
│   └── verificar_integracion.py # Prueba HTTP/Swagger sobre base de ensayo
├── docs/                        # Actas, arquitectura, requisitos, wireframes e integración
├── frontend/                    # Aplicación web
│   ├── public/                  # Marca, avatar, modelo MediaPipe
│   ├── scripts/mediapipe.mjs    # Copia worker/WASM de MediaPipe
│   └── src/                     # API client, app, features, componentes y utilidades
├── LICENSE
└── README.md
```

## Requisitos

### Frontend

- Node.js `^22.12.0`
- npm

### Backend

- Python 3.11+
- PostgreSQL 17 (recomendado, por el volcado/migraciones incluidas)
- Dependencias opcionales según el motor:
  - Clasificador: `requirements-keras.txt` o modelo ONNX compatible.
  - STT local: `requirements-voz.txt` y modelo Whisper local CTranslate2.

## Ejecución local

### 1. Frontend (modo demo/mock)

```bash
cd frontend
cp .env.example .env.local
# Ajustar .env.local: VITE_USE_MOCK=true
npm ci
npm run dev
```

Abre la URL que imprime Vite. En mock, las credenciales de administración de prueba son `admin` / `copilito-demo`.

### 2. Frontend + Backend + PostgreSQL

#### Base de datos

Restaura el esquema base y aplica migraciones en una base nueva:

```bash
psql -X -v ON_ERROR_STOP=1 -U postgres -d copiloto_dev -f backend/database/Copilito.sql
psql -X -v ON_ERROR_STOP=1 -U postgres -d copiloto_dev -f backend/database/001_api.sql
psql -X -v ON_ERROR_STOP=1 -U postgres -d copiloto_dev -f backend/database/002_revision_letras.sql
```

> Usa una base dedicada para desarrollo/pruebas. No ejecutes scripts de verificación contra datos reales.

#### Backend

```bash
cd backend
python -m venv .venv
# Linux/macOS
source .venv/bin/activate
# Windows PowerShell
# .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Configura `DATABASE_URL` y levanta la API:

```bash
export DATABASE_URL="postgresql://lsc_app:TU_CLAVE@127.0.0.1:5432/copiloto_dev"
# Opcionales:
# export CORS_ORIGINS="http://localhost:5173,http://127.0.0.1:5173"
# export COPILOTO_MODELOS="/ruta/a/modelos"
# export COPILOTO_STT="/ruta/a/whisper-local"
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Para crear un administrador:

```bash
cd backend
export DATABASE_URL="postgresql://postgres:TU_CLAVE@127.0.0.1:5432/copiloto_dev"
python crear_admin.py
```

#### Frontend en modo HTTP

```bash
cd frontend
cp .env.example .env.local
# .env.local
# VITE_USE_MOCK=false
# VITE_API_BASE_URL=/api/v1
# VITE_PILOT_MODE=false
npm ci
npm run dev
```

Vite proxea `/api/v1` a `http://127.0.0.1:8000` en desarrollo.

## Variables de entorno

### Frontend (`frontend/.env.local`)

| Variable | Ejemplo | Descripción |
| --- | --- | --- |
| `VITE_USE_MOCK` | `false` | `true` usa mock en memoria; `false` usa API HTTP. |
| `VITE_API_BASE_URL` | `/api/v1` | Prefijo/base de la API. Puede ser absoluta si el backend expone CORS. |
| `VITE_PILOT_MODE` | `false` | Habilita la ruta `/sus` del cuestionario piloto. |

### Backend

| Variable | Descripción |
| --- | --- |
| `DATABASE_URL` | Cadena de conexión PostgreSQL usada por FastAPI/psycopg. |
| `CORS_ORIGINS` | Lista separada por comas de orígenes permitidos. Por defecto `localhost:5173` y `127.0.0.1:5173`. |
| `COPILOTO_MODELOS` | Directorio base de modelos. Cada versión debe estar en `<COPILOTO_MODELOS>/<version>/`. |
| `COPILOTO_STT` | Ruta local de modelo faster-whisper/CTranslate2 para `/stt`. |

## API principal

Prefijo: `/api/v1`. La documentación interactiva está disponible en `http://127.0.0.1:8000/docs` cuando el backend está activo.

| Método | Ruta | Auth | Propósito |
| --- | --- | --- | --- |
| POST | `/consents` | No | Registrar consentimiento y crear participante. |
| POST | `/consents/{codigo}/revoke` | No | Revocar consentimiento y eliminar muestras asociadas. |
| POST | `/sessions` | No | Iniciar sesión con participante vigente. |
| POST | `/predict` | No | Clasificar vector de 126 valores. |
| POST | `/stt` | No | Transcribir audio multipart. |
| POST | `/translate` | No | Traducir texto a glosas/animaciones disponibles. |
| POST | `/sessions/{sid}/interventions` | No | Registrar intervención con clave idempotente. |
| PATCH | `/sessions/{sid}/end` | No | Finalizar sesión. |
| GET | `/sessions/{sid}/export` | No | Exportar historial en texto plano. |
| POST | `/sus` | No | Guardar respuestas SUS de sesión finalizada. |
| POST | `/auth/login` | No | Obtener token administrativo. |
| GET | `/recognized-signs` | Bearer | Señas reconocibles por el modelo vigente. |
| GET | `/catalog` | No | Catálogo público del modelo vigente. |
| GET | `/signs` | Bearer | Catálogo administrativo. |
| POST | `/samples` | Bearer | Cargar muestra de entrenamiento. |
| GET/PUT | `/model` | Bearer | Consultar o registrar versión/métricas del modelo. |
| POST | `/letter-reviews` | No | Guardar revisión de letra confirmada/corregida. |

## Despliegue del frontend en GitHub Pages

El frontend puede publicarse como sitio estático desde este repositorio sin moverlo a la raíz. Se agregó un workflow de GitHub Actions en `.github/workflows/deploy-frontend-pages.yml`.

### Naturaleza del despliegue

Esta publicación tiene carácter **demostrativo y no integrado**. La instancia en GitHub Pages expone únicamente artefactos estáticos del frontend y opera con `VITE_USE_MOCK=true`; en consecuencia:

- No consume la API FastAPI ni establece conexión con PostgreSQL.
- No persiste datos reales de participantes, consentimientos, sesiones, muestras o métricas.
- No refleja el estado operativo del backend, las migraciones, los modelos configurados ni el comportamiento transaccional del sistema.
- Las interacciones observadas en Pages corresponden a comportamiento simulado en cliente y no deben tomarse como evidencia de integración extremo a extremo.

Para el cierre del corte y semestre actual, el entorno de ejecución validado es **local** (frontend + FastAPI + PostgreSQL). Como trabajo futuro, se contempla habilitar una arquitectura desplegada donde el frontend público consuma servicios backend disponibles —ya sea en infraestructura remota o mediante una API local accesible desde el cliente, según las restricciones de red y seguridad definidas—.

### Cómo activarlo

1. En GitHub, ve a **Settings > Pages**.
2. En **Build and deployment**, selecciona **Source: GitHub Actions**.
3. Haz push a `main` o ejecuta manualmente el workflow **Deploy frontend to GitHub Pages**.

### Consideraciones técnicas

- El workflow compila con `GITHUB_PAGES=true`, `VITE_USE_MOCK=true` y `VITE_PILOT_MODE=false`.
- `vite.config.ts` usa `base: '/Copilito-Para-La-Inclusion/'` cuando `GITHUB_PAGES=true`.
- El router usa `basename={import.meta.env.BASE_URL}` para soportar el subpath de Pages.
- Se genera `404.html` como fallback SPA.
- Para una integración real desde Pages, sería necesario exponer un backend HTTPS con CORS, configuración de `VITE_API_BASE_URL`, políticas de autenticación, gestión segura de secretos y una estrategia de persistencia adecuada; esto no forma parte del despliegue estático actual.

## Scripts útiles

### Frontend

```bash
cd frontend
npm run dev
npm run build
npm run lint
npm test
npm run assets:mediapipe
```

### Backend

```bash
cd backend
python crear_admin.py
python verificar_integracion.py --base http://127.0.0.1:5173/api/v1 --swagger http://127.0.0.1:8000
```

## Documentación adicional

- [Guía de integración FastAPI/PostgreSQL](docs/integracion-fastapi.md)
- [Frontend README](frontend/README.md)
- [Requisitos](docs/requerimientos/Documento_de_Requisitos.pdf)
- [Arquitectura y wireframes](docs/arquitectura/) / [docs/wireframes-baja-fidelidad](docs/wireframes-baja-fidelidad/)
- [Actas](docs/actas/)

## Autores

- **Samuel Montenegro** — Scrum Master / Desarrollador. Estudiante de Ingeniería de Sistemas, UNIAJC.
- **Juan Pablo Mosquera Hinestroza** — Product Owner / Desarrollador. Estudiante de Ingeniería de Sistemas, UNIAJC.

## Licencia

Este proyecto está distribuido bajo la licencia [Apache License 2.0](LICENSE).
