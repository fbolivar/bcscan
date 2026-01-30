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
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        const { token, source_ip, user_agent } = await req.json()

        if (!token) {
            throw new Error('Missing canary token')
        }

        // 1. Trigger the honeypot in DB
        const { data: hpResult, error: hpError } = await supabaseClient.rpc(
            'trigger_honeypot',
            { token_val: token, source_ip: source_ip || 'unknown' }
        )

        if (hpError || !hpResult.success) {
            console.error('Honeypot trigger failed:', hpError || hpResult)
            // Return 200 to not alert the attacker that they failed (stealth)
            return new Response(JSON.stringify({ status: 'ok' }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            })
        }

        const honeypot = hpResult.honeypot

        // 2. Create a Critical Incident
        const { error: incidentError } = await supabaseClient
            .from('incidents')
            .insert({
                organization_id: honeypot.organization_id,
                title: `🚨 HONEYPOT TRIGGERED: ${honeypot.name}`,
                severity: 'critical',
                status: 'open',
                description: `Active Defense System triggered. A deceptive asset (${honeypot.type}) at ${honeypot.location} was accessed.\n\nSource IP: ${source_ip}\nUser Agent: ${user_agent}\nToken: ${token}`,
                affected_assets: [honeypot.location] // Simplified
            })

        if (incidentError) {
            console.error('Failed to create incident:', incidentError)
        }

        return new Response(
            JSON.stringify({ status: 'recorded', timestamp: new Date().toISOString() }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            }
        )

    } catch (error) {
        console.error(error)
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200, // Always 200 for stealth
        })
    }
})
