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
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // User's Google Sheet ID from the URL
    const SHEET_ID = '13NtfvTbaoo2h8VYTFvVdE_a82M1jLwbVyoiUVP1qX70'
    const SHEET_NAME = 'Sheet1' // Adjust if your sheet has a different name
    
    // Make the sheet public or use Google Sheets API with authentication
    // For now, we'll use a public CSV export URL (gid=0 for first sheet)
    const csvUrl = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=0`
    
    console.log('Fetching data from Google Sheets...')
    const response = await fetch(csvUrl)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const csvText = await response.text()
    console.log('CSV data received:', csvText.substring(0, 200) + '...')
    
    // Parse CSV data
    const lines = csvText.split('\n').filter(line => line.trim())
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))
    
    console.log('Headers:', headers)
    
    // Find the relevant columns
    const employeeNameIndex = headers.findIndex(h => h.toLowerCase().includes('employee name'))
    const positionIndex = headers.findIndex(h => h.toLowerCase().includes('position'))
    const salaryIndex = headers.findIndex(h => h.toLowerCase().includes('salary'))
    const activeProjectsIndex = headers.findIndex(h => h.toLowerCase().includes('active projects'))
    const statusIndex = headers.findIndex(h => h.toLowerCase().includes('active status'))
    
    const employees: EmployeeData[] = []
    let totalEmployees = 0
    let totalActiveProjects = 0
    let totalCompletedProjects = 0
    let totalPendingReviews = 0
    let totalRevenue = 0
    let avgRating = 0
    
    // Process each row (skip header)
    for (let i = 1; i < lines.length; i++) {
      const row = lines[i].split(',').map(cell => cell.trim().replace(/"/g, ''))
      
      if (row.length < headers.length) continue
      
      // Extract employee data
      if (employeeNameIndex >= 0 && row[employeeNameIndex]) {
        const employee: EmployeeData = {
          name: row[employeeNameIndex] || '',
          position: positionIndex >= 0 ? row[positionIndex] || 'Unknown' : 'Unknown',
          salary: salaryIndex >= 0 ? row[salaryIndex] || '£0' : '£0',
          projects: activeProjectsIndex >= 0 ? parseInt(row[activeProjectsIndex]) || 0 : 0,
          status: statusIndex >= 0 ? row[statusIndex]?.toLowerCase() || 'active' : 'active'
        }
        
        if (employee.name) {
          employees.push(employee)
        }
      }
      
      // Calculate metrics from the first row of data (assuming it contains totals)
      if (i === 1) {
        totalEmployees = parseInt(row[0]) || employees.length
        totalActiveProjects = parseInt(row[1]) || 0
        totalCompletedProjects = parseInt(row[2]) || 0
        totalPendingReviews = parseInt(row[3]) || 0
        avgRating = parseFloat(row[4]) || 0
        totalRevenue = parseInt(row[5]) || 0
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