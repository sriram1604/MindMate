import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/auth/login/loginPage.jsx";
import Home from "../pages/home/Homepage.jsx";
import {useQuery} from '@tanstack/react-query'
import { baseurl } from "../constants/Url.jsx";
import LoadingSpinner from "../components/common/Loadspinner.jsx";
import Dashboard from "../pages/home/Doctordashboard.jsx";
import MarksHistory from "../pages/others/History.jsx";
import Appointment from "../pages/contents/Appointment.jsx";
import Chatsystem from "../pages/contents/Chatsystem.jsx";
import Exercise from "../pages/contents/Exercise.jsx";
import Games from "../pages/contents/Games.jsx";
import Meditation from "../pages/contents/Meditation.jsx";
import AdminDashboard from "../pages/home/Admindashboard.jsx";
import UserProfile from "../pages/contents/Userprofile.jsx";

import Chatsystemhuman from "../chat/Chatbot.jsx";
import ConnectPage from "../pages/others/Connectpage.jsx";
import ReelsPage from "../pages/others/Reels.jsx";

export default function App() {
  const pathname = window.location.pathname;
  const {
    data: authUser,
    isLoading: userLoading,
    
  } = useQuery({
    queryKey: ["authUser"],
    queryFn: async () => {
      const res = await fetch(`${baseurl}/api/auth/me`, { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
    retry: false,
    enabled: !pathname.startsWith("/admin"),
  });
  const allowedRoutes = ["/login", "/admin","/admin/userprofile"];

  const {
    data: adminUser,
    isLoading: adminLoading,
    
  } = useQuery({
    queryKey: ["adminUser"],
    queryFn: async () => {
      const res = await fetch(`${baseurl}/api/admin/me`, { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
    retry: false,
    enabled: allowedRoutes.some(route => window.location.pathname.startsWith(route)),
  });
  

  if (userLoading || adminLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  return (
    <div >
    
      <Routes>
        
        <Route path="/login" element={<Login />} />
        <Route path='/' element = {authUser ? <Home/> : <Navigate to="/login" />}/>
        <Route path='/marks-history' element = {authUser ? <MarksHistory /> : <Navigate to="/login" />}/>
        <Route path='/exercise' element = {authUser ? <Exercise /> : <Navigate to="/login" />}/>
        <Route path='/meditation' element = {authUser ? <Meditation /> : <Navigate to="/login" />}/>
        <Route path='/games' element = {authUser ? <Games /> : <Navigate to="/login" />}/>
        <Route path='/appointment' element = {authUser ? <Appointment studentId={authUser.id}/> : <Navigate to="/login" />}/>
        <Route path='/chatbot' element = {authUser ? <Chatsystem /> : <Navigate to="/login" />}/>
        <Route path='/admin' element = {adminUser ? <AdminDashboard /> : <Navigate to="/login" />}/>
        <Route path="/doctor" element = {authUser ? <Dashboard doctorId={authUser.id} />: <Navigate to="/login"/>} />
        <Route path="/userprofile" element = {authUser ? <UserProfile isAdmin={false}/>: <Navigate to="/login"/>} />
        <Route
          path="/admin/userprofile/:id"
          element={adminUser ? <UserProfile isAdmin={true} /> : <Navigate to="/login" />}
        />
        <Route path='/chat' element = {authUser ? <ConnectPage /> : <Navigate to="/login" />}/>
        <Route path='/supporters' element={authUser ? <Chatsystemhuman authUser={authUser}/> : <Navigate to="/login" />} />
        <Route path='/meditation/shorts' element = {authUser ? <ReelsPage /> : <Navigate to="/login" />}/>
      </Routes>
    </div>
  );
}
