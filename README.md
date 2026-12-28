# Buenos Aires — Roteiro da Família (PWA v2.1.0)

Aplicativo Android instalável pelo Chrome: https://ricardothepi1973-netizen.github.io/roteiro-buenos-aires/

## Arquitetura

- `roteiro.json`: roteiro oficial versionado no GitHub. Para publicar alterações, edite os dias e **aumente `revision` em 1**. Preserve o `id` de etapas existentes.
- `app.js`: lógica da interface, edição, transferência entre datas, ordenação automática por hora e fusão entre roteiro publicado e edições locais.
- `storage.js`: armazenamento principal do usuário em **IndexedDB**. O `localStorage` permanece como backup legado e para preferências.
- `sw.js`: service worker com política *network-first* para a interface e o `roteiro.json`, usando cache como contingência offline.
- `index.html`, `styles.css`, `manifest.webmanifest`, `icons/`: interface e instalação.

## Como atualizar o roteiro

1. Altere apenas o `roteiro.json` para incluir/remover atividades oficiais. Preserve os IDs existentes sempre que modificar uma atividade. Para atividades novas, crie um ID único.
2. **Incremente `revision`**, por exemplo de 4 para 5.
3. Publique o commit na branch `main` do repositório. O GitHub Pages atualiza o arquivo.
4. Ao abrir o aplicativo com internet, ou em **Ajustes → Verificar atualizações agora**, o Android consulta a versão nova e integra alterações, preservando etapas locais editadas, movidas ou excluídas e as despesas.

Para **mudar o código** do aplicativo, publique também os arquivos JavaScript/HTML alterados e incremente a versão do cache no `sw.js`. Não é necessário alterar o service worker para atualizações apenas do `roteiro.json`.

## Mover uma etapa entre datas

Na data de origem, toque em **Mover data** ou **Editar**, escolha a nova data e confirme. O mesmo horário é preservado até que seja alterado e o roteiro das duas datas é reordenado automaticamente pelo horário. Não existem mais setas de reordenação manual.

## Limites atuais

- IndexedDB armazena dados no aparelho; **não é um servidor nem sincroniza automaticamente os celulares**.
- O `roteiro.json` publica apenas a agenda base. Edições particulares do Android não voltam para o repositório. Para compartilhar essas edições use **Ajustes → Exportar backup / Importar backup**.
- O roteiro funciona offline após a primeira visita com sucesso, mas mapas internos online e navegação no Google Maps podem requerer conexão.
- Ao limpar dados do navegador, as alterações podem ser perdidas. Faça backups.
- Para sincronização compartilhada em tempo real, será preciso configurar um serviço remoto (por exemplo, Firebase/Firestore) e autenticação; **não publique credenciais nem acesso irrestrito de escrita**.

## Testes realizados

Checagem de sintaxe dos scripts, existência de arquivos e testes da mesclagem de revisões, incluindo etapas movidas, horários editados, etapas novas e preservação de despesas. Falta validar a experiência visual em um Android real.

## Controle financeiro (v2.1.0)

- Registre despesas em BRL, ARS ou USD, com categoria, data e forma de pagamento opcional; edite ou exclua os lançamentos.
- No roteiro, toque em **Gasto** para lançar uma despesa vinculada à etapa. Transferir ou excluir a etapa não altera o registro da despesa nem a data do pagamento.
- Em **Gastos**, defina limites independentes por moeda em **Orçamento**. Totais e saldo são calculados sobre toda a viagem; os filtros de dia, moeda e categoria afetam apenas o resumo filtrado e a lista.
- Não há consulta ou conversão de câmbio. Não lance uma mesma compra em duas moedas.
- Os novos campos são opcionais no estado existente, sem alterar o esquema do IndexedDB, o `roteiro.json` (revisão 4) ou o formato-base do backup. Gastos antigos aparecem como “Sem categoria”.

Teste de regressão do controle financeiro (DOM e armazenamento simulados): `node tests/finance.test.cjs` a partir da raiz. A validação visual e do service worker em Android real continua necessária.
