import CardProjeto from "./CardProjeto";

export default function ProjetosGrid({ projetos, loading, erro, onRetry, onArquivarProjeto }) {
  if (loading) return <p className="text-gray-500 mb-8">Carregando projetos...</p>;

  if (erro)
    return (
      <div className="mb-8 text-red-600">
        {erro}{" "}
        <button onClick={onRetry} className="underline font-semibold">
          Tentar novamente
        </button>
      </div>
    );

  if (projetos.length === 0)
    return <p className="text-gray-500 mb-8">Você ainda não tem projetos. Crie o primeiro!</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      {projetos.map((p) => {
        const totalTasks = Number(p.totalTaskCount);
        const completedTasks = Number(p.completedTaskCount);
        const progresso = totalTasks > 0
          ? Math.round((completedTasks / totalTasks) * 100)
          : 0;

        return (
          <CardProjeto
            key={p.id}
            id={p.id}
            titulo={p.name}
            progresso={progresso}
            descricao={p.createdAt
              ? `Criado em ${new Date(p.createdAt).toLocaleDateString("pt-BR")}`
              : p.description || "Sem descrição"}
            archived={p.archived || false}
            onArchive={() => onArquivarProjeto?.(p.id)}
          />
        );
      })}
    </div>
  );
}