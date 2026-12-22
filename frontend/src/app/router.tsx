import { createBrowserRouter, useParams } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout'
import { AuthLayout } from '../layouts/AuthLayout'
import { PublicLayout } from '../layouts/PublicLayout'
import { StudentLayout } from '../layouts/StudentLayout'
import { AdminHomePage } from '../pages/admin/AdminHomePage'
import { LoginPage } from '../pages/auth/LoginPage'
import { HomePage } from '../pages/public/HomePage'
import { NotFoundPage } from '../pages/public/NotFoundPage'
import {
  CmsPage,
  ContactPage,
  CourseDetailPage,
  CoursesPage,
  EventDetailPage,
  EventsPage,
  NewsDetailPage,
  NewsPage,
  ProgrammeDetailPage,
  ProgrammesPage,
  SearchPage,
} from '../pages/public/SitePages'
import {
  StudentAcademicsPage,
  StudentAssignmentDetailPage,
  StudentAssignmentsPage,
  StudentAttendancePage,
  StudentDashboardPage,
  StudentDocumentsPage,
  StudentExaminationsPage,
  StudentFeesPage,
  StudentLibraryPage,
  StudentNotificationsPage,
  StudentProfilePage,
  StudentSupportPage,
} from '../pages/student/StudentPages'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'about', element: <CmsPage slug="about" fallbackTitle="About" /> },
      { path: 'about/:page', element: <AboutChild /> },
      { path: 'academics', element: <CmsPage slug="academics" fallbackTitle="Academics" /> },
      { path: 'academics/programmes', element: <ProgrammesPage /> },
      { path: 'academics/programmes/:slug', element: <ProgrammeDetailPage /> },
      { path: 'academics/courses', element: <CoursesPage /> },
      { path: 'academics/courses/:slug', element: <CourseDetailPage /> },
      { path: 'academics/:page', element: <CmsPage slug="academics" fallbackTitle="Academics" /> },
      { path: 'admissions', element: <CmsPage slug="admissions" fallbackTitle="Admissions" /> },
      { path: 'admissions/apply', element: <CmsPage slug="admissions/apply" fallbackTitle="Apply" /> },
      { path: 'admissions/:page', element: <AboutChild prefix="admissions" /> },
      { path: 'research', element: <CmsPage slug="research" fallbackTitle="Research" /> },
      { path: 'research/*', element: <CmsPage slug="research" fallbackTitle="Research" /> },
      { path: 'campus', element: <CmsPage slug="campus" fallbackTitle="Campus" /> },
      { path: 'campus/*', element: <CmsPage slug="campus" fallbackTitle="Campus" /> },
      { path: 'news', element: <NewsPage /> },
      { path: 'news/:slug', element: <NewsDetailPage /> },
      { path: 'events', element: <EventsPage /> },
      { path: 'events/:slug', element: <EventDetailPage /> },
      { path: 'achievements', element: <CmsPage slug="achievements" fallbackTitle="Achievements" /> },
      { path: 'placements', element: <CmsPage slug="placements" fallbackTitle="Placements" /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'search', element: <SearchPage /> },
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
      { index: true, element: <StudentDashboardPage /> },
      { path: 'profile', element: <StudentProfilePage /> },
      { path: 'attendance', element: <StudentAttendancePage /> },
      { path: 'academics', element: <StudentAcademicsPage /> },
      { path: 'assignments', element: <StudentAssignmentsPage /> },
      { path: 'assignments/:id', element: <StudentAssignmentDetailPage /> },
      { path: 'examinations', element: <StudentExaminationsPage /> },
      { path: 'fees', element: <StudentFeesPage /> },
      { path: 'library', element: <StudentLibraryPage /> },
      { path: 'notifications', element: <StudentNotificationsPage /> },
      { path: 'support', element: <StudentSupportPage /> },
      { path: 'documents', element: <StudentDocumentsPage /> },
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

function AboutChild({ prefix = 'about' }: { prefix?: string }) {
  const params = useParams()
  const slug = `${prefix}/${params.page ?? ''}`.replace(/\/$/, '')
  return <CmsPage slug={slug} fallbackTitle="Page" />
}
