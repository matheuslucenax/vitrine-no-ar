const API_URL = 'https://vitrine-no-ar-six.vercel.app/api/produtos';
const CUPOM_VALIDO = 'PRIMEIRA10';
const CHAVE_CARRINHO = 'vitrine_no_ar_carrinho_v1';
const CHAVE_CUPOM = 'vitrine_no_ar_cupom_v1';

const lista = document.querySelector('#lista');
const aviso = document.querySelector('#aviso');
const contagemProdutos = document.querySelector('#contagem-produtos');
const inputBusca = document.querySelector('#busca');
const selectOrdenacao = document.querySelector('#ordenacao');

const btnAbrirCarrinho = document.querySelector('#btn-abrir-carrinho');
const btnFecharCarrinho = document.querySelector('#btn-fechar-carrinho');
const overlayCarrinho = document.querySelector('#overlay-carrinho');
const gavetaCarrinho = document.querySelector('#gaveta-carrinho');
const contadorCarrinho = document.querySelector('#contador-carrinho');
const subtituloCarrinho = document.querySelector('#subtitulo-carrinho');
const itensCarrinhoEl = document.querySelector('#itens-carrinho');

const formCupom = document.querySelector('#form-cupom');
const inputCupom = document.querySelector('#input-cupom');
const statusCupom = document.querySelector('#status-cupom');
const linhaDesconto = document.querySelector('#linha-desconto');
const resumoSubtotal = document.querySelector('#resumo-subtotal');
const resumoDesconto = document.querySelector('#resumo-desconto');
const resumoTotal = document.querySelector('#resumo-total');
const btnFinalizar = document.querySelector('#btn-finalizar');
const btnCopiarCupom = document.querySelector('#btn-copiar-cupom');
const toastEl = document.querySelector('#toast');

const formatadorPreco = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
});

let todosProdutos = [];
let carrinho = carregarStorage(CHAVE_CARRINHO, []);
let cupomAtivo = carregarStorage(CHAVE_CUPOM, false);
let timeoutToast = null;

function carregarStorage(chave, padrao) {
  try {
    const salvo = localStorage.getItem(chave);
    return salvo ? JSON.parse(salvo) : padrao;
  } catch {
    return padrao;
  }
}

function salvarStorage(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Ignora falha de armazenamento em modo privado restrito
  }
}

function mostrarToast(mensagem) {
  toastEl.textContent = mensagem;
  toastEl.classList.add('visivel');
  clearTimeout(timeoutToast);
  timeoutToast = setTimeout(function () {
    toastEl.classList.remove('visivel');
  }, 2600);
}

function obterChaveProduto(produto, indice) {
  return produto.id !== undefined ? produto.id : produto.title + '-' + indice;
}

function renderizarProdutos() {
  const termo = inputBusca.value.trim().toLowerCase();
  const criterio = selectOrdenacao.value;

  const filtrados = todosProdutos.filter(function (produto) {
    return produto.title.toLowerCase().includes(termo);
  });

  if (criterio === 'menor-preco') {
    filtrados.sort(function (a, b) { return a.price - b.price; });
  } else if (criterio === 'maior-preco') {
    filtrados.sort(function (a, b) { return b.price - a.price; });
  } else if (criterio === 'nome-az') {
    filtrados.sort(function (a, b) { return a.title.localeCompare(b.title, 'pt-BR'); });
  }

  lista.textContent = '';

  const totalTexto = filtrados.length === 1
    ? '1 produto encontrado'
    : filtrados.length + ' produtos encontrados';
  contagemProdutos.textContent = totalTexto;

  if (filtrados.length === 0) {
    aviso.className = '';
    aviso.textContent = termo
      ? 'Nenhum produto encontrado para "' + inputBusca.value.trim() + '".'
      : 'Nenhum produto disponível no momento.';
    return;
  }

  aviso.className = '';
  aviso.textContent = '';

  const fragmento = document.createDocumentFragment();

  filtrados.forEach(function (produto, indice) {
    const cartao = document.createElement('article');
    cartao.className = 'cartao';
    cartao.style.setProperty('--delay', (indice * 55) + 'ms');

    const boxImagem = document.createElement('div');
    boxImagem.className = 'cartao-imagem-box';

    const seloFrete = document.createElement('span');
    seloFrete.className = 'selo-frete-card';
    seloFrete.textContent = 'Frete grátis';

    const imagem = document.createElement('img');
    imagem.src = produto.image;
    imagem.alt = produto.title;

    boxImagem.append(seloFrete, imagem);

    const titulo = document.createElement('h3');
    titulo.textContent = produto.title;

    const precos = document.createElement('div');
    precos.className = 'cartao-precos';

    const precoPrincipal = document.createElement('span');
    precoPrincipal.className = 'preco-principal';
    precoPrincipal.textContent = formatadorPreco.format(produto.price);

    const precoPrimeiraCompra = document.createElement('span');
    precoPrimeiraCompra.className = 'preco-desconto';
    precoPrimeiraCompra.textContent = formatadorPreco.format(produto.price * 0.9) + ' na 1ª compra (10% OFF)';

    const precoParcela = document.createElement('span');
    precoParcela.className = 'preco-parcela';
    precoParcela.textContent = 'ou 6x de ' + formatadorPreco.format(produto.price / 6) + ' sem juros';

    precos.append(precoPrincipal, precoPrimeiraCompra, precoParcela);

    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'btn-adicionar';
    botao.textContent = 'Adicionar ao carrinho';
    botao.addEventListener('click', function () {
      adicionarAoCarrinho(produto, indice, botao);
    });

    cartao.append(boxImagem, titulo, precos, botao);
    fragmento.appendChild(cartao);
  });

  lista.appendChild(fragmento);
}

function adicionarAoCarrinho(produto, indice, botao) {
  const id = obterChaveProduto(produto, indice);
  const existente = carrinho.find(function (item) {
    return item.id === id;
  });

  if (existente) {
    existente.quantidade += 1;
  } else {
    carrinho.push({
      id: id,
      title: produto.title,
      price: Number(produto.price),
      image: produto.image,
      quantidade: 1
    });
  }

  salvarStorage(CHAVE_CARRINHO, carrinho);
  atualizarCarrinho();
  mostrarToast('Adicionado ao carrinho: ' + produto.title);

  contadorCarrinho.classList.remove('pulso');
  void contadorCarrinho.offsetWidth;
  contadorCarrinho.classList.add('pulso');

  if (botao) {
    botao.textContent = 'Adicionado!';
    botao.classList.add('adicionado');
    setTimeout(function () {
      botao.textContent = 'Adicionar ao carrinho';
      botao.classList.remove('adicionado');
    }, 1100);
  }
}

function alterarQuantidade(id, delta) {
  const item = carrinho.find(function (el) {
    return el.id === id;
  });
  if (!item) return;

  item.quantidade += delta;
  if (item.quantidade <= 0) {
    carrinho = carrinho.filter(function (el) {
      return el.id !== id;
    });
  }

  salvarStorage(CHAVE_CARRINHO, carrinho);
  atualizarCarrinho();
}

function removerDoCarrinho(id) {
  carrinho = carrinho.filter(function (el) {
    return el.id !== id;
  });
  salvarStorage(CHAVE_CARRINHO, carrinho);
  atualizarCarrinho();
}

function atualizarCarrinho() {
  const totalItens = carrinho.reduce(function (soma, item) {
    return soma + item.quantidade;
  }, 0);

  contadorCarrinho.textContent = String(totalItens);
  subtituloCarrinho.textContent = totalItens === 1 ? '1 item' : totalItens + ' itens';

  itensCarrinhoEl.textContent = '';

  if (carrinho.length === 0) {
    const vazio = document.createElement('p');
    vazio.className = 'carrinho-vazio';
    vazio.textContent = 'Seu carrinho está vazio. Adicione produtos para aproveitar o frete grátis e 10% OFF na primeira compra!';
    itensCarrinhoEl.appendChild(vazio);
    btnFinalizar.disabled = true;
  } else {
    const fragmento = document.createDocumentFragment();

    carrinho.forEach(function (item) {
      const linha = document.createElement('div');
      linha.className = 'item-carrinho';

      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.title;

      const info = document.createElement('div');
      info.className = 'item-info';

      const titulo = document.createElement('span');
      titulo.className = 'item-titulo';
      titulo.textContent = item.title;

      const preco = document.createElement('span');
      preco.className = 'item-preco';
      preco.textContent = formatadorPreco.format(item.price * item.quantidade);

      const acoes = document.createElement('div');
      acoes.className = 'item-acoes';

      const controleQtd = document.createElement('div');
      controleQtd.className = 'qtd-controle';

      const btnMenos = document.createElement('button');
      btnMenos.type = 'button';
      btnMenos.textContent = '−';
      btnMenos.setAttribute('aria-label', 'Diminuir quantidade');
      btnMenos.addEventListener('click', function () {
        alterarQuantidade(item.id, -1);
      });

      const qtdTexto = document.createElement('span');
      qtdTexto.textContent = String(item.quantidade);

      const btnMais = document.createElement('button');
      btnMais.type = 'button';
      btnMais.textContent = '+';
      btnMais.setAttribute('aria-label', 'Aumentar quantidade');
      btnMais.addEventListener('click', function () {
        alterarQuantidade(item.id, 1);
      });

      controleQtd.append(btnMenos, qtdTexto, btnMais);

      const btnRemover = document.createElement('button');
      btnRemover.type = 'button';
      btnRemover.className = 'btn-remover';
      btnRemover.textContent = 'Remover';
      btnRemover.addEventListener('click', function () {
        removerDoCarrinho(item.id);
      });

      acoes.append(controleQtd, btnRemover);
      info.append(titulo, preco, acoes);
      linha.append(img, info);
      fragmento.appendChild(linha);
    });

    itensCarrinhoEl.appendChild(fragmento);
    btnFinalizar.disabled = false;
  }

  const subtotal = carrinho.reduce(function (soma, item) {
    return soma + item.price * item.quantidade;
  }, 0);

  const desconto = cupomAtivo ? subtotal * 0.1 : 0;
  const total = Math.max(0, subtotal - desconto);

  resumoSubtotal.textContent = formatadorPreco.format(subtotal);
  resumoDesconto.textContent = '-' + formatadorPreco.format(desconto);
  resumoTotal.textContent = formatadorPreco.format(total);
  linhaDesconto.hidden = !cupomAtivo || subtotal === 0;

  if (cupomAtivo) {
    inputCupom.value = CUPOM_VALIDO;
    statusCupom.className = 'status-cupom sucesso';
    statusCupom.textContent = 'Cupom PRIMEIRA10 aplicado: 10% de desconto!';
  }
}

function abrirCarrinho() {
  overlayCarrinho.hidden = false;
  gavetaCarrinho.classList.add('aberta');
  gavetaCarrinho.setAttribute('aria-hidden', 'false');
  document.body.classList.add('travar-scroll');
}

function fecharCarrinho() {
  overlayCarrinho.hidden = true;
  gavetaCarrinho.classList.remove('aberta');
  gavetaCarrinho.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('travar-scroll');
}

function buscarProdutos() {
  fetch(API_URL)
    .then(function (resposta) {
      if (!resposta.ok) {
        throw new Error('Erro HTTP: ' + resposta.status);
      }
      return resposta.json();
    })
    .then(function (produtos) {
      todosProdutos = Array.isArray(produtos) ? produtos : [];
      renderizarProdutos();
    })
    .catch(function (erro) {
      console.error('Falha ao carregar produtos:', erro);
      contagemProdutos.textContent = 'Catálogo indisponível';
      aviso.className = 'erro';
      aviso.textContent = 'Não foi possível carregar os produtos. Tente novamente mais tarde.';
    });
}

// Eventos
inputBusca.addEventListener('input', renderizarProdutos);
selectOrdenacao.addEventListener('change', renderizarProdutos);

btnAbrirCarrinho.addEventListener('click', abrirCarrinho);
btnFecharCarrinho.addEventListener('click', fecharCarrinho);
overlayCarrinho.addEventListener('click', fecharCarrinho);

document.addEventListener('keydown', function (evento) {
  if (evento.key === 'Escape' && gavetaCarrinho.classList.contains('aberta')) {
    fecharCarrinho();
  }
});

formCupom.addEventListener('submit', function (evento) {
  evento.preventDefault();
  const codigo = inputCupom.value.trim().toUpperCase();

  if (codigo === CUPOM_VALIDO) {
    cupomAtivo = true;
    salvarStorage(CHAVE_CUPOM, true);
    atualizarCarrinho();
    mostrarToast('Cupom PRIMEIRA10 aplicado com sucesso!');
  } else if (codigo === '') {
    cupomAtivo = false;
    salvarStorage(CHAVE_CUPOM, false);
    statusCupom.className = 'status-cupom';
    statusCupom.textContent = '';
    atualizarCarrinho();
  } else {
    cupomAtivo = false;
    salvarStorage(CHAVE_CUPOM, false);
    statusCupom.className = 'status-cupom erro';
    statusCupom.textContent = 'Cupom inválido. Tente PRIMEIRA10.';
    atualizarCarrinho();
  }
});

btnCopiarCupom.addEventListener('click', function () {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(CUPOM_VALIDO).catch(function () {});
  }
  cupomAtivo = true;
  salvarStorage(CHAVE_CUPOM, true);
  atualizarCarrinho();
  mostrarToast('Cupom PRIMEIRA10 copiado e aplicado!');
});

btnFinalizar.addEventListener('click', function () {
  if (carrinho.length === 0) return;
  const totalFinal = resumoTotal.textContent;
  carrinho = [];
  cupomAtivo = false;
  salvarStorage(CHAVE_CARRINHO, carrinho);
  salvarStorage(CHAVE_CUPOM, false);
  inputCupom.value = '';
  statusCupom.className = 'status-cupom';
  statusCupom.textContent = '';
  atualizarCarrinho();
  fecharCarrinho();
  mostrarToast('Pedido confirmado! Total: ' + totalFinal + ' (frete grátis)');
});

atualizarCarrinho();
buscarProdutos();
