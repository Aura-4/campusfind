// ─────────────────────────────────────────────────────────────
// Student Routes — all require role: student
// Visual components are PENDING Figma design delivery
// ─────────────────────────────────────────────────────────────

import { Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'

// Student pages
import { DashboardPage } from '@/pages/student/DashboardPage'
import { ItemsPage } from '@/pages/student/ItemsPage'
import { LostItemsPage } from '@/pages/student/LostItemsPage'
import { ItemDetailPage } from '@/pages/student/ItemDetailPage'
import { FindItemPage } from '@/pages/student/FindItemPage'
import { ReportLostPage } from '@/pages/student/ReportLostPage'
import { ReportFoundPage } from '@/pages/student/ReportFoundPage'
import { ClaimsPage } from '@/pages/student/ClaimsPage'
import { ProfilePage } from '@/pages/student/ProfilePage'
import { PersonalInformationPage } from '@/pages/student/PersonalInformationPage'
import { HistoryPage } from '@/pages/student/HistoryPage'
import { HelpSupportPage } from '@/pages/student/HelpSupportPage'
import { PrivacySecurityPage } from '@/pages/student/PrivacySecurityPage'
import { NotificationsPage } from '@/pages/student/NotificationsPage'

export function StudentRoutes() {
  return (
    <Routes>
      <Route element={<ProtectedRoute allowedRoles={['student']} />}>
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="report/lost" element={<ReportLostPage />} />
        <Route path="report/found" element={<ReportFoundPage />} />
        <Route path="items/found" element={<ItemsPage />} />
        <Route path="items/:id" element={<ItemDetailPage />} />
        <Route path="items" element={<LostItemsPage />} />
        <Route path="find" element={<FindItemPage />} />
        <Route path="claims" element={<ClaimsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="personal" element={<PersonalInformationPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="help" element={<HelpSupportPage />} />
        <Route path="privacy" element={<PrivacySecurityPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>
    </Routes>
  )
}
