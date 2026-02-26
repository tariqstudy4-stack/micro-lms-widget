import { useEffect, useState } from 'react'
import CourseLayout from './components/CourseLayout'

interface AppProps {
  jwt?: string;
}

function App({ jwt }: AppProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    if (jwt) {
      console.log('LMS Widget: Initialized with JWT');
      setIsAuthenticated(true);
    }
  }, [jwt]);

  if (!isAuthenticated || !jwt) {
    return (
      <div className="p-6 text-red-600 bg-red-50 border border-red-200 rounded-lg font-sans">
        <h2 className="text-xl font-bold">Authentication Error</h2>
        <p>Please provide a valid JWT to access the course material.</p>
      </div>
    );
  }

  return (
    <div className="font-sans antialiased">
      <CourseLayout jwt={jwt} />
    </div>
  )
}

export default App
