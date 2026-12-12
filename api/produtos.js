const produtos = [
  {
    id: 1,
    title: 'Caneca do programador',
    price: 39.9,
    image: 'https://placehold.co/300x300?text=Caneca'
  },
  {
    id: 2,
    title: 'Camiseta Olá, mundo',
    price: 59.9,
    image: 'https://placehold.co/300x300?text=Camiseta'
  }
];

export function GET() {
  return Response.json(produtos);
}