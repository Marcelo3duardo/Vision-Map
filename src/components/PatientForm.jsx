import React, { useState } from 'react';
import { User, Eye, Play, ShieldAlert, Sparkles, HelpCircle, Keyboard, Target } from 'lucide-react';

export default function PatientForm({ onStartTest }) {
  const [name, setName] = useState('');
  const [eye, setEye] = useState('OD'); // 'OD' (Direito) or 'OE' (Esquerdo)
  const [gridSize, setGridSize] = useState(10); // 8, 10, or 12
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Por favor, informe seu nome ou identificação para salvar o teste.');
      return;
    }
    setError('');
    onStartTest({
      name: name.trim(),
      eye,
      gridSize: Number(gridSize)
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Mapeamento Perimétrico Local</span>
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Iniciar Teste de Campo Visual</h2>
          <p className="text-slate-400 mt-2 text-sm sm:text-base">
            Insira suas informações abaixo para começar o mapeamento do seu campo de visão e acompanhar seu histórico.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Patient Name */}
          <div>
            <label className="block text-sm font-semibold text-slate-200 mb-2">
              Nome do Paciente / Usuário <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Marcelo Silva"
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-slate-500 text-sm transition-all outline-none"
              />
            </div>
            {error && <p className="mt-2 text-xs text-rose-400 flex items-center gap-1"><ShieldAlert className="w-3.5 h-3.5" /> {error}</p>}
          </div>

          {/* Eye Selection */}
          <div>
            <label className="block text-sm font-semibold text-slate-200 mb-3">
              Selecione o Olho para o Teste <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Olho Direito */}
              <button
                type="button"
                onClick={() => setEye('OD')}
                className={`flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                  eye === 'OD'
                    ? 'bg-blue-600/10 border-blue-500 text-white shadow-lg shadow-blue-500/10'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
                  eye === 'OD' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}>
                  OD
                </div>
                <div>
                  <div className="font-semibold text-base text-white">Olho Direito (OD)</div>
                  <div className="text-xs text-slate-400">Cubra o olho esquerdo durante o teste</div>
                </div>
              </button>

              {/* Olho Esquerdo */}
              <button
                type="button"
                onClick={() => setEye('OE')}
                className={`flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                  eye === 'OE'
                    ? 'bg-indigo-600/10 border-indigo-500 text-white shadow-lg shadow-indigo-500/10'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
                  eye === 'OE' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}>
                  OE
                </div>
                <div>
                  <div className="font-semibold text-base text-white">Olho Esquerdo (OE)</div>
                  <div className="text-xs text-slate-400">Cubra o olho direito durante o teste</div>
                </div>
              </button>
            </div>
          </div>

          {/* Precision Grid Size */}
          <div>
            <label className="block text-sm font-semibold text-slate-200 mb-2">
              Resolução da Grade de Varredura
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { size: 8, label: '8x8 (Rápido)', desc: '64 pontos' },
                { size: 10, label: '10x10 (Padrão)', desc: '100 pontos' },
                { size: 12, label: '12x12 (Detalhado)', desc: '144 pontos' },
              ].map((item) => (
                <button
                  key={item.size}
                  type="button"
                  onClick={() => setGridSize(item.size)}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    gridSize === item.size
                      ? 'bg-slate-800 border-blue-500 text-white ring-1 ring-blue-500'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="font-semibold text-xs sm:text-sm">{item.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Test Instructions Box */}
          <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-blue-400" />
              Como Funciona o Teste:
            </h3>

            <ul className="text-xs text-slate-300 space-y-2.5">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">1</span>
                <span>Foque **exclusivamente na Cruz Vermelha Neon** no centro da tela durante todo o teste. Não mova os olhos.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">2</span>
                <span>Um marcador com **borda azul, área circular amarela (60%) e um ponto Roxo no centro** irá percorrer os quadrantes. Sem mover os olhos do centro:</span>
              </li>
            </ul>

            {/* Keys instructions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {/* Verde: M / ArrowLeft */}
              <div className="bg-slate-900 border border-emerald-500/30 rounded-xl p-3 flex items-center gap-3">
                <div className="flex flex-col gap-1">
                  <kbd className="bg-emerald-600 text-white font-mono font-bold text-sm px-2.5 py-0.5 rounded text-center shadow">M</kbd>
                  <kbd className="bg-slate-800 text-emerald-400 font-mono text-[10px] px-1.5 py-0.5 rounded text-center">←</kbd>
                </div>
                <div>
                  <div className="font-bold text-emerald-400 text-xs">VISO (Nítido)</div>
                  <div className="text-[11px] text-slate-400">Marca como <strong className="text-emerald-400">Verde</strong></div>
                </div>
              </div>

              {/* Amarelo: K / ArrowDown */}
              <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-3 flex items-center gap-3">
                <div className="flex flex-col gap-1">
                  <kbd className="bg-amber-500 text-slate-950 font-mono font-bold text-sm px-2.5 py-0.5 rounded text-center shadow">K</kbd>
                  <kbd className="bg-slate-800 text-amber-400 font-mono text-[10px] px-1.5 py-0.5 rounded text-center">↓</kbd>
                </div>
                <div>
                  <div className="font-bold text-amber-400 text-xs">EMBAÇADO</div>
                  <div className="text-[11px] text-slate-400">Marca como <strong className="text-amber-400">Amarelo</strong></div>
                </div>
              </div>

              {/* Vermelho: O / ArrowRight */}
              <div className="bg-slate-900 border border-rose-500/30 rounded-xl p-3 flex items-center gap-3">
                <div className="flex flex-col gap-1">
                  <kbd className="bg-rose-600 text-white font-mono font-bold text-sm px-2.5 py-0.5 rounded text-center shadow">O</kbd>
                  <kbd className="bg-slate-800 text-rose-400 font-mono text-[10px] px-1.5 py-0.5 rounded text-center">→</kbd>
                </div>
                <div>
                  <div className="font-bold text-rose-400 text-xs">NÃO VISTO</div>
                  <div className="text-[11px] text-slate-400">Marca como <strong className="text-rose-400">Vermelho</strong></div>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 pt-1 flex items-center gap-2">
              <Target className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span><strong>Segunda Fase:</strong> As áreas marcadas em <strong className="text-amber-400">Amarelo (Embaçado)</strong> e <strong className="text-rose-400">Vermelho (Não Visto)</strong> serão contornadas com o quadrado azul de metade do tamanho para ajuste fino.</span>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-rose-600 hover:from-blue-500 hover:to-rose-500 text-white font-bold py-4 px-6 rounded-2xl shadow-xl shadow-blue-600/25 flex items-center justify-center gap-3 text-base tracking-wide transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Iniciar Mapeamento Visual Agora</span>
          </button>
        </form>
      </div>
    </div>
  );
}
