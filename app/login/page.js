'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { sb } from '../../lib/supabase'
export default function Login() {
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [up, setUp] = useState(false), [msg, setMsg] = useState(''), r = useRouter()
  async function go(e) {
    e.preventDefault(); setMsg('')
    const { data, error } = up ? await sb.auth.signUp({ email, password: pw }) : await sb.auth.signInWithPassword({ email, password: pw })
    if (error) return setMsg(error.message)
    if (data.session) r.push('/')
    else setMsg('가입 완료! 메일로 온 인증 링크를 누른 뒤 로그인하세요.')
  }
  return (
    <main className="box">
      <h2>{up ? '회원가입' : '로그인'}</h2>
      <form onSubmit={go}>
        <label>이메일<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>비밀번호 (6자 이상)<input type="password" required minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} /></label>
        <button type="submit">{up ? '가입하기' : '로그인'}</button>
      </form>
      {msg && <p className="mu">{msg}</p>}
      <p><button className="ghost" onClick={() => setUp(!up)}>{up ? '이미 계정이 있어요' : '계정이 없어요'}</button></p>
    </main>
  )
}
