import { useState, useEffect } from 'react'
import { Moon, Sun, Menu, ShoppingBag, UserRound } from 'lucide-react'
import logo from '../assets/logo.png'

export function Brand() {
  return (
    <a className="brand" href="#home" aria-label="ReactFood, на главную">
      <img
        src={logo}
        alt=""
        aria-hidden="true"
        className="brand__icon"
      />
      <span>
        react<b>food</b>
      </span>
    </a>
  )
}

export function Navigation({ open, close }) {
  return (
    <nav aria-label="Разделы сайта">
      <a href="#restaurants" onClick={close}>
        Рестораны
      </a>
      <a href="#products" onClick={close}>
        Продукты
      </a>
      <button onClick={() => open('express')}>О доставке</button>
      <button onClick={() => open('courier')}>Стать курьером</button>
    </nav>
  )
}

function ThemeSwitch() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const dark = theme === 'dark'
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name=theme-color]').content = dark ? '#000000' : '#faf9ff'
    try {
      localStorage.setItem('reactfood.theme', theme)
    } catch {
      /* Storage is optional. */
    }
  }, [theme, dark])
  const label = dark ? 'Включить светлую тему' : 'Включить тёмную тему'
  return (
    <button
      className="theme"
      title={label}
      aria-label={label}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
    >
      {dark ? <Sun size={21} /> : <Moon size={20} />}
    </button>
  )
}

export default function Header({ open, count, profile, total }) {
  return (
    <header>
      <div className="wrap header-inner">
        <Brand />
        <Navigation open={open} />
        <div className="actions">
          <ThemeSwitch />
          <button
            className="bag"
            aria-label={'Корзина, товаров ' + count}
            onClick={() => open('cart')}
          >
            <ShoppingBag size={21} />
            <span>{count ? total : 'Корзина'}</span>
            {count > 0 && <b>{count}</b>}
          </button>
          <button className="login" aria-label={profile || 'Войти'} onClick={() => open('profile')}>
            <UserRound size={20} />
            <span>{profile || 'Войти'}</span>
          </button>
          <button className="hamburger" aria-label="Меню" onClick={() => open('navigation')}>
            <Menu />
          </button>
        </div>
      </div>
    </header>
  )
}
