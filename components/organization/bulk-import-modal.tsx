'use client'

import { useState } from 'react'
import { OrganizationAPI } from '@/lib/api/organization'
import { parseCSV, validateCSVRow, generateCSVTemplate, downloadCSV } from '@/lib/utils/csv'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { IconUpload, IconDownload, IconCheck, IconX, IconFileSpreadsheet } from '@tabler/icons-react'

interface BulkImportModalProps {
  open: boolean
  onClose: () => void
  organizationId: string
  onSuccess: () => void
}

export function BulkImportModal({ open, onClose, organizationId, onSuccess }: BulkImportModalProps) {
  const [file, setFile] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [result, setResult] = useState<{ success: number; failed: number; errors: string[] } | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile)
      setResult(null)
    } else {
      alert('Please select a CSV file')
    }
  }

  const handleImport = async () => {
    if (!file) return

    setImporting(true)
    setResult(null)

    try {
      // Read file
      const text = await file.text()

      // Parse CSV
      const rows = parseCSV(text)

      let successCount = 0
      let failedCount = 0
      const errors: string[] = []

      // Import each row
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i]

        // Validate row
        const validationError = validateCSVRow(row, i + 2) // +2 because row 1 is header
        if (validationError) {
          errors.push(validationError)
          failedCount++
          continue
        }

        try {
          // Import child
          await OrganizationAPI.createChild(organizationId, {
            first_name: row.first_name.trim(),
            birthday: row.birthday.trim(),
            gender: row.gender?.trim() || undefined,
            grade_level: row.grade_level?.trim() || undefined,
            bio: row.bio?.trim() || undefined,
            interests: row.interests?.trim()
              ? row.interests.split(',').map(i => i.trim()).filter(Boolean)
              : undefined,
            status: (row.status?.toLowerCase() as 'active' | 'inactive' | 'matched') || 'active',
          })

          successCount++
        } catch (error) {
          failedCount++
          errors.push(`Row ${i + 2} (${row.first_name}): ${error instanceof Error ? error.message : 'Import failed'}`)
        }
      }

      setResult({ success: successCount, failed: failedCount, errors })

      if (successCount > 0) {
        onSuccess()
      }
    } catch (error) {
      alert(`Failed to import: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setImporting(false)
    }
  }

  const handleDownloadTemplate = () => {
    const template = generateCSVTemplate()
    downloadCSV(template, 'children_import_template.csv')
  }

  const handleClose = () => {
    setFile(null)
    setResult(null)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <IconFileSpreadsheet className="h-5 w-5" />
            Bulk Import Children
          </DialogTitle>
          <DialogDescription>
            Import multiple children from a CSV file
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Instructions */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-2">Instructions</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                <li>Download the CSV template below</li>
                <li>Fill in your children&apos;s information</li>
                <li>Upload the completed CSV file</li>
                <li>Review and confirm the import</li>
              </ol>

              <div className="mt-4">
                <h4 className="font-medium text-sm mb-2">Required Columns:</h4>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li><strong>first_name</strong> - Child&apos;s first name</li>
                  <li><strong>birthday</strong> - Format: YYYY-MM-DD (e.g., 2016-05-15)</li>
                </ul>
              </div>

              <div className="mt-3">
                <h4 className="font-medium text-sm mb-2">Optional Columns:</h4>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li><strong>gender</strong> - Male, Female, etc.</li>
                  <li><strong>grade_level</strong> - e.g., 3rd Grade</li>
                  <li><strong>bio</strong> - Short description</li>
                  <li><strong>interests</strong> - Comma-separated (e.g., art, reading)</li>
                  <li><strong>status</strong> - active, inactive, or matched (default: active)</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Download Template */}
          <Button variant="outline" onClick={handleDownloadTemplate} className="w-full">
            <IconDownload className="mr-2 h-4 w-4" />
            Download CSV Template
          </Button>

          {/* File Upload */}
          {!result && (
            <div>
              <label className="block">
                <div className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors">
                  <IconUpload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-sm font-medium mb-1">
                    {file ? file.name : 'Click to select CSV file'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    or drag and drop
                  </p>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              </label>
            </div>
          )}

          {/* Import Results */}
          {result && (
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-4">Import Results</h3>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-green-600">
                    <IconCheck className="h-5 w-5" />
                    <span className="font-medium">{result.success} children imported successfully</span>
                  </div>

                  {result.failed > 0 && (
                    <>
                      <div className="flex items-center gap-2 text-red-600">
                        <IconX className="h-5 w-5" />
                        <span className="font-medium">{result.failed} rows failed</span>
                      </div>

                      {result.errors.length > 0 && (
                        <div className="mt-4">
                          <h4 className="font-medium text-sm mb-2">Errors:</h4>
                          <div className="bg-red-50 border border-red-200 rounded-md p-3 max-h-48 overflow-y-auto">
                            <ul className="text-sm space-y-1">
                              {result.errors.map((error, index) => (
                                <li key={index} className="text-red-800">{error}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            {!result ? (
              <>
                <Button variant="outline" onClick={handleClose} className="flex-1">
                  Cancel
                </Button>
                <Button
                  onClick={handleImport}
                  disabled={!file || importing}
                  className="flex-1"
                >
                  {importing ? 'Importing...' : 'Import'}
                </Button>
              </>
            ) : (
              <Button onClick={handleClose} className="flex-1">
                Done
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
