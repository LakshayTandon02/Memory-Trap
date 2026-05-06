/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Circle, 
  Square, 
  Triangle, 
  Star, 
  Diamond, 
  Hexagon, 
  Heart, 
  RefreshCw,
  Trophy,
  Brain,
  Zap,
  AlertCircle
} from 'lucide-react';
import { 
  GameItem, 
  GameStatus, 
  RuleSet, 
  OrderRule, 
  FocusRule, 
  FilterRule,
  Shape,
  Color
} from './types';
import { 
  COLORS, 
  SHAPES, 
  ALL_COLORS, 
  RULES, 
  FUNNY_MESSAGES 
} from './constants';

// --- Components ---

const ShapeIcon = ({ shape, color, size = 32, className = "" }: { shape: Shape, color: Color, size?: number, className?: string }) => {
  const IconProps = { size, color: COLORS[color], className };
  switch (shape) {
    case 'circle': return <Circle {...IconProps} fill={COLORS[color]} fillOpacity={0.2} />;
    case 'square': return <Square {...IconProps} fill={COLORS[color]} fillOpacity={0.2} />;
    case 'triangle': return <Triangle {...IconProps} fill={COLORS[color]} fillOpacity={0.2} />;
    case 'star': return <Star {...IconProps} fill={COLORS[color]} fillOpacity={0.2} />;
    case 'diamond': return <Diamond {...IconProps} fill={COLORS[color]} fillOpacity={0.2} />;
    case 'hexagon': return <Hexagon {...IconProps} fill={COLORS[color]} fillOpacity={0.2} />;
    default: return null;
  }
};

export default function App() {
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<GameStatus>(GameStatus.Idle);
  const [sequence, setSequence] = useState<GameItem[]>([]);
  const [userSequence, setUserSequence] = useState<string[]>([]);
  const [currentRule, setCurrentRule] = useState<RuleSet>(RULES[0]);
  const [showingIndex, setShowingIndex] = useState(-1);
  const [lastMessage, setLastMessage] = useState("");

  // --- Helpers ---

  const generateSequence = useCallback((len: number) => {
    const newSeq: GameItem[] = [];
    for (let i = 0; i < len; i++) {
      newSeq.push({
        id: Math.random().toString(36).substr(2, 9),
        shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
        color: ALL_COLORS[Math.floor(Math.random() * ALL_COLORS.length)],
      });
    }
    return newSeq;
  }, []);

  const getExpectedSequence = useMemo(() => {
    let base = [...sequence];
    
    // 1. Filter
    if (currentRule.filter === FilterRule.SkipEven) {
      base = base.filter((_, i) => i % 2 === 0);
    } else if (currentRule.filter === FilterRule.SkipOdd) {
      base = base.filter((_, i) => i % 2 !== 0);
    }

    // 2. Order
    if (currentRule.order === OrderRule.Reverse) {
      base.reverse();
    } else if (currentRule.order === OrderRule.Alternate) {
      const alt: GameItem[] = [];
      let left = 0;
      let right = base.length - 1;
      while (left <= right) {
        alt.push(base[left]);
        if (left !== right) alt.push(base[right]);
        left++;
        right--;
      }
      base = alt;
    } else if (currentRule.order === OrderRule.OnlyLastTwo) {
      base = base.slice(-2);
    }

    return base;
  }, [sequence, currentRule]);

  // --- Actions ---

  const startLevel = useCallback(() => {
    // Difficulty curve: sequence length grows every 2 levels
    const seqLen = 3 + Math.floor((level - 1) / 2);
    const newSeq = generateSequence(seqLen);
    
    setSequence(newSeq);
    setUserSequence([]);
    setShowingIndex(-1);
    
    // Start showing
    setStatus(GameStatus.Showing);
  }, [level, generateSequence]);

  const selectNewRule = useCallback(() => {
    if (level === 1) {
      setCurrentRule(RULES[0]);
    } else {
      // Pick a random rule from all available
      const randomRule = RULES[Math.floor(Math.random() * RULES.length)];
      setCurrentRule(randomRule);
    }
  }, [level]);

  useEffect(() => {
    if (status === GameStatus.Idle && level > 0) {
      // Small pause to let user see "Ready" screen
      const timer = setTimeout(() => {
        selectNewRule();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [status, level, selectNewRule]);

  const inputOptions = useMemo(() => {
    // Collect all unique items from the current sequence
    const uniqueItems = Array.from(new Set(sequence.map(item => `${item.shape}-${item.color}`)))
      .map((key: string) => {
        const [shape, color] = key.split('-') as [Shape, Color];
        return { shape, color, id: key };
      });

    // Add decoys if needed to reach 9 items
    const options = [...uniqueItems];
    const maxRetries = 50;
    let retries = 0;
    while (options.length < 9 && retries < maxRetries) {
      const randomShape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      const randomColor = ALL_COLORS[Math.floor(Math.random() * ALL_COLORS.length)];
      const key = `${randomShape}-${randomColor}`;
      if (!options.find(o => o.id === key)) {
        options.push({ shape: randomShape, color: randomColor, id: key });
      }
      retries++;
    }

    // Shuffle
    return options.sort(() => Math.random() - 0.5);
  }, [sequence]);

  const handleInput = (item: { shape: Shape, color: Color }) => {
    if (status !== GameStatus.UserInput) return;

    const expected = getExpectedSequence;
    const currentIndex = userSequence.length;
    const expectedItem = expected[currentIndex];

    // Validate traits
    let isCorrect = false;
    if (currentRule.focus === FocusRule.ShapesOnly) {
      isCorrect = item.shape === expectedItem.shape;
    } else if (currentRule.focus === FocusRule.ColorsOnly) {
      isCorrect = item.color === expectedItem.color;
    } else {
      isCorrect = item.shape === expectedItem.shape && item.color === expectedItem.color;
    }

    if (!isCorrect) {
      setLives(l => l - 1);
      setLastMessage(FUNNY_MESSAGES.failure[Math.floor(Math.random() * FUNNY_MESSAGES.failure.length)]);
      
      if (lives <= 1) {
        setStatus(GameStatus.GameOver);
      } else {
        // Redo sequence showing
        setStatus(GameStatus.Showing);
        setUserSequence([]);
      }
      return;
    }

    const newInputs = [...userSequence, `${item.shape}-${item.color}`];
    setUserSequence(newInputs);

    // Success check
    if (newInputs.length === expected.length) {
      setScore(s => s + (level * 100));
      setLastMessage(FUNNY_MESSAGES.success[Math.floor(Math.random() * FUNNY_MESSAGES.success.length)]);
      setStatus(GameStatus.Success);
    }
  };

  // --- Effects ---

  useEffect(() => {
    if (status === GameStatus.Showing) {
      setShowingIndex(-1);
      // Speed scales with level: starts at 800ms, minimum 300ms
      const delay = Math.max(300, 800 - (level * 20));
      let i = 0;
      const interval = setInterval(() => {
        if (i < sequence.length) {
          setShowingIndex(i);
          i++;
        } else {
          setTimeout(() => {
            setShowingIndex(-1);
            setStatus(GameStatus.UserInput);
          }, delay);
          clearInterval(interval);
        }
      }, delay);
      return () => clearInterval(interval);
    }
  }, [status, sequence]);



  const proceedToNextLevel = () => {
    setLevel(l => l + 1);
    setStatus(GameStatus.Idle);
  };

  // --- Render ---

  return (
    <div className="min-h-screen bg-[#0a0502] text-white font-sans selection:bg-rose-500/30 overflow-hidden relative">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 atmosphere pointer-events-none opacity-40 transition-colors duration-1000" 
           style={{ 
             background: `radial-gradient(circle at 50% 30%, ${status === GameStatus.GameOver ? '#450a0a' : '#3a1510'} 0%, transparent 60%), radial-gradient(circle at 10% 80%, #fb7185 0%, transparent 50%)`,
             filter: 'blur(100px)'
           }} 
      />

      {/* Header Overlay */}
      <div className="fixed top-0 left-0 right-0 p-6 flex justify-between items-start z-50 backdrop-blur-md bg-[#0a0502]/60 border-b border-white/5">
        <div className="space-y-1">
          <h1 className="text-xl md:text-2xl font-black tracking-tighter flex items-center gap-2 italic">
            <motion.div
              animate={{ rotate: status === GameStatus.Showing ? [0, 10, -10, 0] : 0 }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <Brain className="text-rose-500" />
            </motion.div>
            MEMORY TRAP
          </h1>
          <div className="flex gap-4 text-[10px] font-mono text-white/40 uppercase tracking-widest font-bold">
            <span className="flex items-center gap-1"><Zap size={10} className="text-amber-400" /> Lv. {level}</span>
            <span className="flex items-center gap-1"><Trophy size={10} className="text-cyan-400" /> {score.toLocaleString()}</span>
          </div>
        </div>
        
        <div className="flex gap-1.5 p-1 bg-white/5 rounded-full border border-white/10 backdrop-blur-sm">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              initial={false}
              animate={{ opacity: i < lives ? 1 : 0.2, scale: i < lives ? 1 : 0.7 }}
            >
              <Heart fill={i < lives ? '#fb7185' : 'transparent'} size={20} className={i < lives ? 'text-rose-500' : 'text-white/20'} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Main Game Area */}
      <main className="pt-24 pb-32 px-6 max-w-md mx-auto h-screen flex flex-col justify-center items-stretch relative z-10">
        <AnimatePresence mode="wait">
          {status === GameStatus.Idle && (
            <motion.div 
              key="idle"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex flex-col gap-8"
            >
              <div className="text-center space-y-2">
                 <motion.h2 
                   initial={{ y: 20 }} animate={{ y: 0 }}
                   className="text-4xl font-black italic tracking-tight text-white mb-2"
                 >
                   LEVEL {level}
                 </motion.h2>
                 <div className="h-px w-12 bg-rose-500 mx-auto" />
              </div>

              <motion.div 
                layoutId="rule-card"
                className="bg-white/5 border-2 border-white/10 rounded-3xl p-8 backdrop-blur-2xl relative overflow-hidden shadow-2xl"
              >
                <div className="absolute -top-10 -right-10 opacity-5">
                   <RefreshCw size={120} className="animate-spin-slow" />
                </div>
                
                <span className="text-[10px] font-mono uppercase tracking-[0.4em] text-cyan-400 mb-4 block font-black">Incoming Paradox</span>
                <h3 className="text-3xl font-black mb-4 tracking-tighter text-white uppercase">{currentRule.name}</h3>
                <p className="text-white/70 text-sm leading-relaxed mb-8 font-medium">
                   {currentRule.description}
                </p>

                <div className="flex flex-wrap gap-2">
                   <Badge label={currentRule.id} color="rose" />
                   <Badge label={currentRule.focus} color="cyan" />
                </div>
              </motion.div>

              <button 
                onClick={startLevel}
                className="group relative h-20 bg-rose-500 text-white font-black text-xl rounded-2xl overflow-hidden shadow-[0_0_40px_-10px_rgba(251,113,133,0.5)] active:scale-95 transition-all"
              >
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
                <span className="relative z-10 tracking-widest uppercase">Start Level</span>
              </button>
            </motion.div>
          )}

          {status === GameStatus.Showing && (
            <motion.div 
              key="showing"
              className="flex flex-col items-center gap-16"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex flex-col items-center gap-4">
                 <span className="text-[10px] font-mono uppercase tracking-[0.5em] text-white/30 animate-pulse">Scanning Neural Paths</span>
                 <div className="flex gap-2">
                   {sequence.map((_, i) => (
                     <motion.div 
                       key={i} 
                       initial={{ scale: 0.8 }}
                       animate={{ 
                         scale: i === showingIndex ? 1.2 : 1,
                         backgroundColor: i <= showingIndex ? '#fb7185' : 'rgba(255,255,255,0.05)',
                         width: i === showingIndex ? '24px' : '8px'
                       }}
                       className="h-2 rounded-full transition-all duration-300" 
                     />
                   ))}
                 </div>
              </div>
              
              <div className="h-64 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {showingIndex >= 0 && (
                    <motion.div
                      key={sequence[showingIndex].id}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1.1, opacity: 1 }}
                      exit={{ scale: 1.8, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    >
                      <div className="p-12 rounded-full bg-white/5 border border-white/10 shadow-[0_0_100px_-20px_rgba(255,255,255,0.1)]">
                        <ShapeIcon 
                          shape={sequence[showingIndex].shape} 
                          color={sequence[showingIndex].color} 
                          size={120} 
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="text-center">
                 <h3 className="text-3xl font-black italic text-white/80 tracking-tighter">WATCH</h3>
              </div>
            </motion.div>
          )}

          {(status === GameStatus.UserInput || status === GameStatus.Success) && (
            <motion.div 
              key="input"
              className="flex flex-col gap-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {/* Mini Rule HUD */}
              <div className="flex justify-between items-end px-2">
                 <div>
                   <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold">The Directive</span>
                   <h4 className="text-lg font-bold">{currentRule.name}</h4>
                 </div>
                 <div className="text-right">
                   <span className="text-[10px] font-mono text-white/40 font-bold">{userSequence.length} / {getExpectedSequence.length}</span>
                 </div>
              </div>

              {/* Input Grid */}
              <div className="grid grid-cols-3 gap-3">
                {inputOptions.map((option) => (
                   <motion.button
                     key={option.id}
                     whileHover={{ scale: 1.05 }}
                     whileTap={{ scale: 0.95 }}
                     onClick={() => handleInput(option)}
                     disabled={status === GameStatus.Success}
                     className={`aspect-square bg-white/5 border rounded-2xl flex items-center justify-center transition-all ${status === GameStatus.Success ? 'opacity-20 pointer-events-none' : 'border-white/10 active:border-rose-500/50 hover:bg-white/10'}`}
                   >
                     <ShapeIcon shape={option.shape} color={option.color} size={40} />
                   </motion.button>
                ))}
              </div>

               {/* Success Overlay */}
               <AnimatePresence>
                 {status === GameStatus.Success && (
                   <motion.div
                     initial={{ opacity: 0, scale: 0.9 }}
                     animate={{ opacity: 1, scale: 1 }}
                     className="bg-emerald-500 rounded-3xl p-8 text-center shadow-[0_20px_50px_-15px_rgba(16,185,129,0.4)]"
                   >
                     <div className="text-white">
                        <Trophy className="mx-auto mb-2 text-white" size={40} />
                        <h3 className="text-3xl font-black italic tracking-tight mb-1 uppercase">Success!</h3>
                        <p className="text-white/80 text-sm font-bold mb-6 italic">{lastMessage}</p>
                        <button 
                          onClick={proceedToNextLevel}
                          className="w-full py-4 bg-white text-emerald-600 font-black rounded-xl uppercase tracking-widest shadow-xl active:scale-95 transition-transform"
                        >
                          Continue
                        </button>
                     </div>
                   </motion.div>
                 )}
               </AnimatePresence>
            </motion.div>
          )}

          {status === GameStatus.GameOver && (
            <motion.div 
              key="gameover"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center flex flex-col gap-8"
            >
              <div className="space-y-4">
                <div className="w-24 h-24 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto border-4 border-rose-500/20">
                  <AlertCircle className="text-rose-500" size={64} />
                </div>
                <h2 className="text-6xl font-black italic tracking-tighter text-white">LOST</h2>
                <p className="text-white/40 font-mono text-sm uppercase font-bold tracking-[0.3em]">System Failure</p>
              </div>
              
              <div className="bg-white/5 rounded-3xl p-10 border border-white/10 backdrop-blur-xl">
                <p className="text-white/30 text-xs font-mono uppercase tracking-widest mb-4">Neural Data Collected</p>
                <div className="flex justify-around items-center">
                  <div>
                    <p className="text-white/40 text-[10px] font-bold uppercase mb-1">Score</p>
                    <p className="text-4xl font-black text-cyan-400">{score.toLocaleString()}</p>
                  </div>
                  <div className="h-10 w-px bg-white/10" />
                  <div>
                    <p className="text-white/40 text-[10px] font-bold uppercase mb-1">Level</p>
                    <p className="text-4xl font-black text-rose-400">{level}</p>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => window.location.reload()}
                className="py-5 bg-white text-black font-black rounded-2xl text-xl tracking-tighter shadow-[0_0_50px_-5px_rgba(255,255,255,0.3)] active:scale-95 transition-transform"
              >
                REINITIALIZE
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer info */}
      <footer className="fixed bottom-0 left-0 right-0 p-8 flex justify-between items-end pointer-events-none z-0">
        <div className="space-y-1">
           <div className="text-[10px] font-mono tracking-widest uppercase text-white/10 font-bold">Node: {Math.random().toString(36).substr(2, 5).toUpperCase()}</div>
           <div className="text-[10px] font-mono tracking-widest uppercase text-white/5 font-bold">Session: ACTIVE</div>
        </div>
        <div className="text-[8px] font-mono tracking-widest uppercase text-white/10 font-bold max-w-[15ch] text-right">
           Designed for cognitive evolution v1.0.4a
        </div>
      </footer>
    </div>
  );
}

const Badge = ({ label, color }: { label: string, color: 'rose' | 'cyan' | 'amber' }) => {
  const colors = {
    rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  };
  return (
    <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase border ${colors[color]}`}>
      {label}
    </span>
  );
};
