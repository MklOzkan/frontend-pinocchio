import pizzaImage from '/public/assets/images/pizza1.jpg';
import sauces from '/public/assets/images/saucen.jpg';
import pasta from '/public/assets/images/pasta.jpg';
import salad from '/public/assets/images/salad.jpg';
import drinks from '/public/assets/images/drinks.jpg';
import dessert from '/public/assets/images/dessert.jpg';
import { StaticImageData } from 'next/image';

const categoryData = [
  {
    id: 1,
    title: 'Pizza',
    image: pizzaImage,
  },
  {
    id: 2,
    title: 'Pasta',
    image: pasta,
  },
  {
    id: 3,
    title: 'Salads',
    image: salad,
  },
  {
    id: 4,
    title: 'Drinks',
    image: drinks,
  },
  {
    id: 5,
    title: 'Desserts',
    image: dessert,
  },
  {
    id: 6,
    title: 'Sauces',
    image: sauces,
  }
];

export default categoryData as { id: number; title: string; image: StaticImageData }[];
