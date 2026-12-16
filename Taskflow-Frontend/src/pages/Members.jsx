import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { api } from "../api/api";
import { Button, Empty, ErrorMsg, inputCls, Spinner } from "../components/ui";

const ROLES = [
  ["MEMBER", "Member"],
  ["ADMIN", "Admin"],
];

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function Members() {
  const { wsId, wsRole, user, ws } = useOutletContext();
  const isAdmin = wsRole === "ADMIN";

  const [members, setMembers] = useState(null);
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [form, setForm] = useState({ email: "", role: "MEMBER" });
  const [busy, setBusy] = useState(false);

  const load = () => {
    setErr("");
    api.workspaceMembers(wsId)
      .then((m) => setMembers(m.filter((x) => x.status === "ACTIVE")))
      .catch((e) => setErr(e.message));
  };

  useEffect(() => {
    setMembers(null);
    load();
  }, [wsId]);

  const run = async (action, okText) => {
    setNotice({ type: "", text: "" });

    try {
      await action();
      setNotice({ type: "ok", text: okText });
      load();
      return true;
    } catch (e) {
      setNotice({ type: "error", text: e.message });
      return false;
    }
  };

  const add = async (e) => {
    e.preventDefault();
    setBusy(true);

    const ok = await run(
      () =>
        api.addWorkspaceMember(wsId, {
          email: form.email.trim(),
          role: form.role,
        }),
      "Member added successfully!"
    );

    if (ok) setForm({ ...form, email: "" });
    setBusy(false);
  };

  const changeRole = (m, role) =>
    run(
      () => api.changeMemberRole(wsId, m.userId, role),
      `${m.name} is now ${role === "ADMIN" ? "an admin" : "a member"}.`
    );

  const remove = (m) => {
    if (window.confirm(`Remove ${m.name} from this workspace?`)) {
      run(
        () => api.removeMember(wsId, m.userId),
        `${m.name} was removed.`
      );
    }
  };

  if (err) return <ErrorMsg message={err} onRetry={load} />;
  if (!members) return <Spinner />;

  return (
    <div className="mx-auto w-full max-w-[1360px] space-y-6">

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-[#181C1C] sm:text-4xl">
            Members
          </h1>

          <span className="inline-flex items-center rounded-full border border-[#BDC9C6]/60 bg-[#F1F4F3] px-3 py-1 text-xs font-medium text-[#466460]">
            {ws?.name || "Workspace"}
          </span>
        </div>

        <span className="inline-flex w-fit items-center rounded-full border border-[#BDC9C6]/60 bg-[#F1F4F3] px-3 py-1.5 text-sm font-medium text-[#466460]">
          {members.length} {members.length === 1 ? "member" : "members"}
        </span>
      </section>

      {isAdmin && (
        <section aria-label="Add workspace member">
          <form
            onSubmit={add}
            className="flex flex-col gap-3 rounded-xl border border-[#BDC9C6]/60 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
          >
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
              aria-label="Email of the person to add"
              placeholder="Email of an existing user"
              className={`${inputCls} min-w-0 flex-1 rounded-full border-[#BDC9C6]/70 bg-[#F1F4F3] px-4 py-2.5 text-sm focus:border-[#005C55] focus:bg-white focus:ring-1 focus:ring-[#005C55]`}
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value })
                }
                aria-label="Role"
                className={`${inputCls} rounded-full border-[#BDC9C6]/70 bg-[#F1F4F3] px-4 py-2.5 text-sm focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55] sm:w-36`}
              >
                {ROLES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>

              <Button
                type="submit"
                disabled={busy}
                className="!rounded-full !bg-[#005C55] px-5 py-2.5 text-sm font-semibold text-white hover:!bg-[#0F766E] sm:w-auto"
              >
                <span className="mr-1.5">＋</span>
                {busy ? "Adding..." : "Add member"}
              </Button>
            </div>
          </form>
        </section>
      )}

      {notice.text && (
        <p
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-lg border px-4 py-3 text-sm ${
            notice.type === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-[#C5E6E1] bg-[#EAF5F2] text-[#005C55]"
          }`}
        >
          {notice.text}
        </p>
      )}

      <section
        aria-label="Workspace members list"
        className="overflow-hidden rounded-xl border border-[#BDC9C6]/60 bg-white shadow-sm"
      >
        {!members.length ? (
          <div className="p-6">
            <Empty
              title="No members yet"
              hint="Add people by email to start collaborating."
            />
          </div>
        ) : (
          <ul className="divide-y divide-[#BDC9C6]/40">
            {members.map((m) => {
              const isMe = m.userId === user.id;

              return (
                <li
                  key={m.userId}
                  className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-[#F7FAF8] sm:flex-row sm:items-center sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                        isMe
                          ? "bg-[#005C55] text-white"
                          : "bg-[#C5E6E1] text-[#466460]"
                      }`}
                      aria-hidden="true"
                    >
                      {getInitials(m.name)}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-sm font-semibold text-[#181C1C]">
                          {m.name}
                        </h2>

                        {isMe && (
                          <span className="rounded-full bg-[#F1F4F3] px-2.5 py-0.5 text-xs font-medium text-[#466460]">
                            You
                          </span>
                        )}
                      </div>

                      <p className="mt-1 truncate text-sm text-[#6E7977]">
                        {m.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pl-[60px] sm:pl-0">
                    {isAdmin ? (
                      <select
                        value={m.role}
                        onChange={(e) =>
                          changeRole(m, e.target.value)
                        }
                        aria-label={`Role of ${m.name}`}
                        disabled={isMe}
                        className="rounded-full border border-[#BDC9C6] bg-[#F1F4F3] px-4 py-2 text-sm font-medium text-[#181C1C] transition-colors focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55] disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {ROLES.map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          m.role === "ADMIN"
                            ? "bg-[#C5E6E1] text-[#005C55]"
                            : "bg-[#F1F4F3] text-[#466460]"
                        }`}
                      >
                        {m.role === "ADMIN" ? "Admin" : "Member"}
                      </span>
                    )}

                    {isAdmin && !isMe && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => remove(m)}
                        className="!rounded-full !border !border-[#BDC9C6] !bg-white px-4 py-2 text-sm font-medium text-[#181C1C] hover:!border-red-300 hover:!bg-red-50 hover:!text-red-700"
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
