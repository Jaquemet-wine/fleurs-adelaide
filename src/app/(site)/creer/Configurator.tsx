"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { CatalogItem, CompositionType } from "@/lib/types";
import { estimateRange } from "@/lib/pricing";
import { euros, longDate, range, slotLabel } from "@/lib/format";
import { PALETTES, SWATCHES, hexOf } from "@/lib/colors";
import { FlowerArt } from "@/components/FlowerArt";
import { Bloom } from "@/components/Deco";
import { submitCustomRequest, type CustomPayload } from "@/app/actions/requests";
import { TYPE_PHOTOS } from "@/lib/images";

type Props = {
  types: CompositionType[];
  catalog: CatalogItem[];
  premiumCents: number;
  dates: { date: string; slots: string[] }[];
  demo: boolean;
};

type Nature = "fraiche" | "sechee" | "mix";

const OCCASIONS = ["Anniversaire", "Amour", "Merci", "Naissance", "Mariage", "Deuil", "Fête des mères", "Pour le plaisir", "Autre"];
const RECIPIENTS = ["Moi-même", "Mon amoureux·se", "Ma mère / mon père", "Un·e ami·e", "Un·e collègue", "Un enfant", "Autre"];
const STEPS = ["L'occasion", "Le style", "Les couleurs", "Les fleurs", "Le feuillage", "Les finitions", "Le visuel", "Le petit mot", "Retrait"];
const MAX_FLOWERS = 6;
const MAX_FOLIAGE = 3;
const MAX_OBJECTS = 3;
const MAX_COLORS = 4;

function toggle(list: string[], v: string, max: number) {
  if (list.includes(v)) return list.filter((x) => x !== v);
  if (list.length >= max) return list;
  return [...list, v];
}

function natureOk(item: CatalogItem, n: Nature) {
  if (n === "mix") return true;
  return item.nature === "les_deux" || item.nature === n;
}

export function Configurator({ types, catalog, premiumCents, dates, demo }: Props) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const [occasion, setOccasion] = useState("");
  const [recipient, setRecipient] = useState("");
  const [recipientDetail, setRecipientDetail] = useState("");
  const [typeSlug, setTypeSlug] = useState("");
  const [sizeKey, setSizeKey] = useState("");
  const [nature, setNature] = useState<Nature>("fraiche");
  const [colors, setColors] = useState<string[]>([]);
  const [flowers, setFlowers] = useState<string[]>([]);
  const [foliage, setFoliage] = useState<string[]>([]);
  const [objects, setObjects] = useState<string[]>([]);
  const [cardWanted, setCardWanted] = useState(false);
  const [cardMessage, setCardMessage] = useState("");
  const [wishes, setWishes] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupSlot, setPickupSlot] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [visualUrl, setVisualUrl] = useState<string | null>(null);
  const [visualState, setVisualState] = useState<{ loading: boolean; error: string; left: number | null }>({ loading: false, error: "", left: null });
  const [submitError, setSubmitError] = useState<{ message: string; errors?: Record<string, string> } | null>(null);
  const [pending, startTransition] = useTransition();

  const type = types.find((t) => t.slug === typeSlug);
  const size = type?.sizes.find((s) => s.key === sizeKey);
  const effectiveNature: Nature = type?.nature === "sechee" ? "sechee" : nature;

  const flowerItems = catalog.filter((c) => c.kind === "fleur");
  const foliageItems = catalog.filter((c) => c.kind === "feuillage");
  const objectItems = catalog.filter((c) => c.kind === "objet");
  const chosenHex = colors.map((c) => hexOf(c)!).filter(Boolean);

  const visibleFlowers = useMemo(() => {
    const list = flowerItems.filter((f) => natureOk(f, effectiveNature));
    const score = (f: CatalogItem) => f.colors.filter((c) => chosenHex.includes(c.toUpperCase()) || chosenHex.includes(c)).length;
    return [...list].sort((a, b) => score(b) - score(a));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalog, effectiveNature, colors]);

  const selected = (names: string[], items: CatalogItem[]) => items.filter((i) => names.includes(i.name));
  const estimate = estimateRange({
    type,
    sizeKey,
    flowers: selected(flowers, flowerItems),
    objects: selected(objects, objectItems),
    premiumFlowerCents: premiumCents,
  });

  const previewPalette = chosenHex.length
    ? chosenHex
    : selected(flowers, flowerItems)
        .map((f) => f.colors[0])
        .filter(Boolean);
  const previewFoliage = selected(foliage, foliageItems)
    .map((f) => f.colors[0])
    .filter(Boolean);
  const previewSeed = `${typeSlug}-${sizeKey}-${flowers.join(",")}-${colors.join(",")}`;

  // Si la nature change, on retire les fleurs devenues incompatibles.
  useEffect(() => {
    const ok = (names: string[], items: CatalogItem[]) => names.filter((n) => items.some((i) => i.name === n && natureOk(i, effectiveNature)));
     
    setFlowers((f) => ok(f, flowerItems));
    setFoliage((f) => ok(f, foliageItems));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveNature]);

  // Le visuel généré ne correspond plus si la composition change.
  useEffect(() => {
     
    setVisualUrl(null);
  }, [typeSlug, sizeKey, effectiveNature, colors, flowers, foliage, objects]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const slotsForDate = dates.find((d) => d.date === pickupDate)?.slots ?? [];

  function canContinue(s: number): string | null {
    if (s === 0 && !occasion) return "Choisissez une occasion.";
    if (s === 1 && (!type || !size)) return "Choisissez un type de composition et une taille.";
    if (s === 2 && colors.length === 0) return "Choisissez au moins une couleur.";
    if (s === 3 && flowers.length === 0) return "Choisissez au moins une fleur.";
    return null;
  }
  const blocker = canContinue(step);

  function go(n: number) {
    setStep(n);
    setMaxStep((m) => Math.max(m, n));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function generateVisual() {
    setVisualState((v) => ({ ...v, loading: true, error: "" }));
    try {
      const res = await fetch("/api/visuel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ typeSlug, sizeLabel: size?.label ?? "", nature: effectiveNature, colors, flowers, foliage, objects }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      setVisualUrl(data.url);
      setVisualState({ loading: false, error: "", left: data.left ?? null });
    } catch (e) {
      setVisualState((v) => ({ ...v, loading: false, error: e instanceof Error ? e.message : "Erreur" }));
    }
  }

  function submit() {
    setSubmitError(null);
    const payload: CustomPayload = {
      occasion,
      recipient: [recipient, recipientDetail].filter(Boolean).join(" : "),
      typeSlug,
      sizeKey,
      nature: effectiveNature,
      colors,
      flowers,
      foliage,
      objects,
      visualUrl,
      cardWanted,
      cardMessage,
      wishes,
      pickupDate,
      pickupSlot,
      name,
      email,
      phone,
    };
    startTransition(async () => {
      const res = await submitCustomRequest(payload);
      if (res.ok) router.push(`/demande/${res.token}?nouvelle=1`);
      else setSubmitError({ message: res.message, errors: res.errors });
    });
  }

  const fieldErr = (k: string) => submitError?.errors?.[k];

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        {/* Étapes */}
        <nav aria-label="Étapes" className="-mx-4 overflow-x-auto px-4 pb-2">
          <ol className="flex min-w-max gap-2">
            {STEPS.map((s, i) => (
              <li key={s}>
                <button
                  type="button"
                  disabled={i > maxStep}
                  onClick={() => go(i)}
                  aria-current={i === step ? "step" : undefined}
                  className={`flex items-center gap-2 rounded-full border border-ligne px-3 py-1.5 text-sm font-semibold transition disabled:opacity-40 ${
                    i === step ? "bg-roi text-white" : i < step ? "bg-soleil" : "bg-white"
                  }`}
                >
                  <span aria-hidden="true">{i + 1}</span> {s}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <section className="card-pop mt-6 rounded-[36px] bg-white p-6 sm:p-10" aria-labelledby="step-title">
          <p className="text-sm font-bold tracking-widest text-fuchsia uppercase">
            Étape {step + 1} sur {STEPS.length}
          </p>
          <h2 id="step-title" ref={headingRef} tabIndex={-1} className="mt-1 text-3xl font-black outline-none focus-visible:outline-none sm:text-4xl">
            {
              [
                "C'est pour quelle occasion ?",
                "Quel style de composition ?",
                "Vos couleurs préférées",
                "Choisissez vos fleurs",
                "Un peu de feuillage ?",
                "Les finitions",
                "À quoi ça pourrait ressembler",
                "Un petit mot ?",
                "Retrait et coordonnées",
              ][step]
            }
          </h2>

          <div className="mt-8">
            {step === 0 && (
              <div className="grid gap-8">
                <fieldset>
                  <legend className="font-bold">L&apos;occasion</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {OCCASIONS.map((o) => (
                      <button key={o} type="button" className="chip" aria-pressed={occasion === o} onClick={() => setOccasion(o)}>
                        {o}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="font-bold">Pour qui ?</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {RECIPIENTS.map((r) => (
                      <button key={r} type="button" className="chip" aria-pressed={recipient === r} onClick={() => setRecipient(recipient === r ? "" : r)}>
                        {r}
                      </button>
                    ))}
                  </div>
                  <label className="field mt-4 max-w-md">
                    Un prénom ou une précision <span className="text-sm font-normal text-gris">(facultatif)</span>
                    <input className="input" value={recipientDetail} maxLength={80} onChange={(e) => setRecipientDetail(e.target.value)} placeholder="Ex. ma grand-mère Jeanne, qui adore le bleu" />
                  </label>
                </fieldset>
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-8">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="radiogroup" aria-label="Type de composition">
                  {types.map((t, i) => (
                    <button
                      key={t.slug}
                      type="button"
                      role="radio"
                      aria-checked={typeSlug === t.slug}
                      onClick={() => {
                        setTypeSlug(t.slug);
                        setSizeKey(t.sizes.length === 1 ? t.sizes[0].key : "");
                      }}
                      className={`group overflow-hidden rounded-[24px] border-2 text-left transition hover:-translate-y-0.5 ${
                        typeSlug === t.slug ? "border-roi bg-roi text-white shadow-lg" : "border-transparent bg-roi-light/50"
                      }`}
                    >
                      <span className="block aspect-[4/3] overflow-hidden">
                        {TYPE_PHOTOS[t.slug] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={TYPE_PHOTOS[t.slug]} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                        ) : (
                          <span className="flex h-full items-center justify-center bg-roi-light">
                            <Bloom className="h-16 w-16" color={["#E8177D", "#FFC400", "#FF5C1A", "#6A2FD6", "#2135D4"][i % 5]} center="#FFFFFF" />
                          </span>
                        )}
                      </span>
                      <span className="block p-4">
                        <span className="block font-display text-2xl leading-tight">{t.name}</span>
                        <span className={`mt-1 block text-sm ${typeSlug === t.slug ? "text-white/85" : "text-gris"}`}>{t.description}</span>
                      </span>
                    </button>
                  ))}
                </div>

                {type && (
                  <fieldset>
                    <legend className="font-bold">Taille</legend>
                    <div className="mt-3 flex flex-wrap gap-2" role="radiogroup">
                      {type.sizes.map((s) => (
                        <button key={s.key} type="button" role="radio" aria-checked={sizeKey === s.key} className="chip" onClick={() => setSizeKey(s.key)}>
                          {s.label} <span className="opacity-70">· {range(s.min_cents, s.max_cents)}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}

                {type && type.nature !== "sechee" && (
                  <fieldset>
                    <legend className="font-bold">Fleurs fraîches ou séchées ?</legend>
                    <div className="mt-3 flex flex-wrap gap-2" role="radiogroup">
                      {(
                        [
                          ["fraiche", "Fraîches"],
                          ["sechee", "Séchées (se gardent des mois)"],
                          ["mix", "Un mélange des deux"],
                        ] as const
                      ).map(([k, l]) => (
                        <button key={k} type="button" role="radio" aria-checked={nature === k} className="chip" onClick={() => setNature(k)}>
                          {l}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-8">
                <fieldset>
                  <legend className="font-bold">Des palettes toutes prêtes</legend>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {PALETTES.map((p) => {
                      const on = p.colors.length === colors.length && p.colors.every((c) => colors.includes(c));
                      return (
                        <button
                          key={p.name}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setColors(p.colors)}
                          className={`flex items-center gap-3 rounded-[20px] border border-ligne p-3 text-left font-semibold ${on ? "bg-encre text-white" : "bg-creme"}`}
                        >
                          <span className="flex -space-x-2" aria-hidden="true">
                            {p.colors.map((c) => (
                              <span key={c} className="h-8 w-8 rounded-full border border-ligne" style={{ background: hexOf(c) }} />
                            ))}
                          </span>
                          {p.name}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="font-bold">
                    Ou couleur par couleur <span className="font-normal text-gris">({colors.length}/{MAX_COLORS})</span>
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-3">
                    {SWATCHES.map((s) => {
                      const on = colors.includes(s.name);
                      return (
                        <button
                          key={s.name}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setColors((c) => toggle(c, s.name, MAX_COLORS))}
                          className={`flex flex-col items-center gap-1 rounded-2xl p-2 text-sm font-medium ${on ? "bg-encre text-white" : ""}`}
                        >
                          <span className={`h-12 w-12 rounded-full border border-ligne ${on ? "ring-4 ring-soleil" : ""}`} style={{ background: s.hex }} aria-hidden="true" />
                          {s.name}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </div>
            )}

            {step === 3 && (
              <ItemGrid
                items={visibleFlowers}
                selected={flowers}
                max={MAX_FLOWERS}
                onToggle={(n) => setFlowers((f) => toggle(f, n, MAX_FLOWERS))}
                premiumCents={premiumCents}
                matchColors={chosenHex}
                hint="Les fleurs qui correspondent à vos couleurs sont en premier. Les fleurs de saison disponibles évoluent au fil de l'année."
              />
            )}

            {step === 4 && (
              <ItemGrid
                items={foliageItems.filter((f) => natureOk(f, effectiveNature))}
                selected={foliage}
                max={MAX_FOLIAGE}
                onToggle={(n) => setFoliage((f) => toggle(f, n, MAX_FOLIAGE))}
                premiumCents={premiumCents}
                hint="Facultatif : sans choix, Elisabeth ajoute la verdure qui va bien."
              />
            )}

            {step === 5 && (
              <ItemGrid
                items={objectItems}
                selected={objects}
                max={MAX_OBJECTS}
                onToggle={(n) => setObjects((o) => toggle(o, n, MAX_OBJECTS))}
                premiumCents={premiumCents}
                showExtra
                hint="Emballage, contenant, petit cadeau : facultatif."
              />
            )}

            {step === 6 && (
              <div className="grid gap-8 md:grid-cols-2">
                <figure>
                  <div className="card-pop shape-arch aspect-[3/4] overflow-hidden bg-creme">
                    <Mosaic
                      items={[...selected(flowers, flowerItems), ...selected(foliage, foliageItems)]}
                      fallback={<FlowerArt seed={previewSeed} palette={previewPalette} foliage={previewFoliage} variant={effectiveNature === "sechee" ? "seche" : "bouquet"} className="h-full w-full" title="Aperçu illustré de votre composition" />}
                    />
                  </div>
                  <figcaption className="mt-3 text-sm text-gris">Vos fleurs et feuillages choisis.</figcaption>
                </figure>
                <figure>
                  <div className="card-pop shape-petal relative flex aspect-[3/4] items-center justify-center overflow-hidden bg-violet-light">
                    {visualUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={visualUrl} alt="Visuel d'inspiration généré pour votre composition" className="h-full w-full object-cover" />
                    ) : (
                      <div className="p-6 text-center">
                        <p className="font-display text-xl font-bold">Envie de voir un rendu plus réaliste ?</p>
                        <button type="button" className="btn btn-fuchsia mt-4" onClick={generateVisual} disabled={visualState.loading}>
                          {visualState.loading ? "Création du visuel…" : "Générer un visuel"}
                        </button>
                        {visualState.loading && <p className="mt-3 text-sm">Cela prend une dizaine de secondes.</p>}
                      </div>
                    )}
                  </div>
                  <figcaption className="mt-3 text-sm text-gris">
                    Visuel d&apos;inspiration créé par intelligence artificielle : le bouquet réel sera composé à la main avec les fleurs du moment.
                    {visualUrl && (
                      <button type="button" className="ml-2 font-bold underline" onClick={generateVisual} disabled={visualState.loading}>
                        {visualState.loading ? "Création…" : "Un autre ?"}
                      </button>
                    )}
                  </figcaption>
                  {visualState.error && (
                    <p className="mt-2 font-medium text-fuchsia" role="alert">
                      {visualState.error}
                    </p>
                  )}
                  {visualState.left !== null && <p className="mt-1 text-sm text-gris">Encore {visualState.left} visuel(s) possible(s) aujourd&apos;hui.</p>}
                </figure>
              </div>
            )}

            {step === 7 && (
              <div className="grid max-w-2xl gap-6">
                <fieldset>
                  <legend className="font-bold">Ajouter une carte avec un message ?</legend>
                  <div className="mt-3 flex gap-2" role="radiogroup">
                    <button type="button" role="radio" aria-checked={cardWanted} className="chip" onClick={() => setCardWanted(true)}>
                      Oui, avec un mot
                    </button>
                    <button type="button" role="radio" aria-checked={!cardWanted} className="chip" onClick={() => setCardWanted(false)}>
                      Non merci
                    </button>
                  </div>
                </fieldset>
                {cardWanted && (
                  <label className="field">
                    Votre message <span className="text-sm font-normal text-gris">({cardMessage.length}/250)</span>
                    <textarea className="input" maxLength={250} value={cardMessage} onChange={(e) => setCardMessage(e.target.value)} placeholder="Joyeux anniversaire maman, avec tout notre amour…" />
                  </label>
                )}
                <label className="field">
                  Autre chose à préciser à Elisabeth ? <span className="text-sm font-normal text-gris">(facultatif)</span>
                  <textarea className="input" maxLength={1500} value={wishes} onChange={(e) => setWishes(e.target.value)} placeholder="Une fleur à éviter, une ambiance, un budget maximum…" />
                </label>
              </div>
            )}

            {step === 8 && (
              <div className="grid gap-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="field">
                    Jour de retrait
                    <select
                      className="input"
                      value={pickupDate}
                      onChange={(e) => {
                        setPickupDate(e.target.value);
                        setPickupSlot("");
                      }}
                      aria-invalid={!!fieldErr("pickup")}
                    >
                      <option value="">Choisir un jour</option>
                      {dates.map((d) => (
                        <option key={d.date} value={d.date}>
                          {longDate(d.date)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    Créneau
                    <select className="input" value={pickupSlot} onChange={(e) => setPickupSlot(e.target.value)} disabled={!pickupDate} aria-invalid={!!fieldErr("pickup")}>
                      <option value="">{pickupDate ? "Choisir un créneau" : "Choisissez d'abord un jour"}</option>
                      {slotsForDate.map((s) => (
                        <option key={s} value={s}>
                          {slotLabel(s)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {fieldErr("pickup") && <p className="font-medium text-fuchsia">{fieldErr("pickup")}</p>}
                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="field">
                    Nom et prénom
                    <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" aria-invalid={!!fieldErr("name")} />
                    {fieldErr("name") && <span className="text-sm text-fuchsia">{fieldErr("name")}</span>}
                  </label>
                  <label className="field">
                    E-mail
                    <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" aria-invalid={!!fieldErr("email")} />
                    {fieldErr("email") && <span className="text-sm text-fuchsia">{fieldErr("email")}</span>}
                  </label>
                  <label className="field">
                    Téléphone <span className="text-sm font-normal text-gris">(conseillé)</span>
                    <input className="input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
                  </label>
                </div>
                <div className="rounded-[24px] bg-soleil-light p-5">
                  <p className="font-bold">Et ensuite ?</p>
                  <p className="mt-1">
                    Elisabeth étudie votre demande et vous confirme un prix définitif (dans la fourchette, sauf ajustement que vous validerez). Vous choisissez
                    alors de payer en ligne ou en espèces au retrait. Rien n&apos;est débité maintenant.
                  </p>
                </div>
                {submitError && (
                  <p className="font-medium text-fuchsia" role="alert">
                    {submitError.message}
                  </p>
                )}
                {demo && <p className="rounded-2xl bg-orange-light p-4 text-sm">Mode démonstration : l&apos;envoi sera refusé tant que la base n&apos;est pas branchée.</p>}
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t-2 border-dashed border-encre/20 pt-6">
            <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)} disabled={step === 0}>
              ← Retour
            </button>
            <div className="flex items-center gap-4">
              {blocker && <p className="text-sm text-gris">{blocker}</p>}
              {step < STEPS.length - 1 ? (
                <button type="button" className="btn btn-roi" onClick={() => go(step + 1)} disabled={!!blocker}>
                  Suivant →
                </button>
              ) : (
                <button type="button" className="btn btn-fuchsia" onClick={submit} disabled={pending || !pickupSlot || !name || !email}>
                  {pending ? "Envoi…" : "Envoyer ma demande"}
                </button>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Récapitulatif */}
      <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Récapitulatif de votre composition">
        <div className="card-pop overflow-hidden rounded-[36px] bg-white">
          <div className="aspect-[4/3] overflow-hidden border-b-2 border-encre">
            {visualUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={visualUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <Mosaic
                items={[...selected(flowers, flowerItems), ...selected(foliage, foliageItems)]}
                fallback={<FlowerArt seed={previewSeed} palette={previewPalette} foliage={previewFoliage} variant={effectiveNature === "sechee" ? "seche" : "bouquet"} className="h-full w-full" />}
              />
            )}
          </div>
          <div className="grid gap-3 p-6 text-sm">
            <p className="font-display text-xl font-bold">Ma composition</p>
            <Line label="Occasion" value={[occasion, recipient].filter(Boolean).join(" · ")} />
            <Line label="Style" value={type ? `${type.name}${size ? ` · ${size.label}` : ""}` : ""} />
            <Line label="Nature" value={type ? { fraiche: "Fraîches", sechee: "Séchées", mix: "Mélange" }[effectiveNature] : ""} />
            {colors.length > 0 && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-gris">Couleurs</span>
                <span className="flex -space-x-1.5">
                  {colors.map((c) => (
                    <span key={c} title={c} className="h-6 w-6 rounded-full border border-ligne" style={{ background: hexOf(c) }} />
                  ))}
                </span>
              </div>
            )}
            <Line label="Fleurs" value={flowers.join(", ")} />
            <Line label="Feuillage" value={foliage.join(", ")} />
            <Line label="Finitions" value={objects.join(", ")} />
            <Line label="Carte" value={cardWanted ? "Oui" : ""} />
            <div className="mt-2 rounded-2xl bg-nuit p-4 text-white">
              <p className="text-xs font-bold tracking-widest uppercase opacity-80">Fourchette indicative</p>
              <p className="font-display text-2xl font-black">{estimate ? range(estimate.min, estimate.max) : "—"}</p>
              <p className="mt-1 text-xs opacity-85">Prix confirmé ensuite par Elisabeth.</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-3">
      <span className="shrink-0 text-gris">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

function ItemGrid({
  items,
  selected,
  max,
  onToggle,
  premiumCents,
  matchColors = [],
  showExtra,
  hint,
}: {
  items: CatalogItem[];
  selected: string[];
  max: number;
  onToggle: (name: string) => void;
  premiumCents: number;
  matchColors?: string[];
  showExtra?: boolean;
  hint: string;
}) {
  return (
    <div>
      <p className="text-gris">
        {hint} <strong className="text-encre">({selected.length}/{max})</strong>
      </p>
      {items.length === 0 ? (
        <p className="mt-6">Rien de disponible pour ce choix en ce moment.</p>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {items.map((it) => {
            const on = selected.includes(it.name);
            const full = !on && selected.length >= max;
            const match = matchColors.length > 0 && it.colors.some((c) => matchColors.includes(c));
            return (
              <button
                key={it.id}
                type="button"
                aria-pressed={on}
                disabled={full}
                onClick={() => onToggle(it.name)}
                className={`group relative flex flex-col items-start overflow-hidden rounded-[22px] border-2 text-left transition hover:-translate-y-0.5 disabled:opacity-40 ${
                  on ? "border-roi bg-roi text-white shadow-lg" : "border-transparent bg-roi-light/40"
                }`}
              >
                <span className="relative block aspect-square w-full overflow-hidden bg-white">
                  {it.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={it.image_url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  ) : (
                    <span className="flex h-full items-center justify-center">
                      <Bloom className="h-16 w-16" color={it.colors[0] ?? "#2E9E5B"} center={it.colors[1] ?? "#FFC400"} petals={it.kind === "feuillage" ? 5 : 8} />
                    </span>
                  )}
                  {on && (
                    <span className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-roi text-white ring-2 ring-white" aria-hidden="true">
                      ✓
                    </span>
                  )}
                </span>
                <span className="flex w-full flex-col items-start gap-2 p-3">
                <span className="font-semibold leading-tight">{it.name}</span>
                {it.colors.length > 0 && (
                  <span className="flex gap-1" aria-hidden="true">
                    {it.colors.slice(0, 5).map((c) => (
                      <span key={c} className="h-3.5 w-3.5 rounded-full border border-encre/60" style={{ background: c }} />
                    ))}
                  </span>
                )}
                <span className="flex flex-wrap gap-1 text-xs font-bold">
                  {it.is_premium && <span className="rounded-full bg-fuchsia px-2 py-0.5 text-white">Premium +{euros(premiumCents)}</span>}
                  {showExtra && it.extra_cents > 0 && <span className="rounded-full bg-soleil px-2 py-0.5 text-encre">+{euros(it.extra_cents)}</span>}
                  {showExtra && it.extra_cents === 0 && <span className="rounded-full bg-feuille-light px-2 py-0.5 text-encre">Inclus</span>}
                  {match && !on && <span className="rounded-full bg-roi-light px-2 py-0.5 text-encre">Dans vos couleurs</span>}
                  {it.nature === "sechee" && <span className="rounded-full bg-orange-light px-2 py-0.5 text-encre">Séchée</span>}
                </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Mosaic({ items, fallback }: { items: CatalogItem[]; fallback: React.ReactNode }) {
  const pics = items.filter((i) => i.image_url).slice(0, 6);
  if (pics.length === 0) return <>{fallback}</>;
  const cols = pics.length === 1 ? "grid-cols-1" : pics.length <= 4 ? "grid-cols-2" : "grid-cols-3";
  return (
    <div className={`grid h-full w-full gap-1 ${cols}`}>
      {pics.map((p) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={p.id} src={p.image_url!} alt={p.name} className="h-full min-h-0 w-full object-cover" />
      ))}
    </div>
  );
}
