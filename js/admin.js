// Painel da dona.
const ABAS_ADMIN = [['', 'Início'], ['pedidos', 'Pedidos'], ['produtos', 'Produtos'], ['categorias', 'Categorias'], ['estoque', 'Estoque'], ['clientes', 'Clientes'], ['loja', 'Dados da loja']];
/** Tabela que vira cartões no celular. */
const tabela = (cab, linhas, vazia) => linhas.length ? `<table class="tabela"><thead><tr>${cab.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${linhas.map(l => `<tr>${l.map((c, i) => `<td data-t="${cab[i]}"><div>${c}</div></td>`).join('')}</tr>`).join('')}</tbody></table>` : `<p class="painel">${vazia}</p>`;
const BOTAO_STATUS = { pago: 'Começar a separar', separando: 'Marcar como embalado', enviado: 'Marcar como entregue' };
const estoqueBaixo = () => E.produtos.filter(naLoja).flatMap(p => p.vars.filter(v => livre(v) <= POUCO).map(v => ({ p, v }))).sort((a, b) => livre(a.v) - livre(b.v));

function telaAdmin(aba = '', q = {}, sub) {
  const dona = usuarioAtual('ADMIN');
  if (!dona) return { titulo: 'Painel da loja', nu: true, html: `<main id="conteudo" tabindex="-1" class="adm-entrar"><img src="img/logo.png" alt="" width="90" height="90"><h1>Painel da loja</h1><p>Entrada só para a dona.</p>${formEntrar('ADMIN')}<a href="#/">Voltar para a loja</a></main>` };
  const f = { '': admInicio, pedidos: admPedidos, produtos: admProdutos, categorias: admCategorias, estoque: admEstoque, clientes: admClientes, loja: admLoja }[aba];
  if (!f) return telaNada();
  const nome = ABAS_ADMIN.find(x => x[0] === aba)[1];
  return { titulo: 'Painel: ' + nome, nu: true, html: `<div class="adm"><header><a class="adm-marca" href="#/admin"><img src="img/logo.png" alt="" width="44" height="44">Painel da loja</a><nav aria-label="Painel">${ABAS_ADMIN.map(([i, t]) => `<a href="#/admin${i && '/' + i}" ${i === aba ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav><div class="adm-fim"><a href="#/">Ver a loja</a><button class="link" data-a="sair" data-v="ADMIN">Sair</button></div></header>
    <main id="conteudo" tabindex="-1">${f(sub, q)}<footer><p>Protótipo: nenhuma compra é real.</p><button class="link" data-a="reiniciar">Reiniciar demonstração</button></footer></main></div>` };
}

function admInicio() {
  const hoje = diaDe(Date.now()), separar = E.pedidos.filter(o => ['pago', 'separando', 'pronto'].includes(o.status)), baixo = estoqueBaixo();
  const dias = Array.from({ length: 7 }, (_, i) => { const t = new Date(); t.setDate(t.getDate() - 6 + i); const d = diaDe(t); return { nome: i === 6 ? 'hoje' : t.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', ''), v: (E.vendasExemplo[d] || 0) + vendasDoDia(d) }; });
  const max = Math.max(...dias.map(d => d.v), 1);
  return `<h1>Bom te ver!</h1><ul class="numeros"><li><span>Vendas de hoje</span><strong>${reais(vendasDoDia(hoje))}</strong></li><li><a href="#/admin/pedidos?ver=preparar"><span>Pedidos para preparar</span><strong>${separar.length}</strong></a></li><li><a href="#/admin/estoque"><span>Itens com estoque baixo</span><strong>${baixo.length}</strong></a></li></ul>
    <section class="cx"><h2>Vendas dos últimos 7 dias</h2><ol class="grafico">${dias.map(d => `<li><span>${Math.round(d.v / 100).toLocaleString('pt-BR')}</span><i style="height:${Math.max(d.v / max * 100, 1)}%"></i><b>${d.nome}</b></li>`).join('')}</ol><p>Valores em reais. Os dias anteriores são dados de exemplo.</p></section>
    <div class="adm-dois"><section class="cx"><h2>Para preparar</h2>${separar.length ? `<ul class="fila">${separar.map(o => `<li><a href="#/admin/pedidos/${o.codigo}"><strong>${o.codigo}</strong> ${esc(o.contato.nome)}</a><span class="st st-${o.status}">${nomeStatus(o)}</span></li>`).join('')}</ul>` : '<p>Tudo em dia. Nenhum pedido esperando.</p>'}</section>
    <section class="cx"><h2>Estoque baixo</h2>${baixo.length ? `<ul class="fila">${baixo.slice(0, 8).map(({ p, v }) => `<li><a href="#/admin/estoque?item=${p.id}.${v.id}">${esc(p.nome)}, ${esc(v.nome)}</a><strong>${livre(v) || 'Esgotado'}</strong></li>`).join('')}</ul>${baixo.length > 8 ? `<p>E mais ${baixo.length - 8}.</p>` : ''}` : '<p>Nenhum produto acabando.</p>'}</section></div>`;
}

function admPedidos(cod, q) {
  if (cod) return admPedido(acharPedido(cod));
  const ver = q.ver || '', busca = semAcento(q.busca || '');
  const l = E.pedidos.filter(o => (!ver || (ver === 'preparar' ? ['pago', 'separando', 'pronto'].includes(o.status) : o.status === ver)) && semAcento(o.codigo + ' ' + o.contato.nome).includes(busca));
  return `<h1>Pedidos</h1><form class="form filtro-adm" data-f="adm-filtro">${campo('busca', 'Código ou nome da cliente', q.busca, { inteiro: false })}${campo('ver', 'Situação', ver, { inteiro: false, opcoes: [['', 'Todos'], ['preparar', 'Para preparar'], ...Object.entries(STATUS)] })}<button class="btn mini">Filtrar</button></form>
    ${tabela(['Pedido', 'Cliente', 'Situação', 'Entrega', 'Total', ''], l.map(o => [`<strong>${o.codigo}</strong><br>${dataHora(o.criado)}`, esc(o.contato.nome), `<span class="st st-${o.status}">${nomeStatus(o)}</span>`, o.envio.opcao.nome, reais(o.total), `<a class="btn mini" href="#/admin/pedidos/${o.codigo}">Abrir</a>`]), 'Nenhum pedido com esse filtro.')}`;
}
function admPedido(o) {
  if (!o) return '<h1>Pedido não encontrado</h1><a href="#/admin/pedidos">Voltar aos pedidos</a>';
  const enviar = o.status === 'pronto' && !ehRetirada(o), prox = o.status === 'pronto' ? 'Marcar como retirado' : ehRetirada(o) ? BOTAO_STATUS[o.status]?.replace('entregue', 'retirado') : BOTAO_STATUS[o.status];
  const recado = { aguardando: 'Esperando a cliente pagar. Os produtos já estão reservados.', pago: 'Pagamento aprovado. Já pode separar.', separando: 'Junte os produtos da lista e embale.', pronto: enviar ? 'Poste o pacote e cole aqui o código de rastreio.' : 'Esperando a cliente retirar.', enviado: 'O pacote está a caminho.', entregue: 'Tudo certo com este pedido.', cancelado: 'Pedido cancelado. Os produtos voltaram para o estoque.' }[o.status];
  return `<a href="#/admin/pedidos">Voltar aos pedidos</a><h1>Pedido ${o.codigo}</h1><div class="adm-dois"><div class="pilha"><section class="cx pilha"><h2>O que fazer agora</h2><p>${recado}</p>
      ${enviar ? `<form class="form" data-f="enviar" data-id="${o.codigo}" novalidate>${campo('rastreio', 'Código de rastreio', o.envio.rastreio, { attr: 'autocomplete="off"' })}<button class="btn inteiro">Marcar como enviado</button></form>` : prox ? `<button class="btn" data-a="avancar" data-id="${o.codigo}">${prox}</button>` : ''}
      ${podeCancelar(o) ? `<button class="link" data-a="adm-cancelar" data-id="${o.codigo}">${o.pag.status === 'aprovado' ? 'Cancelar e reembolsar' : 'Cancelar pedido'}</button>` : podeReembolsar(o) ? `<button class="link" data-a="adm-reembolsar" data-id="${o.codigo}">Reembolsar</button>` : ''}</section>
    <section class="cx"><h2>Andamento</h2>${linhaDoTempo(o)}</section></div>
    <div class="pilha"><section class="cx"><h2>Produtos</h2>${listaItens(o.itens)}${totais(o.sub, o.envio.opcao.preco, o.desconto)}</section>
    <section class="cx"><h2>Cliente</h2><p>${esc(o.contato.nome)}<br>${esc(o.contato.email)}<br>${esc(o.contato.telefone)}</p><h2>${o.envio.opcao.nome}</h2><p>${o.endereco ? textoEndereco(o.endereco) : 'A cliente vem buscar na loja.'}</p></section>
    <section class="cx"><dl class="totais"><div><dt>Pagamento</dt><dd>${STATUS_PAG[o.pag.status]}${o.pag.metodo ? ` (${o.pag.metodo === 'pix' ? 'Pix' : 'cartão'})` : ''}</dd></div><div><dt>Envio</dt><dd>${ehRetirada(o) && o.envio.status === 'entregue' ? 'Retirado' : STATUS_ENVIO[o.envio.status]}</dd></div>${o.envio.rastreio ? `<div><dt>Rastreio</dt><dd>${esc(o.envio.rastreio)}</dd></div>` : ''}</dl></section></div></div>`;
}

const linhaVar = (v = {}) => `<fieldset class="var-linha" data-vid="${esc(v.id || '')}"><label>Nome<input name="v-nome" value="${esc(v.nome || '')}"></label><label>Preço (R$)<input name="v-preco" inputmode="decimal" placeholder="29,90" value="${v.preco ? (v.preco / 100).toFixed(2).replace('.', ',') : ''}"></label>
  ${v.id ? `<p>Estoque<strong>${livre(v)}</strong></p>` : '<label>Estoque<input name="v-qtd" type="number" min="0" step="1" value="0"></label>'}<label>Cor<span class="cor"><input type="checkbox" name="v-tem" ${v.tom ? 'checked' : ''} aria-label="Usar cor nesta opção"><input type="color" name="v-tom" value="${esc(v.tom || ROSA)}" aria-label="Cor da opção"></span></label><button type="button" class="link" data-a="tirar-var">Remover</button></fieldset>`;
let fotoNova = null; // null = não mexeu
function admProdutos(id, q) {
  if (id) {
    const p = id === 'novo' ? { id: '', nome: '', cat: E.categorias[0]?.id, desc: '', detalhes: [], rotulo: 'Tamanho', vars: [{}], forma: 'pote', cor: ROSA, apoio: PRETO, foto: '', off: 0, destaque: false, novo: true, ativo: true } : produto(id);
    if (!p) return '<h1>Produto não encontrado</h1><a href="#/admin/produtos">Voltar aos produtos</a>';
    fotoNova = null;
    return `<a href="#/admin/produtos">Voltar aos produtos</a><h1>${p.id ? 'Editar produto' : 'Novo produto'}</h1><form class="form cx" data-f="produto" data-id="${p.id}" novalidate>
      ${campo('nome', 'Nome', p.nome)}${campo('cat', 'Categoria', p.cat, { opcoes: E.categorias.map(c => [c.id, c.nome]) })}${campo('desc', 'Descrição', p.desc, { area: true })}${campo('detalhes', 'Detalhes', p.detalhes.join('\n'), { area: true, dica: 'Um por linha.' })}
      <div class="inteiro imagem"><div class="quadro claro"><div class="arte" id="previa">${figura(p)}</div></div><div class="pilha"><label class="btn claro mini">Escolher foto<input type="file" accept="image/*" data-m="foto" class="so-leitor"></label><button type="button" class="link" data-a="tirar-foto">Usar desenho</button></div></div>
      ${campo('forma', 'Desenho', p.forma, { inteiro: false, opcoes: Object.entries(NOMES_FORMAS) })}${campo('cor', 'Cor do desenho', p.cor, { inteiro: false, tipo: 'color' })}
      ${campo('rotulo', 'O que muda entre as opções?', p.rotulo, { dica: 'Exemplo: Tom, Volume, Tamanho ou Cor.' })}<div class="inteiro"><h2>Opções e preços</h2><div id="vars">${p.vars.map(linhaVar).join('')}</div><button type="button" class="btn claro mini" data-a="mais-var">Adicionar opção</button>${p.id ? '<p>Para mudar a quantidade, use a página Estoque.</p>' : ''}</div>
      ${campo('off', 'Desconto (%)', p.off || 0, { tipo: 'number', attr: 'min="0" max="90" step="1"', dica: 'Use 0 para tirar a oferta. O preço acima aparece riscado, então ele precisa ser um preço que você já cobrou.' })}
      ${[['ativo', 'Mostrar na loja'], ['destaque', 'Colocar nos destaques'], ['novo', 'Marcar como novidade']].map(([n, t]) => `<label class="marcar inteiro"><input type="checkbox" name="${n}" ${p[n] ? 'checked' : ''}> ${t}</label>`).join('')}
      <p class="erro inteiro" id="erro-form" role="alert"></p><button class="btn inteiro">Salvar produto</button></form>`;
  }
  const b = semAcento(q.busca || ''), l = E.produtos.filter(p => semAcento(p.nome).includes(b));
  return `<div class="linha"><h1>Produtos</h1><a class="btn mini" href="#/admin/produtos/novo">Novo produto</a></div><form class="form filtro-adm" data-f="adm-filtro">${campo('busca', 'Procurar produto', q.busca, { inteiro: false })}<button class="btn mini">Procurar</button></form>
    ${tabela(['Produto', 'Categoria', 'Preço', 'Estoque', 'Na loja', ''], l.map(p => [`<span class="com-fig">${figura(p)}<strong>${esc(p.nome)}</strong></span>`, esc(categoria(p.cat)?.nome || 'Sem categoria'), (variosPrecos(p) ? 'desde ' : '') + reais(menorPreco(p)) + (p.off ? ` <b class="off">${p.off}% OFF</b>` : ''), livreTotal(p) || '<strong>Esgotado</strong>', p.ativo ? 'Sim' : 'Não', `<span class="acoes"><a class="btn mini" href="#/admin/produtos/${p.id}">Editar</a><button class="link" data-a="ativar" data-id="${p.id}">${p.ativo ? 'Desativar' : 'Ativar'}</button></span>`]), 'Nenhum produto encontrado.')}`;
}
function admCategorias(id) {
  if (id) {
    const c = id === 'nova' ? { id: '', nome: '', frase: '', forma: 'pote' } : categoria(id);
    if (!c) return '<h1>Categoria não encontrada</h1>';
    return `<a href="#/admin/categorias">Voltar às categorias</a><h1>${c.id ? 'Editar categoria' : 'Nova categoria'}</h1><form class="form cx" data-f="categoria" data-id="${esc(c.id)}" novalidate>${campo('nome', 'Nome', c.nome)}${campo('frase', 'Frase curta', c.frase, { dica: 'Aparece no cartão da página inicial.' })}${campo('forma', 'Desenho', c.forma, { opcoes: Object.entries(NOMES_FORMAS) })}<button class="btn inteiro">Salvar categoria</button></form>`;
  }
  return `<div class="linha"><h1>Categorias</h1><a class="btn mini" href="#/admin/categorias/nova">Nova categoria</a></div><p>Desativar uma categoria tira os produtos dela da loja.</p>${tabela(['Categoria', 'Produtos', 'Na loja', ''], E.categorias.map(c => [`<strong>${esc(c.nome)}</strong>`, E.produtos.filter(p => p.cat === c.id).length, c.ativa ? 'Sim' : 'Não', `<span class="acoes"><a class="btn mini" href="#/admin/categorias/${esc(c.id)}">Editar</a><button class="link" data-a="ativar-cat" data-id="${esc(c.id)}">${c.ativa ? 'Desativar' : 'Ativar'}</button></span>`]), 'Nenhuma categoria.')}`;
}
function admEstoque(_, q) {
  const itens = E.produtos.flatMap(p => p.vars.map(v => [`${p.id}.${v.id}`, `${p.nome}, ${v.nome} (${livre(v)} livres)`]));
  return `<h1>Estoque</h1><section class="cx"><h2>Registrar movimento</h2><form class="form" data-f="estoque" novalidate>${campo('item', 'Produto', q.item, { opcoes: [['', 'Escolha o produto'], ...itens] })}${campo('tipo', 'O que aconteceu?', 'entrada', { inteiro: false, opcoes: [['entrada', 'Chegou mercadoria'], ['loja', 'Vendi na loja física'], ['perda', 'Perda ou quebra']] })}${campo('qtd', 'Quantidade', '1', { inteiro: false, tipo: 'number', attr: 'min="1" step="1"' })}${campo('nota', 'Observação', '', { attr: 'placeholder="Opcional"' })}<p class="erro inteiro" id="erro-form" role="alert"></p><button class="btn inteiro">Registrar</button></form></section>
    <h2>Quantidades</h2>${tabela(['Produto', 'Opção', 'Na loja', 'Reservado', 'Livre'], E.produtos.flatMap(p => p.vars.map(v => [esc(p.nome), esc(v.nome), v.fisico, v.reservado, livre(v) <= POUCO ? `<strong class="erro">${livre(v)}</strong>` : livre(v)])), '')}
    <h2>Histórico</h2>${tabela(['Quando', 'Produto', 'Movimento', 'Quantidade', 'Observação'], E.movimentos.slice(0, 60).map(m => { const p = produto(m.pid); return [dataHora(m.em), `${esc(p?.nome || 'Produto')}, ${esc(p?.vars.find(v => v.id === m.vid)?.nome || '')}`, TIPOS_MOV[m.tipo], (m.qtd > 0 ? '+' : '') + m.qtd, esc(m.nota) || 'Sem observação']; }), 'Nenhum movimento ainda. Entradas, perdas e vendas aparecem aqui.')}`;
}
function admClientes() {
  const m = new Map(E.usuarios.filter(u => u.perfil === 'CLIENTE').map(u => [u.email, { ...u, conta: true, n: 0, t: 0 }]));
  E.pedidos.forEach(o => { const k = E.usuarios.find(u => u.id === o.uid)?.email || o.contato.email.toLowerCase(), c = m.get(k) || { ...o.contato, conta: false, n: 0, t: 0 }; c.n++; if (o.pag.status === 'aprovado') c.t += o.total; m.set(k, c); });
  return `<h1>Clientes</h1>${tabela(['Nome', 'Contato', 'Tem conta', 'Pedidos', 'Total comprado'], [...m.values()].map(c => [`<strong>${esc(c.nome)}</strong>`, `${esc(c.email)}<br>${esc(c.telefone)}`, c.conta ? 'Sim' : 'Não', c.n, reais(c.t)]), 'Nenhuma cliente ainda.')}`;
}
const admLoja = () => { const l = E.loja; return `<h1>Dados da loja</h1><p>O que você mudar aqui aparece no site.</p><form class="form cx" data-f="loja" novalidate>${campo('rua', 'Endereço', l.rua)}${campo('cidade', 'Cidade', l.cidade, { inteiro: false })}${campo('uf', 'Estado', l.uf, { inteiro: false, opcoes: UFS.map(u => [u, u]) })}${campo('telefone', 'Telefone', l.telefone, { inteiro: false, tipo: 'tel', attr: 'data-mascara="telefone"' })}${campo('instagram', 'Instagram', l.instagram, { inteiro: false })}${campo('horario', 'Horário', l.horario)}${campo('sobre', 'Sobre a loja', l.sobre, { area: true })}<h2 class="inteiro">Condições de venda</h2><p class="inteiro">Os valores que vieram preenchidos são exemplos. Use 0 no frete grátis ou no Pix para desligar.</p>${campo('freteGratis', 'Frete grátis a partir de (R$)', (l.freteGratis / 100).toFixed(2).replace('.', ','), { attr: 'inputmode="decimal"' })}${campo('pix', 'Desconto no Pix (%)', l.pix, { inteiro: false, tipo: 'number', attr: 'min="0" max="50" step="1"' })}${campo('parcelas', 'Parcelas sem juros', l.parcelas, { inteiro: false, tipo: 'number', attr: 'min="1" max="12" step="1"' })}<button class="btn inteiro">Salvar</button></form>`; };
