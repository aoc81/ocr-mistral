import './ImageModal.css'

const ImageModal = ({ imageSrc, onClose }) => {
  if (!imageSrc) return null

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div className="modal active" onClick={handleBackdropClick}>
      <span className="modal-close" onClick={onClose}>
        &times;
      </span>
      <img className="modal-content" src={imageSrc} alt="Full size" />
    </div>
  )
}

export default ImageModal

