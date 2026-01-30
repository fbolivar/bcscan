import os
from dotenv import load_dotenv

# Load dependencies from root .env.local or .env
load_dotenv(".env.local")
load_dotenv()

class Config:
    SUPABASE_URL = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
    SUPABASE_KEY = os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY") # Ideally use SERVICE_ROLE in backend
    
    # We will use this to identify the worker instance
    WORKER_ID = os.getenv("WORKER_ID", "local-worker-1")

    # Docker Configuration
    DOCKER_NETWORK = "bcscan-net"
    
    @staticmethod
    def validate():
        if not Config.SUPABASE_URL or not Config.SUPABASE_KEY:
            raise ValueError("Missing Supabase Credentials")
