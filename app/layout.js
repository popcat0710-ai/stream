import './globals.css'
import Nav from '../components/Nav'
export const metadata = { title: '히삐플릭스' }
export default function RootLayout({ children }) {
  return <html lang="ko"><body><Nav />{children}</body></html>
}
