import React from 'react'
import { Routes, Route, Navigate } from 'react-router'
import ChatPage from './pages/ChatPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'
import { useAuthStore } from './store/useAuthStore.js'
import { useEffect } from 'react'
import PageLoader from './components/PageLoader.jsx'
import { Toaster } from 'react-hot-toast'
import ImageViewer from "./components/ImageViewer";


function App() {
    const { checkAuth, isCheckingAuth, authUser} = useAuthStore();

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    if (isCheckingAuth) return <PageLoader />

    console.log( authUser )
  
  return (
    <div className="min-h-[100dvh] bg-slate-950 relative flex items-center justify-center overflow-hidden">
      {/* DECORATORS - GRID BG & GLOW SHAPES */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f22_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f22_1px,transparent_1px)] bg-[size:16px_24px]" />
      <div className="pointer-events-none absolute top-0 -left-4 size-96 bg-pink-500 opacity-15 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 -right-4 size-96 bg-cyan-500 opacity-15 blur-[120px]" />


      <Routes>
        <Route path="/" element={ authUser ?
        <div className='w-full h-[100dvh] overflow-hidden'>
                     <ChatPage />
        </div>
            : <Navigate to={'/login'}/> } />
        <Route path="/login" element={ !authUser ? <LoginPage /> : <Navigate to={'/'}/> } />
        <Route path="/signup" element={!authUser ? <SignUpPage /> : <Navigate to={'/'} /> } />
      </Routes>

      <Toaster />

      <ImageViewer />
    </div>
  )
} 

export default App