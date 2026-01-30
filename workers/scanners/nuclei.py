def run_nuclei(target, templates="cves", check_cancel_callback=None):
    """
    Runs Nuclei via Docker (Detached) with Cancellation support.
    """
    client = docker.from_env()
    
    print("Pulling Nuclei Image...")
    # client.images.pull("projectdiscovery/nuclei:latest")

    command = f"-u {target} -t {templates} -json"
    
    print(f"Running Nuclei on {target}...")
    container = client.containers.run(
        "projectdiscovery/nuclei",
        command=command,
        detach=True,
        stdout=True,
        stderr=True
    )
    
    try:
        # Loop until finished
        while True:
            container.reload()
            if container.status != 'running' and container.status != 'created':
                break
                
            if check_cancel_callback and check_cancel_callback():
                print(f"[!] Kill Switch Activated for {target}")
                container.kill()
                raise Exception("Scan Cancelled via Kill Switch")
                
            time.sleep(1)
            
        # Parse output
        findings = []
        logs = container.logs().decode("utf-8")
        output_lines = logs.split("\n")
        
        for line in output_lines:
            if not line.strip(): continue
            try:
                data = json.loads(line)
                findings.append(data)
            except json.JSONDecodeError:
                pass 
                
        return findings

    finally:
        try:
            container.remove(force=True)
        except:
            pass
