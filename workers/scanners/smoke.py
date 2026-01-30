import time

def run_smoke_test(target, check_cancel_callback=None):
    """
    Simulates a scan for E2E verification.
    """
    print(f"[*] Running Smoke Test against {target}")
    
    steps = [
        "Resolving Target...",
        "Checking Connectivity...",
        "Simulating Port Scan...",
        "Analyzing Protocol Headers..."
    ]
    
    for step in steps:
        print(f"[>] {step}")
        if check_cancel_callback and check_cancel_callback():
            print("[!] Cancel signal received.")
            raise Exception("Scan Cancelled via Kill Switch")
        time.sleep(1.5) # Simulate latency
        
    # Return a dummy finding
    return [{
        "info": {
            "name": "Smoke Test Vulnerability (SSH Exposed)",
            "severity": "medium",
            "description": "This is a simulated finding from the E2E Smoke Test to verify the pipeline.",
            "remediation": "Close port 22 or restrict access."
        }
    }]
