# Buenos Aires — Roteiro da Família (PWA v3.0.1)

Aplicativo Android instalável pelo Chrome: https://ricardothepi1973-netizen.github.io/roteiro-buenos-aires/

## Conclusão de etapas na versão 3.0.1

No roteiro, toque em **Concluído** para marcar a etapa. O botão muda para **✓ Feito** e o contador mostra quantas etapas do dia foram concluídas. Para desmarcar, toque em **✓ Feito**.

Cada toque atualiza a tela e grava a mudança localmente, inclusive sem internet. A confirmação da nuvem mantém a posição na agenda. Se uma pessoa marcar a etapa e outra mudar a data ou o horário, o app combina as duas alterações. Edições incompatíveis continuam exigindo uma escolha em Ajustes.

Para receber a atualização, reabra o app conectado à internet e confira a versão no cabeçalho. Não é preciso limpar os dados do navegador, restaurar o roteiro, desvincular a conta ou mudar a revisão de `roteiro.json`.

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

## Limites do armazenamento local e modo offline

- IndexedDB armazena dados no aparelho. A sincronização entre dispositivos é opcional e depende do Firestore (v3.0.0).
- O `roteiro.json` publica apenas a agenda base. Edições particulares não voltam para o repositório. Use a sincronização autenticada ou, sem vínculo, **Ajustes → Exportar backup / Importar backup**.
- O roteiro funciona offline após a primeira visita com sucesso, mas mapas internos online e navegação no Google Maps podem requerer conexão.
- Ao limpar dados do navegador, as alterações podem ser perdidas. Faça backups.
- A sincronização usa Firebase/Firestore e autenticação Google; **não publique credenciais administrativas nem acesso irrestrito de escrita**.

## Testes realizados

Checagem de sintaxe dos scripts, existência de arquivos e testes da mesclagem de revisões, incluindo etapas movidas, horários editados, etapas novas e preservação de despesas. Falta validar a experiência visual em um Android real.

## Controle financeiro (v2.1.0)

- Registre despesas em BRL, ARS ou USD, com categoria, data e forma de pagamento opcional; edite ou exclua os lançamentos.
- No roteiro, toque em **Gasto** para lançar uma despesa vinculada à etapa. Transferir ou excluir a etapa não altera o registro da despesa nem a data do pagamento.
- Em **Gastos**, defina limites independentes por moeda em **Orçamento**. Totais e saldo são calculados sobre toda a viagem; os filtros de dia, moeda e categoria afetam apenas o resumo filtrado e a lista.
- Não há consulta ou conversão de câmbio. Não lance uma mesma compra em duas moedas.
- Os novos campos são opcionais no estado existente, sem alterar o esquema do IndexedDB, o `roteiro.json` (revisão 4) ou o formato-base do backup. Gastos antigos aparecem como “Sem categoria”.

Teste de regressão do controle financeiro (DOM e armazenamento simulados): `node tests/finance.test.cjs` a partir da raiz. A validação visual e do service worker em Android real continua necessária.

## Versão 3.0.0 — sincronização familiar

A versão 3.0.0 integra o projeto Firebase `roteiro-buenos-aires-2026-27` (Spark, Firestore Standard em São Paulo, Google Authentication ativo e domínio GitHub Pages autorizado). A revisão 4 do roteiro e o armazenamento IndexedDB permanecem intactos. A tela de ajustes contém login, vinculação, status, atualização manual, autorização de integrantes e cópias anteriores à sincronização.

### Preparação do Firebase (projeto regular, plano gratuito quando suficiente)

1. Crie um projeto próprio no [Firebase Console](https://console.firebase.google.com/). Não habilite serviços pagos nem Analytics se desnecessários. Crie um app Web.
2. Em Authentication → Sign-in method, ative Google e selecione um e-mail de suporte. Em Settings → Authorized domains, adicione `ricardothepi1973-netizen.github.io` (e o domínio de homologação, se utilizado).
3. Crie a base Firestore em modo de produção. Escolha a localização adequadamente antes de criar (não é possível alterá-la depois).
4. Antes de publicar `firestore.rules`, substitua `OWNER_GOOGLE_EMAIL_REPLACE_BEFORE_DEPLOY` pelo e-mail verificado do proprietário. O e-mail real já foi configurado diretamente no Console Firebase e não deve ser incluído no repositório público. Não faça deploy automático do modelo sem essa substituição. **Nunca** use regras de leitura e escrita abertas. A regra restringe acesso ao UID proprietário ou integrante autenticado com e-mail verificado e autorizado. Não permite listar todas as viagens ou excluí-las.
5. Copie o objeto de configuração do app Web para `firebase-config.js` como `window.BAFirebaseConfig = { ... };`. É configuração pública Web, não credencial administrativa. Nunca inclua arquivo de conta de serviço, senha, token de administrador ou segredo OAuth.
6. O Firebase está configurado e as regras restritivas publicadas. Na primeira utilização, valide o login Google, a aplicação das regras (conta proprietária, integrante autorizado, visitante não autorizado), a recuperação offline, a reconexão e a instalação Android; inicie pelo celular com os dados reais.

### Migração e uso

1. No **celular que já possui os gastos**, exporte o backup JSON em Ajustes; guarde-o em local seguro.
2. Após a versão 3.0.0 estar publicada, entre com a conta Google nesse aparelho e selecione **Conectar minha viagem**. Confirme a criação da base com os dados do celular.
3. Aguarde o status sincronizado. No computador, entre com **a mesma conta** e conecte a viagem existente. Depois de confirmação, o roteiro e orçamento da nuvem passam a ser usados nesse PC; gastos locais com IDs diferentes são incorporados e a cópia anterior ao ingresso fica disponível para download.
4. Para outra conta Google, o proprietário pode autorizar o e-mail em Ajustes; envie o código da viagem ao integrante. Ele entra com a própria conta, escolhe **Entrar em viagem compartilhada** e fornece o código. O código por si só não concede acesso.
5. Offline, a agenda e os gastos continuam disponíveis no IndexedDB. Ao voltar a conexão, o app compara com a última base confirmada e executa transações Firestore. Alterações em entidades diferentes são combinadas; alterações concorrentes incompatíveis na mesma entidade exigem escolha explícita. Desvincular para de sincronizar sem apagar a cópia local. Sair da conta não apaga os dados deste aparelho. Backup completo ou reset ficam bloqueados enquanto há vínculo, para evitar apagar dados da família na nuvem.
6. Mantenha backups independentes: dados locais e na nuvem não são uma estratégia de backup versionado. O limite do estado sincronizado é propositalmente conservador (150 mil caracteres). Valores não são convertidos entre moedas.

### Testes de homologação

```sh
node --test tests/*.test.cjs
```

Testes executados: regressões da agenda e do financeiro, união de alterações em registros distintos, detecção de conflitos, transferência de etapa, exclusão, primeira migração e manutenção da revisão. As regras foram publicadas no ambiente Firebase real. A validação ponta a ponta com os dispositivos do proprietário, o login real e os cenários de permissão ainda precisa ser feita. Não inicie a migração pelo computador vazio.
