import React from 'react';
import { HelpCircle, RefreshCw, CheckCircle2, Sliders, ArrowRight } from 'lucide-react';

export default function RefinementModal({ refinementPass, onContinue, onFinish }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 text-center relative overflow-hidden">
        {/* Glow decoration */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto shadow-inner">
          <Sliders className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase tracking-widest font-bold text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
            Ajuste Fino - Etapa {1 + refinementPass} Concluída
          </span>
          <h3 className="text-2xl font-extrabold text-white">Refinar Silhueta do Campo Visual?</h3>
          <p className="text-sm text-slate-300">
            Deseja continuar este processo de refinamento para melhorar ainda mais o contorno e a silhueta das áreas afetadas no seu mapa de visão?
          </p>
        </div>

        <div className="bg-slate-950/90 rounded-2xl p-4 border border-slate-800 text-left text-xs space-y-2">
          <div className="font-semibold text-slate-200 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-amber-400" />
            O que acontece ao continuar?
          </div>
          <p className="text-slate-400 leading-relaxed">
            O sistema irá reduzir novamente o tamanho do quadrado azul marcador para realizar uma varredura de altíssima precisão apenas nas bordas das zonas vermelhas.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {/* Button Continue */}
          <button
            onClick={onContinue}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 text-sm transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Sim, Refinar Mais</span>
          </button>

          {/* Button Finish */}
          <button
            onClick={onFinish}
            className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-3.5 px-4 rounded-xl border border-slate-700 flex items-center justify-center gap-2 text-sm transition-all"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Não, Finalizar Teste</span>
          </button>
        </div>
      </div>
    </div>
  );
}
