# From Gene to Protein

An animated, step-by-step walk from a human gene to a folded protein: initiation, transcription, mRNA processing,
export, start of translation, elongation, termination and folding. Inspired by a DNA-to-protein animation
shared on LinkedIn.

**Live:** https://atultiwari.github.io/gene-to-protein/

![The full run, slowed down](media/gene-to-protein-slow.gif)

## Check it yourself

Please do not take it on trust: compare each step with your own textbook and decide. What helps you check:

- **One gene, everything computed.** `js/gene.mjs` holds one short teaching gene. Template strand, pre-mRNA,
  spliced mRNA, codons, anticodons and the protein are all computed by `js/model.mjs` (standard genetic code). No base or
  amino acid is typed into drawing code.
- **Rules are tests.** `tests/` checks the biology (complementarity, GU…AG splicing, first AUG, stop codon, anticodon
  pairing), the motion (polymerase and ribosome only move forward, one amino acid per cycle, chain grows at the C end) and
  the drawing geometry (RNA over the template base it copies, anticodon over its codon, β-strand arrows N→C).
- **Claims sheet.** `docs/spec.md` lists every claim with its textbook chapter, and what was simplified on purpose.
  Each row still needs a subject-expert tick and page numbers (status: proof of concept, not yet reviewed).
- **Found something wrong?** Open an issue: https://github.com/atultiwari/gene-to-protein/issues

## Run

```bash
node --test tests/                       # 18 checks
python3 -m http.server 8000             # then open http://localhost:8000/ (ES modules need a server)
```

URL options: `?autoplay=0` starts still, `?autoplay=1` loops, `?step=6&p=0.5` opens step 6 half-way (for screenshots).

## Files

| Path | What |
|---|---|
| `js/gene.mjs`, `js/model.mjs` | The gene and the pure biology model |
| `js/steps.mjs`, `js/timeline.mjs` | Words for each step; pure scene state for any moment |
| `js/layout.mjs`, `js/scene.mjs` | World geometry; layer order and camera |
| `js/draw/*` | Cell, DNA, RNA, ribosome, folding, close-up window, sequence tracker |
| `js/app.mjs` | Player, steps, camera easing, panels |

## Sources

Lippincott Illustrated Reviews: Biochemistry 8th ed. (Ch 2, 31, 32); Harper's Illustrated Biochemistry 32nd ed.
(Ch 36, 37); Alberts, Molecular Biology of the Cell 7th ed. (Ch 6).

Made with ♥ and a passion for teaching medicine · Dr. Atul Tiwari
