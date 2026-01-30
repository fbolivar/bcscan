"""
PREVENT-AI Sentinel: Behavior Analysis Service (UEBA)
Este servicio está diseñado para ser desplegado como un contenedor o worker.
"""

import json
import random
from typing import Dict, List

class SentinelAIEngine:
    def __init__(self):
        self.model_name = "Sentinel-v1-Behavioral"
    
    def analyze_logs(self, logs: List[Dict]) -> Dict:
        """
        Analiza un batch de logs para detectar anomalías comportamentales.
        En producción, esto usaría un modelo de Isolation Forest o un LLM.
        """
        anomalies = []
        for log in logs:
            # Ejemplo: Detección de exfiltración por volumen
            if log.get("bytes_out", 0) > 1000000:
                anomalies.append({
                    "asset_id": log["asset_id"],
                    "risk_score": 85,
                    "reason": "Anomalous data transfer volume (Exfiltration pattern)"
                })
            
            # Ejemplo: Detección de fuerza bruta
            if log.get("failed_attempts", 0) > 5:
                anomalies.append({
                    "asset_id": log["asset_id"],
                    "risk_score": 70,
                    "reason": "Brute-force attack detection"
                })
        
        return {
            "status": "success",
            "anomalies_found": len(anomalies),
            "detections": anomalies
        }

if __name__ == "__main__":
    # Mock runtime for demonstration
    engine = SentinelAIEngine()
    sample_logs = [
        {"asset_id": "SRV-01", "bytes_out": 50000, "failed_attempts": 0},
        {"asset_id": "SRV-02", "bytes_out": 2500000, "failed_attempts": 10},
    ]
    results = engine.analyze_logs(sample_logs)
    print(json.dumps(results, indent=2))
