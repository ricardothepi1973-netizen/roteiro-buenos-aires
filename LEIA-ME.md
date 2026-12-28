> **DOCUMENTAÇÃO DA VERSÃO 1.0 (ARQUIVO HISTÓRICO).** Para o aplicativo atual, consulte [README.md](./README.md). Os roteiros passaram a vir de `roteiro.json` e as alterações locais usam IndexedDB; o dia 30 inclui Galileo e o supermercado foi transferido para 31/12 (se aberto).

# Buenos Aires — Roteiro da Família (PWA v1.0)

Aplicativo web instalável no Android, com agenda editável de **30/12/2026 a 08/01/2027**.

## O que funciona agora

- Dia **30/12** preenchido: voos G3 1753 e G3 7708, Aeroparque, Juana Manso 590, Dandy Madero, supermercado DIA e Puente de la Mujer.
- Demais dias preparados para planejamento progressivo; só o dia 30 está consolidado.
- Editar, adicionar, excluir, reorganizar e marcar etapas como concluídas.
- Abrir navegação e rotas no **Google Maps** no Android (Maps URLs oficiais; não exigem chave de API).
- Mapa visual interno online com OpenStreetMap (Leaflet e geocodificação sob demanda), se os serviços externos estiverem acessíveis.
- Registrar gastos em reais ou pesos, sem conversão automática.
- Salvar automaticamente no navegador local, inclusive para consulta offline do roteiro, depois da primeira visita online.
- Exportar/importar backup em JSON para transferir dados entre aparelhos.

## Como testar no computador

Descompacte os arquivos e, dentro da pasta, execute:

```bash
python -m http.server 8080
```

Abra `http://localhost:8080` no Chrome. O endereço local serve para testes; para instalar no Android, publique em HTTPS.

## Como colocar no Android (maneira simples)

1. Descompacte este ZIP.
2. Publique **todos os arquivos mantendo as pastas** em um serviço de hospedagem de arquivos estáticos com HTTPS (por exemplo, GitHub Pages ou Netlify). **A publicação não está feita** neste ZIP.
3. Abra o URL publicado no **Google Chrome do Android**.
4. No menu **⋮** do Chrome, escolha **Adicionar à tela inicial** / **Instalar aplicativo**, quando disponível.
5. Abra o ícone **BA Roteiro**. Após uma primeira visita online, os arquivos essenciais são mantidos em cache.

### GitHub Pages (opção de hospedagem)

- Crie um repositório, faça upload dos arquivos da pasta `buenos-aires-pwa` **para a raiz do repositório**.
- Em `Settings > Pages`, selecione `Deploy from a branch`, branch `main`, pasta `/ (root)` e salve.
- Use o link HTTPS gerado pelo GitHub Pages. A publicação pode levar algum tempo, mas não depende de conta Google Cloud.

## Limitações importantes

- **Não há sincronização automática entre celulares nem entre o aplicativo e este chat.** O backup JSON é manual; cada celular tem seus próprios dados.
- O roteiro offline é acessível após visitar o app com internet e o service worker concluir seu cache. **Mapas e navegação por GPS exigem conexão** (salvo eventuais mapas offline previamente baixados no aplicativo Google Maps).
- O Google Maps é usado para **abrir rotas e navegação**. A **Google Maps JavaScript API** não está embutida: mapas integrados do Google dependem de projeto Google Cloud, chave de API, faturamento e restrições de segurança.
- O mapa interno é alimentado pelo **OpenStreetMap**. As posições de endereços são geocodificadas em baixa frequência ao acessar a aba Mapa, com cache local. A linha pontilhada, quando aparece, indica a ordem de visitas, não o caminho pelas ruas. Os dados do OpenStreetMap estão sujeitos a disponibilidade e condições de uso.
- Datas, voos e horários sugeridos devem ser reconfirmados com as empresas; restaurantes e supermercados podem mudar de horário em feriados.
- Dados do roteiro ficam no armazenamento local do navegador. Limpar os dados do site pode apagá-los: faça backups periódicos.

## Ajustes futuros

- Sincronização Firebase com autenticação e permissões por usuário.
- Mapa integrado com **Google Maps JavaScript API**, caso haja chave configurada e restrita ao domínio.
- Integração automatizada com uma planilha/base de dados ou editor externo.
- Importar de modo estruturado os locais favoritos do Google Maps, se houver dados exportados acessíveis.

## Fontes técnicas

- Google Maps URLs: https://developers.google.com/maps/documentation/urls/get-started
- Google Maps JS API: https://developers.google.com/maps/documentation/javascript/get-api-key
- PWA instalável: https://developer.chrome.com/blog/update-install-criteria
- OpenStreetMap / Leaflet: https://leafletjs.com/
- Política Nominatim: https://operations.osmfoundation.org/policies/nominatim/
