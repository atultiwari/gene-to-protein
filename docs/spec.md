# From Gene to Protein: spec and claims sheet

Every word, letter and order on the page follows this file. Sequences are never typed into the drawing code: the
page computes them from the one gene in `js/gene.mjs`, and `tests/` fail if any rule below is broken.

**Organism:** a human (eukaryotic) cell, because that is what medical students are taught and examined on. Transcription
is in the nucleus, translation in the cytoplasm, with mRNA processing and export in between.

**Sources (chapter level; page numbers to be added once the PDFs are checked):**
- [L] Lippincott Illustrated Reviews: Biochemistry, 8th ed. (Abali, Cline, Franklin, Viselli), 2021.
  Ch 2 Protein Structure; Ch 31 RNA Structure, Synthesis and Processing; Ch 32 Protein Synthesis.
- [H] Harper's Illustrated Biochemistry, 32nd ed., 2023. Ch 36 RNA Synthesis, Processing and Modification;
  Ch 37 Protein Synthesis and the Genetic Code.
- [A] Alberts, Molecular Biology of the Cell, 7th ed., 2022. Ch 6 How Cells Read the Genome.

Status: written from these standard texts; **each row needs a tick from a subject expert before release.**

## The teaching gene (computed, not drawn)

A short made-up gene that follows every real rule. It is shortened: real genes are thousands of bases long. The page
says so.

| Part | Coding-strand DNA (5'→3') | Rule it shows |
|---|---|---|
| Promoter | `TATAAA` … (≈25 bp, shown broken) | TATA box ~25 bp upstream of the start site [L31, H36] |
| 5' UTR | `ACGCCACC` | Starts at +1; `GCCACC` before AUG is the Kozak context [A6] |
| Exon 1 | `ATG GAA CTG AAA` | Start codon AUG = Met [L32] |
| Intron | `gtaagtctaactttcag` | Starts GU, branch-point A (in CUAAC), pyrimidine tract, ends AG [L31, H36] |
| Exon 2 | `GCT TGG TTC GGC TAA` | Ends with stop codon UAA [L32] |
| 3' UTR | `GAATAAAGCTTCTCA` | AAUAAA polyadenylation signal; cleavage downstream (shortened) [L31] |
| Downstream | `TTCG` | Transcribed, then cut off and degraded [A6] |

Computed results (and tested): mature mRNA = cap + 5'UTR + exon 1 + exon 2 + 3'UTR + poly-A tail;
protein = **Met-Glu-Leu-Lys-Ala-Trp-Phe-Gly** (N→C), 8 amino acids, then stop.

## Steps (one button each, forward only)

| # | Step | Where | What happens (note) | Done line |
|---|---|---|---|---|
| 1 | Initiate | Nucleus, promoter | TFIID (its TBP subunit) binds the TATA box; other general transcription factors and RNA polymerase II assemble; the DNA opens into a bubble at +1. | Polymerase II is at the start site with the DNA open. |
| 2 | Transcribe | Nucleus, gene | Pol II reads the **template** strand 3'→5' and builds RNA 5'→3' from ATP, GTP, CTP and UTP, releasing pyrophosphate each time. Each RNA base pairs with the template base; the RNA matches the coding strand with U for T. A 5' cap is added early, while the RNA is still short. | The pre-mRNA holds exons, the intron and the 3' UTR. |
| 3 | Process | Nucleus | The spliceosome cuts out the intron as a lariat and joins the exons; the RNA is cut downstream of AAUAAA and poly-A polymerase adds a poly-A tail (no template). | Mature mRNA: cap, exons, tail. |
| 4 | Export | Nuclear pore | The mature mRNA leaves through a nuclear pore, cap end first. | The mRNA is in the cytoplasm. |
| 5 | Start | Cytoplasm | The small (40S) subunit carrying Met-tRNAi (with eIF2-GTP) binds the cap and scans 5'→3' to the first AUG in good context; the large (60S) subunit joins. Met-tRNAi sits in the P site. | 80S ribosome with Met in the P site; A site open. |
| 6 | Elongate | Cytoplasm | For each codon: an aminoacyl-tRNA (brought by eEF1A-GTP) whose anticodon pairs with the codon enters the A site; peptidyl transferase (rRNA of the large subunit) moves the chain onto the new amino acid; eEF2-GTP shifts the ribosome one codon toward the 3' end; the empty tRNA leaves from the E site. The chain grows at its C-terminus; the N-terminus leaves the tunnel first. | Gly is added; the stop codon UAA is in the A site. |
| 7 | Terminate | Cytoplasm | No tRNA reads a stop codon. Release factor eRF1 (with eRF3-GTP) enters the A site; the bond to the last tRNA is hydrolysed and the protein is freed; the subunits separate. | Free polypeptide, Met…Gly. |
| 8 | Fold | Cytoplasm | The chain folds into its native shape, helped by chaperones (e.g. Hsp70). Shown with a schematic longer protein: our 8-amino-acid chain is too short to form stable secondary structure. α-helix: right-handed, 3.6 residues per turn, C=O of residue n bonds N–H of n+4. β-strand arrows point N→C. | Folded protein. |

## Accuracy rules (each one is a test)

| Rule | Source |
|---|---|
| Template strand is the complement of the coding strand, antiparallel | L30–31 |
| RNA = coding strand with U for T; every RNA base pairs with the template base under it | L31 |
| RNA grows 5'→3'; its 3' end is always at the polymerase | L31 |
| Polymerase moves along the template 3'→5' (left to right on screen) and only forward | L31 |
| Intron starts GU, ends AG; exons are joined exactly at those borders | L31 |
| Mature mRNA has a 5' cap and a 3' poly-A tail | L31 |
| Translation starts at the first AUG, reads codons in frame, stops at UAA/UAG/UGA | L32 |
| Standard genetic code for every codon | L32 Fig. genetic code |
| Each anticodon pairs antiparallel with its codon | L32 |
| tRNA carries its amino acid on the 3'-CCA end only | L32 |
| Ribosome moves 5'→3' one codon per cycle; sites E-P-A from 5' to 3' | L32 |
| New amino acids join the C-terminus; N-terminus exits first | L32 |
| A stop codon is read by a release factor, not a tRNA | L32 |
| Substrates are NTPs (transcription); energy for translation from ATP (charging) and GTP (eEF1A, eEF2) | L31–32 |
| β-strand arrows point N→C; α-helix right-handed | L2 |

## Big idea

DNA's template strand is copied into RNA, the RNA is edited and exported, and the ribosome reads it three bases at a
time to join amino acids from the N- to the C-terminus.

## Simplified on purpose (stated on the page)

- Gene, introns, UTRs and the poly-A tail are much shorter than real ones.
- Many factors are drawn as one labelled shape ("general transcription factors", "spliceosome").
- Capping, splicing and polyadenylation partly happen during transcription; they are shown in order for clarity.
- Folding uses a schematic protein (see step 8).

## Site

- Name: **Biochemistry in Motion** · tagline: Animated biochemistry for medical students
- Footer: Made with ♥ and a passion for teaching medicine · Dr. Atul Tiwari · https://atultiwari.com/
