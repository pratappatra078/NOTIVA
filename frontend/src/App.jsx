import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect,useState } from 'react';

import './App.css'
import LandingPage from '../pages/LandingPage.jsx';

function App(){
  // grab the current system condition from system or local storage
  const [theme,setTheme] = useState( 
    () => localStorage.getItem("notiva-theme") || "system"
  );

  useEffect(()=>{ 
    const root = document.documentElement; 
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const applyTheme = () =>{ 
      const isDark = 
      theme === "dark" || (theme === "system" && media.matches);
      root.classList.toggle("dark",isDark); 
    };

    applyTheme();
    localStorage.setItem("notiva-theme",theme);
    if(theme === "system"){
      media.addEventListener("change",applyTheme);
    }

    // media.addEventListener("change",applyTheme);
    
    return ()=> {
      media.removeEventListener("change",applyTheme);
    };
  },[theme])

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<LandingPage theme={theme} setTheme={setTheme} />}
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
