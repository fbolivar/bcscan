# 🛡️ PREVENT-AI Sentinel

> **Inteligencia de amenazas automatizada para la defensa proactiva de infraestructura.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green)](https://supabase.com/)
[![Python](https://img.shields.io/badge/Python-3.10+-blue)](https://python.org/)
[![License](https://img.shields.io/badge/License-Proprietary-red)]()

---

## 🎯 ¿Qué es PREVENT-AI Sentinel?

Una plataforma de ciberseguridad integral que combina:

- 🔍 **Gestión de Vulnerabilidades** - Escaneo de superficie de ataque con Shodan + CVE
- 🚨 **SOAR** - Orquestación y respuesta automatizada a incidentes
- 🤖 **AI-Powered** - Narrativas inteligentes y remediación sugerida por IA
- 📊 **War Room** - Dashboard táctico con widgets configurables
- 🔔 **ChatOps** - Alertas push a Slack, Teams, Discord, Telegram
- 🔥 **CISA KEV Integration** - Priorización automática de amenazas explotadas

---

## 📦 Tech Stack

| Capa | Tecnología |
|------|------------|
| **Frontend** | Next.js 16 + React 19 + TypeScript |
| **Estilos** | Tailwind CSS + Framer Motion |
| **Backend** | Supabase (PostgreSQL + Auth + RLS) |
| **IA** | OpenAI GPT-4 |
| **Escaneo** | Shodan API |
| **Notificaciones** | Apprise (Python) |
| **Reportes** | Playwright + Jinja2 (PDF) |

---

## 🚀 Quick Start

```bash
# 1. Clonar
git clone https://github.com/BC-SECURITY/prevent-ai-sentinel.git
cd prevent-ai-sentinel

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env.local
# Editar con tus credenciales

# 4. Iniciar desarrollo
npm run dev
```

Ver [DEPLOYMENT.md](./DEPLOYMENT.md) para instrucciones completas.

---

## 🏗️ Arquitectura

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Login, Signup
│   ├── (main)/            # Dashboard, Inventario, etc.
│   │   ├── dashboard/     # War Room
│   │   ├── incidents/     # SOAR
│   │   ├── vulnerabilities/
│   │   └── settings/      # Configuración + ChatOps
│
├── features/              # Feature-First Architecture
│   ├── auth/
│   ├── security/          # Vulnerabilities, Incidents
│   ├── assets/            # Inventario
│   └── dashboard/         # Widgets, Charts
│
├── shared/                # Componentes reutilizables
│   └── components/
│       └── cyberpunk/     # GlassCard, War Room UI
│
└── scripts/               # Python Workers
    ├── apprise_dispatcher.py    # ChatOps
    ├── report_generator.py      # PDFs ejecutivos
    └── sentinel-connector.py    # Gateway híbrido
```

---

## 🔥 Features Principales

### War Room Dashboard
- Widgets drag & drop
- Gráficos en tiempo real (Recharts)
- Stream de alertas perimetrales
- Estética cyberpunk táctica

### CISA KEV Integration
- Trigger automático de "Risk Booster"
- Badge 🔥 "EXPLOITED IN WILD"
- Priorización de vulnerabilidades críticas

### ChatOps Multi-Canal
- Slack, Teams, Discord, Telegram, Email
- Configuración por tenant en UI
- Alertas automáticas por severidad

### Reportes Ejecutivos (PDF)
- Generación con Playwright + Jinja2
- Narrativas de impacto con OpenAI
- Estética profesional cyberpunk

---

## 📖 Documentación

| Documento | Descripción |
|-----------|-------------|
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Guía de instalación paso a paso |
| [FINOPS.md](./FINOPS.md) | Control de costos y guardrails |
| [VIDEO_DEMO_SCRIPT.md](./VIDEO_DEMO_SCRIPT.md) | Guión para video demo |
| [GO_LIVE_STRATEGY.md](./GO_LIVE_STRATEGY.md) | Estrategia de lanzamiento |

---

## 🔐 Seguridad

- ✅ Row Level Security (RLS) en todas las tablas
- ✅ Secrets en variables de entorno (nunca en código)
- ✅ Validación de entrada con Zod
- ✅ Autenticación con Supabase Auth

---

## 💸 Costos Estimados

| Servicio | Tier | Costo |
|----------|------|-------|
| Supabase | Pro | $25/mes |
| OpenAI | Pay-as-you-go | ~$20/mes |
| Vercel | Pro | $20/mes |
| **Total** | | ~$65/mes |

Ver [FINOPS.md](./FINOPS.md) para configurar guardrails.

---

## 🎬 Demo

> 🎥 Video demo próximamente...

Ver [VIDEO_DEMO_SCRIPT.md](./VIDEO_DEMO_SCRIPT.md) para el guión.

---

## 🤝 Contacto

**BC Security SAS**  
📧 info@bc-security.com  
🌐 [bc-security.com](https://bc-security.com)

---

*Built with ❤️ by BC Security using AI-first development*
