import { useEffect, useRef, useState } from 'react'

const CROP_SIZE = 280
const OUTPUT_SIZE = 600

export default function PhotoCropper({ src, onCancel, onSave }) {
  const imgRef = useRef(null)
  const [natural, setNatural] = useState({ w: 0, h: 0 })
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const dragRef = useRef(null)

  useEffect(() => {
    if (!src) return
    const img = new Image()
    img.onload = () => {
      setNatural({ w: img.naturalWidth, h: img.naturalHeight })
      // Fit the image to cover the crop area by default
      const minDim = Math.min(img.naturalWidth, img.naturalHeight)
      const baseScale = CROP_SIZE / minDim
      // store base scale via zoom=1 meaning "cover"
      setZoom(1)
      // center
      const displayW = img.naturalWidth * baseScale
      const displayH = img.naturalHeight * baseScale
      setOffset({ x: (CROP_SIZE - displayW) / 2, y: (CROP_SIZE - displayH) / 2 })
      imgRef.current = img
    }
    img.src = src
  }, [src])

  const getBaseScale = () => {
    if (!natural.w || !natural.h) return 1
    return CROP_SIZE / Math.min(natural.w, natural.h)
  }

  const clampOffset = (next, z = zoom) => {
    const base = getBaseScale()
    const scale = base * z
    const displayW = natural.w * scale
    const displayH = natural.h * scale
    const minX = Math.min(0, CROP_SIZE - displayW)
    const minY = Math.min(0, CROP_SIZE - displayH)
    return {
      x: Math.min(0, Math.max(minX, next.x)),
      y: Math.min(0, Math.max(minY, next.y)),
    }
  }

  const handlePointerDown = (e) => {
    e.preventDefault()
    const point = { x: e.clientX, y: e.clientY }
    dragRef.current = { start: point, origin: { ...offset } }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const handlePointerMove = (e) => {
    if (!dragRef.current) return
    const dx = e.clientX - dragRef.current.start.x
    const dy = e.clientY - dragRef.current.start.y
    setOffset(clampOffset({ x: dragRef.current.origin.x + dx, y: dragRef.current.origin.y + dy }))
  }

  const handlePointerUp = (e) => {
    dragRef.current = null
    e.currentTarget.releasePointerCapture?.(e.pointerId)
  }

  const handleZoom = (nextZoom) => {
    const z = Math.max(1, Math.min(3, nextZoom))
    // Zoom around center
    const base = getBaseScale()
    const oldScale = base * zoom
    const newScale = base * z
    const center = CROP_SIZE / 2
    const imgX = (center - offset.x) / oldScale
    const imgY = (center - offset.y) / oldScale
    const nextOffset = {
      x: center - imgX * newScale,
      y: center - imgY * newScale,
    }
    setZoom(z)
    setOffset(clampOffset(nextOffset, z))
  }

  const handleSave = () => {
    if (!imgRef.current || !natural.w) return
    const canvas = document.createElement('canvas')
    canvas.width = OUTPUT_SIZE
    canvas.height = OUTPUT_SIZE
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE)

    const base = getBaseScale()
    const scale = base * zoom
    const ratio = OUTPUT_SIZE / CROP_SIZE
    const drawW = natural.w * scale * ratio
    const drawH = natural.h * scale * ratio
    const drawX = offset.x * ratio
    const drawY = offset.y * ratio
    ctx.drawImage(imgRef.current, drawX, drawY, drawW, drawH)

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88)
    onSave(dataUrl)
  }

  const base = getBaseScale()
  const scale = base * zoom
  const displayW = natural.w * scale
  const displayH = natural.h * scale

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="text-lg font-semibold text-ink">Adjust your photo</h3>
            <p className="text-sm text-muted mt-1">Drag to position. Use zoom to fit your face nicely.</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-2 py-1 text-muted hover:bg-gray-100"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="flex justify-center">
          <div
            className="relative overflow-hidden rounded-xl bg-gray-100 border border-gray-200 touch-none select-none"
            style={{ width: CROP_SIZE, height: CROP_SIZE, cursor: 'grab' }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
          >
            {src && natural.w > 0 && (
              <img
                src={src}
                alt="Crop preview"
                draggable={false}
                style={{
                  position: 'absolute',
                  left: offset.x,
                  top: offset.y,
                  width: displayW,
                  height: displayH,
                  maxWidth: 'none',
                  userSelect: 'none',
                  pointerEvents: 'none',
                }}
              />
            )}
            {/* grid overlay */}
            <div className="pointer-events-none absolute inset-0 border-2 border-white/70 rounded-xl" />
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="border border-white/25" />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5">
          <label className="flex items-center gap-3 text-sm text-ink">
            <span className="w-12 text-muted">Zoom</span>
            <input
              type="range"
              min="1"
              max="3"
              step="0.01"
              value={zoom}
              onChange={(e) => handleZoom(parseFloat(e.target.value))}
              className="w-full accent-primary-700"
            />
          </label>
        </div>

        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-xl bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800"
          >
            Save photo
          </button>
        </div>
      </div>
    </div>
  )
}
