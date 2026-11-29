/**
 * @file Footer.jsx
 * @description Componente de pie de página institucional adaptado al diseño de Figma (Obelisco v2) para el SGI TECBA.
 * @author Equipo Frontend - SGI TECBA
 */

import React from 'react';

export const Footer = () => {
    return (
        <footer className="w-full bg-[#031b26] text-slate-300 mt-auto border-t border-slate-800/80">
            <div className="max-w-7xl mx-auto px-6 sm:px-10 py-14">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 items-start">

                    {/* Columna 1: Identidad y Propuesta de Valor (5 cols) */}
                    <div className="md:col-span-5 space-y-3.5">
                        <a href="#inicio" className="inline-block group">
                            <img
                                src="/logo_ba_corto.png"
                                alt="Habilitación Inteligente"
                                className="h-14 sm:h-16 w-auto rounded-xl border border-white/10 shadow-md transition-transform duration-200 group-hover:scale-[1.02]"
                            />
                        </a>

                        <p className="text-sm font-semibold italic text-[#33b5e5]">
                            Planificar con datos es habilitar con certeza.
                        </p>

                        <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                            Plataforma de consulta territorial y normativa urbanística de la Ciudad Autónoma de Buenos Aires para la pre-factibilidad comercial.
                        </p>
                    </div>

                    {/* Columna 2: Navegación (3 cols) */}
                    <div className="md:col-span-3 space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#33b5e5]">
                            Navegación
                        </h4>
                        <ul className="space-y-2.5 text-sm">
                            <li>
                                <a href="#inicio" className="text-slate-200 hover:text-[#33b5e5] transition-colors">
                                    Inicio
                                </a>
                            </li>
                            <li>
                                <a href="#rubros" className="text-slate-200 hover:text-[#33b5e5] transition-colors">
                                    Rubros y normativa
                                </a>
                            </li>
                            <li>
                                <a href="#cobertura" className="text-slate-200 hover:text-[#33b5e5] transition-colors">
                                    Cobertura territorial
                                </a>
                            </li>
                            <li>
                                <a href="#fuentes" className="text-slate-200 hover:text-[#33b5e5] transition-colors">
                                    Fuentes de datos
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Columna 3: Proyecto y Créditos (4 cols) */}
                    <div className="md:col-span-4 space-y-6">
                        {/* Bloque Proyecto */}
                        <div className="space-y-2.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#33b5e5]">
                                Proyecto
                            </h4>
                            <div>
                                <a
                                    href="https://github.com/equipo20-innovalab/sgi-tecba"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 text-sm text-slate-200 hover:text-[#33b5e5] transition-colors"
                                >
                                    <svg
                                        className="w-4 h-4 fill-current"
                                        viewBox="0 0 24 24"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            clipRule="evenodd"
                                            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                                        />
                                    </svg>
                                    <span>GitHub</span>
                                </a>
                            </div>
                        </div>

                        {/* Bloque Créditos */}
                        <div className="space-y-1.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#33b5e5]">
                                Créditos
                            </h4>
                            <p className="text-xs text-slate-300">
                                Desarrollado por <strong className="text-white font-semibold">Equipo 20 — Innova Lab</strong>
                            </p>
                            <p className="text-xs text-slate-400 leading-relaxed">
                                © 2026 Habilitacion Inteligente.<br />
                                Todos los derechos reservados.
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </footer>
    );
};