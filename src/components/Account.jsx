import { useState } from 'react'

export function Profile({ profile, setProfile, close }) {
  function submit(event) {
    event.preventDefault()
    setProfile(event.target.elements.username.value.trim())
    close()
  }
  if (profile)
    return (
      <>
        <p>
          Вы вошли как <strong>{profile}</strong>. Профиль хранится в этом браузере.
        </p>
        <button
          className="secondary full"
          onClick={() => {
            setProfile('')
            close()
          }}
        >
          Выйти из профиля
        </button>
      </>
    )
  return (
    <form onSubmit={submit}>
      <p>Для демоверсии достаточно имени. Профиль останется только в этом браузере.</p>
      <label>
        Ваше имя
        <input
          name="username"
          required
          maxLength={28}
          pattern=".*\S.*"
          placeholder="Например, Саша"
        />
      </label>
      <button className="primary full">Войти</button>
    </form>
  )
}

export function Courier() {
  const [transport, setTransport] = useState('На велосипеде')
  const [city, setCity] = useState('')
  const [draft, setDraft] = useState(false)
  if (draft)
    return (
      <>
        <h3>Черновик заявки</h3>
        <p>
          {city} · {transport}
        </p>
        <p>В демоверсии заявка остаётся на экране. Мы никуда её не отправляем.</p>
        <button className="secondary full" onClick={() => setDraft(false)}>
          Изменить
        </button>
      </>
    )
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setDraft(true)
      }}
    >
      <p>Укажите город и выберите, как вам удобнее доставлять заказы.</p>
      <label>
        Город
        <input
          required
          maxLength="64"
          pattern=".*\S.*"
          placeholder="Ваш город"
          value={city}
          onChange={(event) => setCity(event.target.value)}
        />
      </label>
      <label>
        Способ доставки
        <select value={transport} onChange={(event) => setTransport(event.target.value)}>
          {['Пешком', 'На велосипеде', 'На скутере', 'На машине'].map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </label>
      <p className="note">В демоверсии можно только посмотреть черновик заявки.</p>
      <button className="primary full">Проверить заявку</button>
    </form>
  )
}
