# Subindo o projeto em uma Scratch Org

Este guia mostra como preparar o ambiente e fazer o deploy do app em uma Scratch Org do Salesforce.

## Pré-requisitos

- [Node.js](https://nodejs.org/) v22 ou superior
- [Salesforce CLI](https://developer.salesforce.com/tools/salesforcecli) instalado (`sf`)
- Uma org com **Dev Hub** habilitado

---

## 1. Conectar o Dev Hub

Autentique sua org de Dev Hub. Ela será usada para criar e gerenciar Scratch Orgs.

```bash
sf org login web --set-default-dev-hub --alias meu-devhub
```

Confirme que o Dev Hub está ativo:

```bash
sf org list
```

---

## 2. Criar a Scratch Org

A partir da raiz do projeto SFDX (diretório que contém `force-app/` e `sfdx-project.json`):

```bash
sf org create scratch \
  --definition-file config/project-scratch-def.json \
  --alias minha-scratch \
  --set-default \
  --duration-days 30
```

> **Nota:** O campo `--duration-days` pode ser de 1 a 30. Use 30 para ter mais tempo de testes.

---

## 3. Ativar o React Development with Agentforce Vibes and Salesforce Multi-Framework (Beta)

Esta funcionalidade precisa ser habilitada manualmente na Scratch Org antes do deploy.

1. Abra a Scratch Org no navegador:
   ```bash
   sf org open --target-org minha-scratch
   ```

2. No Salesforce, acesse **Setup** (ícone de engrenagem → *Setup*)

3. Na barra de busca rápida, pesquise por **`Multi-Framework`**

4. Localize a opção **React Development with Agentforce Vibes and Salesforce Multi-Framework (Beta)** e ative o toggle

> **Atenção:** Sem esta etapa, o deploy do UI Bundle será rejeitado pela org.

---

## 4. Instalar dependências e gerar o build

A partir do diretório do UI Bundle:

```bash
cd force-app/main/default/uiBundles/meuprimeiroapp
npm install
npm run build
```

O build compilado será gerado em `dist/` dentro do diretório do UI Bundle. O comando `npm run build` executa `tsc -b && vite build`, ou seja, faz a checagem de tipos TypeScript antes de compilar.

---

## 5. Fazer o deploy na Scratch Org

De volta à raiz do projeto SFDX, execute o deploy:

```bash
cd -

sf project deploy start \
  --source-dir force-app/main/default/uiBundles \
  --target-org minha-scratch
```

Para fazer o deploy de todos os metadados do projeto de uma vez:

```bash
sf project deploy start \
  --source-dir force-app \
  --target-org minha-scratch
```

---

## 6. Acessar o app

Após o deploy concluído, abra a Scratch Org:

```bash
sf org open --target-org minha-scratch
```

No Salesforce, clique no **App Launcher** (ícone de grade 3×3) e busque por **`Gerenciador de oportunidades`**.

---

## Resumo dos comandos

```bash
# 1. Autenticar Dev Hub
sf org login web --set-default-dev-hub --alias meu-devhub

# 2. Criar Scratch Org
sf org create scratch --definition-file config/project-scratch-def.json --alias minha-scratch --set-default --duration-days 30

# 3. Abrir Scratch Org para ativar o Beta no Setup
sf org open --target-org minha-scratch

# 4. Build do app
cd force-app/main/default/uiBundles/meuprimeiroapp && npm install && npm run build && cd -

# 5. Deploy
sf project deploy start --source-dir force-app/main/default/uiBundles --target-org minha-scratch

# 6. Abrir e testar
sf org open --target-org minha-scratch
```

---

## Limitações do Beta

- O deploy em orgs de **produção não é suportado** durante o período Beta
- O posicionamento via drag-and-drop no **Lightning App Builder** ainda não está disponível para componentes React
- Algumas APIs da plataforma podem não estar disponíveis no runtime Beta — consulte a [documentação oficial](https://developer.salesforce.com/docs/platform/einstein-for-devs/guide/reactdev-overview.html) para a lista atualizada