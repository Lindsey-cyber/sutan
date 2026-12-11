import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { installPack, savedPackId } from './worlds';

// 先装载上次选择的世界（首次访问默认苏丹，仅为让选择门之前的模块有数据可读）
installPack(savedPackId() ?? 'sultan');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
