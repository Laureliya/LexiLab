import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,X} from 'lucide-react';

type Tip={cat:'harley'|'yuki';pose:number;side:'left'|'right';eyebrow:string;pageTitle:string;pageCopy:string;tag:string;title:string;copy:string;to?:string;action?:string};
const tips:Record<string,Tip>={
  '/library':{cat:'harley',pose:1,side:'right',eyebrow:'CURATED FOR REAL LIFE',pageTitle:'Explore Library',pageCopy:'Discover useful English from A1 to C2 and add it to your vocabulary.',tag:"HARLEY’S TIP",title:'Choose less, remember more.',copy:'Add only the expressions you really want to use.',to:'/sets',action:'Open my sets'},
  '/sets':{cat:'yuki',pose:3,side:'left',eyebrow:'YOUR LANGUAGE, ORGANISED',pageTitle:'My Vocabulary',pageCopy:'Build focused collections and practise what matters to you.',tag:"YUKI’S TIP",title:'Keep each set focused.',copy:'Group words by one topic or goal, then practise them together.',to:'/library',action:'Find more vocabulary'},
  '/texts':{cat:'harley',pose:0,side:'right',eyebrow:'READ · NOTICE · REMEMBER',pageTitle:'Context Lab',pageCopy:'Learn vocabulary where it really lives — in sentences and texts.',tag:"HARLEY’S TIP",title:'Open highlighted expressions.',copy:'Highlighted expressions are clickable. Open one to check its meaning and add it to a set.'},
  '/progress':{cat:'harley',pose:3,side:'right',eyebrow:'YOUR LEARNING, IN FOCUS',pageTitle:'Progress',pageCopy:'Small sessions add up. Here’s what you’ve achieved.',tag:"HARLEY’S TIP",title:'Progress comes from real practice.',copy:'Complete short sessions regularly and your results will appear here.'},
  '/profile':{cat:'yuki',pose:0,side:'left',eyebrow:'MAKE LEXILAB YOURS',pageTitle:'Profile & settings',pageCopy:'Set up your learning preferences.',tag:"YUKI’S TIP",title:'Make LexiLab comfortable for you.',copy:'Choose your level and learning preferences whenever you are ready.'}
};

export default function PageMascotTip({path}:{path:string}){
  const tip=tips[path];
  const [open,setOpen]=useState(true);
  useEffect(()=>setOpen(true),[path]);
  if(!tip)return null;
  return <>
    <section className={`page-section-header tip-${path.slice(1)}`}>
      <span className="kicker">{tip.eyebrow}</span>
      <h1>{tip.pageTitle}</h1>
      <p>{tip.pageCopy}</p>
    </section>
    {open&&<aside className={`mascot-tip-popup ${tip.cat} tip-${path.slice(1)}`} role="note" aria-label={tip.tag}>
      <button className="mascot-tip-close" type="button" onClick={()=>setOpen(false)} aria-label="Close"><X/></button>
      <div className={`page-mascot-image pose-${tip.pose}`} aria-label={`${tip.cat==='harley'?'Harley':'Yuki'} mascot`}/>
      <div className="mascot-popup-copy"><b>{tip.tag}</b><strong>{tip.title}</strong><p>{tip.copy}</p>{tip.to&&<Link to={tip.to}>{tip.action}<ArrowRight/></Link>}</div>
    </aside>}
  </>
}
