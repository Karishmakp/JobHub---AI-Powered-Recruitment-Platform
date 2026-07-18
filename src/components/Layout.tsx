import React from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Briefcase, LayoutGrid, Users, FileText, ClipboardList, LogOut, ChevronRight, PlusCircle } from 'lucide-react'
import { List } from "lucide-react";
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

interface NavItem {
  to: string
  label: string
  icon: React.ReactNode
}

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

 const adminNav: NavItem[] = [
  { 
    to: '/admin/dashboard',
    label: 'Dashboard',
    icon: <LayoutGrid size={18} />
  },

  { 
    to: '/admin/applications',
    label: 'Applications',
    icon: <Users size={18} />
  },

  { 
    to: '/admin/add-position',
    label: 'Add Position',
    icon: <PlusCircle size={18} />
  },

  {
 to:'/admin/positions',
 label:'Manage Positions',
 icon:<List size={18}/>
}
]

  const userNav: NavItem[] = [
    { to: '/positions', label: 'Open Positions', icon: <Briefcase size={18} /> },
    { to: '/applied', label: 'Applied Positions', icon: <FileText size={18} /> },
  ]

  const navItems = user.role === 'admin' ? adminNav : userNav

  async function handleLogout() {
    await logout()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen bg-[#f3f4f8]">
      {/* Sidebar */}
      <aside className="hidden md:flex md:w-64 flex-col justify-between bg-[#14141c] text-white shrink-0">
        <div>
          <div className="flex items-center gap-2 px-6 py-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
              <Briefcase size={16} />
            </div>
            <span className="text-lg font-bold">TalentHub</span>
          </div>
          <div className="px-6 pb-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-white/50">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {user.role.toUpperCase()}
            </span>
          </div>

          <nav className="mt-2 flex flex-col gap-1 px-3">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive ? 'bg-brand-600 text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      {item.icon}
                      {item.label}
                    </span>
                    {isActive && <ChevronRight size={16} />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="px-3 pb-6">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/70 hover:bg-white/5 hover:text-white"
          >
            <LogOut size={18} />
            Log Out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-20 flex items-center justify-between bg-[#14141c] px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600">
            <Briefcase size={14} />
          </div>
          <span className="font-bold">TalentHub</span>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-1.5 text-xs text-white/70">
          <LogOut size={14} /> Log Out
        </button>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-20 flex justify-around border-t border-black/5 bg-white py-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-medium ${
                isActive ? 'text-brand-600' : 'text-gray-400'
              }`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Main content */}
      <main className="flex-1 min-w-0 px-4 py-6 md:px-8 md:py-8 mt-14 md:mt-0 mb-14 md:mb-0">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export const clipboardIcon = <ClipboardList size={18} />
