import { Link, useOutletContext, useParams } from "react-router-dom";
import {
  Button,
  ErrorMsg,
  inputCls,
  PriorityBadge,
  Spinner,
} from "../components/ui";
import {
  isOverdue,
  PRIORITIES,
  PRIORITY_LABEL,
  STATUS_LABEL,
  STATUSES,
} from "../constants";
import {
  DndContext,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../api/api";
import { NewTask, TaskDetails } from "../components/TaskModal";
import { io } from "socket.io-client";
import ProjectSettings from "../components/ProjectSettings";

const STATUS_DOT = {
  TODO: "bg-[#81938F]",
  IN_PROGRESS: "bg-[#005C55]",
  IN_REVIEW: "bg-[#B45309]",
  COMPLETED: "bg-[#15803D]",
};

function TaskCard({ task, draggable, onOpen }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: task.id,
    disabled: !draggable,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <article
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onOpen(task.id)}
      className={`group flex flex-col gap-3 rounded-lg border border-[#D9E5E2] bg-white p-4 shadow-sm transition-all duration-150 hover:border-[#81938F] hover:shadow-md ${
        draggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
      } ${isDragging ? "relative z-10 shadow-lg opacity-80" : ""}`}
    >
      <div>
        <p className="text-sm font-semibold leading-5 text-[#183B37]">
          {task.title}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <PriorityBadge value={task.priority} />

        {isOverdue(task) && (
          <span className="rounded-full bg-red-50 px-2 py-1 text-xs font-semibold text-red-700">
            Overdue
          </span>
        )}
      </div>

      <footer className="flex items-center justify-between gap-2 border-t border-[#D9E5E2]/70 pt-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#C5E6E1] text-xs font-semibold text-[#005C55]">
            {(task.assignee || "U").charAt(0).toUpperCase()}
          </span>

          <span className="truncate text-xs text-[#466460]">
            {task.assignee || "Unassigned"}
          </span>
        </div>

        {task.dueDate && (
          <span
            className={`shrink-0 text-xs tabular-nums ${
              isOverdue(task)
                ? "font-semibold text-red-700"
                : "text-[#81938F]"
            }`}
          >
            {isOverdue(task) ? "Due " : "Due "}
            {task.dueDate}
          </span>
        )}
      </footer>
    </article>
  );
}

function Column({ status, tasks, canDrag, onOpen }) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  return (
    <section
      ref={setNodeRef}
      aria-label={STATUS_LABEL[status]}
      className={`flex min-h-52 flex-col gap-4 rounded-lg border border-[#D9E5E2]/70 p-4 transition-colors ${
        isOver ? "bg-[#C5E6E1]/50" : "bg-[#F1F4F3]/80"
      }`}
    >
      <header className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              STATUS_DOT[status] || "bg-[#81938F]"
            }`}
          />

          <h2 className="text-sm font-bold text-[#183B37]">
            {STATUS_LABEL[status]}
          </h2>
        </div>

        <span className="flex h-6 min-w-6 items-center justify-center rounded-full border border-[#D9E5E2] bg-white px-2 text-xs font-medium tabular-nums text-[#466460]">
          {tasks.length}
        </span>
      </header>

      <div className="flex flex-col gap-3">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            draggable={canDrag(task)}
            onOpen={onOpen}
          />
        ))}

        {!tasks.length && (
          <div className="rounded-lg border border-dashed border-[#BDC9C6] px-3 py-8 text-center">
            <p className="text-xs text-[#81938F]">
              No tasks here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default function Board() {
  const { id } = useParams();
  const { user, wsId } = useOutletContext();

  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState(null);
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");

  const [f, setF] = useState({
    q: "",
    priority: "",
    mine: false,
    overdue: false,
  });

  const [openId, setOpenId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [settings, setSettings] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  const socketRef = useRef(null);
  const loadRef = useRef(() => {});

  const load = useCallback(() => {
    setErr("");

    Promise.all([
      api.project(+id),
      api.task(+id),
      api.projectMembers(+id),
    ])
      .then(([p, t, m]) => {
        setProject(p);
        setTasks(t);
        setMembers(
          m.map((x) => ({
            id: x.userId,
            name: x.name,
          }))
        );
      })
      .catch((e) => setErr(e.message));
  }, [id]);

  loadRef.current = load;

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const s = io(
      import.meta.env.VITE_SOCKET_URL || "http://localhost:5000"
    );

    s.on("connect", () => {
      s.emit("join-project", Number(id));
    });

    s.on("task-updated", () => {
      loadRef.current();
    });

    socketRef.current = s;

    return () => {
      s.disconnect();
    };
  }, [id]);

  const broadcast = () => {
    socketRef.current?.emit("task-updated", {
      projectId: Number(id),
    });
  };

  const changed = () => {
    load();
    broadcast();
  };

  const canManage =
    project &&
    (project.myRole === "MANAGER" || project.myRole === "ADMIN");

  const canDrag = (task) =>
    canManage || task.assigneeId === user.id;

  const onDragEnd = ({ active, over }) => {
    if (!over) return;
    const task = tasks.find((x) => x.id === active.id);
    if (!task || task.status === over.id) return;
    const previousTasks = tasks;
    setTasks(
      tasks.map((x) =>
        x.id === task.id
          ? { ...x, status: over.id }
          : x
      )
    );

    setNotice("");

    api
      .moveTask(task.id, over.id)
      .then(broadcast)
      .catch((e) => {
        setTasks(previousTasks);
        setNotice(e.message);
      });
  };

  if (err) {
    return <ErrorMsg message={err} onRetry={load} />;
  }

  if (!tasks || !project) {
    return <Spinner />;
  }

  const shown = tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(f.q.toLowerCase()) &&
      (!f.priority || task.priority === f.priority) &&
      (!f.mine || task.assigneeId === user.id) &&
      (!f.overdue || isOverdue(task))
  );

  const openTask = tasks.find((task) => task.id === openId);

  return (
    <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-6">
      <section className="flex flex-col gap-3">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1 text-sm font-semibold text-[#005C55] transition-colors hover:text-[#0F766E]"
        >
          <span aria-hidden="true">←</span>
          All projects
        </Link>

        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <h1 className="break-words text-3xl font-bold tracking-tight text-[#183B37] md:text-4xl">
            {project.name}
          </h1>

          {canManage && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => setSettings(true)}
                className="rounded-full border border-[#BDC9C6] bg-white px-5 py-2.5 text-[#183B37] hover:bg-[#F1F4F3]"
              >
                Project settings
              </Button>

              <Button
                onClick={() => setCreating(true)}
                className="rounded-full bg-[#005C55] px-5 py-2.5 text-white hover:bg-[#0F766E]"
              >
                + New task
              </Button>
            </div>
          )}
        </div>
      </section>

      {notice && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {notice}
        </p>
      )}

      <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#D9E5E2] bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">

          <label className="relative flex-1 sm:max-w-sm">
            <span className="sr-only">Search tasks</span>

            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#81938F]">
              ⌕
            </span>

            <input
              value={f.q}
              onChange={(e) =>
                setF({ ...f, q: e.target.value })
              }
              aria-label="Search tasks"
              placeholder="Search tasks"
              className={`${inputCls} w-full rounded-full border-[#D9E5E2] bg-[#F1F4F3] pl-10 focus:border-[#005C55] focus:ring-[#005C55]`}
            />
          </label>

          <select
            value={f.priority}
            onChange={(e) =>
              setF({ ...f, priority: e.target.value })
            }
            aria-label="Filter by priority"
            className={`${inputCls} rounded-full border-[#D9E5E2] bg-[#F1F4F3] sm:max-w-[11rem]`}
          >
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABEL[p]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#183B37]">
            <input
              type="checkbox"
              checked={f.mine}
              onChange={(e) =>
                setF({ ...f, mine: e.target.checked })
              }
              className="rounded border-[#BDC9C6] text-[#005C55] focus:ring-[#005C55]"
            />
            My tasks
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#183B37]">
            <input
              type="checkbox"
              checked={f.overdue}
              onChange={(e) =>
                setF({ ...f, overdue: e.target.checked })
              }
              className="rounded border-[#BDC9C6] text-[#005C55] focus:ring-[#005C55]"
            />
            Overdue
          </label>
        </div>
      </section>
      
      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <section
          aria-label="Kanban board"
          className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {STATUSES.map((status) => (
            <Column
              key={status}
              status={status}
              tasks={shown.filter(
                (task) => task.status === status
              )}
              canDrag={canDrag}
              onOpen={setOpenId}
            />
          ))}
        </section>
      </DndContext>

      {/* Task details */}
      {openTask && (
        <TaskDetails
          task={openTask}
          user={user}
          members={members}
          canMove={canDrag(openTask)}
          canManage={canManage}
          onClose={() => setOpenId(null)}
          onChange={changed}
        />
      )}

      {/* Create task modal */}
      {creating && (
        <NewTask
          projectId={+id}
          members={members}
          onClose={() => setCreating(false)}
          onChange={changed}
        />
      )}

      {/* Project settings modal */}
      {settings && (
        <ProjectSettings
          project={project}
          wsId={wsId}
          isAdmin={project.myRole === "ADMIN"}
          onClose={() => setSettings(false)}
          onChanged={changed}
        />
      )}
    </div>
  );
}











