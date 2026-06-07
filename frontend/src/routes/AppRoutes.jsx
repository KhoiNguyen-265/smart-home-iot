import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from '../pages/Home';
import Login from '../pages/Login';

function AppRoutes({ token, user, onLoginSuccess, onLogout, backendUrl, socket, theme, onThemeToggle }) {
  return (
    <Router>
      <Routes>
        {/* Route đăng nhập: nếu đã đăng nhập thì tự động chuyển hướng về trang chủ */}
        <Route 
          path="/login" 
          element={
            !token ? (
              <Login 
                onLoginSuccess={onLoginSuccess} 
                backendUrl={backendUrl} 
                theme={theme}
                onThemeToggle={onThemeToggle}
              />
            ) : (
              <Navigate to="/" replace />
            )
          } 
        />
        
        {/* Route trang chủ: nếu chưa đăng nhập thì chuyển hướng sang trang login */}
        <Route 
          path="/" 
          element={
            token ? (
              <Home 
                token={token} 
                user={user} 
                onLogout={onLogout} 
                backendUrl={backendUrl} 
                socket={socket} 
                theme={theme}
                onThemeToggle={onThemeToggle}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />

        {/* Mặc định chuyển hướng các url khác */}
        <Route path="*" element={<Navigate to={token ? "/" : "/login"} replace />} />
      </Routes>
    </Router>
  );
}

export default AppRoutes;
