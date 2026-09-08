import { ethers } from "ethers";

async function entrarMetaMask() {
    if (!window.ethereum) {
        console.log("MetaMask não está instalado!");
        return;
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    const contas = await provider.send("eth_requestAccounts", []);

    console.log("Carteira conectada:", contas[0]);
}

window.entrarMetaMask = entrarMetaMask;