import { useEffect, useId, useRef, useState, type Ref } from "react";
import { DISPLAY_OPTIONS_KEY, getBrowserStorage, type StorageLike } from "../../game/engine/save";

/**
 * Display & Accessibility options menu.
 *
 * Active toggles: Colourblind-friendly palette (#68), Larger text (#128).
 * Passive status: Reduced motion (already honoured by prefers-reduced-motion).
 */
interface StoredOptions {
  colourblindMode?: boolean;
  largeText?: boolean;
}

type ToggleKey = keyof StoredOptions;

/** Root classes are how the palettes/scales reach CSS — one per toggle. */
const TOGGLE_ROOT_CLASS: Record<ToggleKey, string> = {
  colourblindMode: "cafe-colorblind-mode",
  largeText: "cafe-text-large"
};

interface Option {
  label: string;
  detail: string;
  status: "interactive" | "respected";
  key?: ToggleKey;
}

const OPTIONS: readonly Option[] = [
  {
    label: "Reduced motion",
    status: "respected",
    detail: "Already honoured from your system setting."
  },
  {
    label: "Colourblind-friendly palette",
    status: "interactive",
    key: "colourblindMode",
    detail: "A higher-contrast, hue-independent mode."
  },
  {
    label: "Larger text",
    status: "interactive",
    key: "largeText",
    detail: "Scale the interface text up for easier reading."
  }
];

function loadOptions(storage: StorageLike | null): StoredOptions {
  try {
    const stored = storage?.getItem(DISPLAY_OPTIONS_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : null;
    if (!parsed || typeof parsed !== "object") return {};
    const options = parsed as StoredOptions;
    return {
      colourblindMode: options.colourblindMode === true,
      largeText: options.largeText === true
    };
  } catch {
    return {};
  }
}

function saveOptions(storage: StorageLike | null, opts: StoredOptions): void {
  try {
    storage?.setItem(DISPLAY_OPTIONS_KEY, JSON.stringify(opts));
  } catch {
    // The chosen display options still apply to this session.
  }
}

export function OptionsMenu({
  defaultOpen = false,
  panelRef,
  storage = getBrowserStorage(),
  onOpenPrivacy
}: {
  defaultOpen?: boolean;
  panelRef?: Ref<HTMLDivElement>;
  storage?: StorageLike | null;
  onOpenPrivacy?: () => void;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [settings, setSettings] = useState<StoredOptions>(() => loadOptions(storage));
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const idPrefix = useId();

  useEffect(() => {
    for (const [key, className] of Object.entries(TOGGLE_ROOT_CLASS)) {
      document.documentElement.classList.toggle(
        className,
        Boolean(settings[key as ToggleKey])
      );
    }
    return () => document.documentElement.classList.remove(...Object.values(TOGGLE_ROOT_CLASS));
  }, [settings]);

  function changeOption(key: ToggleKey, checked: boolean) {
    const next = { ...settings, [key]: checked };
    setSettings(next);
    saveOptions(storage, next);
  }

  function openPrivacy() {
    setOpen(false);
    buttonRef.current?.focus();
    onOpenPrivacy?.();
  }

  // Esc closes the panel and returns focus to the trigger.
  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="options-menu">
      <button
        ref={buttonRef}
        type="button"
        className="options-menu__button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="options-menu__icon" aria-hidden="true">⚙</span>
        Display &amp; access.
      </button>

      {open ? (
        <div
          ref={panelRef}
          className="options-menu__panel"
          id={panelId}
          role="group"
          aria-label="Display and accessibility options"
        >
          <ul className="options-menu__list">
            {OPTIONS.map((option) => {
              if (option.status === "interactive" && option.key) {
                const key = option.key;
                const checkboxId = `${idPrefix}-${key}`;
                return (
                  <li key={option.label} className="options-menu__item">
                    <label htmlFor={checkboxId} className="options-menu__toggle">
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={Boolean(settings[key])}
                        onChange={(event) => changeOption(key, event.target.checked)}
                        className="options-menu__toggle-input"
                      />
                      <span className="options-menu__toggle-label">{option.label}</span>
                    </label>
                    <span className="options-menu__item-detail">{option.detail}</span>
                  </li>
                );
              }
              return (
                <li key={option.label} className="options-menu__item">
                  <span className="options-menu__item-head">
                    <span className="options-menu__item-label">{option.label}</span>
                    <span className="options-menu__tag options-menu__tag--respected">
                      Respected
                    </span>
                  </span>
                  <span className="options-menu__item-detail">{option.detail}</span>
                </li>
              );
            })}
          </ul>
          {onOpenPrivacy ? (
            <button type="button" className="options-menu__privacy" onClick={openPrivacy}>
              Privacy
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
