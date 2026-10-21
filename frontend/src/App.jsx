import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect,useState } from 'react';

import RegisterPage from "./pages/RegisterPage";
import LandingPage from "./pages/LandingPage.jsx";

import './App.css'
import LoginPage from './pages/LoginPage.jsx';


function App(){

  // grab the current system condition from system or local storage
  const [theme,setTheme] = useState( 
    () => localStorage.getItem("notiva-theme") || "system"
  );

  // apply the theme to the document root and listen for changes in system preference
  useEffect(()=>{ 
    const root = document.documentElement; 
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    // import setting from system or local storage and apply it to the document root
    const applyTheme = () =>{ 
      const isDark = 
      theme === "dark" || (theme === "system" && media.matches);
      root.classList.toggle("dark",isDark); 
    };

    // apply the theme and save it to local storage, also listen for changes in system preference if the theme is set to system
    applyTheme();
    localStorage.setItem("notiva-theme",theme);

    // if theme mode is set on 'system' 
    if(theme === "system"){
      media.addEventListener("change",applyTheme);
    }
    
    // Clean up the system theme listener when the effect reruns or unmounts,
    // so the previous listener does not keep firing with stale state.

    return ()=> {
      media.removeEventListener("change",applyTheme);
    };
  },[theme])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage theme={theme} setTheme={setTheme} />}/>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
