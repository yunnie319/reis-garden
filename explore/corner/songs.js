import {notes} from './rach-d-minor.js';

import {notes as bach} from './bach-c-major.js';
function twinkle(){
  const first=[60,60,67,67,69,69,67],second=[65,65,64,64,62,62,60],middle=[67,67,65,65,64,64,62];
  let at=0;
  return [first,second,middle,middle,first,second].flatMap(phrase=>phrase.map((pitch,i)=>{
    const span=i===6?1.2:.6;
    const note=[at,pitch,span-.09,86];
    at+=span;
    return note;
  }));
}
export const songs=[
  {title:'暴风雪 · D 小调',notes},
  {title:'小星星',notes:twinkle()},
  {title:'C 大调前奏曲',notes:bach}
];
