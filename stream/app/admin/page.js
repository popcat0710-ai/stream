'use client'
import { useEffect, useState } from 'react'
import { sb } from '../../lib/supabase'
import { useUser } from '../../lib/useUser'
export default function Admin() {
  const { admin } = useUser(), [titles, setTitles] = useState([]), [msg, setMsg] = useState('')
  const load = () => sb.from('titles').select('id,name,kind').order('created_at', { ascending: false }).then(({ data }) => setTitles(data || []))
  useEffect(() => { if (admin) load() }, [admin])
  if (admin === null || admin === undefined) return null
  if (!admin) return <main><p>관리자만 접근할 수 있어요.</p></main>
  const up = async (file, dir) => {
    if (!file || !file.size) return null
    const p = `${dir}/${crypto.randomUUID()}-${file.name.replace(/[^\w.]/g, '_')}`
    const { error } = await sb.storage.from('media').upload(p, file)
    if (error) throw error
    return p
  }
  async function submit(e) {
    e.preventDefault(); const form = e.target, f = new FormData(form); setMsg('업로드 중… 창을 닫지 마세요')
    try {
      let tid = f.get('title_id')
      if (!tid) {
        const thumb = await up(f.get('thumb'), 'thumbs')
        const { data, error } = await sb.from('titles').insert({ kind: f.get('kind'), name: f.get('tname'), description: f.get('desc'), thumb_path: thumb }).select().single()
        if (error) throw error
        tid = data.id
      }
      const video = await up(f.get('video'), 'videos')
      if (!video) throw new Error('영상 파일을 선택하세요')
      const { error } = await sb.from('videos').insert({ title_id: tid, ep_no: Number(f.get('ep')) || 1, name: f.get('vname'), video_path: video })
      if (error) throw error
      setMsg('업로드 완료'); form.reset(); load()
    } catch (err) { setMsg('실패: ' + err.message) }
  }
  return (
    <main className="box">
      <h2>영상 업로드</h2>
      <form onSubmit={submit}>
        <label>올릴 곳
          <select name="title_id"><option value="">새 작품 만들기</option>
            {titles.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.kind === 'series' ? '시리즈' : '단편'})에 추가</option>)}
          </select></label>
        <label>종류 (새 작품일 때)<select name="kind"><option value="series">시리즈</option><option value="short">단편</option></select></label>
        <label>작품 제목 (새 작품일 때)<input name="tname" /></label>
        <label>작품 설명 (새 작품일 때)<textarea name="desc" rows={3} /></label>
        <label>썸네일 이미지 (새 작품일 때)<input type="file" name="thumb" accept="image/*" /></label>
        <label>회차 번호 (단편은 1)<input type="number" name="ep" defaultValue={1} min={1} /></label>
        <label>영상 제목<input name="vname" required /></label>
        <label>영상 파일<input type="file" name="video" accept="video/*" required /></label>
        <button type="submit">업로드</button>
      </form>
      {msg && <p className="mu">{msg}</p>}
    </main>
  )
}
