import React, { useState, useEffect, useRef } from 'react';
import scrollTexture from './assets/ScrollTexture.jpg';
import bgVideo from './assets/background.mp4';
import secretvfx from './assets/secretsfx.mp3';
import heartgif from './assets/Heart.gif';
import haruu from './assets/haruu.jpeg';
import yellowbg from './assets/yellowbg.jpg';
import amarillotxt from './assets/amarillo.txt?raw';
import juniotxt from './assets/junio.txt?raw';
import navidadtxt from './assets/navidad.txt?raw';

const KONAMI_CODE = [
    'ArrowUp', 'ArrowUp',
    'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight',
    'ArrowLeft', 'ArrowRight',
    'b', 'a',
    'Enter'
];

const NAVIDAD_TARGET_MS = new Date('2026-12-25T00:00:00-03:00').getTime();

const NAVIDAD_PASS_1 = 'Teamodesdeelprimermensaje';
const NAVIDAD_PASS_2 = 'nohaycosamasvaliosaquetuparami';

const isSafeImageSrc = (value: string) =>
    /^(https?:\/\/|\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(value.trim());

export default function Header(): React.JSX.Element {
    const [isOpen, setIsOpen] = useState<boolean>(false);

    // Easter Egg States
    const [aClicks, setAClicks] = useState<number>(0);
    const [konamiIndex, setKonamiIndex] = useState<number>(0);
    const [showEasterEgg, setShowEasterEgg] = useState<boolean>(false);
    const [commandInput, setCommandInput] = useState<string>('');
    const [consoleOutput, setConsoleOutput] = useState<string>('Ingresa un comando...');

    // Navidad 2027 Easter Egg States
    const [showNavidadModal, setShowNavidadModal] = useState<boolean>(false);
    const [isNavidadUnlocked, setIsNavidadUnlocked] = useState<boolean>(false);
    const [timeLeft, setTimeLeft] = useState<{
        days: number;
        hours: number;
        minutes: number;
        seconds: number;
    } | null>(null);
    const [pass1, setPass1] = useState<string>('');
    const [pass2, setPass2] = useState<string>('');
    const [navidadError, setNavidadError] = useState<string>('');

    // Action States
    const [centerMessage, setCenterMessage] = useState<string | null>(null);
    const [topImage, setTopImage] = useState<string | null>(null);

    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleNavigate = (id: string) => {
        window.dispatchEvent(new CustomEvent('scroll-to-id', { detail: id }));
        setIsOpen(false);
    };

    // Synthetic Audio Effects
    const playSoundEffect = (type: 'secretsuccess' | 'success' | 'error') => {
        try {
            if (type === 'secretsuccess') {
                const audio: HTMLAudioElement = new Audio(secretvfx);
                audio.volume = 0.15;
                audio.play().catch(() => {});
                return;
            }

            const AudioCtx =
                window.AudioContext ||
                (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            const ctx = new AudioCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            if (type === 'success') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(523.25, ctx.currentTime);
                osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
                gain.gain.setValueAtTime(0.1, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
                osc.start();
                osc.stop(ctx.currentTime + 0.25);
            } else {
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(150, ctx.currentTime);
                gain.gain.setValueAtTime(0.1, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
                osc.start();
                osc.stop(ctx.currentTime + 0.2);
            }
        } catch {
            // AudioContext fallback ignored if browser blocks autoplay
        }
    };

    // 15-second timer trigger after clicking 'A' 5 times
    useEffect(() => {
        if (aClicks >= 5) {
            if (timerRef.current) clearTimeout(timerRef.current);

            timerRef.current = setTimeout(() => {
                setAClicks(0);
                setKonamiIndex(0);
            }, 15000);
        }

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [aClicks]);

    // Konami Code keyboard listener
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.repeat || aClicks < 5 || showEasterEgg) return;

            const expectedKey = KONAMI_CODE[konamiIndex].toLowerCase();
            const pressedKey = e.key.toLowerCase();

            if (pressedKey === expectedKey) {
                const nextIndex = konamiIndex + 1;
                if (nextIndex === KONAMI_CODE.length) {
                    setShowEasterEgg(true);
                    setKonamiIndex(0);
                    setAClicks(0);
                    setConsoleOutput('✓ Consola desbloqueada.');
                    playSoundEffect('secretsuccess');
                    if (timerRef.current) clearTimeout(timerRef.current);
                } else {
                    setKonamiIndex(nextIndex);
                }
            } else {
                setKonamiIndex(0);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [aClicks, konamiIndex, showEasterEgg]);

    // Countdown timer for Navidad2027hohohomiamor
    useEffect(() => {
        if (!showNavidadModal) return;

        const updateTimer = () => {
            const diff = NAVIDAD_TARGET_MS - Date.now();

            if (diff <= 0) {
                setIsNavidadUnlocked(true);
                setTimeLeft(null);
                return false;
            }

            setIsNavidadUnlocked(false);
            setTimeLeft({
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((diff / (1000 * 60)) % 60),
                seconds: Math.floor((diff / 1000) % 60),
            });
            return true;
        };

        if (!updateTimer()) return;

        const interval = setInterval(() => {
            if (!updateTimer()) {
                clearInterval(interval);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [showNavidadModal]);

    // Command parser for secret console
    const handleCommandSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const raw = commandInput.trim();
        const cmd = raw.toLowerCase();

        if (!cmd) return;

        if (cmd === 'bg matrix') {
            window.dispatchEvent(
                new CustomEvent('change-bg', {
                    detail: {
                        type: 'image',
                        src: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1920',
                    },
                })
            );
            setConsoleOutput('✓ Fondo Matrix activado.');
            playSoundEffect('success');
        } else if (cmd.startsWith('msg ')) {
            const text = raw.slice(4);
            setCenterMessage(text);
            setConsoleOutput('✓ Mensaje mostrado.');
            playSoundEffect('success');
        } else if (cmd.startsWith('img ')) {
            const url = raw.slice(4).trim();
            if (!isSafeImageSrc(url)) {
                setConsoleOutput('✗ URL de imagen no válida.');
                playSoundEffect('error');
            } else {
                setTopImage(url);
                setConsoleOutput('✓ Imagen cargada.');
                playSoundEffect('success');
            }
        } else if (cmd.startsWith('txt ')) {
            const filename = raw.slice(4).trim().replace(/^\/+/, '');
            try {
                const response = await fetch(`/${encodeURIComponent(filename)}`);
                if (!response.ok) throw new Error('Archivo no encontrado');
                const fileText = await response.text();
                setCenterMessage(fileText);
                playSoundEffect('success');
                setConsoleOutput(`✓ Archivo ${filename} cargado.`);
            } catch {
                setConsoleOutput(`✗ No se pudo cargar el archivo: ${filename}`);
                playSoundEffect('error');
            }
        } else if (cmd === 'clear' || cmd === 'reset') {
            window.dispatchEvent(
                new CustomEvent('change-bg', {
                    detail: {
                        type: 'video',
                        src: bgVideo,
                    },
                })
            );
            setCenterMessage(null);
            setTopImage(null);
            setConsoleOutput('✓ Configuración reiniciada.');
            playSoundEffect('success');
        } else if (['oro', 'amarillo oro', 'gold', 'amarillo gold'].includes(cmd)) {
            setCenterMessage(amarillotxt);
            window.dispatchEvent(
                new CustomEvent('change-bg', {
                    detail: {
                        type: 'image',
                        src: yellowbg,
                    },
                })
            );
            setConsoleOutput('✓ Modo oro activado.');
            playSoundEffect('success');
        } else if (['junio24', 'junio 24'].includes(cmd)) {
            setCenterMessage(juniotxt);
            window.dispatchEvent(
                new CustomEvent('change-bg', {
                    detail: {
                        type: 'image',
                        src: heartgif,
                    },
                })
            );
            setConsoleOutput('✓ Recuerdo junio 24 activado.');
            playSoundEffect('success');
            setTopImage(haruu);
        } else if (cmd === 'navidad2026hohohomiamor') {
            setNavidadError('');
            setShowNavidadModal(true);
            setConsoleOutput('✓ Código navideño detectado.');
            playSoundEffect('success');
        } else {
            setConsoleOutput('✗ Comando no reconocido.');
            playSoundEffect('error');
        }

        setCommandInput('');
    };

    const handleNavidadSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const p1 = pass1.trim();
        const p2 = pass2.trim();

        if (p1 === NAVIDAD_PASS_1 && p2 === NAVIDAD_PASS_2) {
            setNavidadError('');
            setShowNavidadModal(false);
            setPass1('');
            setPass2('');
            setCenterMessage(navidadtxt);
            playSoundEffect('secretsuccess');
        } else {
            setNavidadError('Una o ambas contraseñas no son correctas.');
            playSoundEffect('error');
        }
    };

    const navItems = [
        { id: 'about-me', label: 'Sobre mi' },
        { id: 'projects', label: 'Proyectos' },
        { id: 'stack', label: 'Stack' },
        { id: 'contact', label: 'Contacto' },
    ];

    return (
        <>
            <header
                className="parchment-scroll text-gray-800 shadow-md fixed top-0 h-20 z-50 bg-[#fdefd1] transition-all ease-out"
                style={{
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 'calc(min(94vw, 900px) + 32px)',
                    ['--bg-texture' as string]: `url(${scrollTexture})`,
                }}
            >
                <div className="w-full px-4 sm:px-6 h-full">
                    <div className="flex justify-between items-center h-full">
                        {/* Logo */}
                        <div className="flex-shrink-0 flex items-center gap-2">
                            <span className="text-xl font-bold tracking-wide">
                                <span
                                    onClick={() => setAClicks((prev) => prev + 1)}
                                    className={`cursor-pointer select-none transition-colors duration-300 ${
                                        aClicks >= 5
                                            ? 'text-amber-600 font-extrabold animate-pulse'
                                            : 'hover:text-orange-600'
                                    }`}
                                >
                                    A
                                </span>
                                riel C. Soto Zúñiga
                            </span>
                        </div>

                        {/* Desktop Navigation */}
                        <nav className="hidden md:flex space-x-8 font-semibold">
                            {navItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => handleNavigate(item.id)}
                                    className="hover:text-orange-500 transition-colors cursor-pointer"
                                >
                                    {item.label}
                                </button>
                            ))}
                        </nav>

                        {/* Mobile Menu Button */}
                        <div className="md:hidden flex items-center">
                            <button
                                onClick={() => setIsOpen((prev) => !prev)}
                                className="text-gray-800 hover:text-black focus:outline-none"
                                aria-label="Toggle Menu"
                            >
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    {isOpen ? (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    ) : (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                    )}
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isOpen && (
                    <div className="md:hidden bg-[#fdefd1] w-full px-4 pt-2 pb-4 space-y-2 border-t border-amber-900/20 shadow-lg">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => handleNavigate(item.id)}
                                className="block w-full text-left py-2 text-gray-800 font-medium hover:text-purple-900"
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                )}

                {/* Floating Secret Console */}
                {showEasterEgg && (
                    <div className="fixed bottom-4 right-4 z-[60] w-80 bg-black/90 text-green-400 p-4 rounded-xl shadow-2xl border border-green-500/50 font-mono text-xs backdrop-blur-md">
                        <div className="flex justify-between items-center mb-2 border-b border-green-500/30 pb-1">
                            <span className="font-bold text-green-400 flex items-center gap-1">
                                <span>&gt;_</span> CONSOLA SECRETA
                            </span>
                            <button
                                onClick={() => setShowEasterEgg(false)}
                                className="text-neutral-400 hover:text-white px-1"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="mb-2 h-10 overflow-y-auto text-neutral-300">
                            {consoleOutput}
                        </div>

                        <form onSubmit={handleCommandSubmit} className="flex gap-1">
                            <span className="text-green-500">&gt;</span>
                            <input
                                type="text"
                                value={commandInput}
                                onChange={(e) => setCommandInput(e.target.value)}
                                placeholder="Escribe un comando..."
                                className="w-full bg-transparent text-green-300 focus:outline-none placeholder-green-800"
                                autoFocus
                            />
                        </form>
                    </div>
                )}
            </header>

            {/* Secret Top Image Overlay */}
            {topImage && (
                <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[55] bg-black/80 p-2 rounded-lg border border-amber-500 shadow-2xl">
                    <img src={topImage} alt="Secreta" className="max-h-48 max-w-sm rounded object-cover" />
                    <button
                        onClick={() => setTopImage(null)}
                        className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center"
                    >
                        ✕
                    </button>
                </div>
            )}

            {/* Navidad 2027 Modal (Countdown or 2 Passwords) */}
            {showNavidadModal && (
                <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-gray-900/95 text-white border border-red-500/50 p-6 rounded-2xl shadow-2xl max-w-md w-full text-center">
                        {!isNavidadUnlocked ? (
                            <>
                                <h2 className="text-xl font-bold text-red-400 mb-2">🎄 Aún no es momento...</h2>
                                <p className="text-sm text-amber-100/80 mb-5">
                                    Este secreto se desbloquea el 25 de diciembre de 2026.
                                </p>
                                {timeLeft && (
                                    <div className="grid grid-cols-4 gap-2 mb-6 font-mono">
                                        <div className="bg-black/50 p-3 rounded-lg border border-amber-500/30">
                                            <div className="text-2xl font-bold text-amber-400">
                                                {String(timeLeft.days).padStart(2, '0')}
                                            </div>
                                            <div className="text-[10px] text-neutral-400 uppercase">Días</div>
                                        </div>
                                        <div className="bg-black/50 p-3 rounded-lg border border-amber-500/30">
                                            <div className="text-2xl font-bold text-amber-400">
                                                {String(timeLeft.hours).padStart(2, '0')}
                                            </div>
                                            <div className="text-[10px] text-neutral-400 uppercase">Hrs</div>
                                        </div>
                                        <div className="bg-black/50 p-3 rounded-lg border border-amber-500/30">
                                            <div className="text-2xl font-bold text-amber-400">
                                                {String(timeLeft.minutes).padStart(2, '0')}
                                            </div>
                                            <div className="text-[10px] text-neutral-400 uppercase">Min</div>
                                        </div>
                                        <div className="bg-black/50 p-3 rounded-lg border border-amber-500/30">
                                            <div className="text-2xl font-bold text-amber-400">
                                                {String(timeLeft.seconds).padStart(2, '0')}
                                            </div>
                                            <div className="text-[10px] text-neutral-400 uppercase">Seg</div>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <>
                                <h2 className="text-xl font-bold text-amber-400 mb-2">🎁 ¡Llegó el día!</h2>
                                <p className="text-sm text-amber-100/90 mb-4">
                                    Pista: para avanzar tienes que encontrar en el pasado dos antiguos regalos que su propio secreto contienen
                                </p>
                                <form onSubmit={handleNavidadSubmit} className="space-y-3 text-left">
                                    <div>
                                        <label className="block text-xs text-neutral-300 mb-1">Contraseña 1</label>
                                        <input
                                            type="text"
                                            value={pass1}
                                            onChange={(e) => setPass1(e.target.value)}
                                            placeholder="Escribe la primera contraseña..."
                                            autoComplete="off"
                                            className="w-full bg-black/60 border border-amber-500/40 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-neutral-300 mb-1">Contraseña 2</label>
                                        <input
                                            type="text"
                                            value={pass2}
                                            onChange={(e) => setPass2(e.target.value)}
                                            placeholder="Escribe la segunda contraseña..."
                                            autoComplete="off"
                                            className="w-full bg-black/60 border border-amber-500/40 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                                        />
                                    </div>
                                    {navidadError && (
                                        <p className="text-xs text-red-400">{navidadError}</p>
                                    )}
                                    <button
                                        type="submit"
                                        className="w-full py-2 bg-red-600 hover:bg-red-500 text-white font-semibold text-sm rounded-lg transition-colors cursor-pointer"
                                    >
                                        Desbloquear
                                    </button>
                                </form>
                            </>
                        )}

                        <button
                            onClick={() => setShowNavidadModal(false)}
                            className="mt-4 px-4 py-1.5 bg-neutral-700 hover:bg-neutral-600 text-white text-xs rounded-lg transition-colors cursor-pointer"
                        >
                            Cerrar
                        </button>
                    </div>
                </div>
            )}

            {/* Center Message Popup */}
            {centerMessage && (
                <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                    <div className="bg-gray-900/90 text-white border border-amber-500/50 p-6 rounded-2xl shadow-2xl text-left max-w-xl max-h-[80vh] overflow-y-auto">
                        <p className="text-sm text-amber-100 whitespace-pre-wrap font-sans leading-relaxed">
                            {centerMessage}
                        </p>
                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={() => setCenterMessage(null)}
                                className="px-4 py-1.5 bg-amber-600 text-white font-semibold text-xs rounded-lg hover:bg-amber-500 transition-colors"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}