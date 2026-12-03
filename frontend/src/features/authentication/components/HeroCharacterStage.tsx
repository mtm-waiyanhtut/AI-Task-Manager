import { APP_CONFIG } from "@/utils/constants";

export function HeroCharacterStage() {
  return (
    <div className="relative mt-3 flex w-full max-w-md flex-col items-center lg:items-start">
      <div className="relative flex h-80 w-80 items-center justify-center sm:h-[22rem] sm:w-[22rem]">
        {/* Back depth wash */}
        <div
          aria-hidden="true"
          className="animate-atelier-gentle glass-pill absolute z-0 h-64 w-64 rounded-full bg-sky-300/30 dark:bg-sky-500/15"
        />

        {/* Surrounding floating elements at varied z-depth and speeds */}
        <div
          aria-hidden="true"
          className="animate-atelier-medium glass-pill absolute top-6 right-5 z-10 h-12 w-12 rounded-2xl bg-amber-200/55 dark:bg-amber-400/20"
        />
        <div
          aria-hidden="true"
          className="animate-atelier-gentle glass-pill absolute bottom-10 left-2 z-10 h-10 w-10 rounded-full bg-violet-200/60 dark:bg-violet-400/20"
        />
        <div
          aria-hidden="true"
          className="animate-atelier-medium glass-pill absolute top-20 left-4 z-10 h-6 w-6 rounded-full bg-emerald-200/65 dark:bg-emerald-400/25 [animation-delay:-2.5s]"
        />

        {/* Main character floating slowly */}
        <svg
          viewBox="0 0 180 180"
          className="animate-atelier-slow relative z-20 h-72 w-72 drop-shadow-md sm:h-80 sm:w-80"
          role="img"
          aria-label="Cartoon artist character waving with a paint palette"
        >
          {/* Back badge */}
          <circle
            cx="90"
            cy="96"
            r="68"
            className="fill-sky-200/75 dark:fill-sky-500/20"
          />
          <circle
            cx="136"
            cy="48"
            r="14"
            className="fill-amber-300/85 dark:fill-amber-400/30"
          />
          <circle
            cx="42"
            cy="54"
            r="10"
            className="fill-violet-300/85 dark:fill-violet-400/30"
          />

          {/* Torso / Sweater */}
          <path
            d="M52 154 C52 124, 128 124, 128 154 Z"
            className="fill-sky-500 dark:fill-sky-400"
          />

          {/* Neck & Head */}
          <rect
            x="80"
            y="104"
            width="20"
            height="16"
            rx="8"
            className="fill-amber-200"
          />
          <circle
            cx="90"
            cy="82"
            r="32"
            className="fill-amber-200 stroke-foreground/15"
            strokeWidth="2"
          />

          {/* Hair */}
          <path
            d="M58 78 C58 46, 122 44, 122 76 C112 64, 74 64, 58 78 Z"
            className="fill-slate-800 dark:fill-slate-100"
          />

          {/* Eyes & Smile */}
          <circle cx="79" cy="84" r="3.5" className="fill-slate-900" />
          <circle cx="101" cy="84" r="3.5" className="fill-slate-900" />
          <path
            d="M81 95 Q90 103 99 95"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="stroke-slate-900"
          />

          {/* Soft blush cheeks */}
          <ellipse cx="72" cy="91" rx="5" ry="3" className="fill-rose-300/70" />
          <ellipse
            cx="108"
            cy="91"
            rx="5"
            ry="3"
            className="fill-rose-300/70"
          />

          {/* Waving hand */}
          <path
            d="M124 134 L148 106"
            strokeWidth="10"
            strokeLinecap="round"
            className="stroke-amber-200"
          />
          <circle cx="150" cy="103" r="7" className="fill-amber-200" />

          {/* Colorful palette in left hand */}
          <ellipse
            cx="54"
            cy="132"
            rx="18"
            ry="12"
            className="fill-card stroke-foreground/20"
            strokeWidth="2"
          />
          <circle cx="47" cy="130" r="3" className="fill-sky-500" />
          <circle cx="55" cy="128" r="3" className="fill-amber-400" />
          <circle cx="61" cy="133" r="3" className="fill-emerald-400" />
        </svg>
      </div>

      {/* Frameless handwritten graffiti-style studio signature */}
      <div className="animate-atelier-gentle relative z-20 -mt-1 w-full text-center lg:pl-3 lg:text-left [animation-delay:-1.5s]">
        <span
          className="inline-block -rotate-3 select-none text-3xl font-bold tracking-wide text-foreground/90 sm:text-4xl"
          style={{
            fontFamily:
              '"Segoe Script", "Bradley Hand", "Brush Script MT", "Comic Sans MS", cursive',
          }}
        >
          {APP_CONFIG.studio}
        </span>
      </div>
    </div>
  );
}
