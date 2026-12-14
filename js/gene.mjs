/* The one teaching gene. Coding (sense) strand, 5'->3'. Introns in lower case.
   Shortened on purpose; every rule it obeys is listed in docs/spec.md and checked by tests/model.test.mjs.
   Nothing on the page types a base or an amino acid: all of it is computed from this object. */
export const GENE = Object.freeze({
  name: 'Teaching gene (shortened)',
  promoter: Object.freeze({ dna: 'TATAAA', note: 'TATA box, about 25 bp upstream of +1 (gap shortened)' }),
  parts: Object.freeze([
    Object.freeze({ kind: 'utr5', dna: 'ACGCCACC', label: "5' UTR" }),
    Object.freeze({ kind: 'exon', dna: 'ATGGAACTGAAA', label: 'Exon 1' }),
    Object.freeze({ kind: 'intron', dna: 'gtaagtctaactttcag', label: 'Intron' }),
    Object.freeze({ kind: 'exon', dna: 'GCTTGGTTCGGCTAA', label: 'Exon 2' }),
    Object.freeze({ kind: 'utr3', dna: 'GAATAAAGCTTCTCA', label: "3' UTR" }),
    Object.freeze({ kind: 'downstream', dna: 'TTCG', label: 'cut off' }),
  ]),
  polyATailShown: 12,
});
