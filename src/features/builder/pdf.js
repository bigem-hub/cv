import { WATERMARK_TEXT } from '../../shared/config'

/**
 * Render a CV DOM node to an A4 PDF and trigger download.
 *
 * This signature is used by Phase 3 (download flow) — keep it stable.
 *
 * @param {React.RefObject<HTMLElement>|HTMLElement} elementRef - Ref or element containing the A4-sized CV
 * @param {{ watermark?: boolean, filename?: string }} options
 * @returns {Promise<void>}
 */
export async function renderCvToPdf(elementRef, options = {}) {
  const { watermark = false, filename = 'cvnepal-cv.pdf' } = options
  const el = elementRef?.current ?? elementRef
  if (!el) throw new Error('CV preview element not found')

  // Lazy-load heavy libs so the builder page stays light.
  let html2canvas
  let jsPDF
  try {
    const h2cName = 'html2canvas'
    const jspdfName = 'jspdf'
    const [h2cMod, jspdfMod] = await Promise.all([
      import(/* @vite-ignore */ h2cName),
      import(/* @vite-ignore */ jspdfName),
    ])
    html2canvas = h2cMod.default
    jsPDF = jspdfMod.jsPDF
  } catch (err) {
    // Fallback: open a print window if PDF libs are unavailable.
    console.error('CVNepal: PDF libraries not available, falling back to print.', err)
    const printWindow = window.open('', '_blank', 'width=900,height=1200')
    if (!printWindow) throw new Error('Could not open print window. Please allow popups.')
    printWindow.document.write(`<!doctype html><html><head><title>${filename}</title>
      <style>html,body{margin:0;padding:0;background:#fff} .page{width:794px;margin:0 auto}</style>
      </head><body><div class="page">${el.outerHTML}</div></body></html>`)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
    }, 400)
    return
  }

  // Render at higher scale for crisp text, then downscale into the PDF.
  const canvas = await html2canvas(el, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    backgroundColor: '#ffffff',
    logging: false,
    // Capture the full element even if it's scrolled/clipped in the UI.
    windowWidth: el.scrollWidth,
    windowHeight: el.scrollHeight,
  })

  const imgData = canvas.toDataURL('image/jpeg', 0.92)
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  })

  const pageWidth = pdf.internal.pageSize.getWidth() // 210
  const pageHeight = pdf.internal.pageSize.getHeight() // 297
  const margin = 0

  const imgWidth = pageWidth - margin * 2
  const imgHeight = (canvas.height * imgWidth) / canvas.width

  // Fit to a single A4 page. Templates are designed to A4 proportions; this
  // guards against minor rounding differences.
  let renderWidth = imgWidth
  let renderHeight = imgHeight
  if (imgHeight > pageHeight - margin * 2) {
    const scale = (pageHeight - margin * 2) / imgHeight
    renderWidth = imgWidth * scale
    renderHeight = imgHeight * scale
  }

  const x = (pageWidth - renderWidth) / 2
  const y = margin

  pdf.addImage(imgData, 'JPEG', x, y, renderWidth, renderHeight, undefined, 'FAST')

  // Add a PDF-level watermark when requested. Templates may also render their
  // own visual watermark (marked with data-pdf-watermark) for preview fidelity;
  // avoid double-stamping when the captured DOM already contains one.
  const domHasWatermark = !!el.querySelector?.('[data-pdf-watermark]')
  if (watermark && !domHasWatermark) {
    const footerY = pageHeight - 6
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(9)
    pdf.setTextColor(160, 160, 160)
    pdf.text(WATERMARK_TEXT, pageWidth / 2, footerY, { align: 'center' })
  }

  pdf.save(filename)
}
