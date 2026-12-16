import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Board from "./pages/Board";
import Notifications from "./pages/Notifications";
import Members from "./pages/Members";
import Profile from "./pages/Profile";
import ArchivedProjects from "./pages/ArchivedProjects";
import Activity from "./pages/Activity";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Bugs from "./pages/Bugs";
import Layout from "./components/layout";
import Timesheet from "./pages/TimeSheet";

const Private=({children})=> (useAuth().user ? children:<Navigate to="/login" replace/>);
export default function App(){
  return(
    <Routes>
      <Route path="/login" element={<Login/>}/>
      <Route path="/register" element={<Register/>}/>
      <Route path="/forgot-password" element={<ForgotPassword/>}/>
      <Route path="/reset-password" element={<ResetPassword/>}/>
      <Route element={<Private><Layout/></Private>}>
       <Route index element={<Dashboard/>}/>
       <Route path="projects" element={<Projects/>}/>
       <Route path="projects/archived" element={<ArchivedProjects/>}/>
       <Route path="/projects/:id" element={<Board/>}/>
       <Route path="members" element={<Members/>}/>
       <Route path="activity" element={<Activity/>}/>
       <Route path="notifications" element={<Notifications/>}/>
       <Route path="profile" element={<Profile/>} />
       <Route path="bugs" element={<Bugs/>} />
       <Route path="timesheet" element={<Timesheet/>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
  );
}