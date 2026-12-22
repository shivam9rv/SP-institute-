import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiGet, apiSend } from '../../api/client'
import { DemoBadge } from '../../components/DemoBadge'

export function StudentDashboardPage() {
  const dash = useQuery({ queryKey: ['student', 'dashboard'], queryFn: () => apiGet<Record<string, unknown>>('/api/v1/student/dashboard') })
  if (!dash.data) return <p>Loading dashboard…</p>
  const data = dash.data
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">Welcome, {String(data.full_name)}</h1>
      <DemoBadge show={Boolean(data.is_demo)} />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Stat label="Attendance" value={`${data.attendance_percent}%`} />
        <Stat label="Open assignments" value={String(data.upcoming_assignments)} />
        <Stat label="Fee due" value={`DEMO ${data.fee_due}`} />
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-[var(--color-grey)] p-4">
      <p className="text-xs uppercase tracking-[0.16em] text-[var(--color-blue)]">{label}</p>
      <p className="mt-2 text-2xl">{value}</p>
    </div>
  )
}

export function StudentProfilePage() {
  const client = useQueryClient()
  const profile = useQuery({ queryKey: ['student', 'profile'], queryFn: () => apiGet<Record<string, string | boolean | null>>('/api/v1/student/profile') })
  const mutation = useMutation({
    mutationFn: (payload: { phone: string; address: string }) => apiSend('/api/v1/student/profile', 'PATCH', payload),
    onSuccess: () => client.invalidateQueries({ queryKey: ['student', 'profile'] }),
  })
  if (!profile.data) return <p>Loading profile…</p>
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">Profile</h1>
      <DemoBadge show={Boolean(profile.data.is_demo)} />
      <dl className="mt-4 grid gap-2 text-sm">
        <div>Student ID: {String(profile.data.student_id)}</div>
        <div>Email: {String(profile.data.email)}</div>
        <div>Programme: {String(profile.data.programme)}</div>
      </dl>
      <form
        className="mt-6 space-y-3"
        onSubmit={(event) => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          mutation.mutate({ phone: String(form.get('phone') || ''), address: String(form.get('address') || '') })
        }}
      >
        <input name="phone" defaultValue={String(profile.data.phone || '')} placeholder="Phone" className="w-full border px-3 py-2" />
        <input name="address" defaultValue={String(profile.data.address || '')} placeholder="Address" className="w-full border px-3 py-2" />
        <button className="bg-[var(--color-navy)] px-4 py-2 text-white">Save profile</button>
        {mutation.isSuccess && <p>Profile updated.</p>}
      </form>
    </div>
  )
}

export function StudentAttendancePage() {
  const attendance = useQuery({
    queryKey: ['student', 'attendance'],
    queryFn: () => apiGet<{ summary: Array<Record<string, string | number>>; records: Array<Record<string, string>>; is_demo: boolean }>('/api/v1/student/attendance'),
  })
  if (!attendance.data) return <p>Loading attendance…</p>
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">Attendance</h1>
      <DemoBadge show={attendance.data.is_demo} />
      <ul className="mt-4 space-y-2">
        {attendance.data.summary.map((row) => (
          <li key={String(row.code)}>{String(row.course)}: {String(row.percent)}%</li>
        ))}
      </ul>
      <table className="mt-6 w-full text-left text-sm">
        <thead><tr><th>Date</th><th>Course</th><th>Status</th></tr></thead>
        <tbody>
          {attendance.data.records.map((row, index) => (
            <tr key={index} className="border-t"><td>{row.date}</td><td>{row.course}</td><td>{row.status}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function StudentAcademicsPage() {
  const academics = useQuery({ queryKey: ['student', 'academics'], queryFn: () => apiGet<{ programme: string; courses: Array<Record<string, string | boolean | null>> }>('/api/v1/student/academics') })
  if (!academics.data) return <p>Loading academics…</p>
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">Academics</h1>
      <p className="mt-2">{academics.data.programme}</p>
      <ul className="mt-4 space-y-2">
        {academics.data.courses.map((course) => (
          <li key={String(course.code)}>{String(course.code)} · {String(course.name)} <DemoBadge show={Boolean(course.is_demo)} /></li>
        ))}
      </ul>
    </div>
  )
}

export function StudentAssignmentsPage() {
  const assignments = useQuery({ queryKey: ['student', 'assignments'], queryFn: () => apiGet<Array<Record<string, string | null>>>('/api/v1/student/assignments') })
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">Assignments</h1>
      <ul className="mt-4 space-y-3">
        {(assignments.data ?? []).map((item) => (
          <li key={String(item.id)}>
            <Link to={`/student/assignments/${item.id}`}>{String(item.title)}</Link>
            <span className="ml-2 text-sm text-[var(--color-blue)]">{String(item.status)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function StudentAssignmentDetailPage() {
  const { id = '' } = useParams()
  const client = useQueryClient()
  const detail = useQuery({ queryKey: ['student', 'assignment', id], queryFn: () => apiGet<Record<string, unknown>>(`/api/v1/student/assignments/${id}`) })
  const mutation = useMutation({
    mutationFn: (body: string) => apiSend(`/api/v1/student/assignments/${id}/submissions`, 'POST', { body }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['student', 'assignment', id] }),
  })
  if (!detail.data) return <p>Loading assignment…</p>
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">{String(detail.data.title)}</h1>
      <p className="mt-3">{String(detail.data.instructions || '')}</p>
      <form
        className="mt-6 space-y-3"
        onSubmit={(event) => {
          event.preventDefault()
          mutation.mutate(String(new FormData(event.currentTarget).get('body') || ''))
        }}
      >
        <textarea name="body" required className="w-full border px-3 py-2" rows={5} placeholder="Write your submission" />
        <button className="bg-[var(--color-navy)] px-4 py-2 text-white">Submit</button>
        {mutation.isSuccess && <p>Submission saved.</p>}
      </form>
    </div>
  )
}

export function StudentExaminationsPage() {
  const exams = useQuery({ queryKey: ['student', 'exams'], queryFn: () => apiGet<Array<Record<string, string | boolean>>>('/api/v1/student/examinations') })
  const results = useQuery({ queryKey: ['student', 'results'], queryFn: () => apiGet<Array<Record<string, string>>>('/api/v1/student/results') })
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">Examinations</h1>
      <ul className="mt-4 space-y-2">
        {(exams.data ?? []).map((item) => (
          <li key={String(item.id)}>{String(item.exam)} · {String(item.course)} · {String(item.exam_date)} <DemoBadge show={Boolean(item.is_demo)} /></li>
        ))}
      </ul>
      <h2 className="mt-8 text-xl">Published results</h2>
      <ul className="mt-2">
        {(results.data ?? []).map((item) => (
          <li key={item.id}>SGPA {item.sgpa} · CGPA {item.cgpa}</li>
        ))}
      </ul>
    </div>
  )
}

export function StudentFeesPage() {
  const fees = useQuery({ queryKey: ['student', 'fees'], queryFn: () => apiGet<Array<Record<string, string | boolean>>>('/api/v1/student/fees') })
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">Fees</h1>
      <p className="mt-2 text-sm text-[var(--color-blue)]">Amounts shown are DEMO figures for development. Official fees will be published by the institute.</p>
      <ul className="mt-4 space-y-2">
        {(fees.data ?? []).map((item) => (
          <li key={String(item.id)}>{String(item.invoice_number)} · {String(item.total_amount)} · {String(item.status)} <DemoBadge show={Boolean(item.is_demo)} /></li>
        ))}
      </ul>
    </div>
  )
}

export function StudentLibraryPage() {
  const library = useQuery({ queryKey: ['student', 'library'], queryFn: () => apiGet<{ books: Array<Record<string, string | number | boolean>>; issues: Array<Record<string, string>> }>('/api/v1/student/library') })
  if (!library.data) return <p>Loading library…</p>
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">Library</h1>
      <h2 className="mt-4">Your loans</h2>
      <ul>{library.data.issues.map((issue) => <li key={issue.id}>{issue.title} · {issue.status}</li>)}</ul>
      <h2 className="mt-6">Catalogue</h2>
      <ul>{library.data.books.map((book) => <li key={String(book.id)}>{String(book.title)} <DemoBadge show={Boolean(book.is_demo)} /></li>)}</ul>
    </div>
  )
}

export function StudentNotificationsPage() {
  const client = useQueryClient()
  const notes = useQuery({ queryKey: ['student', 'notifications'], queryFn: () => apiGet<Array<{ id: string; title: string; body: string; read: boolean }>>('/api/v1/student/notifications') })
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">Notifications</h1>
      <ul className="mt-4 space-y-3">
        {(notes.data ?? []).map((item) => (
          <li key={item.id} className="border p-3">
            <p className="font-medium">{item.title}</p>
            <p className="text-sm">{item.body}</p>
            {!item.read && (
              <button
                className="mt-2 text-sm text-[var(--color-blue)]"
                onClick={async () => {
                  await apiSend(`/api/v1/student/notifications/${item.id}/read`, 'POST')
                  client.invalidateQueries({ queryKey: ['student', 'notifications'] })
                }}
              >
                Mark read
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function StudentSupportPage() {
  const client = useQueryClient()
  const tickets = useQuery({ queryKey: ['student', 'support'], queryFn: () => apiGet<Array<Record<string, string>>>('/api/v1/student/support') })
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    apiSend('/api/v1/student/support', 'POST', { subject: String(form.get('subject')), body: String(form.get('body')) }).then(() => {
      client.invalidateQueries({ queryKey: ['student', 'support'] })
      event.currentTarget.reset()
    })
  }
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">Support</h1>
      <form className="mt-4 space-y-3" onSubmit={onSubmit}>
        <input name="subject" required placeholder="Subject" className="w-full border px-3 py-2" />
        <textarea name="body" required placeholder="How can we help?" className="w-full border px-3 py-2" />
        <button className="bg-[var(--color-navy)] px-4 py-2 text-white">Create ticket</button>
      </form>
      <ul className="mt-6 space-y-2">
        {(tickets.data ?? []).map((ticket) => (
          <li key={ticket.id}>{ticket.subject} · {ticket.status}</li>
        ))}
      </ul>
    </div>
  )
}

export function StudentDocumentsPage() {
  const client = useQueryClient()
  const docs = useQuery({ queryKey: ['student', 'documents'], queryFn: () => apiGet<Array<Record<string, string | null>>>('/api/v1/student/documents') })
  const [message, setMessage] = useState('')
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    apiSend('/api/v1/student/documents', 'POST', {
      document_type: String(form.get('document_type')),
      purpose: String(form.get('purpose') || ''),
    }).then(() => {
      setMessage('Document request submitted.')
      client.invalidateQueries({ queryKey: ['student', 'documents'] })
    })
  }
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">Document requests</h1>
      <form className="mt-4 space-y-3" onSubmit={onSubmit}>
        <select name="document_type" className="w-full border px-3 py-2">
          <option value="bonafide">Bonafide certificate</option>
          <option value="transcript">Transcript</option>
          <option value="id_card">ID card</option>
          <option value="other">Other</option>
        </select>
        <input name="purpose" placeholder="Purpose" className="w-full border px-3 py-2" />
        <button className="bg-[var(--color-navy)] px-4 py-2 text-white">Request document</button>
        {message && <p>{message}</p>}
      </form>
      <ul className="mt-6 space-y-2">
        {(docs.data ?? []).map((item) => (
          <li key={String(item.id)}>{String(item.document_type)} · {String(item.status)}</li>
        ))}
      </ul>
    </div>
  )
}
