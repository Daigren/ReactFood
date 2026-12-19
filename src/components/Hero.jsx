import { useRef } from 'react'
import { ArrowDown, ArrowRight, MapPin } from 'lucide-react'
import Scooter from './Scooter'
import './Hero.css'

const steps = ['Доставка', 'Рестораны', 'Продукты']

export default function Hero({ open, address, setAddress }) {
  const story = useRef(null)
  function find(event) {
    event.preventDefault()
    setAddress(address.trim())
    open('menu')
  }
  function go(index) {
    const el = story.current
    window.scrollTo({
      top:
        el.getBoundingClientRect().top +
        window.scrollY +
        index * 0.5 * (el.offsetHeight - el.firstElementChild.offsetHeight),
    })
  }
  return (
    <section ref={story} className="story" aria-label="Доставка ReactFood">
      <div className="stage">
        <div className="wrap composition">
          <Scooter story={story} />
          <div className="chapter intro">
            <h1>
              Доставка еды
              <br />
              за <em>15 минут</em>
            </h1>
            <p>Привезём ужин из любимого ресторана или продукты из магазина у дома.</p>
            <form className="finder" onSubmit={find}>
              <MapPin className="pin" size={22} />
              <input
                required
                autoComplete="street-address"
                aria-label="Адрес доставки"
                placeholder="Введите адрес доставки"
                maxLength="120"
                pattern=".*\S.*"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
              />
              <button className="primary">
                Найти еду <ArrowRight size={19} />
              </button>
            </form>
          </div>
          <div className="chapter dining">
            <h2>
              Сегодня <br />
              <em>без готовки</em>
            </h2>
            <p>Пицца, роллы или горячий удон. Выбирайте блюда из ресторанов поблизости.</p>
            <a className="primary" href="#restaurants">
              К ресторанам <ArrowRight size={19} />
            </a>
          </div>
          <div className="chapter fresh">
            <h2>
              Свежие <br />
              <em>продукты</em>
            </h2>
            <p>Пока варится кофе, привезём свежие круассаны, фрукты и апельсиновый сок.</p>
            <a className="primary" href="#products">
              Выбрать продукты <ArrowRight size={19} />
            </a>
          </div>
        </div>
        <div className="wrap stage-bottom">
          <div className="steps" role="group" aria-label="Разделы доставки">
            {steps.map((label, i) => (
              <button key={label} className="step" onClick={() => go(i)} aria-label={label}>
                <span>0{i + 1}</span> {label}
              </button>
            ))}
          </div>
          <a className="skip" href="#catalog">
            Перейти к меню <ArrowDown size={18} />
          </a>
        </div>
      </div>
    </section>
  )
}
