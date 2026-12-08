import { useCallback, useEffect, useState } from "react";
import api from "../../../services/api";
import { searchUserByEmail } from "../../../services/userService";
import { useToast } from "../../../hooks/useToast";

export default function ProjectMembersModal({ projectId, onClose }) {
  const [members, setMembers] = useState([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("MEMBER");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [removingMemberId, setRemovingMemberId] = useState(null);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  const loadMembers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/projects/${projectId}/members`);
      setMembers(data);
      setError("");
    } catch (requestError) {
      console.error("Erro ao carregar membros do projeto:", requestError);
      setError("Não foi possível carregar os membros do projeto.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    const initialLoadId = window.setTimeout(loadMembers, 0);
    return () => window.clearTimeout(initialLoadId);
  }, [loadMembers]);

  const handleAddMember = async (event) => {
    event.preventDefault();
    if (adding || !email.trim()) return;

    setAdding(true);
    setError("");
    try {
      const user = await searchUserByEmail(email.trim());
      if (!user?.id) {
        setError("Não encontramos uma conta cadastrada com esse e-mail.");
        return;
      }
      if (members.some((member) => member.userId === user.id)) {
        setError("Este usuário já participa deste projeto.");
        return;
      }

      await api.post(`/projects/${projectId}/members`, { userId: user.id, role });
      await loadMembers();
      setEmail("");
      showToast(`${user.username} foi adicionado e notificado.`);
    } catch (requestError) {
      console.error("Erro ao adicionar membro ao projeto:", requestError);
      const status = requestError.response?.status;
      const message = requestError.response?.data?.message;
      if (status === 404) {
        setError("Não encontramos uma conta cadastrada com esse e-mail.");
      } else if (status === 409) {
        setError(message || "Este usuário já participa deste projeto.");
      } else if (status === 403) {
        setError("Somente o dono ou um administrador pode adicionar membros.");
      } else {
        setError("Não foi possível adicionar e notificar este usuário. Nenhuma alteração foi concluída.");
      }
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveMember = async (member) => {
    if (removingMemberId) return;
    const confirmed = window.confirm(`Remover ${member.username} deste projeto?`);
    if (!confirmed) return;

    setRemovingMemberId(member.userId);
    setError("");
    try {
      await api.delete(`/projects/${projectId}/members/${member.userId}`);
      await loadMembers();
      showToast(`${member.username} foi removido do projeto.`);
    } catch (requestError) {
      console.error("Erro ao remover membro do projeto:", requestError);
      const status = requestError.response?.status;
      const message = requestError.response?.data?.message;
      if (status === 403) {
        setError("Somente o dono ou um administrador pode remover membros.");
      } else if (status === 404) {
        setError("Este usuário não participa mais do projeto.");
      } else if (status === 422) {
        setError(message || "O dono do projeto não pode ser removido.");
      } else {
        setError("Não foi possível remover este usuário. Tente novamente.");
      }
    } finally {
      setRemovingMemberId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-members-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      >
        <header className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="project-members-title" className="text-xl font-bold text-gray-800">Membros do projeto</h2>
            <p className="mt-1 text-sm text-gray-500">Adicione uma conta existente e escolha o papel dela.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar" disabled={Boolean(removingMemberId)} className="rounded-lg px-2 py-1 text-xl text-gray-500 hover:bg-gray-100 disabled:opacity-50">
            ×
          </button>
        </header>

        <form onSubmit={handleAddMember} className="space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
          <label className="block text-sm font-medium text-gray-700" htmlFor="project-member-email">E-mail do usuário</label>
          <input
            id="project-member-email"
            type="email"
            required
            maxLength={100}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="usuario@exemplo.com"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
          />
          <label className="block text-sm font-medium text-gray-700" htmlFor="project-member-role">Papel no projeto</label>
          <select
            id="project-member-role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            <option value="MEMBER">Membro</option>
            <option value="VIEWER">Visualizador</option>
            <option value="ADMIN">Administrador</option>
          </select>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={adding || !email.trim()}
            className="w-full rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
          >
            {adding ? "Adicionando..." : "Adicionar e notificar"}
          </button>
        </form>

        <div className="mt-6">
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">Pessoas no projeto</h3>
          {loading ? (
            <p className="py-4 text-sm text-gray-500">Carregando membros...</p>
          ) : members.length === 0 ? (
            <p className="py-4 text-sm text-gray-500">Nenhum membro encontrado.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {members.map((member) => (
                <li key={member.userId} className="flex items-center justify-between gap-3 py-3">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-gray-800">{member.username}</span>
                    <span className="block truncate text-xs text-gray-500">{member.email}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
                      {member.role}
                    </span>
                    {member.role !== "OWNER" && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(member)}
                        disabled={Boolean(removingMemberId)}
                        aria-label={`Remover ${member.username} do projeto`}
                        title="Remover do projeto"
                        className="rounded-lg border border-red-100 px-2 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-wait disabled:opacity-50"
                      >
                        {removingMemberId === member.userId ? "Removendo..." : "Remover"}
                      </button>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
