import { useCallback, useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { api } from "../api/api";
import { Modal } from "../components/TaskModal";
import {
  PRIORITIES,
  PRIORITY_LABEL,
  PROJECT_STATUS_LABEL,
  PROJECT_STATUSES,
} from "../constants";
import {
  Button,
  Empty,
  ErrorMsg,
  inputCls,
  Spinner,
} from "../components/ui";

function NewProject({ wsId, onClose, onDone }) {
  const [members, setMembers] = useState([]);
  const [f, setF] = useState({
    name: "",
    managerId: "",
    priority: "MEDIUM",
    deadline: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .workspaceMembers(wsId)
      .then((m) => setMembers(m.filter((x) => x.status === "ACTIVE")))
      .catch((err) => setError(err.message));
  }, [wsId]);

  const set = (key) => (e) =>
    setF((prev) => ({ ...prev, [key]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setError("");

    const body = {
      name: f.name,
      managerId: +f.managerId,
      priority: f.priority,
    };

    if (f.deadline) body.deadline = f.deadline;

    try {
      await api.createProject(wsId, body);
      onDone();
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Modal title="Create a new project" onClose={onClose}>
      <form onSubmit={save} className="space-y-5">

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#183B37]">
            Project name
          </label>
          <input
            required
            value={f.name}
            onChange={set("name")}
            placeholder="Enter project name"
            className={inputCls}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#183B37]">
            Project manager
          </label>
          <select
            required
            value={f.managerId}
            onChange={set("managerId")}
            className={inputCls}
          >
            <option value="">Choose a manager</option>
            {members.map((m) => (
              <option key={m.userId} value={m.userId}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#183B37]">
            Priority
          </label>
          <select
            value={f.priority}
            onChange={set("priority")}
            className={inputCls}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABEL[p]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#183B37]">
            Deadline
          </label>
          <input
            type="date"
            value={f.deadline}
            onChange={set("deadline")}
            className={inputCls}
          />
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            Create project
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function ProjectStatus({ status }) {
  const styles = {
    ACTIVE: "bg-[#C5E6E1] text-[#005C55]",
    COMPLETED: "bg-green-50 text-green-700",
    ARCHIVED: "bg-gray-100 text-gray-600",
    ON_HOLD: "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
        styles[status] || "bg-[#F1F4F3] text-[#466460]"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {PROJECT_STATUS_LABEL[status] || status}
    </span>
  );
}

function ProjectCard({ project }) {
  const percent = Math.min(
    100,
    Math.max(0, Number(project.percent) || 0)
  );

  return (
    <Link
      to={`/projects/${project.id}`}
      className="group grid grid-cols-1 items-center gap-5 rounded-2xl border border-[#D9E5E2] bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F766E]/50 hover:shadow-md md:grid-cols-12 md:gap-4 md:p-6"
    >
      <div className="flex min-w-0 flex-col gap-2 md:col-span-4">
        <h2 className="truncate text-base font-bold text-[#183B37] transition-colors group-hover:text-[#0F766E]">
          {project.name}
        </h2>

        <p className="text-sm text-[#81938F]">
          Manager:{" "}
          <span className="font-medium text-[#466460]">
            {project.manager || "None"}
          </span>
        </p>
      </div>

      <div className="md:col-span-2">
        <ProjectStatus status={project.status} />
      </div>

      <div className="flex items-center gap-2 text-sm text-[#60736F] md:col-span-2">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          className="h-4 w-4 shrink-0"
        >
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>

        <span>
          {project.deadline
            ? `Due ${project.deadline}`
            : "No deadline"}
        </span>
      </div>

      <div className="flex flex-col gap-2 md:col-span-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5E9E7]">
          <div
            className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#81938F]">
            {percent}% of tasks completed
          </span>

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 text-[#81938F] transition-transform group-hover:translate-x-1 group-hover:text-[#0F766E]"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </div>
      </div>
    </Link>
  );
}

export default function Projects() {
  const { wsId, wsRole } = useOutletContext();

  const [list, setList] = useState(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [creating, setCreating] = useState(false);

  const load = useCallback(() => {
    setList(null);
    setErr("");

    api
      .projects(wsId)
      .then(setList)
      .catch((e) => setErr(e.message));
  }, [wsId]);

  useEffect(() => {
    load();
  }, [load]);

  if (err) {
    return <ErrorMsg message={err} onRetry={load} />;
  }

  if (!list) {
    return <Spinner />;
  }

  const shown = list.filter(
    (p) =>
      p.name.toLowerCase().includes(q.toLowerCase()) &&
      (!status || p.status === status)
  );

  return (
    <div className="mx-auto w-full max-w-[1360px] space-y-7">

      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-[#183B37] md:text-4xl">
            Projects
          </h1>

          <span className="rounded-full border border-[#D9E5E2] bg-[#F1F4F3] px-3 py-1.5 text-xs font-semibold text-[#466460]">
            {list.length} {list.length === 1 ? "project" : "projects"}
          </span>
        </div>

        {wsRole === "ADMIN" &&(
          <div className="flex items-center gap-3">
            <Link to="/projects/archived" className="text-sm font-semibold text-brand underline">Archived projects</Link>
            <Button onClick={() => setCreating(true)}>New project</Button>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-[#D9E5E2] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">

        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">

          <div className="relative w-full sm:max-w-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#81938F]"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>

            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search projects"
              placeholder="Search projects"
              className="w-full rounded-full border border-[#D9E5E2] bg-[#F7FAF8] py-3 pl-11 pr-4 text-sm text-[#183B37] outline-none transition focus:border-[#0F766E] focus:bg-white focus:ring-2 focus:ring-[#0F766E]/10"
            />
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by status"
            className="w-full rounded-full border border-[#D9E5E2] bg-[#F7FAF8] px-4 py-3 text-sm font-medium text-[#466460] outline-none transition focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/10 sm:w-auto"
          >
            <option value="">All statuses</option>
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {PROJECT_STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </div>

        <p className="shrink-0 text-sm font-medium text-[#81938F]">
          Showing {shown.length} of {list.length} projects
        </p>
      </section>

      <section className="space-y-4">

        {shown.length > 0 ? (
          shown.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))
        ) : (
          <div className="rounded-2xl border border-[#D9E5E2] bg-white p-8">
            <Empty
              title="No projects found"
              hint={
                wsRole === "ADMIN"
                  ? "Create the first project or try changing your search filters."
                  : "You will see projects you are added to."
              }
            />
          </div>
        )}

      </section>

      {creating && (
        <NewProject
          wsId={wsId}
          onClose={() => setCreating(false)}
          onDone={load}
        />
      )}
    </div>
  );
}
