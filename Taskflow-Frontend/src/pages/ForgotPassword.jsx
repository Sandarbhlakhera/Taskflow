import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/api";
import { Button, inputCls } from "../components/ui";
import TaskflowIcon from '../assets/TaskFlowIcon.webp';
import LoginBg from '../assets/ForgotPass.webp';

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      await api.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(err.message || "Unable to send reset link.");
    } finally {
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

=      <header className="relative z-10 mx-auto grid w-full max-w-[1360px] grid-cols-3 items-center px-6 py-5">

        <div className="flex items-center">
          
        </div>

        <div className="flex items-center justify-center">
          <Link to="/login" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F766E] text-lg text-white shadow-sm">
              <img src={TaskflowIcon} className="h-auto w-full max-w-[1600px] object-cover object-bottom"/>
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
          <div className="flex flex-col gap-2">
            <h1 className="text-[22px] font-bold tracking-tight text-[#183B37]">
              Forgot your password?
            </h1>

            <p className="text-sm leading-6 text-[#60736F]">
              Enter your email and we will send you a link to choose a new password.
            </p>
          </div>

          {sent ? (
            <div className="space-y-4">
              <div
                role="status"
                className="rounded-xl border border-[#C5E6E1] bg-[#E0F2EF] p-4 text-sm leading-6 text-[#005C55]"
              >
                If an account with <strong>{email}</strong> exists, we have sent a link to reset your password. It works for 1 hour.
              </div>

              <p className="text-sm leading-6 text-[#60736F]">
                Nothing arrived? Check your spam folder, or{" "}
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="font-semibold text-[#005C55] underline underline-offset-4"
                >
                  try again
                </button>.
              </p>

            </div>
          ) : (

            <form onSubmit={submit} className="flex flex-col gap-5">

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              <label className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-[#466460]">
                  Email
                </span>

                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${inputCls} w-full rounded-lg border border-[#BDC9C6] bg-white px-4 py-3 text-sm text-[#183B37] placeholder:text-[#81938F] focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]`}
                />
              </label>

              <Button
                type="submit"
                disabled={busy}
                className="mt-1 w-full justify-center rounded-lg bg-[#005C55] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0F766E] disabled:opacity-60"
              >
                {busy ? "Sending..." : "Send reset link"}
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

      <div className="relative z-10 h-16 shrink-0 md:h-24" />

    </div>
  );
}
