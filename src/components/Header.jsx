import logo from '../assets/logo.png';
import basket from '../assets/basket.png';

export default function Header() {

    return (
        <header>
            <img src={logo} alt="Logo" className='logo'></img>
            <nav>
                <a>рестораны</a>
                <a>продукты</a>
                <a>экстпресс-доставка</a>
                <a>стать курьером</a>
            </nav>

            <nav>
                <img src={basket} alt='basket' className='basket'></img>
                <a>корзина</a>
            </nav>
            
        </header>
    )
}
