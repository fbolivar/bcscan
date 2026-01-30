import json
import hashlib
import os
from datetime import datetime

# MOCK SUPABASE CLIENT (In production use supabase-py)
class MockSupabase:
    def execute_upsert(self, table, data, unique_key):
        print(f"[DB] UPSERTing into {table} based on {unique_key}...")
        print(f"     > Title: {data.get('title')}")
        print(f"     > Hash: {data.get('deduplication_hash')}")
        print(f"     > CVSS: {data.get('cvss_base_score')}")
        return {"success": True}

# ROSETTA STONE NORMALIZER
class RosettaStone:
    @staticmethod
    def calculate_hash(asset_id, title, location):
        raw = f"{asset_id}{title}{location}"
        return hashlib.sha256(raw.encode()).hexdigest()

    @staticmethod
    def map_severity(severity_str):
        mapping = {
            "critical": 9.5,
            "high": 8.0,
            "medium": 5.5,
            "low": 2.0,
            "info": 0.0
        }
        return mapping.get(severity_str.lower(), 0.0)

    @staticmethod
    def normalize_nuclei(asset_id, raw_finding):
        # Extract fields from Nuclei JSON
        info = raw_finding.get('info', {})
        severity = info.get('severity', 'info')
        
        normalized = {
            "asset_id": asset_id,
            "title": info.get('name', 'Unknown Vulnerability'),
            "description": info.get('description', ''),
            "severity": severity,
            "cve": info.get('classification', {}).get('cve-id', None),
            "cvss_base_score": info.get('classification', {}).get('cvss-score', RosettaStone.map_severity(severity)),
            "cvss_vector": info.get('classification', {}).get('cvss-metrics', None),
            "scanner_source": "nuclei",
            "metadata": raw_finding
        }

        # Generate Deduplication Hash
        # Hash combines Asset + Vulnerability Name + Host (to handle same vuln on different ports/vhosts)
        normalized['deduplication_hash'] = RosettaStone.calculate_hash(
            asset_id, 
            normalized['title'], 
            raw_finding.get('host', 'unknown')
        )
        
        return normalized

# WORKER SIMULATION
def run_worker_task(job_id, asset_id, scanner_type):
    print(f"--- WORKER STARTED: Job {job_id} [{scanner_type}] ---")
    
    # 1. GENERATE MOCK OUTPUT (Simulating Nuclei Output)
    mock_nuclei_output = [
        {
            "template-id": "apache-log4j-rce",
            "info": {
                "name": "Apache Log4j RCE",
                "severity": "critical",
                "description": "Apache Log4j is vulnerable to RCE...",
                "classification": {
                    "cvss-score": 10.0,
                    "cve-id": "CVE-2021-44228"
                }
            },
            "host": "https://target-app.com",
            "matched-at": "https://target-app.com/login"
        }
    ]
    
    # 2. PARSE & NORMALIZE
    db = MockSupabase()
    
    for finding in mock_nuclei_output:
        normalized_data = RosettaStone.normalize_nuclei(asset_id, finding)
        
        # 3. UPSERT TO DATABASE (Deduplication happens here)
        db.execute_upsert('vulnerabilities', normalized_data, 'deduplication_hash')

    print(f"--- WORKER FINISHED ---")

if __name__ == "__main__":
    # Simulate a job execution
    run_worker_task("job-123", "asset-uuid-555", "nuclei")
