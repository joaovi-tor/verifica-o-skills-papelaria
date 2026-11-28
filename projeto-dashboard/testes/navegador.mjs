import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { setTimeout as esperar } from "node:timers/promises";

export async function ate(fn, descricao) {
  let erro;
  for (let i = 0; i < 100; i += 1) {
    try {
      const resultado = await fn();
      if (resultado) return resultado;
    } catch (falha) {
      erro = falha;
    }
    await esperar(100);
  }
  throw new Error(descricao, { cause: erro });
}

export async function usarNavegador(executar) {
  const binario = [
    process.env.DASHBOARD_BROWSER,
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "/usr/bin/chromium",
    "/usr/bin/google-chrome",
  ].filter(Boolean).find(existsSync);
  assert(binario, "Instale Edge/Chrome ou informe o executável em DASHBOARD_BROWSER.");
  const perfil = await mkdtemp(join(tmpdir(), "testar-papelaria-"));
  const navegador = spawn(binario, [
    "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${perfil}`,
    "--no-first-run", "--no-default-browser-check", "about:blank",
  ], { windowsHide: true, stdio: "ignore" });
  let erroInicio;
  navegador.on("error", erro => { erroInicio = erro; });
  let socket;
  try {
    const porta = await ate(async () => {
      const conteudo = await readFile(join(perfil, "DevToolsActivePort"), "utf8");
      return conteudo.split(/\r?\n/)[0];
    }, "O Edge/Chrome não abriu uma porta de depuração. Confira a permissão para iniciar o navegador.");
    if (erroInicio) throw erroInicio;
    const paginas = await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json();
    socket = new WebSocket(paginas.find(pagina => pagina.type === "page").webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener("open", resolve, { once: true });
      socket.addEventListener("error", reject, { once: true });
    });

    const pendentes = new Map();
    const eventos = [];
    let proximoId = 0;
    socket.addEventListener("message", evento => {
      const mensagem = JSON.parse(evento.data);
      const pendente = pendentes.get(mensagem.id);
      if (!pendente) {
        eventos.push(mensagem);
        return;
      }
      pendentes.delete(mensagem.id);
      clearTimeout(pendente.timeout);
      if (mensagem.error) pendente.reject(new Error(mensagem.error.message));
      else pendente.resolve(mensagem.result);
    });
    function enviar(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = ++proximoId;
        const timeout = setTimeout(() => {
          pendentes.delete(id);
          reject(new Error(`Tempo esgotado em ${method}`));
        }, 5000);
        pendentes.set(id, { resolve, reject, timeout });
        socket.send(JSON.stringify({ id, method, params }));
      });
    }
    async function avaliar(expression) {
      const { result, exceptionDetails } = await enviar("Runtime.evaluate", {
        expression, returnByValue: true, awaitPromise: true,
      });
      assert(!exceptionDetails, result.description);
      return result.value;
    }
    await Promise.all(["Page", "Runtime", "Log", "Network"].map(area => enviar(`${area}.enable`)));
    console.log(`Navegador: ${binario}`);
    await executar({ enviar, avaliar, eventos });
  } finally {
    socket?.close();
    if (navegador.exitCode === null && navegador.pid) {
      const saiu = new Promise(resolve => navegador.once("exit", resolve));
      navegador.kill();
      await saiu;
    }
    await rm(perfil, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}
