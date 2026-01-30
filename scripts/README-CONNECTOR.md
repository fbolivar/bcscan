# 🛰️ Sentinel Connector - Guía de Instalación

El **Sentinel Connector** es un agente ligero diseñado para correr dentro de tu red local y actuar como un puente seguro entre tus Firewalls privados y la nube de **Sentinel**.

## 🚀 Instalación Rápida

### 1. Requisitos Previos
- Python 3.8 o superior.
- Conectividad de salida al puerto 443 (HTTPS).

### 2. Preparación del Entorno
Clona este repositorio o descarga el script de la carpeta `scripts/`.

```bash
# Crear entorno virtual
python -m venv venv
source venv/bin/activate  # Linux/Mac
.\venv\Scripts\activate  # Windows

# Instalar dependencias esenciales
pip install requests
```

### 3. Ejecución
Configura tu token (generado en el Panel de Integraciones) y ejecuta el conector:

```bash
# Windows PowerShell
$env:CONNECTOR_TOKEN="tu_token_aqui"
python scripts/sentinel-connector.py

# Linux/Bash
export CONNECTOR_TOKEN="tu_token_aqui"
python scripts/sentinel-connector.py
```

## 🛡️ Notas de Seguridad
- El conector **no requiere puertos entrantes**. Utiliza una conexión de salida persistente hacia nuestra nube.
- Toda la telemetría se transmite cifrada vía TLS 1.3.
- El agente solo ejecuta comandos autorizados para la marca de firewall configurada.

---
**Sentinel - Global Defense Architecture**
