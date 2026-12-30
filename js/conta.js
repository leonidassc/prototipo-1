// Login e painel da cliente.
const avisoDemo = perfil => { const c = CONTAS_DEMO[perfil]; return `<div class="demo"><p><strong>Demonstração: não use uma senha real.</strong></p><p>Conta de teste: ${c.email}<br>Senha: ${c.senha}</p><button type="button" class="btn claro mini" data-a="preencher" data-v="${perfil}">Preencher para mim</button></div>`; };
const formEntrar = perfil => `<form class="form" data-f="entrar" data-perfil="${perfil}" novalidate>${avisoDemo(perfil)}${campo('email', 'E-mail', '', { tipo: 'email', attr: 'autocomplete="username"' })}${campo('senha', 'Senha', '', { tipo: 'password', attr: 'autocomplete="current-password"' })}<p class="erro inteiro" id="erro-form" role="alert"></p><button class="btn inteiro">Entrar</button></form>`;
const telaEntrar = (_, q) => ({ titulo: 'Entrar', html: `<div class="larg pagina estreita"><h1 class="titulo">Entrar</h1>${formEntrar('CLIENTE')}<p>Ainda não tem conta? <a href="#/criar-conta${q.volta ? '?volta=' + esc(encodeURIComponent(q.volta)) : ''}">Criar conta</a></p></div>` });
const telaCriar = () => ({ titulo: 'Criar conta', html: `<div class="larg pagina estreita"><h1 class="titulo">Criar conta</h1><form class="form" data-f="criar" novalidate><p class="demo"><strong>Demonstração: não use uma senha real.</strong></p>${campo('nome', 'Nome e sobrenome', '', { attr: 'autocomplete="name"' })}${campo('email', 'E-mail', '', { tipo: 'email', attr: 'autocomplete="email"' })}${campo('telefone', 'Telefone com DDD', '', { tipo: 'tel', attr: 'data-mascara="telefone"' })}${campo('senha', 'Crie uma senha', '', { tipo: 'password', dica: 'Pelo menos 6 letras ou números.', attr: 'autocomplete="new-password"' })}<p class="erro inteiro" id="erro-form" role="alert"></p><button class="btn inteiro">Criar conta</button></form><p>Já tem conta? <a href="#/entrar">Entrar</a></p></div>` });

const ABAS_CONTA = [['pedidos', 'Pedidos'], ['enderecos', 'Endereços'], ['favoritos', 'Favoritos'], ['dados', 'Meus dados']];
function telaConta(aba = 'pedidos', q, sub) {
  const u = usuarioAtual();
  if (!u) return telaEntrar(null, { volta: 'conta' });
  const meus = E.pedidos.filter(o => o.uid === u.id), aberto = aba === 'pedidos' && sub && meus.find(o => o.codigo === sub);
  const editando = u.enderecos.find(a => a.id === sub);
  const corpo = {
    pedidos: () => aberto ? `<a class="link" href="#/conta/pedidos">Voltar aos pedidos</a><h2 class="sub">Pedido ${aberto.codigo}</h2>${detalhePedido(aberto, true)}`
      : meus.length ? `<ul class="lista-pedidos">${meus.map(o => `<li><div><strong>${o.codigo}</strong><span>${dataHora(o.criado)}</span></div><span class="st st-${o.status}">${nomeStatus(o)}</span><p>${o.itens.map(i => `${i.qtd} x ${esc(i.nome)}`).join(', ')}</p><strong>${reais(o.total)}</strong><div class="acoes"><a class="btn mini" href="#/conta/pedidos/${o.codigo}">Ver pedido</a><button class="btn claro mini" data-a="de-novo" data-id="${o.codigo}">Comprar de novo</button></div></li>`).join('')}</ul>`
        : vazio('Nenhum pedido ainda', 'Quando você comprar, seus pedidos aparecem aqui.', '#/produtos', 'Ver produtos'),
    enderecos: () => sub === 'novo' || editando ? `<h2 class="sub">${editando ? 'Editar endereço' : 'Novo endereço'}</h2><form class="form" data-f="endereco" data-id="${editando ? editando.id : ''}" novalidate>${camposEndereco(editando || ENDERECO_VAZIO)}<button class="btn inteiro">Salvar endereço</button><a class="link inteiro" href="#/conta/enderecos">Cancelar</a></form>`
      : `<div class="fichas">${u.enderecos.map(a => `<div class="painel"><p>${textoEndereco(a)}</p><div class="acoes"><a class="link" href="#/conta/enderecos/${a.id}">Editar</a><button class="link" data-a="apagar-end" data-id="${a.id}">Remover</button></div></div>`).join('') || '<p>Você ainda não guardou nenhum endereço.</p>'}</div><a class="btn" href="#/conta/enderecos/novo">Novo endereço</a>`,
    favoritos: listaFavoritos,
    dados: () => `<form class="form" data-f="dados" novalidate>${campo('nome', 'Nome e sobrenome', u.nome)}${campo('telefone', 'Telefone com DDD', u.telefone, { tipo: 'tel', attr: 'data-mascara="telefone"' })}<p class="inteiro">E-mail da conta: <strong>${esc(u.email)}</strong></p><button class="btn inteiro">Salvar</button></form>`,
  }[aba];
  if (!corpo) return telaNada();
  return { titulo: 'Minha conta', html: `<div class="larg pagina"><div class="linha"><h1 class="titulo">Oi, ${esc(u.nome.split(' ')[0])}!</h1><button class="link" data-a="sair" data-v="CLIENTE">Sair da conta</button></div>
    <nav class="abas" aria-label="Minha conta">${ABAS_CONTA.map(([i, t]) => `<a href="#/conta/${i}" ${i === aba ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${corpo()}</div>` };
}
