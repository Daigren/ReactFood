import diner from './assets/place0.webp'
import sushi from './assets/place1.webp'
import cafe from './assets/place2.webp'

export const restaurants = [
  { name: 'Два сыра', image: diner, cuisine: 'Бургеры и пицца', rating: '4,9' },
  { name: 'Море риса', image: sushi, cuisine: 'Японская кухня', rating: '4,8' },
  { name: 'Ветка', image: cafe, cuisine: 'Салаты и десерты', rating: '4,9' },
]

const images = import.meta.glob('./assets/food*.webp', { eager: true, import: 'default' })

export const menu = [
  {
    id: 0,
    category: 'Пицца',
    title: 'Пепперони',
    size: '30 см',
    price: 590,
    restaurant: 0,
    detail: 'Пепперони, моцарелла, томатный соус и свежий базилик.',
  },
  {
    id: 1,
    category: 'Бургеры',
    title: 'Двойной чизбургер',
    size: '320 г',
    price: 420,
    restaurant: 0,
    detail: 'Две говяжьи котлеты, чеддер, помидор, салат и маринованные огурцы на булочке бриошь.',
  },
  {
    id: 2,
    category: 'Роллы',
    title: 'Филадельфия',
    size: '8 шт.',
    price: 540,
    restaurant: 1,
    detail: 'Лосось, сливочный сыр, огурец, рис и нори. Имбирь, васаби и соевый соус в комплекте.',
  },
  {
    id: 3,
    category: 'Вок',
    title: 'Удон с курицей',
    size: '350 г',
    price: 390,
    restaurant: 1,
    detail: 'Пшеничная лапша с курицей, сладким перцем, зелёным луком, кунжутом и соусом терияки.',
  },
  {
    id: 4,
    category: 'Салаты',
    title: 'Цезарь с курицей',
    size: '250 г',
    price: 360,
    restaurant: 2,
    detail: 'Куриная грудка на гриле, романо, черри, пармезан, сухарики и соус цезарь.',
  },
  {
    id: 5,
    category: 'Десерты',
    title: 'Ягодный чизкейк',
    size: '150 г',
    price: 290,
    restaurant: 2,
    detail: 'Чизкейк на песочной основе с клубничным соусом и свежими ягодами.',
  },
  {
    id: 6,
    category: 'Выпечка',
    title: 'Сливочные круассаны',
    size: '3 шт.',
    price: 270,
    detail: 'Из слоёного теста на сливочном масле, без начинки.',
  },
  {
    id: 7,
    category: 'Фрукты',
    title: 'Фруктовый набор',
    size: '1 кг',
    price: 450,
    detail: 'Яблоки, апельсины, груши и тёмный виноград.',
  },
  {
    id: 8,
    category: 'Напитки',
    title: 'Апельсиновый фреш',
    size: '500 мл',
    price: 310,
    detail: 'Сок из спелых апельсинов с мякотью, без добавления сахара.',
  },
].map((item) => ({ ...item, image: images['./assets/food' + item.id + '.webp'] }))

export const groceries = menu.filter((item) => item.restaurant === undefined)
export const rub = (amount) => amount.toLocaleString('ru-RU') + ' ₽'

export function totalPrice(cart) {
  return menu.reduce((sum, item) => sum + (cart[item.id] || 0) * item.price, 0)
}
