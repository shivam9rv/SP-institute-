import { Outlet } from 'react-router-dom'
import { Logo } from '../components/Logo'

export function AuthLayout() {
  return (
    <div className="grid min-h-screen place-items-center bg-[var(--color-grey)] px-4">
      <div className="w-full max-w-md bg-white p-8">
        <Logo />
        <div className="mt-8">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
