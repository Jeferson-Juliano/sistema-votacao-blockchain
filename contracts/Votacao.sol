// SPDX-License-Identifier: GPL-3.0

pragma solidity >=0.7.0 <0.9.0;

contract Votacao {

    // Representa uma proposta
    struct Proposta {
        string nome;
        uint votos;
    }

    // Guarda as propostas
    Proposta[] public propostas;
    
    function propostasLength() public view returns (uint) {
        return propostas.length;
    }

    // Guarda se cada endereço já votou
    mapping(address => bool) public jaVotou;

    // Cria as propostas
    constructor(string[] memory nomes) {
        for (uint i = 0; i < nomes.length; i++) {
            propostas.push(Proposta({
                nome: nomes[i],
                votos: 0
            }));
        }
    }

    // Permite que uma pessoa vote em uma proposta
    function votar(uint indice) public {
        require(!jaVotou[msg.sender], "Voce ja votou.");

        require(
            indice < propostas.length,
            "Proposta invalida."
        );

        jaVotou[msg.sender] = true;

        propostas[indice].votos++;
    }

    // Retorna a proposta vencedora
    function propostaVencedora()
        public
        view
        returns (string memory nome)
    {
        uint maiorNumeroDeVotos = 0;
        uint indiceVencedor = 0;

        for (uint i = 0; i < propostas.length; i++) {
            if (propostas[i].votos > maiorNumeroDeVotos) {
                maiorNumeroDeVotos = propostas[i].votos;
                indiceVencedor = i;
            }
        }

        return propostas[indiceVencedor].nome;
    }
}
