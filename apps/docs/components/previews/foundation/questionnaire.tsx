'use client';

import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from '@spark/registry/questionnaire';
import { useState } from 'react';

export default function QuestionnaireExample() {
  const [answer, setAnswer] = useState('');

  if (answer) {
    return (
      <div className="grid justify-items-center gap-3 text-sm">
        <p role="status">{answer} selected</p>
        <button
          type="button"
          className="underline underline-offset-4"
          onClick={() => setAnswer('')}
        >
          Start again
        </button>
      </div>
    );
  }

  return (
    <Questionnaire
      className="max-w-72 gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        setAnswer(String(values.get('format')));
      }}
    >
      <QuestionnaireItem name="format" required className="gap-2">
        <QuestionnaireTitle>Choose an output</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="Image">Image</QuestionnaireChoice>
          <QuestionnaireChoice value="Texture set">
            Texture set
          </QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError>Choose an output to continue.</QuestionnaireError>
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnaireSubmit>Confirm</QuestionnaireSubmit>
      </QuestionnaireActions>
    </Questionnaire>
  );
}
