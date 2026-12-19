import { useRef, useState, useEffect } from 'react'
import { ArrowLeft, ArrowRight, Star, Plus, Minus } from 'lucide-react'
import { menu, groceries, restaurants, rub } from '../menu'
import './DeliveryLane.css'

function Categories({ select }) {
  const rail = useRef(null)
  const [edges, setEdges] = useState({ start: true, end: false })
  useEffect(() => {
    const list = rail.current
    function update() {
      setEdges({
        start: list.scrollLeft < 2,
        end: list.scrollWidth - list.clientWidth - list.scrollLeft < 2,
      })
    }
    const observer = new ResizeObserver(update)
    observer.observe(list)
    list.addEventListener('scroll', update)
    return () => {
      list.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [])
  function slide(direction) {
    const list = rail.current
    const step = list.children[1].offsetLeft - list.children[0].offsetLeft
    list.scrollBy({ left: direction * step * Math.min(3, Math.floor(list.clientWidth / step)) })
  }
  return (
    <section className="categories">
      <div className="section-heading">
        <h2>Что закажем?</h2>
        <div className="arrows">
          <button
            disabled={edges.start}
            aria-label="Предыдущие категории"
            onClick={() => slide(-1)}
          >
            <ArrowLeft />
          </button>
          <button disabled={edges.end} aria-label="Следующие категории" onClick={() => slide(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div className="rail" ref={rail}>
        {menu.map((item) => (
          <button key={item.id} className="category" onClick={() => select(item)}>
            <div className="crop">
              <img src={item.image} alt="" draggable="false" />
            </div>
            <span>{item.category}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

export function Quantity({ item, cart, change }) {
  const count = cart[item.id] || 0
  if (!count)
    return (
      <button
        className="add"
        aria-label={'Добавить ' + item.title}
        onClick={() => change(item.id, 1)}
      >
        <Plus />
      </button>
    )
  return (
    <div className="quantity">
      <button aria-label={'Убрать ' + item.title} onClick={() => change(item.id, -1)}>
        <Minus />
      </button>
      <span aria-live="polite">{count}</span>
      <button aria-label={'Добавить ещё ' + item.title} onClick={() => change(item.id, 1)}>
        <Plus />
      </button>
    </div>
  )
}

function DeliveryLane() {
  return (
    <svg className="delivery-lane" aria-hidden="true" focusable="false" fill="none">
      <defs>
        <path id="street" />
        <path id="journey" />
        <linearGradient id="road-fade" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset="0.055" stopColor="white" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
        <mask
          id="street-mask"
          maskUnits="userSpaceOnUse"
          x="-25%"
          y="-10%"
          width="150%"
          height="120%"
        >
          <rect x="-25%" y="0" width="150%" height="105%" fill="url(#road-fade)" />
        </mask>
      </defs>
      <g mask="url(#street-mask)" strokeLinecap="round">
        <use href="#street" className="shoulder" />
        <use href="#street" className="asphalt" />
        <use href="#street" className="divider" />
        <use href="#journey" className="covered" />
        <g className="destination">
          <circle r="13" fill="var(--paper)" stroke="var(--accent)" strokeWidth="2" />
          <circle r="6" fill="var(--accent)" />
        </g>
      </g>
    </svg>
  )
}

export default function Catalog({ select, showRestaurant, cart, change }) {
  return (
    <div id="catalog" className="wrap catalog">
      <DeliveryLane />
      <Categories select={select} />
      <section id="restaurants">
        <h2>Рестораны</h2>
        <div className="grid">
          {restaurants.map((place, index) => (
            <button className="place" key={place.name} onClick={() => showRestaurant(index)}>
              <div className="place-image">
                <img src={place.image} loading="lazy" alt="" />
              </div>
              <div className="place-title">
                <h3>{place.name}</h3>
                <span>
                  <Star size={16} fill="currentColor" />
                  {place.rating}
                </span>
              </div>
              <p>{place.cuisine}</p>
            </button>
          ))}
        </div>
      </section>
      <section id="products">
        <h2>Продукты</h2>
        <div className="grid">
          {groceries.map((item) => (
            <article key={item.id} className="product">
              <button className="product-info" onClick={() => select(item)}>
                <img src={item.image} loading="lazy" alt="" />
                <span>
                  {item.title}
                  <small>{item.size}</small>
                </span>
              </button>
              <div className="product-cost">
                <b>{rub(item.price)}</b>
                <Quantity item={item} cart={cart} change={change} />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
