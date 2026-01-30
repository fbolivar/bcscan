import os
import requests
import json
from datetime import datetime
from supabase import create_client, Client

# Configuración de Entorno
# Se deben cargar desde el entorno operativo o un .env
SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") # Necesario para bypass de RLS en escritura administrativa

CISA_KEV_URL = "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"

def get_supabase_client() -> Client:
    if not SUPABASE_URL or not SUPABASE_KEY:
        raise Exception("Faltan variables de entorno SUPABASE_URL o SUPABASE_KEY")
    return create_client(SUPABASE_URL, SUPABASE_KEY)

def fetch_cisa_kev():
    print(f"[*] Descargando catálogo CISA KEV desde: {CISA_KEV_URL}")
    response = requests.get(CISA_KEV_URL)
    response.raise_for_status()
    return response.json()

def sync_kev_catalog():
    supabase = get_supabase_client()
    data = fetch_cisa_kev()
    vulnerabilities = data.get("vulnerabilities", [])
    
    print(f"[*] Procesando {len(vulnerabilities)} vulnerabilidades...")
    
    for v in vulnerabilities:
        # Preparar registro para la tabla cisa_kev_catalog
        record = {
            "cve_id": v.get("cveID"),
            "vendor_project": v.get("vendorProject"),
            "product": v.get("product"),
            "vulnerability_name": v.get("vulnerabilityName"),
            "date_added": v.get("dateAdded"),
            "short_description": v.get("shortDescription"),
            "required_action": v.get("requiredAction"),
            "due_date": v.get("dueDate"),
            "notes": v.get("notes")
        }
        
        # Upsert en Supabase
        try:
            supabase.table("cisa_kev_catalog").upsert(record).execute()
        except Exception as e:
            print(f"[!] Error al insertar {v.get('cveID')}: {e}")

    print("[+] Sincronización del catálogo completada.")

def enrich_vulnerabilities():
    """
    Cruza los datos del catálogo KEV con las vulnerabilidades detectadas en el sistema.
    """
    supabase = get_supabase_client()
    print("[*] Enriqueciendo vulnerabilidades detectadas...")
    
    # 1. Obtener todos los CVEs del catálogo KEV
    kev_result = supabase.table("cisa_kev_catalog").select("cve_id").execute()
    kev_cves = [r["cve_id"] for r in kev_result.data]
    
    # 2. Marcar vulnerabilidades que coinciden
    # En un sistema real, esto sería una query de UPDATE con JOIN, 
    # pero aquí lo haremos iterativo para control de logs.
    
    # Actualizamos todas las vulnerabilidades detectadas que tengan un CVEID presente en el catálogo
    # NOTA: Se asume que la columna en 'vulnerabilities' se llama 'cve_id' o similar. 
    # Ajustamos al esquema detectado.
    
    result = supabase.table("vulnerabilities").update({"is_kev": True}).in_("cve_id", kev_cves).execute()
    
    print(f"[+] {len(result.data)} vulnerabilidades marcadas como KEV (Explotación Activa).")

if __name__ == "__main__":
    try:
        sync_kev_catalog()
        enrich_vulnerabilities()
    except Exception as e:
        print(f"[FATAL] Error en el Worker CISA KEV: {e}")
