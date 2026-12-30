// Regras da loja: estoque, sacola, pedidos, contas e armazenamento. Sem nada de visual.
const CHAVE = 'pop:estado';
let E = null; // estado atual

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const novoId = (p = 'x') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const reais = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dataHora = iso => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const diaDe = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const semAcento = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const digitos = s => String(s).replace(/\D/g, '');
const soma = (l, f) => l.reduce((n, x) => n + f(x), 0);
const agoraISO = () => new Date().toISOString();

function lerPreco(t) {
  const s = String(t).replace(/R\$|\s/g, '');
  if (!/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(s)) return null;
  const [a, b = ''] = s.replace(/\./g, '').split(',');
  return Number(a) * 100 + Number(b.padEnd(2, '0'));
}

/* ---------- Armazenamento ---------- */
function lerEstado() {
  try { const e = JSON.parse(localStorage.getItem(CHAVE)); return e && e.versao === 4 ? e : null; } catch { return null; }
}
function gravar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(E)); return true; } catch { return false; }
}
/** Toda mudança passa por aqui: relê o que outra aba gravou, altera, salva e redesenha. */
function mudar(fn) {
  E = lerEstado() || E;
  const antes = JSON.stringify(E);
  const r = fn(E);
  if (!gravar()) {
    E = JSON.parse(antes);
    avisar('O navegador ficou sem espaço para salvar. Tente uma imagem menor.');
    return { erro: 'Não deu para salvar.' };
  }
  desenhar();
  return r;
}
async function carregar() { E = lerEstado(); if (!E) { E = await criarEstadoInicial(); gravar(); } }
async function reiniciar() {
  Object.keys(localStorage).filter(k => k.startsWith('pop:')).forEach(k => localStorage.removeItem(k));
  E = await criarEstadoInicial(); gravar();
}

/* ---------- Contas ---------- */
// Só demonstração: isto evita guardar a senha em texto puro, mas não substitui um login de verdade.
async function embaralhar(senha, sal) {
  const txt = new TextEncoder();
  if (globalThis.crypto?.subtle) {
    const k = await crypto.subtle.importKey('raw', txt.encode(senha), 'PBKDF2', false, ['deriveBits']);
    const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: txt.encode(sal), iterations: 100000 }, k, 256);
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  let a = 0xdeadbeef, b = 0x41c6ce57; // navegador sem crypto (http comum)
  for (let i = 0; i < 2000; i++) for (const ch of sal + senha) { const c = ch.codePointAt(0); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); a ^= b >>> 15; b ^= a >>> 13; }
  return 'x' + (a >>> 0).toString(16) + (b >>> 0).toString(16);
}
// Cliente e dona têm sessões separadas, para mostrar os dois lados em duas abas.
const chaveSessao = perfil => perfil === 'ADMIN' ? 'pop:sessao-dona' : 'pop:sessao-cliente';
const usuarioAtual = (perfil = 'CLIENTE') => E.usuarios.find(u => u.id === localStorage.getItem(chaveSessao(perfil)) && u.perfil === perfil) || null;
async function entrar(email, senha, perfil) {
  const u = E.usuarios.find(x => x.email === email.trim().toLowerCase());
  if (!u || u.senha !== await embaralhar(senha, u.sal)) return 'E-mail ou senha não conferem.';
  if (u.perfil !== perfil) return perfil === 'ADMIN' ? 'Esta é uma conta de cliente. O painel é só para a dona.' : 'Esta é a conta da dona. Entre pelo painel da loja.';
  localStorage.setItem(chaveSessao(perfil), u.id);
  if (perfil === 'CLIENTE') mudar(e => { // junta os favoritos de antes de entrar
    e.favoritos[u.id] = [...new Set([...(e.favoritos[u.id] || []), ...e.favoritos.visitante])]; e.favoritos.visitante = [];
  });
  return null;
}
async function criarConta({ nome, email, telefone, senha }) {
  email = email.trim().toLowerCase();
  if (E.usuarios.some(u => u.email === email)) return 'Já existe uma conta com este e-mail.';
  const sal = novoId('s'), h = await embaralhar(senha, sal), id = novoId('u');
  mudar(e => { e.usuarios.push({ id, perfil: 'CLIENTE', nome: nome.trim(), email, telefone, sal, senha: h, enderecos: [], criado: agoraISO() }); });
  return entrar(email, senha, 'CLIENTE');
}
const sair = perfil => localStorage.removeItem(chaveSessao(perfil));

/* ---------- Catálogo e estoque ---------- */
const livre = v => Math.max(0, v.fisico - v.reservado);
const livreTotal = p => soma(p.vars, livre);
const produto = id => E.produtos.find(p => p.id === id);
const categoria = id => E.categorias.find(c => c.id === id);
const naLoja = p => !!p && p.ativo && !!categoria(p.cat)?.ativa;
const vitrine = () => E.produtos.filter(naLoja);
/** Preço de venda, já com o desconto do produto. */
const valor = (p, v) => Math.round(v.preco * (1 - (p.off || 0) / 100));
const menorPreco = p => Math.min(...p.vars.map(v => valor(p, v)));
const variosPrecos = p => new Set(p.vars.map(v => v.preco)).size > 1;
const noPix = c => c - Math.round(c * E.loja.pix / 100);
/** "3x de R$ 20,00 sem juros", com parcela mínima de R$ 10. */
const parcelado = c => { const n = Math.min(E.loja.parcelas, Math.floor(c / 1000)); return n > 1 ? `${n}x de ${reais(Math.ceil(c / n))} sem juros` : ''; };
const POUCO = 3;

const FAIXAS = [['10', 'Por R$ 10', 1000, 1000], ['1', 'Até R$ 30', 0, 3000], ['2', 'R$ 30 a R$ 60', 3001, 6000], ['3', 'R$ 60 a R$ 100', 6001, 10000], ['4', 'Acima de R$ 100', 10001, Infinity]];
const ORDENS = [['destaques', 'Destaques'], ['novidades', 'Novidades'], ['menor', 'Menor preço'], ['maior', 'Maior preço'], ['desconto', 'Maior desconto'], ['nome', 'Nome, de A a Z']];
function buscar({ busca = '', cat = '', preco = '', ordem = 'destaques', oferta = '', estoque = '' }) {
  const palavras = semAcento(busca).split(/\s+/).filter(Boolean), f = FAIXAS.find(x => x[0] === preco);
  const cmp = { destaques: (a, b) => b.destaque - a.destaque, novidades: (a, b) => b.novo - a.novo, menor: (a, b) => menorPreco(a) - menorPreco(b), desconto: (a, b) => (b.off || 0) - (a.off || 0), maior: (a, b) => menorPreco(b) - menorPreco(a), nome: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR') }[ordem] || (() => 0);
  const noNome = p => palavras.every(w => semAcento(p.nome).includes(w)); // quem tem a palavra no nome vem antes
  return vitrine().filter(p => (!cat || p.cat === cat) && (!oferta || p.off || menorPreco(p) === 1000) && (!estoque || livreTotal(p)) && (!f || p.vars.some(v => valor(p, v) >= f[2] && valor(p, v) <= f[3]))
    && palavras.every(w => semAcento([p.nome, p.desc, categoria(p.cat).nome, ...p.vars.map(v => v.nome)].join(' ')).includes(w)))
    .sort((a, b) => (palavras.length && ordem === 'destaques' ? noNome(b) - noNome(a) : 0) || (['destaques', 'novidades'].includes(ordem) ? !livreTotal(a) - !livreTotal(b) : 0) || cmp(a, b));
}

const TIPOS_MOV = { entrada: 'Entrada', perda: 'Perda', loja: 'Venda na loja física', site: 'Venda no site', volta: 'Devolução' };
const registrar = (e, pid, vid, tipo, qtd, nota) => e.movimentos.unshift({ id: novoId('m'), em: agoraISO(), pid, vid, tipo, qtd, nota });
const acharVar = (e, pid, vid) => e.produtos.find(p => p.id === pid)?.vars.find(v => v.id === vid);
function moverEstoque({ pid, vid, tipo, qtd, nota }) {
  return mudar(e => {
    const v = acharVar(e, pid, vid);
    if (!v) return { erro: 'Escolha o produto.' };
    if (!Number.isInteger(qtd) || qtd < 1) return { erro: 'Informe uma quantidade de 1 ou mais.' };
    if (tipo !== 'entrada' && qtd > livre(v)) return { erro: `Só há ${livre(v)} peça(s) livre(s) para dar baixa.` };
    const d = tipo === 'entrada' ? qtd : -qtd;
    v.fisico += d; registrar(e, pid, vid, tipo, d, nota);
    return {};
  });
}

/* ---------- Sacola ---------- */
function verSacola() {
  const itens = E.sacola.flatMap(l => {
    const p = produto(l.pid), v = p?.vars.find(x => x.id === l.vid);
    if (!v) return [];
    const max = naLoja(p) ? livre(v) : 0;
    return [{ p, v, qtd: l.qtd, max, total: valor(p, v) * l.qtd, problema: !naLoja(p) ? 'Este produto saiu da loja.' : !max ? 'Esgotou.' : l.qtd > max ? `Agora só há ${max}.` : '' }];
  });
  return { itens, qtd: soma(itens, i => i.qtd), sub: soma(itens, i => i.total), problema: itens.some(i => i.problema) };
}
/** Quantas peças ainda cabem na sacola. */
const cabe = (p, v) => naLoja(p) ? Math.max(0, livre(v) - (E.sacola.find(l => l.pid === p.id && l.vid === v.id)?.qtd || 0)) : 0;
function porNaSacola(pid, vid, qtd) {
  return mudar(e => {
    const p = produto(pid), v = p?.vars.find(x => x.id === vid), n = v ? Math.min(qtd, cabe(p, v)) : 0;
    if (n < 1) return 0;
    const l = e.sacola.find(x => x.pid === pid && x.vid === vid);
    if (l) l.qtd += n; else e.sacola.push({ pid, vid, qtd: n });
    return n;
  });
}
const mudarQtd = (pid, vid, qtd) => mudar(e => {
  const l = e.sacola.find(x => x.pid === pid && x.vid === vid), p = produto(pid), v = acharVar(e, pid, vid);
  if (l) l.qtd = Math.min(qtd, naLoja(p) ? livre(v) : 0);
  e.sacola = e.sacola.filter(x => x.qtd > 0);
});

/** Produtos baratos que ainda não estão na sacola, para completar a compra. */
const sugestoes = (n = 3) => vitrine().filter(p => livreTotal(p) && !E.sacola.some(l => l.pid === p.id)).sort((a, b) => menorPreco(a) - menorPreco(b)).slice(0, n);

/* ---------- Vistos por último e CEP ---------- */
const vistos = () => { try { return JSON.parse(localStorage.getItem('pop:vistos')) || []; } catch { return []; } };
const marcarVisto = id => localStorage.setItem('pop:vistos', JSON.stringify([id, ...vistos().filter(x => x !== id)].slice(0, 12)));
const meuCep = () => localStorage.getItem('pop:cep') || '';

/* ---------- Favoritos ---------- */
const donoFav = () => usuarioAtual()?.id || 'visitante';
const favoritos = () => (E.favoritos[donoFav()] || []).map(produto).filter(naLoja);
const ehFavorito = id => (E.favoritos[donoFav()] || []).includes(id);
const alternarFavorito = id => mudar(e => { const l = e.favoritos[donoFav()] || []; e.favoritos[donoFav()] = l.includes(id) ? l.filter(x => x !== id) : [...l, id]; });

/* ---------- Entrega ---------- */
function opcoesEntrega(cep, sub = 0) {
  const gratis = E?.loja.freteGratis > 0 && sub >= E.loja.freteGratis;
  const d = digitos(cep || ''), r = { id: 'retirada', nome: 'Retirar na loja', prazo: 'Avisamos quando estiver pronto', preco: 0 };
  if (d.length !== 8) return [r];
  const z = d.startsWith('147') ? 0 : /^[01]/.test(d) ? 1 : 2;
  return [
    { id: 'economica', nome: 'Entrega econômica', prazo: ['2 a 3', '5 a 7', '8 a 12'][z] + ' dias úteis', preco: gratis ? 0 : [990, 1890, 2990][z] },
    { id: 'expressa', nome: 'Entrega expressa', prazo: ['1 dia útil', '2 a 3 dias úteis', '4 a 6 dias úteis'][z], preco: [1690, 3290, 5490][z] }, r];
}

/* ---------- Pedidos ---------- */
const STATUS = { aguardando: 'Aguardando pagamento', pago: 'Pago', separando: 'Separando', pronto: 'Pronto para envio', enviado: 'Enviado', entregue: 'Entregue', cancelado: 'Cancelado' };
const STATUS_PAG = { nenhum: 'Não iniciado', pendente: 'Em análise', aprovado: 'Aprovado', recusado: 'Recusado', reembolsado: 'Reembolsado', cancelado: 'Cancelado' };
const STATUS_ENVIO = { nenhum: 'Não iniciado', preparando: 'Em separação', pronto: 'Embalado', enviado: 'Enviado', entregue: 'Entregue', cancelado: 'Cancelado' };
const ehRetirada = o => o.envio.opcao.id === 'retirada';
const nomeStatus = (o, s = o.status) => ehRetirada(o) && s === 'pronto' ? 'Pronto para retirar' : ehRetirada(o) && s === 'entregue' ? 'Retirado' : STATUS[s];
const etapas = o => ['aguardando', 'pago', 'separando', 'pronto', ...(ehRetirada(o) ? [] : ['enviado']), 'entregue'];
const acharPedido = c => E.pedidos.find(o => o.codigo === 'CHG-' + digitos(c));
const itemDoPedido = (p, v, qtd) => ({ pid: p.id, vid: v.id, nome: p.nome, varNome: v.nome, preco: valor(p, v), qtd, forma: p.forma, cor: v.tom || p.cor, apoio: p.apoio });

/** Confirmar o pedido reserva o estoque. */
function confirmarPedido({ contato, endereco, opcao }) {
  return mudar(e => {
    const s = verSacola();
    if (!s.itens.length) return { erro: 'Sua sacola está vazia.' };
    if (s.problema) return { erro: 'O estoque de um item mudou. Confira a sacola.' };
    const codigo = 'CHG-' + e.proximo++, em = agoraISO();
    s.itens.forEach(i => { i.v.reservado += i.qtd; });
    e.pedidos.unshift({ codigo, uid: usuarioAtual()?.id || '', criado: em, status: 'aguardando', contato, endereco: opcao.id === 'retirada' ? null : endereco,
      itens: s.itens.map(i => itemDoPedido(i.p, i.v, i.qtd)), sub: s.sub, desconto: 0, pix: e.loja.pix, total: s.sub + opcao.preco,
      pag: { status: 'nenhum', metodo: '', tentativas: 0, em: '' }, envio: { status: 'nenhum', opcao, rastreio: '' }, hist: [{ status: 'aguardando', em }] });
    e.sacola = [];
    return { codigo };
  });
}
const descontoPix = o => Math.round(o.sub * o.pix / 100);
const trocarStatus = (o, status) => { o.status = status; o.hist.push({ status, em: agoraISO() }); };

/** Só o pagamento aprovado baixa o estoque. */
function pagar(codigo, metodo, resultado) {
  mudar(e => {
    const o = acharPedido(codigo);
    if (!o || o.status !== 'aguardando') return;
    o.pag = { status: resultado, metodo, tentativas: o.pag.tentativas + 1, em: resultado === 'aprovado' ? agoraISO() : '' };
    if (resultado !== 'aprovado') return;
    if (metodo === 'pix') { o.desconto = descontoPix(o); o.total -= o.desconto; }
    trocarStatus(o, 'pago');
    o.itens.forEach(i => { const v = acharVar(e, i.pid, i.vid); if (v) { v.fisico -= i.qtd; v.reservado -= i.qtd; } registrar(e, i.pid, i.vid, 'site', -i.qtd, 'Pedido ' + o.codigo); });
  });
}
const PROXIMO = { pago: 'separando', separando: 'pronto', pronto: 'enviado', enviado: 'entregue' };
const proximoStatus = o => o.status === 'pronto' && ehRetirada(o) ? 'entregue' : PROXIMO[o.status];
function avancar(codigo) {
  return mudar(() => {
    const o = acharPedido(codigo), s = o && proximoStatus(o);
    if (!s) return { erro: 'Este pedido não pode avançar.' };
    if (s === 'enviado' && !o.envio.rastreio) return { erro: 'Cole o código de rastreio antes de marcar como enviado.' };
    trocarStatus(o, s); o.envio.status = { separando: 'preparando', pronto: 'pronto', enviado: 'enviado', entregue: 'entregue' }[s];
    return {};
  });
}
const salvarRastreio = (codigo, r) => mudar(() => { acharPedido(codigo).envio.rastreio = r.trim().toUpperCase(); });
const podeCancelar = o => ['aguardando', 'pago', 'separando', 'pronto'].includes(o.status);
const podeReembolsar = o => o.pag.status === 'aprovado';

const devolver = (e, o) => o.itens.forEach(i => { const v = acharVar(e, i.pid, i.vid); if (v) v.fisico += i.qtd; registrar(e, i.pid, i.vid, 'volta', i.qtd, 'Pedido ' + o.codigo); });
/** Antes de pagar solta a reserva; depois devolve as peças e o dinheiro. */
function cancelar(codigo, soAntesDePagar = false) {
  return mudar(e => {
    const o = acharPedido(codigo);
    if (!o || !podeCancelar(o) || (soAntesDePagar && o.status !== 'aguardando')) return { erro: 'Este pedido não pode mais ser cancelado.' };
    if (o.status === 'aguardando') { o.itens.forEach(i => { const v = acharVar(e, i.pid, i.vid); if (v) v.reservado -= i.qtd; }); o.pag.status = 'cancelado'; }
    else { devolver(e, o); o.pag.status = 'reembolsado'; }
    trocarStatus(o, 'cancelado'); o.envio.status = 'cancelado';
    return {};
  });
}
/** Pedido que já saiu: devolve o dinheiro e, se a dona confirmar, as peças. */
const reembolsar = (codigo, pecasVoltaram) => mudar(e => {
  const o = acharPedido(codigo);
  if (!podeReembolsar(o)) return;
  o.pag.status = 'reembolsado';
  if (pecasVoltaram) devolver(e, o);
});
const vendasDoDia = dia => soma(E.pedidos.filter(o => o.pag.status === 'aprovado' && diaDe(o.pag.em) === dia), o => o.total);

/* ---------- Validação ---------- */
const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
const mascaras = {
  cep: t => { const d = digitos(t).slice(0, 8); return d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d; },
  telefone: t => { const d = digitos(t).slice(0, 11); if (d.length < 3) return d; const c = d.length === 11 ? 7 : 6; return `(${d.slice(0, 2)}) ${d.slice(2, c)}${d.length > c ? '-' + d.slice(c) : ''}`; },
};
const limpar = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v));
const validarContato = c => limpar({
  nome: c.nome.trim().split(/\s+/).length < 2 && 'Escreva nome e sobrenome.',
  email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email.trim()) && 'Confira o e-mail. Exemplo: ana@exemplo.com',
  telefone: !/^[1-9]{2}(9\d{8}|[2-5]\d{7})$/.test(digitos(c.telefone)) && 'Informe com DDD. Exemplo: (17) 99999-0000',
});
const validarEndereco = a => limpar({
  cep: digitos(a.cep).length !== 8 && 'O CEP tem 8 números.', uf: !UFS.includes(a.uf) && 'Escolha o estado.',
  cidade: a.cidade.trim().length < 2 && 'Informe a cidade.', rua: a.rua.trim().length < 3 && 'Informe a rua ou avenida.',
  numero: !a.numero.trim() && 'Informe o número, ou S/N.', bairro: a.bairro.trim().length < 2 && 'Informe o bairro.',
});
