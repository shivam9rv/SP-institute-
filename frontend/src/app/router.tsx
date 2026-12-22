import { createBrowserRouter } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout'
import { AuthLayout } from '../layouts/AuthLayout'
import { PublicLayout } from '../layouts/PublicLayout'
import { StudentLayout } from '../layouts/StudentLayout'
import { AdminHomePage } from '../pages/admin/AdminHomePage'
import { LoginPage } from '../pages/auth/LoginPage'
import { HomePage } from '../pages/public/HomePage'
import { NotFoundPage } from '../pages/public/NotFoundPage'
import { PlaceholderPage } from '../pages/public/PlaceholderPage'
import { StudentHomePage } from '../pages/student/StudentHomePage'

const later = (title: string) => (
  <PlaceholderPage
    title={title}
    body="This destination is part of the institute information architecture. Full content will be connected in the public-site phase."
  />
)

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'about', element: later('About') },
      { path: 'about/*', element: later('About') },
      { path: 'academics', element: later('Academics') },
      { path: 'academics/*', element: later('Academics') },
      { path: 'admissions', element: later('Admissions') },
      { path: 'admissions/*', element: later('Admissions') },
      { path: 'research', element: later('Research') },
      { path: 'research/*', element: later('Research') },
      { path: 'campus', element: later('Campus') },
      { path: 'campus/*', element: later('Campus') },
      { path: 'news', element: later('News') },
      { path: 'news/*', element: later('News') },
      { path: 'events', element: later('Events') },
      { path: 'events/*', element: later('Events') },
      { path: 'contact', element: later('Contact') },
      { path: 'search', element: later('Search') },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/student/login',
    element: <AuthLayout />,
    children: [{ index: true, element: <LoginPage portal="student" /> }],
  },
  {
    path: '/admin/login',
    element: <AuthLayout />,
    children: [{ index: true, element: <LoginPage portal="admin" /> }],
  },
  {
    path: '/student',
    element: <StudentLayout />,
    children: [
      { index: true, element: <StudentHomePage /> },
      { path: '*', element: <StudentHomePage /> },
    ],
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <AdminHomePage /> },
      { path: '*', element: <AdminHomePage /> },
    ],
  },
])
