// Dados de exemplo e ilustrações. Tudo aqui é inventado.
const ROSA = '#F0288C', AZUL = '#5BC4F0', PRETO = '#1A1A1A';

/* ---------- Ilustrações (c = cor principal, a = cor de apoio) ---------- */
const BRILHO = 'rgba(255,255,255,.55)';
const FORMAS = {
  batom: (c, a) => `<path d="M80 92V54c0-14 22-30 40-32v70z" fill="${c}"/><path d="M88 84V58c0-6 5-12 11-17v43z" fill="${BRILHO}"/><rect x="74" y="88" width="52" height="28" rx="4" fill="#fff"/><rect x="66" y="112" width="68" height="70" rx="8" fill="${a}"/><rect x="66" y="126" width="68" height="8" fill="${c}"/>`,
  gloss: (c, a) => `<rect x="80" y="18" width="40" height="78" rx="10" fill="${a}"/><rect x="86" y="90" width="28" height="14" fill="#fff"/><rect x="74" y="100" width="52" height="84" rx="14" fill="${c}"/><rect x="83" y="110" width="9" height="58" rx="4.5" fill="${BRILHO}"/><circle cx="110" cy="150" r="7" fill="#fff"/>`,
  base: (c, a) => `<path d="M84 40h40a8 8 0 0 1 8 8v4H92v16H84z" fill="${PRETO}"/><rect x="80" y="58" width="40" height="22" rx="4" fill="${PRETO}"/><rect x="58" y="78" width="84" height="106" rx="18" fill="${c}"/><rect x="58" y="112" width="84" height="42" fill="#fff"/><circle cx="100" cy="133" r="12" fill="${a}"/><rect x="67" y="88" width="8" height="18" rx="4" fill="${BRILHO}"/>`,
  rimel: (c, a) => `<g transform="rotate(-14 66 100)"><rect x="50" y="18" width="34" height="80" rx="10" fill="${c}"/><rect x="64" y="96" width="6" height="28" fill="${PRETO}"/><path d="M58 122h18l3 10-3 10 2 10-3 10 1 10-9 10-9-10 1-10-3-10 2-10-3-10z" fill="${PRETO}"/></g><rect x="112" y="66" width="38" height="118" rx="12" fill="${c}"/><rect x="112" y="66" width="38" height="16" rx="6" fill="${a}"/><rect x="120" y="92" width="7" height="76" rx="3.5" fill="${BRILHO}"/>`,
  paleta: (c, a) => `<path d="M36 28h128a10 10 0 0 1 10 10v58H26V38a10 10 0 0 1 10-10z" fill="${c}"/><rect x="38" y="40" width="124" height="46" rx="5" fill="#CFEDFB"/><path d="M54 86l34-46h20L74 86z" fill="#fff"/><rect x="22" y="98" width="156" height="78" rx="12" fill="${c}"/>${['#F7B7C8', a, '#C75B4A', '#7A3B2E', '#F6D9A8', '#E5337E', '#9A5B8F', '#4A2B2B'].map((k, i) => `<rect x="${33 + (i % 4) * 34.5}" y="${107 + (i >> 2) * 31}" width="30" height="27" rx="6" fill="${k}"/>`).join('')}`,
  blush: (c, a) => `<circle cx="78" cy="76" r="54" fill="${a}"/><circle cx="78" cy="76" r="42" fill="#CFEDFB"/><path d="M50 92l40-52 16 10-38 52z" fill="#fff"/><circle cx="122" cy="126" r="56" fill="${a}"/><circle cx="122" cy="126" r="44" fill="${c}"/><path d="M100 126c0-16 22-16 22 0 0-16 22-16 22 0 0 14-22 26-22 26s-22-12-22-26z" fill="${BRILHO}"/>`,
  delineador: (c, a) => `<path d="M32 158c30-34 74-44 120-28-34-4-66 4-92 26z" fill="${a}"/><g transform="rotate(38 110 84)"><rect x="96" y="2" width="28" height="98" rx="10" fill="${c}"/><rect x="96" y="92" width="28" height="10" fill="#fff"/><path d="M98 102h24l-8 26-4 16-4-16z" fill="${a}"/><rect x="102" y="14" width="6" height="66" rx="3" fill="${BRILHO}"/></g>`,
  splash: (c, a) => `<rect x="78" y="14" width="44" height="42" rx="8" fill="${a}"/><rect x="86" y="54" width="28" height="12" fill="#fff"/><path d="M84 64h32c18 6 24 18 24 34v72a14 14 0 0 1-14 14H74a14 14 0 0 1-14-14V98c0-16 6-28 24-34z" fill="${c}"/><rect x="60" y="106" width="80" height="50" fill="#fff"/><path d="M100 114c12 14 18 20 18 28a18 18 0 0 1-36 0c0-8 6-14 18-28z" transform="translate(20 27) scale(.8)" fill="${a}"/><rect x="69" y="84" width="8" height="18" rx="4" fill="${BRILHO}"/>`,
  perfume: (c, a) => `<circle cx="100" cy="34" r="22" fill="${a}"/><rect x="86" y="52" width="28" height="18" fill="#fff"/><path d="M64 68h72l34 40-24 70a8 8 0 0 1-8 6H62a8 8 0 0 1-8-6l-24-70z" fill="${c}"/><path d="M64 68l36 40H30z" fill="${BRILHO}"/><path d="M100 108l36-40 34 40z" fill="rgba(255,255,255,.25)"/><rect x="74" y="124" width="52" height="34" rx="17" fill="#fff"/><path d="M88 141c0-9 12-9 12 0 0-9 12-9 12 0 0 7-12 13-12 13s-12-6-12-13z" fill="${a}"/>`,
  shampoo: (c, a) => `<path d="M94 38V20h34a8 8 0 0 1 8 8v4h-28v6z" fill="${PRETO}"/><rect x="82" y="36" width="36" height="20" rx="5" fill="${PRETO}"/><rect x="58" y="54" width="84" height="130" rx="14" fill="${c}"/><path d="M58 92h84v58H58z" fill="#fff"/><path d="M72 136c0-30 14-30 14-14s14 16 14 0 14-16 14 0 14 14 14-10" fill="none" stroke="${a}" stroke-width="9" stroke-linecap="round"/>`,
  pote: (c, a) => `<rect x="30" y="50" width="140" height="42" rx="12" fill="${a}"/><path d="M38 92h124v60a26 26 0 0 1-26 26H64a26 26 0 0 1-26-26z" fill="${c}"/><rect x="38" y="108" width="124" height="40" fill="#fff"/><circle cx="78" cy="128" r="10" fill="${a}"/><circle cx="100" cy="128" r="10" fill="${PRETO}"/><circle cx="122" cy="128" r="10" fill="${a}"/><rect x="44" y="60" width="44" height="8" rx="4" fill="${BRILHO}"/>`,
  oleo: (c, a) => `<path d="M86 40c0-30 28-30 28 0v16H86z" fill="#FF7DB8"/><rect x="78" y="52" width="44" height="26" rx="5" fill="${a}"/><path d="M80 78h40c16 6 26 16 26 34v56a16 16 0 0 1-16 16H70a16 16 0 0 1-16-16v-56c0-18 10-28 26-34z" fill="${c}"/><path d="M100 100c18 22 24 30 24 42a24 24 0 0 1-48 0c0-12 6-20 24-42z" fill="#fff"/><path d="M100 124c8 10 11 14 11 20a11 11 0 0 1-22 0c0-6 3-10 11-20z" fill="${c}"/>`,
  escova: (c, a) => `<g transform="rotate(32 100 100)"><rect x="86" y="108" width="28" height="86" rx="14" fill="${c}"/><rect x="58" y="6" width="84" height="112" rx="42" fill="${c}"/><rect x="69" y="18" width="62" height="88" rx="31" fill="${a}"/>${[34, 52, 70, 88].map(y => [84, 100, 116].map(x => `<circle cx="${x}" cy="${y}" r="4.5" fill="#fff"/>`).join('')).join('')}</g>`,
  bisnaga: (c, a) => `<path d="M50 18h100l-14 128H64z" fill="${c}"/><rect x="46" y="14" width="108" height="14" rx="4" fill="#fff"/><rect x="66" y="146" width="68" height="38" rx="8" fill="${a}"/><circle cx="100" cy="84" r="27" fill="#fff"/><path d="M100 66c14 4 18 14 16 24-2 8-9 12-16 12s-14-4-16-12c-2-10 2-20 16-24z" fill="${c}"/><path d="M100 66c4-8 12-10 18-8-2 8-10 12-18 8z" fill="${PRETO}"/>`,
  sabonete: (c, a) => `<rect x="34" y="120" width="132" height="56" rx="22" fill="${a}"/><rect x="44" y="72" width="122" height="56" rx="22" fill="#fff"/><rect x="30" y="26" width="132" height="54" rx="22" fill="${c}"/><rect x="58" y="40" width="76" height="26" rx="13" fill="none" stroke="#fff" stroke-width="5"/><path d="M92 26h14v150H92z" fill="${PRETO}"/><path d="M99 24c-24-22-40 4 0 4 40 0 24-26 0-4z" fill="${PRETO}"/>`,
  bolsa: (c, a) => `<path d="M48 92C48 0 152 0 152 92" fill="none" stroke="${a}" stroke-width="9"/><rect x="26" y="82" width="148" height="98" rx="20" fill="${c}"/><path d="M26 100a18 18 0 0 1 18-18h112a18 18 0 0 1 18 18c0 28-34 42-74 42s-74-14-74-42z" fill="rgba(0,0,0,.16)"/><circle cx="100" cy="140" r="14" fill="#fff"/><circle cx="100" cy="140" r="6" fill="${a}"/>`,
  necessaire: (c, a) => `<path d="M46 70h108c18 0 26 22 26 58 0 34-10 50-28 50H48c-18 0-28-16-28-50 0-36 8-58 26-58z" fill="${c}"/><path d="M40 74c10-26 110-26 120 0" fill="none" stroke="${PRETO}" stroke-width="9" stroke-linecap="round"/><path d="M154 78l14 26" stroke="${a}" stroke-width="9" stroke-linecap="round"/>${[[58, 112], [100, 108], [142, 126], [78, 146], [120, 152], [44, 148]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff"/>`).join('')}`,
  presilha: (c, a) => `<circle cx="100" cy="84" r="17" fill="${a}"/><path d="M94 74C84 38 42 34 26 62c-10 18-6 40 0 60 4 8 12 6 12-2 0-12 4-18 10-18-2 14 0 26 4 38 4 8 12 6 12-2 0-14 4-24 10-26 0 14 2 24 6 32 4 6 12 4 12-4z" fill="${c}"/><path d="M106 74c10-36 52-40 68-12 10 18 6 40 0 60-4 8-12 6-12-2 0-12-4-18-10-18 2 14 0 26-4 38-4 8-12 6-12-2 0-14-4-24-10-26 0 14-2 24-6 32-4 6-12 4-12-4z" fill="${c}"/>`,
  espelho: (c, a) => `<circle cx="76" cy="70" r="52" fill="${c}"/><circle cx="76" cy="70" r="40" fill="#DDF3FC"/><path d="M48 84l40-48 14 10-40 48z" fill="#fff"/><circle cx="122" cy="130" r="54" fill="${c}"/><circle cx="122" cy="130" r="40" fill="${a}"/><path d="M98 130c0-19 24-19 24 0 0-19 24-19 24 0 0 14-24 28-24 28s-24-14-24-28z" fill="#fff"/>`,
};
const NOMES_FORMAS = { batom: 'Batom', gloss: 'Gloss', base: 'Base', rimel: 'Máscara de cílios', paleta: 'Paleta', blush: 'Blush', delineador: 'Delineador', splash: 'Body splash', perfume: 'Perfume', shampoo: 'Shampoo', pote: 'Pote de creme', oleo: 'Óleo', escova: 'Escova', bisnaga: 'Bisnaga', sabonete: 'Sabonete', bolsa: 'Bolsa', necessaire: 'Necessaire', presilha: 'Presilha', espelho: 'Espelho' };

/** Desenho ou foto do produto. vista: 'frente', 'dupla' ou 'perto'. */
function figura(p, { tom, vista = 'frente', alt = '' } = {}) {
  if (p.foto) return `<img class="foto" src="${esc(p.foto)}" alt="${esc(alt)}">`;
  const c = tom || p.cor;
  const a = p.apoio.toUpperCase() === c.toUpperCase() ? (c.toUpperCase() === PRETO ? ROSA : PRETO) : p.apoio;
  const d = (FORMAS[p.forma] || FORMAS.bolsa)(esc(c), esc(a));
  const g = vista === 'dupla' ? `<g transform="translate(-14 36) rotate(-10 70 90) scale(.74)">${d}</g><g transform="translate(64 14) rotate(12 70 90) scale(.74)">${d}</g>`
    : vista === 'perto' ? `<g transform="translate(-85 -105) scale(1.85)">${d}</g>` : d;
  return `<svg viewBox="0 0 200 200" ${alt ? `role="img" aria-label="${esc(alt)}"` : 'aria-hidden="true"'}>${g}</svg>`;
}

/* ---------- Categorias e produtos ---------- */
const CATEGORIAS_EXEMPLO = [
  { id: 'maquiagem', nome: 'Maquiagem', frase: 'Boca, olhos e pele', forma: 'batom', ativa: true },
  { id: 'perfumes', nome: 'Perfumes e Body Splash', frase: 'Para chegar cheirosa', forma: 'perfume', ativa: true },
  { id: 'cabelos', nome: 'Cabelos', frase: 'Lavar, tratar e pentear', forma: 'escova', ativa: true },
  { id: 'corpo', nome: 'Corpo e Banho', frase: 'Pele macia todo dia', forma: 'bisnaga', ativa: true },
  { id: 'bolsas', nome: 'Bolsas e Acessórios', frase: 'O toque final', forma: 'bolsa', ativa: true },
];

// [nome, categoria, forma, cor, apoio, descrição, detalhes, rótulo, variações [nome, centavos, estoque, tom], marcas]
// marcas: D = destaque, N = novidade
const PRODUTOS_EXEMPLO = [
  ['Batom Cremoso Beijo Doce', 'maquiagem', 'batom', '#E5337E', PRETO, 'Batom de textura macia e cor cheia, que desliza fácil e deixa os lábios confortáveis.', ['Acabamento cremoso', 'Conteúdo: 3,5 g', 'Aplique direto ou com pincel'], 'Tom', [['Rosa Chiclete', 2990, 14, '#E5337E'], ['Vermelho Cereja', 2990, 9, '#B8102F'], ['Nude Caramelo', 2990, 2, '#B5715A'], ['Vinho da Noite', 2990, 0, '#6B1532']], 'D'],
  ['Gloss Labial Brilha Muito', 'maquiagem', 'gloss', '#FF7DB8', PRETO, 'Gloss com brilho de vidro e leve toque de cor. Fica bem sozinho ou por cima do batom.', ['Aplicador macio', 'Conteúdo: 5 ml', 'Aroma de frutas vermelhas'], 'Tom', [['Rosa Bala', 2490, 11, '#FF7DB8'], ['Pêssego', 2490, 6, '#FF9E7A'], ['Cristal', 2490, 8, '#CFE9F5']], 'N'],
  ['Base Líquida Pele de Festa', 'maquiagem', 'base', '#D9A47A', ROSA, 'Base de cobertura média e acabamento natural, fácil de espalhar com esponja, pincel ou dedos.', ['Cobertura média', 'Conteúdo: 30 ml', 'Vidro com válvula pump'], 'Tom', [['Claro 01', 5490, 5, '#F1CFB0'], ['Médio 02', 5490, 7, '#D9A47A'], ['Médio 03', 5490, 3, '#BD8253'], ['Escuro 04', 5490, 6, '#8A5633'], ['Escuro 05', 5490, 4, '#5B3520']], 'D'],
  ['Máscara de Cílios Olhar Esticado', 'maquiagem', 'rimel', ROSA, PRETO, 'Escova fina que separa e alonga os cílios desde a raiz, sem formar grumos.', ['Efeito alongador', 'Conteúdo: 9 ml', 'Sai com água morna e sabonete facial'], 'Cor', [['Preto', 3690, 12, PRETO], ['Marrom', 3690, 3, '#5A3A2A']], ''],
  ['Paleta de Sombras Fim de Tarde', 'maquiagem', 'paleta', PRETO, '#FF8A5B', 'Oito cores que vão do rosado ao terroso, com tons opacos e cintilantes.', ['8 cores: 5 opacas e 3 cintilantes', 'Espelho na tampa', 'Conteúdo: 9,6 g'], 'Versão', [['8 cores', 6990, 7]], 'DN'],
  ['Blush Compacto Corei!', 'maquiagem', 'blush', '#F58BA8', ROSA, 'Blush em pó fino para dar cor de saúde ao rosto. Dá para construir em camadas.', ['Acabamento natural', 'Conteúdo: 5 g', 'Caixinha com espelho'], 'Tom', [['Rosinha', 3290, 8, '#F58BA8'], ['Pêssego Maduro', 3290, 1, '#F4936B'], ['Ameixa', 3290, 5, '#A34466']], ''],
  ['Delineador Traço Certo', 'maquiagem', 'delineador', AZUL, PRETO, 'Caneta de ponta firme para traços finos ou grossos, com secagem rápida.', ['Ponta de feltro', 'Conteúdo: 1 ml', 'Guarde com a ponta para baixo'], 'Cor', [['Preto', 2790, 15, PRETO], ['Azul Elétrico', 2790, 4, '#1C5BE0']], ''],
  ['Body Splash Nuvem de Algodão', 'perfumes', 'splash', '#8FD6F5', ROSA, 'Perfume leve para o corpo todo, com cheirinho de roupa limpa e flor branca.', ['Notas: algodão, flor branca e almíscar', 'Ideal para depois do banho'], 'Volume', [['100 ml', 3490, 10], ['200 ml', 5490, 6]], 'D'],
  ['Body Splash Maracujá na Praia', 'perfumes', 'splash', '#FFC24B', '#FF6F61', 'Fragrância fresca e frutada, com jeito de férias.', ['Notas: maracujá, limão e coco', 'Ideal para dias quentes'], 'Volume', [['100 ml', 3490, 9], ['200 ml', 5490, 2]], 'N'],
  ['Perfume Noite Rosa', 'perfumes', 'perfume', ROSA, PRETO, 'Perfume marcante, doce na medida, para quem gosta de ser notada quando chega.', ['Notas: rosa, baunilha e framboesa', 'Aplique no pescoço e nos pulsos'], 'Volume', [['30 ml', 7990, 5], ['50 ml', 11990, 4], ['100 ml', 17990, 2]], 'D'],
  ['Perfume Domingo de Sol', 'perfumes', 'perfume', '#FFD45C', AZUL, 'Floral cítrico e alegre, bom para usar de dia e no trabalho.', ['Notas: laranjeira, tangerina e jasmim', 'Aplique no pescoço e nos pulsos'], 'Volume', [['30 ml', 7490, 6], ['50 ml', 10990, 3]], ''],
  ['Body Splash Uva Gelada', 'perfumes', 'splash', '#A06BD6', PRETO, 'Frutado e refrescante, com lembrança de suco de uva bem gelado.', ['Notas: uva, menta e violeta', 'Ideal para depois do banho'], 'Volume', [['100 ml', 3490, 0], ['200 ml', 5490, 0]], ''],
  ['Shampoo Cachos Soltos', 'cabelos', 'shampoo', AZUL, ROSA, 'Limpeza suave para cabelos ondulados, cacheados e crespos, sem pesar os fios.', ['Com óleo de coco', 'Uso diário'], 'Volume', [['300 ml', 2890, 13], ['500 ml', 4290, 5]], ''],
  ['Máscara Capilar Banho de Brilho', 'cabelos', 'pote', ROSA, PRETO, 'Creme de tratamento para fios secos, com enxágue fácil e toque macio.', ['Deixe agir por 5 minutos', 'Use uma vez por semana'], 'Tamanho', [['250 g', 3490, 8], ['500 g', 5690, 3]], 'D'],
  ['Óleo Finalizador Ponta Feliz', 'cabelos', 'oleo', '#F2A93B', PRETO, 'Poucas gotas para alinhar as pontas e controlar o frizz depois de secar.', ['Vidro com conta-gotas', 'Use 2 a 3 gotas nas pontas'], 'Volume', [['60 ml', 3990, 6]], 'N'],
  ['Escova Desembaraça Fácil', 'cabelos', 'escova', '#FF7DB8', PRETO, 'Cerdas flexíveis que desembaraçam o cabelo seco ou molhado com menos puxões.', ['Cerdas flexíveis', 'Lave com água e sabão neutro'], 'Cor', [['Rosa', 2590, 10, '#FF7DB8'], ['Azul', 2590, 4, AZUL], ['Preta', 2590, 0, PRETO]], ''],
  ['Hidratante Corporal Pele de Pêssego', 'corpo', 'bisnaga', '#FFB08A', ROSA, 'Loção leve que some rápido na pele e deixa um perfume suave de pêssego.', ['Absorção rápida', 'Use depois do banho'], 'Volume', [['200 ml', 2990, 12], ['400 ml', 4690, 7]], 'D'],
  ['Esfoliante Corporal Açúcar e Coco', 'corpo', 'pote', '#F3E3C8', ROSA, 'Grãos de açúcar que removem a aspereza de cotovelos, joelhos e pernas.', ['Use até duas vezes por semana', 'Não aplique no rosto'], 'Tamanho', [['240 g', 3890, 9]], 'N'],
  ['Kit Sabonete em Barra Flor do Campo', 'corpo', 'sabonete', '#FF9CC8', AZUL, 'Três sabonetes perfumados de espuma cremosa. Também fica bonito de presente.', ['Kit com 3 unidades de 90 g', 'Embalados um a um'], 'Aroma', [['Lavanda', 2190, 10, '#B79BE0'], ['Rosas', 2190, 3, '#FF9CC8']], ''],
  ['Creme para Mãos Toque de Seda', 'corpo', 'bisnaga', '#BFE7F9', PRETO, 'Creme de bolsa para mãos ressecadas, sem sensação grudenta.', ['Cabe na bolsa', 'Reaplique quando precisar'], 'Tamanho', [['60 g', 1690, 0]], ''],
  ['Bolsa Tiracolo Passeio', 'bolsas', 'bolsa', ROSA, PRETO, 'Bolsa pequena com alça regulável, para levar só o que importa.', ['Material sintético', '22 x 15 x 7 cm', 'Bolso interno'], 'Cor', [['Rosa Choque', 12990, 4, ROSA], ['Preta', 12990, 5, PRETO], ['Azul-céu', 12990, 1, AZUL]], 'DN'],
  ['Necessaire Cabe Tudo', 'bolsas', 'necessaire', AZUL, ROSA, 'Necessaire com forro lavável para organizar a maquiagem em casa ou na viagem.', ['Forro lavável', 'P 16 cm, M 20 cm, G 25 cm'], 'Tamanho', [['P', 3490, 8], ['M', 4490, 6], ['G', 5490, 2]], ''],
  ['Presilha Rabo de Cavalo', 'bolsas', 'presilha', ROSA, PRETO, 'Presilha firme que segura o rabo de cavalo alto o dia inteiro, igual ao da nossa logo.', ['Acetato resistente', '9 cm'], 'Cor', [['Rosa', 1490, 20, ROSA], ['Preta', 1490, 16, PRETO], ['Azul', 1490, 7, AZUL]], ''],
  ['Espelho de Bolsa Retoque', 'bolsas', 'espelho', ROSA, AZUL, 'Espelho duplo e fininho para retocar o batom em qualquer lugar.', ['Uma face normal e uma com aumento', '7 cm de diâmetro'], 'Cor', [['Rosa', 1990, 9, ROSA], ['Azul', 1990, 3, AZUL]], 'N'],
];

// Desconto de exemplo, em %. O preço cheio aparece riscado.
const OFERTAS_EXEMPLO = { p03: 10, p04: 20, p06: 15, p08: 10, p13: 20, p17: 25, p22: 15, p23: 10 };

const LOJA_EXEMPLO = {
  freteGratis: 14900, pix: 5, parcelas: 3, // condições de exemplo, a dona define no painel
  rua: 'Rua São João, 118', cidade: 'Monte Azul Paulista', uf: 'SP', telefone: '(17) 99187-9730', instagram: '@cheguei.loja',
  horario: 'Horário a confirmar com a loja',
  sobre: 'Tem maquiagem, perfume, produto para cabelo, corpo e banho, bolsa e acessório, tudo na prateleira para você ver de perto.',
};

const CONTAS_DEMO = {
  CLIENTE: { nome: 'Ana Exemplo', email: 'cliente@exemplo.com', senha: 'cliente123' },
  ADMIN: { nome: 'Dona da Loja', email: 'dona@exemplo.com', senha: 'dona123' },
};

async function criarEstadoInicial() {
  const agora = Date.now(), H = 3600000;
  const produtos = PRODUTOS_EXEMPLO.map(([nome, cat, forma, cor, apoio, desc, detalhes, rotulo, vars, marcas], i) => ({
    id: 'p' + String(i + 1).padStart(2, '0'), nome, cat, forma, cor, apoio, foto: '', desc, detalhes, rotulo,
    vars: vars.map(([n, preco, fisico, tom], j) => ({ id: 'v' + (j + 1), nome: n, preco, fisico, reservado: 0, tom: tom || '' })),
    off: OFERTAS_EXEMPLO['p' + String(i + 1).padStart(2, '0')] || 0, destaque: marcas.includes('D'), novo: marcas.includes('N'), ativo: true,
  }));
  const end = (cep, rua, numero, bairro, cidade, uf) => ({ cep, rua, numero, complemento: '', bairro, cidade, uf });
  const casaAna = end('14730-000', 'Rua das Acácias', '45', 'Centro', 'Monte Azul Paulista', 'SP');
  const usuarios = [];
  for (const [perfil, c] of Object.entries(CONTAS_DEMO)) {
    const sal = novoId('s');
    usuarios.push({ id: perfil === 'ADMIN' ? 'dona' : 'ana', perfil, nome: c.nome, email: c.email, telefone: perfil === 'ADMIN' ? '' : '(17) 99999-0001', sal, senha: await embaralhar(c.senha, sal), enderecos: perfil === 'ADMIN' ? [] : [{ id: 'e1', ...casaAna }], criado: new Date(agora - 900 * H).toISOString() });
  }
  const gente = (nome, n) => ({ nome: nome + ' Exemplo', email: nome.toLowerCase() + '@exemplo.com', telefone: '(17) 99999-000' + n });
  const FLUXO = ['aguardando', 'pago', 'separando', 'pronto', 'enviado', 'entregue'];
  const pedido = (num, horas, status, uid, contato, endereco, envioId, itens, rastreio = '') => {
    const inicio = agora - horas * H, passo = FLUXO.indexOf(status);
    const opcao = opcoesEntrega(endereco && endereco.cep).find(o => o.id === envioId);
    const lista = itens.map(([pid, vid, qtd]) => { const p = produtos.find(x => x.id === pid); return itemDoPedido(p, p.vars.find(v => v.id === vid), qtd); });
    const sub = lista.reduce((s, i) => s + i.preco * i.qtd, 0);
    const hist = FLUXO.slice(0, passo + 1).filter(s => !(envioId === 'retirada' && s === 'enviado')).map((s, i) => ({ status: s, em: new Date(inicio + i * horas * H / (passo + 1)).toISOString() }));
    if (!passo) lista.forEach(i => { produtos.find(p => p.id === i.pid).vars.find(v => v.id === i.vid).reservado += i.qtd; });
    return { codigo: 'CHG-' + num, uid, criado: new Date(inicio).toISOString(), status, contato, endereco, itens: lista, sub, desconto: 0, pix: 0, total: sub + opcao.preco,
      pag: { status: passo ? 'aprovado' : 'pendente', metodo: 'pix', tentativas: 1, em: passo ? hist[1].em : '' },
      envio: { status: ['nenhum', 'nenhum', 'preparando', 'pronto', 'enviado', 'entregue'][passo], opcao, rastreio }, hist };
  };
  const ana = { nome: 'Ana Exemplo', email: 'cliente@exemplo.com', telefone: '(17) 99999-0001' };
  const pedidos = [
    pedido(1006, 2, 'aguardando', 'ana', ana, casaAna, 'economica', [['p01', 'v1', 2], ['p24', 'v1', 1]]),
    pedido(1005, 3, 'pago', '', gente('Camila', 2), end('14700-000', 'Avenida dos Ipês', '310', 'Jardim Exemplo', 'Bebedouro', 'SP'), 'expressa', [['p10', 'v1', 1], ['p08', 'v1', 1]]),
    pedido(1004, 5, 'pago', '', gente('Débora', 3), null, 'retirada', [['p22', 'v2', 1]]),
    pedido(1003, 28, 'separando', '', gente('Elisa', 4), end('15000-000', 'Rua dos Girassóis', '88', 'Vila Exemplo', 'São José do Rio Preto', 'SP'), 'economica', [['p17', 'v1', 1], ['p23', 'v1', 2]]),
    pedido(1002, 74, 'enviado', 'ana', ana, casaAna, 'economica', [['p05', 'v1', 1]], 'EXEMPLO1002BR'),
    pedido(1001, 200, 'entregue', '', gente('Gabriela', 6), end('30000-000', 'Rua das Hortênsias', '230', 'Centro', 'Belo Horizonte', 'MG'), 'expressa', [['p21', 'v2', 1], ['p02', 'v1', 1]], 'EXEMPLO1001BR'),
  ];
  return {
    versao: 2, categorias: structuredClone(CATEGORIAS_EXEMPLO), produtos, pedidos, usuarios, loja: { ...LOJA_EXEMPLO },
    movimentos: [], sacola: [], favoritos: { visitante: [], ana: ['p10', 'p21'] }, proximo: 1007,
    // Vendas inventadas dos últimos 6 dias, só para o gráfico não começar vazio.
    vendasExemplo: Object.fromEntries([21480, 38970, 17960, 45350, 60920, 33440].map((v, i) => [diaDe(agora - (6 - i) * 24 * H), v])),
  };
}
