/**
 * ============================================================================
 * CONFIGURAÇÃO DO SITE DE VOTAÇÃO — XXI ENCONTRO SGM 2027
 * Paróquia São Judas Tadeu - Taguatinga (Arquidiocese de Brasília)
 * ============================================================================
 * Todos os 5 modelos estão padronizados na mesma dupla de cores e tonalidades:
 * Cor 1: Branca (Estampa Azul-Marinho) + Cor 2: Azul-Marinho (Estampa Branca)
 * Tecido: 100% Poliéster
 */

const CONFIG_VOTACAO = {
  // URL conectada à sua Planilha do Google (Urna Secreta da ED):
  URL_PLANILHA_GOOGLE: "https://script.google.com/macros/s/AKfycbwTFXB3YzlKigwZ83rNH8HlDB_IojS4Uwwq61RbWh-y7LYfGijjInWIksPMmYMwGhA/exec",

  ARQUIDIOCESE: "Arquidiocese de Brasília",
  PAROQUIA: "Paróquia São Judas Tadeu • Taguatinga",
  ENCONTRO: "XXI Encontro do Segue-me",
  ANO: "2027",
  PADROEIRA: "Nossa Senhora Aparecida",
  TECIDO: "100% Poliéster",

  // Os 5 Modelos (todos padronizados nas mesmas 2 cores e tons exatos do Modelo 1!)
  MODELOS: [
    {
      id: "Modelo 1 - Mosaico 9 Tracos (Branca + Azul-Marinho)",
      numero: 1,
      titulo: "Modelo 1 — Mosaico Minimalista N. Sra. Aparecida",
      duplaCores: "Branca + Azul-Marinho",
      descricao: "Nove traços minimalistas de Nossa Senhora Aparecida com a inscrição discreta 'XXI SGM' na frente e o símbolo oficial do Segue-me nas costas.",
      cor1Rotulo: "Cor 1: Branca (Traço Azul-Marinho)",
      cor1Imagem: "./assets/imagens/modelo-1-cor-a-branca.jpg",
      cor2Rotulo: "Cor 2: Azul-Marinho (Traço Branco)",
      cor2Imagem: "./assets/imagens/modelo-1-cor-b-marinho.jpg"
    },
    {
      id: "Modelo 2 - Traco Fino no Peito (Branca + Azul-Marinho)",
      numero: 2,
      titulo: "Modelo 2 — Minimalista Traço Fino no Peito",
      duplaCores: "Branca + Azul-Marinho",
      descricao: "Silhueta minimalista de Nossa Senhora Aparecida integrada ao 'XXI SGM' no peito esquerdo, nas duas cores oficiais da votação.",
      cor1Rotulo: "Cor 1: Branca (Traço Azul-Marinho no Peito)",
      cor1Imagem: "./assets/imagens/modelo-2-cor-a-branca.jpg",
      cor2Rotulo: "Cor 2: Azul-Marinho (Traço Branco no Peito)",
      cor2Imagem: "./assets/imagens/modelo-2-cor-b-marinho.jpg"
    },
    {
      id: "Modelo 3 - Aparecida Rogai por Nos (Branca + Azul-Marinho)",
      numero: 3,
      titulo: "Modelo 3 — Minimalista 'Aparecida, Rogai por nós'",
      duplaCores: "Branca + Azul-Marinho",
      descricao: "Traço fino devocional com raios discretos, inscrição 'Aparecida, Rogai por nós' e 'XXI SGM' centralizado abaixo.",
      cor1Rotulo: "Cor 1: Branca (Arte Azul-Marinho)",
      cor1Imagem: "./assets/imagens/modelo-3-cor-a-branca.jpg",
      cor2Rotulo: "Cor 2: Azul-Marinho (Arte Branca)",
      cor2Imagem: "./assets/imagens/modelo-3-cor-b-marinho.jpg"
    },
    {
      id: "Modelo 4 - Traco e Oracao Amem (Branca + Azul-Marinho)",
      numero: 4,
      titulo: "Modelo 4 — Minimalista Traço & Oração 'Amém'",
      duplaCores: "Branca + Azul-Marinho",
      descricao: "Silhueta em traço contínuo minimalista de Nossa Senhora Aparecida acompanhada de 'Amém' e 'XXI SGM' nas tonalidades Branca e Azul-Marinho.",
      cor1Rotulo: "Cor 1: Branca (Traço Azul-Marinho)",
      cor1Imagem: "./assets/imagens/modelo-4-cor-a-branca.jpg",
      cor2Rotulo: "Cor 2: Azul-Marinho (Traço Branco)",
      cor2Imagem: "./assets/imagens/modelo-4-cor-b-marinho.jpg"
    },
    {
      id: "Modelo 5 - Selo em Arco (Branca + Azul-Marinho)",
      numero: 5,
      titulo: "Modelo 5 — Selo Minimalista em Arco",
      duplaCores: "Branca + Azul-Marinho",
      descricao: "Selo geométrico moderno 'Nossa Senhora Aparecida' em linha fina com 'XXI SGM' centralizado abaixo e símbolo oficial nas costas.",
      cor1Rotulo: "Cor 1: Branca (Selo Azul-Marinho)",
      cor1Imagem: "./assets/imagens/modelo-5-cor-a-branca.jpg",
      cor2Rotulo: "Cor 2: Azul-Marinho (Selo Branco)",
      cor2Imagem: "./assets/imagens/modelo-5-cor-b-marinho.jpg"
    },
    {
      id: "Modelo 6 - Milagre dos Pescadores (Branca + Azul-Marinho)",
      numero: 6,
      titulo: "Modelo 6 — Minimalista Milagre dos Pescadores",
      duplaCores: "Branca + Azul-Marinho",
      descricao: "Frente minimalista com Nossa Senhora Aparecida e 'XXI SGM' no peito; costas com o encontro da imagem pelos três pescadores, 'Nossa Senhora Aparecida, Rogai por nós.' e símbolo oficial na nuca.",
      cor1Rotulo: "Cor 1: Branca (Traço Azul-Marinho)",
      cor1Imagem: "./assets/imagens/modelo-6-cor-a-branca.jpg",
      cor2Rotulo: "Cor 2: Azul-Marinho (Traço Branco)",
      cor2Imagem: "./assets/imagens/modelo-6-cor-b-marinho.jpg"
    }
  ]
};
