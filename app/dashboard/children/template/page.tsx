'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { IconDownload, IconPrinter, IconArrowLeft } from '@tabler/icons-react'

export default function ChildTemplatePage() {
  const router = useRouter()
  const { user, profile, loading } = useAuth()
  const templateRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
  }, [user, loading, router])

  const handlePrint = () => {
    window.print()
  }

  const handleDownload = () => {
    // In a real implementation, this would generate a PDF
    window.print()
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Action Bar - Hidden when printing */}
      <div className="bg-white border-b px-4 py-4 flex items-center justify-between print:hidden sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard/children')}>
            <IconArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">Child Registration Template</h1>
            <p className="text-sm text-muted-foreground">Download and print for children to fill out</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleDownload}>
            <IconDownload className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
          <Button onClick={handlePrint}>
            <IconPrinter className="mr-2 h-4 w-4" />
            Print
          </Button>
        </div>
      </div>

      {/* Template - A4 size for printing */}
      <div className="container mx-auto py-8 print:py-0">
        <div
          ref={templateRef}
          className="bg-white shadow-lg mx-auto print:shadow-none print:w-full"
          style={{
            width: '210mm',
            minHeight: '297mm',
            maxWidth: '100%',
            padding: '20mm',
          }}
        >
          {/* Header - Handwritten Style */}
          <div className="text-center mb-6">
            <h1 className="text-5xl font-bold text-gray-800 mb-2" style={{ fontFamily: 'Comic Sans MS, cursive' }}>
              Getting to Know You!
            </h1>
            <div className="flex items-center justify-center gap-4 mt-4">
              <div className="h-px bg-gray-400 flex-1"></div>
              <div className="w-2 h-2 rounded-full bg-gray-400"></div>
              <div className="h-px bg-gray-400 flex-1"></div>
            </div>
          </div>

          {/* Photo Box and Basic Info */}
          <div className="flex items-start gap-6 mb-8">
            <div className="flex-1">
              {/* Form Fields */}
              <div className="space-y-5">
                {/* First Name */}
                <div>
                  <label className="block text-base mb-1 text-gray-700" style={{ fontFamily: 'Comic Sans MS, cursive' }}>
                    full name:
                  </label>
                  <div className="border-b-2 border-gray-400 pb-1"></div>
                </div>

                {/* Birthday */}
                <div>
                  <label className="block text-base mb-1 text-gray-700" style={{ fontFamily: 'Comic Sans MS, cursive' }}>
                    birthday:
                  </label>
                  <div className="border-b-2 border-gray-400 pb-1"></div>
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-base mb-1 text-gray-700" style={{ fontFamily: 'Comic Sans MS, cursive' }}>
                    gender:
                  </label>
                  <div className="border-b-2 border-gray-400 pb-1"></div>
                </div>

                {/* Grade Level */}
                <div>
                  <label className="block text-base mb-1 text-gray-700" style={{ fontFamily: 'Comic Sans MS, cursive' }}>
                    grade level:
                  </label>
                  <div className="border-b-2 border-gray-400 pb-1"></div>
                </div>
              </div>
            </div>

            {/* Photo Placeholder */}
            <div className="flex-shrink-0">
              <div className="w-32 h-40 border-4 border-gray-800 bg-white flex items-center justify-center">
                <span className="text-xs font-bold text-gray-800 rotate-90" style={{ fontFamily: 'Arial, sans-serif' }}>
                  
                </span>
              </div>
            </div>
          </div>

          {/* More Questions */}
          <div className="space-y-5 mb-8">
            <div>
              <label className="block text-base mb-1 text-gray-700" style={{ fontFamily: 'Comic Sans MS, cursive' }}>
                favorite hobbies:
              </label>
              <div className="border-b-2 border-gray-400 pb-1"></div>
            </div>

            <div>
              <label className="block text-base mb-1 text-gray-700" style={{ fontFamily: 'Comic Sans MS, cursive' }}>
                interests:
              </label>
              <div className="space-y-6">
                <div className="border-b-2 border-gray-400 pb-1"></div>
                <div className="border-b-2 border-gray-400 pb-1"></div>
              </div>
            </div>

            <div>
              <label className="block text-base mb-1 text-gray-700" style={{ fontFamily: 'Comic Sans MS, cursive' }}>
                tell about yourself:
              </label>
              <div className="space-y-6">
                <div className="border-b-2 border-gray-400 pb-1"></div>
                <div className="border-b-2 border-gray-400 pb-1"></div>
                <div className="border-b-2 border-gray-400 pb-1"></div>
                <div className="border-b-2 border-gray-400 pb-1"></div>
              </div>
            </div>
          </div>

          {/* Drawing Section */}
          <div className="border-2 border-gray-800 p-4 bg-white">
            <label className="block text-base mb-3 text-gray-800 text-center" style={{ fontFamily: 'Comic Sans MS, cursive' }}>
              Draw something that makes you happy!
            </label>
            <div className="border-2 border-gray-400 bg-white" style={{ minHeight: '240px' }}>
              {/* Empty space for drawing */}
            </div>
          </div>
          
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:shadow-none {
            box-shadow: none !important;
          }
          .print\\:w-full {
            width: 100% !important;
          }
          .print\\:py-0 {
            padding-top: 0 !important;
            padding-bottom: 0 !important;
          }
          @page {
            size: A4;
            margin: 0;
          }
        }
      `}</style>
    </div>
  )
}
