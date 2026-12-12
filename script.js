const lista = document.querySelector('#lista');
const aviso = document.querySelector('#aviso');

function mostrarProdutos(produtos) {
  aviso.textContent = '';
  produtos.forEach(function (produto) {
    lista.innerHTML += '<div class="cartao">' +
      '<img src="' + produto.image + '" alt="">' +
      '<h3>' + produto.title + '</h3>' +
      '<p>R$ ' + produto.price + '</p>' +
      '</div>';
  });
}

function buscarProdutos() {
  fetch('https://fakestoreapi.com/products')
    .then(function (resposta) {
      return resposta.json();
    })
    .then(mostrarProdutos);
}

buscarProdutos();