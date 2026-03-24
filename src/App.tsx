/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, RefreshCw, TriangleAlert } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 100; // Faster, more jarring

const TRACKS = [
  { id: 1, title: "DATA_STREAM_01.WAV", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "CORRUPT_SECTOR.MP3", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "VOID_SIGNAL.FLAC", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
];

export default function App() {
  // Game State
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 15, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGameStarted, setIsGameStarted] = useState(false);
  const directionRef = useRef(INITIAL_DIRECTION);

  // Music Player State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Visualizer bars
  const visualizerBars = useRef(Array.from({ length: 16 }).map(() => ({
    delay: `${Math.random() * 0.5}s`,
    duration: `${0.1 + Math.random() * 0.3}s`
  })));

  const generateFood = useCallback((currentSnake: {x: number, y: number}[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    setFood(newFood);
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    directionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setGameOver(false);
    setIsGameStarted(false);
    generateFood(INITIAL_SNAKE);
  };

  const moveSnake = useCallback(() => {
    if (gameOver || !isGameStarted) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = { x: head.x + directionRef.current.x, y: head.y + directionRef.current.y };

      // Check collision with walls
      if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
        setGameOver(true);
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      // Check collision with self
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        generateFood(newSnake);
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [food, gameOver, isGameStarted, score, highScore, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (gameOver) return;

      if (!isGameStarted && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key.toLowerCase())) {
        setIsGameStarted(true);
      }

      const { x, y } = directionRef.current;
      const key = e.key.toLowerCase();

      switch (key) {
        case 'arrowup':
        case 'w':
          if (y !== 1) directionRef.current = { x: 0, y: -1 };
          break;
        case 'arrowdown':
        case 's':
          if (y !== -1) directionRef.current = { x: 0, y: 1 };
          break;
        case 'arrowleft':
        case 'a':
          if (x !== 1) directionRef.current = { x: -1, y: 0 };
          break;
        case 'arrowright':
        case 'd':
          if (x !== -1) directionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, isGameStarted]);

  useEffect(() => {
    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake]);

  // Music Player Effects
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => {
          console.error("Audio play failed", e);
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const nextTrack = () => setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  const prevTrack = () => setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);

  return (
    <>
      <div className="static-noise"></div>
      <div className="scanlines"></div>
      
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 md:p-8 font-raw text-cyan-400 selection:bg-magenta-500 selection:text-black relative z-10">
        
        {/* Header */}
        <header className="mb-8 md:mb-12 text-center w-full max-w-6xl screen-tear">
          <h1 
            className="text-5xl md:text-7xl font-pixel tracking-tighter mb-4 glitch-text" 
            data-text="SYS.ENTITY.01"
          >
            SYS.ENTITY.01
          </h1>
          <p className="text-xl md:text-2xl text-magenta-500 tracking-widest bg-cyan-900/20 inline-block px-4 py-1 border border-magenta-500">
            [ AUDIO_STREAM // CORRUPT ]
          </p>
        </header>

        {/* Main Content */}
        <div className="flex flex-col lg:flex-row gap-12 md:gap-16 items-center lg:items-start max-w-6xl w-full justify-center">

          {/* Game Container */}
          <div className="flex flex-col items-center w-full max-w-[450px]">
            <div className="flex justify-between w-full mb-2 px-2 font-pixel text-sm md:text-base">
              <div className="flex items-center gap-2 text-cyan-400">
                <span>YIELD:</span>
                <span>{score}</span>
              </div>
              <div className="flex items-center gap-2 text-magenta-500">
                <span>PEAK:</span>
                <span>{highScore}</span>
              </div>
            </div>

            <div className="relative bg-black jarring-border p-2 w-full aspect-square">
              <div
                className="grid bg-[#050505] w-full h-full"
                style={{
                  gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`
                }}
              >
                {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
                  const x = i % GRID_SIZE;
                  const y = Math.floor(i / GRID_SIZE);
                  const isSnakeHead = snake[0].x === x && snake[0].y === y;
                  const isSnakeBody = snake.some((s, idx) => idx !== 0 && s.x === x && s.y === y);
                  const isFood = food.x === x && food.y === y;

                  return (
                    <div
                      key={i}
                      className={`w-full h-full border border-[#111] ${
                        isSnakeHead ? 'bg-cyan-400' :
                        isSnakeBody ? 'bg-cyan-700' :
                        isFood ? 'bg-magenta-500 animate-pulse' :
                        ''
                      }`}
                    />
                  );
                })}
              </div>

              {gameOver && (
                <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 jarring-border-alt m-4">
                  <TriangleAlert size={48} className="text-magenta-500 mb-4 animate-bounce" />
                  <h2 className="text-2xl md:text-3xl font-pixel text-magenta-500 mb-4 text-center leading-relaxed">
                    FATAL_ERR:<br/>ENTITY_DESTROYED
                  </h2>
                  <p className="mb-8 text-cyan-400 text-xl">FINAL_YIELD: {score}</p>
                  <button
                    onClick={resetGame}
                    className="flex items-center gap-3 px-6 py-3 jarring-bg hover:bg-magenta-500 hover:text-black transition-none font-pixel text-sm group"
                  >
                    <RefreshCw size={16} className="group-hover:rotate-180 transition-transform duration-200" />
                    [ REBOOT ]
                  </button>
                </div>
              )}

              {!isGameStarted && !gameOver && (
                <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
                  <p className="text-cyan-400 animate-pulse text-2xl text-center px-4 leading-relaxed font-pixel">
                    AWAITING_SIGNAL...
                  </p>
                </div>
              )}
            </div>
            
            <div className="mt-6 text-lg text-magenta-500 flex gap-4 bg-black border border-magenta-500 px-4 py-2">
              <span>INPUT: [W][A][S][D] // ARROWS</span>
            </div>
          </div>

          {/* Music Player */}
          <div className="w-full max-w-[450px] bg-black jarring-border-alt p-6 md:p-8 flex flex-col relative">
            
            <h3 className="text-xl text-magenta-500 mb-8 flex items-center gap-3 border-b-2 border-magenta-500 pb-2 font-pixel">
              <span className={`w-3 h-3 bg-cyan-400 ${isPlaying ? 'animate-pulse' : 'opacity-30'}`}></span>
              AUDIO_SUBSYSTEM
            </h3>

            <div className="flex-1 flex flex-col justify-center mb-10">
              <div className="text-center mb-8">
                <div className="text-3xl md:text-4xl font-bold text-cyan-400 mb-3 truncate px-2 screen-tear">
                  {TRACKS[currentTrackIndex].title}
                </div>
                <div className="text-lg text-magenta-500">
                  INDEX: 0{currentTrackIndex + 1} // 0{TRACKS.length}
                </div>
              </div>

              {/* Visualizer */}
              <div className="flex items-end justify-center gap-1 h-24 mb-2 px-4 border-b border-cyan-400/30 pb-2">
                {visualizerBars.current.map((bar, i) => (
                  <div
                    key={i}
                    className={`flex-1 bg-magenta-500 ${isPlaying ? 'animate-equalize' : ''}`}
                    style={{
                      height: isPlaying ? '50%' : '5%',
                      opacity: isPlaying ? 1 : 0.3,
                      animationDelay: bar.delay,
                      animationDuration: bar.duration
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-8">
              <div className="flex items-center justify-center gap-8">
                <button onClick={prevTrack} className="text-cyan-400 hover:text-magenta-500 hover:scale-110 transition-none p-2 border border-transparent hover:border-magenta-500">
                  <SkipBack size={32} />
                </button>
                <button
                  onClick={togglePlay}
                  className="w-20 h-20 jarring-bg flex items-center justify-center hover:bg-magenta-500 transition-none"
                >
                  {isPlaying ? <Pause size={40} className="text-black" /> : <Play size={40} className="text-black ml-2" />}
                </button>
                <button onClick={nextTrack} className="text-cyan-400 hover:text-magenta-500 hover:scale-110 transition-none p-2 border border-transparent hover:border-magenta-500">
                  <SkipForward size={32} />
                </button>
              </div>

              <div className="flex items-center gap-4 mt-4 bg-cyan-900/20 p-4 border border-cyan-400">
                <button onClick={() => setIsMuted(!isMuted)} className="text-magenta-500 hover:text-cyan-400 transition-none">
                  {isMuted || volume === 0 ? <VolumeX size={24} /> : <Volume2 size={24} />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    setVolume(parseFloat(e.target.value));
                    setIsMuted(false);
                  }}
                  className="w-full"
                />
              </div>
            </div>

            <audio
              ref={audioRef}
              src={TRACKS[currentTrackIndex].url}
              onEnded={nextTrack}
              loop={false}
            />
          </div>
        </div>
      </div>
    </>
  );
}

