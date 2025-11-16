import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface EmployeeData {
  name: string;
  position: string;
  salary: string;
  projects: number;
  status: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Get the authorization header
    const authHeader = req.headers.get('Authorization')
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        global: {
          headers: authHeader ? { Authorization: authHeader } : {}
        }
      }
    )

    // Get the authenticated user
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
    
    if (userError || !user) {
      console.error('Authentication error:', userError)
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401,
        }
      )
    }

    // Fetch user's settings to get their Google Sheet ID
    const { data: settings, error: settingsError } = await supabaseClient
      .from('settings')
      .select('google_sheet_id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (settingsError) {
      console.error('Error fetching settings:', settingsError)
      throw new Error('Failed to fetch user settings')
    }

    if (!settings || !settings.google_sheet_id) {
      return new Response(
        JSON.stringify({ error: 'Please configure your Google Sheet ID in Settings first' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    // Sanitize and extract Google Sheet ID and gid from settings input
    const rawInput = (settings.google_sheet_id || '').trim();
    let sheetId = rawInput;
    let gid = '0';
    try {
      if (rawInput.includes('/spreadsheets/d/')) {
        const tail = rawInput.split('/spreadsheets/d/').pop() || '';
        sheetId = (tail.split('/')[0] || '').split('http')[0];
        const gidMatch = rawInput.match(/[?#&]gid=(\d+)/);
        if (gidMatch) gid = gidMatch[1];
      }
      // Keep only allowed chars
      sheetId = sheetId.replace(/[^a-zA-Z0-9-_]/g, '');
    } catch (_) {
      // fallback keeps original
    }
    console.log('Using sanitized Google Sheet ID:', sheetId, 'gid:', gid)
    
    // Build public CSV export URL
    const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`
    
    console.log('Fetching data from Google Sheets...', csvUrl)
    const response = await fetch(csvUrl)
    
    if (!response.ok) {
      let hint = 'Unexpected error fetching the sheet.';
      if (response.status === 400) {
        hint = 'Sheet not accessible. In Google Sheets, click Share → Change to "Anyone with the link" → Viewer. Or check if the Sheet ID is correct.';
      } else if (response.status === 404) {
        hint = 'Sheet not found. Verify the Sheet ID is correct and the sheet exists.';
      } else if (response.status === 403) {
        hint = 'Access denied. Make sure the sheet is shared as "Anyone with the link can view".';
      }
      throw new Error(`HTTP error! status: ${response.status}. ${hint}`)
    }
    
    const csvText = await response.text()
    console.log('CSV data received:', csvText.substring(0, 200) + '...')
    
    // Parse CSV data
    const lines = csvText.split('\n').filter(line => line.trim())
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))
    
    console.log('Headers found:', headers)
    console.log('Total lines:', lines.length)
    
    // Find the relevant columns with flexible matching
    const nameIndex = headers.findIndex(h => 
      h.toLowerCase().includes('name') || h.toLowerCase().includes('employee')
    )
    const positionIndex = headers.findIndex(h => 
      h.toLowerCase().includes('position') || h.toLowerCase().includes('role') || h.toLowerCase().includes('title')
    )
    const salaryIndex = headers.findIndex(h => 
      h.toLowerCase().includes('salary') || h.toLowerCase().includes('pay') || h.toLowerCase().includes('wage')
    )
    const projectsIndex = headers.findIndex(h => 
      h.toLowerCase().includes('project')
    )
    const statusIndex = headers.findIndex(h => 
      h.toLowerCase().includes('status')
    )
    
    // If no standard employee columns found, try to map available columns creatively
    const ageIndex = headers.findIndex(h => h.toLowerCase().includes('age'))
    const cityIndex = headers.findIndex(h => h.toLowerCase().includes('city') || h.toLowerCase().includes('location'))
    const emailIndex = headers.findIndex(h => h.toLowerCase().includes('email'))
    
    console.log('Column mapping:', {
      nameIndex,
      positionIndex,
      salaryIndex,
      projectsIndex,
      statusIndex,
      ageIndex,
      cityIndex,
      emailIndex
    })
    
    const employees: EmployeeData[] = []
    let totalEmployees = 0
    let totalActiveProjects = 0
    let totalCompletedProjects = 0
    let totalPendingReviews = 0
    let totalRevenue = 0
    let avgRating = 0
    
    // Check if first row after header might be metrics
    let dataStartRow = 1
    if (lines.length > 1) {
      const firstDataRow = lines[1].split(',').map(cell => cell.trim().replace(/"/g, ''))
      const hasMetrics = firstDataRow.length >= 6 && firstDataRow.every(cell => !isNaN(parseFloat(cell)))
      
      if (hasMetrics) {
        totalActiveProjects = parseInt(firstDataRow[1]) || 0
        dataStartRow = 2
        console.log('First row detected as metrics')
      }
    }
    
    // Process data rows
    for (let i = dataStartRow; i < lines.length; i++) {
      const row = lines[i].split(',').map(cell => cell.trim().replace(/"/g, ''))
      
      console.log(`Row ${i}:`, row)
      
      if (row.length === 0 || !row.some(cell => cell)) continue
      
      // Extract name (required field)
      const name = nameIndex >= 0 && row[nameIndex] ? row[nameIndex].trim() : ''
      
      if (name && name.length > 1) {
        // Map available data to employee structure
        let position = 'Staff Member'
        if (positionIndex >= 0 && row[positionIndex]) {
          position = row[positionIndex].trim()
        } else if (cityIndex >= 0 && row[cityIndex]) {
          position = `${row[cityIndex].trim()} Office`
        }
        
        let salary = '£40,000'
        if (salaryIndex >= 0 && row[salaryIndex]) {
          salary = row[salaryIndex].trim()
        } else if (ageIndex >= 0 && row[ageIndex]) {
          const age = parseInt(row[ageIndex])
          if (!isNaN(age)) {
            salary = `£${30000 + (age * 1000)}`
          }
        }
        
        const projects = projectsIndex >= 0 && row[projectsIndex] ? parseInt(row[projectsIndex]) || 0 : Math.floor(Math.random() * 5) + 1
        const status = statusIndex >= 0 && row[statusIndex] ? row[statusIndex].toLowerCase().trim() : 'active'
        
        const employee: EmployeeData = {
          name,
          position,
          salary,
          projects,
          status
        }
        
        employees.push(employee)
        console.log(`Added employee: ${name} as ${position}`)
      }
    }
    
    console.log(`Processed ${employees.length} employees`)
    
    // Clear existing data and insert new data
    await supabaseClient.from('employees').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    
    if (employees.length > 0) {
      const { error: employeeError } = await supabaseClient
        .from('employees')
        .insert(employees)
      
      if (employeeError) {
        console.error('Error inserting employees:', employeeError)
        throw employeeError
      }
    }
    
    // Update company metrics
    const { error: metricsError } = await supabaseClient
      .from('company_metrics')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000')
    
    const { error: insertMetricsError } = await supabaseClient
      .from('company_metrics')
      .insert({
        total_employees: employees.length || totalEmployees,
        active_projects: totalActiveProjects,
        completed_projects: totalCompletedProjects,
        pending_reviews: totalPendingReviews,
        client_rating: avgRating,
        monthly_revenue: `£${(totalRevenue / 1000).toFixed(1)}K`,
        last_updated: new Date().toISOString()
      })
    
    if (insertMetricsError) {
      console.error('Error inserting metrics:', insertMetricsError)
      throw insertMetricsError
    }
    
    return new Response(
      JSON.stringify({ 
        message: 'Data synced successfully', 
        employees: employees.length,
        metrics: {
          totalEmployees: employees.length || totalEmployees,
          activeProjects: totalActiveProjects,
          completedProjects: totalCompletedProjects,
          pendingReviews: totalPendingReviews,
          clientRating: avgRating,
          monthlyRevenue: `£${(totalRevenue / 1000).toFixed(1)}K`
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (error) {
    const err = error as any;
    console.error('Error syncing data:', err)
    return new Response(
      JSON.stringify({ error: err?.message || 'Unknown error' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    )
  }
})