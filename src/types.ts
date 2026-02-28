export interface Option {
  id: string;
  text: string;
  score: number;
}

export interface Question {
  id: number;
  text: string;
  options: Option[];
}

export interface Result {
  title: string;
  subtitle: string;
  intro: string;
  expertise: string;
  problem: string;
  needs: string;
  cta: string;
}
