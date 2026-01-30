import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabase = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        const { incidentId, action, targetIp } = await req.json()

        if (!incidentId || !action) {
            throw new Error('Missing incidentId or action')
        }

        console.log(`[SOAR] Processing action ${action} for incident ${incidentId}`)

        // 1. Fetch current incident
        const { data: incident, error: fetchError } = await supabase
            .from('incidents')
            .select('*')
            .eq('id', incidentId)
            .single()

        if (fetchError || !incident) {
            throw new Error('Incident not found')
        }

        // 2. Execute Action Logic
        let logMessage = ''
        let newStatus = incident.status
        let newRemediationStatus = incident.remediation_status

        if (action === 'ISOLATE_HOST') {
            // Simulate Firewall API Call delay
            await new Promise(resolve => setTimeout(resolve, 2000))

            logMessage = `Executed ISOLATE_HOST on ${targetIp || 'Target Asset'}. Firewall rule created (Rule ID: FW-${Math.floor(Math.random() * 10000)}). Traffic blocked.`
            newRemediationStatus = 'isolated'

            // Auto-resolve incident if isolated? Maybe just keep open but mitigated.
            // newStatus = 'resolved' 
        } else {
            throw new Error(`Unknown action: ${action}`)
        }

        // 3. Update Incident with logs and status
        const currentLogs = incident.so_logs || []
        const newLog = {
            timestamp: new Date().toISOString(),
            message: logMessage,
            action: action,
            actor: 'Sentinel_AI_Orchestrator'
        }

        const { error: updateError } = await supabase
            .from('incidents')
            .update({
                remediation_status: newRemediationStatus,
                so_logs: [...currentLogs, newLog]
            })
            .eq('id', incidentId)

        if (updateError) throw updateError

        return new Response(
            JSON.stringify({ success: true, message: logMessage }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

    } catch (error) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})
