import { QueryClientProvider } from '@tanstack/react-query'
import ReacDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import App from './App/App.jsx'
import { queryClient } from './Core/Config/queryClient'
import './index.css'

ReacDOM.createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </QueryClientProvider>,
)
