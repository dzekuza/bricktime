-- =============================================================================
-- Store rules: agreed terms over the lawyers' text (2026-11-30)
--
-- Renata asked to align the rules with what was agreed and with how the shop
-- works: gift cards last 12 months and keep a balance (4.5, 4.6), plan
-- downgrades wait for the next charge and the Briksiai limit (5.7), upgrades
-- charge the full price gap at once (5.8), Briksiai don't accumulate (5.11).
-- Each point is replaced whole; a point that doesn't match stops the update.
-- =============================================================================

do $do$
declare
  v_text text;
  v_pair record;
begin
  select sections::text into v_text from public.legal_pages where slug = 'store_rules';
  if v_text is null then
    raise exception 'store_rules page not found';
  end if;

  for v_pair in
    select * from (values
    ($t$4.5. Dovanų kuponas galioja 6 (šešis) mėnesius nuo jo įsigijimo dienos, nebent pačiame Dovanų kupone aiškiai nurodyta kitaip.$t$,
     $t$4.5. Dovanų kuponas galioja 12 (dvylika) mėnesių nuo jo įsigijimo dienos, nebent pačiame Dovanų kupone aiškiai nurodyta kitaip. Galiojimo terminas nepratęsiamas ir nesikeičia, net jei Dovanų kuponas naudojamas dalimis; jam pasibaigus nepanaudotas likutis anuliuojamas.$t$),
    ($t$4.6. Dovanų kupono atsiskaitymo tvarka. Vienu Dovanų kuponu BRICKTIME elektroninėje parduotuvėje galima atsiskaityti tik vieną kartą, po to kupono kodas sistemoje yra anuliuojamas. Jeigu užsakymo (pasirinkto prenumeratos plano) suma yra mažesnė už Dovanų kupono nominalą, likusi pinigų suma nėra išgryninama, tačiau ji gali būti perkeliama į vartotojo asmeninės paskyros balansą ir panaudojama būsimiems periodiniams prenumeratos mokesčiams dengti.$t$,
     $t$4.6. Dovanų kupono atsiskaitymo tvarka. Dovanų kuponu BRICKTIME elektroninėje parduotuvėje galima atsiskaityti dalimis, kol išnaudojama visa jo suma arba pasibaigia jo galiojimo terminas. Jeigu užsakymo (pasirinkto prenumeratos plano) suma yra mažesnė už Dovanų kupono likutį, likusi pinigų suma nėra išgryninama, tačiau lieka Dovanų kupone ir gali būti panaudojama kitiems prenumeratos užsakymams, prenumeratos plano keitimui ir BRICKTIME prekėms įsigyti, o periodiniai prenumeratos mokesčiai pirmiausia automatiškai dengiami iš Dovanų kupono likučio. Pirmą kartą panaudotas Dovanų kuponas susiejamas su jį panaudojusio Pirkėjo paskyra, ir kitas asmuo jo likučio panaudoti negali.$t$),
    ($t$5.7. Jeigu Pirkėjas sumažina pasirinktos prenumeratos lygį, už einamąjį mėnesį jau sumokėti pinigai nėra grąžinami, o naujas (pigesnis) prenumeratos lygis ir atitinkami LEGO® rinkinių apribojimai įsigalioja nuo ateinančio atsiskaitymo laikotarpio pradžios. Pirkėjas iki naujojo prenumeratos laikotarpio pradžios privalo grąžinti visus LEGO® rinkinius, gautus pagal anksčiau galiojusį aukštesnį prenumeratos lygį (planą). Jei rinkiniai laiku negrąžinami, Pardavėjas turi teisę toliau skaičiuoti senojo prenumeratos plano mokestį.$t$,
     $t$5.7. Jeigu Pirkėjas sumažina pasirinktos prenumeratos lygį, naujas (pigesnis) prenumeratos lygis įsigalioja tik nuo kito periodinio mokėjimo nurašymo dienos, o už einamąjį laikotarpį jau sumokėti pinigai nėra grąžinami. Pas Pirkėją esantys LEGO® rinkiniai visada turi tilpti į jo dabartinės prenumeratos „Briksių“ ribą: jei periodinio mokėjimo dieną rinkiniai netelpa į mažesnio plano ribą, perėjimas atidedamas ir nurašoma dabartinio plano kaina, o mažesnis planas įsigalioja nuo kito nurašymo po to, kai rinkiniai grąžinami.$t$),
    ($t$5.8. Jeigu Pirkėjas pageidauja padidinti prenumeratos lygį (pasikeisti planą) (gauti prieigą prie didesnių LEGO® rinkinių), aukštesnis prenumeratos lygis (planas) aktyvuojamas iš karto, kai Pirkėjas sumoka kainos skirtumą, proporcingai perskaičiuotą iki einamojo prenumeratos mėnesio pabaigos, su sąlyga, kad Pirkėjas neturi negrąžintų ar laiku neatiduotų ankstesnių LEGO® rinkinių.$t$,
     $t$5.8. Jeigu Pirkėjas pageidauja padidinti prenumeratos lygį (pasikeisti planą) (gauti prieigą prie didesnių LEGO® rinkinių), aukštesnis prenumeratos lygis (planas) aktyvuojamas iš karto: Pirkėjas iš karto sumoka visą naujo ir esamo plano kainų skirtumą (jis neperskaičiuojamas pagal likusias laikotarpio dienas), iš karto gauna papildomų „Briksių“, o periodinio mokėjimo nurašymo diena nesikeičia.$t$),
    ($t$5.11. Nutraukus BRICKTIME elektroninėje parduotuvėje įsigytą prenumeratą, visi Pirkėjo paskyroje likę ir nepanaudoti „Briksių“ kreditai yra anuliuojami ir į pinigus nekeičiami.$t$,
     $t$5.11. „Briksiai“ nėra kas mėnesį atsinaujinantis ar kaupiamas limitas: jie nustato, kokios vertės LEGO® rinkinius Pirkėjas gali turėti pas save vienu metu, todėl nepanaudoti „Briksiai“ į kitą mėnesį nepersikelia. Nutraukus BRICKTIME elektroninėje parduotuvėje įsigytą prenumeratą, visi Pirkėjo paskyroje likę ir nepanaudoti „Briksių“ kreditai yra anuliuojami ir į pinigus nekeičiami.$t$)
    ) as t(old_text, new_text)
  loop
    if position(v_pair.old_text in v_text) = 0 then
      raise exception 'store_rules point not found: %', left(v_pair.old_text, 60);
    end if;
    v_text := replace(v_text, v_pair.old_text, v_pair.new_text);
  end loop;

  update public.legal_pages
  set sections = v_text::jsonb, updated_at = now()
  where slug = 'store_rules';
end
$do$;
