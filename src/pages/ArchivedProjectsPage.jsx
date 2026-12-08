import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { useToast } from "../hooks/useToast";
import { listArchivedProjects, restoreProject } from "../services/ProjetoService";

export default function ArchivedProjectsPage() {
  const [projetos, setProjetos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [restaurando, setRestaurando] = useState(null);
  const { showToast } = useToast();

  const carregarProjetos = useCallback(async () => {
    setCarregando(true);
    setErro("");
    try {
      setProjetos(await listArchivedProjects());
    } catch (error) {
      console.error("Erro ao carregar projetos arquivados:", error);
      setErro("Não foi possível carregar os projetos arquivados.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listArchivedProjects()
      .then((items) => {
        if (active) setProjetos(items);
      })
      .catch((error) => {
        console.error("Erro ao carregar projetos arquivados:", error);
        if (active) setErro("Não foi possível carregar os projetos arquivados.");
      })
      .finally(() => {
        if (active) setCarregando(false);
      });

    return () => { active = false; };
  }, []);

  const handleRestore = async (project) => {
    setRestaurando(project.id);
    try {
      await restoreProject(project.id);
      setProjetos((current) => current.filter((item) => item.id !== project.id));
      showToast(`Projeto "${project.name}" restaurado.`);
    } catch (error) {
      console.error("Erro ao restaurar projeto:", error);
      setErro("Não foi possível restaurar o projeto. Tente novamente.");
    } finally {
      setRestaurando(null);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-5 pb-10 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-red-600">Projetos</p>
          <h1 className="mt-1 text-3xl font-extrabold text-gray-800">Projetos arquivados</h1>
          <p className="mt-2 text-gray-500">Consulte e restaure projetos arquivados.</p>
        </header>

        {erro && (
          <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{erro}</span>
            <button type="button" onClick={carregarProjetos} className="font-semibold underline">Tentar novamente</button>
          </div>
        )}

        {carregando ? (
          <p role="status" className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500">Carregando projetos...</p>
        ) : projetos.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {projetos.map((project) => (
              <article key={project.id} className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="mb-5 flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700" aria-hidden="true">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 7h18v13H3zM2 4h20v3H2zM10 11h4" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <h2 className="break-words font-bold text-gray-800">{project.name}</h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Arquivado em {project.archivedAt
                        ? new Date(project.archivedAt).toLocaleDateString("pt-BR")
                        : "data indisponível"}
                    </p>
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                  <Link to={`/projeto/${project.id}`} className="text-sm font-semibold text-gray-600 hover:text-red-600">
                    Ver projeto
                  </Link>
                  <button
                    type="button"
                    disabled={restaurando === project.id}
                    onClick={() => handleRestore(project)}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
                  >
                    {restaurando === project.id ? "Restaurando..." : "Restaurar"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : !erro ? (
          <section className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <h2 className="font-bold text-gray-800">Nenhum projeto arquivado</h2>
            <p className="mt-2 text-sm text-gray-500">Quando você arquivar um projeto, ele aparecerá aqui.</p>
            <Link to="/dashboard" className="mt-5 inline-block font-semibold text-red-600 hover:underline">Voltar ao dashboard</Link>
          </section>
        ) : null}
      </div>
    </main>
  );
}
