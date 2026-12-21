/* Shared data and question makers for the AstroMath games (load after common.js) */
AM.AFRICA=[['Ghana','Accra',1],['Nigeria','Abuja',1],['Kenya','Nairobi',1],['Egypt','Cairo',1],['Ethiopia','Addis Ababa',1],['Tanzania','Dodoma',1],['Uganda','Kampala',1],['Senegal','Dakar',1],['Morocco','Rabat',1],['Mali','Bamako',1],['Togo','Lomé',1],['Cameroon','Yaoundé',1],
['Algeria','Algiers',0],['Tunisia','Tunis',0],['Libya','Tripoli',0],['Sudan','Khartoum',0],['Niger','Niamey',0],['Burkina Faso','Ouagadougou',0],['Chad',"N'Djamena",0],['DR Congo','Kinshasa',0],['Angola','Luanda',0],['Zambia','Lusaka',0],['Zimbabwe','Harare',0],['Mozambique','Maputo',0],['Namibia','Windhoek',0],['Botswana','Gaborone',0],['Madagascar','Antananarivo',0],['Rwanda','Kigali',0],['Liberia','Monrovia',0],['Sierra Leone','Freetown',0],['Gambia','Banjul',0],['Guinea','Conakry',0],['Mauritania','Nouakchott',0],['Somalia','Mogadishu',0],['Gabon','Libreville',0],['Malawi','Lilongwe',0],['Eritrea','Asmara',0]];
AM.WORDS={
  a:[['cat','A pet that purrs'],['sun','It shines in the day'],['fish','It swims in water'],['tree','It has leaves and a trunk'],['book','You read it'],['milk','A white drink'],['frog','It hops and says ribbit'],['star','It twinkles at night'],['moon','It glows in the night sky'],['rain','Water falling from clouds'],['bird','It can fly and sing'],['cake','Eaten on a birthday'],['hand','Has five fingers'],['boat','Floats on water'],['bread','Made from flour']],
  b:[['planet','Earth is one'],['school','Where you learn'],['garden','Flowers and vegetables grow here'],['window','You look through it'],['yellow','The colour of a banana'],['animal','A living creature'],['family','Mum, dad and children'],['number','Used for counting'],['orange','A fruit and a colour'],['pencil','You write with it'],['bridge','Crosses a river'],['market','Where people buy and sell'],['teacher','Helps you learn in class'],['rabbit','A fluffy animal with long ears']],
  c:[['library','A place full of books'],['elephant','The largest land animal'],['triangle','A shape with three sides'],['mountain','A very high hill'],['calendar','Shows days and months'],['notebook','You write notes in it'],['adventure','An exciting journey'],['discovery','Finding something new'],['important','Matters a lot'],['language','English is one'],['continent','Africa is one'],['scientist','Does experiments'],['hospital','Where doctors work'],['computer','You type on it']]
};
/* Math question maker. level: '12' addition, '34' multiplication, '5' mixed. Returns {text, ans}. */
AM.mathQ=function(level){
  const r=AM.rand,p=AM.pick;let a,b,op;
  if(level==='12'){op='+';a=r(1,12);b=r(1,12)}
  else if(level==='34'){op='×';a=r(2,9);b=r(2,9)}
  else{
    op=p(['×','+','−']);
    if(op==='×'){a=r(2,12);b=r(2,12)}
    else if(op==='+'){a=r(10,99);b=r(10,99)}
    else{a=r(20,99);b=r(5,a-1)}
  }
  const ans=op==='×'?a*b:op==='+'?a+b:a-b;
  return{text:a+' '+op+' '+b,ans:ans};
};
/* Answer choices: the right answer plus near misses, shuffled */
AM.choices=function(ans,count){
  const s=new Set([ans]);let g=0;
  while(s.size<count&&g++<300){const d=ans+AM.rand(-10,10);if(d>0&&d!==ans)s.add(d)}
  return AM.shuffle(Array.from(s));
};
