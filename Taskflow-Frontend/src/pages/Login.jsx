import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Button, inputCls } from "../components/ui";
import loginBanner from '../assets/Login.webp';
import TaskflowLogo from '../assets/TaskFlowIcon.webp';

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      await login(email, password);
      nav("/");
    } catch (err) {
      setError(err.message);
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
          src={loginBanner}
          alt="login Banner"
          className="h-auto w-full max-w-[1600px] object-cover object-bottom"
        />
      </div>

\      <header className="relative z-10 mx-auto grid w-full max-w-[1360px] grid-cols-3 items-center px-4 py-5 md:px-6">

        <div className="flex items-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#466460] transition hover:text-[#005C55]"
          >
            <span className="text-lg"></span>
          </Link>
        </div>

        <Link
          to="/"
          className="flex items-center justify-center gap-2"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F766E] text-white shadow-sm">
            <img src={TaskflowLogo}/>
          </span>
          <span className="text-lg font-semibold tracking-tight text-[#181C1C]">
            TaskFlow
          </span>
        </Link>


        <div className="flex justify-end">
          <span className="hidden text-xs font-medium text-[#466460] sm:inline">
            Workspace
          </span>
        </div>

      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        <section
          aria-label="Log in"
          className="flex w-full max-w-[400px] flex-col gap-6 rounded-xl border border-[#BDC9C6]/60 bg-white p-6 shadow-md md:p-8"
        >

          <div className="space-y-1">
            <h1 className="text-[22px] font-semibold leading-7 tracking-tight text-[#181C1C]">
              Log in to TaskFlow
            </h1>
            <p className="text-sm text-[#466460]">
              Log in to your workspace.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <form onSubmit={submit} className="flex flex-col gap-4">

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#466460]">
                Email
              </span>

              <input
                type="email"
                name="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="Enter your email"
                className={`${inputCls} w-full rounded-lg border border-[#BDC9C6]/80 bg-white px-4 py-2.5 text-sm text-[#181C1C] placeholder:text-[#6E7977] transition focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]`}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#466460]">
                Password
              </span>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className={`${inputCls} w-full rounded-lg border border-[#BDC9C6]/80 bg-white py-2.5 pl-4 pr-12 text-sm text-[#181C1C] placeholder:text-[#6E7977] transition focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#466460] transition hover:bg-[#F1F4F3] hover:text-[#181C1C]"
                >
                  {showPassword ? "◉" : "◎"}
                </button>
              </div>
            </label>
            <p className="text-right text-sm"><Link to="/forgot-password" className="font-semibold text-brand underline">Forgot password?</Link></p>

            <Button
              type="submit"
              disabled={busy}
              className="mt-1 !w-full !rounded-lg !bg-[#005C55] py-2.5 text-sm font-semibold text-white hover:!bg-[#0F766E]"
            >
              {busy ? "Logging in..." : "Log in"}
            </Button>
          </form>

          <p className="text-center text-xs text-[#466460]">
            New here?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#005C55] underline underline-offset-4 transition hover:text-[#0F766E]"
            >
              Create an account
            </Link>
          </p>
        </section>
      </main>

      <div className="relative z-10 h-16 shrink-0 md:h-24" aria-hidden="true" />
    </div>
  );
}
