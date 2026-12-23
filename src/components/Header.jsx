import logo from '../assets/logo.png';
import basket from '../assets/basket.png';

export default function Header() {

    return (
        <header>
            <div>
                <img src={logo} alt="Logo" className='logo'></img>
                <a className='React'>React</a><a className='Food'>Food</a>
            </div>
            
            <nav>
                <a>Рестораны</a>
                <a>Продукты</a>
                <a>Экстпресс-доставка</a>
                <a>Стать курьером</a>
            </nav>

            <nav>
                <img src={basket} alt='basket' className='basket'></img>
                <a>Корзина</a>
                <a className='login'>Войти</a>
            </nav>
            
        </header>
    )
}
