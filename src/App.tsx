import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import RoleRedirect from './pages/RoleRedirect'
import AdminDashboard from './pages/admin/Dashboard'
import AdminApplications from './pages/admin/Applications'
import OpenPositions from './pages/user/OpenPositions'
import ApplicationForm from './pages/user/ApplicationForm'
import AppliedPositions from './pages/user/AppliedPositions'
import AddPosition from './pages/admin/AddPosition'
import ManagePositions from './pages/admin/ManagePositions'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ style: { fontSize: '14px' } }} />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/redirect" element={<RoleRedirect />} />

          <Route
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/applications" element={<AdminApplications />} />
            <Route path="/admin/add-position" element={<AddPosition />} />
            <Route path="/admin/positions" element={<ManagePositions />}/>
          </Route>

          <Route
            element={
              <ProtectedRoute allowedRoles={['user']}>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/positions" element={<OpenPositions />} />
            <Route path="/apply/:positionId" element={<ApplicationForm />} />
            <Route path="/applied" element={<AppliedPositions />} />
          </Route>

          

          <Route path="/" element={<Navigate to="/redirect" replace />} />
          <Route path="*" element={<Navigate to="/redirect" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
