import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import useProjetos from "../../hooks/project/useProjetos.js";
import api from "../../services/api";
import ExpandableCard from "../../components/ui/ExpandableCard";
import GraficoAtividadeSemanal from "./GraficoAtividadeSemanal";
import CalendarioTarefas from "./CalendarioTarefas";
import NovoProjetoModal from "./NovoProjetoModal";
import ProjetosGrid from "./ProjetosGrid";

export default function Dashboard() {
  const { projetos, loading, erro, criar, recarregar } = useProjetos();
  const [modalAberto, setModalAberto] = useState(false);
  const [atividades, setAtividades] = useState([]);
  const [tarefasCalendario, setTarefasCalendario] = useState([]);
  const [emAndamento, setEmAndamento] = useState(0);
  const [concluidas, setConcluidas] = useState(0);
  const [carregandoDashboard, setCarregandoDashboard] = useState(true);
  const [erroDashboard, setErroDashboard] = useState("");
  const [erroAutenticacao, setErroAutenticacao] = useState(false);
  const [dashboardReloadKey, setDashboardReloadKey] = useState(0);
  const [atividadeSelecionada, setAtividadeSelecionada] = useState(null);
  const [detalhesAtividade, setDetalhesAtividade] = useState(null);
  const [carregandoDetalhes, setCarregandoDetalhes] = useState(false);
  const [erroDetalhes, setErroDetalhes] = useState("");
  const detalheRequestId = useRef(0);

  useEffect(() => {
    let active = true;
    const buscarDashboard = async () => {
      setCarregandoDashboard(true);
      const results = await Promise.allSettled([
        api.get("/dashboard/stats"),
        api.get("/dashboard/weekly-activities"),
        api.get("/dashboard/calendar"),
      ]);

      if (!active) return;
      const [statsResult, activitiesResult, calendarResult] = results;
      const errors = [];
      const needsLogin = results.some((result) => (
        result.status === "rejected" && result.reason?.response?.status === 401
      ));

      if (statsResult.status === "fulfilled") {
        setEmAndamento(statsResult.value.data.emAndamento || 0);
        setConcluidas(statsResult.value.data.concluidas || 0);
      } else {
        errors.push("resumo");
        console.error("Erro ao carregar resumo do dashboard:", statsResult.reason);
      }

      if (activitiesResult.status === "fulfilled") {
        setAtividades(activitiesResult.value.data);
      } else {
        errors.push("atividades semanais");
        console.error("Erro ao carregar atividades semanais:", activitiesResult.reason);
      }

      if (calendarResult.status === "fulfilled") {
        setTarefasCalendario(calendarResult.value.data);
      } else {
        errors.push("calendário");
        console.error("Erro ao carregar calendário:", calendarResult.reason);
      }

      setErroDashboard(errors.length ? `Não foi possível carregar: ${errors.join(", ")}.` : "");
      setErroAutenticacao(needsLogin);
      setCarregandoDashboard(false);
    };

    buscarDashboard();
    return () => { active = false; };
  }, [dashboardReloadKey]);

  useEffect(() => {
    const refreshForProjectInvitation = () => {
      recarregar();
      setDashboardReloadKey((key) => key + 1);
    };
    window.addEventListener("darutask:project-membership-updated", refreshForProjectInvitation);
    return () => window.removeEventListener(
      "darutask:project-membership-updated",
      refreshForProjectInvitation,
    );
  }, [recarregar]);

  const carregarDetalhesAtividade = async (activity) => {
    const requestId = ++detalheRequestId.current;
    setAtividadeSelecionada(activity);
    setDetalhesAtividade(null);
    setErroDetalhes("");
    setCarregandoDetalhes(true);
    try {
      const { data } = await api.get(`/dashboard/weekly-activities/${activity.date}`);
      if (requestId === detalheRequestId.current) setDetalhesAtividade(data);
    } catch (error) {
      console.error("Erro ao carregar detalhes da atividade:", error);
      if (requestId === detalheRequestId.current) {
        setErroDetalhes(error.response?.status === 401
          ? "Sua sessão não foi identificada. Entre novamente para ver os detalhes."
          : "Não foi possível carregar os detalhes desta data.");
      }
    } finally {
      if (requestId === detalheRequestId.current) setCarregandoDetalhes(false);
    }
  };

  const handleSelecionarAtividade = (activity) => {
    if (!activity?.date) return;
    carregarDetalhesAtividade(activity);
  };

  const handleFecharDetalhesAtividade = () => {
    detalheRequestId.current += 1;
    setAtividadeSelecionada(null);
    setDetalhesAtividade(null);
    setErroDetalhes("");
    setCarregandoDetalhes(false);
  };

  const handleArquivar = async (projectId) => {
    try {
      await api.patch(`/projects/${projectId}/archive`);
      recarregar();
    } catch (error) {
      console.error("Erro ao arquivar projeto:", error);
      alert("Não foi possível arquivar o projeto.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-10">
      <main className="max-w-7xl mx-auto p-8 space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-800">Dashboard</h1>
            <p className="text-gray-500 mt-1">Acompanhe atividades, entregas e projetos.</p>
          </div>
          <button
            onClick={() => setModalAberto(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg font-semibold shadow-sm transition-colors"
          >
            + Criar Novo Projeto
          </button>
        </div>

        {erroDashboard && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <span>
              {erroAutenticacao
                ? "Sessão não identificada pela API. Entre novamente para carregar o Dashboard."
                : erroDashboard}
            </span>
            <div className="flex items-center gap-3">
              {erroAutenticacao && (
                <Link to="/login" className="font-semibold underline underline-offset-2">
                  Entrar
                </Link>
              )}
              <button
                type="button"
                onClick={() => setDashboardReloadKey((key) => key + 1)}
                className="rounded-md border border-red-200 bg-white px-3 py-1.5 font-semibold transition-colors hover:bg-red-100"
              >
                Tentar novamente
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-500">Em Andamento</p>
            <h2 className="text-2xl font-bold text-gray-800 mt-1">{carregandoDashboard ? "—" : emAndamento}</h2>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-500">Concluídas</p>
            <h2 className="text-2xl font-bold text-gray-800 mt-1">{carregandoDashboard ? "—" : concluidas}</h2>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-500">Projetos</p>
            <h2 className="text-2xl font-bold text-gray-800 mt-1">{projetos.length}</h2>
          </div>
        </div>

        <section>
          <h2 className="text-xl font-bold text-gray-800 mb-4">Meus Projetos</h2>
          <ProjetosGrid
            projetos={projetos}
            loading={loading}
            erro={erro}
            onRetry={recarregar}
            onArquivarProjeto={handleArquivar}
          />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[420px]">
          <ExpandableCard title="Atividades Semanais">
            {carregandoDashboard ? (
              <p className="text-gray-400 text-center py-16">Carregando atividades...</p>
            ) : (
              <GraficoAtividadeSemanal
                data={atividades}
                selectedDate={atividadeSelecionada?.date}
                onSelectActivity={handleSelecionarAtividade}
                onCloseActivity={handleFecharDetalhesAtividade}
                details={detalhesAtividade}
                detailsLoading={carregandoDetalhes}
                detailsError={erroDetalhes}
                onRetryDetails={() => atividadeSelecionada && carregarDetalhesAtividade(atividadeSelecionada)}
              />
            )}
          </ExpandableCard>
          <ExpandableCard title="Calendário de Entregas">
            {carregandoDashboard ? (
              <p className="text-gray-400 text-center py-16">Carregando calendário...</p>
            ) : (
              <CalendarioTarefas tarefas={tarefasCalendario} />
            )}
          </ExpandableCard>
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
