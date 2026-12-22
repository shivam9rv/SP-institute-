export function LoginPage({ portal }: { portal: 'student' | 'admin' }) {
  const title = portal === 'student' ? 'Student login' : 'Staff login'
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl">{title}</h1>
      <p className="mt-3 text-sm text-[var(--color-blue)]">
        Authentication is scheduled for the auth phase. This screen is the Slice 1 shell.
      </p>
      <form className="mt-6 space-y-4" onSubmit={(event) => event.preventDefault()}>
        <label className="block text-sm">
          {portal === 'student' ? 'Student ID or email' : 'Staff email'}
          <input className="mt-1 w-full border border-[var(--color-grey)] px-3 py-2" name="identifier" />
        </label>
        <label className="block text-sm">
          Password
          <input className="mt-1 w-full border border-[var(--color-grey)] px-3 py-2" type="password" name="password" />
        </label>
        <button type="submit" className="border border-[var(--color-navy)] px-4 py-2 text-sm">
          Continue
        </button>
      </form>
    </div>
  )
}
