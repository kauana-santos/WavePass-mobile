export interface Mensagem {
  id: string;
  autor: "agente" | "usuario";
  texto: string;
}

export interface EntradaHistorico {
  tipo: "USER" | "ASSISTANT";
  conteudo: string;
}

export interface ChatState {
  mensagens: Mensagem[];
  texto: string;
  enviando: boolean;
  chatId: unknown;
  historico: EntradaHistorico[];
}

export const estadoInicial: ChatState = {
  mensagens: [{ id: "saudacao", autor: "agente", texto: "Olá! Me chamo Wave, como posso te ajudar hoje?" }],
  texto: "",
  enviando: false,
  chatId: null,
  historico: [],
};

type Acao =
  | { tipo: "reiniciar" }
  | { tipo: "texto"; texto: string }
  | { tipo: "enviar"; mensagem: Mensagem }
  | { tipo: "sucesso"; pergunta: string; mensagem: Mensagem; chatId: unknown }
  | { tipo: "erro"; mensagem: Mensagem }
  | { tipo: "finalizar" };

export function chatReducer(estado: ChatState, acao: Acao): ChatState {
  switch (acao.tipo) {
    case "reiniciar":
      return estadoInicial;
    case "texto":
      return { ...estado, texto: acao.texto.slice(0, 1000) };
    case "enviar":
      return { ...estado, texto: "", enviando: true, mensagens: [...estado.mensagens, acao.mensagem] };
    case "sucesso": {
      const historico: EntradaHistorico[] = [
        ...estado.historico,
        { tipo: "USER", conteudo: acao.pergunta },
        { tipo: "ASSISTANT", conteudo: acao.mensagem.texto },
      ];
      return {
        ...estado,
        chatId: acao.chatId ?? estado.chatId,
        historico: historico.slice(-20),
        mensagens: [...estado.mensagens, acao.mensagem],
      };
    }
    case "erro":
      return { ...estado, mensagens: [...estado.mensagens, acao.mensagem] };
    case "finalizar":
      return { ...estado, enviando: false };
  }
}

export function avisoErro(erro: unknown): string {
  const falha = erro as { status?: number; response?: { status?: number } } | null;
  const avisos: Record<number, string> = {
    400: "Não foi possível enviar a mensagem. Verifique o texto e tente novamente.",
    401: "Entre na sua conta para continuar a conversa.",
    403: "Sua conta não tem permissão para acessar o chat.",
    429: "Muitas mensagens enviadas. Aguarde um pouco e tente novamente.",
  };
  return avisos[falha?.response?.status ?? falha?.status ?? 0]
    ?? "Não consegui responder agora. Tente novamente em instantes.";
}
