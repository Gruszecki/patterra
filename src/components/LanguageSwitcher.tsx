import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/hooks/use-i18n";
import { LANGUAGES } from "@/lib/i18n";

export function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n();
  const current = LANGUAGES.find((l) => l.id === lang) ?? LANGUAGES[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label={t.topbar.language}
          title={t.topbar.language}
          className="rounded-full border-border/60 bg-card/60 shadow-[var(--shadow-soft)] hover:bg-card"
        >
          <span className="text-xs font-semibold leading-none" aria-hidden>
            {current.abbr}
          </span>
          <Languages className="sr-only h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[10rem]">
        {LANGUAGES.map((l) => (
          <DropdownMenuItem
            key={l.id}
            onClick={() => setLang(l.id)}
            className={l.id === lang ? "font-semibold" : ""}
          >
            <span className="mr-2 text-xs font-semibold leading-none" aria-hidden>
              {l.abbr}
            </span>
            {l.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
