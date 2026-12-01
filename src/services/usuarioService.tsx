import axios from "axios";
import { API_URL } from "../app/context/AuthContext";

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  cpf?: string;
  telefone?: string;
  dataNascimento?: string;
}

export async function buscaUsuario(id: string) {
  const resposta = await axios.get(`${API_URL}/api/wavepass/usuario/${id}`);
  return resposta.data;
}