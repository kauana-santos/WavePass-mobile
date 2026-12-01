import axios from "axios";
import { API_URL } from "../app/context/AuthContext";
import { EntradaHistorico } from "../utils/chatState";

interface EnvioMensagem {
  pergunta: string;
  historico: EntradaHistorico[];
  chatId: unknown;
}

interface RespostaChat {
  resposta: string;
  chatId?: unknown;
}

export async function enviarMensagem(dados: EnvioMensagem, signal?: AbortSignal) {
  const resposta = await axios.post<RespostaChat>(`${API_URL}/api/wavepass/chat/mensagens`, {
    pergunta: dados.pergunta,
    historico: dados.historico,
    chatId: dados.chatId,
    historicoDentroDoLimite: true,
  }, {
    signal,
    timeout: 60000,
    headers: { "Content-Type": "application/json" },
  });

  if (typeof resposta.data?.resposta !== "string") {
    throw new Error("Resposta inválida do chat.");
  }

  return resposta.data;
}
