import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import Test from './Test'
import './index.css' // injecte Tailwind CSS !

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
  
     <App />
  </React.StrictMode>,
)
  // <Test />