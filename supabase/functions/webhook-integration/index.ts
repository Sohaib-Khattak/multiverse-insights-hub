import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4'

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

    const { action, data, webhookUrl } = await req.json()
    console.log('Webhook integration called with:', { action, webhookUrl })

    switch (action) {
      case 'send_to_webhook':
        return await sendToWebhook(webhookUrl, data)
      
      case 'receive_from_webhook':
        return await receiveFromWebhook(supabaseClient, data)
      
      case 'sync_and_notify':
        return await syncAndNotifyWebhook(supabaseClient, webhookUrl)
      
      default:
        throw new Error(`Unknown action: ${action}`)
    }

  } catch (error) {
    const err = error as any;
    console.error('Webhook integration error:', err)
    return new Response(
      JSON.stringify({ error: err?.message || 'Unknown error' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    )
  }
})

async function sendToWebhook(webhookUrl: string, data: any) {
  // Basic validation and sanitization
  const rawUrl = (webhookUrl || '').trim()
  try {
    if (!rawUrl) {
      return new Response(
        JSON.stringify({ error: 'Webhook URL is required' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Encode spaces and other unsafe chars but keep protocol/host
    const safeUrl = encodeURI(rawUrl)

    // Validate URL structure
    const parsed = new URL(safeUrl)
    if (!/^https?:$/.test(parsed.protocol)) {
      return new Response(
        JSON.stringify({ error: 'Webhook URL must start with http or https' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Edge functions cannot reach localhost/127.0.0.1
    if (['localhost', '127.0.0.1'].includes(parsed.hostname)) {
      return new Response(
        JSON.stringify({ 
          error: 'Localhost URLs are not reachable from the cloud. Use a public URL (e.g., ngrok, Zapier, n8n Cloud).'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    console.log('Sending data to webhook (sanitized):', parsed.toString())

    const response = await fetch(parsed.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        timestamp: new Date().toISOString(),
        source: 'multiverse-dashboard',
        data
      })
    })

    const responseText = await response.text()
    console.log('Webhook response:', response.status, responseText)

    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Data sent to webhook successfully',
        webhookResponse: { status: response.status, body: responseText }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
  } catch (error) {
    const err = error as any
    console.error('Error sending to webhook:', err)
    // Return a 502 (bad gateway) instead of throwing 500 to give a clearer message
    return new Response(
      JSON.stringify({ 
        error: `Failed to send to webhook: ${err?.message || 'Unknown error'}`
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 502 }
    )
  }
}

async function receiveFromWebhook(supabaseClient: any, data: any) {
  console.log('Processing webhook data:', data)
  
  // Process different types of webhook data
  if (data.employees) {
    // Update employees table
    const { error } = await supabaseClient
      .from('employees')
      .upsert(data.employees)
    
    if (error) throw error
  }

  if (data.metrics) {
    // Update company metrics
    const { error } = await supabaseClient
      .from('company_metrics')
      .upsert(data.metrics)
    
    if (error) throw error
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      message: 'Webhook data processed successfully' 
    }),
    {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    },
  )
}

async function syncAndNotifyWebhook(supabaseClient: any, webhookUrl: string) {
  console.log('Syncing data and notifying webhook')
  
  // First, sync with Google Sheets
  try {
    const syncResponse = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/sync-google-sheets`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
        'Content-Type': 'application/json'
      }
    })

    if (!syncResponse.ok) {
      throw new Error(`Sync failed: ${syncResponse.statusText}`)
    }

    const syncData = await syncResponse.json()
    console.log('Google Sheets sync completed:', syncData)

    // Then notify the webhook about the sync
    if (webhookUrl) {
      await sendToWebhook(webhookUrl, {
        action: 'data_synced',
        syncResult: syncData,
        timestamp: new Date().toISOString()
      })
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Data synced and webhook notified',
        syncResult: syncData
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('Sync and notify error:', error)
    throw error
  }
}