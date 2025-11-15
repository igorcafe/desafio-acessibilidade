# Checklist

## Geral

- [ ] Historico de commits limpo, atomico e semantico
- [x] Monorepo
- [ ] Descrever quais melhorias faria com mais tempo
- [ ] Descrever estrategia de deploy (servicos AWS, justificativa)
- [ ] Descrever possiveis gargalos em alta escala (+ propostas para suportar a carga)
- [ ] Diferencial: adicionar progresso em tempo real (Websockets ou SSE)
- [ ] Diferencial: script de configuracao ou execucao
- [x] Diferencial: ser executavel via docker compose
- [ ] Diferencial: pagina de listar resultados históricos

## Frontend

- [x] Campo input de URL
- [ ] Label para o input de URL
- [x] Botão "analisar"
- [x] Consumir endpoint `/api/analyse`
- [x] Exibir o resultado da análise
- [x] Mostrar as linhas que estão violando as regras
- [ ] Fazer testes E2E
- [ ] Checar que a propria interface segue WCAG
- [ ] pipeline CI/CD para executar testes
- [ ] Descrever no README as decisoes arquiteturais


## Backend

- [x] Endpoint analyse
- [ ] Validar URL antes de processar
- [x] Verificar se título existe
- [x] Verificar se imagens tem `alt`
- [x] Verificar se os `input`s possuem `label`
- [ ] Persistir resultado no mongoDB (url, timestamp, resultados)
- [ ] Adicionar testes unitarios com HTMLs
- [ ] Descrever no README as decisoes arquiteturais
