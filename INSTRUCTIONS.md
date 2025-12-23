# Configuração do CDE Fácil

O projeto foi inicializado com sucesso! Siga os passos abaixo para rodar a aplicação.

## 1. Configurar o Supabase

1. Crie um novo projeto no [Supabase](https://supabase.com).
2. Vá em **Project Settings > API** e copie:
   - Project URL
   - `anon` public key
3. Crie um arquivo `.env.local` na raiz do projeto (`cde-inventory`) e cole as chaves:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=sua-url-aqui
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-aqui
   ```

## 2. Criar as Tabelas (Banco de Dados)

1. No Supabase, vá em **SQL Editor**.
2. Clique em **New Query**.
3. Copie o conteúdo do arquivo `schema.sql` (localizado na raiz do projeto) e cole no editor.
4. Clique em **Run** para criar as tabelas de Produtos, Estoque e Pedidos.

## 3. Rodar o Projeto

Abra o terminal na pasta `cde-inventory` e execute:

```bash
npm run dev
```

Acesse `http://localhost:3000` no seu navegador.

## Funcionalidades Implementadas

- **Login**: Autenticação via Supabase.
- **Dashboard**: Layout com Sidebar e Cards de visão geral.
- **Produtos**: Listagem e Cadastro de novos produtos.
- **Design**: Interface premium e moderna com CSS personalizado.
