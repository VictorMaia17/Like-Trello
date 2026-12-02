import { useId } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function formatarData(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  });
}

function AtividadeTooltip({ active, payload }) {
  const activity = payload?.[0]?.payload;
  if (!active || !activity) return null;

  return (
    <div className="min-w-44 rounded-2xl border border-slate-200/80 bg-white/95 p-3 shadow-xl shadow-slate-900/10 backdrop-blur">
      <p className="mb-2 text-xs font-semibold capitalize text-slate-500">{formatarData(activity.date)}</p>
      <p className="flex items-center justify-between gap-5 text-sm font-semibold text-slate-800">
        <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-rose-500" />Criadas</span>
        <span>{activity.created}</span>
      </p>
      <p className="mt-1 flex items-center justify-between gap-5 text-sm font-semibold text-slate-800">
        <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Concluídas</span>
        <span>{activity.completed}</span>
      </p>
      <p className="mt-2 border-t border-slate-100 pt-2 text-xs text-slate-500">Clique nas barras para ver as tarefas</p>
    </div>
  );
}

function ListaAtividades({ title, activities, emptyMessage, color, marker }) {
  return (
    <section className="min-w-0 rounded-2xl border border-slate-100 bg-white/90 p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h4 className="flex items-center gap-2 font-semibold text-slate-800">
          <span className={`h-2 w-2 rounded-full ${marker}`} />
          {title}
        </h4>
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${color}`}>
          {activities.length}
        </span>
      </div>
      {activities.length === 0 ? (
        <p className="py-3 text-sm text-slate-400">{emptyMessage}</p>
      ) : (
        <ul className="max-h-48 space-y-2 overflow-y-auto pr-1">
          {activities.map((activity) => (
            <li key={activity.id} className="rounded-xl bg-slate-50 px-3 py-2.5 transition-colors hover:bg-slate-100">
              <p className="truncate text-sm font-medium text-slate-800">{activity.title}</p>
              <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="truncate">{activity.projectName}</span>
                <time dateTime={activity.occurredAt} className="shrink-0">
                  {activity.occurredAt
                    ? new Date(activity.occurredAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
                    : ""}
                </time>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function GraficoAtividadeSemanal({
  data = [],
  selectedDate,
  onSelectActivity,
  onCloseActivity,
  details,
  detailsLoading = false,
  detailsError = "",
  onRetryDetails,
}) {
  const gradientId = useId().replace(/:/g, "");
  const selectedActivity = data.find((activity) => activity.date === selectedDate);
  const totais = data.reduce((result, activity) => ({
    created: result.created + Number(activity.created || 0),
    completed: result.completed + Number(activity.completed || 0),
  }), { created: 0, completed: 0 });
  const totalActivities = totais.created + totais.completed;

  const selecionarDia = (chartState) => {
    const activeIndex = chartState?.activeTooltipIndex ?? chartState?.activeIndex;
    const index = typeof activeIndex === "number" ? activeIndex : Number(activeIndex);
    const activity = Number.isInteger(index)
      ? data[index]
      : data.find((item) => String(item.name) === String(chartState?.activeLabel));
    if (activity?.date) onSelectActivity?.(activity);
  };

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M4 19V5m0 14h16M8 15v-4m4 4V7m4 8v-6m4 6V9" />
              </svg>
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-rose-600">Atividade semanal</p>
              <h3 className="mt-0.5 text-lg font-bold tracking-tight text-slate-800">Últimos 7 dias</h3>
              <p className="mt-0.5 text-sm text-slate-500">
                {totalActivities === 0
                  ? "As atividades aparecerão aqui conforme sua equipe avança."
                  : `${totalActivities} atividades registradas`}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="min-w-24 rounded-xl border border-rose-100 bg-rose-50/70 px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-wide text-rose-600">Criadas</p>
              <p className="mt-0.5 text-xl font-bold tabular-nums text-slate-800">{totais.created}</p>
            </div>
            <div className="min-w-24 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">Concluídas</p>
              <p className="mt-0.5 text-xl font-bold tabular-nums text-slate-800">{totais.completed}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="rounded-2xl border border-slate-100 bg-gradient-to-b from-slate-50/90 to-white p-3 sm:p-4">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-rose-500" />Criadas</span>
            <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Concluídas</span>
          </div>
          <span className="text-[11px] text-slate-400">Selecione um dia para explorar</span>
        </div>
        <div className="weekly-activity-chart h-[235px] w-full" aria-label="Gráfico de tarefas criadas e concluídas na semana">
          {data.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-xl text-center">
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M4 19V5m0 14h16M8 15v-4m4 4V7m4 8v-6m4 6V9" />
                </svg>
              </span>
              <p className="font-semibold text-slate-700">Sem dados de atividade</p>
              <p className="mt-1 text-sm text-slate-400">Tente novamente quando houver dados disponíveis.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 14, right: 6, left: -22, bottom: 0 }}
                barCategoryGap="32%"
                barGap={5}
                onClick={selecionarDia}
              >
                <defs>
                  <linearGradient id={`${gradientId}-created`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fb7185" />
                    <stop offset="100%" stopColor="#e11d48" />
                  </linearGradient>
                  <linearGradient id={`${gradientId}-completed`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#e8edf5" strokeDasharray="3 5" vertical={false} />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#64748b", fontSize: 11, fontWeight: 600 }}
                  tickMargin={10}
                />
                <YAxis
                  allowDecimals={false}
                  domain={[0, "dataMax + 1"]}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 10 }}
                  width={28}
                />
                <Tooltip
                  content={<AtividadeTooltip />}
                  cursor={{ fill: "#e9eef8", radius: 8 }}
                  wrapperStyle={{ outline: "none", zIndex: 20 }}
                />
                <Bar
                  dataKey="created"
                  name="Criadas"
                  fill={`url(#${gradientId}-created)`}
                  radius={[7, 7, 3, 3]}
                  cursor="pointer"
                  isAnimationActive
                  animationDuration={850}
                  animationEasing="ease-out"
                >
                  {data.map((activity) => (
                    <Cell
                      key={`created-${activity.date}`}
                      fill={`url(#${gradientId}-created)`}
                      fillOpacity={!selectedDate || selectedDate === activity.date ? 1 : 0.35}
                    />
                  ))}
                </Bar>
                <Bar
                  dataKey="completed"
                  name="Concluídas"
                  fill={`url(#${gradientId}-completed)`}
                  radius={[7, 7, 3, 3]}
                  cursor="pointer"
                  isAnimationActive
                  animationDuration={950}
                  animationEasing="ease-out"
                >
                  {data.map((activity) => (
                    <Cell
                      key={`completed-${activity.date}`}
                      fill={`url(#${gradientId}-completed)`}
                      fillOpacity={!selectedDate || selectedDate === activity.date ? 1 : 0.35}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {selectedActivity && (
        <section className="dashboard-detail-enter overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-rose-50/60 p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-500">Detalhes do dia</p>
              <h3 className="mt-1 text-lg font-bold capitalize text-slate-800">
                {formatarData(selectedActivity.date)}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {selectedActivity.created} criadas · {selectedActivity.completed} concluídas
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseActivity}
              aria-label="Fechar detalhes das atividades"
              className="rounded-full border border-slate-200 bg-white p-2 text-slate-500 transition hover:rotate-90 hover:border-indigo-200 hover:text-indigo-600"
            >
              <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M4.293 4.293a1 1 0 0 1 1.414 0L10 8.586l4.293-4.293a1 1 0 1 1 1.414 1.414L11.414 10l4.293 4.293a1 1 0 0 1-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 0 1-1.414-1.414L8.586 10 4.293 5.707a1 1 0 0 1 0-1.414Z" />
              </svg>
            </button>
          </div>

          {detailsLoading ? (
            <div className="flex items-center justify-center gap-3 rounded-xl bg-white/80 py-8 text-sm text-slate-500">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-500" />
              Carregando atividades...
            </div>
          ) : detailsError ? (
            <div role="alert" className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
              <span>{detailsError}</span>
              <button type="button" onClick={onRetryDetails} className="ml-3 font-semibold underline underline-offset-2">
                Tentar novamente
              </button>
            </div>
          ) : details ? (
            <div className="grid gap-3 md:grid-cols-2">
              <ListaAtividades
                title="Tarefas criadas"
                activities={details.created}
                emptyMessage="Nenhuma tarefa foi criada neste dia."
                color="bg-rose-100 text-rose-700"
                marker="bg-rose-500"
              />
              <ListaAtividades
                title="Tarefas concluídas"
                activities={details.completed}
                emptyMessage="Nenhuma tarefa foi concluída neste dia."
                color="bg-emerald-100 text-emerald-700"
                marker="bg-emerald-500"
              />
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
}
