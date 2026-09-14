import { ethers } from "ethers";
import enderecoContrato from "../contrato-endereco.json";
import Votacao from "../artifacts/contracts/Votacao.sol/Votacao.json";

let provider;
let contrato;
let conta;

async function entrarMetaMask() {
    if (!window.ethereum) {
        alert("MetaMask não está instalada!");
        return;
    }

    try {
        const chainId = await window.ethereum.request({method: "eth_chainId"});
       ;
        if (chainId !== "0x7a69") {
            await window.ethereum.request({method: "wallet_switchEthereumChain", params: [{chainId: "0x7a69"}]});
        }
       
        provider = new ethers.BrowserProvider(window.ethereum);
        console.log("Provider:", provider);
        conta = await provider.send("eth_requestAccounts", []);

        if (!conta || !conta.length) {
            alert("Carteira não autorizada!");
            return;
        }

        console.log("Carteira conectada:", conta[0]);

        //window.location.href = "votacao.html";

    } catch (erro) {
        console.error("Erro:", erro);
    }
}

async function buscarPropostas() {
    try {

        console.log("Endereço:", enderecoContrato.address);

        contrato = new ethers.Contract(enderecoContrato.address,Votacao.abi,provider);

        for (let i = 0; i < 3; i++) {
            const proposta = await contrato.propostas(i);
            console.log(`Proposta ${i + 1}:`, proposta.nome);
        }

    } catch (erro) {
        console.error(erro);
    }
}

window.entrarMetaMask = entrarMetaMask;
window.buscarPropostas = buscarPropostas;