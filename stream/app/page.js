'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { sb, pub } from '../lib/supabase'
import { useUser } from '../lib/useUser'
export default function Home() {
  const { user } = useUser(), [list, setList] = useState([])
  useEffect(() => {
    if (user) sb.from('titles').select('*').order('created_at', { ascending: false }).then(({ data }) => setList(data || []))
  }, [user])
  if (!user) return null
  return (
    <main>
      <h2>전체 작품</h2>
      {list.length === 0 && <p className="mu">아직 올라온 작품이 없어요. 관리자 계정으로 업로드해 보세요.</p>}
      <div className="grid">
        {list.map((t) => (
          <Link key={t.id} href={`/title?id=${t.id}`} className="card">
            {t.thumb_path ? <img src={pub(t.thumb_path)} alt="" /> : <div className="ph" />}
            <p>{t.name}<br /><span className="mu">{t.kind === 'series' ? '시리즈' : '단편'}</span></p>
          </Link>
        ))}
      </div>
    </main>
  )
}
