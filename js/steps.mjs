/* The eight steps: words come from docs/spec.md. `dur` is animation seconds, not real time. */
export const STEPS = Object.freeze([
  {
    id: 'initiate', title: 'Initiate', where: 'Nucleus · promoter', dur: 5,
    active: 'TFIID and RNA polymerase II at the promoter',
    note: 'TFIID (its TBP subunit) binds the TATA box. Other general transcription factors and RNA polymerase II assemble, and the DNA opens into a bubble at the start site (+1).',
    done: 'Polymerase II sits at +1 with the DNA open.',
  },
  {
    id: 'transcribe', title: 'Transcribe', where: 'Nucleus · gene', dur: 14,
    active: 'RNA polymerase II reading the template strand',
    note: 'Pol II reads the template strand 3\'→5\' and builds RNA 5\'→3\' from ATP, GTP, CTP and UTP, releasing pyrophosphate (PPi) each time. Each RNA base pairs with the template base, so the RNA matches the coding strand with U for T. A 5\' cap is added while the RNA is still short.',
    done: 'Pre-mRNA made: exons, intron and 3\' UTR.',
  },
  {
    id: 'process', title: 'Process', where: 'Nucleus', dur: 9,
    active: 'Spliceosome and poly-A polymerase',
    note: 'The spliceosome cuts the intron out at GU…AG as a lariat and joins the exons. The RNA is cut downstream of AAUAAA and poly-A polymerase adds a poly-A tail without a template. (Much of this starts during transcription.)',
    done: 'Mature mRNA: cap, exons, poly-A tail.',
  },
  {
    id: 'export', title: 'Export', where: 'Nuclear pore', dur: 6,
    active: 'Nuclear pore complex',
    note: 'The mature mRNA, coated with proteins, leaves the nucleus through a nuclear pore, cap end first.',
    done: 'The mRNA is in the cytoplasm.',
  },
  {
    id: 'start', title: 'Start', where: 'Cytoplasm', dur: 7,
    active: '40S subunit with Met-tRNAi, then 60S',
    note: 'The small (40S) subunit carrying Met-tRNAi (with eIF2-GTP) binds at the cap and scans 5\'→3\' to the first AUG in good (Kozak) context. The large (60S) subunit joins. Met-tRNAi sits in the P site; the A site is open.',
    done: '80S ribosome: Met in the P site, A site open.',
  },
  {
    id: 'elongate', title: 'Elongate', where: 'Cytoplasm · ribosome', dur: 18,
    active: 'Ribosome: A, P and E sites',
    note: 'An aminoacyl-tRNA brought by eEF1A-GTP pairs with the codon in the A site. Peptidyl transferase (rRNA of the 60S subunit) moves the chain onto the new amino acid. eEF2-GTP shifts the ribosome one codon toward 3\'; the empty tRNA leaves from the E site. The chain grows at its C-terminus; the N-terminus leaves the tunnel first.',
    done: 'Gly added; stop codon UAA is in the A site.',
  },
  {
    id: 'terminate', title: 'Terminate', where: 'Cytoplasm · ribosome', dur: 6,
    active: 'Release factor eRF1 in the A site',
    note: 'No tRNA reads a stop codon. Release factor eRF1 (with eRF3-GTP) enters the A site, the bond to the last tRNA is hydrolysed and the polypeptide is set free. The subunits separate.',
    done: 'Free polypeptide, N-terminal Met to C-terminal Gly.',
  },
  {
    id: 'fold', title: 'Fold', where: 'Cytoplasm', dur: 7,
    active: 'Chaperone-assisted folding',
    note: 'Chaperones such as Hsp70 help chains fold into their native shape. Our 8-residue chain is too short to keep a helix or sheet, so a schematic longer protein is shown: α-helix right-handed, 3.6 residues per turn; β-strand arrows point N→C.',
    done: 'Folded protein (schematic).',
  },
]);

export const TOTAL_DUR = STEPS.reduce((s, st) => s + st.dur, 0);
