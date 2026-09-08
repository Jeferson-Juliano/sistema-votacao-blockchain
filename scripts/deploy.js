import { network } from "hardhat";

async function main() {
  const opcoes = ["Candidato A", "Candidato B", "Candidato C"];
  const { ethers } = await network.getOrCreate();

  const votacao = await ethers.deployContract("Votacao", [opcoes]);
  await votacao.waitForDeployment();

  const endereco = await votacao.getAddress();
  console.log(`Contrato Votacao implantado em: ${endereco}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});