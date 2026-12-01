import { SWATCHES } from "@/lib/colors";

/** Cases à cocher de couleurs (envoie des codes hexadécimaux). */
export function SwatchPicker({ name, selected, legend }: { name: string; selected: string[]; legend: string }) {
  const sel = selected.map((s) => s.toUpperCase());
  return (
    <fieldset>
      <legend className="font-medium">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {SWATCHES.map((s) => (
          <label key={s.hex} className="flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-encre bg-white py-1 pr-3 pl-1 text-sm has-[:checked]:bg-encre has-[:checked]:text-white">
            <input type="checkbox" name={name} value={s.hex} defaultChecked={sel.includes(s.hex)} className="sr-only" />
            <span className="h-6 w-6 rounded-full border-2 border-encre" style={{ background: s.hex }} aria-hidden="true" />
            {s.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
