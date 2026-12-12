const produtos = [
  {
    id: 1,
    title: 'Caneca do programador',
    price: 39.9,
    image: 'https://www.amazon.com.br/Caneca-Preta-Programador-Estilo-decora%C3%A7%C3%A3o/dp/B0B8BQM13L'
  },
  {
    id: 2,
    title: 'Camiseta Olá, mundo',
    price: 59.9,
    image: 'https://down-br.img.susercontent.com/file/sg-11134201-7reni-m1stogo8lwsoed'
  }
];

export function GET() {
  return Response.json(produtos);
}