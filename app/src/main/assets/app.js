// ==========================================
// 🧠 CÉREBRO DO SIMULAMEI (APP.JS FINAL)
// ==========================================

// --- BANCO DE DADOS LOCAL (Salva no celular) ---
const DB = {
    salvar: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
    ler: (k) => JSON.parse(localStorage.getItem(k)) || 0,
    lerTexto: (k) => localStorage.getItem(k)
};

// --- VARIÁVEIS GLOBAIS DO JOGO ---
let vidas = 3;
let acertosNoModulo = 0;
let errosNoModulo = 0;

// --- QUANDO O APP ABRE ---
document.addEventListener("DOMContentLoaded", () => {
    verificarLogin();
    atualizarDashboard();

    // Inicia o sistema de vidas
    atualizarVidasUI();

    // Navegação Inteligente (Vai direto pra aba certa se tiver link)
    if(window.location.hash) {
        window.dispatchEvent(new Event('hashchange'));
    } else {
        // Se não tiver link específico, começa no curso
        showTab('tela-curso');
    }
});

// --- NAVEGAÇÃO ENTRE ABAS (Menu Lateral) ---
window.addEventListener("hashchange", () => {
    let hash = window.location.hash;
    if (hash === "#gestao") showTab('tela-gestao');
    if (hash === "#curso") showTab('tela-curso');
    if (hash === "#calc") showTab('tela-calc');
});

function showTab(telaId) {
    // Esconde todas as telas
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    // Mostra a tela certa
    let tela = document.getElementById(telaId);
    if(tela) tela.classList.add('active');

    // Atualiza botões do menu inferior
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
}

// ==========================================
// 🎓 NOVA LÓGICA DO CURSO (GAMIFICAÇÃO)
// ==========================================

// Atualiza os corações na tela sempre que mudar
function atualizarVidasUI() {
    const display = document.getElementById('contador-vidas');
    if(display) {
        display.innerText = "❤️".repeat(vidas) + "🖤".repeat(3 - vidas);
    }
}

// Navegação entre slides
function proximoSlide(n) {
    document.querySelectorAll('.slide').forEach(s => s.classList.remove('active'));
    let slide = document.getElementById('slide'+n);
    if(slide) {
        slide.classList.add('active');
        window.scrollTo(0,0);
    }
}

// Função quando o usuário ACERTA
function respostaCerta(btn, proximo) {
    if(btn.parentElement.classList.contains('respondido')) return;
    btn.parentElement.classList.add('respondido'); // Trava o clique duplo

    acertosNoModulo++;
    btn.classList.add('correct');
    btn.innerHTML = "✅ <b>Correto!</b>";

    if(navigator.vibrate) navigator.vibrate(50);

    setTimeout(() => {
        verificarFimDeModulo(proximo);
    }, 1200);
}

// Função quando o usuário ERRA (Com explicação e perda de vida)
function respostaErrada(btn, explicacao, proximo) {
    if(btn.parentElement.classList.contains('respondido')) return;
    btn.parentElement.classList.add('respondido');

    errosNoModulo++;
    vidas--; // Perde uma vida
    atualizarVidasUI(); // Atualiza os corações no topo

    btn.classList.add('wrong');
    if(navigator.vibrate) navigator.vibrate([100, 50, 100]);

    // Cria o balão de explicação
    const feedback = document.createElement('div');
    feedback.className = 'alerta';
    feedback.style.display = 'block';
    feedback.style.marginTop = '10px';
    feedback.innerHTML = `<strong>Atenção:</strong> ${explicacao}`;
    btn.parentElement.appendChild(feedback);

    setTimeout(() => {
        if (vidas <= 0) {
            // Se as vidas acabaram, mostra Game Over
            mostrarTelaFinal('tela-gameover');
        } else {
            // Se ainda tem vida, segue o jogo
            verificarFimDeModulo(proximo);
        }
    }, 4000); // 4 segundos para ler a explicação
}

// Verifica se é hora de mudar de slide ou de mostrar a celebração
function verificarFimDeModulo(proximo) {
    // Slides que encerram módulos: 6, 11, 16, 21, 26
    const marcos = [6, 11, 16, 21, 26];

    if (marcos.includes(proximo)) {
        exibirCelebracao(proximo);
    } else {
        proximoSlide(proximo);
    }
}

// Exibe a tela de Parabéns com % de acerto
function exibirCelebracao(proximoId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('tela-celebracao').classList.add('active');

    let total = acertosNoModulo + errosNoModulo;
    let pct = total === 0 ? 0 : Math.round((acertosNoModulo / total) * 100);

    document.getElementById('pct-aproveitamento').innerText = pct + "%";

    // Configura o botão para continuar
    document.getElementById('btn-continuar-modulo').onclick = () => {
        acertosNoModulo = 0;
        errosNoModulo = 0;

        proximoSlide(proximoId);
        showTab('tela-curso');
    };
}

// Auxiliar para mostrar telas especiais (Game Over ou Celebração)
function mostrarTelaFinal(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

// ==========================================
// 👤 LOGIN E PERFIL
// ==========================================

function verificarLogin() {
    let nome = DB.lerTexto('usuario_nome');
    if (nome) {
        let modal = document.getElementById('login-modal');
        if(modal) modal.style.display = 'none';

        let displayNome = document.getElementById('nome_usuario');
        if(displayNome) displayNome.innerText = `Olá, ${nome}!`;
    }
}

function salvarLogin() {
    let nome = document.getElementById('input_nome').value;
    if (nome) {
        localStorage.setItem('usuario_nome', nome);
        verificarLogin();
    } else {
        alert("Digite seu nome para continuar.");
    }
}

// ==========================================
// 📊 GESTÃO FINANCEIRA (CAIXA)
// ==========================================

function registrarCaixa() {
    let entrou = parseFloat(document.getElementById('entrada_hoje').value) || 0;
    let saiu = parseFloat(document.getElementById('saida_hoje').value) || 0;

    // Atualiza o acumulado
    let saldo = DB.ler('saldo_atual') + entrou - saiu;
    let vendas = DB.ler('vendas_total') + entrou;
    let custos = DB.ler('custos_total') + saiu;

    DB.salvar('saldo_atual', saldo);
    DB.salvar('vendas_total', vendas);
    DB.salvar('custos_total', custos);

    // Limpa os campos
    document.getElementById('entrada_hoje').value = '';
    document.getElementById('saida_hoje').value = '';

    alert("Registrado com sucesso!");
    atualizarDashboard();
}

function salvarMeta() {
    let meta = parseFloat(document.getElementById('meta_caixa').value);
    if(meta) {
        DB.salvar('meta_usuario', meta);
        atualizarDashboard();
        alert("Nova meta definida!");
    }
}

function atualizarDashboard() {
    let saldo = DB.ler('saldo_atual');
    let meta = DB.ler('meta_usuario');

    let displaySaldo = document.getElementById('display_saldo');
    if(displaySaldo) displaySaldo.innerText = `R$ ${saldo.toFixed(2)}`;

    // Barra de progresso da meta
    if(meta > 0) {
        let pct = (saldo / meta) * 100;
        if(pct > 100) pct = 100;
        let barra = document.getElementById('progresso_meta');
        let texto = document.getElementById('texto_meta');

        if(barra) barra.style.width = pct + '%';
        if(texto) texto.innerText = `Meta: R$ ${meta.toFixed(2)}`;
    }

    verificarSaudeFinanceira();
}

function verificarSaudeFinanceira() {
    let custos = DB.ler('custos_total');
    let vendas = DB.ler('vendas_total');
    let aviso = document.getElementById('aviso_robo');

    if (vendas > 0 && aviso) {
        let margem = ((vendas - custos) / vendas) * 100;
        if (margem < 10) {
            aviso.style.display = 'block';
            aviso.innerHTML = `⚠️ <strong>Cuidado:</strong> Margem muito baixa (${margem.toFixed(0)}%). Tente cortar custos.`;
        } else {
            aviso.style.display = 'none';
        }
    }
}

// ==========================================
// 🧮 CALCULADORAS (VPL + TIR + PONTO EQUILÍBRIO)
// ==========================================

function toggleHelp(id) {
    let el = document.getElementById(id);
    if(el) {
        // Se estiver visível, esconde. Se escondido, mostra.
        el.style.display = (el.style.display === 'block') ? 'none' : 'block';
    }
}

function calcPE() {
    let f = parseFloat(document.getElementById('pe_fixo').value);
    let p = parseFloat(document.getElementById('pe_preco').value);
    let v = parseFloat(document.getElementById('pe_var').value);
    let div = document.getElementById('res_pe');

    if (f && p && v) {
        let qtd = f / (p - v);
        if(div) {
            div.style.display = 'block';
            div.innerHTML = `Venda pelo menos <strong>${Math.ceil(qtd)}</strong> unidades.`;
        }
    }
}

function calcVPL() {
    let inv = parseFloat(document.getElementById('vpl_inv').value);
    let i = parseFloat(document.getElementById('vpl_taxa').value) / 100;
    let f1 = parseFloat(document.getElementById('fluxo1').value);
    let f2 = parseFloat(document.getElementById('fluxo2').value);
    let div = document.getElementById('res_vpl');

    if (inv && f1 && f2) {
        // 1. Cálculo do VPL (Valor Presente Líquido)
        let vpl = -inv + (f1 / (1 + i)) + (f2 / Math.pow(1 + i, 2));

        // 2. Cálculo da TIR (Taxa Interna de Retorno)
        // Usamos Bhaskara: a * x^2 + b * x + c = 0
        // Onde x = 1 / (1 + TIR)
        let delta = Math.pow(f1, 2) - 4 * f2 * (-inv);

        if (delta < 0) {
            // Se o delta for negativo, não existe raiz real (TIR impossível calcular assim)
            if (div) {
                div.style.display = 'block';
                div.innerHTML = `<p style="color:red">⚠️ <b>Erro Matemático:</b> Fluxo de caixa inconsistente para calcular a TIR.</p>`;
            }
            return;
        }

        let x = (-f1 + Math.sqrt(delta)) / (2 * f2);
        let tir = ((1 / x) - 1) * 100;

        if (div) {
            div.style.display = 'block';
            div.innerHTML = `
                <p>💰 <strong>VPL:</strong> R$ ${vpl.toFixed(2)}</p>
                <p>📈 <strong>TIR:</strong> ${tir.toFixed(2)}% ao ano</p>
                <hr>
                ${vpl > 0 ? "<span style='color:green'>✅ Vale a pena! (VPL Positivo)</span>" : "<span style='color:red'>❌ Não invista. (VPL Negativo)</span>"}
            `;
        }
    } else {
        alert("Preencha todos os campos do investimento.");
    }
}