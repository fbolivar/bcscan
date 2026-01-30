# 🚀 Sentinel Go-Live Strategy & Tips

Este documento recopila consejos estratégicos críticos para el lanzamiento y operación sostenible de PREVENT-AI Sentinel.

## 1. El "Demo" es más importante que el Código
> *Nadie va a leer tu código fuente de entrada. El impacto visual es prioritario.*

**Acción Requerida:** Crear un Video Demo de 2 minutos.
*   **Guion Sugerido:**
    1.  **Inicio:** Login en el sistema (mostrar estética Cyberpunk).
    2.  **Flujo:** Registrar un nuevo Activo.
    3.  **Acción:** Ejecutar un escaneo manual (o "Smoke Test").
    4.  **Impacto:** Mostrar la actualización del gráfico en tiempo real en el Dashboard.
    5.  **Cierre:** Mostrar la remediación sugerida por la IA (Fix-it).
*   **Distribución:** Añadir al `README.md` del repositorio y publicar en LinkedIn/Portafolio.

## 2. Monitoreo de Costos (FinOps)
> *Un loop infinito en un escáner te puede costar cientos de dólares en una noche.*

**Acción Requerida:** Configurar "Guardrails" financieros.
*   **AWS:** Configurar alarmas de facturación (CloudWatch Billing Alarms) para instancias EC2/Fargate usadas por los escáneres.
*   **OpenAI:** Establecer límites de gasto mensual (Hard/Soft Limits) en la cuenta de API Platform.
*   **Supabase:** Monitorear el uso de Compute y Storage para mantenerse dentro del tier deseado.

## 3. Documentación "Para Dummies"
> *Si dentro de 6 meses quieres volver a montar esto y no te acuerdas qué variables de entorno necesita Prowler, vas a sufrir.*

**Acción Requerida:** Manual de Despliegue Rápido.
*   **Environment Variables:** Mantener un `.env.example` actualizado y comentado.
*   **Docker:** Documentar los comandos exactos para levantar los workers (`docker run`, `docker-compose up`).
*   **Dependencias:** Listar requisitos previos (Python 3.10, Node.js v20, Supabase CLI).

---
*Generado al cierre del ciclo de desarrollo de la Fase 12.*
