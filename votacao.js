/**
 * ============================================================================
 * LÓGICA DA VOTAÇÃO SECRETA ED — XXI ENCONTRO SGM 2027
 * Paróquia São Judas Tadeu - Taguatinga • Padroeira: Nossa Senhora Aparecida
 * ============================================================================
 * Regras garantidas por este arquivo:
 * 1. Exibe os 5 modelos com suas 2 cores lado a lado e zoom em alta definição.
 * 2. Exige o preenchimento do nome do membro da Equipe Dirigente.
 * 3. Trava 1 voto único no aparelho (localStorage) + trava por nome na Planilha.
 * 4. Mantém o voto 100% secreto (não mostra placar parcial para os votantes).
 */

// Nova chave da rodada oficial com os 6 modelos (destrava automaticamente celulares da rodada anterior de 5 modelos!)
const CHAVE_STORAGE_VOTO_ANTIGA = 'sgm2027_sjt_voto_ed_registrado';
const CHAVE_STORAGE_VOTO = 'sgm2027_sjt_voto_ed_rodada_6modelos';
const CHAVE_STORAGE_TESTES = 'sgm2027_sjt_votos_teste_local';

let modeloSelecionado = null;

// Protege textos exibidos na tela contra caracteres especiais
function escaparHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Normaliza o nome ("Tio João  Silva " -> "tio joao silva") para impedir voto duplo
function normalizarNome(nome) {
  return String(nome || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function temPlanilhaConfigurada() {
  const url = (CONFIG_VOTACAO.URL_PLANILHA_GOOGLE || '').trim();
  return url.startsWith('https://script.google.com/');
}

/* ==========================================================================
   1. INICIALIZAÇÃO DA PÁGINA
   ========================================================================== */

function iniciarSiteVotacao() {
  // Atualiza textos do cabeçalho a partir do config.js
  document.getElementById('txtParoquiaTopo').textContent =
    `${CONFIG_VOTACAO.ARQUIDIOCESE} • ${CONFIG_VOTACAO.PAROQUIA}`.toUpperCase();
  document.getElementById('txtTituloEncontro').textContent = CONFIG_VOTACAO.ENCONTRO;
  document.getElementById('txtNomePadroeira').textContent = CONFIG_VOTACAO.PADROEIRA;

  // Mostra barra amarela de demonstração caso a URL da Planilha ainda esteja vazia
  if (!temPlanilhaConfigurada()) {
    document.getElementById('avisoModoTeste').classList.remove('oculto');
    document.getElementById('btnResetarTesteLocal').addEventListener('click', () => {
      localStorage.removeItem(CHAVE_STORAGE_VOTO);
      window.location.reload();
    });
  }

  // Configura fechamento do modal e botão secreto de revelação
  document.getElementById('btnFecharModal').addEventListener('click', fecharModal);
  document.getElementById('modalOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'modalOverlay') fecharModal();
  });
  document.getElementById('btnAbrirRevelacao').addEventListener('click', abrirPainelRevelacao);
  document.getElementById('formVotoSecreto').addEventListener('submit', enviarVotoSecreto);

  // Botão para quem já votou conseguir rever as fotos dos 6 modelos sem destravar voto duplo
  const btnRever = document.getElementById('btnReverCatalogo');
  if (btnRever) {
    btnRever.addEventListener('click', alternarCatalogoSomenteLeitura);
  }

  // Caso a Pasta de Finanças apague a linha de alguém na planilha para permitir correção,
  // este botão libera a tela do celular (a Planilha continua bloqueando se a linha não tiver sido apagada!)
  const btnReabrir = document.getElementById('btnReabrirComAutorizacao');
  if (btnReabrir) {
    btnReabrir.addEventListener('click', () => {
      const ok = confirm(
        'Atenção: você só conseguirá enviar um novo voto se a Pasta de Finanças já tiver apagado o seu voto anterior lá na Planilha Oficial.\n\nDeseja voltar para a tela de votação?'
      );
      if (ok) {
        localStorage.removeItem(CHAVE_STORAGE_VOTO);
        window.location.reload();
      }
    });
  }

  // Limpa automaticamente a trava antiga de quando só existiam 5 modelos
  localStorage.removeItem(CHAVE_STORAGE_VOTO_ANTIGA);

  // Verifica se este celular/computador já registrou seu voto único nesta rodada dos 6 modelos
  const comprovanteSalvo = localStorage.getItem(CHAVE_STORAGE_VOTO);
  if (comprovanteSalvo) {
    try {
      const dadosComp = JSON.parse(comprovanteSalvo);
      mostrarTelaComprovante(dadosComp.nome, dadosComp.dataHora);
      return;
    } catch (_) {
      localStorage.removeItem(CHAVE_STORAGE_VOTO);
    }
  }

  desenharModelos();
}

/* ==========================================================================
   2. DESENHO DOS 5 MODELOS (2 CORES EM CADA CARTÃO)
   ========================================================================== */

function desenharModelos() {
  const container = document.getElementById('listaModelos');
  container.innerHTML = CONFIG_VOTACAO.MODELOS.map((m) => {
    const estaSelecionado = modeloSelecionado && modeloSelecionado.numero === m.numero;
    return `
      <article class="cartao-modelo ${estaSelecionado ? 'selecionado' : ''}" id="cartao-mod-${m.numero}">
        <div class="modelo-cabecalho">
          <div>
            <div class="etiquetas-modelo">
              <span class="etiqueta-dourada">OPÇÃO ${m.numero}</span>
              <span class="etiqueta-bege">🎨 2 Cores: ${escaparHtml(m.duplaCores)}</span>
              <span class="etiqueta-bege">🧵 ${escaparHtml(CONFIG_VOTACAO.TECIDO)}</span>
            </div>
            <h3>${escaparHtml(m.titulo)}</h3>
          </div>
        </div>

        <p class="modelo-descricao">${escaparHtml(m.descricao)}</p>

        <!-- Dupla de Cores Lado a Lado -->
        <div class="par-cores">
          <div class="caixa-cor">
            <div class="rotulo-cor">${escaparHtml(m.cor1Rotulo)}</div>
            <div class="quadro-foto" onclick="ampliarModelo(${m.numero}, 1)">
              <img src="${escaparHtml(m.cor1Imagem)}" alt="${escaparHtml(m.titulo)} - ${escaparHtml(m.cor1Rotulo)}" loading="lazy" />
              <span class="botao-zoom-canto">🔍 Toque para ampliar</span>
            </div>
          </div>

          <div class="caixa-cor">
            <div class="rotulo-cor">${escaparHtml(m.cor2Rotulo)}</div>
            <div class="quadro-foto" onclick="ampliarModelo(${m.numero}, 2)">
              <img src="${escaparHtml(m.cor2Imagem)}" alt="${escaparHtml(m.titulo)} - ${escaparHtml(m.cor2Rotulo)}" loading="lazy" />
              <span class="botao-zoom-canto">🔍 Toque para ampliar</span>
            </div>
          </div>
        </div>

        <button type="button" class="botao-escolher-modelo" onclick="selecionarModelo(${m.numero})">
          ${estaSelecionado
            ? `✅ Modelo ${m.numero} Selecionado (2 Cores: ${escaparHtml(m.duplaCores)})`
            : `🔘 Escolher o Modelo ${m.numero} (${escaparHtml(m.duplaCores)})`}
        </button>
      </article>
    `;
  }).join('');
}

function selecionarModelo(numeroModelo) {
  modeloSelecionado = CONFIG_VOTACAO.MODELOS.find((m) => m.numero === numeroModelo) || null;
  desenharModelos();
  atualizarResumoUrna();

  // Mostra a barra flutuante facilitando descer até o campo de nome no celular
  const barra = document.getElementById('barraFlutuanteEscolha');
  if (modeloSelecionado) {
    document.getElementById('textoBarraFlutuante').textContent =
      `✓ Modelo ${modeloSelecionado.numero} (${modeloSelecionado.duplaCores})`;
    barra.classList.remove('oculto');
  }
}

function atualizarResumoUrna() {
  const caixa = document.getElementById('resumoEscolhaUrna');
  if (!modeloSelecionado) {
    caixa.className = 'resumo-escolha vazio';
    caixa.innerHTML = '👆 Toque em <strong>"Escolher o Modelo"</strong> em um dos 6 cartões acima primeiro.';
    return;
  }

  caixa.className = 'resumo-escolha';
  caixa.innerHTML = `
    <div style="font-weight:800;color:var(--sgm-marrom-escuro);font-size:1rem;">
      ✅ Sua escolha: ${escaparHtml(modeloSelecionado.titulo)}
    </div>
    <div style="font-size:0.84rem;color:var(--texto-suave);margin-top:2px;">
      Inclui as 2 cores: <strong>${escaparHtml(modeloSelecionado.duplaCores)}</strong> (${escaparHtml(CONFIG_VOTACAO.TECIDO)})
    </div>
    <div class="miniaturas-resumo">
      <img src="${escaparHtml(modeloSelecionado.cor1Imagem)}" alt="Cor 1" />
      <img src="${escaparHtml(modeloSelecionado.cor2Imagem)}" alt="Cor 2" />
    </div>
  `;
}

/* ==========================================================================
   3. ENVIO DO VOTO SECRETO E VALIDAÇÃO DE VOTO ÚNICO POR NOME
   ========================================================================== */

function exibirErroUrna(mensagem) {
  const el = document.getElementById('mensagemErroUrna');
  if (!mensagem) {
    el.classList.add('oculto');
    el.textContent = '';
    return;
  }
  el.textContent = '⚠️ ' + mensagem;
  el.classList.remove('oculto');
}

async function enviarVotoSecreto(evento) {
  evento.preventDefault();
  exibirErroUrna('');

  if (!modeloSelecionado) {
    exibirErroUrna('Por favor, selecione um dos 6 modelos de camiseta acima antes de confirmar!');
    return;
  }

  const campoNome = document.getElementById('inputNomeVotante');
  const nomeDigitado = campoNome.value.trim().replace(/\s+/g, ' ');
  const nomeNorm = normalizarNome(nomeDigitado);

  if (nomeNorm.length < 4 || !nomeNorm.includes(' ')) {
    exibirErroUrna('Por favor, digite seu Nome e Sobrenome (ou ex.: "Tio João", "Maria Clara") para evitar nomes iguais na ED.');
    campoNome.focus();
    return;
  }

  const botao = document.getElementById('btnEnviarVoto');
  botao.disabled = true;
  botao.textContent = '⏳ Registrando seu voto secreto...';

  const pacoteVoto = {
    acao: 'registrar_voto',
    nome: nomeDigitado,
    nomeNormalizado: nomeNorm,
    numeroModelo: modeloSelecionado.numero,
    modeloId: modeloSelecionado.id,
    duplaCores: modeloSelecionado.duplaCores
  };

  try {
    if (temPlanilhaConfigurada()) {
      // Envia como text/plain para evitar bloqueio CORS em qualquer celular (iPhone e Android)
      const resposta = await fetch(CONFIG_VOTACAO.URL_PLANILHA_GOOGLE.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(pacoteVoto)
      });

      const resultado = await resposta.json();
      if (!resultado.ok) {
        exibirErroUrna(resultado.mensagem || 'Não foi possível registrar o voto.');
        botao.disabled = false;
        botao.textContent = '🔒 Confirmar Meu Voto Secreto';
        return;
      }
    } else {
      // Modo Demonstração Local (enquanto a Planilha Google ainda não foi colada)
      const listaLocal = JSON.parse(localStorage.getItem(CHAVE_STORAGE_TESTES) || '[]');
      if (listaLocal.some((v) => v.nomeNormalizado === nomeNorm)) {
        exibirErroUrna(`Já existe um voto registrado para "${nomeDigitado}". Apenas 1 voto por pessoa é permitido!`);
        botao.disabled = false;
        botao.textContent = '🔒 Confirmar Meu Voto Secreto';
        return;
      }
      listaLocal.push({
        ...pacoteVoto,
        dataHora: new Date().toLocaleString('pt-BR')
      });
      localStorage.setItem(CHAVE_STORAGE_TESTES, JSON.stringify(listaLocal));
    }

    // Salva trava de voto único neste aparelho e exibe o comprovante sem revelar o placar
    const agoraFormatado = new Date().toLocaleString('pt-BR');
    localStorage.setItem(
      CHAVE_STORAGE_VOTO,
      JSON.stringify({ nome: nomeDigitado, dataHora: agoraFormatado })
    );
    mostrarTelaComprovante(nomeDigitado, agoraFormatado);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (erro) {
    exibirErroUrna('Falha de conexão com a internet. Verifique seu sinal e tente novamente.');
    botao.disabled = false;
    botao.textContent = '🔒 Confirmar Meu Voto Secreto';
  }
}

function mostrarTelaComprovante(nome, dataHora) {
  document.getElementById('blocoVotacaoAtiva').classList.add('oculto');
  document.getElementById('barraFlutuanteEscolha').classList.add('oculto');
  document.getElementById('nomeComprovante').textContent = nome;
  document.getElementById('dataHoraComprovante').textContent = `Registrado em: ${dataHora}`;
  document.getElementById('telaJaVotou').classList.remove('oculto');
}

function alternarCatalogoSomenteLeitura() {
  const bloco = document.getElementById('blocoCatalogoSomenteLeitura');
  const btn = document.getElementById('btnReverCatalogo');
  const ocultoAgora = bloco.classList.toggle('oculto');
  btn.textContent = ocultoAgora
    ? '👀 Rever fotos dos 6 Modelos (Somente visualização)'
    : '🔼 Ocultar Catálogo de Consulta';

  if (!ocultoAgora) {
    document.getElementById('listaModelosConsulta').innerHTML = CONFIG_VOTACAO.MODELOS.map((m) => `
      <article class="cartao-modelo">
        <div class="modelo-cabecalho">
          <div>
            <div class="etiquetas-modelo">
              <span class="etiqueta-dourada">OPÇÃO ${m.numero}</span>
              <span class="etiqueta-bege">🎨 2 Cores: ${escaparHtml(m.duplaCores)}</span>
              <span class="etiqueta-bege">🧵 ${escaparHtml(CONFIG_VOTACAO.TECIDO)}</span>
            </div>
            <h3>${escaparHtml(m.titulo)}</h3>
          </div>
        </div>
        <p class="modelo-descricao">${escaparHtml(m.descricao)}</p>
        <div class="par-cores">
          <div class="caixa-cor">
            <div class="rotulo-cor">${escaparHtml(m.cor1Rotulo)}</div>
            <div class="quadro-foto" onclick="ampliarModelo(${m.numero}, 1)">
              <img src="${escaparHtml(m.cor1Imagem)}" alt="${escaparHtml(m.cor1Rotulo)}" loading="lazy" />
              <span class="botao-zoom-canto">🔍 Toque para ampliar</span>
            </div>
          </div>
          <div class="caixa-cor">
            <div class="rotulo-cor">${escaparHtml(m.cor2Rotulo)}</div>
            <div class="quadro-foto" onclick="ampliarModelo(${m.numero}, 2)">
              <img src="${escaparHtml(m.cor2Imagem)}" alt="${escaparHtml(m.cor2Rotulo)}" loading="lazy" />
              <span class="botao-zoom-canto">🔍 Toque para ampliar</span>
            </div>
          </div>
        </div>
      </article>
    `).join('');
  }
}

/* ==========================================================================
   4. MODAL DE ZOOM DAS CAMISETAS E REVELAÇÃO OFICIAL (PASTA DE FINANÇAS)
   ========================================================================== */

function abrirModal(titulo, html) {
  document.getElementById('modalTitulo').textContent = titulo;
  document.getElementById('modalCorpo').innerHTML = html;
  document.getElementById('modalOverlay').classList.remove('oculto');
}

function fecharModal() {
  document.getElementById('modalOverlay').classList.add('oculto');
  document.getElementById('modalCorpo').innerHTML = '';
}

function ampliarModelo(numero, corDestaque = 1) {
  const m = CONFIG_VOTACAO.MODELOS.find((x) => x.numero === numero);
  if (!m) return;
  const img1 = corDestaque === 2 ? m.cor2Imagem : m.cor1Imagem;
  const rot1 = corDestaque === 2 ? m.cor2Rotulo : m.cor1Rotulo;
  const img2 = corDestaque === 2 ? m.cor1Imagem : m.cor2Imagem;
  const rot2 = corDestaque === 2 ? m.cor1Rotulo : m.cor2Rotulo;

  abrirModal(`${m.titulo} (${CONFIG_VOTACAO.TECIDO})`, `
    <div style="text-align:center;">
      <div style="font-weight:700;color:var(--sgm-marrom-escuro);margin-bottom:6px;">${escaparHtml(rot1)}</div>
      <img src="${escaparHtml(img1)}" alt="${escaparHtml(rot1)}" style="width:100%;border-radius:12px;background:#162B4D;margin-bottom:14px;" />
      <div style="font-weight:700;color:var(--sgm-marrom-escuro);margin-bottom:6px;">${escaparHtml(rot2)}</div>
      <img src="${escaparHtml(img2)}" alt="${escaparHtml(rot2)}" style="width:100%;border-radius:12px;background:#162B4D;" />
      ${!localStorage.getItem(CHAVE_STORAGE_VOTO) ? `
        <div style="margin-top:16px;">
          <button type="button" class="botao-escolher-modelo" onclick="selecionarModelo(${m.numero}); fecharModal();">
            ✅ Escolher o Modelo ${m.numero} (${escaparHtml(m.duplaCores)})
          </button>
        </div>
      ` : ''}
    </div>
  `);
}

// Painel exclusivo para a Pasta de Finanças revelar o vencedor na reunião da ED!
async function abrirPainelRevelacao() {
  if (!temPlanilhaConfigurada()) {
    // Em modo de teste local, mostra os votos gravados no navegador de teste
    const votosTeste = JSON.parse(localStorage.getItem(CHAVE_STORAGE_TESTES) || '[]');
    const contagem = {};
    CONFIG_VOTACAO.MODELOS.forEach((m) => { contagem[m.numero] = 0; });
    votosTeste.forEach((v) => { contagem[v.numeroModelo] = (contagem[v.numeroModelo] || 0) + 1; });
    desenharModalRevelacao(votosTeste.length, contagem, votosTeste.map((v) => v.nome), true);
    return;
  }

  const senha = prompt('🔒 Área Exclusiva Pasta de Finanças:\nDigite a senha secreta configurada na sua Planilha do Google para revelar o resultado oficial:');
  if (!senha) return;

  abrirModal('Apurando Urna Secreta...', '<p style="text-align:center;padding:24px;">⏳ Consultando votos na Planilha da Pasta de Finanças...</p>');

  try {
    const urlConsulta = `${CONFIG_VOTACAO.URL_PLANILHA_GOOGLE.trim()}?acao=resultado&senha=${encodeURIComponent(senha.trim())}`;
    const resp = await fetch(urlConsulta);
    const dados = await resp.json();
    if (!dados.ok) {
      abrirModal('Acesso Negado', `<p style="color:#B91C1C;text-align:center;padding:18px;font-weight:700;">${escaparHtml(dados.mensagem || 'Senha incorreta.')}</p>`);
      return;
    }
    desenharModalRevelacao(dados.totalVotos, dados.contagemPorNumero, dados.nomesQueVotaram, false);
  } catch (erro) {
    abrirModal('Erro de Conexão', '<p style="text-align:center;padding:18px;">Não foi possível consultar a planilha no momento.</p>');
  }
}

function desenharModalRevelacao(totalVotos, contagemPorNumero, nomesQueVotaram, modoTeste) {
  const ranking = CONFIG_VOTACAO.MODELOS.map((m) => ({
    ...m,
    votos: Number(contagemPorNumero[m.numero]) || 0
  })).sort((a, b) => b.votos - a.votos);

  const maiorVoto = ranking.length > 0 ? ranking[0].votos : 0;

  abrirModal('🏆 Revelação Oficial — Camiseta XXI SGM 2027', `
    <div>
      ${modoTeste ? '<p style="background:#FEF3C7;padding:8px 12px;border-radius:8px;font-size:0.82rem;margin-bottom:12px;">🧪 Exibindo votos de teste deste computador (conecte a Planilha Google para apuração real dos 20 celulares).</p>' : ''}
      <div style="text-align:center;margin-bottom:18px;">
        <span class="etiqueta-dourada">TOTAL APURADO: ${totalVotos} VOTO(S) DA ED</span>
      </div>

      ${ranking.map((m, idx) => {
        const perc = totalVotos > 0 ? Math.round((m.votos / totalVotos) * 100) : 0;
        const ehCampeao = totalVotos > 0 && m.votos === maiorVoto;
        return `
          <div class="linha-resultado ${ehCampeao ? 'campeao' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong>${ehCampeao ? '🏆 ' : `${idx + 1}º • `}${escaparHtml(m.titulo)} (${escaparHtml(m.duplaCores)})</strong>
              <strong style="color:var(--sgm-marrom-escuro);">${m.votos} voto(s) (${perc}%)</strong>
            </div>
            <div class="barra-fundo-revelacao">
              <div class="barra-preenchida-revelacao" style="width:${perc}%;"></div>
            </div>
            ${ehCampeao ? `
              <div class="miniaturas-resumo" style="margin-top:10px;">
                <img src="${escaparHtml(m.cor1Imagem)}" alt="Cor 1 Campeã" style="height:95px;" />
                <img src="${escaparHtml(m.cor2Imagem)}" alt="Cor 2 Campeã" style="height:95px;" />
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}

      <details style="margin-top:16px;font-size:0.84rem;color:var(--texto-suave);">
        <summary style="cursor:pointer;font-weight:700;color:var(--sgm-marrom-escuro);">
          👥 Ver lista de presença de quem já votou (${nomesQueVotaram.length} membros) — sem revelar o voto individual!
        </summary>
        <p style="margin-top:8px;">
          ${nomesQueVotaram.length > 0 ? nomesQueVotaram.map(escaparHtml).join(' • ') : 'Nenhum voto registrado ainda.'}
        </p>
      </details>
    </div>
  `);
}

document.addEventListener('DOMContentLoaded', iniciarSiteVotacao);
