import React from 'react';
import { Eye, History, PlusCircle, Layers, CheckSquare, Square } from 'lucide-react';
import { getHistory } from '../utils/storage';

export default function Header({ activeTab, setActiveTab, currentPatient, showFocusGuide, setShowFocusGuide }) {
  const historyCount = getHistory().length;

  return (
    <header className="bg-slate-950/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand */}
        <div 
          onClick={() => setActiveTab('new')} 
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-rose-500 p-0.5 shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Eye className="w-5 h-5 text-blue-400 group-hover:text-rose-400 transition-colors" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-lg tracking-tight text-white">MAP DE VISÃO</h1>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                Campimetria
              </span>
            </div>
            <p className="text-xs text-slate-400">Teste de Mapeamento do Campo Visual</p>
          </div>
        </div>

        {/* Current Active Patient Badge & Focus Guide Toggle */}
        <div className="flex items-center gap-3">
          {currentPatient?.name && activeTab === 'test' && (
            <div className="hidden md:flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-full px-4 py-1.5 text-xs text-slate-300">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>Paciente: <strong className="text-white font-semibold">{currentPatient.name}</strong></span>
              <span className="text-slate-600">•</span>
              <span className="text-blue-400 font-semibold uppercase">Olho {currentPatient.eye === 'OD' ? 'Direito (OD)' : 'Esquerdo (OE)'}</span>
            </div>
          )}

          {/* TOGGLE: GUIA DE FOCO FISIOLÓGICO (ESCALA DE CINZA) */}
          <button
            type="button"
            onClick={() => setShowFocusGuide && setShowFocusGuide(!showFocusGuide)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              showFocusGuide
                ? 'bg-slate-800 border-slate-600 text-slate-100 shadow-md ring-1 ring-slate-500'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Exibir/Ocultar a divisão de zonas fisiológicas (Foveal, Parafoveal, Periférico) em escala de cinza"
          >
            {showFocusGuide ? (
              <CheckSquare className="w-4 h-4 text-slate-200" />
            ) : (
              <Square className="w-4 h-4 text-slate-500" />
            )}
            <span className="hidden sm:inline">Guia de Foco Fisiológico</span>
          </button>
        </div>

        {/* Navigation buttons */}
        <nav className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('new')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'new' || activeTab === 'test'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Novo Teste</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all relative ${
              activeTab === 'history'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Histórico</span>
            {historyCount > 0 && (
              <span className="ml-1 px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded-full text-xs font-bold border border-blue-400/30">
                {historyCount}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
