import React, { useState } from 'react';
import Header from './components/Header';
import Editor from './pages/Editor';
import Characters from './pages/Characters';
import Roles from './pages/Roles';
import { ToastProvider } from './hooks/useToast';

export default function App() {
  const [tab, setTab] = useState('editor');

  return (
    <ToastProvider>
      <Header activeTab={tab} onTabChange={setTab} />
      {tab === 'editor'     && <Editor />}
      {tab === 'characters' && <Characters />}
      {tab === 'roles'      && <Roles />}
    </ToastProvider>
  );
}
