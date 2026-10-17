import { ethers } from "ethers";
import { createEVMClient } from '@metamask/connect-evm';

import enderecoContrato from "../contrato-endereco.json";
import Votacao from "../artifacts/contracts/Votacao.sol/Votacao.json";

let evmClient;
let provider;


async function obterCliente() {
    if (!evmClient) {
        evmClient = await createEVMClient({
            dapp: {
                name: "Sistema de Votação Blockchain",
                url: window.location.href,
            },
            api: {
                supportedNetworks: {
                    "0xaa36a7": import.meta.env.VITE_SEPOLIA_RPC_URL,
                },
            },
        });
    }

    return evmClient;
}

async function entrarMetaMask() {
    await obterCliente();
    try {
        const { accounts, chainId } = await evmClient.connect({
            chainIds: ["0xaa36a7"],
        });

        console.log('Connected accounts:', accounts[0]);

        if (!accounts || !accounts.length) {
            alert("Carteira não autorizada!");
            return;
        }

        await evmClient.switchChain({
            chainId: "0xaa36a7",
        });

        const chainIdAtual = evmClient.getChainId();

        if (chainIdAtual !== "0xaa36a7") {
            throw new Error("Não foi possível mudar para a Sepolia.");
        }

        console.log("Carteira conectada:", accounts[0]);
        console.log("Rede conectada:", chainId);
        alert("Carteira conectada com sucesso! Prossiga para a página de Votação");

        const eip1193Provider = evmClient.getProvider();
        provider = new ethers.BrowserProvider(eip1193Provider);

    } catch (erro) {
        if (erro.code === 4001) {
            console.log("Usuário recusou a conexão.");
            alert("Conexão recusada!");
        } else {
            console.error("Erro:", erro);
            alert("Erro! Tente novamente.");
        }
    }
}


async function verificarConexaoExistente() {
    await obterCliente();
    const eip1193Provider = evmClient.getProvider();
    provider = new ethers.BrowserProvider(eip1193Provider);

    try {
        const contas = await eip1193Provider.request({ method: "eth_accounts" });
        if (contas && contas.length) {
            return contas[0];
        }
    } catch (erro) {
        console.error("Erro ao verificar conexão existente:", erro);
    }

    return null;
}


async function desconectar() {
    try {
        await obterCliente();
        const eip1193Provider = evmClient.getProvider();
        await eip1193Provider.request({
            method: "wallet_revokePermissions",
            params: [{ eth_accounts: {} }],
        });
        alert("Carteira desconectada");
    } catch (erro) {
        console.error("Não foi possível revogar a permissão automaticamente:", erro);
    } finally {
        provider = null;
        window.location.href = "index.html";
    }
}

async function obterContrato(alvo) {
    return new ethers.Contract(enderecoContrato.address, Votacao.abi, alvo);
}

async function buscarPropostas() {
    try {
        const contrato = await obterContrato(provider);

        console.log("Endereço:", enderecoContrato.address);

        const propostasLength = Number(await contrato.propostasLength());

        for (let i = 0; i < propostasLength; i++) {
            const proposta = await contrato.propostas(i);
            console.log(`Proposta ${i + 1}:`, proposta.nome);
        }

    } catch (erro) {
        console.error(erro);
    }
}

async function jaVotou(endereco) {
    const contrato = await obterContrato(provider);
    let votou = await contrato.jaVotou(endereco);

    return votou;
}

async function votar(indice, botao) {
    const signer = await provider.getSigner();
    const contrato = await obterContrato(signer);

    try {
       
        const tx = await contrato.votar(indice);
        await tx.wait();
        
        window.location.reload();


        if (botao) {
            botao.textContent = "Voto registrado!";
        }
    } catch (error) {
        if (error.code === 4001) {
            console.log("O usuario recusou a assinatura.");
            if (botao) {
                botao.disabled = false;
                botao.textContent = "Votar";
            }
        } else {
            console.log(error);
            if (botao) {
                botao.disabled = false;
                botao.textContent = "Erro, tente de novo";
            }
        }
    }
}


async function buscarResultados() {
    const contrato = await obterContrato(provider);
    const propostasLength = Number(await contrato.propostasLength());

    const resultados = [];

    for (let i = 0; i < propostasLength; i++) {
        const proposta = await contrato.propostas(i);
        resultados.push({
            indice: i,
            nome: proposta.nome,
            votos: Number(proposta.votos),
        });
    }

    montarResultados(resultados);

    return resultados;
}


function montarResultados(resultados) {
    const secao = document.getElementById("resultados");
    const vencedorInfo = document.getElementById("vencedor-info");
    if (!secao) return;

    secao.innerHTML = "";

    const totalVotos = resultados.reduce((soma, r) => soma + r.votos, 0);

    const vencedor = resultados.reduce(
        (atual, r) => (r.votos > atual.votos ? r : atual),
        resultados[0]
    );

    if (vencedorInfo) {
        vencedorInfo.textContent = totalVotos === 0
            ? "Ainda não há votos registrados."
            : `Proposta em 1º lugar: ${vencedor.nome} (${vencedor.votos} voto)`;
    }

    resultados.forEach((r) => {
        const porcentagem = totalVotos > 0 ? (r.votos / totalVotos) * 100 : 0;

        const item = document.createElement("div");
        item.classList.add("resultado");
        if (r.indice === vencedor.indice && totalVotos > 0) {
            item.classList.add("resultado-vencedor");
        }

        item.innerHTML = `
            <div class="resultado-cabecalho">
                <span>${r.nome}</span>
                <span>${r.votos} voto(s)</span>
            </div>
            <div class="barra-fundo">
                <div class="barra-preenchida" style="width: ${porcentagem}%"></div>
            </div>
        `;

        secao.appendChild(item);
    });
}


function criarOpcaoVoto(nome, indice, desabilitado = false) {
    const card = document.createElement("div");
    const titulo = document.createElement("h3");
    const botaoVotar = document.createElement("button");

    card.classList.add("card");
    card.id = "opcao" + indice;

    titulo.textContent = nome;

    botaoVotar.textContent = desabilitado ? "Você já votou" : "Votar";
    botaoVotar.disabled = desabilitado;
    botaoVotar.addEventListener("click", () => {
        botaoVotar.disabled = true;
        botaoVotar.textContent = "Confirme na carteira...";
        votar(indice, botaoVotar);
    });

    card.appendChild(titulo);
    card.appendChild(botaoVotar);

    return card;
}

async function iniciarPaginaVotacao() {
    const secao = document.getElementById("secao");
    if (!secao) return;

    const conta = await verificarConexaoExistente();

    if (!conta) {
        alert("Você precisa entrar com a MetaMask primeiro.");
        window.location.href = "index.html";
        return;
    }

    try {
        const contrato = await obterContrato(provider);
        const votou = await jaVotou(conta);
        const propostasLength = Number(await contrato.propostasLength());

        for (let i = 0; i < propostasLength; i++) {
            const proposta = await contrato.propostas(i);
            const card = criarOpcaoVoto(proposta.nome, i, votou);
            secao.appendChild(card);
        }
    } catch (erro) {
        console.error("Erro ao montar a página de votação:", erro);
    }
}

async function iniciarPaginaResultados() {
    const secao = document.getElementById("resultados");
    if (!secao) return;

    const conta = await verificarConexaoExistente();

    if (!conta) {
        alert("Você precisa entrar com a MetaMask primeiro.");
        window.location.href = "index.html";
        return;
    }

    await buscarResultados();
}

window.addEventListener("DOMContentLoaded", () => {
    iniciarPaginaVotacao();
    iniciarPaginaResultados();
});

window.entrarMetaMask = entrarMetaMask;
window.buscarPropostas = buscarPropostas;
window.buscarResultados = buscarResultados;
window.desconectar = desconectar;
