'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/contexts/AuthContext'
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { IconArrowLeft, IconUpload, IconFile, IconCheck, IconX, IconLoader2 } from '@tabler/icons-react'
import { useDropzone } from 'react-dropzone'

interface ProcessedChild {
  status: 'processing' | 'success' | 'error'
  fileName: string
  data?: {
    first_name: string
    birthday: string
    gender?: string
    grade_level?: string
    interests?: string[]
    bio?: string
    drawing_url?: string
  }
  error?: string
  childId?: string
}

export default function UploadChildrenPage() {
  const router = useRouter()
  const { user, profile, loading } = useAuth()
  const [files, setFiles] = useState<File[]>([])
  const [processing, setProcessing] = useState(false)
  const [processedChildren, setProcessedChildren] = useState<ProcessedChild[]>([])
  const [progress, setProgress] = useState(0)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(prev => [...prev, ...acceptedFiles])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.heic', '.heif']
    },
    multiple: true
  })

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const processImages = async () => {
    if (!user || files.length === 0) return

    setProcessing(true)
    setProgress(0)
    const results: ProcessedChild[] = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]

      // Update status to processing
      results.push({
        status: 'processing',
        fileName: file.name
      })
      setProcessedChildren([...results])

      try {
        // Convert image to base64
        const base64 = await fileToBase64(file)

        // Call API to process image with OCR
        const response = await fetch('/api/children/process-template', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            imageBase64: base64,
            organizationId: user.id
          })
        })

        if (!response.ok) {
          throw new Error('Failed to process image')
        }

        const result = await response.json()

        // Update result to success
        results[i] = {
          status: 'success',
          fileName: file.name,
          data: result.data,
          childId: result.childId
        }
      } catch (error) {
        console.error(`Error processing ${file.name}:`, error)
        results[i] = {
          status: 'error',
          fileName: file.name,
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }

      setProcessedChildren([...results])
      setProgress(((i + 1) / files.length) * 100)
    }

    setProcessing(false)
  }

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => {
        const base64 = reader.result as string
        // Remove data URL prefix
        resolve(base64.split(',')[1])
      }
      reader.onerror = error => reject(error)
    })
  }

  const handleFinish = () => {
    router.push('/dashboard/children')
  }

  if (loading || (user && !profile)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const successCount = processedChildren.filter(c => c.status === 'success').length
  const errorCount = processedChildren.filter(c => c.status === 'error').length

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" user={user} profile={profile} />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6 max-w-4xl mx-auto w-full">
              {/* Header */}
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard/children')}>
                  <IconArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Upload Registration Forms</h1>
                  <p className="text-muted-foreground mt-1">
                    Upload photos of completed child registration forms
                  </p>
                </div>
              </div>

              {/* Instructions Card */}
              <Card className="border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="text-blue-900">How it works</CardTitle>
                  <CardDescription className="text-blue-700">
                    Follow these steps to bulk upload children from paper forms
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-blue-900 space-y-2">
                  <p>1. Take clear, well-lit photos of completed registration forms</p>
                  <p>2. Upload the photos here (supports JPG, PNG, HEIC)</p>
                  <p>3. Our system will automatically read the forms and extract the information</p>
                  <p>4. Children&apos;s drawings will be saved and displayed to donors</p>
                  <p>5. Review and confirm the extracted information</p>
                </CardContent>
              </Card>

              {/* Upload Area */}
              {!processing && processedChildren.length === 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Upload Photos</CardTitle>
                    <CardDescription>
                      Drag and drop photos or click to browse
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div
                      {...getRootProps()}
                      className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
                        isDragActive
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                      }`}
                    >
                      <input {...getInputProps()} />
                      <IconUpload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                      {isDragActive ? (
                        <p className="text-lg font-medium text-blue-600">Drop the photos here</p>
                      ) : (
                        <>
                          <p className="text-lg font-medium mb-2">Drag & drop photos here</p>
                          <p className="text-sm text-muted-foreground">
                            or click to select files from your computer
                          </p>
                        </>
                      )}
                    </div>

                    {/* File List */}
                    {files.length > 0 && (
                      <div className="mt-6 space-y-2">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold">Selected Files ({files.length})</h3>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setFiles([])}
                          >
                            Clear All
                          </Button>
                        </div>
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                          {files.map((file, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                            >
                              <div className="flex items-center gap-3">
                                <IconFile className="h-5 w-5 text-gray-400" />
                                <div>
                                  <p className="text-sm font-medium">{file.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                  </p>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeFile(index)}
                              >
                                <IconX className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Process Button */}
                    {files.length > 0 && (
                      <div className="mt-6">
                        <Button
                          onClick={processImages}
                          className="w-full"
                          size="lg"
                        >
                          Process {files.length} Form{files.length !== 1 ? 's' : ''}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Processing Progress */}
              {processing && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <IconLoader2 className="h-5 w-5 animate-spin" />
                      Processing Forms...
                    </CardTitle>
                    <CardDescription>
                      Please wait while we read and extract information from the forms
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Progress value={progress} className="mb-4" />
                    <p className="text-sm text-center text-muted-foreground">
                      {Math.round(progress)}% complete
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Results */}
              {processedChildren.length > 0 && !processing && (
                <>
                  <Card>
                    <CardHeader>
                      <CardTitle>Processing Results</CardTitle>
                      <CardDescription>
                        {successCount} successful, {errorCount} failed out of {processedChildren.length} forms
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {processedChildren.map((child, index) => (
                        <div
                          key={index}
                          className={`flex items-start gap-3 p-4 rounded-lg border-2 ${
                            child.status === 'success'
                              ? 'border-green-200 bg-green-50'
                              : child.status === 'error'
                              ? 'border-red-200 bg-red-50'
                              : 'border-gray-200 bg-gray-50'
                          }`}
                        >
                          {child.status === 'success' && (
                            <IconCheck className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                          )}
                          {child.status === 'error' && (
                            <IconX className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                          )}
                          {child.status === 'processing' && (
                            <IconLoader2 className="h-5 w-5 text-gray-600 flex-shrink-0 mt-0.5 animate-spin" />
                          )}
                          <div className="flex-1">
                            <p className="font-medium text-sm">{child.fileName}</p>
                            {child.status === 'success' && child.data && (
                              <div className="mt-2 text-sm text-gray-700">
                                <p><strong>Name:</strong> {child.data.first_name}</p>
                                <p><strong>Birthday:</strong> {child.data.birthday}</p>
                                {child.data.grade_level && <p><strong>Grade:</strong> {child.data.grade_level}</p>}
                                {child.data.interests && child.data.interests.length > 0 && (
                                  <p><strong>Interests:</strong> {child.data.interests.join(', ')}</p>
                                )}
                              </div>
                            )}
                            {child.status === 'error' && (
                              <p className="mt-1 text-sm text-red-700">{child.error}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setFiles([])
                        setProcessedChildren([])
                        setProgress(0)
                      }}
                      className="flex-1"
                    >
                      Upload More
                    </Button>
                    <Button onClick={handleFinish} className="flex-1">
                      View Children
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
