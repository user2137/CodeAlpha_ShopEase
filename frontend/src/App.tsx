import { AuthProvider } from './context/AuthContext';
import { HomePage } from './pages/HomePage';

export function App() {
  return (
    <AuthProvider>
      <HomePage />
    </AuthProvider>
  );
}

export default App;
