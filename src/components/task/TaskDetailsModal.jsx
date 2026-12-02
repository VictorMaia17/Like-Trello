import { useCallback, useEffect, useState } from "react";
import api from "../../services/api";
import { useToast } from "../../hooks/useToast";

export default function TaskDetailsModal({ tarefa, onClose, onUpdated }) {
  const [subtarefas, setSubtarefas] = useState([]);
  const [novaSubtarefa, setNovaSubtarefa] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const { showToast } = useToast();

  const buscarSubtarefas = useCallback(() => api.get(`/subtasks/task/${tarefa.id}`), [tarefa.id]);

  const carregarSubtarefas = useCallback(async () => {
    const response = await buscarSubtarefas();
    setSubtarefas(response.data);
  }, [buscarSubtarefas]);

  useEffect(() => {
    let active = true;
    buscarSubtarefas()
      .then((response) => {
        if (active) setSubtarefas(response.data);
      })
      .catch((error) => {
        console.error("Erro ao carregar subtarefas:", error);
        if (active) showToast("Não foi possível carregar as subtarefas.", "error");
      })
      .finally(() => {
        if (active) setCarregando(false);
      });

    return () => { active = false; };
  }, [buscarSubtarefas, showToast]);

  const recarregarSubtarefas = async () => {
    try {
      await carregarSubtarefas();
    } catch (error) {
      console.error("Erro ao atualizar subtarefas:", error);
      showToast("Não foi possível atualizar as subtarefas.", "error");
    }
  };

  const handleAdicionar = async (event) => {
    event.preventDefault();
    const texto = novaSubtarefa.trim();
    if (!texto) return;

    setSalvando(true);
    try {
      await api.post("/subtasks", { taskID: tarefa.id, texto });
      setNovaSubtarefa("");
      await recarregarSubtarefas();
      onUpdated();
    } catch (error) {
      console.error("Erro ao adicionar subtarefa:", error);
      showToast(error.response?.data?.message || "Não foi possível adicionar a subtarefa.", "error");
    } finally {
      setSalvando(false);
    }
  };

  const handleAlternar = async (subtarefaId) => {
    try {
      await api.patch(`/subtasks/${subtarefaId}/toggle`);
      await recarregarSubtarefas();
      onUpdated();
    } catch (error) {
      console.error("Erro ao atualizar subtarefa:", error);
      showToast("Não foi possível atualizar a subtarefa.", "error");
    }
  };

  const handleExcluir = async (subtarefaId) => {
    try {
      await api.delete(`/subtasks/${subtarefaId}`);
      await recarregarSubtarefas();
      onUpdated();
    } catch (error) {
      console.error("Erro ao excluir subtarefa:", error);
      showToast("Não foi possível excluir a subtarefa.", "error");
    }
  };

  const concluidas = subtarefas.filter((subtarefa) => subtarefa.status).length;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-details-title"
        className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 id="task-details-title" className="text-lg font-bold text-gray-800">{tarefa.titulo}</h2>
            <p className="text-sm text-gray-500 mt-1">
              Checklist: {concluidas}/{subtarefas.length} concluídas
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-800" aria-label="Fechar">
            ×
          </button>
        </div>

        <form onSubmit={handleAdicionar} className="flex gap-2 mb-4">
          <input
            value={novaSubtarefa}
            onChange={(event) => setNovaSubtarefa(event.target.value)}
            placeholder="Nova subtarefa"
            className="min-w-0 flex-1 border border-gray-300 rounded-lg p-2"
            maxLength={500}
          />
          <button
            type="submit"
            disabled={salvando || !novaSubtarefa.trim()}
            className="bg-red-600 disabled:opacity-50 text-white px-4 rounded-lg font-semibold"
          >
            Adicionar
          </button>
        </form>

        {carregando ? (
          <p className="text-sm text-gray-500 py-4">Carregando checklist...</p>
        ) : subtarefas.length === 0 ? (
          <p className="text-sm text-gray-500 py-4">Ainda não há subtarefas.</p>
        ) : (
          <ul className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
            {subtarefas.map((subtarefa) => (
              <li key={subtarefa.id} className="flex items-center gap-3 py-3">
                <input
                  type="checkbox"
                  checked={subtarefa.status}
                  onChange={() => handleAlternar(subtarefa.id)}
                  aria-label={`Marcar ${subtarefa.texto} como concluída`}
                />
                <span className={`flex-1 text-sm ${subtarefa.status ? "line-through text-gray-400" : "text-gray-700"}`}>
                  {subtarefa.texto}
                </span>
                <button
                  type="button"
                  onClick={() => handleExcluir(subtarefa.id)}
                  className="text-xs text-red-600 hover:text-red-800"
                >
                  Excluir
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex justify-end mt-5">
          <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
            Fechar
          </button>
        </div>
      </section>
    </div>
  );
}
