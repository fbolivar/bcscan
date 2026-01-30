import os
import json
import base64
from datetime import datetime
from dotenv import load_dotenv
from supabase import create_client, Client
from jinja2 import Environment, FileSystemLoader
from playwright.sync_api import sync_playwright
from openai import OpenAI

# Load Environment Variables
# We try to load from root or current dir
load_dotenv("../../.env.local")
load_dotenv(".env")

class ExecutiveReporter:
    def __init__(self):
        self.supabase_url = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
        self.supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        self.openai_key = os.getenv("OPENAI_API_KEY")
        
        if not all([self.supabase_url, self.supabase_key, self.openai_key]):
            raise ValueError("Missing essential environment variables (Supabase or OpenAI)")

        self.supabase: Client = create_client(self.supabase_url, self.supabase_key)
        self.openai = OpenAI(api_key=self.openai_key)
        self.env = Environment(loader=FileSystemLoader('templates'))

    def fetch_data(self, organization_id: str):
        """Collects all necessary data for the report."""
        print(f"[*] Fetching data for organization: {organization_id}")
        
        # 1. Assets and Vulnerabilities
        assets_res = self.supabase.table("assets").select("*, vulnerabilities(*)").eq("organization_id", organization_id).execute()
        assets = assets_res.data

        # 2. FAIR Risk Profiles
        fair_res = self.supabase.table("fair_risk_profiles").select("*").eq("organization_id", organization_id).execute()
        fair_data = fair_res.data
        
        # 3. Compliance Status
        compliance_res = self.supabase.table("compliance_logs").select("*").eq("organization_id", organization_id).order("created_at", desc=True).limit(20).execute()
        compliance_data = compliance_res.data

        # 4. Global Stats
        total_assets = len(assets)
        critical_vulns = sum(len([v for v in a.get('vulnerabilities', []) if v.get('severity') == 'critical']) for a in assets)
        
        # Calculate FAIR ALE (Average Loss Expectancy)
        total_ale = sum([f.get('calculated_ale', 0) for f in fair_data])
        
        return {
            "org_id": organization_id,
            "date": datetime.now().strftime("%Y-%m-%d %H:%M"),
            "assets": assets,
            "fair_ale": total_ale,
            "compliance": compliance_data,
            "stats": {
                "total_assets": total_assets,
                "critical_vulns": critical_vulns,
                "risk_score": 750 # Placeholder logic for 'PREVENT Score'
            }
        }

    def generate_ai_narrative(self, data):
        """Uses OpenAI to write the executive summary with fallback."""
        print("[*] Generating AI Narrative...")
        
        prompt = f"""
        Actúa como un consultor senior de Ciberseguridad. Escribe un resumen ejecutivo futurista pero profesional para una empresa.
        Datos del sistema:
        - Activos totales: {data['stats']['total_assets']}
        - Vulnerabilidades críticas detectadas: {data['stats']['critical_vulns']}
        - Riesgo financiero proyectado (FAIR ALE): ${data['fair_ale']:,} USD
        - Estado de cumplimiento: {len(data['compliance'])} controles revisados recientemente.

        Reglas:
        - Idioma: Español.
        - Tono: Directo, un poco 'cyberpunk' (estética Sentinel), pero que inspire confianza ejecutiva.
        - Extensión: 2 párrafos cortos.
        - No uses Markdown complejo, solo texto plano.
        """

        try:
            response = self.openai.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "system", "content": "Security Advisor AI"}, {"role": "user", "content": prompt}]
            )
            return response.choices[0].message.content
        except Exception as e:
            print(f"[!] Warning: OpenAI API failed ({e}). Using fallback narrative.")
            return f"SENTINEL ha detectado {data['stats']['total_assets']} activos en la red con un riesgo financiero proyectado de ${data['fair_ale']:,} USD. Se recomienda priorizar la remediación de las {data['stats']['critical_vulns']} vulnerabilidades críticas identificadas para reducir el impacto operativo inmediato."


    def render_pdf(self, organization_id: str, output_path: str):
        """Main pipeline execution."""
        data = self.fetch_data(organization_id)
        data['ai_narrative'] = self.generate_ai_narrative(data)
        
        # Render HTML with Jinja2
        template = self.env.get_template('executive_template.html')
        html_content = template.render(data=data)
        
        # Save temporary HTML file to render
        temp_html_path = output_path.replace('.pdf', '.html')
        with open(temp_html_path, 'w', encoding='utf-8') as f:
            f.write(html_content)

        # Use Playwright to render PDF
        print(f"[*] Generating PDF at: {output_path}")
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page()
            
            # Load the local HTML file
            page.goto(f"file:///{os.path.abspath(temp_html_path)}")
            
            # Wait for any dynamic content/fonts
            page.wait_for_load_state('networkidle')
            
            # Generate PDF
            page.pdf(
                path=output_path,
                format="A4",
                print_background=True,
                margin={"top": "0mm", "right": "0mm", "bottom": "0mm", "left": "0mm"},
                display_header_footer=False
            )
            
            browser.close()
        
        # Cleanup temp HTML
        if os.path.exists(temp_html_path):
            os.remove(temp_html_path)
            
        return output_path

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Sentinel Executive Report Generator")
    parser.add_argument("--org_id", required=True, help="Organization ID")
    parser.add_argument("--output", required=True, help="Output PDF path")
    
    args = parser.parse_args()
    
    print(f"[*] Starting Sentinel Report Pipeline...")
    reporter = ExecutiveReporter()
    try:
        reporter.render_pdf(args.org_id, args.output)
        print(f"[+] Report generated successfully at: {args.output}")
    except Exception as e:
        print(f"[-] Critical Error: {e}")
        exit(1)
