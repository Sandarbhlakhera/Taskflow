import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { api, fileUrl } from '../api/api';
import { ErrorMsg, Spinner } from '../components/ui';
import NotificationIcon from '../assets/NotificationsIcon.webp';

const Chart = ({
  title,
  subtitle,
  data,
  x,
  y,
  color,
  unit = '',
  countLabel,
  domain,
}) => (
  <section className="flex min-w-0 flex-col rounded-2xl border border-[#D9E5E2] bg-white p-5 shadow-sm sm:p-6">

    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-[#181C1C]">
          {title}
        </h2>
        <p className="mt-1 text-sm text-[#6E7977]">
          {subtitle}
        </p>
      </div>

      <span className="rounded-full border border-[#D9E5E2] bg-[#F1F4F3] px-3 py-1 text-xs font-semibold text-[#466460]">
        {countLabel}
      </span>
    </div>

    <div className="h-64 w-full">
      {data.length ? (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 8, left: -18, bottom: 5 }}
          >
            <CartesianGrid
              vertical={false}
              stroke="#E5E9E7"
              strokeDasharray="4 4"
            />

            <XAxis
              dataKey={x}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6E7977', fontSize: 12 }}
              interval={0}
            />

            <YAxis
              allowDecimals={false}
              domain={domain}
              tickFormatter={(value) => `${value}${unit}`}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6E7977', fontSize: 12 }}
            />

            <Tooltip
              cursor={{ fill: '#F1F4F3' }}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #D9E5E2',
                boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
              }}
              formatter={(value) => [`${value}${unit}`, title]}
            />

            <Bar
              dataKey={y}
              fill={color}
              radius={[6, 6, 0, 0]}
              maxBarSize={55}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-[#6E7977]">
          No chart data available yet.
        </div>
      )}
    </div>

    <div className="mt-4 flex items-center justify-between border-t border-[#E5E9E7] pt-4">
      <div className="flex items-center gap-2 text-sm text-[#6E7977]">
        <span
          className="h-2.5 w-2.5 rounded-sm"
          style={{ backgroundColor: color }}
        />
        {title}
      </div>

      <span className="text-xs font-semibold text-[#466460]">
        {countLabel}
      </span>
    </div>
  </section>
);

export default function Dashboard() {
  const { wsId, setWsId, workspaces, user } = useOutletContext();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    setD(null);
    setErr('');

    api.dashboard(wsId, user.id)
      .then(setD)
      .catch((e) => setErr(e.message));
  }, [wsId, user.id]);

  useEffect(() => {
    load()
}, [load]);

  if (err) {
    return <ErrorMsg message={err} onRetry={load} />;
  }

  if (!d) {
    return <Spinner />;
  }

  const stats = [
    {
      label: 'Total projects',
      value: d.projects.total,
      icon: '▤',
      color: 'text-[#0F766E]',
      bg: 'bg-[#E0F2EF]',
    },
    {
      label: 'Active projects',
      value: d.projects.active,
      icon: '↗',
      color: 'text-[#0F766E]',
      bg: 'bg-[#E0F2EF]',
    },
    {
      label: 'Completed projects',
      value: d.projects.completed,
      icon: '✓',
      color: 'text-green-700',
      bg: 'bg-green-50',
    },
    {
      label: 'To do',
      value: d.tasks.pending,
      icon: '○',
      color: 'text-[#466460]',
      bg: 'bg-[#F1F4F3]',
    },
    {
      label: 'In progress',
      value: d.tasks.inProgress,
      icon: '◷',
      color: 'text-amber-700',
      bg: 'bg-amber-50',
    },
    {
      label: 'Completed tasks',
      value: d.tasks.completed,
      icon: '✓',
      color: 'text-green-700',
      bg: 'bg-green-50',
    },
    {
      label: 'Overdue tasks',
      value: d.tasks.overdue,
      icon: '!',
      color: 'text-red-700',
      bg: 'bg-red-50',
      hot: true,
    },
    {
      label: 'Assigned to me',
      value: d.mine,
      icon: '●',
      color: 'text-[#0F766E]',
      bg: 'bg-[#E0F2EF]',
    },
  ];

  const workloadData = d.workload.map((w) => ({
    ...w,
    name: w.name.split(' ')[0],
  }));

  return (
    <div className="min-h-full space-y-7 bg-[#F7FAF8]">

      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#0F766E]">
            Workspace overview
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-[#181C1C] sm:text-4xl">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-[#6E7977]">
            Here's an overview of your team's projects and tasks.
          </p>
        </div>

          
<div className="flex flex-wrap items-center justify-start gap-3 md:justify-end">

  {/* Workspace selector */}
  <div className="flex items-center gap-2">
    <label
      htmlFor="ws"
      className="whitespace-nowrap text-[11px] font-bold uppercase tracking-wider text-[#81938F]"
    >
      Workspace
    </label>

    <div className="relative w-48">
      <select
        id="ws"
        value={wsId ?? ""}
        onChange={(e) => setWsId(Number(e.target.value))}
        disabled={!workspaces?.length}
        className="w-full appearance-none rounded-xl border border-[#D9E5E2] bg-white px-3 py-3 pr-9 text-sm font-semibold text-[#183B37] outline-none transition focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/10"
      >
        {(workspaces || []).map((w) => (
          <option key={w.id} value={w.id}>
            {w.name}
          </option>
        ))}
      </select>

      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#81938F]">
        ▾
      </span>
    </div>
  </div>

  <Link
    to="/notifications"
    aria-label="View notifications"
    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D9E5E2] bg-white shadow-sm transition hover:border-[#0F766E] hover:bg-[#F1F4F3]"
  >
    <img
      src={NotificationIcon}
      alt=""
      className="h-5 w-5 object-contain"
    />
  </Link>

   <Link
    to="/profile"
    aria-label="View profile"
    className="inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D9E5E2] bg-white text-[#183B37] shadow-sm transition hover:border-[#0F766E] hover:bg-[#F1F4F3]"
  >
    {user?.avatarUrl ? (
      <img
        src={fileUrl(user.avatarUrl)}
        alt="Profile"
        className="h-full w-full rounded-full object-cover"
      />
    ) : (
      <span className="text-sm font-bold">
        {user?.name?.charAt(0)?.toUpperCase() || "U"}
      </span>
    )}
  </Link>

</div>

      </section>  

      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {stats.map((item) => (
          <article
            key={item.label}
            className="flex min-h-32 flex-col justify-between gap-5 rounded-2xl border border-[#D9E5E2] bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-medium text-[#6E7977]">
                {item.label}
              </h2>

              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg font-bold ${item.bg} ${item.color}`}
                aria-hidden="true"
              >
                {item.icon}
              </span>
            </div>

            <p
              className={`text-3xl font-bold tracking-tight tabular-nums ${
                item.hot && item.value > 0
                  ? 'text-red-600'
                  : 'text-[#181C1C]'
              }`}
            >
              {item.value}
            </p>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">

        <div className="lg:col-span-7">
          <Chart
            title="Project progress"
            subtitle="Completion rate across workspace projects"
            data={d.progress}
            x="name"
            y="percent"
            color="#0F766E"
            unit="%"
            domain={[0, 100]}
            countLabel={`${d.progress.length} projects`}
          />
        </div>

        <div className="lg:col-span-5">
          <Chart
            title="Open tasks per person"
            subtitle="Assigned open tasks across team members"
            data={workloadData}
            x="name"
            y="open"
            color="#9C573A"
            countLabel={`${d.workload.length} members`}
          />
        </div>

      </section>
    </div>
  );
}
