const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');
const axios = require('axios');

function carregar(arquivo, dependencias = {}) {
  const codigo = ts.transpileModule(readFileSync(path.resolve(arquivo), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText;
  const modulo = { exports: {} };
  const importar = (nome) => Object.hasOwn(dependencias, nome) ? dependencias[nome] : require(nome);
  new Function('require', 'module', 'exports', codigo)(importar, modulo, modulo.exports);
  return modulo.exports;
}

const { chatReducer, estadoInicial, avisoErro } = carregar('src/utils/chatState.ts');
const mensagem = (autor, texto) => ({ id: texto, autor, texto });

function sucesso(estado, pergunta, resposta, chatId) {
  estado = chatReducer(estado, { tipo: 'enviar', mensagem: mensagem('usuario', pergunta) });
  estado = chatReducer(estado, { tipo: 'sucesso', pergunta, mensagem: mensagem('agente', resposta), chatId });
  return chatReducer(estado, { tipo: 'finalizar' });
}

test('saudação inicial não entra no histórico e o rascunho tem limite de 1000 caracteres', () => {
  assert.equal(estadoInicial.mensagens[0].texto, 'Olá! Me chamo Wave, como posso te ajudar hoje?');
  assert.deepEqual(estadoInicial.historico, []);
  assert.equal(estadoInicial.chatId, null);
  assert.equal(estadoInicial.enviando, false);
  assert.equal(chatReducer(estadoInicial, { tipo: 'texto', texto: 'a'.repeat(1001) }).texto.length, 1000);
});

test('envio limpa campo, permite novo rascunho e preserva chatId quando ausente ou null', () => {
  let estado = chatReducer(estadoInicial, { tipo: 'texto', texto: 'Pergunta' });
  estado = chatReducer(estado, { tipo: 'enviar', mensagem: mensagem('usuario', 'Pergunta') });
  assert.equal(estado.texto, '');
  assert.equal(estado.enviando, true);
  assert.deepEqual(estado.historico, []);
  estado = chatReducer(estado, { tipo: 'texto', texto: 'Próxima pergunta' });
  estado = chatReducer(estado, { tipo: 'sucesso', pergunta: 'Pergunta', mensagem: mensagem('agente', '**Resposta**'), chatId: 42 });
  assert.equal(estado.texto, 'Próxima pergunta');
  assert.equal(estado.chatId, 42);
  estado = sucesso(estado, 'Outra', 'Resposta', null);
  estado = sucesso(estado, 'Mais uma', 'Resposta', undefined);
  assert.equal(estado.chatId, 42);
});

test('histórico guarda só os últimos 10 pares e a lista visual permanece completa', () => {
  let estado = estadoInicial;
  for (let i = 0; i < 12; i++) estado = sucesso(estado, `pergunta ${i}`, `resposta ${i}`, 'chat-1');
  assert.equal(estado.historico.length, 20);
  assert.deepEqual(estado.historico[0], { tipo: 'USER', conteudo: 'pergunta 2' });
  assert.deepEqual(estado.historico.at(-1), { tipo: 'ASSISTANT', conteudo: 'resposta 11' });
  assert.equal(estado.mensagens.length, 25);
  assert.equal(estado.enviando, false);
});

test('falha mantém pergunta e chatId sem contaminar histórico, permitindo novo sucesso', () => {
  let estado = sucesso(estadoInicial, 'Primeira', 'Resposta', 'chat-1');
  const anterior = estado.historico;
  estado = chatReducer(estado, { tipo: 'enviar', mensagem: mensagem('usuario', 'Falha') });
  estado = chatReducer(estado, { tipo: 'erro', mensagem: mensagem('agente', avisoErro({ response: { status: 401 } })) });
  estado = chatReducer(estado, { tipo: 'finalizar' });
  assert.equal(estado.chatId, 'chat-1');
  assert.deepEqual(estado.historico, anterior);
  assert.equal(estado.mensagens.at(-2).texto, 'Falha');
  assert.equal(estado.enviando, false);
  estado = sucesso(estado, 'Nova', 'Funcionou', null);
  assert.equal(estado.historico.length, 4);
  assert.equal(estado.mensagens.length, 7);
});

const avisos = new Map([
  [400, 'Não foi possível enviar a mensagem. Verifique o texto e tente novamente.'],
  [401, 'Entre na sua conta para continuar a conversa.'],
  [403, 'Sua conta não tem permissão para acessar o chat.'],
  [429, 'Muitas mensagens enviadas. Aguarde um pouco e tente novamente.'],
  [500, 'Não consegui responder agora. Tente novamente em instantes.'],
]);
for (const [status, texto] of avisos) {
  test(`aviso exato para HTTP ${status} nos formatos Axios e status`, () => {
    assert.equal(avisoErro({ response: { status } }), texto);
    assert.equal(avisoErro({ status }), texto);
  });
}

test('falha de rede e erro inesperado usam aviso genérico', () => {
  assert.equal(avisoErro(new Error('Network Error')), avisos.get(500));
  assert.equal(avisoErro(null), avisos.get(500));
});

test('serviço usa os quatro campos, Bearer atual, histórico anterior e resposta completa', async () => {
  const cliente = axios.create();
  const chamadas = [];
  cliente.defaults.adapter = async (config) => {
    chamadas.push({ ...config, corpo: JSON.parse(config.data) });
    return { data: { resposta: '# Título\n\n**Negrito** e *ênfase*\n\n- Item\n\n1. Item\n\n> Citação\n\n[Link](https://wavepass.com)\n\n```js\n' + 'x'.repeat(2000) + '\n```', chatId: 123 }, status: 200, statusText: 'OK', headers: {}, config };
  };
  const { enviarMensagem } = carregar('src/services/chatService.ts', {
    axios: cliente,
    '../app/context/AuthContext': { API_URL: 'https://wavepass-api.onrender.com' },
  });
  cliente.defaults.headers.common.Authorization = 'Bearer primeira-sessao';
  const resposta = await enviarMensagem({ pergunta: 'Como encontro eventos?', historico: [], chatId: null });
  assert.equal(chamadas[0].url, 'https://wavepass-api.onrender.com/api/wavepass/chat/mensagens');
  assert.equal(chamadas[0].method, 'post');
  assert.equal(chamadas[0].headers.get('Content-Type'), 'application/json');
  assert.equal(chamadas[0].headers.get('Authorization'), 'Bearer primeira-sessao');
  assert.deepEqual(chamadas[0].corpo, { pergunta: 'Como encontro eventos?', historico: [], chatId: null, historicoDentroDoLimite: true });
  let estado = sucesso(estadoInicial, 'Como encontro eventos?', resposta.resposta, resposta.chatId);
  assert.equal(estado.mensagens.at(-1).texto, resposta.resposta);
  cliente.defaults.headers.common.Authorization = 'Bearer sessao-atual';
  await enviarMensagem({ pergunta: 'E shows?', historico: estado.historico, chatId: estado.chatId });
  assert.equal(chamadas[1].headers.get('Authorization'), 'Bearer sessao-atual');
  assert.equal(chamadas[1].corpo.chatId, 123);
  assert.deepEqual(chamadas[1].corpo.historico, estado.historico);
  assert.equal(chamadas[1].corpo.historico.some((item) => item.conteudo === 'E shows?'), false);
});

test('serviço rejeita resposta inválida e cancela requisição sem repetição', async () => {
  const cliente = axios.create();
  let chamadas = 0;
  cliente.defaults.adapter = async (config) => {
    chamadas++;
    return { data: {}, status: 200, statusText: 'OK', headers: {}, config };
  };
  const { enviarMensagem } = carregar('src/services/chatService.ts', {
    axios: cliente,
    '../app/context/AuthContext': { API_URL: 'http://localhost:8080' },
  });
  const dados = { pergunta: 'Pergunta', historico: [], chatId: null };
  await assert.rejects(enviarMensagem(dados), /Resposta inválida/);
  assert.equal(chamadas, 1);
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(enviarMensagem(dados, controller.signal), axios.isCancel);
  assert.equal(chamadas, 1);
});

test('Markdown interpreta formatação, links e código longo com o parser instalado', () => {
  const renderizador = path.dirname(require.resolve('@ronradtke/react-native-markdown-display'));
  const MarkdownIt = require(require.resolve('markdown-it', { paths: [renderizador] }));
  const parser = new MarkdownIt();
  const codigo = 'x'.repeat(3000);
  const tokens = parser.parse('# Título\n\nParágrafo com **negrito** e *ênfase*.\n\n- Item\n\n1. Outro\n\n> Citação\n\n[Evento](https://wavepass.com)\n\n```js\n' + codigo + '\n```', {});
  const tipos = tokens.flatMap((token) => [token.type, ...(token.children ?? []).map((filho) => filho.type)]);
  for (const tipo of ['heading_open', 'paragraph_open', 'strong_open', 'em_open', 'bullet_list_open', 'ordered_list_open', 'blockquote_open', 'link_open', 'fence']) {
    assert.ok(tipos.includes(tipo), tipo);
  }
  assert.equal(tokens.find((token) => token.type === 'fence').content, codigo + '\n');
});

test('trocar sessão restaura saudação e remove conversa, rascunho, chatId e estado de envio', () => {
  let estado = sucesso(estadoInicial, 'Conta anterior', 'Resposta anterior', 'chat-anterior');
  estado = chatReducer(estado, { tipo: 'texto', texto: 'Rascunho anterior' });
  estado = chatReducer(estado, { tipo: 'enviar', mensagem: mensagem('usuario', 'Em andamento') });
  assert.deepEqual(chatReducer(estado, { tipo: 'reiniciar' }), estadoInicial);
});
