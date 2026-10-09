# Sistema de Votação em BLOCKCHAIN

## Passo a Passo para inicializar a aplicação:
Para inicializar a aplicação localmente, siga os passos abaixo:

### 1. Inicializar o nó local da blockchain.
    Abra o terminal na pasta raiz do projeto e execute:
        npx hardhat node --hostname 0.0.0.0  
    *Mantenha este terminal aberto enquanto estiver utilizando a aplicação.

### 2 Implantar o contrato.
Obs: Caso o contrato ainda não esteja compilado execute:
    npx hardhat compile

    Em uma segunda janela do terminal, ainda na raiz do projeto execute:
        npx hardhat run scripts/deploy.js --network localhost
    *Esse comando realiza o deploy do contrato na blockchain local e atualiza o arquivo contrato-endereco.json com o endereço do contrato.

### 3 Iniciar o FrontEnd.
    Abra uma terceira janela do terminal e execute:
        npm run dev -- --host
    *Abra o endereço retornado pelo Vite em um navegador web, também mantenha este terminal aberto enquanto estiver utilizando a aplicação.

### Resultados das ações:
Alguns resultados das ações serão exibidos no DevTools do seu navegador.
    Para acessar os resultados, no navegador pressione a tecla "F12" e selecione a aba "Console".


