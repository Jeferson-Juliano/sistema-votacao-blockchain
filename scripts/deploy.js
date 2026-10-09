import { network } from "hardhat";
import fs from "fs";

async function main() {
    const opcoes = ["Candidato A", "Candidato B", "Candidato C"];

    const { ethers } = await network.getOrCreate();

    const votacao = await ethers.deployContract("Votacao", [opcoes]);

    await votacao.waitForDeployment();

    const endereco = await votacao.getAddress();

    console.log(`Contrato Votacao implantado em: ${endereco}`);

    const enderecoJson = {
        address: endereco
    };

    const enderecoJsonString = JSON.stringify(enderecoJson,null,2);

    fs.writeFileSync("./contrato-endereco.json",enderecoJsonString);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});