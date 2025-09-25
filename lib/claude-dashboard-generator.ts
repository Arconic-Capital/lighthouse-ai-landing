/**
 * Claude Dashboard Generator
 * Generates dashboards using Claude AI
 */

import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY || '',
})

export async function generateDashboardWithClaude(
  template: any,
  data: { headers: string[]; rows: string[][] },
  customPrompt?: string
) {
  const dataContext = prepareDataContext(data)
  
  const prompt = `
You are creating a dashboard based on the following template and data.

Template: ${template.name}
Description: ${template.description}

Data Overview:
${dataContext}

${customPrompt ? `Custom Instructions: ${customPrompt}` : ''}

Generate appropriate data for each widget in the dashboard sections.
Return the data in JSON format that matches the widget configurations.

Template sections and widgets:
${JSON.stringify(template.sections, null, 2)}

For each widget type:
- kpi: Return metrics values
- scorecard: Return scores (0-10)
- chart: Return data points
- table: Return rows
- funnel: Return stage values
- progress: Return percentages

Ensure the data is relevant to the template context and realistic.
`

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4000,
      temperature: 0.3,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    })

    const content = response.content[0]
    if (content.type === 'text') {
      try {
        const dashboardData = JSON.parse(content.text)
        return {
          title: template.name,
          sections: dashboardData.sections || template.sections,
          metadata: {
            generatedAt: new Date().toISOString(),
            rowCount: data.rows.length,
            template: template.id,
            model: 'claude'
          }
        }
      } catch (parseError) {
        // Fallback to mock data if parsing fails
        return generateMockDashboard(template, data)
      }
    }
  } catch (error) {
    console.error('Claude API error:', error)
    return generateMockDashboard(template, data)
  }
}

export async function generateDashboardFromPrompt(
  prompt: string,
  data: { headers: string[]; rows: string[][] }
) {
  const dataContext = prepareDataContext(data)
  
  const systemPrompt = `
You are a dashboard generator. Based on the user's request and available data, create a dashboard configuration.

Available data:
${dataContext}

Generate a complete dashboard with:
1. Title
2. Multiple sections with relevant widgets
3. Each widget should have type, title, and appropriate data

Widget types available: kpi, chart, table, scorecard, funnel, progress

Return JSON in this format:
{
  "title": "Dashboard Title",
  "sections": [
    {
      "title": "Section Title",
      "widgets": [
        {
          "type": "widget_type",
          "title": "Widget Title",
          "data": { ... }
        }
      ]
    }
  ]
}
`

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4000,
      temperature: 0.5,
      messages: [
        {
          role: 'user',
          content: `${systemPrompt}\n\nUser request: ${prompt}`
        }
      ]
    })

    const content = response.content[0]
    if (content.type === 'text') {
      try {
        const dashboard = JSON.parse(content.text)
        return {
          ...dashboard,
          metadata: {
            generatedAt: new Date().toISOString(),
            rowCount: data.rows.length,
            model: 'claude',
            fromPrompt: true
          }
        }
      } catch (parseError) {
        throw new Error('Failed to parse dashboard configuration')
      }
    }
  } catch (error) {
    console.error('Claude API error:', error)
    throw error
  }
}

export async function analyzeDataWithClaude(
  data: { headers: string[]; rows: string[][] },
  analysisType?: string
) {
  const dataContext = prepareDataContext(data)
  
  const prompt = `
Analyze the following data and provide insights.

Data:
${dataContext}

${analysisType ? `Focus on: ${analysisType}` : 'Provide general analysis'}

Return insights in JSON format:
{
  "summary": "Overall summary",
  "insights": ["insight1", "insight2", ...],
  "recommendations": ["rec1", "rec2", ...],
  "metrics": { "key": "value", ... }
}
`

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      temperature: 0.3,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    })

    const content = response.content[0]
    if (content.type === 'text') {
      try {
        return JSON.parse(content.text)
      } catch (parseError) {
        return {
          summary: content.text,
          insights: [],
          recommendations: [],
          metrics: {}
        }
      }
    }
  } catch (error) {
    console.error('Claude analysis error:', error)
    throw error
  }
}

function prepareDataContext(data: { headers: string[]; rows: string[][] }) {
  const { headers, rows } = data
  const summary = []
  
  summary.push(`Columns: ${headers.join(', ')}`)
  summary.push(`Total rows: ${rows.length}`)
  
  // Sample data
  summary.push('\nSample data:')
  rows.slice(0, 5).forEach((row, idx) => {
    const rowData = headers.map((header, colIdx) => `${header}: ${row[colIdx]}`).join(', ')
    summary.push(`Row ${idx + 1}: ${rowData}`)
  })
  
  // Basic statistics
  summary.push('\nStatistics:')
  headers.forEach((header, colIdx) => {
    const columnData = rows.map(row => row[colIdx])
    const uniqueValues = new Set(columnData).size
    const emptyValues = columnData.filter(v => !v || v.trim() === '').length
    summary.push(`${header}: ${uniqueValues} unique values, ${emptyValues} empty`)
  })
  
  return summary.join('\n')
}

function generateMockDashboard(template: any, data: any) {
  return {
    title: template.name,
    sections: template.sections.map((section: any) => ({
      ...section,
      widgets: section.widgets.map((widget: any) => ({
        ...widget,
        data: generateMockWidgetData(widget)
      }))
    })),
    metadata: {
      generatedAt: new Date().toISOString(),
      rowCount: data.rows.length,
      template: template.id,
      mock: true
    }
  }
}

function generateMockWidgetData(widget: any) {
  const { type, config } = widget
  
  switch (type) {
    case 'kpi':
      const kpiData: any = {}
      config?.metrics?.forEach((metric: any) => {
        kpiData[metric.key] = Math.floor(Math.random() * 1000)
      })
      return kpiData
      
    case 'chart':
      return Array.from({ length: 10 }, (_, i) => ({
        x: `Item ${i + 1}`,
        y: Math.floor(Math.random() * 1000)
      }))
      
    case 'table':
      return Array.from({ length: 5 }, (_, i) => ({
        id: i + 1,
        value: `Value ${i + 1}`
      }))
      
    default:
      return { value: Math.floor(Math.random() * 100) }
  }
}