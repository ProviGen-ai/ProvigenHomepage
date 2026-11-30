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
const PACE_URL = "https://doi.org/10.1038/s41467-025-61803-0";

/* The plot: weeks against the worst yield any of the 12 combinations gives under the best recipe held so far. That
   quantity is what the use case is about, so the line climbing to the dashed random curve and past it is the claim
   drawn rather than asserted. Against the right edge, all 308 recipes by the same measure: almost everything sits far
   below, which is the "such choices are rare" sentence. */
const W = 560;
const H = 250;
/* r held a gutter for the histogram of all 308 recipes, which the card no longer draws (the user, 24 Nov 2026), so
   the plot has that width back. Was { l: 40, r: 78, t: 26, b: 34 }. */
const M = { l: 40, r: 16, t: 26, b: 34 };
const Y_MAX = 50;
const weeks = (plate: number) => plate / data.plates_per_week;
const xMax = Math.max(15, data.secondary.r_weeks ?? 15);
const x = (w: number) => M.l + (Math.min(w, xMax) / xMax) * (W - M.l - M.r);
const y = (v: number) =>
  H - M.b - (Math.min(Math.max(0, v), Y_MAX) / Y_MAX) * (H - M.t - M.b);

/* A plate is a step: the best held does not change between one plate and the next. */
const step = (series: number[]) => {
  let d = `M${x(0).toFixed(1)},${y(series[0]).toFixed(1)}`;
  series.forEach((v, i) => {
    d += ` V${y(v).toFixed(1)} H${x(weeks(i + 1)).toFixed(1)}`;
  });
  return d;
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
  const midRandom = typical ? figure(typical.random_median) : null;
  /* Where trial and error's own middle run first reaches what SDM-1 held at week 4. Read off the drawn curve rather
     than stated, so it cannot drift from the line beside it. */
  const matchPlate = typical
    ? typical.random_median_by_plate.findIndex((v) => v >= typical.sdm1_median)
    : -1;
  const matchWeeks =
    typical && matchPlate >= 0 ? figure(weeks(matchPlate + 1)) : null;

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
          <span className="r-cfe-line">
            In a typical run after {headline.weeks} weeks,
          </span>{" "}
          <span className="r-cfe-punch">
            the best recipe {modelName} had found gave {mid}% on every
            combination.
          </span>
          <span className="r-cfe-after">
            Trial and error over the same weeks reached {midRandom}%
            {matchWeeks === null
              ? "."
              : `, and needed ${matchWeeks} weeks to get there.`}
          </span>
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
              {`The worst yield across all ${data.pairs} fragment combinations of the best recipe held so far, against weeks on the robot. Each line is the middle run of 30: the solid one ${modelName}, the dashed one trial and error. At week ${headline.weeks} ${modelName} stands at ${mid}% and trial and error at ${midRandom}%, a gap of ${typical.difference.toFixed(1)} points.`}
            </title>
            <line
              x1={M.l}
              x2={W - M.r}
              y1={y(0)}
              y2={y(0)}
              className="r-cfe-grid"
            />
            {[0, 25, Y_MAX].map((v) => (
              <text
                key={v}
                x={M.l - 7}
                y={y(v) + 3.5}
                className="r-cfe-tick"
                textAnchor="end"
              >
                {v}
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
            <path
              d={step(typical.random_median_by_plate)}
              className="r-cfe-bo"
            />
            <path d={step(typical.sdm1_median_by_plate)} className="r-cfe-sdm" />

            {/* Week 4, where the two numbers in the claim are read off. */}
            <line
              x1={x(headline.weeks)}
              x2={x(headline.weeks)}
              y1={y(0)}
              y2={y(Y_MAX)}
              className="r-robust-mark"
            />
            <circle
              cx={x(headline.weeks)}
              cy={y(typical.sdm1_median)}
              r={3.2}
              className="r-cfe-hit r-cfe-hit--sdm"
            />
            <circle
              cx={x(headline.weeks)}
              cy={y(typical.random_median)}
              r={3.2}
              className="r-cfe-hit"
            />
            <text
              x={x(headline.weeks)}
              y={M.t - 8}
              className="r-cfe-label r-cfe-label--sdm"
              textAnchor="middle"
            >
              {headline.weeks} weeks
            </text>

            {/* Painted here, after the two lines, with the paper carried behind its glyphs: both lines end up running
                along the ceiling, and drawn earlier this name was struck through by them. */}
            <text
              x={W - M.r}
              y={y(data.best_possible_worst) - 6}
              className="r-cfe-note r-robust-note"
              textAnchor="end"
            >
              Best any recipe gives, {data.best_possible_worst}%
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
              x={10}
              y={(M.t + H - M.b) / 2}
              className="r-cfe-axis"
              textAnchor="middle"
              transform={`rotate(-90 10 ${(M.t + H - M.b) / 2})`}
            >
              Worst yield of any combination (%)
            </text>
          </svg>
          <figcaption className="r-cfe-legend">
            <span className="r-cfe-key r-cfe-key--sdm">{modelName}</span>
            <span className="r-cfe-key r-cfe-key--bo">
              Trial and error
            </span>
          </figcaption>
        </figure>
      ) : null}

      {shown && typical !== null && mid !== null ? (
        <dl className="r-cfe-figures">
          {/* The three numbers the plot is read for. Was the pre-registered pair and the weeks random screening
              needed to match it; those are in the small print now. */}
          <div>
            <dt>{mid}%</dt>
            <dd>on every combination</dd>
          </div>
          <div>
            <dt>{midRandom}%</dt>
            <dd>trial and error, same weeks</dd>
          </div>
          <div>
            <dt>{matchWeeks === null ? "\u2014" : `${matchWeeks} weeks`}</dt>
            <dd>for trial and error to match</dd>
          </div>
        </dl>
      ) : null}

      {/* The small print at Use Case #1's length (the user, 24 Nov 2026: the cards must take the same room). It ran
          to 190 words in five blocks against card 1's 46, and the left column it sits in set the card's height. Each
          block keeps what a reader needs to judge the claim: how a recipe is scored, what trial and error is, what
          the 9 in 10 refers to, that the pace is an assumption, and whose measurements these are. Dropped: the plate
          layout, which is in content/release/suzuki-robust.json, and the second telling of the ceiling. */}
      <p className="r-cfe-foot">
        A recipe is one choice of ligand, base and solvent: {data.conditions} of
        them, each judged by the worst of the {data.pairs} fragment
        combinations, where the best any recipe reaches is{" "}
        {data.best_possible_worst}%. Trial and error is random screening,
        counted exactly.
        <br />
        Each line is the middle run of 30 replays. The{" "}
        {typical === null ? "" : typical.difference.toFixed(1)}-point gap at
        week {headline.weeks} has a 95% interval of{" "}
        {typical === null
          ? ""
          : `${typical.difference_bootstrap95[0].toFixed(1)} to ${typical.difference_bootstrap95[1].toFixed(1)}`}{" "}
        points; its direction was fixed before the run, its size after.
        {/* The pre-registered pair taken out to bring the card toward Use Case #1's height (the user, 24 Nov 2026:
            the cards must take the same room; 27 Nov 2026: a sentence goes from the small print). It reported a
            second statistic, the 9-in-10 level, which the card no longer claims; the sentence left above still
            records that the gap's direction was fixed before the run and its size after, which is the part that
            bears on the number shown. Worth 20px of the 119px card 2 ran over card 1. Was:
            " The claim fixed in advance was met as well: 9 replays in 10 reached {X}% by week {headline.weeks},
            against {headline.y_random}%." */}
        <br />
        Budget: {headline.plates} plates at {data.plates_per_week} a week,
        faster than the weekly round in{" "}
        <a href={PACE_URL} target="_blank" rel="noopener noreferrer">
          Sin et al. 2025
        </a>
        , so the weeks are an assumption. Data:{" "}
        <a href={PAPER_URL} target="_blank" rel="noopener noreferrer">
          Perera et al., Science 2018
        </a>{" "}
        (Pfizer), via Shields et al. 2021, which measured every combination and
        so can answer any plate {modelName} asks for.
      </p>
    </div>
  );
}
