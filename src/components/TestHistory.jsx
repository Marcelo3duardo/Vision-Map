import React, { useState, useEffect } from 'react';
import { History, Eye, Calendar, User, Trash2, ArrowRight, Search, AlertCircle, Check, X } from 'lucide-react';
import { getHistory, deleteTestResult, clearAllHistory } from '../utils/storage';

export default function TestHistory({ onSelectTest, onStartNew, onHistoryChange }) {
  const [history, setHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEye, setSelectedEye] = useState('ALL');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const executeDelete = (id, e) => {
    e.stopPropagation();
    const updated = deleteTestResult(id);
    setHistory(updated);
    setConfirmDeleteId(null);
    if (onHistoryChange) onHistoryChange();
  };

  const executeClearAll = () => {
    clearAllHistory();
    setHistory([]);
    setConfirmClearAll(false);
    if (onHistoryChange) onHistoryChange();
  };

  // Filter items
  const filteredHistory = history.filter(item => {
    const matchesName = item.patientName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEye = selectedEye === 'ALL' || item.eye === selectedEye;
    return matchesName && matchesEye;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <History className="w-8 h-8 text-blue-400" />
            <span>Histórico de Testes ({history.length})</span>
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Acompanhe a evolução do seu campo visual ao longo do tempo.
          </p>
        </div>

        {history.length > 0 && (
          <div>
            {!confirmClearAll ? (
              <button
                onClick={() => setConfirmClearAll(true)}
                className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1.5 px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-xl transition-colors font-semibold"
              >
                <Trash2 className="w-4 h-4" />
                <span>Apagar Todo o Histórico</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-rose-950/80 border border-rose-600 rounded-xl p-1.5 animate-fadeIn">
                <span className="text-xs text-rose-200 font-bold px-2">Tem certeza?</span>
                <button
                  onClick={executeClearAll}
                  className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-3 py-1 rounded-lg text-xs transition-colors"
                >
                  Sim, Apagar Tudo
                </button>
                <button
                  onClick={() => setConfirmClearAll(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-1 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* FILTERS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Search input */}
        <div className="sm:col-span-2 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome do paciente..."
            className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder-slate-500 outline-none transition-colors"
          />
        </div>

        {/* Eye Filter */}
        <div className="flex rounded-xl bg-slate-900 border border-slate-800 p-1">
          {[
            { id: 'ALL', label: 'Todos' },
            { id: 'OD', label: 'Olho Dir. (OD)' },
            { id: 'OE', label: 'Olho Esq. (OE)' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedEye(tab.id)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedEye === tab.id
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* HISTORY LIST */}
      {filteredHistory.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-800 text-slate-500 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Nenhum teste encontrado</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              {history.length === 0
                ? 'Você ainda não realizou nenhum teste de campo visual. Inicie um novo teste para registrar seu histórico.'
                : 'Nenhum resultado corresponde aos filtros selecionados.'}
            </p>
          </div>
          <button
            onClick={onStartNew}
            className="bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-6 rounded-xl shadow-lg shadow-blue-600/30 text-sm transition-all"
          >
            Iniciar Primeiro Teste
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredHistory.map((item) => {
            const isConfirmingThis = String(confirmDeleteId) === String(item.id);

            return (
              <div
                key={item.id}
                onClick={() => onSelectTest(item)}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg transition-all hover:shadow-xl cursor-pointer group space-y-4 relative"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-blue-400" /> {item.patientName}
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                        item.eye === 'OD' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                      }`}>
                        Olho {item.eye}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-500" /> {item.date}
                    </div>
                  </div>

                  {/* INLINE CONFIRMATION DELETE BUTTON */}
                  {!isConfirmingThis ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteId(item.id);
                      }}
                      className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors border border-rose-500/20 hover:border-rose-500/40"
                      title="Excluir do histórico"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <div 
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1 bg-rose-950 border border-rose-600 rounded-xl p-1 animate-fadeIn"
                    >
                      <span className="text-[10px] text-rose-200 font-bold px-1">Excluir?</span>
                      <button
                        onClick={(e) => executeDelete(item.id, e)}
                        className="bg-rose-600 hover:bg-rose-500 text-white font-bold p-1 rounded-lg text-xs transition-colors"
                        title="Confirmar Exclusão"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteId(null);
                        }}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-1 rounded-lg transition-colors"
                        title="Cancelar"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Progress summary bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-emerald-400">Viso: {item.seenPercentage || 0}%</span>
                    <span className="text-amber-400">Embaçado: {item.blurryPercentage || 0}%</span>
                    <span className="text-rose-400">Cego: {item.unseenPercentage || 0}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden flex border border-slate-800">
                    <div className="bg-emerald-500 h-full" style={{ width: `${item.seenPercentage || 0}%` }} title="Viso (Verde)" />
                    <div className="bg-amber-400 h-full" style={{ width: `${item.blurryPercentage || 0}%` }} title="Embaçado (Amarelo)" />
                    <div className="bg-rose-500 h-full" style={{ width: `${item.unseenPercentage || 0}%` }} title="Não Visto (Vermelho)" />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/80">
                  <span>Grade {item.gridSize}x{item.gridSize} ({item.refinementPasses || 1} refinamento)</span>
                  <span className="text-blue-400 font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Ver Relatório <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
