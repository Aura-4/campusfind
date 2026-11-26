import { useState } from 'react'
import { useAuthStore } from '@/store'
import { useUiStore } from '@/store'
import { AppLayout } from '@/components/shared/AppLayout'
import { getInitials } from '@/utils/formatters'
import type { Department, YearGroup } from '@/types/auth.types'

export function PersonalInformationPage() {
  const user = useAuthStore(s => s.user)
  const updateUser = useAuthStore(s => s.updateUser)
  const isDarkMode = useUiStore(s => s.isDarkMode)

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<{
    name: string
    email: string
    phone: string
    department: Department | string
    yearGroup: YearGroup | string
    usn: string
  }>({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    department: user?.department ?? '',
    yearGroup: user?.yearGroup ?? '',
    usn: user?.usn ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required'
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format'
    }
    if (formData.phone && !/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Phone number must be 10 digits'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) {
      return
    }

    setIsLoading(true)
    try {
      // Update user in store (persisted to localStorage in mock mode)
      updateUser({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        // Keep department and yearGroup as they are (can't change from UI)
      })
      setIsEditing(false)
    } catch (error) {
      setErrors({ form: 'Failed to save changes. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      department: user?.department ?? '',
      yearGroup: user?.yearGroup ?? '',
      usn: user?.usn ?? '',
    })
    setErrors({})
    setIsEditing(false)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const updated = { ...prev }
        delete updated[name]
        return updated
      })
    }
  }

  return (
    <AppLayout showBack title="Personal Information">
      <div className={`${isDarkMode ? 'bg-navy-950' : 'bg-surface'} min-h-[calc(100vh-200px)] px-4 sm:px-6 lg:px-8 py-6`}>
        <div className="max-w-2xl mx-auto">
          {/* Header with Avatar */}
          <div className="flex flex-col items-center mb-8">
            <div className={`w-24 h-24 rounded-full ${isDarkMode ? 'bg-navy-800 border-navy-700' : 'bg-white border-gray-200'} border-2 flex items-center justify-center mb-4`}>
              <span className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {getInitials(user?.name ?? '')}
              </span>
            </div>
            <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {user?.name ?? 'Student'}
            </h2>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`}>
              {user?.usn ?? 'College ID'}
            </p>
          </div>

          {/* Error Summary */}
          {errors.form && (
            <div className={`${isDarkMode ? 'bg-red-900/20 border-red-700/50' : 'bg-red-50 border-red-200'} border rounded-xl p-4 mb-6`}>
              <p className={`text-sm font-semibold ${isDarkMode ? 'text-red-400' : 'text-red-900'}`}>
                {errors.form}
              </p>
            </div>
          )}

          {/* Information Display / Edit Form */}
          <div className={`${isDarkMode ? 'bg-navy-800' : 'bg-white'} rounded-2xl p-6 sm:p-8 mb-6 shadow-sm`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Profile Information
              </h3>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="btn-primary text-sm py-2 px-4"
                >
                  Edit Profile
                </button>
              )}
            </div>

            {!isEditing ? (
              // Display Mode
              <div className="space-y-4">
                {[
                  { label: 'Full Name', value: user?.name ?? '—' },
                  { label: 'College ID (USN)', value: user?.usn ?? '—' },
                  { label: 'Email Address', value: user?.email ?? '—' },
                  { label: 'Phone Number', value: user?.phone ?? '—' },
                  { label: 'Department', value: user?.department ?? '—' },
                  { label: 'Year of Study', value: user?.yearGroup ?? '—' },
                ].map(({ label, value }) => (
                  <div key={label} className={`flex items-center justify-between py-3 border-b ${isDarkMode ? 'border-navy-700' : 'border-gray-100'} last:border-0`}>
                    <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {label}
                    </span>
                    <span className={`text-sm font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-right max-w-xs truncate`}>
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              // Edit Mode
              <div className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`form-input ${errors.name ? 'border-red-500' : ''}`}
                    placeholder="Your full name"
                  />
                  {errors.name && (
                    <p className="text-xs text-red-500 mt-1">{errors.name}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`form-input ${errors.email ? 'border-red-500' : ''}`}
                    placeholder="your.email@hkbk.edu"
                  />
                  {errors.email && (
                    <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`form-input ${errors.phone ? 'border-red-500' : ''}`}
                    placeholder="10-digit phone number"
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-500 mt-1">{errors.phone}</p>
                  )}
                </div>

                {/* Department */}
                <div>
                  <label className="form-label">Department</label>
                  <input
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Your department"
                    disabled
                  />
                  <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                    Contact admin to change department
                  </p>
                </div>

                {/* Year of Study */}
                <div>
                  <label className="form-label">Year of Study</label>
                  <input
                    type="text"
                    name="yearGroup"
                    value={formData.yearGroup}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="Your year of study"
                    disabled
                  />
                  <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                    Contact admin to change year
                  </p>
                </div>

                {/* USN */}
                <div>
                  <label className="form-label">College ID (USN)</label>
                  <input
                    type="text"
                    name="usn"
                    value={formData.usn}
                    className="form-input"
                    disabled
                  />
                  <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                    Cannot be changed
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleSave}
                    disabled={isLoading}
                    className="flex-1 btn-primary disabled:opacity-50"
                  >
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    onClick={handleCancel}
                    disabled={isLoading}
                    className={`flex-1 py-3.5 rounded-full font-semibold text-sm transition-all ${
                      isDarkMode
                        ? 'border border-gray-700 text-white hover:bg-gray-800 disabled:opacity-50'
                        : 'border border-gray-300 text-gray-900 hover:bg-gray-100 disabled:opacity-50'
                    }`}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Information Note */}
          {!isEditing && (
            <div className={`${isDarkMode ? 'bg-navy-800/50 border-navy-700' : 'bg-gray-50 border-gray-200'} border rounded-xl p-4`}>
              <p className={`text-xs font-semibold ${isDarkMode ? 'text-blue-400' : 'text-blue-900'} mb-2`}>
                ℹ️ Important Information
              </p>
              <ul className={`text-xs space-y-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                <li>• Your College ID (USN) cannot be changed</li>
                <li>• To update your department or year of study, contact CampusFind Admin or your HOD</li>
                <li>• Your email and phone number are used only for account recovery and notifications</li>
                <li>• Other students cannot see your contact information — all communication goes through CampusFind Admin</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
