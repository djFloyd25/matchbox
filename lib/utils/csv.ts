import { Child, CSVChildRow } from '@/lib/types/organization'

/**
 * Parse CSV text into child rows
 */
export function parseCSV(csvText: string): CSVChildRow[] {
  const lines = csvText.trim().split('\n')
  if (lines.length < 2) {
    throw new Error('CSV file must have at least a header row and one data row')
  }

  // Parse header
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/['"]/g, ''))

  // Parse data rows
  const rows: CSVChildRow[] = []

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue // Skip empty lines

    const values = parseCSVLine(line)
    const row: Partial<CSVChildRow> = {}

    headers.forEach((header, index) => {
      const value = values[index]?.trim() || ''

      switch (header) {
        case 'first_name':
        case 'firstname':
        case 'name':
          row.first_name = value
          break
        case 'birthday':
        case 'birthdate':
        case 'date_of_birth':
        case 'dob':
          row.birthday = value
          break
        case 'gender':
        case 'sex':
          row.gender = value
          break
        case 'grade_level':
        case 'grade':
        case 'gradelevel':
          row.grade_level = value
          break
        case 'bio':
        case 'description':
        case 'about':
          row.bio = value
          break
        case 'interests':
        case 'hobbies':
          row.interests = value
          break
        case 'status':
          row.status = value
          break
      }
    })

    if (row.first_name && row.birthday) {
      rows.push(row as CSVChildRow)
    }
  }

  return rows
}

/**
 * Parse a single CSV line handling quoted values
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]

    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += char
    }
  }

  result.push(current)
  return result
}

/**
 * Generate CSV text from children data
 */
export function generateCSV(children: Child[]): string {
  if (children.length === 0) {
    return 'first_name,birthday,gender,grade_level,bio,interests,status\n'
  }

  // Header row
  const headers = ['first_name', 'birthday', 'gender', 'grade_level', 'bio', 'interests', 'status']
  let csv = headers.join(',') + '\n'

  // Data rows
  children.forEach(child => {
    const row = [
      escapeCSV(child.first_name),
      escapeCSV(child.birthday || ''),
      escapeCSV(child.gender || ''),
      escapeCSV(child.grade_level || ''),
      escapeCSV(child.bio || ''),
      escapeCSV(child.interests?.join(', ') || ''),
      escapeCSV(child.status),
    ]
    csv += row.join(',') + '\n'
  })

  return csv
}

/**
 * Escape CSV value (wrap in quotes if contains comma, quote, or newline)
 */
function escapeCSV(value: string): string {
  if (!value) return ''

  // If value contains comma, quote, or newline, wrap in quotes and escape internal quotes
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return '"' + value.replace(/"/g, '""') + '"'
  }

  return value
}

/**
 * Download CSV file
 */
export function downloadCSV(csvContent: string, filename: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', filename)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }
}

/**
 * Validate CSV row data
 */
export function validateCSVRow(row: CSVChildRow, rowNumber: number): string | null {
  if (!row.first_name || !row.first_name.trim()) {
    return `Row ${rowNumber}: Name is required`
  }

  if (!row.birthday || !row.birthday.trim()) {
    return `Row ${rowNumber}: Birthday is required`
  }

  // Validate birthday format (should be YYYY-MM-DD or convertible to it)
  const birthdayDate = new Date(row.birthday)
  if (isNaN(birthdayDate.getTime())) {
    return `Row ${rowNumber}: Invalid birthday format "${row.birthday}". Use YYYY-MM-DD (e.g., 2016-05-15)`
  }

  // Validate status if provided
  if (row.status && !['active', 'inactive', 'matched'].includes(row.status.toLowerCase())) {
    return `Row ${rowNumber}: Invalid status "${row.status}". Must be: active, inactive, or matched`
  }

  return null
}

/**
 * Generate CSV template for download
 */
export function generateCSVTemplate(): string {
  const headers = ['first_name', 'birthday', 'gender', 'grade_level', 'bio', 'interests', 'status']
  const example = [
    'Emma',
    '2016-05-15',
    'Female',
    '3rd Grade',
    'Emma loves reading and drawing',
    'art, reading, music',
    'active'
  ]

  return headers.join(',') + '\n' + example.join(',') + '\n'
}
