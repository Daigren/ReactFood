import GlassMainButton from "./GlassMainButton"
import Scooter from "./Scooter"
import map_logo from "../assets/map_logo.svg"

export default function Base() {

    return (
        <div className="mainSection">
            <Scooter/>
            <section className="section1">
                <div className="h1_main">
                    <h1 className="h1_1">БЫСТРАЯ</h1>
                    <h1 className="h1_2">ДОСТАВКА</h1>
                    <h1 className="h1_3">ЗА 15 МИНУТ</h1>

                    <p>просто текст для фона, чтобы был</p>

                    <div className="serch">
                        <img src={map_logo}></img>
                        <input id="" placeholder="введите адрес доставки" required></input>
                        <button>Заказать доставку →</button>
                    </div>
                </div>

                <section className="cart">
                    <article>
                        
                    </article>
                </section>
                
            </section>

            <section className="scooter">
                <GlassMainButton/>
            </section>
        </div>
    )
}