'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { sb } from '../../../lib/supabase'
import { useUser } from '../../../lib/useUser'
export default function Title() {
  const { id } = useParams(), { user } = useUser(), [t, setT] = useState(null), [vs, setVs] = useState([])
  useEffect(() => {
    if (!user) return
    sb.from('titles').select('*').eq('id', id).single().then(({ data }) => setT(data))
    sb.from('videos').select('*').eq('title_id', id).order('ep_no').then(({ data }) => setVs(data || []))
  }, [user, id])
  if (!t) return null
  return (
    <main>
      <h2>{t.name}</h2>
      <p className="mu">{t.description}</p>
      {vs.map((v) => (
        <Link key={v.id} href={`/watch/${v.id}`} className="ep">
          {t.kind === 'series' ? `${v.ep_no}화 · ${v.name}` : `▶ ${v.name}`}
        </Link>
      ))}
    </main>
  )
}
