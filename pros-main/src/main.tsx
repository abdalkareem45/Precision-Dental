import {createRoot} from 'react-dom/client';
import App from './SubjectApp.tsx';
import './index.css';
import '../../scripts/student-ui-standards.css';
import '../../scripts/student-title-sanitizer';

createRoot(document.getElementById('root')!).render(<App />);
