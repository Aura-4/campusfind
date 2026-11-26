import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUiStore } from '@/store'
import { useItemStore } from '@/store'
import { useAuthStore } from '@/store'
import { AppLayout } from '@/components/shared/AppLayout'
import { ITEM_CATEGORIES, CAMPUS_LOCATIONS } from '@/utils/constants'
import type { ReportItemRequest } from '@/types'

export function ReportLostPage() {
  const navigate = useNavigate()
  const isDarkMode = useUiStore(s => s.isDarkMode)
  const openModal = useUiStore(s => s.openModal)
  const user = useAuthStore(s => s.user)
  const reportLost = useItemStore(s => s.reportLost)
  
  const [form, setForm] = useState({ title: '', category: '', location: '', date: '', description: '' })
  const [images, setImages] = useState<File[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleCameraCapture = (blob: Blob) => {
    // Add captured blob as a File to images array
    const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' })
    setImages(prev => [file, ...prev])
  }

  const openCamera = () => {
    openModal('camera', { onCapture: handleCameraCapture })
  }

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title || !form.category || !form.location || !user) return

    setIsSubmitting(true)
    setError(null)

    try {
      const payload: ReportItemRequest = {
        type: 'lost',
        title: form.title,
        description: form.description,
        category: form.category as any,
        location: form.location as any,
        date: form.date || new Date().toISOString().split('T')[0],
        images: images.length > 0 ? images : undefined,
      }

      await reportLost(payload, user.usn, user.name)
      setSubmitted(true)
      setTimeout(() => navigate('/student/dashboard'), 1800)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to report item')
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-6">
          <div className="w-16 h-16 rounded-full bg-crimson-900/10 flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M20 6L9 17l-5-5" stroke="#8b2040" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h2 className="text-navy-900 text-xl font-bold text-center">Lost Item Reported!</h2>
          <p className="text-gray-500 text-sm text-center">We'll notify you when a match is found.</p>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout showBack title="Report Lost Item">
      <div className={`px-4 sm:px-6 lg:px-8 pt-6 lg:pt-8 pb-8 ${isDarkMode ? 'bg-navy-950' : 'bg-surface'} flex flex-col items-center`}>
        <div className="w-full max-w-2xl">
          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mb-6`}>Provide details about your lost item.</p>

          {error && (
            <div className={`mb-4 p-3 ${isDarkMode ? 'bg-red-900/30 border-red-700/50' : 'bg-red-500/15 border-red-500/30'} border ${isDarkMode ? 'text-red-400' : 'text-red-600'} text-sm rounded-lg`}>
              {error}
            </div>
          )}

          {/* On desktop: two-column form layout */}
          <form onSubmit={handleSubmit} className="w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">

            <div className="lg:col-span-2">
              <label className="form-label">What did you lose? *</label>
              <input className="form-input" placeholder="e.g. Black leather wallet"
                value={form.title} onChange={e => set('title', e.target.value)} />
            </div>

            <div>
              <label className="form-label">Category *</label>
              <div className="relative">
                <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
                  <option value="">Select category</option>
                  {ITEM_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                </div>
              </div>
            </div>

            <div>
              <label className="form-label">Where did you lose it? *</label>
              <div className="relative">
                <select className="form-select" value={form.location} onChange={e => set('location', e.target.value)}>
                  <option value="">Select campus location</option>
                  {CAMPUS_LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                </div>
              </div>
            </div>

            <div>
              <label className="form-label">Date Lost</label>
              <input type="date" className="form-input" value={form.date}
                onChange={e => set('date', e.target.value)}
                max={new Date().toISOString().split('T')[0]} />
            </div>

            <div className="lg:col-span-2">
              <label className="form-label">Description</label>
              <textarea className="form-textarea min-h-[100px]"
                placeholder="Describe your item — color, brand, markings, contents…"
                value={form.description} onChange={e => set('description', e.target.value)} />
            </div>

            <div className="lg:col-span-2">
              <label className="form-label">Add Photos</label>
              {/* Photo preview grid */}
              {images.length > 0 && (
                <div className="mb-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {images.map((file, idx) => (
                    <div key={idx} className="relative">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Photo ${idx + 1}`}
                        className="w-full aspect-square object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                        title="Remove photo"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Camera + gallery upload options */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={openCamera}
                  className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-4 py-6 cursor-pointer hover:border-navy-700 dark:hover:border-blue-400 transition-colors"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="1" fill="currentColor"/>
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
                  </svg>
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Take Photo</span>
                </button>
                
                <label className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-4 py-6 cursor-pointer hover:border-navy-700 dark:hover:border-blue-400 transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" stroke="currentColor" strokeWidth="1.8"/>
                    <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="1.8"/>
                  </svg>
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Gallery</span>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={e => setImages(prev => [...prev, ...Array.from(e.target.files ?? [])])} />
                </label>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">JPG, PNG or WebP · Max 5 MB each · {images.length} selected</p>
            </div>

            <div className="lg:col-span-2">
              <button type="submit" disabled={isSubmitting} className="btn-primary lg:w-auto lg:px-12 disabled:opacity-60">
                {isSubmitting ? 'Submitting…' : 'Submit Lost Item'}
              </button>
            </div>
          </div>
        </form>
        </div>
      </div>
    </AppLayout>
  )
}
