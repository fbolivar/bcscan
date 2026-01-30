# 💸 PREVENT-AI Sentinel - FinOps & Cost Guardrails

> "Un loop infinito en un escáner te puede costar cientos de dólares en una noche."  
> — GO_LIVE_STRATEGY.md

Este documento establece los guardrails financieros para operar PREVENT-AI Sentinel de forma sostenible.

---

## 📊 Resumen de Costos Estimados

| Servicio | Tier Recomendado | Costo Mensual | Límite Sugerido |
|----------|------------------|---------------|-----------------|
| **Supabase** | Pro | $25/mes | N/A (fijo) |
| **OpenAI** | Pay-as-you-go | Variable | $50/mes |
| **Shodan** | Membership | $69/año | N/A (fijo) |
| **Vercel** | Pro | $20/mes | N/A (fijo) |
| **Total Base** | — | ~$60/mes | — |

---

## 🔐 OpenAI - Configurar Límites

### Paso 1: Acceder a Billing
1. Ir a [platform.openai.com/account/billing](https://platform.openai.com/account/billing)
2. Click en "Usage limits"

### Paso 2: Configurar Hard Limit
```
Hard limit: $50.00 (o el presupuesto mensual)
Soft limit (notificación): $40.00
```

### Paso 3: Configurar Alertas Email
- Habilitar notificación al 80% del límite
- Agregar email de alertas: finops@tu-empresa.com

### Monitoreo en Código
El sistema ya tiene fallbacks narrativos si OpenAI falla (ver `report_generator.py`):
```python
try:
    response = openai.chat.completions.create(...)
except Exception as e:
    # Fallback a narrativa genérica basada en datos
    narrative = generate_fallback_narrative(data)
```

---

## 🗄️ Supabase - Monitoreo de Uso

### Dashboard de Uso
1. Ir a [app.supabase.com](https://app.supabase.com)
2. Seleccionar proyecto → Settings → Usage

### Métricas a Monitorear
| Métrica | Límite Free | Límite Pro | Acción si excede |
|---------|-------------|------------|------------------|
| Database Size | 500 MB | 8 GB | Archivar logs antiguos |
| Bandwidth | 2 GB | 50 GB | Optimizar queries |
| Edge Functions | 500K inv | 2M inv | Rate limiting |
| Storage | 1 GB | 100 GB | Limpiar reportes viejos |

### Query para Monitorear Tamaño
```sql
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname || '.' || tablename)) AS size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname || '.' || tablename) DESC;
```

### Alertas Automáticas
Supabase Pro incluye alertas de uso. Configurar en:
Settings → Notifications → Usage Alerts

---

## ☁️ AWS (Si usas EC2/Fargate para Workers)

### CloudWatch Billing Alarms
```bash
aws cloudwatch put-metric-alarm \
    --alarm-name "PREVENT-AI-Monthly-Budget" \
    --alarm-description "Alerta si el gasto mensual supera $100" \
    --metric-name EstimatedCharges \
    --namespace AWS/Billing \
    --statistic Maximum \
    --period 21600 \
    --threshold 100 \
    --comparison-operator GreaterThanThreshold \
    --evaluation-periods 1 \
    --alarm-actions arn:aws:sns:us-east-1:ACCOUNT_ID:billing-alerts
```

### AWS Budgets (Recomendado)
1. Ir a AWS Console → Billing → Budgets
2. Crear presupuesto mensual de $100
3. Configurar alertas al 50%, 80%, 100%
4. Acción automática: Detener instancias EC2 (opcional)

---

## 🚨 Guardrails en Código

### Rate Limiting para Escaneos
```typescript
// En scanHostAction.ts
const SCAN_RATE_LIMIT = {
    maxScansPerHour: 10,
    maxScansPerDay: 50,
    cooldownMs: 60000 // 1 minuto entre scans
};

async function rateLimitedScan(assetId: string) {
    const recentScans = await getRecentScanCount(assetId);
    if (recentScans.hourly > SCAN_RATE_LIMIT.maxScansPerHour) {
        throw new Error('Rate limit exceeded: Max 10 scans/hour');
    }
    // Proceed with scan...
}
```

### Límite de Llamadas a IA por Organización
```sql
-- Política RLS para limitar generaciones de IA
CREATE OR REPLACE FUNCTION check_ai_quota()
RETURNS TRIGGER AS $$
DECLARE
    daily_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO daily_count
    FROM ai_generation_logs
    WHERE organization_id = NEW.organization_id
      AND created_at > NOW() - INTERVAL '24 hours';
    
    IF daily_count >= 100 THEN
        RAISE EXCEPTION 'AI generation quota exceeded (100/day)';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

## 📈 Dashboard de Monitoreo (Futuro)

Considerar implementar un widget en el CommandCenter que muestre:
- Uso de API de OpenAI ($ gastado este mes)
- Almacenamiento en Supabase (% del límite)
- Scans ejecutados (hoy/semana/mes)

### Estructura Sugerida
```typescript
interface FinOpsMetrics {
    openai: {
        spentThisMonth: number;
        limit: number;
        percentUsed: number;
    };
    supabase: {
        storageUsedMB: number;
        storageLimitMB: number;
        bandwidthUsedGB: number;
    };
    scans: {
        today: number;
        thisWeek: number;
        thisMonth: number;
    };
}
```

---

## ✅ Checklist de Go-Live FinOps

- [ ] Configurar hard limit en OpenAI ($50)
- [ ] Configurar soft limit alert en OpenAI ($40)
- [ ] Verificar tier de Supabase (Pro recomendado)
- [ ] Crear presupuesto en AWS Budgets (si aplica)
- [ ] Implementar rate limiting en scans
- [ ] Configurar alertas de email para billing
- [ ] Revisar uso mensual las primeras 2 semanas

---

## 🆘 Qué Hacer si se Excede el Límite

| Servicio | Síntoma | Acción Inmediata |
|----------|---------|------------------|
| OpenAI | Error 429 / Quota exceeded | Activar modo fallback narrativo |
| Supabase | Slow queries / Timeout | Archivar datos > 90 días |
| AWS | Instances stopped | Escalar down workers |

---

*Documento generado por PREVENT-AI Sentinel Factory - FinOps Module*
