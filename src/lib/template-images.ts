import sweater from "@/assets/sweater-template.jpg";
import slipover from "@/assets/template-slipover.jpg";
import hat from "@/assets/template-hat.jpg";
import neckWarmer from "@/assets/template-neck-warmer.jpg";
import hood from "@/assets/template-hood.jpg";
import mittens from "@/assets/template-mittens.jpg";
import type { TemplateKind } from "@/lib/garment-templates";

export const TEMPLATE_IMAGES: Record<TemplateKind, string> = { sweater, slipover, hat, neckWarmer, hood, mittens };
