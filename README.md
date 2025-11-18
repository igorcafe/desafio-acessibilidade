# Desafio Técnico - Hand Talk

Ferramenta de análise de acessibilidade de sites que leva em conta título, imagens e inputs.

## Rodando local

Requisitos:
- Docker Compose

```shell
docker compose up --build --watch
```

Tanto o frontend quanto o backend possuem live reload, então alterações no `src/` causará um reload da aplicação e alterações no `package*.json` causarão um rebuild.

Acesse o frontend no endereço http://localhost:8080 e o backend em http://localhost:3000.

## Decisões arquiteturais

Apliquei o princípio KISS e mantive a organização simples e coesa.
Também busquei aplicar a ideia da Vertical Slice Architecture, onde organizamos o código, arquivos e pastas por feature, em vez dos formatos tradicionais por camadas.
Dessa forma o código pode crescer em tamanho e complexidade, sem que a complexidade de uma feature interfira na outra.


## Trade-offs e melhorias

Por conta do curto tempo e compromissos pessoais, não consegui fazer algumas coisas como fazer um design mais bacana, colocar websocket para mostrar o status em tempo real da análise, adicionar animações para mostrar o resultado.

## Estratégia de deploy em produção na AWS

Para o frontend, eu faria o build pelo CI/CD já configurado e subiria os artefatos para o S3 e distribuiria pelo CloudFront e certificado SSL usando ACM.

Para a API, eu faria deploy numa Lambda, por ter um custo mais baixo e uma facilidade maior de escalar, além de no futuro ser fácil conectar com serviços como SQS para processamento assíncrono.

Para o banco de dados usaria o DocumentDB no lugar do MongoDB Atlas por aparentar ser mais simples de gerenciar e ter praticamente as mesmas features relativas a escalabilidade, backups e monitoramento.


## Desafios de escalabilidade

### Processamento assíncrono

Da forma que foi feito o projeto, a cada requisição o backend processa de forma **síncrona**, consultando o site, fazendo parse do HTML e processando o DOM.

Dessa forma, se um site demorar a responder, a conexão TCP do cliente com o backend vai ficar "pendurada" por um período longo de tempo, o que limita a quantidade de usuários simultâneos em um servidor comum. Já no caso proposto que seria usando Lambda, isso acarretaria em **mais custos de cloud** e potencialmente atingiria o limite de concorrência da região, fazendo com que os requests falhassem.

Para mitigar o problema anterior, uma solução seria usar processamento assíncrono com filas.
Dessa forma, a lambda em vez de processar imediatamente a URL, faria só uma validação básica, colocaria o job na **fila SQS** e retornaria imediatamente um status `202 Accepted`.

Daí eu criaria outra lambda para processar esses jobs, conectada a fila do SQS, que essa sim consultaria o site e salvaria o resultado no banco.

Para mostrar o resultado para o usuário, há várias opções.
Uma delas é ter um endpoint de resultado do processamento e usar **Server-Sent Events** para retornar atualizações em tempo real. A desvantagem é que eu teria da mesma forma uma conexão pendurada, mas se isso não for um problema seria a solução mais simples em tempo real.

Outra opção é usar **short polling**, e a cada 5 segundos consultar num endpoint se a análise finalizou. A desvantagem é, claro, o delay da resposta em relação ao tempo que o processamento terminou.

### Cache do resultado

Outro problema é que a mesma URL pode ser analisada múltiplas vezes num curto período de tempo, o que seria um desperdício de recursos e um limitante da escalabilidade. E também, consultar os resultados requer "bater" no banco de dados, que armazena os dados em uma memória durável, ordem de vezes mais lenta que a memória RAM.

Há várias otimizações possíveis com cache, como por exemplo:

1. Cache de uma URL recém processada

Um cache com TTL de 5 minutos do resultado da análise de uma URL, evitando analisar novamente um site que provavelmente não vai ter mudado neses curto intervalo de tempo, então eu consideraria que o resultado da análise não mudou.

Esse cache pode ser feito com ElastiCache na AWS.

2. Cache do resultado com base no hash da página

Mesmo que a opção 1 dê cache miss, ainda é possível fazer um segundo cache com base no hash da página, dessa forma se a página não mudou mesmo após dias, não é necessário processar o DOM, etc.
Nesse cache não é necessário ter TTL.

Ou ainda, guardar a hash como um campo do resultado no MongoDB. Apesar de não ser um cache em RAM, ainda poderá ser mais rápido do que processar a página novamente.

### Microsserviços

Pela proposta anterior de usar uma lambda para receber o request e outra para processar, de forma assíncrona, a URL, vejo que essa configuração já é suficiente para atingir praticamente todas as vantagens de um microsserviço em questão de escala.

Para casos muito extremos, poderia também se beneficiar de ter um banco de escrita e outro de leitura, mas também teria os desafios que a inconsistência dos dados traz.

## Checklist

### Geral

- [x] Historico de commits limpo, atomico e semantico
- [x] Monorepo
- [x] Descrever quais melhorias faria com mais tempo
- [x] Descrever estrategia de deploy (servicos AWS, justificativa)
- [x] Descrever possiveis gargalos em alta escala (+ propostas para suportar a carga)
- [ ] Diferencial: adicionar progresso em tempo real (Websockets ou SSE)
- [ ] Diferencial: script de configuracao ou execucao
- [x] Diferencial: ser executavel via docker compose
- [ ] Diferencial: pagina de listar resultados históricos

### Frontend

- [x] Campo input de URL
- [x] Label para o input de URL
- [x] Tratar e mostrar erros do backend
- [x] Botão "analisar"
- [x] Consumir endpoint `/api/analyse`
- [x] Exibir o resultado da análise
- [x] Mostrar as linhas que estão violando as regras
- [ ] Estruturar os arquivos e pastas
- [ ] Fazer testes E2E
- [ ] Checar que a propria interface segue WCAG
- [ ] pipeline CI/CD para executar testes
- [ ] Descrever no README as decisoes arquiteturais


### Backend

- [x] Endpoint analyse
- [x] Validar URL antes de processar
- [x] Retornar erros num formato padronizado para o frontend
- [x] Verificar se título existe
- [x] Verificar se imagens tem `alt`
- [x] Verificar se os `input`s possuem `label`
- [ ] Persistir resultado no mongoDB (url, timestamp, resultados)
- [ ] Estruturar os arquivos e pastas
- [ ] Adicionar testes unitarios com HTMLs
- [ ] Descrever no README as decisoes arquiteturais
