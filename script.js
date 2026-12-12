const lista = document.querySelector('#lista');
const aviso = document.querySelector('#aviso');

const formatadorPreco = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
});

function mostrarProdutos(produtos) {
  aviso.textContent = '';
  lista.textContent = '';

  const fragmento = document.createDocumentFragment();

  produtos.forEach(function (produto) {
    const cartao = document.createElement('div');
    cartao.className = 'cartao';

    const imagem = document.createElement('img');
    imagem.src = produto.image;
    imagem.alt = produto.title;

    const titulo = document.createElement('h3');
    titulo.textContent = produto.title;

    const preco = document.createElement('p');
    preco.textContent = formatadorPreco.format(produto.price);

    cartao.append(imagem, titulo, preco);
    fragmento.appendChild(cartao);
  });

  lista.appendChild(fragmento);
}

function buscarProdutos() {
  fetch('https://vitrine-no-ar-six.vercel.app/api/produtos')
    .then(function (resposta) {
      if (!resposta.ok) {
        throw new Error('Erro HTTP: ' + resposta.status);
      }
      return resposta.json();
    })
    .then(mostrarProdutos)
    .catch(function (erro) {
      console.error('Falha ao carregar produtos:', erro);
      aviso.textContent = 'Não foi possível carregar os produtos. Tente novamente mais tarde.';
    });
}

buscarProdutos();