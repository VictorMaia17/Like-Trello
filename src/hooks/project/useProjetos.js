import { useCallback, useEffect, useState } from "react";
import { listProjects, createProject } from "../../services/ProjetoService";

export default function useProjetos() {
  const [projetos, setProjetos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);

  // Função de busca estabilizada (não muda a cada renderização)
  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      const dados = await listProjects();
      setProjetos(dados);
      setErro(null);
    } catch {
      setErro("Não foi possível carregar os projetos.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Executa a busca APENAS UMA VEZ quando o componente monta.
  // A atualização ocorre nas callbacks assíncronas da requisição, não
  // diretamente ao executar o effect.
  useEffect(() => {
    let ativo = true;

    listProjects()
      .then((dados) => {
        if (ativo) {
          setProjetos(dados);
          setErro(null);
        }
      })
      .catch(() => {
        if (ativo) {
          setErro("Não foi possível carregar os projetos.");
        }
      })
      .finally(() => {
        if (ativo) {
          setLoading(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, []);

  // Função recarregar estabilizada
  const recarregar = useCallback(async () => {
    await carregar();
  }, [carregar]);

  // Função criar estabilizada
  const criar = useCallback(async (nome) => {
    try {
      await createProject(nome);
      await recarregar();
    } catch (error) {
      console.error("Erro ao criar projeto:", error);
      throw error;
    }
  }, [recarregar]);

  return { projetos, loading, erro, criar, recarregar };
}