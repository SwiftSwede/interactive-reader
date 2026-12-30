# Day 9 — Script vs Audio Review

**198 script lines | 197 anchored | 1 unanchored | 10 discrepancy findings**


Review each finding below, then mark:

- ✅ OK — keep as-is

- ✏️ FIX — correct the script text to match the audio

- 🗑️ SKIP — the recording doesn't have it (donor-splice or leave gap)


After review, the pipeline continues: `fix_answers → lint → import`


---


## Discrepancy Findings (10)


### 🔴 SKIPPED_IN_RECORDING — line 18 (Man)

**Script:** Where do they live?


**Decision needed:** splice a donor, or leave as silence?



### 🔴 SKIPPED_IN_RECORDING — line 58 (Woman)

**Script:** I write. I write.


**Decision needed:** splice a donor, or leave as silence?



### 🔴 PARTIAL_AUDIO — line 0 (Profe Kyle)

**Script:** Bienvenidos a la lección 9. Repasemos lo que aprendiste en la lección 8 antes de comenzar la lección. En el siguiente ejercicio, tomarás el papel de solo el hombre. Esté seguro de responder antes del 


**Audio words:** 77/79 tokens matched

**Heard:** bienvenidos a la leccion 9 repasemos lo que aprendiste en la leccion 8 antes de comenzar la leccion en el siguiente ejercicio tomaras el papel de solo el hombre estes seguro de responder antes del hombre y repite su respuesta correcta despues asi reforzaras tu ingles y seguiras avanzando mas rapido imaginate que estas en los estados unidos y quieres practicar tu ingles entonces estas conversando con uno de los empleados en un hotel en donde te alojas pregunta


**Decision needed:** quiet repeat (fill with donor) or substitution (keep as-is)?



### 🔴 PARTIAL_AUDIO — line 25 (Profe Kyle)

**Script:** Ahora imagínate que los ‘employees’ están en frente de ti y quieres hacerles una pregunta directa


**Audio words:** 15/16 tokens matched

**Heard:** imaginate que los employees estan enfrente de ti y quieres hacerles hacerles una pregunta directa preguntales


**Decision needed:** quiet repeat (fill with donor) or substitution (keep as-is)?



### 🔴 PARTIAL_AUDIO — line 52 (Man)

**Script:** To write. To write.


**Audio words:** 2/4 tokens matched

**Heard:** to write


**Decision needed:** quiet repeat (fill with donor) or substitution (keep as-is)?



### 🔴 PARTIAL_AUDIO — line 88 (Man)

**Script:** No, he doesn't write with a pen. No, he doesn't write with a pen.


**Audio words:** 11/14 tokens matched

**Heard:** no no he doesnt write with a pen y como se dice el no escribe con una lapicera he doesnt write with a pen


**Decision needed:** quiet repeat (fill with donor) or substitution (keep as-is)?



### 🔴 PARTIAL_AUDIO — line 112 (Woman)

**Script:** I never write with a pencil. I never write with a pencil.


**Audio words:** 6/12 tokens matched

**Heard:** i never write with a pencil


**Decision needed:** quiet repeat (fill with donor) or substitution (keep as-is)?



### 🔴 PARTIAL_AUDIO — line 147 (Profe Kyle)

**Script:** Y ahora di, “siempre escribimos con un lápiz y papel.”


**Audio words:** 9/10 tokens matched

**Heard:** ahora y di siempre escribimos con un lapiz y papel


**Decision needed:** quiet repeat (fill with donor) or substitution (keep as-is)?



### 🔴 PARTIAL_AUDIO — line 161 (Profe Kyle)

**Script:** Di, “escribo cartas.”


**Audio words:** 2/3 tokens matched

**Heard:** escribo cartas i


**Decision needed:** quiet repeat (fill with donor) or substitution (keep as-is)?



### 🔴 PARTIAL_AUDIO — line 197 (Profe Kyle)

**Script:** Este es el fin de la lección 9. Repasa esta lección en 1 semana o 1 mes para que estés seguro que entendiste todo.


**Audio words:** 21/24 tokens matched

**Heard:** este es el fin de la leccion nueve repasa esta leccion en una semana o un mes para que estes seguro segura que entendiste todo y


**Decision needed:** quiet repeat (fill with donor) or substitution (keep as-is)?



## Unanchored Script Lines (1)

These script lines could not be matched to any audio span:


### ⚪ line 183 (Profe Kyle)
Di “él nunca escribe en un cuaderno.”


## Anchored Lines (197) — OK

These script lines matched the audio:

- 0: Profe Kyle [7.5s-55.3s] Bienvenidos a la lección 9. Repasemos lo que aprendiste en la lección 8 antes de comenzar la lección. En el siguiente ej

- 1: Profe Kyle [55.7s-57.8s] Pregunta “¿dónde vives?”

- 2: Man [59.6s-61.2s] Where do you live?

- 3: Woman [63.2s-64.1s] What?

- 4: Profe Kyle [64.6s-67.4s] Pregunta otra vez “¿dónde vives?”

- 5: Man [70.2s-71.7s] Where do you live?

- 6: Profe Kyle [74.7s-77.4s] Ahora pregunta “¿vives en la ciudad?”

- 7: Man [81.4s-82.8s] Do you live in the city?

- 8: Woman [87.4s-92.5s] Yes, I live in the city. I live downtown. And you? Do you live in the city?

- 9: Profe Kyle [93.2s-96.3s] Dile que “no, no vivo en la ciudad?”

- 10: Man [100.2s-102.4s] No, I don’t live in the city.

- 11: Woman [106.3s-107.9s] Do you live in the countryside?

- 12: Profe Kyle [108.5s-111.5s] Dile que “no, no vivo en el campo.”

- 13: Man [114.9s-117.5s] No, I don’t live in the countryside.

- 14: Profe Kyle [121.5s-124.8s] Dile que “vivo en los suburbios.”

- 15: Man [128.1s-129.7s] I live in the suburbs.

- 16: Profe Kyle [134.5s-137.7s] Refiriéndote al grupo de empleados en el hotel

- 17: Profe Kyle [138.0s-140.2s] pregunta “¿dónde viven ellos?”

- 18: Man [157.9s-159.1s] Where do they live?

- 19: Woman [148.8s-149.4s] What?

- 20: Profe Kyle [149.7s-152.2s] Pregunta otra vez “¿dónde viven ellos?”

- 21: Man [157.9s-159.1s] Where do they live?

- 22: Profe Kyle [160.6s-164.5s] Ahora pregunta “¿viven en el campo?”

- 23: Man [168.0s-169.8s] Do they live in the countryside?

- 24: Woman [173.5s-175.8s] Yes, they live in the countryside.

- 25: Profe Kyle [176.8s-185.3s] Ahora imagínate que los ‘employees’ están en frente de ti y quieres hacerles una pregunta directa

- 26: Profe Kyle [183.1s-187.1s] Pregúntales “¿dónde viven ustedes?”

- 27: Man [190.0s-191.6s] Where do you guys live?

- 28: Profe Kyle [194.8s-199.1s] Ahora pregunta “¿ustedes viven en los suburbios?”

- 29: Man [202.6s-204.6s] Do you guys live in the suburbs?

- 30: Woman [208.4s-210.7s] No, we don’t live in the suburbs.

- 31: Profe Kyle [211.2s-214.0s] Pregunta otra vez, “¿dónde viven ustedes?”

- 32: Man [218.2s-219.6s] Where do you guys live?

- 33: Woman [223.8s-225.8s] We live in the city. Downtown.

- 34: Profe Kyle [226.4s-231.8s] Ahora uno de los empleados del hotel pregunta a ti y a tu amigo.

- 35: Woman [231.8s-235.5s] Where do you guys live? You guys live in the city?

- 36: Profe Kyle [236.5s-262.1s] Algo para notar, podemos hacer preguntas en inglés con la estructura normal de una oración como acabas de escuchar. La ú

- 37: Man [266.6s-268.9s] No, we don’t live in the city.

- 38: Woman [268.5s-275.6s] Then where do you guys live? You guys live in the suburbs?

- 39: Profe Kyle [276.3s-279.5s] Dile “sí, vivimos en los suburbios.”

- 40: Man [284.1s-286.2s] Yes, we live in the suburbs.

- 41: Profe Kyle [293.6s-301.2s] Ahora escucha la siguiente conversación que usamos para la lección 9.

- 42: Man [300.6s-302.1s] Are you writing a note?

- 43: Woman [302.6s-306.0s] No. I am not writing a note. I am writing a letter.

- 44: Man [306.0s-308.0s] Are you writing with a pencil?

- 45: Woman [308.4s-311.0s] Yes. I always write letters with a pencil.

- 46: Man [311.4s-313.8s] I always write letters with a pencil.

- 47: Woman [314.0s-318.9s] I never write letters with a pen. I write my notes with a crayon, on sheets of paper.

- 48: Man [319.4s-325.8s] I never write with crayons, but I write my notes on sheets of paper.

- 49: Profe Kyle [328.8s-348.9s] Aprendamos otros verbos en el presente simple. También aprenderemos algunos instrumentos de escritura. Así es cómo decir

- 50: Woman [349.2s-351.7s] To write. To write.

- 51: Profe Kyle [352.6s-355.2s] ¿Cómo se dice ‘escribir’?

- 52: Man [355.5s-356.4s] To write. To write.

- 53: Profe Kyle [359.6s-365.5s] Así es cómo dices la frase “escribes”. Escucha y repite.

- 54: Woman [366.1s-368.4s] You write. You write.

- 55: Profe Kyle [369.4s-371.6s] ¿Cómo se dice "escribes”?

- 56: Man [372.4s-376.1s] You write. You write.

- 57: Profe Kyle [377.3s-380.4s] ¿Cómo piensas que dirías “escribo”?

- 58: Woman [380.7s-389.2s] I write. I write.

- 59: Profe Kyle [385.6s-387.7s] ¿Cómo se dice “escribo”?

- 60: Man [388.3s-391.5s] I write. I write.

- 61: Profe Kyle [392.9s-403.0s] Así es cómo dices la palabra ‘nota’ en inglés. “Una nota” como en “un mensaje corto escrito". Escucha y repite.

- 62: Woman [403.4s-405.4s] Note. Note.

- 63: Profe Kyle [406.2s-408.5s] ¿Y cómo dirías ‘la nota’?

- 64: Man [409.3s-412.6s] The note. The note.

- 65: Profe Kyle [413.8s-416.5s] Y ¿Cómo se dice ‘las notas’?

- 66: Woman [416.8s-417.6s] The notes.

- 67: Profe Kyle [424.1s-426.1s] Escucha la siguiente oración.

- 68: Woman [426.4s-427.5s] You write with a pen.

- 69: Profe Kyle [428.1s-439.3s] Ella acaba de decir, “You write with a pen.” “You write with a pen” significa “escribes con una lapicera” Escucha y repi

- 70: Man [440.5s-446.6s] You write with a pen. You write with a pen.

- 71: Profe Kyle [450.1s-453.5s] ¿Cómo se dice “escribes con una lapicera”?

- 72: Woman [453.8s-459.5s] You write with a pen. You write with a pen.

- 73: Profe Kyle [461.9s-469.2s] En la frase “You write with a pen” ¿cuál palabra piensas que significa ‘lapicera’?

- 74: Man [469.7s-472.2s] Pen. Pen.

- 75: Profe Kyle [473.1s-476.4s] ¿Y cómo dirías ‘la lapicera’?

- 76: Woman [476.8s-480.3s] The pen. The pen.

- 77: Profe Kyle [480.3s-484.6s] ¿Y cómo dirías ‘las lapiceras’?

- 78: Man [485.1s-488.8s] The pens. The pens.

- 79: Profe Kyle [490.4s-495.7s] Otra vez, ¿Cómo se dice “escribes con una lapicera”?

- 80: Woman [496.1s-505.4s] You write with a pen. You write with a pen.

- 81: Profe Kyle [500.5s-503.5s] Ahora escucha la siguiente pregunta.

- 82: Woman [503.9s-505.4s] Do you write with a pen?

- 83: Profe Kyle [506.2s-510.0s] Responde “sí, escribo con una lapicera.”

- 84: Man [510.9s-513.2s] Yes, I write with a pen.

- 85: Profe Kyle [517.2s-519.1s] Ahora escucha esta pregunta.

- 86: Woman [519.7s-521.3s] Does he write with a pen?

- 87: Profe Kyle [522.5s-526.4s] Responde “no, él no escribe con una lapicera.”

- 88: Man [527.0s-545.8s] No, he doesn't write with a pen. No, he doesn't write with a pen.

- 89: Profe Kyle [540.8s-544.4s] ¿Cómo se dice “él no escribe con una lapicera.”?

- 90: Man [544.6s-546.5s] He doesn't write with a pen.

- 91: Profe Kyle [551.9s-553.2s] Escucha esta pregunta.

- 92: Woman [553.9s-556.2s] And her? Does she write with a pen?

- 93: Profe Kyle [557.0s-561.0s] Responde “sí, ella escribe con una lapicera.”

- 94: Man [561.7s-563.6s] Yes, she writes with a pen.

- 95: Profe Kyle [566.7s-570.8s] ¿Cómo se dice “ella escribe con una lapicera.”

- 96: Man [571.0s-572.5s] She writes with a pen.

- 97: Profe Kyle [575.5s-581.1s] Ahora ¿Cómo preguntas, “señor, ¿escribe con una lapicera?”?

- 98: Woman [581.6s-583.5s] Sir, do you write with a pen?

- 99: Profe Kyle [587.7s-589.3s] Escucha esta respuesta.

- 100: Man [589.8s-594.0s] No, I don’t write with a pen. I write with a pencil.

- 101: Profe Kyle [594.0s-608.8s] Él acaba de decir “No, I don’t write with a pen. I write with a pencil.” “I write with a pencil” significa “escribo con 

- 102: Man [609.6s-612.5s] Pencil. Pencil.

- 103: Profe Kyle [613.9s-616.7s] ¿Y cómo dirías ‘el lápiz’?

- 104: Woman [616.7s-620.3s] The pencil. The pencil.

- 105: Profe Kyle [621.4s-625.0s] Y ahora intenta decir ‘los lápices’.

- 106: Man [625.5s-629.5s] The pencils. The pencils.

- 107: Profe Kyle [631.2s-632.8s] Escucha esta pregunta.

- 108: Woman [633.4s-634.9s] Do you write with a pencil?

- 109: Profe Kyle [635.5s-639.1s] Responde “No, no escribo con un lápiz.”

- 110: Man [639.3s-641.9s] No, I don’t write with a pencil.

- 111: Profe Kyle [647.4s-650.2s] Di “nunca escribo con un lápiz.”

- 112: Woman [649.6s-651.5s] I never write with a pencil. I never write with a pencil.

- 113: Profe Kyle [655.2s-659.0s] Y ahora di “siempre escribo con una lapicera.”

- 114: Man [659.4s-661.3s] I always write with a pen.

- 115: Profe Kyle [665.4s-666.8s] Escucha esta pregunta.

- 116: Woman [667.3s-668.6s] Do they write with a marker?

- 117: Profe Kyle [668.6s-687.3s] Ella acaba de preguntar, “Do they write with a marker?” “Do they write with a marker?” significa “¿ellos escriben con un

- 118: Man [688.1s-691.2s] Marker. Marker.

- 119: Profe Kyle [692.6s-695.5s] ¿Y cómo dirías ‘el marcador’?

- 120: Woman [695.8s-698.8s] The marker. The marker

- 121: Profe Kyle [699.8s-702.5s] Y ¿Cómo se dice ‘los marcadores’?

- 122: Man [702.9s-706.6s] The markers. The markers.

- 123: Profe Kyle [708.7s-711.0s] Escucha la misma pregunta otra vez.

- 124: Woman [711.6s-713.1s] Do they write with markers?

- 125: Profe Kyle [713.9s-717.5s] Responde “no, no escriben con marcadores.”

- 126: Man [718.3s-728.2s] No, they don’t write with markers. No, they don’t write with markers.

- 127: Profe Kyle [732.8s-736.3s] Ahora di “nunca escriben con marcadores.”

- 128: Woman [736.3s-738.5s] They never write with markers.

- 129: Profe Kyle [748.7s-753.3s] Y ahora di “ellos siempre escriben con lapiceras.”

- 130: Man [753.8s-761.4s] They always write with pens. They always write with pens.

- 131: Profe Kyle [766.8s-768.0s] Escucha esta pregunta.

- 132: Woman [768.8s-770.2s] Do they write with crayons?

- 133: Profe Kyle [770.2s-788.4s] Ella acaba de preguntar, “Do they write with crayons?” “Do they write with crayons?” significa “¿escriben con lápices de

- 134: Woman [789.0s-791.4s] Do you guys write with a pen and paper?

- 135: Profe Kyle [792.2s-808.4s] Ella acaba de preguntar, “Do you guys write with a pen and paper?” “Do you guys write with a pen and paper?” significa “

- 136: Man [808.1s-809.5s] Paper. Paper.

- 137: Profe Kyle [813.3s-814.9s] ¿Cómo se dice ‘papel’?

- 138: Woman [814.5s-815.9s] Paper. Paper.

- 139: Profe Kyle [819.6s-827.8s] También puedes usar la frase ‘sheet of paper’ para ‘hoja de papel’. Escucha la misma pregunta otra vez.

- 140: Woman [828.3s-830.6s] Do you guys write with a pen and paper?

- 141: Profe Kyle [831.6s-835.3s] Responde, “no, no escribimos con lapicera y papel.”

- 142: Man [835.6s-846.4s] No, we don’t write with a pen and paper. No, we don’t write with a pen and paper.

- 143: Profe Kyle [851.7s-853.7s] Escucha la misma pregunta otra vez.

- 144: Woman [854.3s-856.7s] Do you guys write with a pen and paper?

- 145: Profe Kyle [857.3s-862.1s] Ahora responde, “nunca escribimos con una lapicera y papel.”

- 146: Man [862.1s-864.5s] We never write with a pen and paper.

- 147: Profe Kyle [870.1s-874.0s] Y ahora di, “siempre escribimos con un lápiz y papel.”

- 148: Man [874.7s-877.3s] We always write with a pencil and paper.

- 149: Profe Kyle [882.1s-884.3s] Ahora escucha esta pregunta.

- 150: Woman [884.8s-885.9s] Do you write letters?

- 151: Profe Kyle [886.3s-897.9s] Ella acaba de preguntar, “Do you write letters?” “Do you write letters?” significa “¿escribes cartas?” Escucha y repite 

- 152: Man [898.6s-901.4s] Letter. Letter.

- 153: Profe Kyle [902.6s-904.9s] ¿Y cómo dirías ‘la carta’?

- 154: Woman [905.3s-908.2s] The letter. The letter.

- 155: Profe Kyle [909.4s-912.3s] ¿Y cómo dirías ‘las cartas’?

- 156: Man [912.6s-916.2s] The letters. The letters.

- 157: Profe Kyle [917.5s-920.0s] Escucha la misma pregunta otra vez.

- 158: Woman [920.5s-921.7s] Do you write letters?

- 159: Profe Kyle [922.5s-925.6s] Responde “sí, escribo cartas.”

- 160: Man [926.3s-928.2s] Yes, I write letters.

- 161: Profe Kyle [932.7s-933.7s] Di, “escribo cartas.”

- 162: Man [933.9s-935.0s] I write letters.

- 163: Profe Kyle [939.6s-940.4s] Escucha esta pregunta.

- 164: Woman [941.1s-942.8s] Do you write letters with a pencil?

- 165: Profe Kyle [943.5s-947.4s] Responde “No, no escribo cartas con un lápiz.”

- 166: Man [947.8s-950.8s] No, I don’t write letters with a pencil.

- 167: Profe Kyle [955.6s-959.4s] Ahora di “siempre escribo cartas con una lapicera.”

- 168: Man [959.4s-962.2s] I always write letters with a pen.

- 169: Profe Kyle [968.8s-970.1s] Ahora escucha esta pregunta.

- 170: Woman [970.7s-972.2s] Does he write in a notebook?

- 171: Profe Kyle [972.9s-986.9s] Ella acaba de preguntar, “Does he write in a notebook?” “Does he write in a notebook?” significa “¿él escribe en un cuad

- 172: Man [987.4s-988.7s] Notebook. Notebook.

- 173: Profe Kyle [991.5s-994.3s] ¿Y cómo dirías ‘el cuaderno’?

- 174: Woman [994.6s-997.8s] The notebook. The notebook.

- 175: Profe Kyle [999.3s-1002.7s] ¿Y cómo dirías ‘los cuadernos’?

- 176: Man [1003.0s-1006.4s] The notebooks. The notebooks.

- 177: Profe Kyle [1007.8s-1011.1s] Otra vez, ¿Cómo se dice ‘los cuadernos’?

- 178: Man [1011.4s-1015.2s] The notebooks. The notebooks

- 179: Profe Kyle [1018.5s-1020.6s] Escucha la misma pregunta otra vez.

- 180: Woman [1021.3s-1022.6s] Does he write in a notebook?

- 181: Profe Kyle [1023.9s-1027.2s] Responde “No, él no escribe en un cuaderno.”

- 182: Man [1027.7s-1037.5s] No, he doesn't write in a notebook. No, he doesn't write in a notebook.

- 184: Woman [1042.8s-1048.7s] He never writes in a notebook.

- 185: Profe Kyle [1052.5s-1055.9s] Ahora di “él siempre escribe en papel.”

- 186: Man [1056.2s-1064.1s] He always writes on paper. He always writes on paper.

- 187: Profe Kyle [1067.9s-1071.8s] Otra vez, di “él siempre escribe en papel.”

- 188: Woman [1072.3s-1074.2s] He always writes on paper.

- 189: Profe Kyle [1078.8s-1085.2s] Excelente. Ahora escucha la misma conversación que escuchaste al comienzo de la lección.

- 190: Man [1087.4s-1088.8s] Are you writing a note?

- 191: Woman [1089.3s-1092.8s] No. I am not writing a note. I am writing a letter.

- 192: Man [1093.2s-1094.8s] Are you writing with a pencil?

- 193: Woman [1095.1s-1097.7s] Yes. I always write letters with a pencil.

- 194: Man [1098.1s-1100.5s] I always write letters with a pencil.

- 195: Woman [1100.7s-1105.6s] I never write letters with a pen. I write my notes with a crayon on sheets of paper.

- 196: Man [1106.0s-1112.6s] I never write with crayons, but write my notes on sheets of paper.

- 197: Profe Kyle [1115.4s-1125.4s] Este es el fin de la lección 9. Repasa esta lección en 1 semana o 1 mes para que estés seguro que entendiste todo.
