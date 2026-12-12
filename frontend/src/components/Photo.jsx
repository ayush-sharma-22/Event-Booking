export default function Photo({ src, className = '' }) {
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={(e) => { e.currentTarget.style.display = 'none' }}
      className={`object-cover ${className}`}
    />
  )
}