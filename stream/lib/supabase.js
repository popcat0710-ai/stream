import { createClient } from '@supabase/supabase-js'
export const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
export const pub = (p) => (p ? sb.storage.from('media').getPublicUrl(p).data.publicUrl : null)
