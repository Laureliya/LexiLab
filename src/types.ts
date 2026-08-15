export type TermType='word'|'phrase'|'phrasal verb'|'idiom'|'collocation';
export type Level='A1'|'A2'|'B1'|'B2'|'C1'|'C2';
export type Term={id:string;userId?:string;term:string;type:TermType;level:Level;topic:string;translation:string;definition:string;example:string;exampleTranslation?:string;synonyms?:string[];usageNote?:string;status?:'new'|'learning'|'learned';correctAnswers?:number;incorrectAnswers?:number};
export type VocabSet={id:string;userId?:string;title:string;description:string;level:Level;meaningMode:'translation'|'definition'|'both';termIds:string[];createdAt:string};
export type Session={id:string;userId?:string;setId:string;mode:string;correct:number;incorrect:number;score:number;createdAt:string};
export type TextQuestion={question:string;options:string[];correctIndex:number};
export type UserText={id:string;userId?:string;title:string;text:string;termIds:string[];wordCount:number;estimatedMinutes:number;createdAt:string};
export type LibraryText={id:string;title:string;level:Level;topic:string;text:string;summary:string;targetTerms:string[];wordCount:number;estimatedMinutes:number;questions:TextQuestion[]};
