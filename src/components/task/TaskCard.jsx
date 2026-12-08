import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export function TaskCard({ tarefa, onEditar, onExcluir, onArquivar, onRestaurar, onDetalhes, isArchivedView }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: tarefa.id });
  const responsaveis = Array.isArray(tarefa.assigneeEmails) && tarefa.assigneeEmails.length
    ? tarefa.assigneeEmails
    : tarefa.assigneeEmail ? [tarefa.assigneeEmail] : [];

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  const handleActionClick = (e, action) => {
    e.stopPropagation();
    action();
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <div className={`
        bg-white p-4 rounded-lg border transition-all duration-200 relative group
        ${isDragging ? 'shadow-2xl border-red-400 rotate-3 scale-105 cursor-grabbing' : 'shadow-sm border-gray-200 hover:border-gray-300 hover:shadow-md cursor-grab'}
        ${tarefa.status === 'Concluída' ? 'opacity-70' : ''}
      `}>
        {/* Botões de Ação */}
        {!isDragging && (
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 bg-white/90 p-1 rounded-md shadow-sm z-10">
            {!isArchivedView ? (
              <>
                <button onClick={(e) => handleActionClick(e, () => onDetalhes(tarefa))} className="text-gray-400 hover:text-purple-600 p-1" title="Criar Subtarefa" aria-label="Criar Subtarefa">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>
                </button>
                <button onClick={(e) => handleActionClick(e, () => onEditar(tarefa))} className="text-gray-400 hover:text-blue-600 p-1" title="Editar">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                </button>
                <button onClick={(e) => handleActionClick(e, () => onArquivar(tarefa.id))} className="text-gray-400 hover:text-orange-600 p-1" title="Arquivar">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path></svg>
                </button>
              </>
            ) : (
              <button onClick={(e) => handleActionClick(e, () => onRestaurar(tarefa.id))} className="text-gray-400 hover:text-green-600 p-1" title="Restaurar">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
              </button>
            )}
            <button onClick={(e) => handleActionClick(e, () => onExcluir(tarefa.id))} className="text-gray-400 hover:text-red-600 p-1" title="Excluir">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
        )}

        <div className="pr-16 mb-2">
          <h4 className={`text-base font-bold text-gray-900 leading-tight ${tarefa.status === 'Concluída' ? 'line-through text-gray-500' : ''}`}>
            {tarefa.titulo}
          </h4>
        </div>

        <div className="mb-4">
          <span className={`text-[10px] font-bold px-2 py-1 rounded-sm uppercase tracking-wider ${tarefa.tagColor || 'bg-gray-100 text-gray-700'}`}>
            {tarefa.tag || "GERAL"}
          </span>
        </div>

        {tarefa.subtaskCount > 0 && (
          <div className="mb-3" aria-label={`${tarefa.completedSubtaskCount} de ${tarefa.subtaskCount} subtarefas concluídas`}>
            <div className="flex justify-between text-[10px] text-gray-500 mb-1">
              <span>Subtarefas</span>
              <span>{tarefa.completedSubtaskCount}/{tarefa.subtaskCount}</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 transition-all"
                style={{ width: `${(tarefa.completedSubtaskCount / tarefa.subtaskCount) * 100}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex justify-between items-center text-xs">
          <div className="flex items-center gap-2">
            {responsaveis.length > 0 ? (
              <div className="flex items-center" aria-label={`Responsáveis: ${responsaveis.join(", ")}`}>
                {responsaveis.slice(0, 3).map((email, index) => {
                  const nome = tarefa.assigneeUsernames?.[index] || email;
                  const foto = tarefa.assigneeProfileImages?.[index];
                  const avatarClass = `h-6 w-6 rounded-full border-2 border-white object-cover ${index ? "-ml-2" : ""}`;

                  return foto ? (
                    <img
                      key={email}
                      src={foto}
                      alt=""
                      title={nome}
                      className={avatarClass}
                    />
                  ) : (
                    <span
                      key={email}
                      title={nome}
                      className={`flex ${avatarClass} items-center justify-center ${index % 2 ? "bg-indigo-500" : "bg-blue-600"} text-[10px] font-bold text-white`}
                    >
                      {nome.trim().charAt(0).toUpperCase()}
                    </span>
                  );
                })}
                {responsaveis.length > 3 && (
                  <span
                    title={responsaveis.slice(3).join(", ")}
                    className="-ml-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-slate-200 text-[9px] font-bold text-slate-700"
                  >
                    +{responsaveis.length - 3}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-gray-400 text-[10px] italic">Sem responsável</span>
            )}
          </div>

          <div className="flex items-center gap-2 text-gray-500">
            <span className="flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
              {tarefa.data || "Sem data"}
            </span>
            <span className={`px-2 py-0.5 rounded-sm font-bold text-[10px] ${tarefa.prioColor || 'bg-gray-100 text-gray-700'}`}>
              {tarefa.prioridade || "MÉDIA"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}