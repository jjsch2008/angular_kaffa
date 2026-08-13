export interface ProductoStatic {
  id: number;
  nombre: string;
  categoria: string;
  precio: number;
  descripcion: string;
  imagen: string;
}

export const PRODUCTOS_STATIC: ProductoStatic[] = [
  {
    id: 1,
    nombre: 'Capuchino',
    categoria: 'Cafés',
    precio: 8000,
    descripcion: 'Espresso con leche vaporizada y espuma cremosa.',
    imagen: 'https://manualdecocina.com/wp-content/uploads/2024/03/Capuchino.jpg',
  },
  {
    id: 2,
    nombre: 'Latte',
    categoria: 'Cafés',
    precio: 7500,
    descripcion: 'Café espresso con abundante leche vaporizada.',
    imagen: 'https://www.homegrounds.co/wp-content/uploads/2019/09/latte-coffee-recipe.jpeg',
  },
  {
    id: 3,
    nombre: 'Mocha',
    categoria: 'Cafés',
    precio: 9000,
    descripcion: 'Espresso, chocolate y leche vaporizada.',
    imagen: 'https://thegoldenlamb.com/wp-content/uploads/2023/07/what-is-a-mocha-1024x640.jpg',
  },
  {
    id: 4,
    nombre: 'Americano',
    categoria: 'Cafés',
    precio: 6000,
    descripcion: 'Espresso diluido con agua caliente.',
    imagen: 'https://www.acouplecooks.com/wp-content/uploads/2021/03/Cafe-Americano-003.jpg',
  },
  {
    id: 5,
    nombre: 'Brownie',
    categoria: 'Postres',
    precio: 6000,
    descripcion: 'Brownie de chocolate belga con nueces.',
    imagen: 'https://tse4.mm.bing.net/th/id/OIP.j25X47euW79mU8V5F_AXBgHaHa?rs=1&pid=ImgDetMain&o=7&rm=3',
  },
  {
    id: 6,
    nombre: 'Cheesecake',
    categoria: 'Postres',
    precio: 7000,
    descripcion: 'Cheesecake cremoso estilo Nueva York.',
    imagen: 'https://stateofdinner.com/wp-content/uploads/2023/03/philadelphia-cheesecake-featured.jpg',
  },
  {
    id: 7,
    nombre: 'Tiramisú',
    categoria: 'Postres',
    precio: 7500,
    descripcion: 'Postre italiano con café y mascarpone.',
    imagen: 'https://imgs.search.brave.com/pJRHlRCf9hzv1mYgjmCdlCWCY4IghBqZk2ucar6qxS8/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly90My5m/dGNkbi5uZXQvanBn/LzE4LzU1LzkwLzE0/LzM2MF9GXzE4NTU5/MDE0ODNfRXd3c3Mw/T2sycDJKMGFva0hH/dUF6TjRJVVh0NlVp/Z3UuanBn',
  },
  {
    id: 8,
    nombre: 'Sándwich Club',
    categoria: 'Snacks',
    precio: 10000,
    descripcion: 'Sándwich triple con pollo y tocino.',
    imagen: 'https://food.fnr.sndimg.com/content/dam/images/food/fullset/2012/2/24/0/ZB0202H_classic-american-grilled-cheese_s4x3.jpg.rend.hgtvcom.826.620.suffix/1371603614279.jpeg',
  },
  {
    id: 9,
    nombre: 'Croissant',
    categoria: 'Snacks',
    precio: 5500,
    descripcion: 'Croissant francés recién horneado.',
    imagen: 'https://th.bing.com/th/id/R.3a99b6fbe46b472c0c2cb5101303def1?rik=Bbyy1DlDryATJg&pid=ImgRaw&r=0',
  },
  {
    id: 10,
    nombre: 'Bagel',
    categoria: 'Snacks',
    precio: 6500,
    descripcion: 'Bagel artesanal con queso crema.',
    imagen: 'https://www.simplyrecipes.com/thmb/OCi-8YHGcx4BdvH9FBfD8vqWM3g=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/__opt__aboutcom__coeus__resources__content_migration__simply_recipes__uploads__2010__03__bagels-horiz-a-1600-7c5c7b5f0e5c4d5f8f5f5f5f5f5f5f5f.jpg',
  },
];
