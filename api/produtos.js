const produtos = [
  {
    id: 1,
    title: 'Caneca do programador',
    price: 39.9,
    image: 'https://m.media-amazon.com/images/I/61DK45V1X1L.jpg'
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