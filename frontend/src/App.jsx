import { useState } from 'react'
import Header from './components/Header'
import UploadArea from './components/UploadArea'
import LoadingSpinner from './components/LoadingSpinner'
import ResultsDisplay from './components/ResultsDisplay'
import ErrorAlert from './components/ErrorAlert'
import ImageModal from './components/ImageModal'
import { processDocument } from './services/api'

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedImage, setSelectedImage] = useState(null)

  const handleFileSelect = (file) => {
    setSelectedFile(file)
    setError(null)
    setResults(null)
  }

  const handleProcess = async () => {
    if (!selectedFile) {
      setError('Please select a file')
      return
    }

    setError(null)
    setLoading(true)
    setResults(null)

    try {
      const data = await processDocument(selectedFile)
      setResults(data)
    } catch (err) {
      setError(err.message || 'Processing failed')
    } finally {
      setLoading(false)
    }
  }

  const handleImageClick = (imageSrc) => {
    setSelectedImage(imageSrc)
  }

  const handleCloseModal = () => {
    setSelectedImage(null)
  }

  return (
    <div className="app">
      <Header />
      <div className="container">
        <ErrorAlert error={error} />
        
        <div className="card">
          <UploadArea 
            onFileSelect={handleFileSelect}
            selectedFile={selectedFile}
          />
          <button 
            className="btn" 
            onClick={handleProcess}
            disabled={!selectedFile || loading}
          >
            Extract Text & Images
          </button>
        </div>

        <LoadingSpinner loading={loading} />

        {results && (
          <ResultsDisplay 
            results={results}
            onImageClick={handleImageClick}
          />
        )}
      </div>

      {selectedImage && (
        <ImageModal 
          imageSrc={selectedImage}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}

export default App

