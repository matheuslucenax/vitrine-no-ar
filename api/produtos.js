const produto = {
  id: 1,
  title: 'Caneca do programador',
  price: 39.9,
  image: 'https://placehold.co/300x300?text=Caneca'
};

export function GET() {
  return Response.json(produto);
}