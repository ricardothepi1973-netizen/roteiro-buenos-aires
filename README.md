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

## Versão 3.0.0 (ramo de homologação) — sincronização familiar

A versão 2.1.0 em `main` permanece estável enquanto a nuvem não for configurada e validada. A revisão 4 do roteiro e o armazenamento IndexedDB permanecem intactos. A tela de ajustes contém login, vinculação, status, atualização manual, autorização de integrantes e cópias anteriores à sincronização.

### Preparação do Firebase (projeto regular, plano gratuito quando suficiente)

1. Crie um projeto próprio no [Firebase Console](https://console.firebase.google.com/). Não habilite serviços pagos nem Analytics se desnecessários. Crie um app Web.
2. Em Authentication → Sign-in method, ative Google e selecione um e-mail de suporte. Em Settings → Authorized domains, adicione `ricardothepi1973-netizen.github.io` (e o domínio de homologação, se utilizado).
3. Crie a base Firestore em modo de produção. Escolha a localização adequadamente antes de criar (não é possível alterá-la depois).
4. Publique integralmente `firestore.rules` na aba Regras do Firestore. **Nunca** use regras de leitura e escrita abertas. A regra restringe acesso ao UID proprietário ou integrante autenticado com e-mail verificado e autorizado. Não permite listar todas as viagens ou excluí-las.
5. Copie o objeto de configuração do app Web para `firebase-config.js` como `window.BAFirebaseConfig = { ... };`. É configuração pública Web, não credencial administrativa. Nunca inclua arquivo de conta de serviço, senha, token de administrador ou segredo OAuth.
6. Antes de unir o ramo à versão publicada, teste o login Google, a aplicação das regras (conta proprietária, integrante autorizado, visitante não autorizado), a recuperação local offline, a reconexão e a instalação Android. Não publique o código sem a configuração e as regras efetivamente ativas.

### Migração e uso

1. No **celular que já possui os gastos**, exporte o backup JSON em Ajustes; guarde-o em local seguro.
2. Após a versão 3.0.0 estar publicada, entre com a conta Google nesse aparelho e selecione **Conectar minha viagem**. Confirme a criação da base com os dados do celular.
3. Aguarde o status sincronizado. No computador, entre com **a mesma conta** e conecte a viagem existente. Depois de confirmação, o roteiro e orçamento da nuvem passam a ser usados nesse PC; gastos locais com IDs diferentes são incorporados e a cópia anterior ao ingresso fica disponível para download.
4. Para outra conta Google, o proprietário pode autorizar o e-mail em Ajustes; envie o código da viagem ao integrante. Ele entra com a própria conta, escolhe **Entrar em viagem compartilhada** e fornece o código. O código por si só não concede acesso.
5. Offline, a agenda e os gastos continuam disponíveis no IndexedDB. Ao voltar a conexão, o app compara com a última base confirmada e executa transações Firestore. Alterações em entidades diferentes são combinadas; alterações concorrentes incompatíveis na mesma entidade exigem escolha explícita. Desvincular para de sincronizar sem apagar a cópia local. Sair da conta não apaga os dados deste aparelho. Backup completo ou reset ficam bloqueados enquanto há vínculo, para evitar apagar dados da família na nuvem.
6. Mantenha backups independentes: dados locais e na nuvem não são uma estratégia de backup versionado. O limite do estado sincronizado é propositalmente conservador (150 mil caracteres). Valores não são convertidos entre moedas.

### Testes de homologação

```sh
node tests/finance.test.cjs
node tests/cloud.test.cjs
```

Testes executados: regressões da agenda e do financeiro, união de alterações em registros distintos, detecção de conflitos, transferência de etapa, exclusão, primeira migração e manutenção da revisão. O ambiente Firebase real e as regras ainda devem ser validados antes da publicação.
