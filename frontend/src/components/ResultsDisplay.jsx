import { marked } from 'marked'
import { useEffect, useRef } from 'react'
import './ResultsDisplay.css'

const ResultsDisplay = ({ results, onImageClick }) => {
  if (!results || !results.pages) return null

  const pages = results.pages
  const totalImages = pages.reduce((sum, page) => sum + (page.images?.length || 0), 0)

  return (
    <div className="result-container">
      <div className="card">
        <div className="result-header">
          <strong>✓ OCR Complete</strong>
          <span className="page-count">
            {pages.length} page(s) processed | {totalImages} image(s) extracted
          </span>
        </div>
        <div className="result-content">
          {pages.map((page, index) => (
            <PageResult
              key={index}
              page={page}
              onImageClick={onImageClick}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

const PageResult = ({ page, onImageClick }) => {
  const contentRef = useRef(null)

  let dimensions = ''
  if (page.dimensions) {
    const d = page.dimensions
    dimensions = `${d.width || 'N/A'} × ${d.height || 'N/A'}`
  }

  let imageCount = ''
  if (page.images && page.images.length > 0) {
    imageCount = `${page.images.length} image(s) detected`
  }

  // Create image map for markdown image resolution
  const imageMap = {}
  if (page.images) {
    page.images.forEach(img => {
      if (img.id && img.image_base64) {
        const imageSrc = img.image_base64.startsWith('data:') 
          ? img.image_base64 
          : `data:image/jpeg;base64,${img.image_base64}`
        imageMap[img.id] = imageSrc
      }
    })
  }

  // Configure marked with custom image renderer
  const renderer = new marked.Renderer()
  renderer.image = function(href, title, text) {
    // Check if this is a reference to an extracted image
    if (href && imageMap[href]) {
      const imageSrc = imageMap[href]
      // Escape the image source for use in onclick attribute
      const escapedSrc = imageSrc.replace(/'/g, "\\'")
      return `<img src="${imageSrc}" alt="${text || ''}" title="${title || ''}" class="markdown-image" data-src="${escapedSrc}" style="max-width: 100%; height: auto; border-radius: 8px; margin: 1rem 0; cursor: pointer;" />`
    }
    // For other images, return a placeholder
    return `<span style="color: #94a3b8; font-style: italic;">[Image: ${text || href}]</span>`
  }

  const htmlContent = page.markdown ? marked.parse(page.markdown) : '<em>No text extracted</em>'

  // Set up click handlers for markdown images after render
  useEffect(() => {
    if (!contentRef.current) return

    const markdownImages = contentRef.current.querySelectorAll('.markdown-image')
    const handleImageClick = (e) => {
      const src = e.currentTarget.getAttribute('data-src')
      onImageClick(src)
    }

    markdownImages.forEach(img => {
      img.addEventListener('click', handleImageClick)
    })

    return () => {
      markdownImages.forEach(img => {
        img.removeEventListener('click', handleImageClick)
      })
    }
  }, [htmlContent, onImageClick])

  return (
    <div className="page-result">
      <div className="page-header">
        <div className="page-title">Page {page.index}</div>
        <div className="page-meta">
          {dimensions} {imageCount}
        </div>
      </div>
      <div 
        ref={contentRef}
        className="page-text" 
        dangerouslySetInnerHTML={{ __html: htmlContent }}
      />
      {page.images && page.images.length > 0 && (
        <ImagesSection images={page.images} onImageClick={onImageClick} />
      )}
    </div>
  )
}

const ImagesSection = ({ images, onImageClick }) => {
  const imageItems = images.map((img, index) => {
    const width = img.bottom_right_x - img.top_left_x
    const height = img.bottom_right_y - img.top_left_y
    const imageSrc = img.image_base64
      ? (img.image_base64.startsWith('data:') 
          ? img.image_base64 
          : `data:image/jpeg;base64,${img.image_base64}`)
      : null

    if (!imageSrc) return null

    return (
      <div key={index} className="image-item">
        <img
          src={imageSrc}
          alt={img.id || `Image ${index + 1}`}
          onClick={() => onImageClick(imageSrc)}
        />
        <div className="image-label">{img.id}</div>
        <div className="image-coords">{width}×{height}px</div>
      </div>
    )
  }).filter(Boolean)

  if (imageItems.length === 0) return null

  return (
    <div className="images-section">
      <div className="images-header">📸 Extracted Images</div>
      <div className="images-grid">
        {imageItems}
      </div>
    </div>
  )
}

export default ResultsDisplay

