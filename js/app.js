// Liga tudo: endereços (#/...), desenho das telas, cliques e formulários.
const $ = (s, r = document) => r.querySelector(s);
const ROTAS = { '': telaHome, produtos: telaCatalogo, produto: telaProduto, favoritos: telaFavoritos, sacola: telaSacola, checkout: telaCheckout, pagamento: telaPagamento, resultado: telaResultado, acompanhar: telaAcompanhar, pedido: telaPedido, trocas: telaTrocas, privacidade: telaPrivacidade, contato: telaContato, entrar: telaEntrar, 'criar-conta': telaCriar, conta: telaConta, admin: telaAdmin };
const ir = r => { location.hash = '#/' + r; };
function rota() {
  const [cam, qs = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const partes = cam.split('/').map(p => { try { return decodeURIComponent(p); } catch { return p; } });
  return { cam, partes, q: Object.fromEntries(new URLSearchParams(qs)) };
}

const cabecalho = limpo => {
  const n = verSacola().qtd, u = usuarioAtual(), cep = meuCep(), marca = '<a class="marca" href="#/"><img src="img/logo.png" alt="" width="42" height="42">Cheguei!</a>';
  const pulo = '<button class="pular" data-a="pular">Pular para o conteúdo</button>';
  if (limpo) return `${pulo}<header class="topo limpo"><div class="larg">${marca}<a href="#/sacola">Voltar para a sacola</a></div></header>`; // no checkout, sem distrações
  return `${pulo}<header class="topo"><div class="larg"><button class="redondo ico-btn so-cel" data-a="abrir-menu" aria-label="Abrir menu">${icone('menu')}</button>${marca}
  <form class="buscar" data-f="procurar" role="search"><input type="search" name="busca" id="busca" autocomplete="off" aria-label="Buscar produtos" placeholder="Buscar blush, base, bolsa…" value="${esc(rota().q.busca || '')}"><button aria-label="Buscar">${icone('busca', 22)}</button><div id="sugestoes"></div></form>
  <button class="onde" data-a="pedir-cep">${icone('local', 22)}<span><small>${cep ? 'Enviar para' : 'Ver frete para'}</small>${cep || 'Informe seu CEP'}</span></button>
  <a class="redondo ico-btn so-tab" href="#/favoritos" aria-label="Favoritos">${icone('coracao', 24)}</a><a class="ola so-tab" href="#/conta"><small>${u ? 'Oi, ' + esc(u.nome.split(' ')[0]) : 'Entre ou cadastre-se'}</small>Minha conta</a>
  <button class="redondo sac-btn" id="alvo" data-a="abrir-sacola" aria-label="Abrir sacola, ${n} ${n === 1 ? 'item' : 'itens'}">${icone('sacola', 23)}${n ? `<b aria-hidden="true">${n}</b>` : ''}</button></div>
  <nav class="deps" aria-label="Categorias"><div class="larg"><a class="of" href="#/produtos?oferta=1">Ofertas</a>${E.categorias.filter(c => c.ativa).map(c => `<a href="#/produtos?cat=${esc(c.id)}">${esc(c.nome)}</a>`).join('')}<a href="#/acompanhar">Acompanhar pedido</a></div></nav></header>`;
};
const rodape = () => `<footer class="rodape"><div class="larg"><div><p class="nome">Cheguei!</p><p>${esc(E.loja.rua)}<br>${esc(E.loja.cidade)}, ${esc(E.loja.uf)}<br>${esc(E.loja.horario)}</p><p><a href="tel:+55${digitos(E.loja.telefone)}">${esc(E.loja.telefone)}</a></p><p>${linkInsta()}</p></div><nav aria-label="Ajuda"><a href="#/acompanhar">Acompanhar pedido</a><a href="#/conta">Minha conta</a><a href="#/trocas">Trocas e devoluções</a><a href="#/privacidade">Privacidade</a><a href="#/contato">Contato</a></nav></div><div class="larg fim"><p>Protótipo: nenhuma compra é real. Preços e estoque são de exemplo.</p><a href="#/admin">Painel da dona</a><button data-a="reiniciar">Reiniciar demonstração</button></div></footer>`;
const gavetaMenu = () => `<header><h2>Menu</h2><button class="redondo" data-a="fechar" aria-label="Fechar menu">${icone('fechar')}</button></header><nav class="corpo menu-lista" aria-label="Menu"><a href="#/produtos?oferta=1">Ofertas</a><a href="#/produtos">Todos os produtos</a>${E.categorias.filter(c => c.ativa).map(c => `<a href="#/produtos?cat=${esc(c.id)}">${esc(c.nome)}</a>`).join('')}<a class="menor" href="#/favoritos">Favoritos</a><a class="menor" href="#/conta">Minha conta</a><a class="menor" href="#/acompanhar">Acompanhar pedido</a><a class="menor" href="#/contato">Contato</a></nav>`;

function desenhar() {
  const { partes: [a, b, c], q } = rota();
  const ativo = document.activeElement, seletor = ativo?.dataset?.a ? `[data-a="${ativo.dataset.a}"]` + ['id', 'vid'].filter(k => ativo.dataset[k]).map(k => `[data-${k}="${CSS.escape(ativo.dataset[k])}"]`).join('') : ativo?.dataset?.m ? `[data-m="${ativo.dataset.m}"]:checked` : '';
  const rotulo = ativo?.getAttribute?.('aria-label'), dentro = ativo?.closest?.('dialog')?.id;
  const rolagem = [...document.querySelectorAll('.trilho')].map(r => [r.id, r.scrollLeft]);
  const t = (ROTAS[a] || telaNada)(b, q, c);
  document.title = `${t.titulo} | Cheguei!`;
  $('#app').className = t.nu ? '' : 'loja' + (t.barra ? ' com-barra' : '') + (a ? '' : ' inicio');
  $('#app').innerHTML = t.nu ? t.html : `${cabecalho(t.limpo)}<main id="conteudo" tabindex="-1">${t.html}</main>${rodape()}`;
  rolagem.forEach(([id, x]) => { const r = document.getElementById(id); if (r && x) r.scrollLeft = x; });
  if ($('#sacola').open) $('#sacola').innerHTML = gavetaSacola();
  if (seletor) { // devolve o foco para o mesmo botão
    const l = [...(dentro ? $('#' + dentro) : document).querySelectorAll(seletor)];
    (l.find(x => x.getAttribute('aria-label') === rotulo && !x.disabled) || l.find(x => !x.disabled))?.focus({ preventScroll: true });
  }
}
let anterior = null;
function navegar() {
  const r = rota();
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  if (r.partes[0] !== 'produto') escolha.id = ''; else if (naLoja(produto(r.partes[1]))) marcarVisto(r.partes[1]);
  desenhar();
  if (anterior !== null) { scrollTo(0, 0); $('#conteudo')?.focus({ preventScroll: true }); }
  anterior = r.cam;
}

let relogio;
function avisar(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(relogio); relogio = setTimeout(() => a.classList.remove('ver'), 3500); }
function abrir(id, html) { const d = $('#' + id); d.innerHTML = html; if (!d.open) d.showModal(); }
/** Pergunta antes de algo importante. Devolve null se a pessoa desistir. */
function perguntar({ titulo, texto, sim, marcar }) {
  return new Promise(ok => {
    const d = $('#modal');
    abrir('modal', `<h2 id="modal-titulo">${titulo}</h2><p>${texto}</p>${marcar ? `<label class="marcar"><input type="checkbox" id="modal-marcar"> ${marcar}</label>` : ''}<button class="btn" value="s">${sim}</button><button class="btn claro" value="n">Não, voltar</button>`);
    let r = null;
    d.querySelectorAll('button').forEach(b => { b.onclick = () => { if (b.value === 's') r = { marcado: !!$('#modal-marcar')?.checked }; d.close(); }; });
    d.addEventListener('close', () => ok(r), { once: true });
  });
}

/** O produto "pula" até a sacola. */
async function pular(origem) {
  const alvo = $('#alvo');
  if (!origem || !alvo || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const f = origem.getBoundingClientRect(), g = origem.cloneNode(true); g.removeAttribute('id');
  Object.assign(g.style, { position: 'fixed', left: f.left + 'px', top: f.top + 'px', width: f.width + 'px', height: f.height + 'px', margin: 0, zIndex: 50, pointerEvents: 'none' });
  document.body.append(g);
  const t = alvo.getBoundingClientRect(), x = t.left + t.width / 2 - f.left - f.width / 2, y = t.top + t.height / 2 - f.top - f.height / 2;
  try { await g.animate([{ transform: 'none' }, { transform: `translate(${x * .35}px,${y * .35 - 50}px) scale(.7) rotate(-14deg)`, offset: .45 }, { transform: `translate(${x}px,${y}px) scale(.08) rotate(20deg)` }], { duration: 560, easing: 'ease-in-out' }).finished; } finally { g.remove(); }
  $('#alvo')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-10deg)' }, { transform: 'scale(1)' }], 260);
}
async function comprar(pid, vid, qtd, origem) {
  const voo = pular(origem); // copia o desenho antes de a tela ser refeita
  if (!porNaSacola(pid, vid, qtd)) return avisar('Não há mais peças disponíveis.');
  avisar(`${produto(pid).nome} foi para a sacola.`);
  await voo; abrir('sacola', gavetaSacola());
}

/* ---------- Cliques ---------- */
const ACOES = {
  pular: () => $('#conteudo').focus(), 'abrir-sacola': () => abrir('sacola', gavetaSacola()), 'abrir-menu': () => abrir('menu', gavetaMenu()), fechar: el => el.closest('dialog').close(),
  fav: el => alternarFavorito(el.dataset.id),
  rapido: el => { // com mais de uma opção, pergunta qual antes de pôr na sacola
    const p = produto(el.dataset.id), op = p.vars.filter(v => cabe(p, v)), arte = $('.arte', el.closest('.cartao, li'));
    if (!op.length) return avisar('Todas as peças disponíveis já estão na sua sacola.');
    if (p.vars.length === 1) return comprar(p.id, op[0].id, 1, arte);
    abrir('modal', `<h2 id="modal-titulo">${esc(p.nome)}</h2><p>Escolha: ${esc(p.rotulo.toLowerCase())}</p><div class="escolher">${op.map(v => `<button class="btn claro" data-v="${v.id}">${v.tom ? `<i style="background:${esc(v.tom)}"></i>` : ''}<span>${esc(v.nome)}</span><strong>${reais(valor(p, v))}</strong></button>`).join('')}</div><button class="link" data-a="fechar">Agora não</button>`);
    $('#modal').querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { $('#modal').close(); comprar(p.id, b.dataset.v, 1, arte?.isConnected ? arte : null); }; });
  },
  'comprar-ja': () => { const { id, vid, qtd } = escolha; escolha.qtd = 1; if (porNaSacola(id, vid, qtd)) ir('checkout/contato'); },
  junto: el => { let n = 0; el.dataset.v.split(',').forEach(x => { const [pid, vid] = x.split('.'); n += porNaSacola(pid, vid, 1); }); avisar(n ? 'Produtos na sacola.' : 'Estes produtos já estão na sua sacola.'); abrir('sacola', gavetaSacola()); },
  rolar: el => { const r = $('#r-' + el.dataset.id); r.scrollBy({ left: el.dataset.v * r.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); },
  'pedir-cep': () => { abrir('modal', `<h2 id="modal-titulo">Para onde vamos enviar?</h2><p>Com o CEP, você vê o frete e o prazo em cada produto.</p>${formCep().replaceAll('cep-frete', 'cep-topo').replace('Calcular frete', 'Seu CEP')}<button class="link" data-a="fechar">Agora não</button>`); $('#cep-topo').focus(); },
  por: () => { const { id, vid, qtd } = escolha; escolha.qtd = 1; comprar(id, vid, qtd, $('#arte')); },
  vista: el => { escolha.vista = +el.dataset.v; desenhar(); $(`[data-a="vista"][data-v="${el.dataset.v}"]`)?.focus({ preventScroll: true }); },
  qtd: el => { escolha.qtd = +el.dataset.v; desenhar(); },
  'sac-qtd': el => mudarQtd(el.dataset.id, el.dataset.vid, +el.dataset.v),
  'usar-end': el => { const { id, ...a } = usuarioAtual().enderecos.find(x => x.id === el.dataset.id); salvarCk({ ...lerCk(), endereco: a }); ir('checkout/entrega'); },
  confirmar: () => {
    const k = lerCk(), opcao = opcoesCk(k).find(o => o.id === k.opcao);
    if (passoMax(k) < 3) return ir('checkout/contato');
    const r = confirmarPedido({ contato: k.contato, endereco: k.endereco, opcao });
    if (r.erro) return void ($('#erro-form').textContent = r.erro);
    localStorage.removeItem('pop:checkout'); metodo = 'pix'; location.replace('#/pagamento/' + r.codigo);
  },
  pagar: el => { pagar(el.dataset.id, metodo, el.dataset.v); location.replace('#/resultado/' + el.dataset.id); },
  'cli-cancelar': async el => { if (await perguntar({ titulo: 'Cancelar o pedido?', texto: 'Os produtos deixam de ficar reservados para você.', sim: 'Sim, cancelar' })) { const r = cancelar(el.dataset.id, true); avisar(r.erro || 'Pedido cancelado.'); } },
  'de-novo': el => {
    const o = acharPedido(el.dataset.id); let faltou = 0;
    o.itens.forEach(i => { if (porNaSacola(i.pid, i.vid, i.qtd) < i.qtd) faltou++; });
    if (faltou) avisar(faltou === o.itens.length ? 'Estes produtos não estão disponíveis na quantidade do pedido.' : 'Alguns produtos não estão disponíveis na quantidade do pedido.');
    abrir('sacola', gavetaSacola());
  },
  'apagar-end': async el => { if (await perguntar({ titulo: 'Remover endereço?', texto: 'Os pedidos já feitos não mudam.', sim: 'Sim, remover' })) mudar(() => { const u = usuarioAtual(); u.enderecos = u.enderecos.filter(a => a.id !== el.dataset.id); }); },
  sair: el => { sair(el.dataset.v); if (el.dataset.v === 'CLIENTE') { localStorage.removeItem('pop:checkout'); ir(''); } else if (rota().cam === 'admin') navegar(); else ir('admin'); },
  preencher: el => { const c = CONTAS_DEMO[el.dataset.v]; $('#c-email').value = c.email; $('#c-senha').value = c.senha; $('#c-senha').focus(); },
  reiniciar: async () => { if (await perguntar({ titulo: 'Reiniciar a demonstração?', texto: 'Pedidos, estoque, contas criadas e sacola voltam a ser como no começo.', sim: 'Sim, reiniciar' })) { await reiniciar(); location.hash === '#/' ? navegar() : ir(''); avisar('Demonstração reiniciada.'); } },
  // painel da dona
  avancar: el => { const r = avancar(el.dataset.id); avisar(r.erro || 'Pedido atualizado: ' + nomeStatus(acharPedido(el.dataset.id)) + '.'); },
  'adm-cancelar': async el => { const pago = acharPedido(el.dataset.id).pag.status === 'aprovado'; if (await perguntar({ titulo: 'Cancelar o pedido?', texto: pago ? 'O valor será devolvido (simulação) e os produtos voltam para o estoque.' : 'Os produtos reservados voltam a ficar livres.', sim: 'Sim, cancelar' })) { const r = cancelar(el.dataset.id); avisar(r.erro || 'Pedido cancelado.'); } },
  'adm-reembolsar': async el => { const r = await perguntar({ titulo: 'Reembolsar a cliente?', texto: 'O valor será devolvido (simulação).', sim: 'Sim, reembolsar', marcar: 'Os produtos já voltaram para a loja' }); if (r) { reembolsar(el.dataset.id, r.marcado); avisar('Reembolso registrado.'); } },
  ativar: el => mudar(() => { const p = produto(el.dataset.id); p.ativo = !p.ativo; }), 'ativar-cat': el => mudar(() => { const c = categoria(el.dataset.id); c.ativa = !c.ativa; }),
  'mais-var': () => { $('#vars').insertAdjacentHTML('beforeend', linhaVar()); $('#vars').lastElementChild.querySelector('input').focus(); }, 'tirar-var': el => el.closest('.var-linha').remove(),
  'tirar-foto': () => { fotoNova = ''; previaDesenho(); },
};
const previaDesenho = () => { $('#previa').innerHTML = figura({ forma: $('#c-forma').value, cor: $('#c-cor').value, apoio: PRETO }); };
document.addEventListener('click', ev => {
  if (ev.target.matches('dialog.gaveta')) return ev.target.close();
  const el = ev.target.closest('[data-a]');
  if (el) return void ACOES[el.dataset.a](el);
  const link = ev.target.closest('dialog a[href]'); if (link) link.closest('dialog').close();
});

/* ---------- Mudanças em campos ---------- */
const MUDAR = {
  var: el => { escolha.vid = el.value; escolha.qtd = 1; desenhar(); }, metodo: el => { metodo = el.value; desenhar(); },
  opcao: el => { salvarCk({ ...lerCk(), opcao: el.value }); desenhar(); }, retirada: el => { const k = lerCk(); k.endereco = { ...k.endereco, ...lerForm(el.form, Object.keys(ENDERECO_VAZIO)) }; salvarCk({ ...k, retirada: el.checked }); desenhar(); },
  foto: async el => { const a = el.files[0]; if (!a) return; try { fotoNova = await reduzir(a); $('#previa').innerHTML = `<img class="foto" src="${fotoNova}" alt="Foto escolhida">`; } catch { avisar('Não deu para abrir esta imagem. Tente outra.'); } },
};
/** Diminui a foto para caber no armazenamento do navegador. */
async function reduzir(arquivo) {
  const b = await createImageBitmap(arquivo), m = Math.min(1, 600 / Math.max(b.width, b.height)), c = document.createElement('canvas');
  c.width = Math.round(b.width * m); c.height = Math.round(b.height * m);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .8);
}
const lerForm = (f, chaves) => { const d = new FormData(f); return Object.fromEntries(chaves.filter(k => d.has(k)).map(k => [k, d.get(k)])); };
function filtrar(f) {
  const d = Object.fromEntries([...new FormData(f)].filter(([k, v]) => v && v !== 'destaques')), qs = new URLSearchParams(d).toString();
  history.replaceState(null, '', '#/produtos' + (qs ? '?' + qs : ''));
  $('#resultados').innerHTML = resultados(d);
  $('#conteudo h1').textContent = tituloCatalogo(d); $('#contagem').textContent = contagem(d);
}
document.addEventListener('change', ev => { const el = ev.target; if (el.dataset.m) MUDAR[el.dataset.m](el); else if (['forma', 'cor'].includes(el.name) && $('#previa') && !$('#previa img')) previaDesenho(); });
document.addEventListener('input', ev => {
  const el = ev.target, m = el.dataset.mascara;
  if (m) el.value = mascaras[m](el.value);
  if (el.getAttribute('aria-invalid')) { el.removeAttribute('aria-invalid'); const e = $(`#${el.id}-erro`); if (e) e.textContent = ''; }
  const f = el.form?.dataset.f; if (f === 'filtros') filtrar(el.form); if (f === 'procurar') sugerir(el.value);
});

/** Sugestões enquanto a pessoa digita na busca. */
function sugerir(t) {
  const l = t.trim().length > 1 ? buscar({ busca: t }).slice(0, 6) : [];
  $('#sugestoes').innerHTML = l.map(p => `<a href="#/produto/${p.id}">${figura(p)}<span>${esc(p.nome)}</span><strong>${reais(menorPreco(p))}</strong></a>`).join('');
}

/* ---------- Formulários ---------- */
/** Mostra os erros nos campos e devolve true se estiver tudo certo. */
function conferir(form, erros) {
  form.querySelectorAll('.campo [name]').forEach(el => { const t = erros[el.name]; $(`#${el.id}-erro`).textContent = t || ''; t ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid'); });
  $('[aria-invalid]', form)?.focus();
  return valido(erros);
}
const FORMS = {
  filtros: (d, f) => filtrar(f),
  procurar: d => { document.activeElement?.blur(); ir('produtos' + (d.busca.trim() ? '?busca=' + encodeURIComponent(d.busca.trim()) : '')); },
  cep: (d, f) => { const el = $('input', f), ok = digitos(d.cep).length === 8; $(`#${el.id}-erro`).textContent = ok ? '' : 'O CEP tem 8 números.'; if (!ok) { el.setAttribute('aria-invalid', 'true'); return el.focus(); } localStorage.setItem('pop:cep', d.cep); f.closest('dialog')?.close(); desenhar(); avisar('Frete calculado para ' + d.cep + '.'); },
  'ck-contato': (d, f) => { if (conferir(f, validarContato(d))) { salvarCk({ ...lerCk(), contato: d }); ir('checkout/endereco'); } },
  'ck-endereco': (d, f) => {
    const k = lerCk();
    if (d.retirada) { salvarCk({ ...k, retirada: true, opcao: 'retirada' }); return ir('checkout/entrega'); }
    if (!conferir(f, validarEndereco(d))) return;
    const a = lerForm(f, Object.keys(ENDERECO_VAZIO)); salvarCk({ ...k, retirada: false, endereco: a });
    if (d.guardar) mudar(() => { usuarioAtual().enderecos.push({ id: novoId('e'), ...a }); });
    ir('checkout/entrega');
  },
  'ck-entrega': d => { if (d.opcao) ir('checkout/revisao'); else $('#erro-form').textContent = 'Escolha como quer receber.'; },
  achar: (d, f) => { const o = acharPedido(d.codigo); if (conferir(f, o ? {} : { codigo: 'Não achamos esse código. Ele é parecido com CHG-1002.' })) ir('pedido/' + o.codigo); },
  entrar: async (d, f) => {
    if (!conferir(f, limpar({ email: !d.email.trim() && 'Digite seu e-mail.', senha: !d.senha && 'Digite sua senha.' }))) return;
    const e = await entrar(d.email, d.senha, f.dataset.perfil);
    if (e) return void ($('#erro-form').textContent = e);
    if (f.dataset.perfil === 'ADMIN') return navegar();
    localStorage.removeItem('pop:checkout'); depoisDeEntrar();
  },
  criar: async (d, f) => {
    if (!conferir(f, { ...validarContato(d), ...limpar({ senha: d.senha.length < 6 && 'Use pelo menos 6 letras ou números.' }) })) return;
    const e = await criarConta(d); if (e) $('#erro-form').textContent = e; else { localStorage.removeItem('pop:checkout'); depoisDeEntrar(); }
  },
  endereco: (d, f) => { if (!conferir(f, validarEndereco(d))) return; mudar(() => { const u = usuarioAtual(), i = u.enderecos.findIndex(a => a.id === f.dataset.id); if (i < 0) u.enderecos.push({ id: novoId('e'), ...d }); else u.enderecos[i] = { id: f.dataset.id, ...d }; }); ir('conta/enderecos'); avisar('Endereço salvo.'); },
  dados: (d, f) => { const u = usuarioAtual(); if (!conferir(f, validarContato({ ...d, email: u.email }))) return; mudar(() => { Object.assign(usuarioAtual(), { nome: d.nome.trim(), telefone: d.telefone }); }); avisar('Dados salvos.'); },
  // painel da dona
  'adm-filtro': d => { const qs = new URLSearchParams(Object.entries(d).filter(([, v]) => v)).toString(); ir(rota().cam + (qs ? '?' + qs : '')); },
  enviar: (d, f) => { if (!conferir(f, limpar({ rastreio: d.rastreio.trim().length < 5 && 'Cole o código de rastreio.' }))) return; const id = f.dataset.id; salvarRastreio(id, d.rastreio); const r = avancar(id); avisar(r.erro || 'Pedido marcado como enviado.'); },
  estoque: (d, f) => { const [pid, vid] = d.item.split('.'), r = moverEstoque({ pid, vid, tipo: d.tipo, qtd: Number(d.qtd), nota: d.nota.trim() }); if (r.erro) { $('#erro-form').textContent = r.erro; } else avisar('Estoque atualizado.'); },
  produto: (d, f) => {
    const erros = limpar({ nome: d.nome.trim().length < 3 && 'Escreva o nome do produto.', desc: !d.desc.trim() && 'Escreva uma descrição curta.', rotulo: !d.rotulo.trim() && 'Exemplo: Tamanho.', off: !(Number.isInteger(+d.off) && +d.off >= 0 && +d.off <= 90) && 'Use um número de 0 a 90.' });
    if (!conferir(f, erros)) return;
    const dizer = t => { $('#erro-form').textContent = t; $('#erro-form').scrollIntoView({ block: 'center' }); }, velho = f.dataset.id && produto(f.dataset.id);
    const linhas = [...f.querySelectorAll('.var-linha')].map(l => { const g = n => $(`[name="${n}"]`, l); return { id: l.dataset.vid, nome: g('v-nome').value.trim(), preco: lerPreco(g('v-preco').value), qtd: Number(g('v-qtd')?.value || 0), tom: g('v-tem').checked ? g('v-tom').value : '' }; });
    if (!linhas.length) return dizer('Coloque pelo menos uma opção com preço.');
    if (linhas.some(l => !l.nome || !l.preco)) return dizer('Preencha o nome e o preço de cada opção. Exemplo de preço: 29,90.');
    if (linhas.some(l => !Number.isInteger(l.qtd) || l.qtd < 0)) return dizer('O estoque precisa ser um número inteiro.');
    if (velho && velho.vars.some(v => v.reservado && !linhas.some(l => l.id === v.id))) return dizer('Uma das opções removidas tem pedido esperando pagamento. Mantenha a opção por enquanto.');
    const r = mudar(e => {
      let p = velho && produto(velho.id);
      if (!p) { p = { id: 'p' + (Math.max(0, ...e.produtos.map(x => +digitos(x.id))) + 1), vars: [], apoio: PRETO, foto: '' }; e.produtos.unshift(p); }
      const vars = linhas.map(l => { const v = p.vars.find(x => x.id === l.id); return v ? { ...v, nome: l.nome, preco: l.preco, tom: l.tom } : { id: novoId('v'), nome: l.nome, preco: l.preco, tom: l.tom, fisico: l.qtd, reservado: 0, nova: l.qtd }; });
      Object.assign(p, { nome: d.nome.trim(), cat: d.cat, desc: d.desc.trim(), detalhes: d.detalhes.split('\n').map(x => x.trim()).filter(Boolean), rotulo: d.rotulo.trim(), forma: d.forma, cor: d.cor, vars, off: +d.off, exemplo: false, ativo: !!d.ativo, destaque: !!d.destaque, novo: !!d.novo });
      if (fotoNova !== null) p.foto = fotoNova;
      vars.forEach(v => { if (v.nova) registrar(e, p.id, v.id, 'entrada', v.nova, 'Estoque inicial'); delete v.nova; });
    });
    if (!r?.erro) { ir('admin/produtos'); avisar('Produto salvo.'); }
  },
  categoria: (d, f) => { if (!conferir(f, limpar({ nome: d.nome.trim().length < 2 && 'Escreva o nome da categoria.' }))) return; mudar(e => { const x = { nome: d.nome.trim(), frase: d.frase.trim(), forma: d.forma }, c = categoria(f.dataset.id); if (c) Object.assign(c, x, c.forma === x.forma ? {} : { foto: '' }); else e.categorias.push({ id: novoId('c'), ativa: true, ...x }); }); ir('admin/categorias'); avisar('Categoria salva.'); },
  loja: (d, f) => { if (!conferir(f, limpar({ rua: !d.rua.trim() && 'Informe o endereço.', cidade: !d.cidade.trim() && 'Informe a cidade.', telefone: digitos(d.telefone).length < 10 && 'Informe com DDD.', freteGratis: lerPreco(d.freteGratis) === null && 'Exemplo: 149,00.', pix: !(Number.isInteger(+d.pix) && +d.pix >= 0 && +d.pix <= 50) && 'Use de 0 a 50.', parcelas: !(Number.isInteger(+d.parcelas) && +d.parcelas >= 1 && +d.parcelas <= 12) && 'Use de 1 a 12.' }))) return; mudar(e => { Object.assign(e.loja, d, { freteGratis: lerPreco(d.freteGratis), pix: +d.pix, parcelas: +d.parcelas }); }); avisar('Dados da loja salvos.'); },
};
function depoisDeEntrar() { const v = rota().q.volta; if (rota().partes[0] === 'conta') navegar(); else ir(v && /^[a-z/]+$/.test(v) ? v : 'conta'); }
document.addEventListener('submit', async ev => { const f = ev.target; if (!f.dataset.f) return; ev.preventDefault(); await FORMS[f.dataset.f](Object.fromEntries(new FormData(f)), f); });

/* ---------- Início ---------- */
addEventListener('hashchange', navegar);
addEventListener('storage', ev => { // outra aba mudou algo
  if (ev.key && !ev.key.startsWith('pop:')) return;
  E = lerEstado() || E;
  if (!document.activeElement?.closest('form[data-f]')) desenhar(); // não apaga o que a pessoa está digitando
});
carregar().then(navegar);
