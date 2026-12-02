import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { ReactNode } from "react";
import { Platform } from "react-native";

interface AuthProps {
    authState?: {
        token: string | null;
        autenticado: boolean | null;
        userId: string | null;
    };

    onRegister?: (
        nome: string,
        email: string,
        cpf: string,
        telefone: string,
        dataNascimento: string,
        senha: string
    ) => Promise<any>;
    onLogin?: (email: string, senha: string) => Promise<any>;
    onLogout?: () => Promise<any>;
}

interface AuthProviderProps {
    children: ReactNode;
}

const TOKEN_KEY = "wavepass_token";
const USER_ID_KEY = "wavepass_user_id";
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || "https://wavepass-api.onrender.com").replace(/\/+$/, "");

console.log("API URL:", API_URL);

const AuthContext = createContext<AuthProps>({});

export const useAuth = () => {
    return useContext(AuthContext);
};

const getItem = async (key: string) => {
    if (Platform.OS === "web") {
        return localStorage.getItem(key);
    }
    return await SecureStore.getItemAsync(key);
};

const saveItem = async (key: string, value: string) => {
    if (Platform.OS === "web") {
        localStorage.setItem(key, value);
    } else {
        await SecureStore.setItemAsync(key, value);
    }
};

const removeItem = async (key: string) => {
    if (Platform.OS === "web") {
        localStorage.removeItem(key);
    } else {
        await SecureStore.deleteItemAsync(key);
    }
};

export const AuthProvider = ({ children }: AuthProviderProps) => {

    const [authState, setAuthState] = useState<{
        token: string | null;
        userId: string | null;
        autenticado: boolean | null;
    }>({
        token: null,
        userId: null,
        autenticado: null
    });

    useEffect(() => {
        const loadToken = async () => {
            try {
                const token = await getItem(TOKEN_KEY);
                const userId = await getItem(USER_ID_KEY);

                if (token) {
                    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

                    setAuthState({
                        token: token,
                        userId,
                        autenticado: true
                    });
                } else {
                    setAuthState({
                        token: null,
                        userId: null,
                        autenticado: false
                    });
                }

            } catch (error) {
                setAuthState({
                    token: null,
                    userId: null,
                    autenticado: false
                });
            }
        };

        loadToken();
    }, []);

    const register = async (nome: string, email: string, cpf: string, telefone: string, dataNascimento: string, senha: string) => {
        try {
            const dadosCadastro = {
                nome: nome.trim(),
                email: email.trim().toLowerCase(),
                cpf: cpf.replace(/\D/g, "") || null,
                telefone: telefone.replace(/\D/g, "") || null,
                dataNascimento: dataNascimento.trim() || null,
                senha
            };

            const result = await axios.post(`${API_URL}/api/wavepass/usuario/registerClient`, dadosCadastro, { headers: { Authorization: undefined } });

            return result.data;

        } catch (e: any) {
            console.log("Erro no cadastro:", JSON.stringify(e.response?.data, null, 2));

            return {
                error: true,
                msg: e.response?.data?.mensagem || "Erro ao realizar cadastro."
            };
        }
    };

    const login = async (email: string, senha: string) => {
        try {
            const dadosLogin = {
                email: email.trim().toLowerCase(),
                senha
            };

            const result = await axios.post(`${API_URL}/api/wavepass/usuario/login`, dadosLogin, { headers: { Authorization: undefined } });

            const token = result.data.token;
            const rawId = result.data.id ?? result.data.usuarioId ?? result.data.user?.id;
            const userId = rawId ? String(rawId) : null;

            if (!token) {
                throw new Error("Token não retornado pelo servidor.");
            }

            await saveItem(TOKEN_KEY, token);

            if (userId) {
                await saveItem(USER_ID_KEY, userId);
            }

            axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

            setAuthState({
                token,
                userId,
                autenticado: true
            });

            return result.data;

        } catch (e: any) {
            console.log("Erro no login:", JSON.stringify(e.response?.data, null, 2));

            return {
                error: true,
                msg: e.response?.data?.message || e.response?.data?.mensagem || e.response?.data?.msg || "Erro ao realizar login."
            };
        }
    };

    const logout = async () => {
        await removeItem(TOKEN_KEY);
        await removeItem(USER_ID_KEY);

        delete axios.defaults.headers.common["Authorization"];

        setAuthState({
            token: null,
            userId: null,
            autenticado: false
        });
    };

    const value = {
        onRegister: register,
        onLogin: login,
        onLogout: logout,
        authState
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
