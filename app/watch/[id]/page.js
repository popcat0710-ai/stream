'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { sb, pub } from '../../../lib/supabase'
import { useUser } from '../../../lib/useUser'
export default function Watch() {
  const { id } = useParams(), { user } = useUser(), [v, setV] = useState(null), [rx, setRx] = useState([])
  const load = () => sb.from('reactions').select('user_id,value').eq('video_id', id).then(({ data }) => setRx(data || []))
  useEffect(() => {
    if (!user) return
    sb.from('videos').select('*').eq('id', id).single().then(({ data }) => setV(data))
    load()
  }, [user, id])
  const mine = rx.find((x) => x.user_id === user?.id)?.value
  async function vote(val) {
    if (mine === val) await sb.from('reactions').delete().match({ user_id: user.id, video_id: id })
    else await sb.from('reactions').upsert({ user_id: user.id, video_id: id, value: val })
    load()
  }
  if (!v) return null
  const n = (k) => rx.filter((x) => x.value === k).length
  return (
    <main>
      <video src={pub(v.video_path)} controls autoPlay />
      <h2>{v.name}</h2>
      <div className="row">
        <button className={mine === 1 ? '' : 'ghost'} onClick={() => vote(1)}>👍 {n(1)}</button>
        <button className={mine === -1 ? '' : 'ghost'} onClick={() => vote(-1)}>👎 {n(-1)}</button>
        <Link href={`/title/${v.title_id}`} className="mu">← 작품으로</Link>
      </div>
    </main>
  )
}
