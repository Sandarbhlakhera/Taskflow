import { useOutletContext } from "react-router-dom";
import { api } from "../api/api";
import { Button } from "../components/ui";

export default function Notifications() {
  const { notes, reloadNotes } = useOutletContext();

  const mark = async (id) => {
    try {
      await api.markRead(id);
      reloadNotes();
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-[#183B37] md:text-4xl">
            Notifications
          </h1>

          {notes.length > 0 && (
            <span className="rounded-full border border-[#BDC9C6]/60 bg-[#F1F4F3] px-3 py-1 text-xs font-medium text-[#466460]">
              {notes.length} notifications
            </span>
          )}
        </div>

        <Button
          variant="ghost"
          onClick={() => mark("all")}
          disabled={!notes.some((n) => !n.is_read)}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#BDC9C6] bg-white px-5 py-2.5 text-sm font-semibold text-[#183B37] hover:bg-[#F1F4F3] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true">✓✓</span>
          Mark all as read
        </Button>
      </section>

      <section aria-label="Notifications feed">
        <article className="rounded-xl border border-[#D9E5E2] bg-white p-5 shadow-sm md:p-6">

          {notes.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-[#BDC9C6] px-5 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F1F4F3] text-2xl text-[#005C55]">
                ♧
              </div>

              <div className="max-w-md space-y-2">
                <h2 className="text-lg font-bold text-[#183B37]">
                  You're all caught up
                </h2>

                <p className="text-sm leading-6 text-[#466460]">
                  Assignments and mentions will show up here.
                </p>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-[#D9E5E2]/70">
              {notes.map((n) => (
                <li
                  key={n.id}
                  className={`flex flex-col justify-between gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center ${
                    !n.read ? "bg-[#F7FAF8]/70" : ""
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm ${
                        n.read
                          ? "bg-[#F1F4F3] text-[#81938F]"
                          : "bg-[#C5E6E1] text-[#005C55]"
                      }`}
                    >
                      {n.read ? "✓" : "●"}
                    </span>

                    <div className="min-w-0">
                      <p
                        className={`text-sm leading-6 ${
                          n.read
                            ? "font-normal text-[#466460]"
                            : "font-semibold text-[#183B37]"
                        }`}
                      >
                        {n.message}
                      </p>

                      <p className="mt-1 text-xs text-[#81938F]">
                        {n.read ? "Read" : "Unread"}
                      </p>
                    </div>
                  </div>

                  {!n.read && (
                    <Button
                      variant="ghost"
                      onClick={() => mark(n.id)}
                      className="self-start rounded-full border border-[#BDC9C6] bg-white px-4 py-2 text-xs font-semibold text-[#005C55] hover:bg-[#F1F4F3] sm:self-center"
                    >
                      Mark as read
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </div>
  );
}
