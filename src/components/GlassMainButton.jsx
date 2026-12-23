import LiquidGlass from 'liquid-glass-react';

function MyButton({ children, top, left, right, bottom, onClick }) {
  return (
    <div className='diamondGlass' style={{ position: 'absolute', top, left, right, bottom, zIndex: 10, width: 'max-content' }}>
      <LiquidGlass
        key={typeof children === 'string' ? children : undefined}
        displacementScale={128}
        blurAmount={0.1}
        saturation={200}
        aberrationIntensity={0.5}
        elasticity={0.5}
        cornerRadius={100}
        padding="10px 24px"
        style={{ position: 'absolute', top: 0, left: 0, width: 'max-content', whiteSpace: 'nowrap' }}
        onClick={onClick}
      >
        <span className='scooterButton' style={{ fontWeight: 350 }}>
          {children}
        </span>
      </LiquidGlass>
    </div>
  );
}

export default function GlassMainButton() {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
        <div className='glow'/>
        <MyButton top="100px" left="200px">
          Доставка за 15 минут
        </MyButton>
        <MyButton top="230px" left="700px">
          Вкусные бургеры
        </MyButton>
        <MyButton top="400px" left="200px">
          Профи на байках
        </MyButton>
        <MyButton top="530px" left="700px">
          Вежливость - наш девиз
        </MyButton>
    </div>
  );
}