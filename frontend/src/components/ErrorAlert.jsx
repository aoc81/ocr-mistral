import { useState, useEffect } from 'react'
import './ErrorAlert.css'

const ErrorAlert = ({ error }) => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (error) {
      setIsVisible(true)
      const timer = setTimeout(() => {
        setIsVisible(false)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [error])

  if (!error || !isVisible) return null

  return (
    <div className="alert error">
      {error}
    </div>
  )
}

export default ErrorAlert

