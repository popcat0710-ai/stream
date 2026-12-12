'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { sb } from './supabase'
export function useUser(need = true) {
  const [user, setUser] = useState(undefined), [admin, setAdmin] = useState(null), r = useRouter()
  useEffect(() => {
    const load = async (u) => {
      setUser(u)
      if (!u) { setAdmin(false); if (need) r.replace('/login'); return }
      setAdmin(null)
      const { data } = await sb.from('profiles').select('role').eq('id', u.id).single()
      setAdmin(data?.role === 'admin')
    }
    sb.auth.getSession().then(({ data }) => load(data.session?.user ?? null))
    const { data: l } = sb.auth.onAuthStateChange((_e, s) => load(s?.user ?? null))
    return () => l.subscription.unsubscribe()
  }, [])
  return { user, admin }
}
