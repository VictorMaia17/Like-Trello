import { useMemo, useState } from "react";

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const toDateKey = (year, month, day) => `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

export default function CalendarioTarefas({ tarefas = [] }) {
  const hoje = new Date();
  const [mes, setMes] = useState(hoje.getMonth());
  const [ano, setAno] = useState(hoje.getFullYear());
  const [diaSelecionado, setDiaSelecionado] = useState(hoje.getDate());

  const tarefasPorDia = useMemo(() => tarefas.reduce((result, task) => {
    const dateKey = task.dueDate?.slice(0, 10);
    if (dateKey) result[dateKey] = [...(result[dateKey] || []), task];
    return result;
  }, {}), [tarefas]);

  const alterarMes = (delta) => {
    const nextDate = new Date(ano, mes + delta, 1);
    setAno(nextDate.getFullYear());
    setMes(nextDate.getMonth());
    setDiaSelecionado(1);
  };

  const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
  const dataSelecionada = toDateKey(ano, mes, diaSelecionado);
  const tarefasDoDia = tarefasPorDia[dataSelecionada] || [];

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-bold text-gray-800">Calendário de Entregas</h2>
        <div className="flex items-center gap-3 text-gray-600">
          <button type="button" onClick={() => alterarMes(-1)} className="p-1 hover:bg-gray-100 rounded font-bold" aria-label="Mês anterior">&lt;</button>
          <span className="text-sm font-bold min-w-[120px] text-center">{MESES[mes]} {ano}</span>
          <button type="button" onClick={() => alterarMes(1)} className="p-1 hover:bg-gray-100 rounded font-bold" aria-label="Próximo mês">&gt;</button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-2 gap-x-1 text-center text-sm">
        {DIAS_SEMANA.map((day) => <div key={day} className="text-gray-400 font-medium mb-2 text-xs">{day}</div>)}
        {Array.from({ length: primeiroDiaSemana }, (_, index) => <div key={`empty-${index}`} className="h-9" />)}
        {Array.from({ length: diasNoMes }, (_, index) => index + 1).map((day) => {
          const dateKey = toDateKey(ano, mes, day);
          const selected = day === diaSelecionado;
          const hasTasks = Boolean(tarefasPorDia[dateKey]?.length);
          return (
            <button
              type="button"
              key={day}
              onClick={() => setDiaSelecionado(day)}
              className={`relative flex justify-center items-center w-9 h-9 mx-auto rounded-full transition-all ${
                selected ? "bg-red-500 text-white font-bold shadow-md shadow-red-200"
                  : "text-gray-600 hover:bg-red-50 hover:text-red-500"
              }`}
              aria-label={`${day} de ${MESES[mes]}${hasTasks ? ", possui tarefas" : ""}`}
            >
              {day}
              {hasTasks && !selected && <span className="absolute bottom-1 w-1.5 h-1.5 bg-red-400 rounded-full" />}
            </button>
          );
        })}
      </div>

      <div className="mt-auto pt-6 border-t border-gray-100">
        <h4 className="font-bold text-gray-800 text-sm mb-3">
          Entregas para {diaSelecionado} de {MESES[mes]}
        </h4>
        {tarefasDoDia.length ? (
          <ul className="space-y-2 max-h-36 overflow-y-auto">
            {tarefasDoDia.map((task) => (
              <li key={task.id} className="flex items-start gap-2 text-sm text-gray-600 bg-gray-50 p-2 rounded-md border border-gray-100">
                <span className="w-2 h-2 mt-1.5 rounded-full bg-red-500 shrink-0" />
                <span><strong>{task.title}</strong>{task.projectName ? ` · ${task.projectName}` : ""}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-400 italic">Nenhuma tarefa com entrega neste dia.</p>
        )}
      </div>
    </div>
  );
}
