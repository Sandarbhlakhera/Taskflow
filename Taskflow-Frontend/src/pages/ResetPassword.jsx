import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api/api";
import { Button, inputCls } from "../components/ui";
import TaskflowIcon from '../assets/TaskflowIcon.webp';
import LoginBg from '../assets/ResetPass.webp';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const nav = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    setError("");

    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }

    setBusy(true);

    try {
      await api.resetPassword(token, password);
      setDone(true);
      setTimeout(() => nav("/login"), 2500);
    } catch (err) {
      setError(err.message || "Unable to reset your password.");
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex justify-center"
      >
        <img
          src={LoginBg}
          className="h-auto w-full max-w-[1600px] object-cover object-bottom"
        />
      </div>

      <header className="relative z-10 mx-auto grid w-full max-w-[1360px] grid-cols-3 items-center px-6 py-5">

        <div className="flex items-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#466460] transition hover:text-[#005C55]"
          >
            <span className="text-lg">←</span>
            Back
          </Link>
        </div>

        <div className="flex items-center justify-center">
          <Link to="/login" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F766E] text-lg text-white shadow-sm">
              <img src={TaskflowIcon}/>
            </span>

            <span className="text-lg font-bold tracking-tight text-[#183B37]">
              TaskFlow
            </span>
          </Link>
        </div>

        <div className="flex justify-end">
          <span className="hidden text-xs font-medium text-[#466460] sm:block">
            Workspace
          </span>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">

        <section className="flex w-full max-w-[400px] flex-col gap-6 rounded-2xl border border-[#D9E5E2] bg-white p-6 shadow-md md:p-8">

          {/* Heading */}
          <div className="flex flex-col gap-2">
            <h1 className="text-[22px] font-bold tracking-tight text-[#183B37]">
              Choose a new password
            </h1>

            <p className="text-sm leading-6 text-[#60736F]">
              Create a strong password to keep your TaskFlow account secure.
            </p>
          </div>

          {!token ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
            >
              This link is missing its token.{" "}
              <Link
                to="/forgot-password"
                className="font-semibold underline underline-offset-4"
              >
                Request a new link
              </Link>.
            </div>
          ) : done ? (

            <div
              role="status"
              className="rounded-xl border border-[#C5E6E1] bg-[#E0F2EF] p-4 text-sm leading-6 text-[#005C55]"
            >
              Your password has been changed successfully. Taking you to the login page…
            </div>

          ) : (

            <form onSubmit={submit} className="flex flex-col gap-5">

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}{" "}
                  {error.toLowerCase().includes("expired") && (
                    <Link
                      to="/forgot-password"
                      className="font-semibold underline underline-offset-4"
                    >
                      Request a new link
                    </Link>
                  )}
                </p>
              )}

              <label className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-[#466460]">
                  New password
                </span>

                <input
                  type="password"
                  required
                  minLength={8}
                  maxLength={72}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  className={`${inputCls} w-full rounded-lg border border-[#BDC9C6] bg-white px-4 py-3 text-sm text-[#183B37] placeholder:text-[#81938F] focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]`}
                />

                <span className="text-xs text-[#81938F]">
                  At least 8 characters.
                </span>
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-[#466460]">
                  Confirm new password
                </span>

                <input
                  type="password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                  className={`${inputCls} w-full rounded-lg border border-[#BDC9C6] bg-white px-4 py-3 text-sm text-[#183B37] placeholder:text-[#81938F] focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]`}
                />
              </label>

              <Button
                type="submit"
                disabled={busy}
                className="mt-1 w-full justify-center rounded-lg bg-[#005C55] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0F766E] disabled:opacity-60"
              >
                {busy ? "Saving..." : "Change password"}
              </Button>

            </form>
          )}

          <p className="text-center text-xs text-[#60736F]">
            <Link
              to="/login"
              className="font-semibold text-[#005C55] underline underline-offset-4 transition hover:text-[#0F766E]"
            >
              Back to log in
            </Link>
          </p>

        </section>
      </main>

      {/* Bottom Spacer */}
      <div className="relative z-10 h-16 shrink-0 md:h-24" />

    </div>
  );
}
