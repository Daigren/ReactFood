import { useState, useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import Header, { Brand, Navigation } from './components/Header'
import Hero from './components/Hero'
import Catalog from './components/Catalog'
import Dialog from './components/Dialog'
import { Profile, Courier } from './components/Account'
import { Cart, Choice, Menu } from './components/Order'
import { restaurants, rub, totalPrice } from './menu'

function useLocalState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* Private browsing can block storage. Keep state in memory. */
    }
  }, [key, value])
  return [value, setValue]
}

export default function App() {
  const [panel, setPanel] = useState(null)
  const [item, setItem] = useState(null)
  const [restaurant, setRestaurant] = useState(null)
  const [cart, setCart] = useLocalState('reactfood.cart', {})
  const [profile, setProfile] = useLocalState('reactfood.profile', '')
  const [address, setAddress] = useState('')
  const [receipt, setReceipt] = useState(null)
  const count = Object.values(cart).reduce((sum, value) => sum + value, 0)

  function open(name) {
    if (name === 'menu') setRestaurant(null)
    setPanel(name)
  }
  function close() {
    setPanel(null)
  }
  function change(id, delta) {
    setCart((current) => {
      const next = { ...current }
      next[id] = (current[id] || 0) + delta
      if (next[id] <= 0) delete next[id]
      return next
    })
  }
  function select(dish) {
    setItem(dish)
    open('item')
  }
  function showRestaurant(index) {
    setRestaurant(index)
    open('restaurant')
  }
  function finish() {
    setReceipt({ address: address.trim(), sum: totalPrice(cart) })
    setCart({})
    open('done')
  }

  const titles = {
    navigation: 'Меню',
    menu: 'Все блюда и продукты',
    restaurant: restaurants[restaurant]?.name,
    profile: profile ? 'Мой профиль' : 'Войти',
    item: item?.category,
    cart: 'Корзина',
    done: 'Демозаказ оформлен',
    express: 'Экспресс-доставка',
    courier: 'Стать курьером',
  }
  const order = { cart, change, open }
  return (
    <div id="home">
      <Header open={open} profile={profile} count={count} total={rub(totalPrice(cart))} />
      <main>
        <Hero open={open} address={address} setAddress={setAddress} />
        <Catalog select={select} showRestaurant={showRestaurant} cart={cart} change={change} />
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          <button onClick={() => open('courier')}>Стать курьером</button>
          <span>Демоверсия сервиса доставки</span>
        </div>
      </footer>

      {panel && (
        <Dialog key={panel} title={titles[panel]} close={close}>
          {panel === 'navigation' && <Navigation open={open} close={close} />}
          {panel === 'profile' && (
            <Profile profile={profile} setProfile={setProfile} close={close} />
          )}
          {panel === 'courier' && <Courier />}
          {panel === 'item' && <Choice item={item} {...order} />}
          {(panel === 'menu' || panel === 'restaurant') && (
            <Menu restaurant={restaurant} address={address} {...order} />
          )}
          {panel === 'cart' && (
            <Cart address={address} setAddress={setAddress} finish={finish} {...order} />
          )}
          {panel === 'done' && (
            <>
              <p>
                Адрес доставки
                <br />
                <strong>{receipt.address}</strong>
              </p>
              <p>
                Сумма заказа <strong>{rub(receipt.sum)}</strong>. Оплаты и доставки в демоверсии
                нет.
              </p>
              <button className="primary full" onClick={close}>
                Готово
              </button>
            </>
          )}
          {panel === 'express' && (
            <>
              <p>
                За 15 минут привезём готовые блюда и продукты из ближайших точек. Если блюдо готовят
                с нуля, понадобится чуть больше времени.
              </p>
              <p>В демоверсии доставка бесплатная. Адрес и время в пути не проверяются.</p>
              <button className="primary full" onClick={() => open('menu')}>
                Выбрать еду <ArrowRight size={19} />
              </button>
            </>
          )}
        </Dialog>
      )}
    </div>
  )
}
