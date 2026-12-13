import config from '@payload-config'
import { draftMode, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

/** Paneldeki “Önizleme” düğmesi buraya gelir: yalnızca giriş yapmış kullanıcılar için taslakları açar */
export async function GET(req: Request) {
  const url = new URL(req.url)
  const yol = url.searchParams.get('yol') || '/'
  const guvenliYol = yol.startsWith('/') && !yol.startsWith('//') ? yol : '/'

  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) {
    return new Response('Önizleme için panele giriş yapmış olmalısınız.', { status: 403 })
  }
  ;(await draftMode()).enable()
  redirect(guvenliYol)
}
