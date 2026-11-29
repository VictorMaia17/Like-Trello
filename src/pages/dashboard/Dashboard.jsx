import { useState } from "react";
import useProjects from "../../hooks/project/useProjetcts.js"
import { ATIVIDADE_SEMANAL, TAREFAS_SIMULADAS } from "../../mocks/dashboardMock.js";
import DashboardHeader from "../../components/dashboard/DashboardHeader.jsx";
import ProjetosGrid from "../../components/dashboard/ProjetosGrid.jsx";
import NovoProjetoModal from "../../components/dashboard/NovoProjetoModal.jsx";
import GraficoAtividadeSemanal from "../../components/dashboard/GraficoAtividadeSemanal.jsx";
import CalendarioTarefas from "../../components/dashboard/CalendarioTarefas.jsx";

export default function Dashboard() {
  const { projetos, loading, erro, criar, recarregar } = useProjects();
  const [modalAberto, setModalAberto] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <DashboardHeader onCriar={() => setModalAberto(true)} />

      <main className="max-w-7xl mx-auto p-8">
        <ProjetosGrid projetos={projetos} loading={loading} erro={erro} onRetry={recarregar} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GraficoAtividadeSemanal dados={ATIVIDADE_SEMANAL} />
          <CalendarioTarefas tarefasPorDia={TAREFAS_SIMULADAS} />
        </div>
      </main>

      <NovoProjetoModal
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onSalvar={criar}
      />
    </div>
  );
}