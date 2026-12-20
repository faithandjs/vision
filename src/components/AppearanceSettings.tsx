"use client";
import { LuCheck, LuMonitor, LuMoon, LuSun } from "react-icons/lu";
import { useTheme, type Mode } from "@/context/ThemeProvider";
import { BODY_FONTS, HEADING_FONTS } from "@/lib/fonts";
import { PALETTES, SCENES } from "@/lib/palettes";
import { Sticker } from "./scenes/Stickers";

const MODE_OPTIONS: { value: Mode; label: string; Icon: typeof LuSun }[] = [
  { value: "light", label: "Light", Icon: LuSun },
  { value: "dark", label: "Dark", Icon: LuMoon },
  { value: "system", label: "System", Icon: LuMonitor },
];

/** Mode and theme pickers. Changes apply instantly and are saved on this device. */
export default function AppearanceSettings() {
  const { mode, resolved, palette, heading, body, setMode, setPalette, setHeading, setBody } = useTheme();
  return (
    <div className="space-y-4">
      <section>
        <h3 className="eyebrow mb-2">Mode</h3>
        <div role="radiogroup" aria-label="Mode" className="grid grid-cols-3 gap-1 rounded-2xl bg-surface-muted p-1">
          {MODE_OPTIONS.map(({ value, label, Icon }) => {
            const active = mode === value;
            return (
              <button
                key={value}
                role="radio"
                aria-checked={active}
                onClick={() => setMode(value)}
                className={
                  "flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition " +
                  (active ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink")
                }
              >
                <Icon size={16} /> {label}
              </button>
            );
          })}
        </div>
        {mode === "system" && (
          <p className="mt-2 text-xs text-muted">Follows your device. It&apos;s {resolved} right now.</p>
        )}
      </section>

      <FontPicker label="Heading font" fonts={HEADING_FONTS} value={heading} onChange={setHeading} />
      <FontPicker label="Text font" fonts={BODY_FONTS} value={body} onChange={setBody} />

      <div role="radiogroup" aria-label="Theme" className="space-y-4">
        <section>
          <h3 className="eyebrow mb-2">Colors</h3>
          <div className="grid grid-cols-2 gap-2">
            {PALETTES.map((p) => {
              const c = p[resolved];
              return (
                <ThemeTile key={p.id} name={p.name} active={palette === p.id} onSelect={() => setPalette(p.id)}>
                  {/* Mini preview of the palette in the current mode */}
                  <div className="relative h-14 p-2.5" style={{ background: c.bg }}>
                    <span className="block h-2 w-14 rounded-full opacity-60" style={{ background: c.deep }} />
                    <span className="mt-2 block h-2 w-9 rounded-full opacity-35" style={{ background: c.deep }} />
                    <span className="absolute right-3 bottom-3 h-6 w-12 rounded-full" style={{ background: c.accent }} />
                    <span className="absolute bottom-3.5 left-3 size-4 rounded-full" style={{ background: c.deep }} />
                  </div>
                </ThemeTile>
              );
            })}
          </div>
        </section>

        <section>
          <h3 className="eyebrow mb-2">Scenes</h3>
          <div className="grid grid-cols-2 gap-2">
            {SCENES.map((s) => (
              <ThemeTile key={s.id} name={s.name} active={palette === s.id} onSelect={() => setPalette(s.id)}>
                {/* Mini preview: the scene's sky and its three stickers */}
                <div className="relative h-16 overflow-hidden" style={{ background: s[resolved] }}>
                  <Sticker scene={s.id} n={1} className="absolute -bottom-1 left-2 size-9 -rotate-12" />
                  <Sticker scene={s.id} n={0} className="absolute top-2 left-1/2 size-11 -translate-x-1/2 transition group-hover:scale-110" />
                  <Sticker scene={s.id} n={2} className="absolute right-2 -bottom-1 size-9 rotate-12" />
                </div>
              </ThemeTile>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function FontPicker<T extends string>({
  label,
  fonts,
  value,
  onChange,
}: {
  label: string;
  fonts: readonly { id: T; name: string; css: string }[];
  value: T;
  onChange: (font: T) => void;
}) {
  return (
    <section>
      <h3 className="eyebrow mb-2">{label}</h3>
      <div role="radiogroup" aria-label={label} className="grid grid-cols-4 gap-1.5">
        {fonts.map((f) => {
          const active = value === f.id;
          return (
            <button
              key={f.id}
              role="radio"
              aria-checked={active}
              onClick={() => onChange(f.id)}
              className={
                "flex min-w-0 flex-col items-center rounded-xl border px-0.5 pt-1.5 pb-1 transition " +
                (active ? "border-accent-deep bg-accent/20 ring-1 ring-accent-deep" : "border-line hover:border-muted/60")
              }
            >
              <span aria-hidden className="text-xl leading-8" style={{ fontFamily: f.css }}>
                Aa
              </span>
              <span className="w-full truncate text-center text-[0.65rem] text-muted">{f.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function ThemeTile({
  name,
  active,
  onSelect,
  children,
}: {
  name: string;
  active: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={
        "group relative overflow-hidden rounded-2xl border text-left transition hover:-translate-y-0.5 " +
        (active ? "border-accent-deep ring-2 ring-accent-deep/40" : "border-line hover:border-muted/60")
      }
    >
      {children}
      <div className="flex items-center justify-between gap-2 bg-surface px-3 py-2.5">
        <span className="truncate text-sm font-medium">{name}</span>
        {active && (
          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent-deep text-surface">
            <LuCheck size={12} strokeWidth={3} />
          </span>
        )}
      </div>
    </button>
  );
}
