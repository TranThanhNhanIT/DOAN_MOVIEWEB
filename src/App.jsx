import React, { useEffect, useState } from "react";
import Home from "./pages/Home/Home";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login/Login";
import Player from "./pages/Player/Player";
import TvDetail from "./pages/TvDetail/TvDetail";
import Tv from "./pages/Tv/Tv";
import MovieDetail from "./pages/MovieDetail/MovieDetail"; // Thêm dòng này
import { auth } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Admin from './pages/Admin/Admin';

const App = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div>
      <ToastContainer theme="dark" />

      <Routes>
        {/* Ai cũng vào được Home */}
        <Route path="/" element={<Home />} />

        {/* Movie Detail */}
        <Route path="/movie/:id" element={<MovieDetail />} /> {/* Thêm route này */}

        {/* Player không cần login */}
        <Route path="/player/:id" element={<Player />} />
        <Route
          path="/player/tv/:id/season/:s/episode/:e"
          element={<Player />}
        />

        {/* TV list + TV detail */}
        <Route path="/tv" element={<Tv />} />
        <Route path="/tv/:id" element={<TvDetail />} />

        {/* Login để sau dùng quyền admin */}
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<Admin />} />
        
      </Routes>
    </div>
  );
};

export default App;