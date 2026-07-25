# 👁️ Mapa de Visão - Teste de Campo Visual (Campimetria)

Aplicação web interativa desenvolvida em **React + Vite + Tailwind CSS** para autoavaliação, mapeamento perimétrico e acompanhamento temporal do campo visual humano (Olho Esquerdo - OE e Olho Direito - OD).

---

## 🌟 Principais Funcionalidades

- **Mapeamento em 3 Estados de Nitidez**:
  - **Verde (`M` ou `←`)**: Viso / Nítido.
  - **Amarelo (`K` ou `↓`)**: Visão Embaçada / Escotoma Relativo.
  - **Vermelho (`O` ou `→`)**: Não Visto / Ponto Cego.
- **Ponto de Fixação Central**: Cruz vermelha neon com iluminação brilhante para manter a visão foveal.
- **Marcador Ativo de Alta Percepção**: Moldura azul com anel circular amarelo (60%) e ponto roxo central para contraste ideal.
- **Refinamento Infinito Exponencial**:
  - **Fase 1**: Varredura Primária (100%).
  - **Fase 2**: Ajuste Fino Nível 1 (50% do tamanho).
  - **Fase 3**: Ajuste Fino Nível 2 (25% do tamanho).
  - **Fase N**: Subdivisão exponencial `(1/2)^N` para silhueta perfeita do campo afetado.
- **Aviso Central de Transição de Fases**: Alerta em pop-up informativo em cada mudança de nível.
- **Atualização em Tempo Real**: Renderização live das cores dos sub-quadrantes no mapa.
- **Histórico & Laudo Exportável**:
  - Salvamento automático em `localStorage`.
  - Download do mapa topográfico em imagem **PNG** de alta resolução.
  - Exclusão com confirmação inline integrada.

---

## 🚀 Como Executar Localmente

### Pré-requisitos
- Node.js (v18 ou superior)
- npm

### Passos:
```bash
# Instalar dependências
npm install

# Iniciar o servidor de desenvolvimento local
npm run dev
```

Acesse no seu navegador: **`http://localhost:3000`**

---

## 🛠️ Tecnologias Utilizadas

- **React 18**: Interface reativa e controle de estados da grade.
- **Vite 5**: Bundler ultra-rápido para desenvolvimento e build.
- **Tailwind CSS**: Estilização moderna em tema escuro (Dark Mode).
- **Lucide React**: Ícones vetoriais elegantes.
- **html-to-image**: Geração e download em PNG dos mapas de visão.

---

## ⚠️ Nota Importante de Saúde

Este aplicativo é um protótipo de autoavaliação e triagem visual. Ele não substitui a consulta com um médico oftalmologista e exames perimétricos computadorizados de grau clínico (ex: Perimetria de Humphrey / Octopuss).
