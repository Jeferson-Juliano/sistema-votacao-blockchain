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
                    "0x7a69": `http://${window.location.hostname}:8545`,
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
    await evmClient.switchChain({
        chainId: "0x7a69",
        chainConfiguration: {
            chainId: "0x7a69",
            chainName: "Hardhat Local",
            nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
            rpcUrls: [`http://${window.location.hostname}:8545`],
        },
    });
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

async function votar(indice) {
    const signer = await provider.getSigner();
    const contrato = await obterContrato(signer);

    try {
        const tx = await contrato.votar(indice);
        await tx.wait();
    } catch (error) {
        if (error.code === 4001) {
            console.log("O usuario recusou a assinatura.");
        } else {
            console.log(error);
        }
    }
}

function criarOpcaoVoto(nome, indice){
    const card = document.createElement("div");
    const titulo = document.createElement("h3");
    const botaoVotar = document.createElement("button");

    card.classList.add("card");
    card.id = "opcao" + indice;

    titulo.textContent = nome;

    botaoVotar.textContent = "Votar";
    botaoVotar.addEventListener("click", () => {
        votar(indice);
    });
    
    document.getElementById("secao").appendChild(card);

    document.getElementById(card.id).appendChild(titulo);
    document.getElementById(card.id).appendChild(botaoVotar);
}

window.entrarMetaMask = entrarMetaMask;
window.buscarPropostas = buscarPropostas;