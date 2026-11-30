import type { ReactNode } from "react";

import raw from "@/content/release/mixture-value.json";

/*
 * Use Case #3 (the user, 23 Nov 2026): the training-data mixture for a small language model.
 *
 * The numbers are measurements now. content/release/mixture-value.json was written straight from the readout export
 * (20261123-datamix-replay-aws/datamix-card.json) by a script, so no figure on this card was retyped by hand; it
 * carries `measured: true` and the preview marking the card wore until 24 Nov 2026 is gone with it. The three
 * readouts were fixed before the run and all three are supported.
 *
 * Two things are held back on purpose:
 *   - why the Books source is left out. It carries Books3, a pirated-books collection, and the user's reason for
 *     dropping it was that it would be awkward on a customer page; naming it on the card would put it there. The card
 *     states the exclusion and lets the reason stay here.
 *   - the pinned SlimPajama revision. The note says the version is pinned and checksummed without printing a hash
 *     this side has not seen.
 * nanoGPT and autoresearch are linked to Karpathy's repositories, which the user gave on 23 Nov 2026.
 *
 * WHAT IS NOT DRAWN, and why. The replay ran seven arms. Two of them would change how this card reads:
 *   - doe-stepwise, a classical response-surface design of experiments, reached the top 1% in a median of 6 runs
 *     against this model's 8, with a 95% interval on the difference of -3 to 0 and the verdict "no separation". It
 *     ties.
 *   - gp-ts, Bayesian optimization, needed a median of 16 and found nothing at all in 7 of 30 replays.
 * The card rule keeps comparators off the use-case cards, so neither is on the plot. The tie is the material fact
 * about this card and it has been put to the user directly; whether the card ships at all is his call. Nothing here
 * is committed or pushed.
 * pool-centre, the most-central-first ranking, is not drawn and is not to be drawn: the user settled that on
 * 21 Nov 2026 and the rule stands whatever the arm does.
 *
 * THE PLOT. The user approved this plot's form on the preview card and asked for it kept once the measurements
 * arrived (24 Nov 2026), so it is the same drawing: training runs along the bottom, each one a model trained from
 * scratch on the same 20M-token budget; best bits per byte so far up the side, where lower is better; step lines,
 * because a run either improves the best so far or leaves it alone; each line named at its own end; one rule across
 * the plot with its name painted over the paper, and a ring where a line crosses it.
 *
 * What the lines are:
 *   - this model's line and random search's are both the median of the replays, the statistic the user chose for
 *     Use Case #2 (24 Nov 2026), so the two cards are read the same way. The 9-in-10 level is in the data file
 *     against a later change of mind; nothing draws it today.
 *   - random search's curve is the exact random screening over the 512 mixtures, computed rather than replayed,
 *     because the 56 runs in the claim is that same exact median and the line beside it has to be the same thing.
 *     The replayed random arm agrees with it and is named in the footnote as the check it is.
 *   - the quantity is pool val bits per byte, the objective the search itself scored. Readouts 2 and 3 are test bits
 *     per byte at fresh seeds, a different scale and a different seed set, so neither of those numbers is drawn on
 *     this plot: they are stated under the mixture they describe.
 *
 * The rule is the top 1% of the 512 mixtures, the level the claim is about, and the ring is where the median run
 * reaches it. Two separate statistics land on run 8: the median of the per-replay run counts (the claim, by
 * Kaplan-Meier) and the run at which the median curve crosses the cut (the ring). They are not the same statistic
 * and one is not computed from the other, so the agreement is worth stating rather than assuming. With nothing
 * censored before the crossing the two ask the same question -- has half the field hit the cut -- and part only when
 * exactly 15 of the 30 replays have, where a median averages the 15th and 16th while Kaplan-Meier has already
 * counted it. Here the count goes 13 at run 7 and 19 at run 8, so no tie-break is involved and both land on 8
 * (the model team, 24 Nov 2026). If either number is ever restated, recheck the crossing rather than assume it
 * followed.
 * The cut itself is derived in the data script as the worst of the 6 best mixtures by pool val bits per byte, since
 * no export carries it: 2.6909, d160. The model team confirmed it is the level readout 1 screened against -- the
 * pool score orders all 512 exactly as mean val bits per byte does, there is no tie at the cut (the next mixture is
 * 2.69399), and recounting the per-replay traces against it reproduces readout 1's hit counts at every run. It comes
 * from the pool's own top-6 list and has nothing to do with the centrality arm that happens to sit in the same file.
 * The default mixture's own rule across the middle of the plot stays gone (the user, 24 Nov 2026, in three steps:
 * off the plot, out of the legend, then the line itself). It is in the bars underneath, where nothing crosses it.
 *
 * Under the plot, the mixtures themselves. A search that only goes faster is a benchmark; what makes this a use case
 * is which sources it moves weight to, so the two bars are the answer a reader takes away. Their five steps are one
 * neutral ramp, not a second set of hues, because teal and grey already mean the methods above.
 */

type Mixture = {
  measured: boolean;
  source: string | null;
  provenance: {
    replay_job: string;
    replay_code: string;
    confirm_job: string;
    confirm_code: string;
    seeds: string;
    study: string;
    docs: string;
  } | null;
  runs_budget: number;
  replays: number;
  screen_mixtures: number;
  good_count: number;
  train_tokens_m: number;
  model_parameters: string;
  target: string;
  metric: string;
  statistic: string;
  speed: {
    sdm1_median_runs: number;
    bootstrap95: [number, number];
    random_median_runs: number;
    found: number;
    random_replayed_found: number;
  };
  gain: {
    pick_bpb: number;
    default_bpb: number;
    relative_lower_pct: number;
    welch95_bpb: [number, number];
  };
  compute: { factor: number };
  reference: {
    cut_val_bpb: number;
    default_val_bpb: number;
    best_val_bpb: number;
  };
  curves: {
    sdm1: number[];
    random: number[];
    sdm1_9_in_10: number[];
    random_9_in_10: number[];
  };
  picked: { name: string; held_as_best_in: string; pool_rank: number };
  sources: string[];
  mixtures: { default: number[]; sdm1_best: number[] };
  caveats: string[];
  status: string;
};

const data = raw as unknown as Mixture;
const preview = data.measured !== true;

const NANOGPT_URL = "https://github.com/karpathy/nanoGPT";
const AUTORESEARCH_URL = "https://github.com/karpathy/autoresearch";

/* Floored, never rounded, so "4.1% lower" and "1.8 times" can never claim more than was measured. */
const floor1 = (v: number) => (Math.floor(v * 10) / 10).toFixed(1);

const W = 560;
const H = 250;
/* r: a gutter for the two lines' own names, so identity never rests on the legend alone. */
/* l: room for a two-decimal tick clear of the rotated axis title. */
const M = { l: 54, r: 104, t: 26, b: 34 };
const RUNS = data.runs_budget;
const ALL = [
  ...data.curves.sdm1,
  ...data.curves.random,
  data.reference.cut_val_bpb,
  data.reference.best_val_bpb,
];
/* A rounded domain with round ticks, so the same picture means the same thing on a rerun. Taking the ends from the
   data put a tick within a hair of the rule, which made the axis look as though it were labelling it. */
const Y_LO = Math.floor((Math.min(...ALL) - 0.005) * 20) / 20;
const Y_HI = Math.ceil((Math.max(...ALL) + 0.005) * 20) / 20;
const Y_TICKS = (() => {
  const out: number[] = [];
  for (let v = Y_LO; v <= Y_HI + 1e-9; v += 0.05)
    out.push(Math.round(v * 100) / 100);
  return out;
})();

const x = (run: number) => M.l + ((run - 1) / (RUNS - 1)) * (W - M.l - M.r);
const y = (v: number) => M.t + ((Y_HI - v) / (Y_HI - Y_LO)) * (H - M.t - M.b);

/* A run either improves the best so far or leaves it alone, so the curve is a step. */
const step = (series: number[]) => {
  let d = `M${x(1).toFixed(1)},${y(series[0]).toFixed(1)}`;
  series.forEach((v, i) => {
    if (i > 0) d += ` H${x(i + 1).toFixed(1)} V${y(v).toFixed(1)}`;
  });
  return d;
};

/* The run at which a line first reaches a level, read off the series the plot draws rather than taken from the
   readout, so a ring can never drift from the line under it. */
const reaches = (series: number[], level: number) => {
  const at = series.findIndex((v) => v <= level + 1e-9);
  return at === -1 ? null : at + 1;
};
const crossing = (series: number[]) => reaches(series, data.reference.cut_val_bpb);
/* For the description read to a screen reader, which says where the line arrives as well as where it crosses. */
const SDM1_BEST_AT = reaches(data.curves.sdm1, data.reference.best_val_bpb);

/* The two methods, in the order they are named everywhere on the card. */
const LINES = [
  {
    key: "sdm1" as const,
    name: null, // the model's own name, supplied at render
    cls: "r-mix-sdm",
    series: data.curves.sdm1,
  },
  {
    key: "random" as const,
    name: "Random\nsearch",
    cls: "r-mix-rnd",
    series: data.curves.random,
  },
];

/* The bars: five shares to a row, each separated by a two-pixel gap so neighbouring segments never merge. */
const BAR_W = 560;
const GAP = 2;
const segments = (shares: number[]) => {
  const room = BAR_W - GAP * (shares.length - 1);
  let at = 0;
  return shares.map((share, i) => {
    const width = share * room;
    const seg = { x: at, width, share, i };
    at += width + GAP;
    return seg;
  });
};

export default function MixtureValue({
  modelName,
  children,
}: {
  modelName: string;
  /* The card's introduction, written in page.tsx and placed inside the grid (the user, 24 Nov 2026: the use case
     cards must take the same room as Use Case #1), where it shares a column with the plot instead of standing above
     the whole card and pushing it down. */
  children?: ReactNode;
}) {
  const median = data.speed.sdm1_median_runs;
  const randomMedian = data.speed.random_median_runs;
  /* Was the formatter for the two pool levels in the small print, which went when the footnote was cut to Use Case
     #1's room (the user, 24 Nov 2026). The bars above carry the same comparison:
     const bpb = (v: number) => v.toFixed(3); */

  return (
    <div className="r-cfe r-cfe--uc r-cfe--mixture">
      {preview ? (
        <p className="r-uc-preview">
          Preview: every number on this card is what the queued run is expected
          to produce. None of them is a measurement.
        </p>
      ) : null}

      {children}

      <p className="r-show-claim">
        <span className="r-cfe-line">On the training-data mixture,</span>{" "}
        <span className="r-cfe-punch">
          {modelName} found one of the {data.good_count} best mixtures of{" "}
          {data.screen_mixtures} after a median of {median} training runs.
        </span>
        <span className="r-cfe-after">
          Random search needs {randomMedian}, and each one costs a model trained
          from scratch.
        </span>
      </p>

      <figure className="r-cfe-plot">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="r-mix-title">
          <title id="r-mix-title">
            {`Best bits per byte so far on held-out ${data.target} text, lower being better, against the number of models trained. Two levels are ruled across the plot: the top 1% of the ${data.screen_mixtures} mixtures, and the best of them, which is as far as any search can get. ${modelName} reaches the top 1% after ${median} training runs${SDM1_BEST_AT === null ? "" : `, and the best mixture after ${SDM1_BEST_AT}, holding it for the rest of the budget`}. Random search does not reach the top 1% inside the ${RUNS}-run budget, and needs ${randomMedian} runs. Both lines are the median of ${data.replays} replays.`}
          </title>

          {/* The level the claim is about, and the only rule on the plot.
              The default mixture's own rule across the middle is gone (the user, 24 Nov 2026, in three steps: off
              the plot, out of the legend, then the line itself). Its shares are in the bars below instead. Was:
              <line
                x1={M.l}
                x2={W - M.r}
                y1={y(data.reference.default_val_bpb)}
                y2={y(data.reference.default_val_bpb)}
                className="r-mix-rule r-mix-rule--default"
              /> */}
          <line
            x1={M.l}
            x2={W - M.r}
            y1={y(data.reference.cut_val_bpb)}
            y2={y(data.reference.cut_val_bpb)}
            className="r-mix-rule r-mix-rule--cut"
          />
          {/* The floor, restored on 24 Nov 2026 (the user: the top 1% rule looked like a bar with a lot of further
              progress under it). There is further progress, and this is where it ends: the best of the 512, which
              the median run reaches and then rides for the remaining runs. Without it the line looks as though it
              merely stopped improving, and the room below the cut looks unbounded. */}
          <line
            x1={M.l}
            x2={W - M.r}
            y1={y(data.reference.best_val_bpb)}
            y2={y(data.reference.best_val_bpb)}
            className="r-mix-rule r-mix-rule--best"
          />

          {Y_TICKS.map((v) => (
            <text
              key={v}
              x={M.l - 7}
              y={y(v) + 3.5}
              className="r-cfe-tick"
              textAnchor="end"
            >
              {v.toFixed(2)}
            </text>
          ))}
          {[1, 10, 20, 30, 40, RUNS].map((r) => (
            <text
              key={r}
              x={x(r)}
              y={H - M.b + 15}
              className="r-cfe-tick"
              textAnchor={r === 1 ? "start" : "middle"}
            >
              {r}
            </text>
          ))}

          {LINES.map((line) => (
            <path key={line.key} d={step(line.series)} className={line.cls} />
          ))}

          {/* The rule's name is painted after the curves, not before, so a line crossing it passes behind it: drawn
              first, the teal line cut straight through the label.
              It sits below its rule rather than above it, which is where this card's rule differs from the preview's:
              the band just above the cut is where random search's line spends the whole plot, and the label ran
              through it. Below the cut the only thing that crosses is this model's own line, once, going down. */}
          <text
            x={M.l + 4}
            y={y(data.reference.cut_val_bpb) + 13}
            className="r-cfe-note r-mix-rule-label"
          >
            Top 1% of the {data.screen_mixtures}
          </text>
          {/* The floor's name sits above its rule, in the band between the two, which is the only clear room: below
              it there are 13 pixels to the axis. */}
          <text
            x={M.l + 4}
            y={y(data.reference.best_val_bpb) - 5}
            className="r-cfe-note r-mix-rule-label"
          >
            Best of the {data.screen_mixtures}
          </text>

          {/* Where a line first reaches that level: the number in the claim, placed on the plot rather than only in
              the text. Random search never reaches it inside the budget, which is the point of the card, so it
              takes no ring: its median curve is still at 2.694 at run 50, just above the cut, which is what the
              exact median of 56 runs looks like drawn. */}
          {LINES.map((line) => {
            const run = crossing(line.series);
            if (run === null) return null;
            return (
              <circle
                key={line.key}
                cx={x(run)}
                cy={y(data.reference.cut_val_bpb)}
                r={3.4}
                className={`r-mix-hit ${line.cls}`}
              />
            );
          })}

          {/* Each line named at its own end, so identity never rests on the legend alone. */}
          {LINES.map((line) => {
            const name = line.name ?? modelName;
            const [first, second] = name.split("\n");
            const at = y(line.series[line.series.length - 1]);
            return (
              <text
                key={line.key}
                x={W - M.r + 8}
                y={at + 3.5}
                className={`r-mix-name ${line.cls}-text`}
              >
                {first}
                {second ? (
                  <tspan x={W - M.r + 8} dy={11}>
                    {second}
                  </tspan>
                ) : null}
              </text>
            );
          })}

          <text
            x={(M.l + W - M.r) / 2}
            y={H - 2}
            className="r-cfe-axis"
            textAnchor="middle"
          >
            Models trained
          </text>
          <text
            x={11}
            y={(M.t + H - M.b) / 2}
            className="r-cfe-axis"
            textAnchor="middle"
            transform={`rotate(-90 11 ${(M.t + H - M.b) / 2})`}
          >
            Bits per byte (lower is better)
          </text>
        </svg>
        <figcaption className="r-cfe-legend">
          <span className="r-cfe-key r-mix-key--sdm">{modelName}</span>
          <span className="r-cfe-key r-mix-key--rnd">Random search</span>
          {/* The default mixture's rule carries no name at all now (the user, 24 Nov 2026: off the plot, then out
              of the legend too). Was:
              <span className="r-cfe-key r-mix-key--default">
                SlimPajama’s proportions
              </span> */}
        </figcaption>

        {/* What it found, which is the part a reader takes away: the shares themselves, the default against the best
            mixture the search reaches. */}
        <figure className="r-mix-bars">
          {[
            {
              label: "SlimPajama's own proportions",
              shares: data.mixtures.default,
            },
            {
              label: `${modelName}'s best mixture`,
              shares: data.mixtures.sdm1_best,
            },
          ].map((row) => (
            <div className="r-mix-row" key={row.label}>
              <p className="r-mix-row-label">{row.label}</p>
              <svg
                viewBox={`0 0 ${BAR_W} 16`}
                className="r-mix-bar"
                role="img"
                aria-label={`${row.label}: ${row.shares
                  .map((s, i) => `${data.sources[i]} ${Math.round(s * 100)}%`)
                  .join(", ")}`}
              >
                {segments(row.shares).map((seg) => (
                  <rect
                    key={seg.i}
                    x={seg.x}
                    y={0}
                    width={seg.width}
                    height={16}
                    rx={1.5}
                    className={`r-mix-seg r-mix-seg--${seg.i}`}
                  />
                ))}
                {segments(row.shares).map((seg) =>
                  seg.width > 46 ? (
                    <text
                      key={`t${seg.i}`}
                      x={seg.x + seg.width / 2}
                      y={11.5}
                      className={`r-mix-seg-label r-mix-seg-label--${seg.i}`}
                      textAnchor="middle"
                    >
                      {Math.round(seg.share * 100)}%
                    </text>
                  ) : null,
                )}
              </svg>
            </div>
          ))}
          <p className="r-mix-bars-key">
            {data.sources.map((name, i) => (
              <span className="r-cfe-key r-mix-source-key" key={name}>
                <span className={`r-mix-swatch r-mix-seg--${i}`} aria-hidden />
                {name}
              </span>
            ))}
          </p>
          {/* The other two readouts. They are about the mixture rather than the search, so they sit with the bars
              that show it instead of in the claim, which would have run to four sentences. */}
          <p className="r-mix-gain">
            The mixture it found scores{" "}
            {floor1(data.gain.relative_lower_pct)}% lower test loss than
            SlimPajama&apos;s own proportions, which need{" "}
            {floor1(data.compute.factor)} times the training compute to match
            it.
          </p>
        </figure>
      </figure>

      {/* The three-figure row the other cards carry is left out here (the user, 24 Nov 2026: Use Case #1's room).
          What the room went to instead is the mixture bars, which nothing else on the card says. */}

      <p className="r-cfe-foot">
        Model: a small GPT after Karpathy&apos;s{" "}
        <a href={NANOGPT_URL} target="_blank" rel="noopener noreferrer">
          nanoGPT
        </a>{" "}
        and{" "}
        <a href={AUTORESEARCH_URL} target="_blank" rel="noopener noreferrer">
          autoresearch
        </a>
        , {data.model_parameters} parameters, every run given the same{" "}
        {data.train_tokens_m} million training tokens and scored in{" "}
        {data.metric}.
        <br />
        Data: five SlimPajama sources at a pinned revision, the Books source
        left out. The target is {data.target} text, which no run trains on: the
        plot is its validation half, which chooses the mixtures, and the
        numbers under the bars its test half.
        <br />
        Recorded screen: {data.screen_mixtures} mixtures, a good one being any
        of the {data.good_count} best, each method replayed on those records{" "}
        {data.replays} times with both lines the median. The {randomMedian} for
        random search is the exact median of screening all{" "}
        {data.screen_mixtures}, past the {RUNS}-run budget. All three readouts
        were fixed before the run and all three were met, on one small model
        and one target domain.
      </p>
    </div>
  );
}
