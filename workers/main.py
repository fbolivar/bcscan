import time
import json
import docker
from supabase import create_client, Client
from termcolor import cprint
from config import Config

# Initialize Clients
supabase: Client = create_client(Config.SUPABASE_URL, Config.SUPABASE_KEY)
docker_client = docker.from_env()

def fetch_job():
    """Polls Supabase for the oldest PENDING job."""
    try:
        response = supabase.table("scan_jobs")\
            .select("*")\
            .eq("status", "pending")\
            .order("created_at")\
            .limit(1)\
            .execute()
        
        if response.data:
            return response.data[0]
        return None
    except Exception as e:
        cprint(f"[!] Error fetching jobs: {e}", "red")
        return None

def update_job_status(job_id, status, error=None):
    """Updates job status in DB."""
    data = {"status": status}
    if error:
        data["metadata"] = {"error": str(error)}
        
    supabase.table("scan_jobs").update(data).eq("id", job_id).execute()

def process_job(job):
    """Orchestrates the scan execution."""
    job_id = job["id"]
    scanner_type = job["scanner"]
    asset_id = job["asset_id"]
    
    cprint(f"[*] Starting Job {job_id} [{scanner_type}]", "cyan")
    update_job_status(job_id, "running")
    
    def check_cancel():
        """Checks if the current job has been marked for cancellation."""
        try:
            res = supabase.table("scan_jobs").select("status").eq("id", job_id).single().execute()
            if res.data and res.data["status"] == "cancelling":
                return True
        except:
            pass
        return False
    
    try:
        # 1. Get Target Info
        target = "scanme.nmap.org" 
        # For Smoke Test, we can use a dummy target if needed, but the scanner logic fits.
        
        results = []
        
        # 2. Run Scanner
        if scanner_type == "nuclei":
            from scanners.nuclei import run_nuclei
            results = run_nuclei(target, check_cancel_callback=check_cancel)
        elif scanner_type == "smoke_test":
            from scanners.smoke import run_smoke_test
            results = run_smoke_test(target, check_cancel_callback=check_cancel)
        else:
            raise ValueError(f"Scanner {scanner_type} not implemented")
            
        # 3. Save Results
        for finding in results:
            supabase.table("vulnerabilities").upsert({
                "organization_id": job["organization_id"],
                "asset_id": asset_id,
                "title": finding["info"]["name"],
                "severity": finding["info"]["severity"],
                "description": finding["info"].get("description", "No description"),
                "scanner_source": scanner_type,
                "status": "open"
            }).execute()
            
        update_job_status(job_id, "completed")
        cprint(f"[+] Job {job_id} Completed", "green")
        
    except Exception as e:
        msg = str(e)
        if "Cancelled" in msg:
            cprint(f"[!] Job {job_id} Cancelled", "yellow")
            update_job_status(job_id, "cancelled")
        else:
            cprint(f"[-] Job Failed: {e}", "red")
            update_job_status(job_id, "failed", error=e)

if __name__ == "__main__":
    cprint("[-] Sentinel Worker Started. Waiting for jobs...", "blue")
    Config.validate()
    
    while True:
        job = fetch_job()
        if job:
            process_job(job)
        else:
            time.sleep(2) 
