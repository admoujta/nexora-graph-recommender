import { useState } from 'react'
import { Box } from 'lucide-react'
import { t } from '@/lib/i18n'

// These two rows in the original smartphone contact sheet have uneven crop boundaries.
// Reframe the same source files without changing the SKU associations.
const framing = new Map<string, string>()
for (let column = 0; column < 9; column++) {
  framing.set(`/store/catalog/p0${272 + column * 15}.webp`, 'detail')
  framing.set(`/store/catalog/p0${407 + column * 15}.webp`, 'lower')
}

export function ProductImage({ image, alt, className, eager = false }: {
  image?: string | null; alt: string; className?: string; eager?: boolean
}) {
  const [failed, setFailed] = useState<string>()
  return <span data-frame={image && framing.get(image)} className={`product-photo${className ? ` ${className}` : ''}`}>
    {image && image !== failed
      ? <img src={image} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(image)} />
      : <span className="photo-fallback" role="img" aria-label={t('Product image unavailable')}><Box size={31} strokeWidth={1.3} /></span>}
  </span>
}

export function BrandLogo({ name, logo }: { name: string; logo?: string | null }) {
  const [unavailable, setUnavailable] = useState(false)
  return <span className="brand-symbol" aria-hidden="true">
    {logo && !unavailable ? <img src={logo} alt="" loading="lazy" onError={() => setUnavailable(true)} /> : <span>{name}</span>}
  </span>
}
