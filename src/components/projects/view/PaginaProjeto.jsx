import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import api from "../../../services/api";
import { useToast } from "../../../hooks/useToast";
import { searchUserByEmail } from "../../../services/userService";
import ProjectMembersModal from "./ProjectMembersModal";
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { KanbanColumn } from "../KanbanColumn.jsx";
import { TaskCard } from "../../task/TaskCard.jsx";
import TaskDetailsModal from "../../task/TaskDetailsModal.jsx";

const priorityMap = { ALTA: "HIGH", "MÉDIA": "MEDIUM", BAIXA: "LOW" };

function formatarTarefa(task) {
  const dateInput = task.dueDate ? task.dueDate.slice(0, 10) : "";
  const assigneeEmails = Array.isArray(task.assigneeEmails) && task.assigneeEmails.length
    ? task.assigneeEmails
    : task.assigneeEmail ? [task.assigneeEmail] : [];
  const assigneeUsernames = Array.isArray(task.assigneeUsernames) && task.assigneeUsernames.length
    ? task.assigneeUsernames
    : assigneeEmails;

  return {
    id: task.id,
    taskGroupId: task.taskGroupId,
    boardId: task.boardId,
    titulo: task.title || task.titulo,
    descricao: task.description || "",
    status: task.status,
    tag: task.tag || "GERAL",
    prioridade: task.priority === "MEDIUM" ? "MÉDIA"
      : task.priority === "HIGH" ? "ALTA"
        : task.priority === "LOW" ? "BAIXA" : (task.priority || "MÉDIA"),
    dataInput: dateInput,
    data: dateInput
      ? new Date(`${dateInput}T12:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
      : "Sem data",
    assigneeEmail: assigneeEmails[0] || task.assigneeEmail || "",
    assigneeEmails,
    assigneeUsernames,
    assigneeProfileImages: Array.isArray(task.assigneeProfileImages) ? task.assigneeProfileImages : [],
    isArchived: Boolean(task.isArchived),
    subtaskCount: task.subtaskCount || 0,
    completedSubtaskCount: task.completedSubtaskCount || 0,
    tagColor: "bg-blue-100 text-blue-700",
    prioColor: task.priority === "HIGH" || task.priority === "ALTA"
      ? "bg-red-100 text-red-700"
      : task.priority === "LOW" || task.priority === "BAIXA"
        ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700",
  };
}

export default function PaginaProjeto() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [abaAtiva, setAbaAtiva] = useState("quadro");
  const [tarefas, setTarefas] = useState([]);
  const [colunas, setColunas] = useState([]);
  const [boardId, setBoardId] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [tarefaAtiva, setTarefaAtiva] = useState(null);
  const [tarefaDetalhada, setTarefaDetalhada] = useState(null);
  const [nomeProjeto, setNomeProjeto] = useState("Carregando...");
  const [projectRole, setProjectRole] = useState("");
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tarefaEditandoId, setTarefaEditandoId] = useState(null);
  const [novaTarefa, setNovaTarefa] = useState({
    titulo: "",
    descricao: "",
    tag: "GERAL",
    prioridade: "MÉDIA",
    taskGroupId: "",
    data: "",
    assigneeEmail: "",
    assigneeEmails: [],
  });
  const [emailResponsavel, setEmailResponsavel] = useState("");
  const [validandoResponsavel, setValidandoResponsavel] = useState(false);

  const carregarTarefas = useCallback(async () => {
    const response = await api.get(`/projects/${id}/task`);
    setTarefas(response.data.map(formatarTarefa));
  }, [id]);

  useEffect(() => {
    let active = true;
    const buscarDados = async () => {
      setCarregando(true);
      try {
        const [projectResponse, boardsResponse, tasksResponse] = await Promise.all([
          api.get(`/projects/${id}`),
          api.get(`/boards/project/${id}`),
          api.get(`/projects/${id}/task`),
        ]);
        if (!active) return;

        setNomeProjeto(projectResponse.data.name || projectResponse.data.nome || "Projeto");
        setProjectRole(projectResponse.data.role || "");
        setTarefas(tasksResponse.data.map(formatarTarefa));

        const boardsData = boardsResponse.data;
        const boards = Array.isArray(boardsData) ? boardsData : (boardsData.boards || []);
        const board = boards.find((item) => !item.isArchived);
        if (!board) {
          setColunas([]);
          setBoardId(null);
          return;
        }

        setBoardId(board.id);
        const columnsResponse = await api.get(`/task_group/board/${board.id}`);
        if (active) {
          setColunas(columnsResponse.data.map((column) => ({
            id: column.id,
            name: column.name,
            boardId: column.boardId,
          })));
        }
      } catch (error) {
        console.error("Erro ao carregar dados do projeto:", error);
        if (active) showToast("Não foi possível carregar o quadro do projeto.", "error");
      } finally {
        if (active) setCarregando(false);
      }
    };

    if (id) buscarDados();
    return () => { active = false; };
  }, [id, showToast]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const abrirModalNovaTarefa = (coluna = colunas[0]) => {
    setTarefaEditandoId(null);
    setNovaTarefa({
      titulo: "",
      descricao: "",
      tag: "GERAL",
      prioridade: "MÉDIA",
      taskGroupId: coluna?.id || "",
      data: "",
      assigneeEmail: "",
      assigneeEmails: [],
    });
    setEmailResponsavel("");
    setIsModalOpen(true);
  };

  const abrirModalEditarTarefa = (tarefa) => {
    setTarefaEditandoId(tarefa.id);
    setNovaTarefa({
      titulo: tarefa.titulo,
      descricao: tarefa.descricao,
      tag: tarefa.tag,
      prioridade: tarefa.prioridade,
      taskGroupId: tarefa.taskGroupId,
      data: tarefa.dataInput,
      assigneeEmail: tarefa.assigneeEmail,
      assigneeEmails: tarefa.assigneeEmails,
    });
    setEmailResponsavel("");
    setIsModalOpen(true);
  };

  const handleAdicionarResponsavel = async () => {
    const email = emailResponsavel.trim();
    if (!email || validandoResponsavel) return;

    setValidandoResponsavel(true);
    try {
      const usuario = await searchUserByEmail(email);
      if (!usuario?.id || !usuario.email) {
        showToast("Usuário não encontrado no banco de dados.", "error");
        return;
      }

      if (novaTarefa.assigneeEmails.some(
        (assignee) => assignee.toLowerCase() === usuario.email.toLowerCase(),
      )) {
        showToast("Este usuário já está atribuído à tarefa.", "error");
        return;
      }

      setNovaTarefa((current) => ({
        ...current,
        assigneeEmails: [...current.assigneeEmails, usuario.email],
      }));
      setEmailResponsavel("");
    } catch (error) {
      console.error("Erro ao buscar usuário para atribuição:", error);
      showToast(error.response?.status === 404
        ? "Usuário não encontrado no banco de dados."
        : "Não foi possível validar o usuário.", "error");
    } finally {
      setValidandoResponsavel(false);
    }
  };

  const handleRemoverResponsavel = (email) => {
    setNovaTarefa((current) => ({
      ...current,
      assigneeEmails: current.assigneeEmails.filter(
        (assignee) => assignee.toLowerCase() !== email.toLowerCase(),
      ),
    }));
  };

  const handleSalvarTarefa = async (event) => {
    event.preventDefault();
    if (!novaTarefa.titulo.trim()) return;

    const coluna = colunas.find((item) => item.id === novaTarefa.taskGroupId);
    const payload = {
      title: novaTarefa.titulo.trim(),
      description: novaTarefa.descricao.trim() || null,
      status: coluna?.name,
      taskGroupId: novaTarefa.taskGroupId || null,
      boardId: boardId || null,
      tag: novaTarefa.tag.trim() || "GERAL",
      priority: priorityMap[novaTarefa.prioridade] || "MEDIUM",
      dueDate: novaTarefa.data ? `${novaTarefa.data}T12:00:00` : null,
      projectId: id,
      position: 0,
      assigneeEmail: novaTarefa.assigneeEmails[0] || null,
      assigneeEmails: novaTarefa.assigneeEmails,
    };

    try {
      if (tarefaEditandoId) {
        await api.put(`/task/${tarefaEditandoId}`, payload);
      } else {
        await api.post("/task", payload);
      }
      await carregarTarefas();
      setIsModalOpen(false);
    } catch (error) {
      console.error("Erro ao salvar tarefa:", error);
      const errorMessage = error.response?.data?.message || error.response?.data;
      if (error.response?.status === 400 && String(errorMessage).toLowerCase().includes("usuário não encontrado")) {
        showToast("Usuário não encontrado.", "error");
      } else {
        showToast(typeof errorMessage === "string" ? errorMessage : "Erro ao salvar a tarefa.", "error");
      }
    }
  };

  const handleDeletarTarefa = async (taskId) => {
    if (!window.confirm("Excluir esta tarefa permanentemente?")) return;
    try {
      await api.delete(`/task/${taskId}`);
      setTarefas((current) => current.filter((task) => task.id !== taskId));
    } catch (error) {
      console.error("Erro ao excluir tarefa:", error);
      showToast("Não foi possível excluir a tarefa.", "error");
    }
  };

  const handleArquivarTarefa = async (taskId) => {
    try {
      await api.patch(`/task/${taskId}/archived`);
      setTarefas((current) => current.map((task) => (
        task.id === taskId ? { ...task, isArchived: true } : task
      )));
    } catch (error) {
      console.error("Erro ao arquivar tarefa:", error);
      showToast("Não foi possível arquivar a tarefa.", "error");
    }
  };

  const handleRestaurarTarefa = async (taskId) => {
    try {
      await api.patch(`/task/${taskId}/activate`);
      setTarefas((current) => current.map((task) => (
        task.id === taskId ? { ...task, isArchived: false } : task
      )));
    } catch (error) {
      console.error("Erro ao restaurar tarefa:", error);
      showToast("Não foi possível restaurar a tarefa.", "error");
    }
  };

  const handleDeletarProjeto = async () => {
    if (!window.confirm("Excluir este projeto?")) return;
    try {
      await api.delete(`/projects/${id}`);
      navigate("/dashboard");
    } catch (error) {
      console.error("Erro ao excluir projeto:", error);
      showToast("Erro ao excluir o projeto.", "error");
    }
  };

  const handleDragStart = (event) => {
    setTarefaAtiva(tarefas.find((task) => task.id === event.active.id) || null);
  };

  const handleDragEnd = async (event) => {
    setTarefaAtiva(null);
    const { active, over } = event;
    if (!over) return;

    const draggedTask = tarefas.find((task) => task.id === active.id);
    const targetColumn = colunas.find((column) => column.id === over.id);
    const targetTask = tarefas.find((task) => task.id === over.id);
    const nextTaskGroupId = targetColumn?.id || targetTask?.taskGroupId;
    const nextColumn = colunas.find((column) => column.id === nextTaskGroupId);
    if (!draggedTask || !nextColumn || draggedTask.taskGroupId === nextColumn.id) return;

    setTarefas((current) => current.map((task) => (
      task.id === draggedTask.id
        ? { ...task, taskGroupId: nextColumn.id, status: nextColumn.name }
        : task
    )));

    try {
      await api.patch(`/task/${draggedTask.id}/move`, { taskGroupId: nextColumn.id });
    } catch (error) {
      console.error("Erro ao persistir a coluna da tarefa:", error);
      showToast("Não foi possível mover a tarefa. O quadro será atualizado.", "error");
      try {
        await carregarTarefas();
      } catch (reloadError) {
        console.error("Erro ao recarregar tarefas após falha ao mover:", reloadError);
      }
    }
  };

  const tarefasAtivas = tarefas.filter((task) => !task.isArchived);
  const tarefasArquivadas = tarefas.filter((task) => task.isArchived);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {showMembersModal && (
        <ProjectMembersModal projectId={id} onClose={() => setShowMembersModal(false)} />
      )}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              {tarefaEditandoId ? "Editar Tarefa" : "Criar Nova Tarefa"}
            </h2>
            <form onSubmit={handleSalvarTarefa} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Título da Tarefa</label>
                <input
                  type="text"
                  required
                  value={novaTarefa.titulo}
                  onChange={(event) => setNovaTarefa({ ...novaTarefa, titulo: event.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-red-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                <textarea
                  value={novaTarefa.descricao}
                  onChange={(event) => setNovaTarefa({ ...novaTarefa, descricao: event.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2 outline-none"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tag</label>
                  <input
                    type="text"
                    maxLength={50}
                    placeholder="Ex.: DEV, urgente, revisão"
                    value={novaTarefa.tag}
                    onChange={(event) => setNovaTarefa({ ...novaTarefa, tag: event.target.value })}
                    className="w-full border border-gray-300 rounded-lg p-2 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prioridade</label>
                  <select value={novaTarefa.prioridade} onChange={(event) => setNovaTarefa({ ...novaTarefa, prioridade: event.target.value })} className="w-full border border-gray-300 rounded-lg p-2 outline-none bg-white">
                    <option value="BAIXA">BAIXA</option><option value="MÉDIA">MÉDIA</option><option value="ALTA">ALTA</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data de Entrega</label>
                <input type="date" value={novaTarefa.data} onChange={(event) => setNovaTarefa({ ...novaTarefa, data: event.target.value })} className="w-full border border-gray-300 rounded-lg p-2 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Responsáveis</label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    placeholder="Digite o e-mail cadastrado"
                    value={emailResponsavel}
                    onChange={(event) => setEmailResponsavel(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        handleAdicionarResponsavel();
                      }
                    }}
                    className="min-w-0 flex-1 border border-gray-300 rounded-lg p-2 outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAdicionarResponsavel}
                    disabled={validandoResponsavel || !emailResponsavel.trim()}
                    className="rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-wait disabled:opacity-50"
                  >
                    {validandoResponsavel ? "Buscando..." : "Adicionar"}
                  </button>
                </div>
                {novaTarefa.assigneeEmails.length > 0 ? (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {novaTarefa.assigneeEmails.map((email) => (
                      <li key={email} className="flex items-center gap-2 rounded-full bg-blue-50 py-1 pl-3 pr-1 text-xs font-medium text-blue-800">
                        <span>{email}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoverResponsavel(email)}
                          aria-label={`Remover ${email} dos responsáveis`}
                          className="rounded-full p-1 text-blue-500 transition-colors hover:bg-blue-100 hover:text-red-600"
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-gray-400">Nenhum responsável selecionado.</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Coluna</label>
                <select
                  required
                  value={novaTarefa.taskGroupId}
                  onChange={(event) => setNovaTarefa({ ...novaTarefa, taskGroupId: event.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2 outline-none bg-white"
                >
                  {colunas.map((column) => <option key={column.id} value={column.id}>{column.name}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
                <button type="submit" className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold">
                  {tarefaEditandoId ? "Salvar" : "Criar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {tarefaDetalhada && (
        <TaskDetailsModal
          tarefa={tarefaDetalhada}
          onClose={() => setTarefaDetalhada(null)}
          onUpdated={carregarTarefas}
        />
      )}

      <header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/dashboard")} className="p-2 hover:bg-gray-100 rounded-full text-gray-500" aria-label="Voltar ao dashboard">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800">{nomeProjeto}</h1>
            <p className="text-xs text-gray-500">Visão Geral do Projeto</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {["OWNER", "ADMIN"].includes(projectRole) && (
            <button
              type="button"
              onClick={() => setShowMembersModal(true)}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Membros
            </button>
          )}
          <button onClick={handleDeletarProjeto} className="text-red-600 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-lg text-sm font-semibold border border-red-200">Excluir Projeto</button>
          <button onClick={() => abrirModalNovaTarefa()} disabled={colunas.length === 0} className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm">+ Nova Tarefa</button>
        </div>
      </header>

      <div className="bg-white border-b border-gray-200 px-8 pt-4 flex gap-6">
        {[
          { id: "quadro", label: "Quadro" },
          { id: "arquivadas", label: "Tarefas Arquivadas" },
        ].map((aba) => (
          <button
            key={aba.id}
            onClick={() => setAbaAtiva(aba.id)}
            className={`flex items-center gap-2 pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${
              abaAtiva === aba.id ? "border-red-500 text-red-600" : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {aba.label}
          </button>
        ))}
      </div>

      <main className="flex-1 p-8 overflow-x-auto bg-gray-50">
        {carregando ? (
          <div className="text-gray-500 font-medium">Buscando informações...</div>
        ) : abaAtiva === "quadro" ? (
          colunas.length === 0 ? (
            <p className="text-gray-500">Este projeto ainda não possui colunas ativas.</p>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
              <div className="flex gap-6 items-start h-full">
                {colunas.map((coluna) => (
                  <KanbanColumn
                    key={coluna.id}
                    coluna={coluna}
                    tarefas={tarefasAtivas.filter((task) => task.taskGroupId === coluna.id)}
                    onAdicionarTarefa={abrirModalNovaTarefa}
                    onEditar={abrirModalEditarTarefa}
                    onExcluir={handleDeletarTarefa}
                    onArquivar={handleArquivarTarefa}
                    onDetalhes={setTarefaDetalhada}
                  />
                ))}
              </div>
              <DragOverlay>
                {tarefaAtiva ? <TaskCard tarefa={tarefaAtiva} isDragging /> : null}
              </DragOverlay>
            </DndContext>
          )
        ) : (
          <div className="max-w-4xl mx-auto">
            <h3 className="text-lg font-bold text-gray-700 mb-6">Tarefas Arquivadas ({tarefasArquivadas.length})</h3>
            {tarefasArquivadas.length === 0 ? (
              <p className="text-gray-500">Nenhuma tarefa arquivada neste projeto.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tarefasArquivadas.map((tarefa) => (
                  <TaskCard
                    key={tarefa.id}
                    tarefa={tarefa}
                    isArchivedView
                    onExcluir={handleDeletarTarefa}
                    onRestaurar={handleRestaurarTarefa}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
