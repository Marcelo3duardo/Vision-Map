import React, { useState, useRef } from 'react';
import { Save, RotateCcw, CheckCircle2, AlertTriangle, Eye, Calendar, User, Download, History, Sparkles, Image as ImageIcon, Trash2, Check, X, ShieldAlert, Activity, Award, Compass } from 'lucide-react';
import { toPng } from 'html-to-image';
import { deleteTestResult } from '../utils/storage';

export default function TestResults({ testData, onRestart, onViewHistory, onDeleteTest }) {
  const [isExporting, setIsExporting] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const reportRef = useRef(null);

  const {
    id,
    patientName,
    eye,
    date,
    seenPercentage = 0,
    blurryPercentage = 0,
    unseenPercentage = 0,
    vfiScore = 95,
    z1Preserved = 100,
    z2Preserved = 95,
    z3Preserved = 90,
    seenCells = 0,
    blurryCells = 0,
    unseenCells = 0,
    totalCells = 100,
    gridSize = 10,
    primaryGrid = [],
    refinementQueue = [],
    refinementPasses = 1,
    blindSpotTrapsTotal = 0,
    blindSpotLosses = 0,
    fixationAlert = false,
    calibration = null
  } = testData;

  // Download Report as PNG Image
  const handleDownloadImage = async () => {
    if (!reportRef.current) return;
    try {
      setIsExporting(true);
      const dataUrl = await toPng(reportRef.current, { cacheBust: true, quality: 0.95 });
      const link = document.createElement('a');
      const sanitizedName = (patientName || 'Paciente').replace(/\s+/g, '_');
      const sanitizedDate = (date || 'data').replace(/[/:\s]/g, '-');
      link.download = `Mapa_Visao_${sanitizedName}_${eye}_${sanitizedDate}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Erro ao gerar imagem PNG do relatório:', err);
      alert('Não foi possível gerar a imagem automaticamente. Você pode usar a opção de imprimir (Ctrl+P) ou salvar página.');
    } finally {
      setIsExporting(false);
    }
  };

  const executeDelete = () => {
    deleteTestResult(id);
    if (onDeleteTest) {
      onDeleteTest();
    } else {
      onViewHistory();
    }
  };

  // Determine clinical classification based on VFI weighted score
  const getVfiStatus = (vfi) => {
    if (vfi >= 90) return { label: 'Campo Visual Fisiológico Conservado Normal', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' };
    if (vfi >= 75) return { label: 'Desfoque Periférico Fisiológico / Ligeira Redução', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' };
    if (vfi >= 50) return { label: 'Escotoma Parcial Detectado', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30' };
    return { label: 'Perda Significativa de Campo Visual', color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/30' };
  };

  const vfiStatus = getVfiStatus(vfiScore);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      
      {/* EXPORTABLE REPORT CONTAINER */}
      <div ref={reportRef} className="space-y-6 bg-slate-950 p-2 rounded-3xl">
        
        {/* HEADER CARD */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" /> Laudo de Campimetria Fisiológica VFI
              </span>
              <span className="text-slate-500">•</span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> {date}
              </span>
            </div>

            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Resultado do Teste de Visão
            </h2>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-slate-300">
              <span className="flex items-center gap-1.5 font-semibold text-white">
                <User className="w-4 h-4 text-blue-400" /> {patientName}
              </span>
              <span className="text-slate-600">|</span>
              <span className="flex items-center gap-1.5 font-semibold text-blue-400">
                <Eye className="w-4 h-4" /> Olho {eye === 'OD' ? 'Direito (OD)' : 'Esquerdo (OE)'}
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-xs text-slate-400">
                {refinementPasses} Ciclo(s) de Ajuste Fino
              </span>
              {calibration && (
                <>
                  <span className="text-slate-600">|</span>
                  <span className="text-xs text-blue-300 font-mono">Calibrado 12 x 12 cm</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400 text-xs font-semibold shadow-inner">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Salvo no Histórico</span>
            </div>

            {!showConfirmDelete ? (
              <button
                onClick={() => setShowConfirmDelete(true)}
                className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-2xl transition-colors"
                title="Excluir este teste"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5 bg-rose-950 border border-rose-600 rounded-2xl p-1.5 animate-fadeIn">
                <span className="text-xs text-rose-200 font-bold px-2">Excluir?</span>
                <button
                  onClick={executeDelete}
                  className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-3 py-1 rounded-xl text-xs transition-colors"
                >
                  Sim
                </button>
                <button
                  onClick={() => setShowConfirmDelete(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-1 rounded-xl transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* FIXATION LOSS ALERT BANNER (BLIND SPOT TRAP RESULT) */}
        {fixationAlert ? (
          <div className="bg-rose-950/90 border border-rose-600 rounded-2xl p-5 text-rose-200 text-xs space-y-2 animate-fadeIn">
            <div className="font-bold text-sm text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
              Atenção: Possível Movimentação do Olhar Identificada durante o Teste
            </div>
            <p className="leading-relaxed">
              O sistema projetou estímulos de controle na região do seu <strong>Ponto Cego Fisiológico (Mancha de Mariotte)</strong>. Você respondeu "Nítido (Verde)" em {blindSpotLosses} ocasião(ões) no ponto cego ({blindSpotLosses}/{blindSpotTrapsTotal} armadilhas). Isso indica que seus olhos se moveram do ponto de fixação central durante o exame.
            </p>
          </div>
        ) : (
          <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-2xl p-4 text-emerald-300 text-xs flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <strong className="text-white">Fixação do Olhar Validada:</strong> Excelente estabilidade do olhar mantida na cruz central durante todo o exame ({blindSpotLosses}/{blindSpotTrapsTotal} perdas no ponto cego).
            </div>
          </div>
        )}

        {/* CLINICAL VFI SCORE & PHYSIOLOGICAL ZONE BREAKDOWN */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Main VFI Score Card */}
          <div className="bg-slate-900 border border-blue-500/40 rounded-2xl p-5 space-y-2 md:col-span-1 shadow-lg relative overflow-hidden">
            <div className="text-xs text-blue-400 font-extrabold uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-4 h-4" /> VFI Fisiológico
            </div>
            <div className="text-4xl font-black text-white">{vfiScore}%</div>
            <div className={`text-xs font-bold pt-1 ${vfiStatus.color}`}>{vfiStatus.label}</div>
            <p className="text-[10px] text-slate-400 leading-tight pt-1">
              Índice de Campo Visual ponderado pela densidade foveal vs periférica.
            </p>
          </div>

          {/* Zone 1: Foveal */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold uppercase">
              <span>Zona 1 (Foveal 0°-3°)</span>
              <span className="text-emerald-400 font-bold">{z1Preserved}%</span>
            </div>
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
              <div className="bg-emerald-500 h-full" style={{ width: `${z1Preserved}%` }} />
            </div>
            <p className="text-[10px] text-slate-400">Nitidez central de detalhes e leitura</p>
          </div>

          {/* Zone 2: Parafoveal */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold uppercase">
              <span>Zona 2 (Parafoveal 3°-6°)</span>
              <span className="text-amber-400 font-bold">{z2Preserved}%</span>
            </div>
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
              <div className="bg-amber-400 h-full" style={{ width: `${z2Preserved}%` }} />
            </div>
            <p className="text-[10px] text-slate-400">Visão de transição intermediária</p>
          </div>

          {/* Zone 3: Peripheral */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold uppercase">
              <span>Zona 3 (Periférica 6°-12°+)</span>
              <span className="text-indigo-400 font-bold">{z3Preserved}%</span>
            </div>
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
              <div className="bg-indigo-500 h-full" style={{ width: `${z3Preserved}%` }} />
            </div>
            <p className="text-[10px] text-slate-400">Detecção periférica (Desfoque é normal)</p>
          </div>
        </div>

        {/* VISUAL FIELD MAP RENDERER */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-white">Mapa Topográfico do Campo Visual</h3>
              <p className="text-xs text-slate-400">
                Verde = Nítido | Amarelo = Embaçado | Vermelho = Não Visto
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-emerald-500 border border-emerald-400"></span>
                <span className="text-slate-300">Viso (Nítido)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-amber-400 border border-amber-300"></span>
                <span className="text-slate-300">Embaçado</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-rose-500 border border-rose-400"></span>
                <span className="text-slate-300">Não Visto</span>
              </div>
            </div>
          </div>

          {/* Canvas Display */}
          <div className="flex justify-center py-4">
            <div className="w-full max-w-md aspect-square bg-white border-2 border-slate-700 rounded-2xl relative shadow-2xl p-2 overflow-hidden">
              {/* Center Neon Cross */}
              <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center">
                <div className="w-4 h-4 relative">
                  <div className="absolute left-1.5 top-0 w-1 h-4 bg-rose-600 rounded-full" />
                  <div className="absolute top-1.5 left-0 w-4 h-1 bg-rose-600 rounded-full" />
                </div>
              </div>

              {/* Grid Cells */}
              <div
                className="grid h-full w-full relative"
                style={{
                  gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`
                }}
              >
                {primaryGrid.map((cell) => {
                  const isSeen = cell.status === 'seen';
                  const isBlurry = cell.status === 'blurry';

                  return (
                    <div
                      key={cell.id}
                      className={`border border-slate-200/50 relative ${
                        isSeen
                          ? 'bg-emerald-500'
                          : isBlurry
                          ? 'bg-amber-400'
                          : 'bg-rose-500'
                      }`}
                    />
                  );
                })}

                {/* RENDER ALL COMPLETED REFINEMENT SUB-QUADRANTS */}
                {refinementQueue.map((item) => {
                  if (item.status === 'untested') return null;
                  const isSeen = item.status === 'seen';
                  const isBlurry = item.status === 'blurry';

                  return (
                    <div
                      key={item.id}
                      className={`absolute border border-white/20 z-10 ${
                        isSeen
                          ? 'bg-emerald-400'
                          : isBlurry
                          ? 'bg-amber-300'
                          : 'bg-rose-600'
                      }`}
                      style={{
                        left: `${((item.parentCol + item.subCol) / gridSize) * 100}%`,
                        top: `${((item.parentRow + item.subRow) / gridSize) * 100}%`,
                        width: `${(item.scale / gridSize) * 100}%`,
                        height: `${(item.scale / gridSize) * 100}%`
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ACTION BUTTONS & EXPORT CONTROLS */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
        <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-400" />
          Opções de Salvamento e Histórico:
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {/* BUTTON 1: DOWNLOAD PNG IMAGE */}
          <button
            onClick={handleDownloadImage}
            disabled={isExporting}
            className="sm:col-span-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-rose-600 hover:from-blue-500 hover:to-rose-500 text-white font-bold py-4 px-6 rounded-2xl shadow-xl shadow-blue-600/20 flex items-center justify-center gap-3 text-sm transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
          >
            <ImageIcon className="w-5 h-5" />
            <span>{isExporting ? 'Gerando Imagem...' : '📷 Baixar Imagem do Mapa (PNG)'}</span>
          </button>

          {/* BUTTON 2: VIEW FULL HISTORY */}
          <button
            onClick={onViewHistory}
            className="bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 px-4 rounded-2xl border border-slate-700 shadow-lg flex items-center justify-center gap-2 text-xs sm:text-sm transition-all"
          >
            <History className="w-4 h-4 text-blue-400" />
            <span>📋 Ver Histórico</span>
          </button>

          {/* BUTTON 3: START NEW TEST */}
          <button
            onClick={onRestart}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-4 px-4 rounded-2xl border border-slate-700 flex items-center justify-center gap-2 text-xs sm:text-sm transition-all"
          >
            <RotateCcw className="w-4 h-4 text-emerald-400" />
            <span>Novo Teste</span>
          </button>
        </div>
      </div>
    </div>
  );
}
