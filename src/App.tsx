import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import WeeklyView from './components/schedule/WeeklyView';

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Layout>
          <WeeklyView />
        </Layout>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
