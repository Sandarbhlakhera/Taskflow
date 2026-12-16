import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Button, Spinner } from "./ui";
import { api } from "../api/api";
import { Link, NavLink, Outlet } from "react-router-dom";
import DashboardLogo from '../assets/DashboardLogo.webp';
import ProjectLogo from '../assets/ProjectIcon.webp';
import MembersLogo from '../assets/MembersLogo.webp';
import TaskflowLogo from '../assets/TaskflowIcon.webp';
import BugIcon from '../assets/BugIcon.webp';
import ActivityIcon from '../assets/ActivityIcon.webp';
import TimeSheetIcon from '../assets/TimeSheetIcon.webp';
import { useTimers } from "../context/TimerContext";


const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: <img src={DashboardLogo} className="mix-blend-multiply"/>, end: true },
  { to: "/projects", label: "Projects", icon: <img src={ProjectLogo} className="mix-blend-multiply"/> },
  { to: "/members", label: "User Management", icon: <img src={MembersLogo} className="mix-blend-multiply"/> },
  { to: "/activity", label: "Activity", icon: <img src={ActivityIcon} className="mix-blend-multiply"/> },
  { to:"/bugs", label:"Bugs",icon:<img src={BugIcon} className="mix-blend-multiply"/>},
  { to:"/timesheet",label:"Timesheet",icon: <img src={TimeSheetIcon} className="mix-blend-multiply"/>},
];

export default function Layout() {
  const { user, logout } = useAuth();

  const [workspaces, setWorkspaces] = useState(null);
  const [wsId, setWsId] = useState(null);
  const [notes, setNotes] = useState([]);
  const [unread, setUnread] = useState(0);
  const { timers } = useTimers(); 

  const reloadNotes = useCallback(
    () =>
      Promise.all([api.notifications(), api.unreadCount()])
        .then(([n, c]) => {
          setNotes(n);
          setUnread(c);
        })
        .catch(() => {}),
    []
  );

  useEffect(() => {
    api
      .workspaces()
      .then((w) => {
        setWorkspaces(w);
        setWsId(w[0]?.id ?? null);
      })
      .catch(() => setWorkspaces([]));

    reloadNotes();

    const timer = setInterval(reloadNotes, 30000);

    return () => clearInterval(timer);
  }, [reloadNotes]);

  const ws = workspaces?.find((w) => w.id === wsId);

  return (
    <div className="min-h-screen bg-[#F7FAF8] md:flex">
  <aside className="z-20 flex w-full flex-col border-b border-[#D9E5E2] bg-white px-5 py-5 md:sticky md:top-0 md:h-screen md:w-[260px] md:shrink-0 md:border-b-0 md:border-r">
    <div className="mb-8 flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] text-xl font-bold text-white shadow-sm">
        <Link to="/dashboard">
        <img src={TaskflowLogo} alt="" />
        </Link>
      </div>

      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-[#183B37]">
          TaskFlow
        </h1>
        <p className="text-[11px] font-medium tracking-wider text-[#81938F]">
          WORKSPACE MANAGEMENT
        </p>
      </div>
    </div>

    <div className="mb-3 px-2 text-[11px] font-bold uppercase tracking-wider text-[#81938F]">
      Workspace Menu
    </div>

    <nav className="flex gap-2 overflow-x-auto md:flex-col md:overflow-visible">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-200 ${
              isActive
                ? "bg-[#E0F2EF] text-[#0F766E]"
                : "text-[#60736F] hover:bg-[#F1F6F4] hover:text-[#183B37]"
            }`
          }
        >
          <span className="flex h-4 w-4 shrink-0 items-center justify-center text-lg">
            {item.icon}
          </span>

          <span>{item.label}</span>

          {item.to === "/timesheet" && timers[0] && (
            <span
              role="img"
              aria-label={timers[0].status === "RUNNING" ? "A timer is running" : "A timer is paused"}
              className={`ml-auto h-2.5 w-2.5 rounded-full ${
                timers[0].status === "RUNNING" ? "animate-pulse bg-[#B45309]" : "bg-[#81938F]"
              }`}
            />
          )}

          {item.to === "/notifications" && unread > 0 && (
            <span className="ml-auto rounded-full bg-[#B45309] px-2 py-0.5 text-[11px] font-bold text-white">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </NavLink>
      ))}
    </nav>

    <div className="mt-6 border-t border-[#E5ECE9] pt-5 md:mt-auto">
      <Button
        type="button"
        variant="ghost"
        onClick={logout}
        className="w-full  justify-center rounded-xl border border-[#E5ECE9] px-3 py-2.5 text-sm font-semibold text-[#60736F] hover:bg-red-50 hover:text-red-600"
      >
        Log out
      </Button>
    </div>

  </aside>

      <main className="min-w-0 flex-1 p-4 md:p-8">
        {workspaces === null ? (
          <Spinner />
        ) : wsId ? (
          <Outlet
            context={{
              wsId,
              setWsId,
              workspaces,
              wsRole: ws?.role,
              ws,
              user,
              notes,
              reloadNotes,
            }}
          />
        ) : (
          <p className="text-[#81938F]">
            You are not in a workspace yet. Ask a workspace admin to add you by email.
          </p>
        )}
      </main>
    </div>
  );
}
