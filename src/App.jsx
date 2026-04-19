import { useEffect } from 'react';
import appMarkup from './app-markup.html?raw';
import { initLegacyApp } from './legacyApp';

export default function App() {
  useEffect(() => {
    initLegacyApp();
  }, []);

  return <div dangerouslySetInnerHTML={{ __html: appMarkup }} />;
}
