import { UNIT1_QUESTIONS } from './questionBankUnit1';
import { UNIT2_QUESTIONS } from './questionBankUnit2';
import { UNIT3_QUESTIONS } from './questionBankUnit3';
import { UNIT4_QUESTIONS } from './questionBankUnit4';
import {
  UNIT_METADATA,
  UNIT_SECTIONS,
  type ExamCategory,
  type QuestionBankItem,
  type QuestionKind,
  type UnitId,
  type UnitMeta,
  type UnitSection,
} from './questionBankTypes';

export type {
  ExamCategory,
  QuestionBankItem,
  QuestionKind,
  UnitId,
  UnitMeta,
  UnitSection,
};

export { UNIT_METADATA, UNIT_SECTIONS };

export const ALL_QUESTION_BANK_ITEMS: QuestionBankItem[] = [
  ...UNIT1_QUESTIONS,
  ...UNIT2_QUESTIONS,
  ...UNIT3_QUESTIONS,
  ...UNIT4_QUESTIONS,
];
