import { createContext, ReactNode, useContext, useLayoutEffect, useReducer, useRef } from "react";
import { useAuth } from "../app/context/AuthContext";
import { enviarMensagem } from "../services/chatService";
import { avisoErro, chatReducer, ChatState, estadoInicial, Mensagem } from "../utils/chatState";

interface ChatContextValue extends ChatState {
  setTexto: (texto: string) => void;
  enviar: () => Promise<void>;
}

const ChatContext = createContext<ChatContextValue | null>(null);
let sequencia = 0;

function mensagem(autor: Mensagem["autor"], texto: string): Mensagem {
  return { id: `${Date.now()}-${++sequencia}`, autor, texto };
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const { authState } = useAuth();
  const sessao = authState?.autenticado
    ? `conta:${authState.userId ?? authState.token}`
    : "visitante";
  const [estado, dispatch] = useReducer(chatReducer, estadoInicial);
  const bloqueado = useRef(false);
  const ativo = useRef(true);
  const requisicao = useRef<AbortController | null>(null);

  useLayoutEffect(() => {
    ativo.current = true;
    bloqueado.current = false;
    requisicao.current = null;
    dispatch({ tipo: "reiniciar" });
    return () => {
      ativo.current = false;
      requisicao.current?.abort();
    };
  }, [sessao]);

  async function enviar() {
    const pergunta = estado.texto.trim();
    if (!pergunta || bloqueado.current || !ativo.current) return;

    bloqueado.current = true;
    const controller = new AbortController();
    requisicao.current = controller;
    dispatch({ tipo: "enviar", mensagem: mensagem("usuario", pergunta) });

    try {
      const dados = await enviarMensagem({
        pergunta,
        historico: estado.historico,
        chatId: estado.chatId,
      }, controller.signal);

      if (!ativo.current || controller.signal.aborted) return;
      dispatch({ tipo: "sucesso", pergunta, chatId: dados.chatId, mensagem: mensagem("agente", dados.resposta) });
    } catch (erro) {
      if (!ativo.current || controller.signal.aborted) return;
      dispatch({ tipo: "erro", mensagem: mensagem("agente", avisoErro(erro)) });
    } finally {
      if (ativo.current && !controller.signal.aborted) {
        bloqueado.current = false;
        requisicao.current = null;
        dispatch({ tipo: "finalizar" });
      }
    }
  }

  return (
    <ChatContext.Provider value={{ ...estado, setTexto: (texto) => dispatch({ tipo: "texto", texto }), enviar }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const contexto = useContext(ChatContext);
  if (!contexto) throw new Error("ChatProvider não encontrado.");
  return contexto;
}
