import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { TaskCard } from "../task/TaskCard.jsx";


export function KanbanColumn({ coluna, tarefas, onAdicionarTarefa, onEditar, onExcluir, onArquivar, onDetalhes }) {
  const { setNodeRef, isOver } = useDroppable({ id: coluna.id });

  return (
    <div className="bg-gray-100/50 rounded-xl w-80 flex-shrink-0 flex flex-col max-h-full border border-gray-200">
      <div className="p-4 flex justify-between items-center">
        <h3 className="font-bold text-gray-700 flex items-center gap-2">
          {coluna.name}
          <span className="bg-gray-200 text-gray-600 text-xs py-0.5 px-2 rounded-full">{tarefas.length}</span>
        </h3>
      </div>

      <SortableContext items={tarefas.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={`p-3 flex-1 overflow-y-auto space-y-3 min-h-[150px] transition-colors duration-200 ${isOver ? 'bg-red-50/50' : ''}`}
        >
          {tarefas.map(tarefa => (
            <TaskCard
              key={tarefa.id}
              tarefa={tarefa}
              onEditar={onEditar}
              onExcluir={onExcluir}
              onArquivar={onArquivar}
              onDetalhes={onDetalhes}
            />
          ))}
          <button
            onClick={() => onAdicionarTarefa(coluna)}
            className="w-full py-2 flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-gray-800 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-all mt-2"
          >
            + Adicionar Tarefa
          </button>
        </div>
      </SortableContext>
    </div>
  );
}