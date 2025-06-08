import { useState } from 'react'
import './App.css'
import ResumeDescription from './Component/ResumeDescription'

function App() {
  const [count, setCount] = useState(0)

  return (
  <>
  <ResumeDescription />
  </>
  )
}

export default App
