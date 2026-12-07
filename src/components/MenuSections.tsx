import { useMemo, useState } from 'react';
import { BookOpen, Check, Play, Search } from 'lucide-react';
import { LEVELS } from '../game/levels';
import { DESIDIA_SKINS, OBJECT_SKINS, SEMINARISTA_SKINS } from '../game/skins';

interface TemarioSectionProps {
  initialLevelId: number;
  onStartLevel: (levelId: number) => void;
}

export function TemarioSection({ initialLevelId, onStartLevel }: TemarioSectionProps) {
  const [selectedLevelId, setSelectedLevelId] = useState<number>(initialLevelId);
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();

  const entries = useMemo(() => {
    const levelsToScan =
      selectedLevelId === 0 ? LEVELS : LEVELS.filter((l) => l.id === selectedLevelId);

    const list: Array<{
      levelId: number;
      levelTitle: string;
      indexInLevel: number;
      question: (typeof LEVELS)[number]['questions'][number];
    }> = [];

    for (const lvl of levelsToScan) {
      lvl.questions.forEach((q, idx) => {
        if (normalizedQuery) {
          const haystack = [
            q.question,
            q.topic,
            q.explanation,
            q.source,
            ...q.options,
            lvl.title,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(normalizedQuery)) return;
        }
        list.push({
          levelId: lvl.id,
          levelTitle: lvl.title,
          indexInLevel: idx + 1,
          question: q,
        });
      });
    }
    return list;
  }, [selectedLevelId, normalizedQuery]);

  const activeLevel = LEVELS.find((l) => l.id === selectedLevelId) ?? null;

  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filtrar temario por nivel">
          <button
            type="button"
            role="tab"
            aria-selected={selectedLevelId === 0}
            onClick={() => setSelectedLevelId(0)}
            className={`px-3 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedLevelId === 0
                ? 'border-amber-400 bg-amber-500 text-stone-950'
                : 'border-amber-200/15 bg-[#221912] text-stone-300 hover:bg-[#2c2017] hover:text-amber-100'
            }`}
          >
            Todos (100)
          </button>
          {LEVELS.map((lvl) => {
            const active = selectedLevelId === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedLevelId(lvl.id)}
                className={`px-2.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-amber-400 bg-amber-500 text-stone-950'
                    : 'border-amber-200/15 bg-[#221912] text-stone-300 hover:bg-[#2c2017] hover:text-amber-100'
                }`}
              >
                <span className="font-mono-tabular">{String(lvl.id).padStart(2, '0')}.</span>{' '}
                <span>{lvl.title}</span>
              </button>
            );
          })}
        </div>

        <label className="relative flex items-center shrink-0">
          <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-stone-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar pregunta o fuente..."
            aria-label="Buscar pregunta, tema o fuente"
            className="h-10 w-full lg:w-64 border border-amber-200/20 bg-[#140e0b] pl-9 pr-3 text-xs text-amber-50 placeholder:text-stone-500 focus:border-amber-400 focus:outline-none"
          />
        </label>
      </div>

      {activeLevel && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-amber-200/15 bg-[#221912] px-4 py-3">
          <div>
            <div className="text-xs text-amber-300">
              <span>Nivel {activeLevel.id}</span>
              <span className="mx-2 text-stone-500" aria-hidden="true">
                ·
              </span>
              <span>{activeLevel.questions.length} preguntas de estudio</span>
              <span className="mx-2 text-stone-500" aria-hidden="true">
                ·
              </span>
              <span className="font-mono-tabular">
                Meta {activeLevel.targetDistance.toLocaleString('es-ES')} m
              </span>
            </div>
            <div className="font-display mt-0.5 text-base font-bold text-amber-50">
              {activeLevel.title} — {activeLevel.subtitle}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onStartLevel(activeLevel.id)}
            className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 px-4 py-2 text-xs font-bold text-stone-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Practicar este nivel</span>
          </button>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="border border-amber-200/15 bg-[#221912] p-8 text-center">
          <BookOpen className="mx-auto h-6 w-6 text-amber-300/70" />
          <p className="mt-2 text-sm font-semibold text-amber-50">
            No se encontraron preguntas con ese filtro
          </p>
          <p className="mt-1 text-xs text-stone-400">
            Prueba otra palabra clave o selecciona «Todos (100)».
          </p>
        </div>
      ) : (
        <div className="divide-y divide-amber-200/10 border border-amber-200/15 bg-[#221912]">
          {entries.map(({ levelId, levelTitle, indexInLevel, question }) => (
            <article key={question.id} className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300/90">
                <span className="font-mono-tabular">
                  Nivel {String(levelId).padStart(2, '0')}
                </span>
                <span aria-hidden="true" className="text-stone-500">
                  ·
                </span>
                <span>{levelTitle}</span>
                <span aria-hidden="true" className="text-stone-500">
                  ·
                </span>
                <span className="font-mono-tabular text-stone-400">
                  Pregunta {indexInLevel}/10
                </span>
              </div>

              <h3 className="font-display mt-1.5 text-base sm:text-lg font-bold leading-snug text-amber-50">
                {question.question}
              </h3>

              <ul className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2">
                {question.options.map((opt, idx) => {
                  const isCorrect = idx === question.correctIndex;
                  return (
                    <li
                      key={opt}
                      className={`flex items-start gap-2 border px-3 py-2 text-xs leading-relaxed ${
                        isCorrect
                          ? 'border-emerald-400/50 bg-emerald-950/60 text-emerald-100 font-semibold'
                          : 'border-amber-200/10 bg-[#1a130e]/70 text-stone-400'
                      }`}
                    >
                      <span className="font-mono-tabular shrink-0 pt-0.5 text-amber-400">
                        {idx + 1}.
                      </span>
                      <span className="flex-1">{opt}</span>
                      {isCorrect && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 shrink-0">
                          <Check className="h-3.5 w-3.5" />
                          <span>Correcta</span>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-amber-200/10 text-xs">
                <div className="md:col-span-2 text-stone-200 leading-relaxed">
                  <span className="font-semibold text-amber-200">Explicación: </span>
                  {question.explanation}
                </div>
                <div className="text-stone-300 leading-relaxed">
                  <span className="font-semibold text-amber-200">Fuente: </span>
                  {question.source}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

interface SkinsSectionProps {
  seminaristaSkinId: string;
  desidiaSkinId: string;
  objectSkinId: string;
  onSelectSeminaristaSkin: (skinId: string) => void;
  onSelectDesidiaSkin: (skinId: string) => void;
  onSelectObjectSkin: (skinId: string) => void;
}

export function SkinsSection({
  seminaristaSkinId,
  desidiaSkinId,
  objectSkinId,
  onSelectSeminaristaSkin,
  onSelectDesidiaSkin,
  onSelectObjectSkin,
}: SkinsSectionProps) {
  return (
    <div className="mt-3 space-y-5">
      {/* Seminarista Congregation Skins */}
      <section aria-labelledby="skins-seminarista-title">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-200/15">
          <h2 id="skins-seminarista-title" className="font-display text-base font-bold text-amber-50">
            Seminarista · Hábitos y Congregaciones
          </h2>
          <span className="text-xs text-stone-400">
            Elige el hábito de tu vocación religiosa o diocesana
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {SEMINARISTA_SKINS.map((skin) => {
            const active = skin.id === seminaristaSkinId;
            return (
              <button
                key={skin.id}
                type="button"
                onClick={() => onSelectSeminaristaSkin(skin.id)}
                className={`flex items-start justify-between gap-3 border p-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-amber-400 bg-[#2d2117] text-amber-50'
                    : 'border-amber-200/15 bg-[#221912] text-stone-200 hover:border-amber-300/40 hover:bg-[#291e16]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-amber-50 truncate">{skin.name}</span>
                    {active && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 shrink-0">
                        <Check className="h-3 w-3" />
                        <span>Equipada</span>
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-stone-400">{skin.subtitle}</p>
                </div>

                <div className="flex items-center gap-1 shrink-0 pt-0.5" aria-hidden="true">
                  <span
                    className="h-4 w-4 border border-white/25"
                    style={{ backgroundColor: skin.previewPrimary }}
                  />
                  <span
                    className="h-4 w-4 border border-white/25"
                    style={{ backgroundColor: skin.previewAccent }}
                  />
                  <span
                    className="h-4 w-4 border border-white/25"
                    style={{ backgroundColor: skin.previewCollar }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Desidia Espiritual Skins */}
        <section aria-labelledby="skins-desidia-title">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-200/15">
            <h2 id="skins-desidia-title" className="font-display text-base font-bold text-amber-50">
              Desidia Espiritual
            </h2>
            <span className="text-xs text-stone-400">El perseguidor</span>
          </div>
          <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DESIDIA_SKINS.map((skin) => {
              const active = skin.id === desidiaSkinId;
              return (
                <button
                  key={skin.id}
                  type="button"
                  onClick={() => onSelectDesidiaSkin(skin.id)}
                  className={`flex items-start justify-between gap-3 border p-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-amber-400 bg-[#2d2117] text-amber-50'
                      : 'border-amber-200/15 bg-[#221912] text-stone-200 hover:border-amber-300/40 hover:bg-[#291e16]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-amber-50 truncate">{skin.name}</span>
                      {active && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 shrink-0">
                          <Check className="h-3 w-3" />
                          <span>Equipada</span>
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-stone-400">{skin.subtitle}</p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 pt-0.5" aria-hidden="true">
                    <span
                      className="h-4 w-4 border border-white/25"
                      style={{ backgroundColor: skin.previewPrimary }}
                    />
                    <span
                      className="h-4 w-4 border border-white/25"
                      style={{ backgroundColor: skin.previewHood }}
                    />
                    <span
                      className="h-4 w-4 border border-white/25"
                      style={{ backgroundColor: skin.previewGlow }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Objetos y Obstáculos Skins */}
        <section aria-labelledby="skins-objetos-title">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-200/15">
            <h2 id="skins-objetos-title" className="font-display text-base font-bold text-amber-50">
              Objetos y Obstáculos
            </h2>
            <span className="text-xs text-stone-400">Bancos, libros y medallas</span>
          </div>
          <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {OBJECT_SKINS.map((skin) => {
              const active = skin.id === objectSkinId;
              return (
                <button
                  key={skin.id}
                  type="button"
                  onClick={() => onSelectObjectSkin(skin.id)}
                  className={`flex items-start justify-between gap-3 border p-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-amber-400 bg-[#2d2117] text-amber-50'
                      : 'border-amber-200/15 bg-[#221912] text-stone-200 hover:border-amber-300/40 hover:bg-[#291e16]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-amber-50 truncate">{skin.name}</span>
                      {active && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 shrink-0">
                          <Check className="h-3 w-3" />
                          <span>Equipada</span>
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-stone-400">{skin.subtitle}</p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 pt-0.5" aria-hidden="true">
                    <span
                      className="h-4 w-4 border border-white/25"
                      style={{ backgroundColor: skin.previewWood }}
                    />
                    <span
                      className="h-4 w-4 border border-white/25"
                      style={{ backgroundColor: skin.previewFabric }}
                    />
                    <span
                      className="h-4 w-4 border border-white/25"
                      style={{ backgroundColor: skin.previewMetal }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export function ComoJugarSection() {
  return (
    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-stone-200">
      <section className="border border-amber-200/15 bg-[#221912] p-4 sm:p-5">
        <h2 className="font-display text-base sm:text-lg font-bold text-amber-50">
          01. Objetivo del recorrido
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-stone-300">
          Recorre los 10 escenarios de formación —desde los{' '}
          <span className="font-mono-tabular text-amber-300">1.000 m</span> en Kerigma aumentando{' '}
          <span className="font-mono-tabular text-amber-300">+100 m</span> por nivel hasta los{' '}
          <span className="font-mono-tabular text-amber-300">1.900 m</span> en Apostolado y Misión—
          esquivando obstáculos y superando pruebas de catequesis sin que la{' '}
          <strong className="text-amber-200">Desidia Espiritual</strong> te alcance.
        </p>
        <ul className="mt-3 space-y-1.5 text-xs text-stone-300">
          <li>· Tropezar levemente o fallar una pregunta acerca a la Desidia Espiritual detrás de ti.</li>
          <li>· Un choque frontal o un segundo tropiezo cuando ya está encima termina la carrera.</li>
          <li>· Recoger medallas y hacer esquivas ajustadas sube tu multiplicador hasta x5.</li>
        </ul>
      </section>

      <section className="border border-amber-200/15 bg-[#221912] p-4 sm:p-5">
        <h2 className="font-display text-base sm:text-lg font-bold text-amber-50">
          02. Controles en teclado y móvil
        </h2>
        <dl className="mt-2.5 space-y-2 text-xs">
          <div className="flex items-baseline justify-between gap-4 border-b border-amber-200/10 pb-1.5">
            <dt className="font-semibold text-amber-200">Cambiar de carril</dt>
            <dd className="text-stone-300 text-right">A / D, Flechas o deslizar a los lados</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-b border-amber-200/10 pb-1.5">
            <dt className="font-semibold text-amber-200">Saltar</dt>
            <dd className="text-stone-300 text-right">W, Flecha Arriba, Espacio o deslizar arriba</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-b border-amber-200/10 pb-1.5">
            <dt className="font-semibold text-amber-200">Deslizarse / Caída rápida</dt>
            <dd className="text-stone-300 text-right">S, Flecha Abajo o deslizar abajo</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-b border-amber-200/10 pb-1.5">
            <dt className="font-semibold text-amber-200">Responder catequesis</dt>
            <dd className="text-stone-300 text-right">Teclas 1, 2 o 3 / tocar opción</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="font-semibold text-amber-200">Pausa</dt>
            <dd className="text-stone-300 text-right">P, Escape o botón superior</dd>
          </div>
        </dl>
      </section>

      <section className="border border-amber-200/15 bg-[#221912] p-4 sm:p-5">
        <h2 className="font-display text-base sm:text-lg font-bold text-amber-50">
          03. Obstáculos del seminario
        </h2>
        <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-stone-300">
          <li>
            <strong className="text-amber-200">Bancos bajos y pilas de libros:</strong> salta justo
            encima para recoger los arcos de medallas.
          </li>
          <li>
            <strong className="text-amber-200">Pórticos y vigas elevadas:</strong> deslízate por
            debajo sin perder ritmo.
          </li>
          <li>
            <strong className="text-amber-200">Atriles mayores, bancos altos y carritos rodantes:</strong>{' '}
            cambia de carril; los carritos de libros avanzan hacia ti más rápido.
          </li>
        </ul>
      </section>

      <section className="border border-amber-200/15 bg-[#221912] p-4 sm:p-5">
        <h2 className="font-display text-base sm:text-lg font-bold text-amber-50">
          04. Auxilios y pruebas de catequesis
        </h2>
        <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-stone-300">
          <li>
            <strong className="text-amber-200">Incensario (Escudo):</strong> absorbe un impacto sin
            frenar tu carrera.
          </li>
          <li>
            <strong className="text-amber-200">Rosario Imán y Salto Angelical:</strong> atraen las
            medallas o duplican tu impulso vertical.
          </li>
          <li>
            <strong className="text-amber-200">Impulso Dorado:</strong> pisa las placas luminosas del
            suelo para acelerar invulnerable.
          </li>
          <li>
            <strong className="text-amber-200">Catequesis en ruta:</strong> acertar en menos de{' '}
            <span className="font-mono-tabular">10 s</span> otorga{' '}
            <span className="font-mono-tabular">+150</span> pts,{' '}
            <span className="font-mono-tabular">+5</span> medallas, escudo temporal y aleja a la
            Desidia Espiritual.
          </li>
        </ul>
      </section>
    </div>
  );
}
