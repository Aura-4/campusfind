/**
 * CameraModal — camera capture UI component (Phase 3)
 *
 * Integrates with useCamera hook to provide:
 * - Live camera feed display (video element)
 * - Capture button to take photo
 * - Retake option to discard and re-shoot
 * - Confirm to accept and return blob
 * - Error states: permission denied, not available
 * - Gallery upload fallback
 * - Bottom sheet on mobile, centered modal on desktop
 */

import { useEffect, useRef } from 'react'
import { useUiStore } from '@/store'
import { useCamera } from '@/hooks/useCamera'

export function CameraModal() {
  const isOpen = useUiStore(s => s.activeModal === 'camera')
  const modalPayload = useUiStore(s => s.modalPayload) as { onCapture?: (blob: Blob) => void } | null
  const closeModal = useUiStore(s => s.closeModal)
  
  const callbackRef = useRef<((blob: Blob) => void) | null>(null)

  // Store callback from payload
  useEffect(() => {
    if (modalPayload?.onCapture) {
      callbackRef.current = modalPayload.onCapture
    }
  }, [modalPayload])

  const {
    videoRef,
    canvasRef,
    isActive,
    capturedBlob,
    capturedUrl,
    cameraError,
    isRequesting,
    startCamera,
    captureImage,
    retake,
    stopCamera,
  } = useCamera()

  // Start camera when modal opens
  useEffect(() => {
    if (isOpen) {
      startCamera()
    }
  }, [isOpen, startCamera])

  // Stop camera when modal closes
  const handleClose = () => {
    stopCamera()
    closeModal()
  }

  const handleCapture = () => {
    const blob = captureImage()
    if (blob) {
      // Will update state after blob conversion
      // The blob is captured in hook state, we'll confirm it next step
    }
  }

  const handleConfirm = () => {
    if (capturedBlob && callbackRef.current) {
      callbackRef.current(capturedBlob)
      handleClose()
    }
  }

  const handleRetake = () => {
    retake()
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/50"
        onClick={handleClose}
        aria-label="Close camera"
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
        <div className="relative w-full sm:max-w-md bg-white dark:bg-navy-800 rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col">
          
          {/* Header */}
          <div className="bg-navy-900 px-4 py-3 flex items-center justify-between flex-shrink-0">
            <h3 className="text-white font-bold text-sm">Capture Photo</h3>
            <button
              onClick={handleClose}
              className="text-white/50 hover:text-white transition-colors"
              aria-label="Close"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 flex flex-col overflow-hidden min-h-[400px] sm:min-h-[480px]">
            
            {/* Loading state — permission request in progress */}
            {isRequesting && !isActive && !cameraError && (
              <div className="flex-1 flex items-center justify-center bg-black">
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3 animate-pulse">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                      <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
                      <circle cx="12" cy="13" r="4"/>
                    </svg>
                  </div>
                  <p className="text-white text-sm">Requesting camera access...</p>
                </div>
              </div>
            )}

            {/* Error state — permission denied */}
            {cameraError === 'PERMISSION_DENIED' && (
              <div className="flex-1 flex items-center justify-center bg-red-50 dark:bg-red-900/20 px-6 py-8">
                <div className="text-center">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" className="mx-auto mb-3 text-red-500">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="currentColor"/>
                  </svg>
                  <h4 className="text-gray-900 dark:text-white font-semibold text-sm mb-1">Camera access denied</h4>
                  <p className="text-gray-600 dark:text-gray-300 text-xs mb-4">Please allow camera access in your device settings</p>
                  <button
                    onClick={handleClose}
                    className="text-navy-700 dark:text-blue-400 text-xs font-semibold hover:underline"
                  >
                    Use gallery instead
                  </button>
                </div>
              </div>
            )}

            {/* Error state — camera not available */}
            {cameraError === 'NOT_AVAILABLE' && (
              <div className="flex-1 flex items-center justify-center bg-orange-50 dark:bg-orange-900/20 px-6 py-8">
                <div className="text-center">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" className="mx-auto mb-3 text-orange-500">
                    <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 17a4 4 0 100-8 4 4 0 000 8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <h4 className="text-gray-900 dark:text-white font-semibold text-sm mb-1">Camera not available</h4>
                  <p className="text-gray-600 dark:text-gray-300 text-xs mb-4">No camera found on this device</p>
                  <button
                    onClick={handleClose}
                    className="text-navy-700 dark:text-blue-400 text-xs font-semibold hover:underline"
                  >
                    Upload from gallery
                  </button>
                </div>
              </div>
            )}

            {/* Error state — unknown error */}
            {cameraError === 'UNKNOWN' && (
              <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-900/20 px-6 py-8">
                <div className="text-center">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" className="mx-auto mb-3 text-gray-500">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                    <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  <h4 className="text-gray-900 dark:text-white font-semibold text-sm mb-1">Something went wrong</h4>
                  <p className="text-gray-600 dark:text-gray-300 text-xs mb-4">Unable to access camera. Try again or use gallery</p>
                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={() => startCamera()}
                      className="text-navy-700 dark:text-blue-400 text-xs font-semibold hover:underline"
                    >
                      Retry
                    </button>
                    <span className="text-gray-400">•</span>
                    <button
                      onClick={handleClose}
                      className="text-navy-700 dark:text-blue-400 text-xs font-semibold hover:underline"
                    >
                      Gallery
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Live camera feed — when active and no capture yet */}
            {isActive && !capturedUrl && (
              <div className="flex-1 relative bg-black overflow-hidden">
                <video
                  ref={videoRef}
                  playsInline
                  className="w-full h-full object-cover"
                />
                {/* Focus overlay */}
                <div className="absolute inset-0 border-2 border-blue-400 m-8 rounded-lg opacity-50 pointer-events-none" />
              </div>
            )}

            {/* Captured image preview */}
            {capturedUrl && (
              <div className="flex-1 relative bg-black overflow-hidden">
                <img
                  src={capturedUrl}
                  alt="Captured"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
          </div>

          {/* Footer — actions */}
          <div className="bg-gray-50 dark:bg-navy-700 px-4 py-4 border-t border-gray-200 dark:border-navy-600 flex items-center justify-between gap-3 flex-shrink-0">
            {!capturedUrl ? (
              <>
                <button
                  onClick={handleClose}
                  className="flex-1 py-2.5 rounded-full border border-gray-300 dark:border-navy-600 text-gray-700 dark:text-gray-300 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-navy-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCapture}
                  disabled={!isActive || isRequesting}
                  className="w-14 h-14 rounded-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 transition-colors flex items-center justify-center flex-shrink-0 shadow-lg"
                  aria-label="Capture photo"
                >
                  <div className="w-12 h-12 rounded-full border-2 border-white" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleRetake}
                  className="flex-1 py-2.5 rounded-full border border-gray-300 dark:border-navy-600 text-gray-700 dark:text-gray-300 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-navy-600 transition-colors"
                >
                  Retake
                </button>
                <button
                  onClick={handleConfirm}
                  className="flex-1 py-2.5 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold transition-colors"
                >
                  Use Photo
                </button>
              </>
            )}
          </div>

          {/* Hidden canvas for image capture */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>
    </>
  )
}
