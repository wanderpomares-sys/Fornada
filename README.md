# Fornada

Gestão de fábrica de pão congelado, dividida por área, cada uma com sua cor:

- **Comercial:** clientes, tabela de preço por cliente, produtos, pedidos (portal do cliente, vendedor e escritório) e painel de vendas.
- **Logística:** regiões com dias de entrega e horário de corte, distância de cada cliente, rotas do dia agrupadas por região, mapa, romaneio, viagens com km do painel na saída e na volta comparado ao previsto, abastecimentos com foto do cupom e consumo km/l com alerta.
- **Produção:** produção somada por produto, lotes com validade e temperatura da câmara fria.
- **Comodato e Técnico:** ficha do equipamento com QR, contrato assinado no celular, mínimo combinado x compra do mês e chamados de manutenção.
- **Treinamento:** receitas com vídeo, guia de preparo com cronômetro, registro de treinados e cardápio de fotos.
- **Custos e Financeiro:** custo por kg (direto ou pela receita de insumos), custos fixos e variáveis, margem e lucro por cliente com frete, contas a receber.
- **Fiscal:** próxima etapa, tratada à parte (nada calculado).

Perfis no celular: vendedor (funciona sem internet), entregador (rota, foto, assinatura, km e abastecimento) e portal do cliente.

- `index.html` e `app.js`: o app. `fonte/`: o código separado por área (`fonte/build.sh` junta em `app.js`).
- `manifest.webmanifest`, `sw.js`, `icon-*.png`: instalação como app e funcionamento sem internet.
- `og.jpg`: prévia ao compartilhar o link.
- `privacidade.html`, `termos.html`, `excluir-conta.html`: páginas exigidas pela Google Play.
- `supabase/schema.sql`: tabelas `pao_*` e regras de acesso (RLS) por empresa e por cliente, no projeto Smart Finance Family.

## Contato
contato@wprepresenta-apps.com.br
