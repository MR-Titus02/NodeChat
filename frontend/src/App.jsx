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
import LoveEffectOverlay from "./components/LoveEffectOverlay";


function App() {
    const { checkAuth, isCheckingAuth, authUser} = useAuthStore();

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    if (isCheckingAuth) return <PageLoader />

    console.log( authUser )
  
  return (
    <div className="min-h-[100dvh] bg-[#0b0711] relative flex items-center justify-center overflow-x-hidden">
      {/* ROMANTIC MIDNIGHT ROSE AMBIENT BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(244,63,94,0.22),transparent),radial-gradient(ellipse_60%_50%_at_100%_100%,rgba(192,38,211,0.16),transparent),radial-gradient(ellipse_50%_50%_at_0%_100%,rgba(251,113,133,0.14),transparent)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(rgba(253,164,175,0.14)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,#000_55%,transparent_100%)]" />
      <div className="pointer-events-none fixed -top-24 -left-24 size-[28rem] rounded-full bg-rose-500/20 blur-[140px]" />
      <div className="pointer-events-none fixed -bottom-24 -right-24 size-[28rem] rounded-full bg-fuchsia-600/15 blur-[140px]" />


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
      <LoveEffectOverlay />
    </div>
  )
} 

export default App