// Cloudinary resizes on request when a transform follows /upload/; other URLs are left alone
export const resized = (url: string, width: number) =>
  url.replace(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)/, `$1w_${width},c_limit,f_auto,q_auto/`)

// Shows a room photo at the width it is displayed (2x for sharp screens). Rooms without an uploaded photo show nothing.
export const RoomImage = ({ src, width, alt }: { src?: string; width: number; alt: string }) =>
  src && /^https?:\/\//.test(src)
    ? <img src={resized(src, width)} srcSet={`${resized(src, width * 2)} 2x`} alt={alt} loading="lazy"
        style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover' }} />
    : null
