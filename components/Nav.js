'use client'
import Link from 'next/link'
import { sb } from '../lib/supabase'
import { useUser } from '../lib/useUser'
export default function Nav() {
  const { user, admin } = useUser(false)
  return (
    <nav>
      <b><Link href="/">히삐플릭스</Link></b>
      {admin && <Link href="/admin">업로드</Link>}
      {user && <button className="ghost" onClick={() => sb.auth.signOut()}>로그아웃</button>}
    </nav>
  )
}
