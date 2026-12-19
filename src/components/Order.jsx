import { useState } from 'react'
import { ArrowRight, MapPin, Search, ShoppingBag } from 'lucide-react'
import { menu, restaurants, rub, totalPrice } from '../menu'
import { Quantity } from './Catalog'

function OrderRow({ item, cart, change, inCart = false }) {
  return (
    <div className="order-row">
      <img alt="" src={item.image} />
      <div>
        <strong>{item.title}</strong>
        <small>
          {item.size} · {rub(item.price)}
        </small>
      </div>
      <div className="row-controls">
        {inCart && <b>{rub(item.price * cart[item.id])}</b>}
        <Quantity item={item} cart={cart} change={change} />
      </div>
    </div>
  )
}

export function Choice({ item, cart, change, open }) {
  function add() {
    change(item.id, 1)
    open('cart')
  }
  return (
    <>
      <img className="dish" src={item.image} alt={item.title} />
      <h3>{item.title}</h3>
      <small>
        {restaurants[item.restaurant]?.name ?? 'Продукты'} · {item.size}
      </small>
      <p>{item.detail}</p>
      {cart[item.id] ? (
        <div className="split">
          <Quantity item={item} cart={cart} change={change} />
          <CartButton cart={cart} open={open} />
        </div>
      ) : (
        <button className="primary full" onClick={add}>
          В корзину за {rub(item.price)} <ShoppingBag size={20} />
        </button>
      )}
    </>
  )
}

function CartButton({ cart, open }) {
  const total = totalPrice(cart)
  if (!total) return null
  return (
    <button className="primary full" onClick={() => open('cart')}>
      Корзина · {rub(total)} <ArrowRight size={19} />
    </button>
  )
}

export function Menu({ restaurant, cart, change, open, address }) {
  const [query, setQuery] = useState('')
  const all = restaurant === null
  const list = all
    ? menu.filter((item) =>
        [item.title, item.category, item.detail]
          .join(' ')
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
      )
    : menu.filter((item) => item.restaurant === restaurant)
  return (
    <>
      {all && (
        <>
          {address.trim() && (
            <p className="delivery-to">
              <MapPin size={18} />
              {address}
            </p>
          )}
          <label className="search">
            <Search size={20} />
            <input
              aria-label="Поиск по меню"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Найти блюдо или продукт"
            />
          </label>
        </>
      )}
      {list.map((item) => (
        <OrderRow key={item.id} item={item} cart={cart} change={change} />
      ))}
      {!list.length && <p>Ничего не нашли. Попробуйте «пицца» или «роллы».</p>}
      {!!totalPrice(cart) && (
        <div className="sticky-order">
          <CartButton cart={cart} open={open} />
        </div>
      )}
    </>
  )
}

export function Cart({ cart, change, open, address, setAddress, finish }) {
  const items = menu.filter((item) => cart[item.id])
  if (!items.length)
    return (
      <>
        <p>Корзина пока пустая. Загляните в меню и выберите, что привезти.</p>
        <button className="primary full" onClick={() => open('menu')}>
          Открыть меню <ArrowRight size={19} />
        </button>
      </>
    )
  return (
    <>
      {items.map((item) => (
        <OrderRow inCart key={item.id} item={item} cart={cart} change={change} />
      ))}
      <button className="link" onClick={() => open('menu')}>
        Добавить ещё
      </button>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          finish()
        }}
      >
        <label>
          Адрес доставки
          <input
            required
            pattern=".*\S.*"
            autoComplete="street-address"
            value={address}
            maxLength="120"
            onChange={(event) => setAddress(event.target.value)}
            placeholder="Улица и дом"
          />
        </label>
        <div className="balance">
          <span>Экспресс-доставка</span>
          <strong>Бесплатно</strong>
        </div>
        <p className="note">Это демозаказ. Деньги не спишутся, курьер не приедет.</p>
        <button className="primary full">
          Оформить за {rub(totalPrice(cart))} <ArrowRight size={19} />
        </button>
      </form>
    </>
  )
}
