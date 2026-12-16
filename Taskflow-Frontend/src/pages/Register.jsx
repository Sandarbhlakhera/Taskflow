import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import { Button, inputCls } from "../components/ui";
import RegisterBanner from '../assets/RegisterBg.webp';
import TaskflowLogo from '../assets/TaskFlowIcon.webp';

export default function Register() {
  const { user, register } = useAuth();
  const nav = useNavigate();

  const [f, setF] = useState({
    name: "",
    email: "",
    password: "",
    workspaceName: "",
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (k) => (e) =>
    setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();

    if (f.password.length < 8) {
      return setError("Password must be at least 8 characters!");
    }

    setBusy(true);
    setError("");

    try {
      await register(f);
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
          src={RegisterBanner}
          alt="Register Background"
          className="h-auto w-full max-w-[1600px] object-cover object-bottom"
        />
      </div>

      <header className="relative z-10 mx-auto grid w-full max-w-[1360px] grid-cols-3 items-center px-4 py-5 md:px-6">

        <div>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#466460] transition hover:text-[#005C55]"
          >
            <span className="text-lg">←</span>
            Back
          </Link>
        </div>

        <Link
          to="/"
          className="flex items-center justify-center gap-2"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F766E] text-white shadow-sm">
            <img src={TaskflowLogo}/>
          </span>

          <span className="text-lg font-bold tracking-tight text-[#181C1C]">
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

        <section className="flex w-full max-w-[420px] flex-col gap-5 rounded-xl border border-[#BDC9C6]/60 bg-white p-6 shadow-md md:p-8">

          {/* Heading */}
          <div className="flex flex-col gap-1">
            <h1 className="text-[22px] font-semibold leading-7 tracking-tight text-[#181C1C]">
              Create your account
            </h1>

            <p className="text-sm leading-5 text-[#466460]">
              You will be the admin of your own workspace.
            </p>
          </div>

          <form onSubmit={submit} className="flex flex-col gap-4">

            {error && (
              <p
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#466460]">
                Full name
              </span>

              <input
                type="text"
                required
                value={f.name}
                onChange={set("name")}
                autoComplete="name"
                placeholder="Enter your full name"
                className={`${inputCls} w-full rounded-lg border border-[#BDC9C6] bg-white px-4 py-2.5 text-sm text-[#181C1C] placeholder:text-[#81938F] focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]`}
              />
            </label>

            {/* Email */}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#466460]">
                Email
              </span>

              <input
                type="email"
                required
                value={f.email}
                onChange={set("email")}
                autoComplete="email"
                placeholder="Enter your email"
                className={`${inputCls} w-full rounded-lg border border-[#BDC9C6] bg-white px-4 py-2.5 text-sm text-[#181C1C] placeholder:text-[#81938F] focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]`}
              />
            </label>

            <div className="flex flex-col gap-1.5">

              <label
                htmlFor="register-password"
                className="text-xs font-semibold text-[#466460]"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={72}
                  value={f.password}
                  onChange={set("password")}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  className={`${inputCls} w-full rounded-lg border border-[#BDC9C6] bg-white py-2.5 pl-4 pr-12 text-sm text-[#181C1C] placeholder:text-[#81938F] focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#466460] transition hover:bg-[#F1F4F3] hover:text-[#181C1C]"
                >
                  {showPassword ? "◎" : "◉"}
                </button>
              </div>

              <span className="text-xs text-[#466460]">
                At least 8 characters.
              </span>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#466460]">
                Workspace name
              </span>

              <input
                type="text"
                required
                value={f.workspaceName}
                onChange={set("workspaceName")}
                placeholder="For example: Product Team"
                className={`${inputCls} w-full rounded-lg border border-[#BDC9C6] bg-white px-4 py-2.5 text-sm text-[#181C1C] placeholder:text-[#81938F] focus:border-[#005C55] focus:ring-1 focus:ring-[#005C55]`}
              />
            </label>

            <Button
              disabled={busy}
              className="mt-1 w-full rounded-lg bg-[#005C55] py-2.5 text-sm font-semibold text-white transition hover:bg-[#0F766E]"
            >
              {busy ? "Creating account…" : "Create account"}
            </Button>

          </form>

          <p className="text-center text-xs text-[#466460]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#005C55] underline underline-offset-4 transition hover:text-[#0F766E]"
            >
              Log in
            </Link>
          </p>

        </section>
      </main>

      <div className="relative z-10 h-12 shrink-0 md:h-16" />

    </div>
  );
}
