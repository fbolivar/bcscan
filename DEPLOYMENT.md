# 🚀 PREVENT-AI Sentinel - Manual de Despliegue Rápido

> Si dentro de 6 meses quieres volver a montar esto y no te acuerdas qué variables de entorno necesita Prowler, vas a sufrir. Este documento existe para evitar ese sufrimiento.

---

## 📋 Requisitos Previos

| Dependencia | Versión Mínima | Verificar |
|-------------|----------------|-----------|
| Node.js | v20.x | `node -v` |
| npm/pnpm | 10.x / 8.x | `npm -v` |
| Python | 3.10+ | `python --version` |
| Git | 2.40+ | `git --version` |

### Cuentas Requeridas
- ✅ **Supabase** - [supabase.com](https://supabase.com) (Free Tier OK para desarrollo)
- ✅ **OpenAI** - [platform.openai.com](https://platform.openai.com) (Requiere créditos)
- ⚡ **Shodan** - [shodan.io](https://shodan.io) (Opcional, para escaneo real)

---

## 🔧 Instalación Paso a Paso

### 1. Clonar Repositorio
```bash
git clone https://github.com/BC-SECURITY/prevent-ai-sentinel.git
cd prevent-ai-sentinel
```

### 2. Instalar Dependencias (Frontend)
```bash
npm install
```

### 3. Configurar Variables de Entorno
```bash
cp .env.example .env.local
# Editar .env.local con tus credenciales reales
```

> ⚠️ **IMPORTANTE**: Nunca commitear `.env.local` al repositorio.

### 4. Instalar Dependencias (Python Workers)
```bash
cd scripts
pip install -r requirements.txt
# O manualmente:
pip install apprise supabase python-dotenv playwright jinja2
playwright install chromium
cd ..
```

### 5. Ejecutar en Desarrollo
```bash
npm run dev
```
El servidor detecta automáticamente un puerto disponible (3000-3006).

---

## 🐳 Docker (Producción)

### Build
```bash
docker build -t prevent-ai-sentinel:latest .
```

### Run
```bash
docker run -d \
  --name sentinel \
  -p 3000:3000 \
  --env-file .env.local \
  prevent-ai-sentinel:latest
```

### Docker Compose (Full Stack)
```yaml
# docker-compose.yml
version: '3.8'
services:
  web:
    build: .
    ports:
      - "3000:3000"
    env_file:
      - .env.local
    restart: unless-stopped
    
  worker-alerts:
    build:
      context: ./scripts
      dockerfile: Dockerfile.worker
    env_file:
      - .env.local
    restart: unless-stopped
```

```bash
docker-compose up -d
```

---

## 🔐 Variables de Entorno Críticas

| Variable | Requerida | Descripción |
|----------|-----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | API Key pública (anon) |
| `SUPABASE_SERVICE_ROLE_KEY` | ⚡ | Solo para scripts backend |
| `OPENAI_API_KEY` | ✅ | API Key de OpenAI |
| `SHODAN_API_KEY` | ⚡ | Para escaneo de superficie |

---

## 🗄️ Base de Datos (Supabase)

### Migraciones
Las migraciones se aplican automáticamente desde Supabase Studio o usando el MCP.

Para verificar tablas:
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```

### Tablas Principales
- `organizations` - Tenants/Clientes
- `user_profiles` - Usuarios vinculados a orgs
- `assets` - Inventario de activos IT
- `vulnerabilities` - Hallazgos de escaneos
- `incidents` - Incidentes de seguridad
- `notification_channels` - Configuración ChatOps
- `cisa_kev_catalog` - Vulnerabilidades explotadas CISA

---

## 🔥 Workers de Python

### Generador de Reportes
```bash
cd scripts
python report_generator.py --org-id <UUID>
```

### Dispatcher de Notificaciones
```bash
python apprise_dispatcher.py --org-id <UUID> --title "Test" --message "Hello"
```

### Sentinel Connector (Híbrido)
```bash
python sentinel-connector.py
# Escucha eventos y sincroniza con Supabase
```

---

## ✅ Verificación Post-Despliegue

1. **Login funciona**: Acceder a `/login`
2. **Dashboard carga**: Gráficos y widgets visibles
3. **ChatOps activo**: Ir a `/settings/notifications` y agregar canal de prueba
4. **Escaneo funciona**: Registrar activo y ejecutar scan
5. **Reportes generan**: Botón de reporte en Dashboard

---

## 🆘 Troubleshooting

| Problema | Solución |
|----------|----------|
| Puerto ocupado | Next.js auto-detecta otro (3001, 3002...) |
| Error RLS | Verificar que el usuario esté en `user_profiles` |
| OpenAI 429 | Revisar límites de rate en platform.openai.com |
| PDF no genera | Ejecutar `playwright install chromium` |

---

*Documento generado por PREVENT-AI Sentinel Factory v3*
