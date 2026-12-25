// Review questions. Each line: question | right answer | wrong | wrong | wrong | why
// _4 is a subscript, ^2- is a superscript. A card's id is its topic plus its question, so rewording a question resets it.
// Ions: name | formula | three wrong formulas | three wrong names | how to remember it. Each line makes two cards.
const IONS = `
nitrate|NO_3^-|NO_2^-,NO_3^2-,N^3-|nitrite,nitride,carbonate|-ate has one more oxygen than -ite. Nitrate has 3, nitrite has 2.
sulfate|SO_4^2-|SO_3^2-,SO_4^-,S^2-|sulfite,sulfide,hydrogen sulfate|Sulfate is SO_4 with 2-. Drop one oxygen and keep the charge to get sulfite.
phosphate|PO_4^3-|PO_4^2-,PO_3^3-,P^3-|phosphite,phosphide,hydrogen phosphate|Four oxygens and a 3- charge. Each H^+ you add takes the charge up by one.
carbonate|CO_3^2-|CO_3^-,CO_2^2-,C_2O_4^2-|acetate,oxalate,hydrogen carbonate|Three oxygens and 2-. It turns to CO_2 gas when it meets acid.
ammonium|NH_4^+|NH_3,NH_4^-,NH_2^-|ammonia,amide,nitride|The main polyatomic ion that's positive. Ammonia, NH_3, is the neutral molecule.
hydroxide|OH^-|OH^2-,O^2-,H_3O^+|oxide,peroxide,hydronium|One minus charge. It's what makes a strong base a strong base.
nitrite|NO_2^-|NO_3^-,NO_2^2-,N^3-|nitrate,nitride,cyanide|-ite means one fewer oxygen than -ate, with the same charge.
sulfite|SO_3^2-|SO_4^2-,SO_3^-,S^2-|sulfate,sulfide,thiosulfate|One fewer oxygen than sulfate, still 2-. SO_3 with no charge is sulfur trioxide.
acetate|CH_3COO^-|CH_3COO^2-,HCO_3^-,C_2O_4^2-|oxalate,carbonate,hydrogen carbonate|Also written C_2H_3O_2^-. It's what's left when acetic acid loses its H^+.
hydrogen carbonate|HCO_3^-|HCO_3^2-,CO_3^2-,H_2CO_3|carbonate,carbonic acid,acetate|Also called bicarbonate. Add H^+ to CO_3^2- and the charge goes from 2- to 1-.
cyanide|CN^-|CN^2-,SCN^-,NO_2^-|thiocyanate,nitride,nitrite|It ends in -ide even though it has two elements, like hydroxide.
perchlorate|ClO_4^-|ClO_3^-,ClO_2^-,ClO^-|chlorate,chlorite,hypochlorite|The ladder is hypochlorite, chlorite, chlorate, perchlorate with 1, 2, 3, 4 oxygens.
chlorate|ClO_3^-|ClO_4^-,ClO_2^-,Cl^-|perchlorate,chlorite,hypochlorite|Chlorate is the anchor of the ladder with 3 oxygens. Per- adds one.
chlorite|ClO_2^-|ClO_3^-,ClO^-,Cl^-|chlorate,hypochlorite,chloride|One fewer oxygen than chlorate.
hypochlorite|ClO^-|ClO_2^-,ClO_4^-,Cl^-|chlorite,perchlorate,chloride|Hypo- means under, so it's the lowest one. NaClO is bleach.
permanganate|MnO_4^-|MnO_4^2-,Mn^2+,CrO_4^2-|manganese(II),chromate,dichromate|Only one minus charge, which puts manganese at +7. It's deep purple.
chromate|CrO_4^2-|CrO_4^-,Cr_2O_7^2-,CrO_3^2-|dichromate,permanganate,chromium(III)|Same shape and charge as sulfate. It's yellow.
dichromate|Cr_2O_7^2-|CrO_4^2-,Cr_2O_7^-,Cr_2O_3|chromate,chromium(III) oxide,permanganate|Two chromates joined with one oxygen lost, so 7 and not 8. It's orange.
hydrogen sulfate|HSO_4^-|HSO_4^2-,SO_4^2-,HSO_3^-|sulfate,sulfuric acid,hydrogen sulfite|Also called bisulfate. It's sulfate plus one H^+.
hydrogen phosphate|HPO_4^2-|H_2PO_4^-,PO_4^3-,HPO_4^-|dihydrogen phosphate,phosphate,phosphite|Phosphate is 3-, and one H^+ makes it 2-.
peroxide|O_2^2-|O^2-,O_2^-,OH^-|oxide,superoxide,hydroxide|Two oxygens share a 2- charge, so each oxygen is -1. That's the exception to oxygen being -2.
oxalate|C_2O_4^2-|CO_3^2-,C_2O_4^-,CH_3COO^-|carbonate,acetate,hydrogen carbonate|Think of two CO_2 units sharing a 2- charge.
thiosulfate|S_2O_3^2-|SO_3^2-,SO_4^2-,S_2O_3^-|sulfite,sulfate,thiocyanate|Thio- means a sulfur took an oxygen's place. Sulfate with one O swapped for S.
thiocyanate|SCN^-|CN^-,SCN^2-,OCN^-|cyanide,cyanate,thiosulfate|Thio- again: cyanide with a sulfur attached.
`;
const TEXT_CARDS = {
naming: `
Name FeCl_3|iron(III) chloride|iron chloride|iron trichloride|iron(II) chloride|Three Cl^- need Fe^3+. Iron can be +2 or +3, so the numeral is required.
Name N_2O_4|dinitrogen tetroxide|nitrogen dioxide|nitrogen(IV) oxide|dinitrogen oxide|Two nonmetals means counting prefixes: di- and tetra-.
Name CaCl_2|calcium chloride|calcium dichloride|calcium(II) chloride|calcium chlorite|Metal plus nonmetal gets no prefixes, and calcium is always +2, so no numeral.
Name HCl dissolved in water|hydrochloric acid|chloric acid|hydrogen chlorate|chlorous acid|No oxygen in the acid, so it's hydro- plus -ic.
Name HNO_3 in water|nitric acid|nitrous acid|hydronitric acid|hydrogen nitrite|-ate ions make -ic acids. Nitrate, nitric.
Name HNO_2 in water|nitrous acid|nitric acid|hydronitrous acid|hydrogen nitrate|-ite ions make -ous acids. Nitrite, nitrous.
Name H_2SO_3 in water|sulfurous acid|sulfuric acid|hydrosulfuric acid|thiosulfuric acid|It comes from sulfite, SO_3^2-, and -ite goes to -ous.
Formula for aluminum oxide|Al_2O_3|AlO|Al_3O_2|AlO_3|Al^3+ and O^2-. Two aluminums give +6 and three oxygens give -6.
Formula for magnesium nitrate|Mg(NO_3)_2|MgNO_3|Mg_2NO_3|Mg_3N_2|Mg^2+ needs two NO_3^-. Mg_3N_2 is magnesium nitride.
Formula for ammonium sulfate|(NH_4)_2SO_4|NH_4SO_4|NH_4(SO_4)_2|(NH_3)_2SO_4|Sulfate is 2-, so it takes two NH_4^+.
Formula for copper(I) oxide|Cu_2O|CuO|CuO_2|Cu_2O_2|The numeral is copper's charge, not the count. Two Cu^+ balance one O^2-.
Formula for tin(IV) fluoride|SnF_4|Sn_4F|SnF_2|SnF|Sn^4+ needs four F^-.
Formula for phosphorus pentachloride|PCl_5|PCl_3|P_5Cl|P_2Cl_5|Penta- is five. No mono- on the first element.
Formula for calcium phosphate|Ca_3(PO_4)_2|CaPO_4|Ca_2(PO_4)_3|Ca_3PO_4|Ca^2+ and PO_4^3-. Three calciums give +6 and two phosphates give -6.
Which one is a strong acid?|HNO_3|HF|CH_3COOH|H_2CO_3|The strong acids are HCl, HBr, HI, HNO_3, HClO_4, H_2SO_4 and usually HClO_3.
Which one is a weak acid?|HF|HCl|HBr|HI|HF is the odd one out of the halogen acids. The H-F bond is too strong to break fully.
Which compound does NOT dissolve well in water?|AgCl|NaCl|KNO_3|NH_4Cl|Chlorides dissolve except with Ag^+, Pb^2+ and Hg_2^2+. Sodium, potassium, ammonium and nitrate salts always dissolve.
Which list has only elements that come as pairs, like N_2?|H, O, F, Br|H, He, N, O|N, P, O, S|C, N, O, F|The seven are H, N, O, F, Cl, Br and I.`,
atoms: `
Which atom is biggest?|K|Li|Na|Ca|Radius grows down a group and shrinks across a period. K is lowest and furthest left.
Which atom has the highest first ionization energy?|N|O|C|B|Nitrogen beats oxygen because its 2p is half full. Oxygen's paired 2p electron is easier to remove.
Which atom has the lower first ionization energy, Mg or Al?|Al|Mg|They're equal|Neither can be ionized|Aluminum's 3p electron is higher in energy than magnesium's 3s electrons, so it leaves more easily.
Which is biggest: Na^+, Ne, F^- or Mg^2+?|F^-|Na^+|Ne|Mg^2+|All have 10 electrons. The one with the fewest protons holds them the loosest.
Which is smallest: S^2-, Cl^-, K^+ or Ca^2+?|Ca^2+|S^2-|Cl^-|K^+|All have 18 electrons. Calcium has the most protons pulling them in.
Configuration of Cr|[Ar] 3d5 4s1|[Ar] 3d4 4s2|[Ar] 3d6|[Ar] 4s2 4p4|A half-filled d subshell is worth moving a 4s electron for.
Configuration of Cu|[Ar] 3d10 4s1|[Ar] 3d9 4s2|[Ar] 3d11|[Ar] 3d8 4s2 4p1|A full d subshell is worth moving a 4s electron for.
Configuration of Fe^2+|[Ar] 3d6|[Ar] 3d4 4s2|[Ar] 3d5 4s1|[Ar] 3d8|Transition metals lose their 4s electrons first.
How many unpaired electrons does a nitrogen atom have?|3|1|2|5|Hund's rule: the three 2p electrons each take their own orbital.
How many electrons can have n = 3?|18|8|10|32|The count is 2n^2, so 2 times 9.
If l = 2, which subshell is it?|d|s|p|f|0 is s, 1 is p, 2 is d, 3 is f.
Which set of quantum numbers is NOT allowed?|n = 2, l = 2, m_l = 0|n = 2, l = 1, m_l = 0|n = 3, l = 2, m_l = -2|n = 1, l = 0, m_l = 0|l only goes up to n - 1, so n = 2 allows l of 0 or 1.
How many orbitals are in a p subshell?|3|1|5|6|m_l can be -1, 0 or 1. Three orbitals hold six electrons.
As wavelength gets longer, what happens to a photon's energy?|It goes down|It goes up|It stays the same|It depends on the brightness|E = hc/λ, so energy and wavelength move in opposite directions.
Which has the most energy per photon?|Ultraviolet|Red light|Infrared|Microwave|Shortest wavelength of the four.
In a hydrogen atom, which drop gives off the most energy?|n = 2 to n = 1|n = 3 to n = 2|n = 4 to n = 3|n = 6 to n = 5|The levels get closer together as n goes up, so the bottom gap is the largest.
What does effective nuclear charge do across a period, left to right?|It goes up|It goes down|It stays the same|It goes up, then down|Protons are added but the inner shielding stays about the same. This is what drives the other trends.
Which element is the most electronegative?|F|O|Cl|He|Electronegativity grows up and to the right, leaving out the noble gases.`,
bonding: `
Shape of the CO_2 molecule|linear|bent|trigonal planar|tetrahedral|Two bonding regions and no lone pairs on carbon.
Shape of the H_2O molecule|bent|linear|trigonal planar|trigonal pyramidal|Four regions, two of them lone pairs. The angle is about 104.5°.
Shape of the NH_3 molecule|trigonal pyramidal|trigonal planar|tetrahedral|T-shaped|Four regions, one of them a lone pair. The angle is about 107°.
Shape of the BF_3 molecule|trigonal planar|trigonal pyramidal|T-shaped|bent|Boron has three regions and no lone pair, so it's flat with 120° angles.
Shape of the SF_4 molecule|seesaw|tetrahedral|square planar|trigonal bipyramidal|Five regions with one lone pair, which goes in the equatorial spot.
Shape of the ClF_3 molecule|T-shaped|trigonal planar|trigonal pyramidal|seesaw|Five regions with two lone pairs, both equatorial.
Shape of the XeF_4 molecule|square planar|tetrahedral|seesaw|octahedral|Six regions with two lone pairs on opposite sides.
Shape of the PCl_5 molecule|trigonal bipyramidal|octahedral|square pyramidal|seesaw|Five bonding regions and no lone pairs.
Shape of the SF_6 molecule|octahedral|square planar|trigonal bipyramidal|square pyramidal|Six bonding regions, all angles 90°.
Bond angle in CH_4|109.5°|90°|120°|107°|Four equal regions make a tetrahedron.
Hybridization of carbon in CO_2|sp|sp^2|sp^3|sp^3d|Count regions: two regions is sp, three is sp^2, four is sp^3.
Hybridization of each carbon in C_2H_4|sp^2|sp|sp^3|sp^3d|Three regions around each carbon. The leftover p orbital makes the pi bond.
What's in a triple bond?|1 sigma, 2 pi|3 sigma|2 sigma, 1 pi|3 pi|The first bond is always sigma. Extra bonds are pi.
Which molecule is polar?|NH_3|CO_2|CCl_4|BF_3|The other three are symmetrical, so their bond dipoles cancel.
Which one has hydrogen bonding with itself?|CH_3OH|CH_4|H_2S|HCl|You need H attached directly to N, O or F.
Which has the highest boiling point?|H_2O|H_2S|H_2Se|CH_4|Hydrogen bonding beats the bigger dispersion forces of H_2S and H_2Se.
Which has the strongest dispersion forces?|I_2|F_2|Cl_2|Br_2|More electrons means a bigger, squishier cloud.
Which has the largest lattice energy?|MgO|NaCl|KBr|NaF|Higher charges matter most. 2+ with 2- beats any 1+ with 1-.
Bond order of O_2 by molecular orbital theory|2|1|2.5|3|8 bonding minus 4 antibonding, divided by 2. It also has two unpaired electrons.
Which bond is the shortest?|C≡C|C=C|C-C|They're all the same|More shared electrons pull the atoms closer and make the bond stronger.`,
gases: `
At constant temperature, you halve a gas's volume. The pressure...|doubles|halves|stays the same|goes up four times|Boyle's law: PV stays constant.
Which temperature unit goes in PV = nRT?|kelvin|Celsius|Fahrenheit|any of them|Kelvin starts at true zero. Add 273.15 to Celsius.
You heat a gas from 25 °C to 50 °C at constant pressure. Does the volume double?|No, it goes up about 8%|Yes|No, it goes down|No, it goes up about 50%|In kelvin that's only 298 to 323.
Volume of 1 mole of ideal gas at 0 °C and 1 atm|22.4 L|1 L|24.0 L|273 L|V = nRT/P = (0.08206)(273.15).
R when pressure is in atm and volume in L|0.08206 L·atm/(mol·K)|8.314 L·atm/(mol·K)|62.36 L·atm/(mol·K)|1.987 L·atm/(mol·K)|8.314 is for J/(mol·K) and 62.36 is for torr.
Which gas moves fastest on average at the same temperature?|He|N_2|O_2|CO_2|Same kinetic energy, so the lightest one moves fastest.
At the same temperature, which gas has the highest average kinetic energy?|They're all equal|He|O_2|CO_2|Average kinetic energy depends only on temperature.
When does a real gas act the most ideal?|High temperature, low pressure|Low temperature, high pressure|High temperature, high pressure|Low temperature, low pressure|Fast and far apart means attractions and size hardly matter.
In the van der Waals equation, what does a correct for?|Attractions between molecules|The size of molecules|Temperature|The number of moles|a is for attractions. b is for the volume the molecules take up.
A gas mix is 1 mol He and 3 mol Ne at 4 atm. The partial pressure of He is...|1 atm|4 atm|3 atm|2 atm|Mole fraction times total: 1/4 of 4 atm.
How many torr are in 1 atm?|760|101.325|1000|14.7|101.325 is kPa and 14.7 is psi.
How much faster does H_2 effuse than O_2?|4 times|16 times|2 times|8 times|Graham's law uses the square root of the mass ratio: √(32/2) = 4.`,
thermo: `
A reaction releases heat. What sign is ΔH?|Negative|Positive|Zero|It depends on the volume|The system loses heat, so ΔH is negative. That's exothermic.
Is breaking a bond endothermic or exothermic?|Endothermic|Exothermic|Neither|It depends on the bond|Breaking always costs energy. Forming always releases it.
Which sign of ΔG means a process is spontaneous?|Negative|Positive|Zero|Any sign|Zero is equilibrium.
ΔH is negative and ΔS is positive. When is it spontaneous?|At every temperature|Never|Only at high temperature|Only at low temperature|In ΔG = ΔH - TΔS, both terms push ΔG negative.
ΔH is positive and ΔS is positive. When is it spontaneous?|Only at high temperature|Only at low temperature|At every temperature|Never|TΔS has to grow big enough to beat ΔH, like melting ice.
Which has the most entropy, per mole?|H_2O gas|H_2O liquid|H_2O solid|They're equal|Gas is far more spread out than liquid or solid.
What is ΔH_f° of O_2 gas?|0|-286 kJ/mol|+249 kJ/mol|It depends on temperature only|Any element in its standard form is zero by definition.
Work done on a gas when it expands|Negative|Positive|Zero|Equal to its heat|w = -PΔV. The gas pushes on the surroundings and loses energy.
What does ΔU equal?|q + w|q - PV|ΔH - TΔS|q/T|The first law, with w as work done on the system.
Which formula heats something with no phase change?|q = mCΔT|q = nΔH_vap|q = PΔV|q = TΔS|During melting or boiling the temperature is flat, so you use n times ΔH instead.
In a constant-volume bomb calorimeter, the heat measured is...|ΔU|ΔH|ΔG|ΔS|No volume change means no work, so q equals ΔU. In an open coffee cup it's ΔH.
Which phase change is exothermic?|Freezing|Melting|Boiling|Subliming|Going to a more ordered phase releases heat.`
};
const TOPICS = { ions: 'Polyatomic ions', naming: 'Naming and formulas', atoms: 'Atoms and trends', bonding: 'Bonds and shapes', gases: 'Gases', thermo: 'Thermo' };
const CARDS = [];
IONS.trim().split('\n').forEach(l => {
  const [name, f, wf, wn, why] = l.split('|');
  CARDS.push({ t: 'ions', q: 'Formula for ' + name, a: f, w: wf.split(','), why });
});
IONS.trim().split('\n').forEach(l => {
  const [name, f, wf, wn, why] = l.split('|');
  CARDS.push({ t: 'ions', q: 'Name ' + f, a: name, w: wn.split(','), why });
});
for (const t in TEXT_CARDS) TEXT_CARDS[t].trim().split('\n').forEach(l => {
  const p = l.split('|');
  CARDS.push({ t, q: p[0], a: p[1], w: p.slice(2, 5), why: p[5] });
});
CARDS.forEach(c => c.id = c.t + ':' + c.q);
