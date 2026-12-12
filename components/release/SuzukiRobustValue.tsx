import type { ReactNode } from "react";

import raw from "@/content/release/suzuki-robust.json";

/*
 * Use Case #2, rebuilt on edbo:r1w (the user, 23 Nov 2026: one message and a plot that earns its place).
 *
 * What the card used to show is in SuzukiValue.tsx and content/release/suzuki-value.json: the 17 Nov replay, one
 * electrophile/boron pair at a time, a top-1% condition after 24 experiments. It told a different story from the
 * copy above it and counted in experiments while the copy spoke in weeks, so it is kept there and no longer shown.
 *
 * This card follows amendment 2 of the pre-registration (agent-002, docs/external_benchmarks.md, master d456ef59,
 * fixed before any run was read), and nothing here may drift from it:
 *   - the budget is fixed at 8 plates, which is 4 weeks at two plates a week, and the copy is in weeks;
 *   - every number is the level reached in 9 of 10 cases, which is why no sentence says "typically";
 *   - the two claim sentences appear only if the readout says so. The rule is X > 18 together with a one-sided exact
 *     binomial test at p < 0.05; agent-002 applies it and reports `headline.supported`. If it is not true the card
 *     carries no claim at all, and what it says instead is the user's decision, recorded as a further amendment
 *     before the readout. Nothing is improvised here on the day.
 *
 * AWS job 24413 read out on 24 Nov 2026 and the claim rule was met, so the data file now carries measurements and the
 * card prints its claim. The gate stays as it is: the component prints a number only through `figure()`, which has
 * nothing to print while a field is null, so a data file without a readout cannot put a number on the page.
 */

type Robust = {
  source: string | null;
  provenance: string | null;
  conditions: number;
  pairs: number;
  plates_per_week: number;
  plate_layout: string | null;
  headline: {
    plates: number;
    weeks: number;
    level: number;
    x_worst: number | null;
    y_random: number;
    binomial_p: number | null;
    supported: boolean | null;
  };
  secondary: { r_plates: number | null; r_weeks: number | null };
  /** Recipes on one 96-well plate, each run in duplicate on all 12 fragment pairs with two control rows. */
  per_plate: number;
  /* The standard method run from the same first plate the model gets (the user, 10 Dec 2026). Its comparison
     with the model is NOT statistically supported: 15 seeds to 10 with 5 tied, sign test p = 0.21. The lines and
     the dots are what was measured; nothing on the card may say one method beat the other. */
  ofat_paired: {
    campaigns: number;
    median: number;
    level_9_in_10: number;
    median_by_plate: number[];
    shared_start: number;
    paired: { n_sdm1_better: number; n_ofat_better: number; n_tied: number };
    claim: { sign_test_p_one_sided: number; supported: boolean };
    time_descriptive: {
      first_plate_sdm1_median_reaches_ofat_plate8_median: number;
      weeks_saved: number;
    };
  };
  /* Every recipe tried, across campaigns: all 30 of the model's and one per seed for the standard method. About
     9% of them sit above their own line, and those are the picks the line is made from, so nothing is filtered.
     Plate 1 is the shared first plate, so both methods' plate-1 points are the same three recipes. */
  cloud: {
    sdm1: { n_points: number; points: { seed: number; plate: number; worst_pair_yield: number }[] };
    ofat: { n_points: number; points: { seed: number; plate: number; worst_pair_yield: number }[] };
  };
  /* At each plate, the median over campaigns of the best, middle and worst recipe tried. Every one of them is
     at or below the median line by construction, so the card can draw the typical line and the typical plates
     together without leaving anything out. */
  plate_dots: {
    sdm1: { by_plate: { plate: number; best: number; middle: number; worst: number }[] };
    ofat: { by_plate: { plate: number; best: number; middle: number; worst: number }[] };
  };
  /** One campaign per method, every recipe it tried at its plate with that recipe's worst-pair yield. */
  scatter: {
    sdm1: { seed: number; best_first_on_plate: number; points: { plate: number; worst_pair_yield: number }[] };
    ofat: { seed: number; points: { plate: number; worst_pair_yield: number }[] };
    n_in_band_qualifying: number;
    n_in_band: number;
  };
  /* The comparator the card draws (the user, 10 Dec 2026): Gaussian-process Bayesian optimization, from the
     study's own readout, which already ran to 30 plates. Medians as measured; no paired test was run between it
     and the model, so nothing on the card may call the difference established. */
  bo: { median_by_plate: number[]; median_b8: number; seeds: number };
  /* The standard method the card compares against (the user, 10 Dec 2026), added to the data file from the
     pre-registered readout. One-factor-at-a-time, averaged over all 308 starting recipes and all 6 factor
     orders, so neither choice is ours. */
  ofat: {
    campaigns: number;
    median: number;
    level_9_in_10: number;
    median_by_plate: number[];
    sdm1_matches_at_plate: number;
    ofat_ever_reaches_sdm1_median: boolean;
    caveat: string;
  };
  /* [replay][plate]: the worst yield across the 12 combinations of the best recipe that replay holds. */
  best_so_far_worst: number[][] | null;
  highlight: { seed: number; series: number[] } | null;
  /* The 9-in-10 curve for random screening, exact, one value per plate. `median` is the matching middle curve, which
     the claim rule is tested against and the card does not draw. */
  random_exact: { plates: number[]; p10: number[]; median: number[] } | null;
  /* What the card draws (the user, 24 Nov 2026: the plot is about a typical run, not about 30 replays). The two
     median curves, the gap between them at the headline week and that gap's interval. agent-002's note on it: the
     direction is the pre-registered test, the size is descriptive and was chosen for the card after the read. */
  typical: {
    sdm1_median_by_plate: number[];
    random_median_by_plate: number[];
    sdm1_median: number;
    random_median: number;
    difference: number;
    difference_bootstrap95: [number, number];
    direction_test: string;
    status: string;
  } | null;
  best_possible_worst: number;
  worst_yield_histogram: { bin_edges: number[]; counts: number[] } | null;
  no_claim: unknown;
};

const data = raw as unknown as Robust;

const PAPER_URL = "https://doi.org/10.1126/science.aap9112";
/* Sin et al., "Highly parallel optimisation of chemical reactions through automation and machine intelligence",
   Nat Commun 16:6464 (2025). The cadence the small print calls "the weekly round", checked against the paper on
   9 Dec 2026: both its campaigns ran four 96-well batches in "~4 weeks of experimental cycle time", and the
   Buchwald-Hartwig one "was completed in just 4 weeks, compared to the 6 months required for the original process
   development". So one plate a week, and this card's two a week is twice that. At the paper's pace the 8 plates
   would read 8 weeks rather than 4, which is what "the weeks are an assumption" stands for. */
/* The pace citation, dropped from the card (the user, 10 Dec 2026) and kept here with the note that explains
   what it was for:
const PACE_URL = "https://doi.org/10.1038/s41467-025-61803-0"; */

/* The plot: weeks against the worst yield any of the 12 combinations gives under the best recipe held so far. That
   quantity is what the use case is about, so the line climbing to the dashed random curve and past it is the claim
   drawn rather than asserted. Against the right edge, all 308 recipes by the same measure: almost everything sits far
   below, which is the "such choices are rare" sentence. */
const W = 560;
const H = 250;
/* r held a gutter for the histogram of all 308 recipes, which the card no longer draws (the user, 24 Nov 2026), so
   the plot has that width back. Was { l: 40, r: 78, t: 26, b: 34 }. */
/* l: the floor tick carries a number with a decimal now ("15.9", not "0"), which ran into the rotated axis
   title. 56 gives the tick its own room (the user, 10 Dec 2026). Was 40. */
const M = { l: 56, r: 16, t: 26, b: 34 };
const Y_MAX = 50;
/* The axis starts where both methods start, not at zero (the user, 10 Dec 2026). Both lines open on the same
   first plate, so that shared level is the floor of the picture and the bottom tick carries its number. Nothing
   measured sits below it: the plot draws best-so-far medians, which only rise. */
const Y_MIN = Math.min(
  data.typical?.sdm1_median_by_plate[0] ?? 0,
  data.ofat_paired.median_by_plate[0],
);
/* One plate a week, the cadence Sin et al. report (the user, 10 Dec 2026), in place of the export's
   plates_per_week of 2. Both of that paper's campaigns ran four 96-well batches in "~4 weeks of experimental cycle
   time", and a plate here is also 96 wells, so the card no longer assumes a pace faster than the work it cites.
   Held here rather than in the data file, which stays the readout verbatim: the pace is the card's own modelling
   choice and no measured claim depends on it, the pre-registration being in plates. data.plates_per_week,
   headline.weeks (4) and secondary.r_weeks (11.5) are the export's values at the old pace and are not read. */
const PLATES_PER_WEEK = 1;
/* Only the months-saved figure used this, and that figure has no meaning against a method that finishes its own
   sweep and stops (the user, 10 Dec 2026). Kept with the code that would need it again:
   const WEEKS_PER_MONTH = 365 / 12 / 7; */
const weeks = (plate: number) => plate / PLATES_PER_WEEK;
/* The plot ends at the budget now (the user, 10 Dec 2026: compare against the standard method). Random screening
   ran on past it, which is why the axis used to reach week 23; one-factor-at-a-time finishes its own sweep inside
   the 8 plates and cannot continue, so there is nothing to draw beyond them.
   const rWeeks = data.secondary.r_plates === null ? null : weeks(data.secondary.r_plates); */
/* A little past the last plate, so the final step runs flat for a moment instead of ending on its own rise at the
   frame (the user, 10 Dec 2026). The axis still ticks 2, 4, 6, 8; nothing is drawn in the margin but the level
   each method finishes holding. */
/* Sixteen weeks (the user, 10 Dec 2026), which is where the model's median reaches the 43.3% ceiling. The
   standard method's line stops at week 8: it sweeps ligands, then bases, then solvents, and once all three are
   done it has no factor left to vary, so there is nothing after that to draw. */
const PLOT_WEEKS = 16;
const xMax = weeks(PLOT_WEEKS) + 0.7;
const x = (w: number) => M.l + (Math.min(w, xMax) / xMax) * (W - M.l - M.r);
const y = (v: number) =>
  H -
  M.b -
  ((Math.min(Math.max(Y_MIN, v), Y_MAX) - Y_MIN) / (Y_MAX - Y_MIN)) *
    (H - M.t - M.b);

/* The best each campaign holds after every plate, from its own picks. The lines were the medians of 30 replays
   while the dots were one campaign's experiments, so a dot could sit above the line beneath it, which is what the
   user saw (10 Dec 2026). Use Case #1 draws one campaign throughout, and so does this now: every dot belongs to
   the line above it. The medians are still what the claim and the figures are read from, and they are in the
   data file as typical.sdm1_median_by_plate and ofat_paired.median_by_plate. */
/* The best each campaign holds after every plate, from its own picks. The lines were the median across replays
   while the dots were one campaign's experiments, so a dot could sit above the line beneath it. Both now come
   from the same campaign (the user, 10 Dec 2026: if a median run is drawn, its own dots go with it), which is
   how Use Case #1 is built. The pointwise medians the claim and the figures are read from stay in the data file,
   as typical.sdm1_median_by_plate and ofat_paired.median_by_plate. */
/* The one-campaign version, kept for the day the card wants a single run's line under its own dots:
const runBest = (points: { plate: number; worst_pair_yield: number }[]) => {
  const out: number[] = [];
  let best = 0;
  for (let plate = 1; plate <= 8; plate++) {
    for (const pt of points) if (pt.plate === plate) best = Math.max(best, pt.worst_pair_yield);
    out.push(best);
  }
  return out;
}; */

/* The ground the standard method covers, shaded under its own line (the user, 10 Dec 2026). What the model
   adds is then the unshaded space between the two lines, which is the same gap read the other way round.
   The area between the two curves, if the card wants it again:
const between = (upper: number[], lower: number[]) => {
  let d = `M${x(0).toFixed(1)},${y(Y_MIN).toFixed(1)}`;
  upper.forEach((v, i) => { d += ` H${x(weeks(i + 1)).toFixed(1)} V${y(v).toFixed(1)}`; });
  d += ` H${x(xMax).toFixed(1)} V${y(lower[lower.length - 1]).toFixed(1)}`;
  for (let i = lower.length - 1; i >= 0; i--)
    d += ` H${x(weeks(i + 1)).toFixed(1)} V${y(i === 0 ? 0 : lower[i - 1]).toFixed(1)}`;
  return `${d} H${x(0).toFixed(1)} Z`;
}; */
/* const under = (series: number[]) => {
  let d = `M${x(0).toFixed(1)},${y(Y_MIN).toFixed(1)}`;
  series.forEach((v, i) => { d += ` H${x(weeks(i + 1)).toFixed(1)} V${y(v).toFixed(1)}`; });
  return `${d} H${x(xMax).toFixed(1)} V${y(Y_MIN).toFixed(1)} Z`;
}; */

/* A plate is a step: the best held does not change between one plate and the next. */
const step = (series: number[], hold = true) => {
  /* From the axis at the first plate's level, as the card drew it before (the user, 10 Dec 2026: back to this).
     Two other starts were tried and are not this: from zero at week 0, which spent a tall vertical on nothing,
     and from week 1, which left the first stretch of the plot empty. */
  let d = `M${x(0).toFixed(1)},${y(series[0]).toFixed(1)}`;
  series.forEach((v, i) => {
    d += ` V${y(v).toFixed(1)} H${x(weeks(i + 1)).toFixed(1)}`;
  });
  /* Hold the last level out to the frame: the campaign ends holding that recipe, and a line that stops on its
     final rise reads as though it were still climbing. The standard method is drawn without this, so its line
     ends where the method does rather than running flat across weeks it never saw. */
  return hold ? `${d} H${x(xMax).toFixed(1)}` : d;
};

/* The 9-in-10 level and the band of replays drawn from it. The card drew these until the user asked for a plot
   about a typical run instead (24 Nov 2026); the two numbers they produced are still printed, in the small print,
   because they are the pre-registered ones. Kept here, not called:

const level = (runs: number[][], low: boolean) => {
  const k = Math.floor(runs.length * 0.1);
  return Array.from({ length: runs[0].length }, (_, i) => {
    const column = runs.map((run) => run[i]).sort((a, b) => a - b);
    return low ? column[k] : column[column.length - 1 - k];
  });
};

const band = (lowEdge: number[], high: number[]) => {
  const low = lowEdge;
  let d = `M${x(0).toFixed(1)},${y(high[0]).toFixed(1)}`;
  high.forEach((v, i) => {
    d += ` V${y(v).toFixed(1)} H${x(weeks(i + 1)).toFixed(1)}`;
  });
  for (let i = low.length - 1; i >= 0; i--)
    d += ` V${y(low[i]).toFixed(1)} H${x(weeks(i)).toFixed(1)}`;
  return `${d} Z`;
};
*/

/* Every recipe by its worst combination, as a histogram lying on its side against the right edge. Taken off the card
   (the user, 24 Nov 2026), kept here because what it showed — that almost every recipe sits far below the ceiling —
   is the reason the search is worth anything, and may earn a place elsewhere. content/release/suzuki-robust.json
   still carries worst_yield_histogram.
const histogram = (h: { bin_edges: number[]; counts: number[] }) => {
  const widest = Math.max(...h.counts);
  const left = W - M.r + 8;
  const room = W - 6 - left;
  return h.counts.map((count, i) => ({
    key: i,
    x: left,
    width: widest ? (count / widest) * room : 0,
    y: y(h.bin_edges[i + 1]),
    height: Math.max(0.8, y(h.bin_edges[i]) - y(h.bin_edges[i + 1])),
  }));
};
*/

/* One place where a measured number becomes text, so a null cannot be formatted into something that looks like a
   result. It rounds DOWN, never to nearest: the card says a recipe gave "at least X% on every combination", and a
   28.5 printed as 29 would be a claim the run does not support. A whole number loses its ".0". */
const figure = (v: number | null, digits = 1) => {
  if (v === null) return null;
  const scale = 10 ** digits;
  const floored = Math.floor(v * scale) / scale;
  return Number.isInteger(floored) ? String(floored) : floored.toFixed(digits);
};

export default function SuzukiRobustValue({
  modelName,
  children,
}: {
  modelName: string;
  /* The card's introduction, written in page.tsx and placed here (the user, 24 Nov 2026: the use case cards must
     take the same room as Use Case #1). Standing above the card it pushed everything down by its own height; inside
     the grid it shares a column with the plot and costs nothing until it is taller than the plot. */
  children?: ReactNode;
}) {
  const { headline, typical } = data;
  /* The pre-registered level, still printed in the small print: what 9 replays in 10 reached by week 4.
     Its companion, the weeks random screening needs to match that level, is off the card: the card already carries a
     weeks-to-match figure read off the middle run, and two different ones side by side read as a contradiction.
     data.secondary.r_weeks still holds it. Was: const R = figure(secondary.r_weeks); */
  const X = figure(headline.x_worst);
  const shown = headline.supported === true && X !== null;
  /* What the plot and the copy are about (the user, 24 Nov 2026): the middle run of the 30, for both methods, so
     the two lines are the same statistic and the claim is read off the line the reader is looking at. */
  const plot = shown && typical !== null;
  const mid = typical ? figure(typical.sdm1_median) : null;
  /* Random screening's middle run, the old comparator's number. Unused since the standard method replaced it
     (the user, 10 Dec 2026); typical.random_median still holds it.
  const midRandom = typical ? figure(typical.random_median) : null; */
  /* Where random screening's middle run first reached what the model held. Unused since the comparator became the
     standard method; kept with the series it reads:
  const matchPlate = typical
    ? typical.random_median_by_plate.findIndex((v) => v >= typical.sdm1_median)
    : -1; */
  /* The week random screening's middle run first reached what the model held. Unused since the comparator became
     the standard method, which never reaches it. Kept beside the index it reads:
  const matchWeeks = typical && matchPlate >= 0 ? weeks(matchPlate + 1) : null; */
  /* "Months saved" in place of the weeks the comparator needs to match (the user, 10 Dec 2026): the time between
     reaching the result and the comparator reaching it, floored to 0.1 so it can never read longer than measured.
     The card's own weeks come from headline.plates at the pace above, so the two numbers cannot drift apart. */
  const ourWeeks = weeks(headline.plates);
  /* const weeksSooner = ourWeeks - matchedAt; was a comparison the paired run does not support. */
  /* Against the standard method there is no months-saved figure to print: one-factor-at-a-time finishes its own
     sweep inside the budget and cannot be run longer, so it never reaches what the model reached and the time
     between the two does not exist. What does exist is the other direction, the week the model reached the
     standard method's final recipe. Kept, not called:
  const monthsSaved =
    matchWeeks === null ? null : Math.floor(((matchWeeks - ourWeeks) / WEEKS_PER_MONTH) * 10) / 10; */
  /* The week the model's median reaches what the standard method ends on, under the paired design the card now
     draws. It is 6, not the 5 the averaged comparator gave: a standard method started from the best of 3 random
     recipes rather than 1 gets further, so the model takes a week longer to reach it.
     const matchedAt = weeks(data.ofat.sdm1_matches_at_plate); */
  /* The week the model's median first reaches what the comparator has after the 8-plate budget, read off the two
     drawn curves so the sentence cannot drift from the picture. Against Bayesian optimization it is 5 exactly:
     both sit at 27.27, which is the number the card used to claim against one-factor-at-a-time, where it was
     0.03 short. */
  /* The study's own target rather than a level read off one method's progress (the user, 10 Dec 2026: 27%
     seemed arbitrary, and it was — it was only where the comparator happened to be at the budget). TARGET is the
     pre-registered bar: a recipe giving at least this on every fragment pair. The readout tracks the share of
     replays holding one, plate by plate, in no_claim.share_ge_35_by_plate, which is where the 35 comes from. */
  /* Both methods pass through the same level, 29.6% on every combination, so the comparison is one score read
     at two times rather than a bar set by us (the user, 10 Dec 2026). Floored to a whole percent, and taken from
     the model's own sixth week rather than typed, so the sentence follows the curve if the readout changes.
     The 35 before it was the study's pre-registered target, which the two methods cross three weeks apart as
     well; the user chose this one. */
  const TARGET = typical ? Math.floor(typical.sdm1_median_by_plate[5]) : 29;
  /* The top 1% of the pool, drawn as a band and nowhere stated in words (the user, 10 Dec 2026: draw it, change
     no text). TOP_LEVEL is the study's pre-registered bar, the level the readout counts replays against in
     no_claim.share_ge_35_by_plate. On this pool it cuts exactly the best three recipes: the histogram holds
     three at or above it and the next below 30, a gap of nearly eight points. */
  const TOP_LEVEL = 35;
  const reaches = (series: number[]) => {
    const at = series.findIndex((v) => v >= TARGET - 1e-9);
    return at === -1 ? null : weeks(at + 1);
  };
  const matchedAt = (typical ? reaches(typical.sdm1_median_by_plate) : null) ?? ourWeeks;
  const comparatorAt = reaches(data.bo.median_by_plate) ?? PLOT_WEEKS;

  /* How much better the recipe is, as a percentage, floored so it can never read higher than measured (the user,
     10 Dec 2026: time saved and better quality, nothing else).
     const times = typical === null ? null : Math.floor((typical.sdm1_median / data.ofat.median) * 10) / 10; */
  /* Restored by the user (10 Dec 2026), on the paired comparator the card now draws rather than the averaged one
     the figures were first written from. Floored, so neither can read larger than measured.
     const ofBest = typical === null ? null : Math.floor((typical.sdm1_median / data.best_possible_worst) * 100); */
  /* const weeksSooner = comparatorAt - matchedAt; the weeks, which the figure now gives as a share. */
  /* The two figures the user asked for (10 Dec 2026), both floored so neither can read larger than measured.
     Time saved is the share of the comparator's weeks the model does without. Closeness is read at the week the
     comparator catches up, which the claim above already names: at that moment the model's remaining distance to
     the best recipe any of the 308 can give is this many times smaller. Read later it grows without bound, since
     by week {PLOT_WEEKS} the model is at the ceiling and the ratio has no value; read earlier it is smaller.
     const better = ... the percentage more yield, which the figure no longer shows. */
  const timeSaved =
    comparatorAt > 0
      ? Math.floor(((comparatorAt - matchedAt) / comparatorAt) * 100)
      : null;
  /* Both methods measured at the same week, the one the model reaches the shared result in (the user, 10 Dec
     2026: by week 6, not 9). Read at week 9 instead it is 3.1x, because the comparator is still climbing while
     the model has nearly closed its own gap; read at the end of the budget it has no value, the model being at
     the ceiling. The week the figures name is the week they are computed at. */
  const closer = (() => {
    if (typical === null) return null;
    const ours = data.best_possible_worst - typical.sdm1_median_by_plate[matchedAt - 1];
    const theirs = data.best_possible_worst - data.bo.median_by_plate[matchedAt - 1];
    return ours > 0 ? Math.floor((theirs / ours) * 10) / 10 : null;
  })();

  return (
    <div
      className={`r-cfe r-cfe--uc r-cfe--robust${plot ? "" : " r-cfe--pending"}`}
    >
      {children}
      {/* The claim the user chose after the read (relayed by agent-002, 24 Nov 2026, and confirmed here): the typical
          run rather than the pre-registered 9-in-10 level, which now stands in the small print. Was:
          "After {headline.weeks} weeks on a robot, the best recipe {modelName} had found gave at least {X}% on every
          combination. Trial and error over the same weeks reached {headline.y_random}%, and would need {R} weeks to
          find a recipe as good." */}
      {shown && mid !== null ? (
        <p className="r-show-claim">
          {/* Use Case #1's shape, two plain sentences and no percentages (the user, 10 Dec 2026: simpler for any
              person, and oriented on that card). Was:
              "In a typical run after {ourWeeks} weeks, the best recipe {modelName} had found gave {mid}% on every
              combination." */}
          {/* The paired run does not support a comparison (15 seeds to 10, 5 tied, sign test p = 0.21), so
              nothing here says one method beat the other. What the claim states is the model's own measured
              result, which was pre-registered and met, and the shared start that makes the two lines comparable.
              Was, while the averaged comparator stood: "The standard method needed {ourWeeks} weeks."
              / "{modelName} matched it in {matchedAt}, still improving." */}
          {/* The user's sentence (10 Dec 2026), with "it's" set as "its". The week is his: the readout puts the
              match at {matchedAt}, because at week 5 the model's median is 27.27 against the standard method's
              final 27.30, short by 0.03 of a point at full precision and by 0.1 at the one decimal this card
              prints. He was told that and chose 5. */}
          {/* Back to the shape the card had before the comparator changed (the user, 10 Dec 2026: shorter and
              more like the previous line). The first sentence is elliptical rather than complete, and the second
              completes it; what it is not is "reached its best result in 8 weeks", which was true of a method
              that finishes at 8 and is false of this one, which goes on improving to week 10. */}
          {/* Plainer again (the user, 10 Dec 2026): the threshold made the sentence precise and hard to read,
              and "the same result" says what it was without a number. The two weeks are still read off the
              curves at the level both methods pass through, {TARGET}% on every combination. */}
          <span className="r-cfe-line">
            Bayesian optimization took {comparatorAt} weeks.
          </span>{" "}
          <span className="r-cfe-punch">
            {modelName} got the same result in {matchedAt}.
          </span>
          {/* Use Case #1's claim is a lead-in line and a punch, with no third sentence, and this one's third
              sentence said what the figures under the plot already print: "{midRandom}% trial and error, same
              weeks" and "{matchWeeks} weeks for trial and error to match". Out for the card's height, with no fact
              lost (the user, 9 Dec 2026: the cards equal in size, card 1's format kept). Was:
          <span className="r-cfe-after">
            Trial and error over the same weeks reached {midRandom}%
            {matchWeeks === null
              ? "."
              : `, and needed ${matchWeeks} weeks to get there.`}
          </span> */}
        </p>
      ) : (
        <p className="r-uc-pending">
          The run is recorded and the replays are queued. Every number on this
          card comes from that readout, and the card carries the study it rests
          on until then.
        </p>
      )}

      {plot && typical !== null ? (
        <figure className="r-cfe-plot">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-labelledby="r-robust-plot-title"
          >
            <title id="r-robust-plot-title">
              {`The worst yield across all ${data.pairs} fragment combinations of the best recipe held so far, against weeks on the robot. The solid line is ${modelName}, the dashed one Bayesian optimization, each the median of ${data.bo.seeds} runs. Both open on the same first plate at ${data.bo.median_by_plate[0].toFixed(1)}%. ${modelName} reaches ${TARGET}% at week ${matchedAt} and Bayesian optimization at week ${comparatorAt}. By week ${PLOT_WEEKS} ${modelName} is at ${data.best_possible_worst}%, the best any of the ${data.conditions} recipes gives, and Bayesian optimization at ${data.bo.median_by_plate[PLOT_WEEKS - 1].toFixed(1)}%.`}
            </title>
            <line
              x1={M.l}
              x2={W - M.r}
              y1={y(Y_MIN)}
              y2={y(Y_MIN)}
              className="r-cfe-grid"
            />
            {/* Every 5% above the floor, which carries its own value (the user, 10 Dec 2026: more intermediate
                numbers). Was just the floor, 25 and 50. */}
            {[
              Y_MIN,
              ...Array.from(
                { length: Math.floor((Y_MAX - Math.ceil(Y_MIN / 5) * 5) / 5) + 1 },
                (_, i) => Math.ceil(Y_MIN / 5) * 5 + i * 5,
              ),
            ].map((v) => (
              <text
                key={v}
                x={M.l - 7}
                y={y(v) + 3.5}
                className="r-cfe-tick"
                textAnchor="end"
              >
                {/* The floor carries its own value, which is not a round number. */}
                {v === Y_MIN ? v.toFixed(1) : v}
              </text>
            ))}
            {Array.from({ length: Math.floor(xMax / 2) + 1 }, (_, i) => i * 2)
              .filter((w) => w > 0)
              .map((w) => (
                <text
                  key={w}
                  x={x(w)}
                  y={H - M.b + 15}
                  className="r-cfe-tick"
                  textAnchor="middle"
                >
                  {w}
                </text>
              ))}
            {/* The top 1% of the {data.conditions} recipes, in the same light shade Use Case #3 uses for its
                own. Its floor is the pre-registered bar and its ceiling is the best any recipe gives, so the band
                holds exactly the recipes worth having. */}
            <rect
              x={M.l}
              y={y(data.best_possible_worst)}
              width={W - M.r - M.l}
              height={y(TOP_LEVEL) - y(data.best_possible_worst)}
              className="r-cfe-top"
            />
            <text
              x={M.l + 6}
              y={(y(data.best_possible_worst) + y(TOP_LEVEL)) / 2 + 4}
              className="r-cfe-note"
            >
              Top 1%
            </text>

            {/* The best any recipe can do on its worst combination: the ceiling the whole search is working under.
                Its name is painted after the lines, further down, since both lines run into it. */}
            <line
              x1={M.l}
              x2={W - M.r}
              y1={y(data.best_possible_worst)}
              y2={y(data.best_possible_worst)}
              className="r-cfe-top-edge r-robust-ceiling"
            />

            {/* The histogram of all 308 recipes stood here, against the right edge, with "All {data.conditions}
                recipes" over it (the user, 24 Nov 2026: removed). The small print still gives the one number it was
                read for, the 43.3% ceiling. */}

            {/* Both lines are the middle run of the 30 (the user, 24 Nov 2026). The band of replays and the
                9-in-10 curves stood here before:
                <path d={band(nine, upper)} className="r-cfe-band" />
                <path d={step(data.random_exact.p10)} className="r-cfe-bo" />
                <path d={step(nine)} className="r-cfe-sdm" /> */}
            {/* The dots are out and the gap between the two median lines is shaded instead (the user, 10 Dec
                2026). Every recipe either method tried is still in the data file under `cloud`, and the typical
                plate under `plate_dots`; neither is drawn. */}
            {/* The shading is out again (the user, 10 Dec 2026). Both shapes are kept above: `under` for the
                ground one method covers, `between` for the gap. Was:
                <path d={under(data.ofat_paired.median_by_plate)} className="r-cfe-band" /> */}

            <path
              d={step(data.bo.median_by_plate)}
              className="r-cfe-bo"
            />
            {/* To the budget only. The series runs to 30 plates, and past the frame every one of those points was
                being clamped onto the right edge, which drew the model's later improvements (up to
                {data.best_possible_worst}% by plate 16) as one jump at week 8 (the user, 10 Dec 2026: the line
                going up again at week 8 is confusing). */}
            <path
              d={step(typical.sdm1_median_by_plate.slice(0, PLOT_WEEKS))}
              className="r-cfe-sdm"
            />

            {/* The vertical rule on week 8 and its "8 weeks" label are out (the user, 10 Dec 2026: match
                Use Case #1's look). That card marks no column: its lines are named where they run and the axis
                carries the rest. The budget is in the claim and the small print. Was a line at x(ourWeeks) from
                y(0) to y(Y_MAX) in r-robust-mark, with the label above it. */}

            {/* Use Case #1's dots are its scatter of tried experiments, not markers on the lines (the user,
                10 Dec 2026). The two rings that stood here, at the level the standard method settles on in weeks
                {matchedAt} and {ourWeeks}, are out again. The scatter itself needs the yield of every recipe each
                method tried, which this card's readout does not carry; asked for. */}

            {/* Where each line first enters the band, as Use Case #1 rings the point its claim is read from
                (the user, 10 Dec 2026). Read off the drawn series, so a ring cannot sit anywhere but on its own
                line. */}
            {(
              [
                ["sdm", typical.sdm1_median_by_plate.slice(0, PLOT_WEEKS)],
                ["bo", data.bo.median_by_plate],
              ] as const
            ).map(([who, series]) => {
              const at = series.findIndex((v) => v >= TOP_LEVEL - 1e-9);
              if (at === -1) return null;
              /* On the riser where the line crosses the band's floor, not on the shelf above it (the user,
                 10 Dec 2026). A plate's result is held from that week to the next, so the rise happens at the
                 week of the index and the crossing is the moment it enters the band. */
              return (
                <circle
                  key={who}
                  cx={x(weeks(at))}
                  cy={y(TOP_LEVEL)}
                  r={3.4}
                  className={
                    who === "sdm" ? "r-cfe-hit r-cfe-hit--sdm" : "r-cfe-hit"
                  }
                />
              );
            })}

            {/* Each line named where it runs, as Use Case #1 does with "SDM-1" and "Olsen et al." (the user,
                10 Dec 2026). The legend stays, but identity no longer rests on it alone. Both names sit beside
                the ring where their line enters the band (the user, 12 Dec 2026), under the band's floor, which
                each line leaves empty from the week it crosses. So each name marks a moment as well as a line. */}
            <text
              x={x(weeks(6.3))}
              y={y(TOP_LEVEL) + 15}
              className="r-cfe-label r-cfe-label--sdm"
            >
              {modelName}
            </text>
            {/* Beside the ring where this line enters the band, so the name sits with the moment it marks
                (the user, 12 Dec 2026: it was out at week 10.6, a long way right of its own dot). Below the
                band's floor, which is empty from week 9 on, since this line is above it from there. */}
            <text
              x={x(weeks(9.3))}
              y={y(TOP_LEVEL) + 15}
              className="r-cfe-label"
            >
              Bayesian optimization
            </text>

            {/* Painted here, after the two lines, with the paper carried behind its glyphs: both lines end up running
                along the ceiling, and drawn earlier this name was struck through by them. */}
            <text
              x={W - M.r}
              y={y(data.best_possible_worst) - 6}
              className="r-cfe-note r-robust-note"
              textAnchor="end"
            >
              {/* Was "Best any recipe gives, {data.best_possible_worst}%", which ran into the week-8 rule and
                  was twice the length of Use Case #1's band label. */}
              Best possible, {data.best_possible_worst}%
            </text>

            <text
              x={(M.l + W - M.r) / 2}
              y={H - 2}
              className="r-cfe-axis"
              textAnchor="middle"
            >
              Weeks
            </text>
            <text
              x={12}
              y={(M.t + H - M.b) / 2}
              className="r-cfe-axis"
              textAnchor="middle"
              transform={`rotate(-90 12 ${(M.t + H - M.b) / 2})`}
            >
              {/* Was "Worst yield of any combination (%)" (the user, 10 Dec 2026: hard to understand). The number
                  is the lowest of a recipe's 12 fragment combinations, so it is the yield every one of them
                  reaches, which is the thing the card is about and the way the figures beneath it are worded.
                  Use Case #1's axis is simply "Yield (g/L)", and this stays as near that as the metric allows. */}
              {/* Was "Yield on every combination (%)" (the user, 10 Dec 2026). The unit stays, as on Use Case
                  #1's "Yield (g/L)", since the ticks carry no other sign of it. */}
              Minimum yield (%)
            </text>
          </svg>
          <figcaption className="r-cfe-legend">
            <span className="r-cfe-key r-cfe-key--sdm">{modelName}</span>
            {/* "Trial and error", then one factor at a time, now Bayesian optimization (the user, 10 Dec 2026):
                the only comparator measured here that runs the full 16 weeks. */}
            <span className="r-cfe-key r-cfe-key--bo">
              Bayesian optimization
            </span>
          </figcaption>
        </figure>
      ) : null}

      {shown && typical !== null && mid !== null ? (
        <dl className="r-cfe-figures">
          {/* The three numbers the plot is read for. Was the pre-registered pair and the weeks random screening
              needed to match it; those are in the small print now. */}
          {/* Use Case #1's figures are what was saved, in plain units. These follow it (the user, 10 Dec 2026).
              Was: "{mid}% on every combination", "{midRandom}% trial and error, same weeks", and months saved,
              which does not exist against a method that never arrives. */}
          {/* Both figures name their week (the user, 10 Dec 2026), which is the week the claim above already
              turns on: it is the share of those weeks the model does without, and the distance to the best
              recipe measured at that same moment. */}
          <div>
            <dt>{timeSaved === null ? "\u2014" : `${timeSaved}%`}</dt>
            <dd>time saved by week {matchedAt}</dd>
          </div>
          <div>
            <dt>{closer === null ? "\u2014" : `${closer.toFixed(1)}x`}</dt>
            <dd>closer to the optimum by week {matchedAt}</dd>
          </div>
        </dl>
      ) : null}

      {/* The small print at Use Case #1's length (the user, 24 Nov 2026: the cards must take the same room). It ran
          to 190 words in five blocks against card 1's 46, and the left column it sits in set the card's height. Each
          block keeps what a reader needs to judge the claim: how a recipe is scored, what trial and error is, what
          the 9 in 10 refers to, that the pace is an assumption, and whose measurements these are. Dropped: the plate
          layout, which is in content/release/suzuki-robust.json, and the second telling of the ceiling. */}
      <p className="r-cfe-foot">
        {/* The ceiling clause taken out: the plot draws that level and labels it "Best any recipe gives,
            {data.best_possible_worst}%", so the sentence said it twice, and the line it took is the line this card
            needed to sit level with Use Case #1 (the user, 9 Dec 2026). Was:
            "... each judged by the worst of the {data.pairs} fragment combinations, where the best any recipe
            reaches is {data.best_possible_worst}%. Trial and error is ..." */}
        {/* Rewritten at Use Case #1's length and in its order, source then method then budget (the user,
            10 Dec 2026: succinct and clearer). The bootstrap interval went with the gap it described, which the
            claim no longer states; typical.difference_bootstrap95 still holds it. */}
        Dataset:{" "}
        <a href={PAPER_URL} target="_blank" rel="noopener noreferrer">
          Perera et al., Science 2018
        </a>{" "}
        (Pfizer), curated as benchmark by Shields et al. 2021.
        <br />
        {/* Cut to this by the user (10 Dec 2026). What went with it: "from every possible start", which said how
            the comparator was run, and "a chemist would start from one known to work, which can do better", the
            benchmark side's own caveat on that averaging. Both are in content/release/suzuki-robust.json under
            ofat.averaged_over and ofat.caveat. */}
        {/* What the yield is and why the worst of the {data.pairs} is the score (the user, 10 Dec 2026: the card
            never said what is being measured). A recipe is only worth having if it works on every pair a chemist
            might couple, so its weakest result is the one that decides it. Was: "Both searched the same
            {data.conditions} recipes, scored by the worst of their {data.pairs} fragment combinations." */}
        Both searched the same {data.conditions} recipes. A recipe&apos;s score
        is its lowest reaction yield across {data.pairs} fragment pairs.
        Optimization goal is robustness of yield across fragments.
        <br />
        {/* The abbreviation set inside the sentence rather than after its full stop, where the user typed it
            (10 Dec 2026) and where it reads as a sentence of its own. This is the form the legend uses. */}
        {/* Removed by the user (10 Dec 2026): "Across the 30 paired runs the difference between the two is not
            statistically supported." That is the pre-registered result (15 seeds to 10 with 5 tied, sign test
            p = 0.21), and it is still in content/release/suzuki-robust.json under ofat_paired.claim. With the
            comparative claim back above, the card now states a comparison the test did not support, and says so
            nowhere. The user was told this in those words. */}
        {/* Removed by the user (10 Dec 2026): "The comparison is Gaussian-process Bayesian optimization on the
            same plates. Each line is the median case." With it goes the only place the card said the lines are
            medians of 30 seeds rather than single runs; the legend still names the comparator. The one-factor
            readout it replaced stays in the data file under `ofat` and `ofat_paired`. */}
        {/* Sin et al. dropped (the user, 10 Dec 2026): three papers read as three data sources, when there is
            one dataset, one benchmark curation and one pace citation. The cadence it carried, one 96-well plate a
            week, is now stated without a source, so the weeks are this card's assumption again. Was: "Budget:
            {headline.plates} plates at {PLATES_PER_WEEK} a week, the cadence in Sin et al. 2025." */}
        {/* "3 conditions per plate" read as though 24 recipes were all that was measured (the user, 10 Dec
            2026). A plate is 96 wells: its {data.per_plate} recipes are each run in duplicate on all
            {data.pairs} fragment combinations, with two control rows. 24 recipes is right, 24 measurements is
            not. */}
        {/* The budget the card draws, not the 8 plates of the original pre-registered read (the user, 10 Dec
            2026). Both methods have measurements well past 16; the plot and the figures stop there. */}
        Budget: {PLOT_WEEKS} 96-well plates, {PLATES_PER_WEEK} a week. Each
        plate tests {data.per_plate} recipes on all {data.pairs} combinations.
      </p>
    </div>
  );
}
