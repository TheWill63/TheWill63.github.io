// symbol|name|atomic mass|group|period|type|state at 25 C|radius pm (calculated, Clementi)|electronegativity (Pauling)|common ions|configuration|worth remembering
const ELEMENTS = `
H|Hydrogen|1.008|1|1|Nonmetal|Gas|53|2.20|+1 -1|1s1|It sits above the alkali metals but it's a nonmetal. It loses its electron in acids and gains one in metal hydrides like NaH.
He|Helium|4.003|18|1|Nonmetal|Gas|31||none|1s2|It has the highest first ionization energy of any element, and the smallest radius on this table.
Li|Lithium|6.94|1|2|Metal|Solid|167|0.98|+1|[He] 2s1|Its flame test is crimson red.
Be|Beryllium|9.012|2|2|Metal|Solid|112|1.57|+2|[He] 2s2|It often breaks the octet rule. In BeCl_2 it has only four electrons around it, so the molecule is linear.
B|Boron|10.81|13|2|Metalloid|Solid|87|2.04|none|[He] 2s2 2p1|It's happy with six electrons, which is why BF_3 is flat and acts as a Lewis acid.
C|Carbon|12.01|14|2|Nonmetal|Solid|67|2.55|none|[He] 2s2 2p2|Four valence electrons, so four bonds. Diamond and graphite are both network solids.
N|Nitrogen|14.01|15|2|Nonmetal|Gas|56|3.04|-3|[He] 2s2 2p3|N_2 has a triple bond. Its half-filled 2p gives it a higher ionization energy than oxygen.
O|Oxygen|16.00|16|2|Nonmetal|Gas|48|3.44|-2|[He] 2s2 2p4|Second most electronegative element. O_2 is paramagnetic, which only molecular orbital theory explains.
F|Fluorine|19.00|17|2|Nonmetal|Gas|42|3.98|-1|[He] 2s2 2p5|The most electronegative element there is. HF is still a weak acid.
Ne|Neon|20.18|18|2|Nonmetal|Gas|38||none|[He] 2s2 2p6|Na^+, Mg^2+, F^- and O^2- all have neon's ten electrons.
Na|Sodium|22.99|1|3|Metal|Solid|190|0.93|+1|[Ne] 3s1|Its flame test is bright yellow. Every common sodium salt dissolves in water.
Mg|Magnesium|24.31|2|3|Metal|Solid|145|1.31|+2|[Ne] 3s2|Its 3s is full, so its first ionization energy is higher than aluminum's.
Al|Aluminum|26.98|13|3|Metal|Solid|118|1.61|+3|[Ne] 3s2 3p1|It only makes one ion, so aluminum compounds never need a Roman numeral.
Si|Silicon|28.09|14|3|Metalloid|Solid|111|1.90|none|[Ne] 3s2 3p2|Same group as carbon. SiO_2 is a network solid, while CO_2 is a gas made of small molecules.
P|Phosphorus|30.97|15|3|Nonmetal|Solid|98|2.19|-3|[Ne] 3s2 3p3|It can hold more than eight electrons. PCl_5 has five bonds.
S|Sulfur|32.06|16|3|Nonmetal|Solid|88|2.58|-2|[Ne] 3s2 3p4|It can expand its octet. SF_6 has six bonds and is octahedral.
Cl|Chlorine|35.45|17|3|Nonmetal|Gas|79|3.16|-1|[Ne] 3s2 3p5|It has the highest electron affinity of any element, even higher than fluorine's.
Ar|Argon|39.95|18|3|Nonmetal|Gas|71||none|[Ne] 3s2 3p6|About 1% of the air. K^+, Ca^2+, Cl^- and S^2- all have its 18 electrons.
K|Potassium|39.10|1|4|Metal|Solid|243|0.82|+1|[Ar] 4s1|4s fills before 3d, so its last electron is 4s. Its flame test is lilac.
Ca|Calcium|40.08|2|4|Metal|Solid|194|1.00|+2|[Ar] 4s2|Ca(OH)_2 counts as a strong base. Its flame test is orange-red.
Ti|Titanium|47.87|4|4|Metal|Solid|176|1.54|+3 +4|[Ar] 3d2 4s2|Strong for its weight. Most of its compounds are titanium(IV), like the white pigment TiO_2.
Cr|Chromium|52.00|6|4|Metal|Solid|166|1.66|+2 +3|[Ar] 3d5 4s1|The classic exception: 4s1 3d5, not 4s2 3d4, because a half-filled d subshell is more stable.
Mn|Manganese|54.94|7|4|Metal|Solid|161|1.55|+2|[Ar] 3d5 4s2|It's +7 inside permanganate, MnO_4^-, which is the deep purple this page is colored after.
Fe|Iron|55.85|8|4|Metal|Solid|156|1.83|+2 +3|[Ar] 3d6 4s2|It loses 4s first, so Fe^2+ is [Ar] 3d6 and Fe^3+ is [Ar] 3d5.
Co|Cobalt|58.93|9|4|Metal|Solid|152|1.88|+2 +3|[Ar] 3d7 4s2|Heavier than nickel even though it comes first. The table goes by atomic number, not mass.
Ni|Nickel|58.69|10|4|Metal|Solid|149|1.91|+2|[Ar] 3d8 4s2|Almost always nickel(II) in general chemistry.
Cu|Copper|63.55|11|4|Metal|Solid|145|1.90|+1 +2|[Ar] 3d10 4s1|The other classic exception: 4s1 3d10, because a full d subshell is more stable.
Zn|Zinc|65.38|12|4|Metal|Solid|142|1.65|+2|[Ar] 3d10 4s2|A transition-block metal that only makes +2, so it's just "zinc" with no Roman numeral.
Ga|Gallium|69.72|13|4|Metal|Solid|136|1.81|+3|[Ar] 3d10 4s2 4p1|It melts at 29.8 °C, so it turns liquid in your hand.
Ge|Germanium|72.63|14|4|Metalloid|Solid|125|2.01|none|[Ar] 3d10 4s2 4p2|Mendeleev predicted it from a gap in his table before anyone found it.
As|Arsenic|74.92|15|4|Metalloid|Solid|114|2.18|none|[Ar] 3d10 4s2 4p3|Three unpaired 4p electrons, the same valence pattern as nitrogen and phosphorus.
Se|Selenium|78.97|16|4|Nonmetal|Solid|103|2.55|-2|[Ar] 3d10 4s2 4p4|Below sulfur, so it behaves like it. Selenate is SeO_4^2-, just like sulfate.
Br|Bromine|79.90|17|4|Nonmetal|Liquid|94|2.96|-1|[Ar] 3d10 4s2 4p5|One of only two elements that are liquid at 25 °C. The other is mercury.
Kr|Krypton|83.80|18|4|Nonmetal|Gas|88|3.00|none|[Ar] 3d10 4s2 4p6|It does have an electronegativity value, because it can be forced into a compound, KrF_2.
Rb|Rubidium|85.47|1|5|Metal|Solid|265|0.82|+1|[Kr] 5s1|Its one valence electron is far out and easy to lose, so it reacts violently with water.
Sr|Strontium|87.62|2|5|Metal|Solid|219|0.95|+2|[Kr] 5s2|It makes the red in fireworks. Sr(OH)_2 is one of the strong bases.
Ag|Silver|107.87|11|5|Metal|Solid|165|1.93|+1|[Kr] 4d10 5s1|Always +1 in this class, so no Roman numeral. AgCl is the classic insoluble chloride.
Cd|Cadmium|112.41|12|5|Metal|Solid|161|1.69|+2|[Kr] 4d10 5s2|Under zinc, so it's always +2.
Sn|Tin|118.71|14|5|Metal|Solid|145|1.96|+2 +4|[Kr] 4d10 5s2 5p2|Loses its two 5p electrons for +2, or all four valence electrons for +4. The old names are stannous and stannic.
Te|Tellurium|127.60|16|5|Metalloid|Solid|123|2.10|-2|[Kr] 4d10 5s2 5p4|Heavier than iodine but comes before it, because the order is by proton count.
I|Iodine|126.90|17|5|Nonmetal|Solid|115|2.66|-1|[Kr] 4d10 5s2 5p5|I_2 is a solid because its big electron clouds give it strong dispersion forces.
Xe|Xenon|131.29|18|5|Nonmetal|Gas|108|2.60|none|[Kr] 4d10 5s2 5p6|The noble gas that makes compounds. XeF_4 is square planar and XeF_2 is linear.
Cs|Cesium|132.91|1|6|Metal|Solid|298|0.79|+1|[Xe] 6s1|The biggest radius and lowest electronegativity on this table. Bottom left is the extreme corner.
Ba|Barium|137.33|2|6|Metal|Solid|253|0.89|+2|[Xe] 6s2|Its flame test is green. BaSO_4 is the classic insoluble sulfate.
Pt|Platinum|195.08|10|6|Metal|Solid|177|2.28|+2 +4|[Xe] 4f14 5d9 6s1|Very unreactive, and a common catalyst.
Au|Gold|196.97|11|6|Metal|Solid|174|2.54|+1 +3|[Xe] 4f14 5d10 6s1|Very electronegative for a metal, which is part of why it doesn't tarnish.
Hg|Mercury|200.59|12|6|Metal|Liquid|171|2.00|+1 +2|[Xe] 4f14 5d10 6s2|Mercury(I) comes as a pair, Hg_2^2+. It's the only metal that's liquid at 25 °C.
Pb|Lead|207.2|14|6|Metal|Solid|154|1.87|+2 +4|[Xe] 4f14 5d10 6s2 6p2|Usually +2. PbI_2 is the bright yellow solid from the lab demo.
Bi|Bismuth|208.98|15|6|Metal|Solid|143|2.02|+3|[Xe] 4f14 5d10 6s2 6p3|Group 15 goes from nonmetal at the top to metal at the bottom. Bismuth is the metal end.
`.trim().split('\n').map(l => {
  const [s, name, mass, g, p, type, state, r, en, ions, config, fact] = l.split('|');
  return { s, name, mass, g: +g, p: +p, type, state, r: +r, en: en ? +en : null, enText: en || 'none', ions: ions.split(' '), config, fact };
});
const NUMBERS = { H:1,He:2,Li:3,Be:4,B:5,C:6,N:7,O:8,F:9,Ne:10,Na:11,Mg:12,Al:13,Si:14,P:15,S:16,Cl:17,Ar:18,K:19,Ca:20,Ti:22,Cr:24,Mn:25,Fe:26,Co:27,Ni:28,Cu:29,Zn:30,Ga:31,Ge:32,As:33,Se:34,Br:35,Kr:36,Rb:37,Sr:38,Ag:47,Cd:48,Sn:50,Te:52,I:53,Xe:54,Cs:55,Ba:56,Pt:78,Au:79,Hg:80,Pb:82,Bi:83 };
ELEMENTS.forEach(e => e.z = NUMBERS[e.s]);
// On the table for its shape, but never the answer and not guessable.
const EXTRAS = 'Sc 3 4,V 5 4,Y 3 5,Zr 4 5,Nb 5 5,Mo 6 5,Tc 7 5,Ru 8 5,Rh 9 5,Pd 10 5,In 13 5,Sb 15 5,La 3 6,Hf 4 6,Ta 5 6,W 6 6,Re 7 6,Os 8 6,Ir 9 6,Tl 13 6,Po 16 6,At 17 6,Rn 18 6'.split(',').map(x => { const [s, g, p] = x.split(' '); return { s, g: +g, p: +p }; });
