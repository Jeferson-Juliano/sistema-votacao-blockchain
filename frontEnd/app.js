import { ethers } from "ethers";
import { createEVMClient } from '@metamask/connect-evm';

import enderecoContrato from "../contrato-endereco.json";
import Votacao from "../artifacts/contracts/Votacao.sol/Votacao.json";

let evmClient;
let provider;
let contrato;

async function obterCliente() {
    if (!evmClient) {
        evmClient = await createEVMClient({
            dapp: {
                name: "Sistema de Votação Blockchain",
                url: window.location.href,
            },
            api: {
                supportedNetworks: {
                     "0x7a69": "http://127.0.0.1:8545",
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
            chainIds: ["0x7a69"],
    })
    console.log('Connected accounts:', accounts[0]);

    if (!accounts || !accounts.length) {
        alert("Carteira não autorizada!")
        return;
    }


    console.log("Carteira conectada:", accounts[0]);
    console.log("Rede conectada:", chainId);

    const eip1193Provider = evmClient.getProvider(); 
    provider = new ethers.BrowserProvider(eip1193Provider); 



     } catch (erro) {
        if (erro.code === 4001) {
            console.log("Usuário recusou a conexão.");
        } else {
            console.error("Erro:", erro);
        }
    }
}

async function obterContrato() {
    contrato = new ethers.Contract(enderecoContrato.address,Votacao.abi,provider);
}


async function buscarPropostas() {
    try {
        await obterContrato();
        console.log("Endereço:", enderecoContrato.address);

        const propostasLength = Number(await contrato.propostasLength())

        for (let i = 0; i < propostasLength; i++) {
            const proposta = await contrato.propostas(i);
            console.log(`Proposta ${i + 1}:`, proposta.nome);
        }

    } catch (erro) {
        console.error(erro);
    }
}

async function jaVotou(endereco) {
    let votou = await contrato.jaVotou(endereco)
    return votou;
}


window.entrarMetaMask = entrarMetaMask;
window.buscarPropostas = buscarPropostas;