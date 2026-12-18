import {createRoot} from 'react-dom/client';
import App from './SubjectApp.tsx';
import './index.css';
import '../../scripts/student-ui-standards.css';
import '../../scripts/student-title-sanitizer';
import './prosthodontics-interactions.css';

createRoot(document.getElementById('root')!).render(<App />);
