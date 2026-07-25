import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Pause, Play, X, Eye, Volume2, VolumeX, ArrowLeft, ArrowDown, ArrowRight, Sliders, CheckCircle2 } from 'lucide-react';
import RefinementModal from './RefinementModal';

// Audio tone synthesizer using Web Audio API
const playTone = (type = 'seen', duration = 0.08, enabled = true) => {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    
    // Frequency mapping: seen=660Hz (High/Good), blurry=493Hz (Mid), unseen=330Hz (Low)
    const freq = type === 'seen' ? 660 : type === 'blurry' ? 493 : 330;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    // Ignore audio errors
  }
};

export default function VisionTestCanvas({ patient, onCancel, onComplete }) {
  const gridSize = patient.gridSize || 10;
  
  // Phase state: 'stage1' (Primary scan), 'stage2' (Fine refinement Pass 1), 'stageN' (Refinement Pass 2, 3, 4...)
  const [phase, setPhase] = useState('stage1');
  const [isPaused, setIsPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showRefinementModal, setShowRefinementModal] = useState(false);
  const [showStage2Announcement, setShowStage2Announcement] = useState(false);
  const [refinementPass, setRefinementPass] = useState(1);

  // STAGE 1 Grid State: N x N array of cells
  const [primaryGrid, setPrimaryGrid] = useState(() => {
    const cells = [];
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        cells.push({
          id: `p_${r}_${c}`,
          row: r,
          col: c,
          status: 'untested'
        });
      }
    }
    return cells;
  });

  const [currentPrimaryIndex, setCurrentPrimaryIndex] = useState(0);

  // REFINEMENT QUEUE & COMPLETED SUB-CELLS FOR LIVE UPDATE
  // Item structure: { id, parentRow, parentCol, subRow, subCol, scale, status }
  const [refinementQueue, setRefinementQueue] = useState([]);
  const [completedSubCells, setCompletedSubCells] = useState([]);
  const [currentRefinementIndex, setCurrentRefinementIndex] = useState(0);

  const containerRef = useRef(null);

  // Finalize test and calculate metrics
  const finishTestNow = useCallback(() => {
    const totalPrimary = primaryGrid.length;
    const seenPrimary = primaryGrid.filter(c => c.status === 'seen').length;
    const blurryPrimary = primaryGrid.filter(c => c.status === 'blurry').length;
    const unseenPrimary = primaryGrid.filter(c => c.status === 'unseen').length;

    const seenPercentage = Math.round((seenPrimary / totalPrimary) * 100);
    const blurryPercentage = Math.round((blurryPrimary / totalPrimary) * 100);
    const unseenPercentage = 100 - (seenPercentage + blurryPercentage);

    const testData = {
      id: Date.now().toString(),
      date: new Date().toLocaleString('pt-BR'),
      patientName: patient.name,
      eye: patient.eye,
      gridSize,
      totalCells: totalPrimary,
      seenCells: seenPrimary,
      blurryCells: blurryPrimary,
      unseenCells: unseenPrimary,
      seenPercentage,
      blurryPercentage,
      unseenPercentage,
      refinementPasses: refinementPass,
      primaryGrid,
      refinementQueue: completedSubCells
    };

    onComplete(testData);
  }, [primaryGrid, patient, gridSize, refinementPass, completedSubCells, onComplete]);

  // STAGE 2: Refinement Pass 1 (Blue square scale = 50% of cell = 0.5)
  const initStage2 = useCallback((currentGrid) => {
    const targetCells = currentGrid.filter(c => c.status === 'unseen' || c.status === 'blurry');

    if (targetCells.length === 0) {
      setShowRefinementModal(true);
      return;
    }

    const queue = [];
    const step = 0.5; // Half size (50%)
    targetCells.forEach(cell => {
      for (let sr = 0; sr < 2; sr++) {
        for (let sc = 0; sc < 2; sc++) {
          queue.push({
            id: `sub_1_${cell.row}_${cell.col}_${sr}_${sc}`,
            parentRow: cell.row,
            parentCol: cell.col,
            subRow: sr * step,
            subCol: sc * step,
            scale: step,
            status: 'untested'
          });
        }
      }
    });

    setRefinementQueue(queue);
    setCurrentRefinementIndex(0);
    setRefinementPass(1);
    setPhase('stage2');
    setShowStage2Announcement(true);
  }, []);

  // STAGE N: Refinement Pass N (Blue square scale = (0.5)^N)
  const initStageN = useCallback(() => {
    const nextPass = refinementPass + 1;
    const nextScale = Math.pow(0.5, nextPass); // Pass 2 -> 0.25 (25%), Pass 3 -> 0.125 (12.5%), etc.
    const step = nextScale;

    // Filter sub-items from previous pass that were marked 'unseen' or 'blurry'
    const affectedItems = refinementQueue.filter(item => item.status === 'unseen' || item.status === 'blurry');

    if (affectedItems.length === 0) {
      finishTestNow();
      return;
    }

    const nextQueue = [];
    affectedItems.forEach(item => {
      for (let sr = 0; sr < 2; sr++) {
        for (let sc = 0; sc < 2; sc++) {
          nextQueue.push({
            id: `sub_${nextPass}_${item.parentRow}_${item.parentCol}_${item.subRow + sr * step}_${item.subCol + sc * step}`,
            parentRow: item.parentRow,
            parentCol: item.parentCol,
            subRow: item.subRow + sr * step,
            subCol: item.subCol + sc * step,
            scale: nextScale,
            status: 'untested'
          });
        }
      }
    });

    setRefinementQueue(nextQueue);
    setCurrentRefinementIndex(0);
    setRefinementPass(nextPass);
    setPhase('stageN');
    setShowStage2Announcement(true);
    setShowRefinementModal(false);
  }, [refinementPass, refinementQueue, finishTestNow]);

  // Handle Response ('seen' [Verde], 'blurry' [Amarelo], 'unseen' [Vermelho])
  const handleResponse = useCallback((statusType) => {
    if (isPaused || showRefinementModal) return;

    if (showStage2Announcement) {
      setShowStage2Announcement(false);
    }

    playTone(statusType, 0.08, soundEnabled);

    if (phase === 'stage1') {
      setPrimaryGrid(prev => {
        const updated = [...prev];
        if (updated[currentPrimaryIndex]) {
          updated[currentPrimaryIndex] = {
            ...updated[currentPrimaryIndex],
            status: statusType
          };
        }
        return updated;
      });

      const nextIndex = currentPrimaryIndex + 1;
      if (nextIndex < primaryGrid.length) {
        setCurrentPrimaryIndex(nextIndex);
      } else {
        // Stage 1 completed! Move to Stage 2
        setPrimaryGrid(latestGrid => {
          initStage2(latestGrid);
          return latestGrid;
        });
      }
    } else if (phase === 'stage2' || phase === 'stageN') {
      if (refinementQueue.length > 0 && currentRefinementIndex < refinementQueue.length) {
        const currentItem = refinementQueue[currentRefinementIndex];
        const updatedItem = { ...currentItem, status: statusType };

        // Update refinement queue
        const updatedQueue = [...refinementQueue];
        updatedQueue[currentRefinementIndex] = updatedItem;
        setRefinementQueue(updatedQueue);

        // LIVE UPDATE: Record answered sub-cell
        setCompletedSubCells(prev => {
          const filtered = prev.filter(c => c.id !== updatedItem.id);
          return [...filtered, updatedItem];
        });

        const nextRefIndex = currentRefinementIndex + 1;
        if (nextRefIndex < refinementQueue.length) {
          setCurrentRefinementIndex(nextRefIndex);
        } else {
          // Refinement pass finished! Prompt user to refine further or finish
          setShowRefinementModal(true);
        }
      }
    }
  }, [isPaused, showRefinementModal, showStage2Announcement, soundEnabled, phase, currentPrimaryIndex, primaryGrid.length, initStage2, refinementQueue, currentRefinementIndex]);

  // Keyboard Event Listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      
      if (key === 'm' || key === 'arrowleft' || key === 's') {
        e.preventDefault();
        handleResponse('seen');
      } else if (key === 'k' || key === 'arrowdown') {
        e.preventDefault();
        handleResponse('blurry');
      } else if (key === 'o' || key === 'arrowright' || key === 'n') {
        e.preventDefault();
        handleResponse('unseen');
      } else if (key === ' ') {
        e.preventDefault();
        setIsPaused(prev => !prev);
      } else if (key === 'escape') {
        e.preventDefault();
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleResponse, onCancel]);

  // Progress calculations
  const totalSteps = phase === 'stage1' ? primaryGrid.length : refinementQueue.length;
  const currentStep = phase === 'stage1' ? currentPrimaryIndex + 1 : currentRefinementIndex + 1;
  const progressPercent = Math.min(100, Math.round((currentStep / Math.max(1, totalSteps)) * 100));

  const activePrimaryCell = phase === 'stage1' ? primaryGrid[currentPrimaryIndex] : null;
  const activeRefinementCell = (phase === 'stage2' || phase === 'stageN') ? refinementQueue[currentRefinementIndex] : null;

  // Active target square scale percentage for display
  const currentScalePct = phase === 'stage1' ? 100 : Math.round(100 * Math.pow(0.5, refinementPass));

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-between select-none relative overflow-hidden">
      
      {/* CENTRAL STAGE ANNOUNCEMENT MODAL FOR REFINEMENT PASSES */}
      {showStage2Announcement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-blue-500/50 rounded-3xl max-w-lg w-full p-8 shadow-2xl space-y-6 text-center relative overflow-hidden">
            <div className="w-16 h-16 rounded-2xl bg-blue-600/20 border border-blue-500 text-blue-400 flex items-center justify-center mx-auto shadow-inner">
              <Sliders className="w-8 h-8 animate-pulse" />
            </div>

            <div className="space-y-2">
              <span className="text-xs uppercase tracking-widest font-extrabold text-blue-400 bg-blue-500/10 px-3.5 py-1 rounded-full border border-blue-500/20">
                Mudança para a Fase {1 + (phase === 'stage1' ? 0 : refinementPass)}
              </span>
              <h3 className="text-2xl font-extrabold text-white">
                {refinementPass === 1 ? 'Iniciando a Segunda Fase!' : `Iniciando a Fase ${1 + refinementPass}!`}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                O <strong className="text-blue-400">marcador azul reduziu para {currentScalePct}% do tamanho</strong> (com borda de precisão, halo amarelo 60% e ponto roxo central) para contornar e refinar detalhadamente as áreas marcadas em <strong className="text-amber-400">Amarelo (Embaçado)</strong> e <strong className="text-rose-400">Vermelho (Não Visto)</strong>.
              </p>
            </div>

            <button
              onClick={() => setShowStage2Announcement(false)}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-6 rounded-2xl shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2 text-base transition-all transform hover:scale-[1.02] active:scale-100"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Entendi, Começar Fase {1 + (phase === 'stage1' ? 0 : refinementPass)}</span>
            </button>
          </div>
        </div>
      )}

      {/* Refinement Confirmation Modal */}
      {showRefinementModal && (
        <RefinementModal
          refinementPass={refinementPass}
          onContinue={() => {
            setShowRefinementModal(false);
            initStageN();
          }}
          onFinish={finishTestNow}
        />
      )}

      {/* TOP CONTROL & PROGRESS BAR */}
      <div className="bg-slate-900/90 border-b border-slate-800 backdrop-blur-md px-4 py-3 z-30 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs">
            <Eye className="w-4 h-4 text-blue-400" />
            <span className="text-slate-400">Olho:</span>
            <strong className="text-white uppercase">{patient.eye === 'OD' ? 'Direito (OD)' : 'Esquerdo (OE)'}</strong>
          </div>

          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs">
            <span className="text-slate-400">Etapa:</span>
            <strong className="text-blue-400">
              {phase === 'stage1' 
                ? 'Fase 1 - Varredura Primária (100%)' 
                : `Fase ${1 + refinementPass} - Ajuste Fino (${currentScalePct}% do tamanho)`}
            </strong>
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-3 w-full sm:w-auto max-w-xs">
          <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs font-mono text-slate-400 whitespace-nowrap">
            {currentStep}/{totalSteps}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 rounded-lg bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-300 transition-colors"
            title="Alternar Som"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-blue-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          <button
            onClick={() => setIsPaused(!isPaused)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-colors"
          >
            {isPaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5 text-amber-400" />}
            <span>{isPaused ? 'Continuar' : 'Pausar'}</span>
          </button>

          <button
            onClick={onCancel}
            className="p-2 rounded-lg bg-slate-950 border border-slate-800 hover:bg-rose-950/50 hover:border-rose-800 text-slate-400 hover:text-rose-400 transition-colors"
            title="Sair do Teste"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* MAIN TEST ARENA: TELA TODA BRANCA NO MEIO COM CRUZ VERMELHA NEON */}
      <div 
        ref={containerRef}
        className="flex-1 bg-white relative flex items-center justify-center p-4 min-h-[500px] overflow-hidden"
      >
        {/* Paused Overlay */}
        {isPaused && (
          <div className="absolute inset-0 z-40 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center text-white p-6">
            <Pause className="w-16 h-16 text-amber-400 mb-4 animate-bounce" />
            <h3 className="text-2xl font-bold mb-2">Teste Pausado</h3>
            <p className="text-sm text-slate-400 mb-6 text-center max-w-sm">
              Descanse os olhos. Quando estiver pronto, clique abaixo ou pressione a barra de **Espaço** para retomar.
            </p>
            <button
              onClick={() => setIsPaused(false)}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-blue-600/40 transition-all"
            >
              Retomar Teste
            </button>
          </div>
        )}

        {/* CENTRAL FIXATION POINT: CRUZ VERMELHA NEON */}
        <div className="absolute z-20 pointer-events-none flex items-center justify-center">
          <div className="neon-cross" />
        </div>

        {/* GRID MAP AREA */}
        <div className="w-full max-w-2xl aspect-square border-2 border-slate-200/60 rounded-xl relative shadow-inner bg-white overflow-hidden">

          {/* Render Primary Grid Base Layer */}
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
              const isUnseen = cell.status === 'unseen';

              return (
                <div
                  key={cell.id}
                  className={`border border-slate-100/40 transition-colors ${
                    isSeen
                      ? 'bg-emerald-500/80'
                      : isBlurry
                      ? 'bg-amber-400/90'
                      : isUnseen
                      ? 'bg-rose-500/80'
                      : 'bg-transparent'
                  }`}
                />
              );
            })}

            {/* LIVE RENDER OF COMPLETED REFINEMENT SUB-CELLS (ON TOP OF PRIMARY BASE) */}
            {completedSubCells.map(item => {
              if (item.status === 'untested') return null;
              const isSeen = item.status === 'seen';
              const isBlurry = item.status === 'blurry';

              return (
                <div
                  key={item.id}
                  className={`absolute border border-slate-900/20 pointer-events-none transition-colors z-10 ${
                    isSeen
                      ? 'bg-emerald-500'
                      : isBlurry
                      ? 'bg-amber-400'
                      : 'bg-rose-500'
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

            {/* ACTIVE MARCADOR AZUL + HALO AMARELO 60% + PONTO ROXO CENTRAL (STAGE 1) */}
            {phase === 'stage1' && activePrimaryCell && !isPaused && (
              <div
                className="absolute border-2 border-blue-500 bg-blue-500/10 rounded-sm shadow-blueGlow z-20 flex items-center justify-center transition-all duration-75 p-0.5"
                style={{
                  left: `${(activePrimaryCell.col / gridSize) * 100}%`,
                  top: `${(activePrimaryCell.row / gridSize) * 100}%`,
                  width: `${(1 / gridSize) * 100}%`,
                  height: `${(1 / gridSize) * 100}%`
                }}
              >
                {/* CIRCLE TARGET: 60% YELLOW HALO + PURPLE CENTER DOT */}
                <div className="w-[72%] h-[72%] rounded-full bg-amber-400/60 border border-amber-300 flex items-center justify-center shadow-md animate-pulse">
                  <div className="w-[45%] h-[45%] rounded-full bg-purple-600 border border-purple-300 shadow-[0_0_8px_#a855f7]" />
                </div>
              </div>
            )}

            {/* ACTIVE MARCADOR AZUL + HALO AMARELO 60% + PONTO ROXO CENTRAL (REFINEMENT PASSES STAGE 2, STAGE N) */}
            {(phase === 'stage2' || phase === 'stageN') && activeRefinementCell && !isPaused && (
              <div
                className="absolute border-2 border-blue-500 bg-blue-500/10 rounded-sm shadow-blueGlow z-30 flex items-center justify-center transition-all duration-75 p-0.5"
                style={{
                  left: `${((activeRefinementCell.parentCol + activeRefinementCell.subCol) / gridSize) * 100}%`,
                  top: `${((activeRefinementCell.parentRow + activeRefinementCell.subRow) / gridSize) * 100}%`,
                  width: `${(activeRefinementCell.scale / gridSize) * 100}%`,
                  height: `${(activeRefinementCell.scale / gridSize) * 100}%`
                }}
              >
                {/* CIRCLE TARGET: 60% YELLOW HALO + PURPLE CENTER DOT */}
                <div className="w-[75%] h-[75%] rounded-full bg-amber-400/60 border border-amber-300 flex items-center justify-center shadow-md animate-pulse">
                  <div className="w-[50%] h-[50%] rounded-full bg-purple-600 border border-purple-300 shadow-[0_0_6px_#a855f7]" />
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* BOTTOM CONTROLS & KEYBOARD GUIDANCE */}
      <div className="bg-slate-900 border-t border-slate-800 p-4 z-30">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Key Hints */}
          <div className="text-xs text-slate-400 flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5">
              <kbd className="bg-slate-800 text-white font-mono px-2 py-0.5 rounded border border-slate-700 font-bold">M</kbd>
              <kbd className="bg-slate-800 text-emerald-400 font-mono px-1.5 py-0.5 rounded border border-slate-700">←</kbd>
              <span>= Visto (Verde)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="bg-slate-800 text-white font-mono px-2 py-0.5 rounded border border-slate-700 font-bold">K</kbd>
              <kbd className="bg-slate-800 text-amber-400 font-mono px-1.5 py-0.5 rounded border border-slate-700">↓</kbd>
              <span>= Embaçado (Amarelo)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="bg-slate-800 text-white font-mono px-2 py-0.5 rounded border border-slate-700 font-bold">O</kbd>
              <kbd className="bg-slate-800 text-rose-400 font-mono px-1.5 py-0.5 rounded border border-slate-700">→</kbd>
              <span>= Não visto (Vermelho)</span>
            </span>
          </div>

          {/* Interactive Screen Buttons */}
          <div className="grid grid-cols-3 gap-2 w-full md:w-auto">
            {/* GREEN BUTTON: M / ← (VISO) */}
            <button
              onClick={() => handleResponse('seen')}
              disabled={isPaused}
              className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <ArrowLeft className="w-4 h-4 stroke-[3]" />
              <div className="text-left">
                <div className="text-[10px] uppercase font-extrabold tracking-wide">M / ←</div>
                <div className="text-xs font-semibold">VISO (Verde)</div>
              </div>
            </button>

            {/* YELLOW BUTTON: K / ↓ (EMBAÇADO) */}
            <button
              onClick={() => handleResponse('blurry')}
              disabled={isPaused}
              className="bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold py-3 px-4 rounded-xl shadow-lg shadow-amber-500/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <ArrowDown className="w-4 h-4 stroke-[3]" />
              <div className="text-left">
                <div className="text-[10px] uppercase font-extrabold tracking-wide">K / ↓</div>
                <div className="text-xs font-semibold">EMBAÇADO (Amarelo)</div>
              </div>
            </button>

            {/* RED BUTTON: O / → (NÃO VISTO) */}
            <button
              onClick={() => handleResponse('unseen')}
              disabled={isPaused}
              className="bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <ArrowRight className="w-4 h-4 stroke-[3]" />
              <div className="text-left">
                <div className="text-[10px] uppercase font-extrabold tracking-wide">O / →</div>
                <div className="text-xs font-semibold">NÃO VISTO (Vermelho)</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
