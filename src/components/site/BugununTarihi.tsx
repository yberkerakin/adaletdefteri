'use client'

import { useEffect, useState } from 'react'

export function BugununTarihi() {
  const [metin, setMetin] = useState('')
  useEffect(() => {
    setMetin(
      new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(
        new Date(),
      ),
    )
  }, [])
  return <>{metin || ' '}</>
}
