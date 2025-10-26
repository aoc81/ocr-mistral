import './LoadingSpinner.css'

const LoadingSpinner = ({ loading }) => {
  if (!loading) return null

  return (
    <div className="loader">
      <div className="spinner"></div>
      <p className="loader-text">Processing...</p>
    </div>
  )
}

export default LoadingSpinner

