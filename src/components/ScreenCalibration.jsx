import React, { useState } from 'react';
import { CreditCard, Sliders, CheckCircle2, ShieldCheck, Ruler, ArrowRight } from 'lucide-react';

// Standard credit card physical dimensions in mm: 85.6mm x 53.98mm
const CREDIT_CARD_WIDTH_MM = 85.6;

export default function ScreenCalibration({ onSaveCalibration, initialPpm = 3.78 }) {
  // ppm = pixels per millimeter. Default ~96 DPI = 3.78 px/mm
  const [cardWidthPx, setCardWidthPx] = useState(Math.round(CREDIT_CARD_WIDTH_MM * initialPpm)); // default ~324px
  const [activeMode, setActiveMode] = useState('card'); // 'card' or 'slider'

  // Calculate current ppm (pixels per mm) and grid 12x12 cm pixel size (120mm x 120mm)
  const currentPpm = cardWidthPx / CREDIT_CARD_WIDTH_MM;
  const grid12cmPx = Math.round(120 * currentPpm); // 120mm = 12cm

  const handleConfirm = () => {
    onSaveCalibration({
      ppm: currentPpm,
      grid12cmPx,
    });
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-2">
            <Ruler className="w-3.5 h-3.5" />
            <span>Calibração de Escala Fisiológica ($12 \times 12\text{ cm}$)</span>
          </div>
          <h3 className="text-xl font-bold text-white">Calibrar Tamanho Real da Tela</h3>
          <p className="text-xs text-slate-400 mt-1">
            Para garantir precisão clínica, ajuste o tamanho da grade para que ela tenha exatamente 12 cm de largura na sua tela.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex rounded-xl bg-slate-900 border border-slate-800 p-1">
          <button
            type="button"
            onClick={() => setActiveMode('card')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeMode === 'card' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Cartão Físico
          </button>
          <button
            type="button"
            onClick={() => setActiveMode('slider')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeMode === 'slider' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Ajuste em CM
          </button>
        </div>
      </div>

      {/* CARD CALIBRATION MODE */}
      {activeMode === 'card' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-blue-500/30 rounded-2xl p-4 text-xs text-slate-300 space-y-2">
            <div className="font-bold text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-blue-400" />
              Instrução com Cartão de Crédito Físico:
            </div>
            <p className="text-slate-400">
              Encoste um **cartão de plástico real** (cartão de banco/crédito) na tela e ajuste o slider abaixo até que a caixa azul tenha **exatamente a mesma largura do seu cartão físico**.
            </p>
          </div>

          {/* PHYSICAL CARD GUIDE ELEMENT */}
          <div className="flex flex-col items-center justify-center py-4 space-y-3">
            <div
              className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 border-2 border-white rounded-xl shadow-2xl flex flex-col justify-between p-3 relative transition-all"
              style={{
                width: `${cardWidthPx}px`,
                height: `${Math.round(cardWidthPx * (53.98 / 85.6))}px`,
                minWidth: '200px',
                maxWidth: '450px'
              }}
            >
              <div className="flex items-center justify-between text-white">
                <CreditCard className="w-6 h-6 opacity-80" />
                <span className="text-[10px] font-mono font-bold tracking-widest uppercase">Cartão de Crédito Real</span>
              </div>
              <div className="text-center text-white text-xs font-mono font-bold">
                85.6 mm ({cardWidthPx} px)
              </div>
              <div className="text-[9px] text-slate-300 text-right">Encoste seu cartão aqui</div>
            </div>

            {/* Slider */}
            <div className="w-full max-w-md space-y-2 pt-2">
              <div className="flex justify-between text-xs text-slate-400 font-mono">
                <span>Menor</span>
                <span className="text-blue-400 font-bold">Largura do Cartão: {cardWidthPx}px</span>
                <span>Maior</span>
              </div>
              <input
                type="range"
                min="220"
                max="450"
                value={cardWidthPx}
                onChange={(e) => setCardWidthPx(Number(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* SLIDER CM MODE */}
      {activeMode === 'slider' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300 space-y-2">
            <div className="font-bold text-white flex items-center gap-2">
              <Ruler className="w-4 h-4 text-blue-400" />
              Ajuste com Régua Física:
            </div>
            <p className="text-slate-400">
              Coloque uma régua física na tela e ajuste a barra para que a caixa abaixo meça **exatamente 12 cm**.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center py-4 space-y-3">
            <div
              className="border-2 border-dashed border-blue-400 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-300 font-mono font-bold text-xs"
              style={{
                width: `${grid12cmPx}px`,
                height: '60px',
                maxWidth: '100%'
              }}
            >
              Grade Calibrada: 12.0 cm ({grid12cmPx} px)
            </div>

            <div className="w-full max-w-md space-y-2">
              <input
                type="range"
                min="220"
                max="450"
                value={cardWidthPx}
                onChange={(e) => setCardWidthPx(Number(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* DISTANCE & POSTURE INSTRUCTION */}
      <div className="bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-4 text-xs text-slate-300 space-y-2 flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
          35cm
        </div>
        <div>
          <div className="font-bold text-white">Distância Fisiológica de Teste: 35 cm</div>
          <p className="text-slate-400 mt-0.5">
            Posicione seu rosto a aproximadamente **35 cm da tela** (a distância média do seu cotovelo até o pulso). Mantenha essa postura constante durante o mapeamento.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleConfirm}
        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 text-sm transition-all"
      >
        <CheckCircle2 className="w-4 h-4" />
        <span>Confirmar Calibração de Tela ($12 \times 12\text{ cm}$)</span>
      </button>
    </div>
  );
}
