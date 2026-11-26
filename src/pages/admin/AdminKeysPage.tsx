import { useEffect, useState } from 'react'
import { AppLayout } from '@/components/shared/AppLayout'
import { useKeyStore } from '@/store'
import { useUiStore } from '@/store'
import { KEY_STATUS_META, KEY_CATEGORIES } from '@/utils/constants'
import { formatDate } from '@/utils/formatters'
import type { AddKeyRequest, RevokeKeyRequest } from '@/types'

export function AdminKeysPage() {
  const keys = useKeyStore(s => s.keys)
  const isLoading = useKeyStore(s => s.isLoading)
  const isSubmitting = useKeyStore(s => s.isSubmitting)
  const error = useKeyStore(s => s.error)
  const fetchKeys = useKeyStore(s => s.fetchKeys)
  const addKey = useKeyStore(s => s.addKey)
  const revokeKey = useKeyStore(s => s.revokeKey)
  const clearError = useKeyStore(s => s.clearError)
  const isDarkMode = useUiStore(s => s.isDarkMode)

  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ keyIdentifier: '', label: '', category: '', issuedToUsn: '', notes: '' })
  const [formError, setFormError] = useState('')
  const [submitSuccess, setSubmitSuccess] = useState(false)

  useEffect(() => {
    fetchKeys()
  }, [fetchKeys])

  const setF = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    
    // Validate form
    if (!form.keyIdentifier.trim()) {
      setFormError('Key Identifier is required')
      return
    }
    if (!form.label.trim()) {
      setFormError('Label is required')
      return
    }
    if (!form.category) {
      setFormError('Category is required')
      return
    }

    try {
      const payload: AddKeyRequest = {
        keyIdentifier: form.keyIdentifier.trim(),
        label: form.label.trim(),
        category: form.category as AddKeyRequest['category'],
        issuedToUsn: form.issuedToUsn.trim() || undefined,
        notes: form.notes.trim() || undefined,
      }
      await addKey(payload)
      setSubmitSuccess(true)
      setTimeout(() => setSubmitSuccess(false), 3000)
      setShowAdd(false)
      setForm({ keyIdentifier: '', label: '', category: '', issuedToUsn: '', notes: '' })
    } catch (err) {
      setFormError(error || 'Failed to add key')
    }
  }

  const handleRevoke = async (keyId: string) => {
    if (!confirm('Are you sure you want to revoke this key?')) return
    try {
      const payload: RevokeKeyRequest = { keyId, note: 'Revoked by admin' }
      await revokeKey(payload)
    } catch (err) {
      console.error('Failed to revoke key:', err)
    }
  }

  return (
    <AppLayout>
      <div className={`${isDarkMode ? 'bg-navy-900 dark:bg-navy-900' : 'bg-white'} px-4 sm:px-6 lg:px-8 pt-5 pb-8 lg:pt-8 lg:pb-10`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-bold text-lg lg:text-2xl`}>Key Tracking</h2>
            <p className={`${isDarkMode ? 'text-white/60' : 'text-gray-600'} text-xs lg:text-sm mt-0.5`}>{keys.length} keys tracked</p>
          </div>
          <button 
            onClick={() => setShowAdd(true)} 
            className={`${isDarkMode ? 'bg-white/15 border-white/20 text-white' : 'bg-blue-500 border-blue-600 text-white'} border rounded-full px-3 sm:px-4 py-2 text-xs font-semibold transition-colors hover:opacity-90`}
          >
            + Add Key
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="mx-4 sm:mx-6 lg:mx-8 mt-4 p-3 bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-400 text-sm rounded-lg flex items-center justify-between">
          <span>{error}</span>
          <button onClick={clearError} className="text-red-600 dark:text-red-400 hover:opacity-80">×</button>
        </div>
      )}

      {/* Success message */}
      {submitSuccess && (
        <div className="mx-4 sm:mx-6 lg:mx-8 mt-4 p-3 bg-green-500/15 border border-green-500/30 text-green-600 dark:text-green-400 text-sm rounded-lg">
          Key added successfully!
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="px-4 sm:px-6 lg:px-8 py-12 flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-white/20 border-t-white dark:border-gray-300 dark:border-t-white"></div>
        </div>
      )}

      {/* Keys list */}
      {!isLoading && (
        <div className={`px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-3 ${isDarkMode ? 'bg-navy-950' : 'bg-gray-50'}`}>
          {keys.length === 0 ? (
            <div className={`text-center py-12 ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
              <p className="text-sm">No keys tracked yet.</p>
            </div>
          ) : (
            keys.map(key => {
              const meta = KEY_STATUS_META[key.status]
              return (
                <div key={key.id} className={`${isDarkMode ? 'bg-navy-800 text-white' : 'bg-white text-gray-900'} rounded-2xl ${isDarkMode ? 'shadow-none border border-white/10' : 'shadow-card'} p-4`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-mono ${isDarkMode ? 'text-white/50' : 'text-gray-400'}`}>{key.keyIdentifier}</span>
                        <span className={`badge ${meta.bgClass} ${meta.colorClass}`}>{meta.label}</span>
                      </div>
                      <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm`}>{key.label}</p>
                      <p className={`text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-400'} mt-0.5`}>{key.category}</p>
                      {key.issuedTo && (
                        <p className={`text-xs ${isDarkMode ? 'text-white/60' : 'text-gray-500'} mt-1`}>
                          Issued to: <strong>{key.issuedTo.name}</strong> ({key.issuedTo.usn})
                        </p>
                      )}
                      {key.issuedAt && (
                        <p className={`text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-400'} mt-0.5`}>Since {formatDate(key.issuedAt)}</p>
                      )}
                      {key.notes && (
                        <p className={`text-xs ${isDarkMode ? 'text-white/60' : 'text-gray-500'} mt-2 italic`}>Note: {key.notes}</p>
                      )}
                    </div>
                    {key.status === 'Active' && (
                      <button
                        onClick={() => handleRevoke(key.id)}
                        disabled={isSubmitting}
                        className={`flex-shrink-0 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${isDarkMode ? 'border-red-500/30 text-red-400 hover:bg-red-500/10' : 'border-red-300 text-red-500 hover:bg-red-50'} disabled:opacity-50`}
                      >
                        {isSubmitting ? 'Revoking...' : 'Revoke'}
                      </button>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* Add key modal — bottom sheet on mobile, centered on sm+ */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowAdd(false)} />
          <div className={`relative ${isDarkMode ? 'bg-navy-800' : 'bg-white'} rounded-t-3xl sm:rounded-3xl w-full sm:max-w-md max-w-[430px] p-6 pb-10`}>
            <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-navy-900'} text-base mb-4`}>Add Key Record</h3>
            {formError && (
              <div className="mb-3 p-2 bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-400 text-xs rounded">
                {formError}
              </div>
            )}
            <form onSubmit={handleAdd} className="flex flex-col gap-3">
              <input 
                className={`form-input ${isDarkMode ? 'bg-navy-900 border-white/10 text-white' : ''}`}
                placeholder="Key Identifier (e.g. LAB-301-A)" 
                value={form.keyIdentifier} 
                onChange={e => setF('keyIdentifier', e.target.value)} 
                required 
              />
              <input 
                className={`form-input ${isDarkMode ? 'bg-navy-900 border-white/10 text-white' : ''}`}
                placeholder="Label (e.g. Computer Lab 3rd Floor)" 
                value={form.label} 
                onChange={e => setF('label', e.target.value)} 
                required 
              />
              <div className="relative">
                <select 
                  className={`form-select ${isDarkMode ? 'bg-navy-900 border-white/10 text-white' : ''}`}
                  value={form.category} 
                  onChange={e => setF('category', e.target.value)} 
                  required
                >
                  <option value="">Select category</option>
                  {KEY_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <div className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-white/50' : 'text-gray-400'}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                </div>
              </div>
              <input 
                className={`form-input ${isDarkMode ? 'bg-navy-900 border-white/10 text-white' : ''}`}
                placeholder="Issue to USN (optional)" 
                value={form.issuedToUsn} 
                onChange={e => setF('issuedToUsn', e.target.value)} 
              />
              <textarea 
                className={`form-textarea ${isDarkMode ? 'bg-navy-900 border-white/10 text-white' : ''}`}
                placeholder="Notes (optional)" 
                rows={2}
                value={form.notes} 
                onChange={e => setF('notes', e.target.value)} 
              />
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="btn-primary mt-1 disabled:opacity-50"
              >
                {isSubmitting ? 'Adding...' : 'Add Key'}
              </button>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
